#!/usr/bin/env node
/* Screenshots of every step (finished state) for visual review.
   node tools/shoot.mjs                       all scenes, light background
   node tools/shoot.mjs funnel grid           only these scene ids
   node tools/shoot.mjs --dark --out=DIR      dark background, other folder (default: <tmp>/gb-shots)
   node tools/shoot.mjs --anim=600 funnel     animated preview, picture taken 600 ms after each step starts
   node tools/shoot.mjs --lang=bi --shown     Chinese (cn) or bilingual (bi), only the scenes that are not hidden */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch, serve, openDeck } from './browser.mjs';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const a = args.find((x) => x.startsWith(`--${name}=`)); return a ? a.split('=')[1] : fallback; };
const ids = args.filter((a) => !a.startsWith('--'));
const out = path.resolve(opt('out', path.join(os.tmpdir(), 'gb-shots')));
const anim = Number(opt('anim', 0));
fs.mkdirSync(out, { recursive: true });

const server = await serve();
const browser = await launch();
try {
  const { page, errors } = await openDeck(browser, server.url, { theme: args.includes('--dark') ? 'dark' : 'light', anim: anim > 0, lang: opt('lang', 'en') });
  const scenes = await page.evaluate(() => Deck.scenes.map((s) => ({ id: s.id, steps: s.steps.length, hidden: !!(window.DeckHidden || {})[s.id] || !!s.hidden })));
  let n = 0;
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    if (ids.length && !ids.includes(sc.id)) continue;
    if (args.includes('--shown') && sc.hidden) continue;
    for (let step = 0; step < sc.steps; step++) {
      await page.evaluate(([a, b]) => Deck.go(a, b, 1), [i, step]);
      await page.waitForTimeout(anim || 120);
      const file = path.join(out, `${String(i + 1).padStart(2, '0')}-${sc.id}-${step}.png`);
      await page.screenshot({ path: file });
      n++;
    }
  }
  console.log(`${n} screenshots in ${out}`);
  if (errors.length) { console.log('Errors:\n  ' + errors.join('\n  ')); process.exitCode = 1; }
} finally {
  await browser.close();
  server.close();
}
