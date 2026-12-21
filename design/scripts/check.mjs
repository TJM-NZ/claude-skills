#!/usr/bin/env node
// Static gate for the design skill, run as a Stop hook (no browser, no dependencies).
// Silent unless the project has .design/plan.md. Blocks finishing on FAILs for 3 rounds, then lets go.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';

const MAX_ROUNDS = 3, MAX_WAIVERS = 5, STALE_MS = 6 * 36e5;
const STYLE = new Set(['.css', '.scss']);
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro', '.php', ...STYLE]);
// Style tells run on stylesheets and on markup (inline styles, utility classes); copy tells on markup only.
const STYLE_TELLS = [
  ['gradient-text', 'WARN', /background-clip:\s*text|\bbg-clip-text\b/],
  ['transition-all', 'WARN', /transition:\s*all\b|\btransition-all\b/],
  ['bounce', 'WARN', /\banimate-(bounce|ping)\b|(animation|transition)[^;{}]*\b(bounce|elastic)\b/i],
  ['side-stripe', 'WARN', /border-(left|right)(-width)?:\s*([3-9]|\d\d)px|\bborder-[lr]-(4|8|\[\d+px\])/],
  ['hard-shadow', 'WARN', /box-shadow:\s*-?\d+px\s+-?\d+px\s+0(px)?\s+/],
  ['tight-tracking', 'WARN', /letter-spacing:\s*-0\.(0[5-9]|[1-9])\d*em|\btracking-tighter\b/],
  ['marquee', 'WARN', /<marquee|animation(-name)?:[^;{}]*marquee/i],
  ['justified', 'WARN', /text-align:\s*justify|\btext-justify\b/],
];
const TELLS = [
  ['slop', 'FAIL', /seamless|effortless|elevate|unlock|supercharge|empower|revolutioni[sz]e|cutting-edge|next-generation|game-chang|streamline|leverage|robust|powerful|all-in-one|to the next level|reimagine|delve|tapestry/i],
  ['placeholder', 'FAIL', /John Doe|Jane (Doe|Smith)|Lorem ipsum|user@example|test@|Sarah (Johnson|Chen)|Alex (Johnson|Chen)|\bTBD\b|\bTODO\b|\[price\]/i],
  ['button-label', 'WARN', />\s*(Learn more|Read more|Discover|Explore|More|Click here)\s*</i],
  ['exclamation', 'WARN', />[^<>{}]*\w!\s*</],
  ['dead-link', 'WARN', /href=["']#["']/],
  ['stock-copy', 'WARN', /Get Started|Learn More|Sign Up Now|Start (Your )?(Free )?Trial|Welcome (back|to)|Everything you need|Something went wrong|An error occurred|Oops|No (results|data|items) found|Success!/i],
];

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch {}
const dir = join(input.cwd || process.cwd(), '.design');
const planFile = join(dir, 'plan.md');
if (!existsSync(planFile)) process.exit(0);

const plan = readFileSync(planFile, 'utf8');
const field = (name) => plan.match(new RegExp(`${name}:\\s*(.+)`, 'i'))?.[1]?.trim();
const findings = []; // [check, level, message]

for (const f of ['Kind', 'Primary action', 'Signature', 'Unlike', 'Files'])
  if (!field(f) || /^<.*>$/.test(field(f))) findings.push(['plan-fields', 'FAIL', `plan.md: "${f}:" is missing or still a placeholder`]);
const planned = (plan.match(/^## Sections[\s\S]*?(?=^## |$(?![\s\S]))/m)?.[0].match(/^\d+\./gm) || []).length;
if (!planned) findings.push(['plan-fields', 'FAIL', 'plan.md: no numbered items under "## Sections"']);

const root = input.cwd || process.cwd();
const files = [];
const walk = (p) => {
  if (!existsSync(p)) return;
  if (statSync(p).isDirectory()) { for (const e of readdirSync(p)) if (e !== 'node_modules' && e[0] !== '.') walk(join(p, e)); }
  else if (MARKUP.has(extname(p))) files.push(p);
};
for (const p of (field('Files') || '').split(',').map((s) => s.trim()).filter(Boolean)) walk(join(root, p));
if (field('Files') && !files.length) findings.push(['plan-fields', 'FAIL', 'plan.md: "Files:" matches no markup or style files (html, jsx, tsx, vue, svelte, astro, php, css, scss)']);

const appKind = /dashboard|tool|content|app/i.test(field('Kind') || ''); // headline length is a marketing rule
let sections = 0, dashes = 0;
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const rel = f.slice(root.length + 1);
  const style = STYLE.has(extname(f));
  const lines = text.split('\n');
  for (const [id, level, re] of style ? STYLE_TELLS : [...TELLS, ...STYLE_TELLS])
    lines.forEach((l, i) => { const m = l.match(re); if (m) findings.push([id, level, `${rel}:${i + 1} "${m[0]}"`]); });
  if (style) continue;
  if (!appKind) for (const m of text.matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const words = m[2].replace(/<[^>]*>|\{[^}]*\}/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    if (words > 11) findings.push(['headline', 'FAIL', `${rel}: h${m[1]} has ${words} words (max 11)`]);
    else if (words > 7) findings.push(['headline', 'WARN', `${rel}: h${m[1]} has ${words} words (aim 2-7)`]);
  }
  sections += (text.match(/<section[\s>]/g) || []).length;
  dashes += (text.match(/—|&mdash;/g) || []).length;
}
if (dashes > 2) findings.push(['em-dash', 'WARN', `${dashes} em dashes in copy (budget 2)`]);
if (planned && sections && sections !== planned) findings.push(['plan-match', 'WARN', `built ${sections} <section> elements, plan lists ${planned}`]);

// Waivers: "- <check>: <reason of 12+ chars>" under "## Waivers"; plan-fields can't be waived.
const waived = new Map((plan.match(/^## Waivers[\s\S]*/m)?.[0].match(/^- ([\w-]+):\s*(.{12,})/gm) || []).map((l) => [l.slice(2).split(':')[0], 1]));
if (waived.size > MAX_WAIVERS) findings.push(['waivers', 'FAIL', `${waived.size} waivers (max ${MAX_WAIVERS}); the plan is wrong, revisit it`]);
const open = findings.filter(([c, l]) => l === 'FAIL' && (c === 'plan-fields' || c === 'waivers' || !waived.has(c)));

const stateFile = join(dir, '.gate.json');
let state = { rounds: 0, at: Date.now() };
try { const s = JSON.parse(readFileSync(stateFile, 'utf8')); if (Date.now() - s.at < STALE_MS) state = s; } catch {}

if (!open.length) { rmSync(stateFile, { force: true }); process.exit(0); }
if (state.rounds >= MAX_ROUNDS) { rmSync(stateFile, { force: true }); process.exit(0); }

state.rounds++; state.at = Date.now();
mkdirSync(dir, { recursive: true });
writeFileSync(stateFile, JSON.stringify(state));
const last = state.rounds === MAX_ROUNDS ? ' Last round: report anything still failing as OPEN in your reply.' : '';
const list = findings.slice(0, 25).map(([c, l, m]) => `${l} ${c}: ${m}`).join('\n');
process.stdout.write(JSON.stringify({
  decision: 'block',
  reason: `Design gate, round ${state.rounds} of ${MAX_ROUNDS}. Fix the FAILs (or waive under "## Waivers" with a written reason), then finish again.${last}\n${list}`,
}));
