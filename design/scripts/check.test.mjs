// Run: node --test design/scripts/check.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CHECK = join(dirname(fileURLToPath(import.meta.url)), 'check.mjs');
const PLAN = `Kind: place | Primary action: Book -> #book
Signature: menu as a ticket stub | CSS perforation
Unlike: a menu printed like a ticket
Files: src
## Sections
1. hero
2. menu
`;
const GOOD = '<section><h1>Book a table</h1></section><section><h2>Tonight\'s menu</h2></section>';

function project(html, plan = PLAN, extra = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'gate-'));
  mkdirSync(join(cwd, '.design')); mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, '.design', 'plan.md'), plan);
  writeFileSync(join(cwd, 'src', 'index.html'), html);
  for (const [name, text] of Object.entries(extra)) writeFileSync(join(cwd, 'src', name), text);
  return cwd;
}
function run(cwd) {
  const r = spawnSync('node', [CHECK], { input: JSON.stringify({ cwd }), encoding: 'utf8' });
  return { status: r.status, out: r.stdout ? JSON.parse(r.stdout) : null };
}

test('silent without a plan', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'gate-'));
  assert.deepEqual(run(cwd), { status: 0, out: null });
});

test('clean page passes', () => assert.equal(run(project(GOOD)).out, null));

test('slop word, placeholder and 12-word headline block', () => {
  const { out } = run(project('<h1>Unlock one two three four five six seven eight nine ten eleven</h1><p>Lorem ipsum</p>'));
  assert.equal(out.decision, 'block');
  for (const id of ['slop', 'placeholder', 'headline']) assert.match(out.reason, new RegExp(`FAIL ${id}`));
});

test('unfilled plan field blocks and cannot be waived', () => {
  const plan = PLAN.replace('menu as a ticket stub | CSS perforation', '<what> | <how>') + '## Waivers\n- plan-fields: this is a long enough reason\n';
  assert.match(run(project(GOOD, plan)).out.reason, /FAIL plan-fields/);
});

test('waiver with a real reason clears a FAIL; a short one does not', () => {
  const bad = '<p>Unlock</p>' + GOOD;
  assert.equal(run(project(bad, PLAN + '## Waivers\n- slop: quoted from the client brief\n')).out, null);
  assert.equal(run(project(bad, PLAN + '## Waivers\n- slop: ok\n')).out.decision, 'block');
});

test('warnings alone do not block', () => {
  assert.equal(run(project(GOOD + '<p>a — b — c — d</p>')).out, null);
});

test('releases after three blocking rounds and resets', () => {
  const cwd = project('<p>Unlock</p>' + GOOD);
  for (let i = 1; i <= 3; i++) assert.match(run(cwd).out.reason, new RegExp(`round ${i} of 3`));
  assert.equal(run(cwd).out, null);
  assert.equal(existsSync(join(cwd, '.design', '.gate.json')), false);
});

test('button labels, exclamation marks and # links warn without blocking; TBD blocks', () => {
  assert.equal(run(project(GOOD + '<a href="#">Discover</a><p>Welcome!</p>')).out, null);
  assert.match(run(project(GOOD + '<p>Price TBD</p>')).out.reason, /FAIL placeholder/);
  const warn = run(project(GOOD + '<a href="#">Discover</a><p>Hi!</p><p>Unlock</p>')).out.reason;
  for (const id of ['button-label', 'exclamation', 'dead-link']) assert.match(warn, new RegExp(`WARN ${id}`));
});

test('long headlines are not flagged on app kinds', () => {
  const long = '<h1>One two three four five six seven eight nine ten eleven twelve</h1>' + GOOD;
  assert.equal(run(project(long, PLAN.replace('Kind: place', 'Kind: dashboard'))).out, null);
  assert.match(run(project(long)).out.reason, /FAIL headline/);
});

test('stylesheet and utility-class tells warn without blocking; style files skip copy and count checks', () => {
  const css = 'h1 { background-clip: text; transition: all .3s; border-left: 4px solid red; box-shadow: 4px 4px 0 #000; letter-spacing: -0.05em; text-align: justify; animation: marquee 9s; }\n.a { animation: pulse 1s bounce; }\n/* — — — Unlock */';
  const out = run(project(GOOD + '<p class="animate-bounce bg-clip-text">x</p>', PLAN, { 'site.css': css, 'site.scss': '.x{}' }));
  assert.equal(out.out, null);
  const warn = run(project('<p>Unlock</p>' + GOOD, PLAN, { 'site.css': css })).out.reason;
  for (const id of ['gradient-text', 'transition-all', 'side-stripe', 'hard-shadow', 'tight-tracking', 'justified', 'marquee', 'bounce']) assert.match(warn, new RegExp(`WARN ${id}`));
  assert.doesNotMatch(warn, /em-dash|plan-match|FAIL slop: src\/site\.css/);
});

test('a plan whose Files holds only a stylesheet is accepted', () => {
  const cwd = project(GOOD, PLAN.replace('Files: src', 'Files: src/site.css'), { 'site.css': 'a { color: red }' });
  assert.equal(run(cwd).out?.reason?.match(/plan-fields/), undefined);
});

test('PHP templates are scanned like markup', () => {
  const cwd = project('', PLAN.replace('Files: src', 'Files: src/page.php'), { 'page.php': '<?php get_header(); ?><section><h1>Unlock</h1></section><section><h2>Menu</h2></section>' });
  assert.match(run(cwd).out.reason, /FAIL slop: src\/page\.php/);
});
