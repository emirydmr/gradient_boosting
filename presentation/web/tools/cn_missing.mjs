#!/usr/bin/env node
/* Lists the slide text of shown scenes that js/lang-cn.js neither translates nor keeps in English on purpose, grouped by scene:
   node tools/cn_missing.mjs            all missing strings (scene id, then the exact English text = the dictionary key)
   node tools/cn_missing.mjs --all      also strings that already have a translation */
import { launch, serve, openDeck } from './browser.mjs';
const all = process.argv.includes('--all');
const server = await serve(); const browser = await launch();
try {
  const { page } = await openDeck(browser, server.url);
  const n = await page.evaluate(() => Deck.scenes.length);
  for (let i = 0; i < n; i++) await page.evaluate((k) => Deck.go(k, 'last', 1), i);
  const rows = await page.evaluate((everything) => {
    const hidden = new Set(Deck.scenes.filter((s) => s.hidden).map((s) => s.id)), seen = new Set(), out = [];
    const titles = Deck.scenes.filter((s) => !s.hidden).flatMap((s) => [['(title)', String(s.title)], ...s.steps.filter((t) => t.title).map((t) => ['(title)', t.title])]);
    Deck.chapters.forEach((c) => titles.push(['(chapter)', c.name]));
    titles.concat(Kit.seen).forEach(([id, s]) => {
      if (hidden.has(id) || id === 'appendix-sources' || !/[A-Za-z]/.test(s) || seen.has(s) || /<|\n/.test(s)) return;   // formulas (KaTeX HTML) are not translated
      seen.add(s);
      if (everything || Kit.entry(s) === undefined && !Kit.keep.some((k) => k instanceof RegExp ? k.test(s) : k === s)) out.push(id + '\t' + s);
    });
    return out;
  }, all);
  console.log(rows.join('\n'));
  console.error(`${rows.length} ${all ? 'strings' : 'strings without a Chinese entry'}`);
} finally { await browser.close(); server.close(); }
