#!/usr/bin/env node
// Lab INP probe: loads a page in Chromium, performs real input, reports per-interaction latency split into phases.
// Usage (run from the project dir so its playwright/puppeteer resolves):
//   node inp-probe.mjs <url> [--cpu 4] [--runs 3] <step>...
// Steps run in order: click:<css> | type:<css>::<text> | press:<key>
import { createRequire } from 'node:module';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : Number(args.splice(i, 2)[1]); };
const cpu = flag('--cpu', 4), runs = flag('--runs', 3);
const [url, ...steps] = args;
if (!url || !steps.length) { console.error('usage: inp-probe.mjs <url> [--cpu N] [--runs N] click:<css> | type:<css>::<text> | press:<key> ...'); process.exit(2); }

const req = createRequire(join(process.cwd(), 'x.js'));
let lib, kind;
for (kind of ['playwright', 'puppeteer']) { try { lib = req(kind); break; } catch {} }
if (!lib) { console.error('neither playwright nor puppeteer is installed in this project'); process.exit(2); }

// Runs in the page before any script: collect Event Timing (grouped by interactionId) and long animation frames.
const observe = () => {
  const interactions = {}, loaf = [];
  window.__inp = { interactions, loaf };
  new PerformanceObserver(l => {
    for (const e of l.getEntries()) {
      if (!e.interactionId) continue;
      const cur = interactions[e.interactionId];
      if (cur && cur.duration >= e.duration) continue;
      interactions[e.interactionId] = {
        type: e.name, target: e.target?.tagName?.toLowerCase() + (e.target?.id ? '#' + e.target.id : ''),
        duration: e.duration, inputDelay: e.processingStart - e.startTime,
        processing: e.processingEnd - e.processingStart,
        presentation: e.startTime + e.duration - e.processingEnd,
      };
    }
  }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
  try {
    new PerformanceObserver(l => l.getEntries().forEach(e => loaf.push({
      duration: e.duration, blocking: e.blockingDuration,
      scripts: e.scripts.map(s => `${s.invoker} ${s.sourceURL}:${s.sourceCharPosition} ${Math.round(s.duration)}ms`),
    }))).observe({ type: 'long-animation-frame', buffered: true });
  } catch {} // shortcut: LoAF is Chromium 123+, no attribution without it
};

async function once(browser) {
  const page = await browser.newPage();
  if (cpu > 1) {
    const cdp = kind === 'playwright' ? await page.context().newCDPSession(page) : await page.createCDPSession();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  if (kind === 'playwright') await page.addInitScript(observe); else await page.evaluateOnNewDocument(observe);
  await page.goto(url, { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1000)); // let startup work settle so it isn't blamed on the first click
  for (const s of steps) {
    const [op, rest] = [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)];
    if (op === 'click') await page.click(rest);
    else if (op === 'type') { const [sel, text] = rest.split('::'); await page.click(sel); await page.keyboard.type(text); }
    else if (op === 'press') await page.keyboard.press(rest);
    else throw new Error(`unknown step: ${s}`);
    await new Promise(r => setTimeout(r, 600)); // the entry is reported after the next paint
  }
  const out = await page.evaluate(() => window.__inp);
  await page.close();
  return out;
}

const browser = await lib.chromium?.launch() ?? await lib.launch();
const results = [];
for (let i = 0; i < runs; i++) results.push(await once(browser));
await browser.close();

const round = n => Math.round(n);
const summary = results.map(r => {
  const list = Object.values(r.interactions).sort((a, b) => b.duration - a.duration);
  // INP is the worst interaction until 50 exist, then the 98th percentile; probes rarely reach 50.
  const inp = list[Math.min(list.length - 1, Math.floor(list.length / 50))];
  return { inp: inp && round(inp.duration), worst: inp && Object.fromEntries(Object.entries(inp).map(([k, v]) => [k, typeof v === 'number' ? round(v) : v])), loaf: r.loaf.filter(f => f.blocking > 0).slice(0, 5) };
});
const sorted = summary.map(s => s.inp).filter(Boolean).sort((a, b) => a - b);
console.log(JSON.stringify({ url, cpuThrottle: cpu, runs, medianInpMs: sorted[Math.floor(sorted.length / 2)] ?? null, perRun: summary }, null, 2));
