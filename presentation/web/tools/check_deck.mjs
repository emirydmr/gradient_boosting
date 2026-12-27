#!/usr/bin/env node
/* Checks before presenting: script syntax, local files, scene structure, then every step of every scene in headless
   Chromium (no script errors, no text outside the stage, no empty speaker notes). Layout still needs eyes: tools/shoot.mjs. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { root, launch, serve, openDeck } from './browser.mjs';
import { numberScript } from './build_notes.mjs';

const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const index = read('index.html');
const scripts = [...(index + read('archive.html')).matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
for (const rel of ['js', 'archive'].flatMap((dir) => fs.readdirSync(path.join(root, dir)).map((n) => dir + '/' + n))) {
  new vm.Script(read(rel), { filename: rel });
  if (rel.endsWith('.js') && !scripts.includes(rel) && !read('presenter.html').includes(rel)) console.warn(`warning: ${rel} is not loaded by index.html, presenter.html or archive.html`);
}
for (const name of ['index.html', 'presenter.html', 'archive.html', 'css/deck.css', 'css/gb.css', 'css/presenter.css']) {
  const src = read(name);
  const refs = name.endsWith('.html') ? [...src.matchAll(/(?:src|href)="([^"#?]+)/g)].map((m) => m[1]) : [...src.matchAll(/url\(['"]?([^'")#]+)/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (/^(https?:|data:)/.test(ref)) continue;
    assert.ok(fs.existsSync(path.resolve(root, path.dirname(name), ref)), `${name}: missing ${ref}`);
  }
}
assert.doesNotMatch(index, /https?:\/\//, 'index.html loads nothing from the internet');

// The font of the Chinese version has only the characters of the slides.
const drawn = new Set(read('vendor/fonts/zcool-kuaile.txt')), lost = [...new Set(read('js/lang-cn.js') + read('js/engine.js'))].filter((c) => /[\u3000-\u9fff\uff00-\uffef]/.test(c) && !drawn.has(c));
assert.equal(lost.join(''), '', 'the Chinese font lacks these characters, run tools/chinese_font.py');
numberScript();   // slide and click numbers in the talk script
const server = await serve();
const browser = await launch();
const problems = [];
try {
  const { page, errors } = await openDeck(browser, server.url);
  const info = await page.evaluate(() => ({
    scenes: Deck.scenes.map((s) => ({ id: s.id, ch: s.ch, kind: s.kind || 'content', hidden: !!s.hidden, steps: s.steps.map((t) => t.note || ''), cont: s.steps.map((t) => !!t.cont) })),
    chapters: Deck.chapters.map((c) => ({ name: c.name, divider: c.divider, sections: c.sections }))
  }));
  // The numbers count the sections of the talk script, so its order has to be the order of the deck.
  const script = [...fs.readFileSync(path.join(root, '../../TalkScript_GradientBoosting.md'), 'utf8').matchAll(/^<!-- scene: ([\w-]+)/gm)].map((m) => m[1]).join(' ');
  if (script !== info.scenes.map((s) => s.id).join(' ')) problems.push('TalkScript_GradientBoosting.md: the sections are not in the order of the slides, so the slide numbers are wrong');
  const ids = new Set(info.scenes.map((s) => s.id));
  assert.equal(ids.size, info.scenes.length, 'scene ids are unique');
  info.chapters.forEach((c) => (c.sections || []).forEach(([label, id]) => { if (!ids.has(id)) problems.push(`chapter "${c.name}": section "${label}" points to missing scene ${id}`); }));
  info.scenes.forEach((s) => s.steps.forEach((note, k) => { if (!note.trim()) problems.push(`${s.id} step ${k + 1}: empty speaker note`); }));
  let steps = 0;
  /** Every click of a version: script errors and text outside the stage. */
  async function walk(page, errors, label) {
    for (let i = 0; i < info.scenes.length; i++) {
      for (let k = 0; k < info.scenes[i].steps.length; k++) {
        const before = errors.length;
        await page.evaluate(([a, b]) => Deck.go(a, b, 1), [i, k]);
        await page.waitForTimeout(30);
        const outside = await page.evaluate(() => {
          const stage = document.getElementById('stage').getBoundingClientRect(), sx = stage.width / 1600, bad = [];
          const scene = document.querySelector('.scene.is-active');
          scene.querySelectorAll('text, p, div, span, li, b').forEach((el) => {
            if (el.closest('.is-hidden') || !el.textContent.trim() || el.children.length && el.tagName !== 'text') return;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return;
            const x0 = (r.left - stage.left) / sx, y0 = (r.top - stage.top) / sx, x1 = (r.right - stage.left) / sx, y1 = (r.bottom - stage.top) / sx;
            if (x0 < -2 || y0 < -2 || x1 > 1602 || y1 > 902) bad.push(el.textContent.trim().slice(0, 40) + ` [${x0.toFixed(0)},${y0.toFixed(0)} – ${x1.toFixed(0)},${y1.toFixed(0)}]`);
          });
          return bad;
        });
        outside.forEach((t) => problems.push(`${label}${info.scenes[i].id} step ${k + 1}: text outside the stage: ${t}`));
        errors.slice(before).forEach((e) => problems.push(`${label}${info.scenes[i].id} step ${k + 1}: ${e}`));
      }
    }
  }
  info.scenes.forEach((s) => { steps += s.steps.length; });
  const [cn, bi] = await Promise.all(['cn', 'bi'].map((lang) => openDeck(browser, server.url, { lang })));
  await Promise.all([walk(page, errors, ''), walk(cn.page, cn.errors, 'Chinese version, '), walk(bi.page, bi.errors, 'both languages, ')]);
  errors.forEach((e) => { if (!problems.some((p) => p.endsWith(e))) problems.push(e); });
  const shown = info.scenes.filter((s) => !s.hidden);
  const words = shown.filter((s) => s.ch < info.chapters.length - 1).reduce((n, s) => n + s.steps.filter((_, k) => !s.cont[k]).join(' ').split(/\s+/).filter(Boolean).length, 0);
  console.log(`${info.scenes.length} scenes (${info.scenes.length - shown.length} hidden), ${steps} steps; shown scenes: ${words} words of notes before the appendix (≈ ${Math.round(words / 130)} min at 130 wpm)`);
  // The archived slides only have to run without errors.
  const old = await openDeck(browser, server.url, { file: 'archive.html' });
  const count = await old.page.evaluate(async () => {
    let n = 0;
    for (let i = 0; i < Deck.scenes.length; i++) for (let k = 0; k < Deck.scenes[i].steps.length; k++) { Deck.go(i, k, 1); await new Promise((r) => setTimeout(r, 30)); n++; }
    return [Deck.scenes.length, n];
  });
  old.errors.forEach((e) => problems.push(`archive.html: ${e}`));
  console.log(`archive.html: ${count[0]} archived scenes, ${count[1]} steps`);
} finally {
  await browser.close();
  server.close();
}
if (problems.length) { console.log('Problems:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('All checks passed.');
