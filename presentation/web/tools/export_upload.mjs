#!/usr/bin/env node
/* Upload versions of the browser deck for the lab NAS, written to ../../upload/ as gradient-boosting-2026
   (adapted from the Transformer deck's tool):
     gradient-boosting-2026.html  one self-contained file (CSS, JS and fonts inlined),
       audience view only: no speaker notes, no control-tab texts, no link to the control tab
     gradient-boosting-2026.pptx / .pdf  every scene in its finished state as one full-slide
       picture, no animation; labels the live talk dims after use are shown at full strength;
       the PPTX has the speaker notes of every click, "(Click 1)", text, "(Click 2)", text; the PDF has no notes;
       hidden slides are included (hidden in the PPTX, marked "hidden" in the PDF)
   The default is the English set (no suffix) and the Chinese one (-cn). The bilingual one (-en-cn, --lang=bi) is not worked out yet:
   in js/lang-cn.js many Chinese lines still need a place on the slides.
   README.md: the note for the teacher, copied from ../../README_upload_cn.md.
   Checks: same scenes and steps as index.html, no note text left in the file, no file or network requests from a
   copy outside this folder, fonts loaded, no script errors.

   node tools/export_upload.mjs              # HTML, PPTX and PDF, English and Chinese
   node tools/export_upload.mjs --lang=cn    # one language only: en, cn or bi
   node tools/export_upload.mjs --html-only  # only the standalone HTML (needs acorn, no browser)
   node tools/export_upload.mjs --scale=1.2  # picture resolution (default 2: 3200 x 1800 px)

   Needs acorn (npm install --no-save --no-package-lock --prefix tools acorn), playwright-core with a Chromium,
   pptxgenjs and pdf-lib. They are looked up in $DECK_NODE_MODULES, tools/node_modules, then the Codex runtime;
   the Chromium is found by tools/browser.mjs. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch } from './browser.mjs';
import { buildNotes } from './build_notes.mjs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, '../../upload');
const NAME = 'gradient-boosting-2026';
const LANGS = { en: '', cn: '-cn', bi: '-en-cn' };   // file name suffix per language
let LANG = 'en', HTML_OUT = '', SLIDES_OUT = '';
function useLang(lang) { LANG = lang; SLIDES_OUT = path.join(outDir, NAME + LANGS[lang]); HTML_OUT = SLIDES_OUT + '.html'; }
const args = process.argv.slice(2);
const htmlOnly = args.includes('--html-only');
const langArg = (args.find((a) => a.startsWith('--lang=')) || '--lang=en,cn').slice(7);
const langs = langArg.split(',');
if (langs.some((l) => !(l in LANGS))) throw new Error(`--lang must be en, cn or bi, or several of them with commas, not ${langArg}`);
const scale = Number((args.find((a) => a.startsWith('--scale=')) || '--scale=2').slice(8));

const require = createRequire(import.meta.url);
const DEP_DIRS = [process.env.DECK_NODE_MODULES, path.join(root, 'tools', 'node_modules'),
  path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')].filter(Boolean);
function dep(name) {
  for (const dir of DEP_DIRS) { try { return require(require.resolve(name, { paths: [dir] })); } catch (e) { /* next */ } }
  throw new Error(`${name} not found in ${DEP_DIRS.join(', ')}`);
}
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const MIME = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml' };
function dataUri(file) {
  const type = MIME[path.extname(file).slice(1).toLowerCase()];
  if (!type) throw new Error(`no media type for ${file}`);
  return `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;
}

// ---- CSS: fonts become data URIs; of several font formats only the bundled one (woff2 first) is kept ----------------
function inlineCss(rel) {
  const dir = path.dirname(path.join(root, rel));
  let css = read(rel).replace(/src:([^;}]+)/g, (_m, list) => {
    const entries = list.split(',').map((e) => e.trim()).filter((e) => {
      const m = /url\((['"]?)([^'")]+)\1\)/.exec(e);
      return !m || m[2].startsWith('data:') || fs.existsSync(path.resolve(dir, m[2]));
    });
    const woff2 = entries.filter((e) => /format\(["']woff2["']\)/.test(e));
    if (!entries.length) throw new Error(`${rel}: no bundled file for src:${list}`);
    return 'src:' + (woff2.length ? woff2 : entries).join(',');
  });
  css = css.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, _q, ref) => (ref.startsWith('data:') ? m : `url("${dataUri(path.resolve(dir, ref))}")`));
  return css;
}

// ---- JS: strip control-tab texts and embed image assets --------
const PRESENTER_VARS = { CREDIT: "''", QA: '[]' };   // texts shown only in the control tab (story credits, Q&A preparation)
function stripScript(rel, source) {
  const acorn = dep('acorn');
  const ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'script' });
  const edits = [];
  const empty = (node) => { if (node) edits.push([node.start, node.end, "''"]); };
  const keyName = (p) => (p.key.type === 'Identifier' ? p.key.name : p.key.value);
  (function walk(node) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'Property' && !node.computed) {
      const key = keyName(node);
      if (key === 'note' || key === 'extra') {
        if (node.shorthand) edits.push([node.start, node.end, key + ": ''"]); else empty(node.value);
        return;
      }
    }
    // scene.extra = '...' / step.note = '...'
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && !node.left.computed &&
        ['note', 'extra'].includes(node.left.property.name)) { empty(node.right); return; }
    if (node.type === 'CallExpression') {
      const c = node.callee;
      // Deck.divider(id, sections, extra)
      if (c.type === 'MemberExpression' && c.object.name === 'Deck' && c.property.name === 'divider') { node.arguments.slice(2).forEach(empty); node.arguments.slice(0, 2).forEach(walk); return; }
    }
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && Object.hasOwn(PRESENTER_VARS, node.id.name) && node.init) {
      edits.push([node.init.start, node.init.end, PRESENTER_VARS[node.id.name]]); return;
    }
    if (node.type === 'Literal' && typeof node.value === 'string' && /^img\/[\w.-]+$/.test(node.value)) {
      edits.push([node.start, node.end, JSON.stringify(dataUri(path.join(root, node.value)))]); return;
    }
    for (const key of Object.keys(node)) {
      const v = node[key];
      if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v);
    }
  })(ast);
  edits.sort((a, b) => b[0] - a[0]);
  for (const [s, e, text] of edits) source = source.slice(0, s) + text + source.slice(e);
  acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'script' });
  return source;
}
function inlineScript(rel) {
  let source = read(rel);
  if (rel === 'js/connection.js') {
    // No control tab: the engine keeps its link object, which sends nothing.
    return "/* Standalone audience view: no control tab. */\nwindow.TalkLink = function () { return { follow: function () {}, send: function () {} }; };\n";
  }
  if (rel === 'js/engine.js') {
    const line = "    else if (k.toLowerCase() === 'p') openPresenter();\n";
    if (!source.includes(line)) throw new Error('engine.js: P key handler not found');
    source = source.replace(line, '');
  }
  if (rel !== 'js/data.js') source = stripScript(rel, source);
  if (/<\/script|<!--/i.test(source)) throw new Error(`${rel}: contains </script or <!--`);
  return source;
}

/** Scene ids marked `<!-- scene: id hidden -->` in the talk script: kept in the upload, skipped when presenting. */
function hiddenScenes() {
  const md = fs.readFileSync(path.resolve(root, '../../TalkScript_GradientBoosting.md'), 'utf8');
  return [...md.matchAll(/^<!-- scene: ([\w-]+) hidden -->/gm)].map((m) => m[1]);
}
function buildHtml() {
  const index = read('index.html');
  const title = /<title>([^<]*)<\/title>/.exec(index)[1];
  const css = [...index.matchAll(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g)].map((m) => m[1]);
  const js = [...index.matchAll(/<script src="([^"?]+)[^"]*"><\/script>/g)].map((m) => m[1]);
  const audienceScripts = js.filter(rel => rel !== 'js/notes.js' && rel !== 'js/notes-source.js');
  if (!css.length || !js.includes('js/engine.js')) throw new Error('index.html: stylesheets or scripts not found');
  const html = [
    '<!doctype html>', `<html lang="${LANG === 'cn' ? 'zh-Hans' : 'en'}">`, '<head>', '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${title}</title>`,
    '<!-- Standalone audience version of the browser deck. Keys: Right / Space next, Left back, Shift + arrows next / previous slide,',
    '     Home / End, number keys jump to chapters, R replays the animation, F opens full screen. Generated by presentation/web/tools/export_upload.mjs. -->',
    ...css.map((rel) => `<style>/* ${rel} */\n${inlineCss(rel)}\n</style>`),
    '</head>', '<body>',
    '<div id="viewport">', '  <div id="stage"><div id="scenes"></div></div>', '</div>',
    '<div id="announcement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>',
    '<noscript>This presentation needs JavaScript.</noscript>',
    `<script>/* hidden scenes: skipped by next and back; language of this file (?lang= still switches) */\nwindow.DeckHidden = ${JSON.stringify(hiddenScenes())};\nwindow.DeckLang = ${JSON.stringify(LANG)};\n</script>`,
    ...audienceScripts.map((rel) => `<script>/* ${rel} */\n${inlineScript(rel)}\n</script>`),
    '</body>', '</html>', ''
  ].join('\n');
  fs.writeFileSync(HTML_OUT, html);
  return { html, css, js: audienceScripts };
}

// ---- Browser checks and slide pictures -------------------------------------------------------------------------------------
async function scenesOf(page) {
  await page.waitForFunction(() => window.Deck && document.querySelector('.scene.is-active'));
  return page.evaluate(() => Deck.scenes.map((s) => ({ id: s.id, title: String(s.label || s.title).replace(/<[^>]+>/g, ''),
    steps: s.steps.length, hidden: !!s.hidden, notes: s.steps.map((t) => t.cont ? '…' : t.note || ''), extra: s.extra || '' })));
}
/** The PPTX notes of a slide: the number of every click and its text below it. */
const clickLabel = (k) => `(Click ${k + 1})`;
const slideNotes = (s) => s.notes.map((note, k) => clickLabel(k) + '\n' + note).join('\n\n');
/** pptxgenjs writes a note as one paragraph and loses its line breaks: one paragraph per line, the click numbers in bold. Then the
    finished file is checked: every slide has its clicks, in order. */
async function notesInParagraphs(buffer, scenes) {
  const zip = await dep('jszip').loadAsync(buffer);
  const body = /<a:p><a:r><a:rPr lang="en-US" dirty="0"\/><a:t>([\s\S]*?)<\/a:t><\/a:r><a:endParaRPr lang="en-US" dirty="0"\/><\/a:p>/;
  for (let i = 0; i < scenes.length; i++) {
    const file = `ppt/notesSlides/notesSlide${i + 1}.xml`, xml = await zip.file(file).async('string');
    if (!body.test(xml)) throw new Error(`${file}: note text not found, has pptxgenjs changed?`);
    const next = xml.replace(body, (_m, text) => text.split(/\r?\n/).map((line) => line.trim()
      ? `<a:p><a:r><a:rPr lang="en-US"${/^\(Click \d+\)$/.test(line) ? ' b="1"' : ''} dirty="0"/><a:t>${line}</a:t></a:r></a:p>` : '<a:p><a:endParaRPr lang="en-US" dirty="0"/></a:p>').join(''));
    const found = [...next.matchAll(/<a:t>(\(Click \d+\))<\/a:t>/g)].map((m) => m[1]).join(' ');
    if (found !== scenes[i].notes.map((_n, k) => clickLabel(k)).join(' ')) throw new Error(`${scenes[i].id}: the notes in the PPTX show ${found || 'no click'}, the slide has ${scenes[i].steps} clicks`);
    zip.file(file, next);
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
function leftovers(html, original) {
  // Every string literal of the output that is a piece of an original note or control-tab text.
  const acorn = dep('acorn');
  const corpus = original.flatMap((s) => [...s.notes, s.extra]).filter(Boolean).join('\n');
  const found = [];
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    (function walk(node) {
      if (!node || typeof node.type !== 'string') return;
      const text = node.type === 'Literal' && typeof node.value === 'string' ? node.value : node.type === 'TemplateElement' ? node.value.cooked : null;
      if (text && text.trim().length >= 30 && !text.startsWith('data:') && corpus.includes(text)) found.push(text);
      for (const key of Object.keys(node)) { const v = node[key]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); }
    })(acorn.parse(m[1], { ecmaVersion: 'latest', sourceType: 'script' }));
  }
  return found;
}

async function exportSlides(html) {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: scale });
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?preview=1');
    const original = await scenesOf(page);

    // Load a copy from a folder of its own: any file or network request beyond the page itself is a missing inline.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-standalone-'));
    const copy = path.join(tmp, path.basename(HTML_OUT));
    fs.copyFileSync(HTML_OUT, copy);
    const href = pathToFileURL(copy).href, requests = [], errors = [];
    page.on('request', (r) => { const u = r.url().split(/[?#]/)[0]; if (!u.startsWith('data:') && u !== href) requests.push(u); });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(href + '?preview=1');
    const standalone = await scenesOf(page);

    // Finished state of every scene: last step, reduced motion (preview mode). Labels that the live talk dims
    // after they were discussed (data-hot) are shown at full strength: on a static page everything is read at once.
    const shots = [];
    for (let i = 0; i < standalone.length; i++) {
      await page.evaluate((n) => { Deck.go(n, 'last', 1); document.querySelectorAll('.scene.is-active .is-cold').forEach((el) => el.classList.remove('is-cold')); }, i);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      await page.waitForFunction(() => [...document.querySelectorAll('.scene.is-active img')].every((im) => im.complete));
      await page.waitForTimeout(150);
      shots.push(await page.screenshot({ type: 'png' }));
    }
    const { fonts, slideText } = await page.evaluate(async () => {
      await document.fonts.ready;
      // slide text in every language: what is on the slides, plus the English keys of the Chinese dictionary and the titles
      return { fonts: [...document.fonts].map((f) => f.family.replace(/"/g, '') + ':' + f.status),
        slideText: [document.getElementById('scenes').textContent, ...Object.keys(Kit.dict || {}), ...Deck.scenes.map((s) => String(s.title))].join('\n') };
    });

    const problems = [];
    if (JSON.stringify(standalone.map((s) => [s.id, s.steps, s.hidden])) !== JSON.stringify(original.map((s) => [s.id, s.steps, s.hidden]))) problems.push('scenes, steps or hidden scenes differ from index.html');
    const noted = standalone.filter((s) => s.extra || s.notes.some(Boolean)).map((s) => s.id);
    if (noted.length) problems.push('notes left in the deck object: ' + noted.join(', '));
    const left = leftovers(html, original).filter((t) => !slideText.includes(t));   // quoted on a slide is fine
    if (left.length) problems.push('note text left in the file: ' + left.map((t) => JSON.stringify(t.slice(0, 60))).join(', '));
    if (requests.length) problems.push('requests outside the file: ' + requests.join(', '));
    for (const family of ['Zilla Slab', 'Zilla Slab Digits', 'Geist Mono', 'Noto Sans CJK SC', ...(LANG === 'en' ? [] : ['ZCOOL KuaiLe']), 'KaTeX_Main', 'KaTeX_Math']) {
      if (!fonts.some((f) => f === family + ':loaded')) problems.push(`font ${family} not loaded`);
    }
    if (errors.length) problems.push('script errors: ' + errors.join('; '));
    if (problems.length) throw new Error('Standalone check failed:\n  ' + problems.join('\n  '));
    fs.rmSync(tmp, { recursive: true, force: true });
    return { original, shots };
  } finally {
    await browser.close();
  }
}

async function writeDecks(scenes, shots) {
  const PptxGenJS = dep('pptxgenjs');
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';                                  // 13.333 x 7.5 in, 16:9 like the 1600 x 900 stage
  pptx.author = 'Emir Aydemir'; pptx.title = 'Gradient Boosting' + (LANG === 'en' ? '' : LANG === 'cn' ? '：梯度提升' : ' · 梯度提升');
  scenes.forEach((s, i) => {
    const slide = pptx.addSlide();
    slide.addImage({ data: 'image/png;base64,' + shots[i].toString('base64'), x: 0, y: 0, w: '100%', h: '100%', altText: s.title });
    slide.addNotes(slideNotes(s));
    if (s.hidden) slide.hidden = true;                          // hidden slides stay in the file, PowerPoint skips them
  });
  fs.writeFileSync(SLIDES_OUT + '.pptx', await notesInParagraphs(await pptx.write({ outputType: 'nodebuffer' }), scenes));

  const { PDFDocument, StandardFonts, rgb } = dep('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle('Gradient Boosting'); pdf.setAuthor('Emir Aydemir'); pdf.setCreator('presentation/web/tools/export_upload.mjs');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < shots.length; i++) {
    const img = await pdf.embedPng(shots[i]), page = pdf.addPage([960, 540]);
    page.drawImage(img, { x: 0, y: 0, width: 960, height: 540 });
    // A PDF cannot hide a page: hidden slides are marked in the corner instead.
    if (scenes[i].hidden) page.drawText('hidden', { x: 12, y: 12, size: 11, font, color: rgb(0.85, 0.25, 0.25) });
  }
  fs.writeFileSync(SLIDES_OUT + '.pdf', await pdf.save());
}

fs.mkdirSync(outDir, { recursive: true });
fs.copyFileSync(path.resolve(root, '../../README_upload_cn.md'), path.join(outDir, 'README.md'));
if (!htmlOnly) buildNotes();
for (const lang of langs) {
  useLang(lang);
  const { html, js } = buildHtml();
  console.log(`${path.relative(outDir, HTML_OUT)}: ${(html.length / 1e6).toFixed(2)} MB, ${js.length} scripts inlined`);
  if (htmlOnly) continue;
  const { original, shots } = await exportSlides(html);
  console.log(`standalone check (${lang}): ${original.length} scenes, ${original.reduce((n, s) => n + s.steps, 0)} steps as in index.html, no notes in the HTML, no outside requests, fonts loaded`);
  await writeDecks(original, shots);
  const hidden = original.filter((s) => s.hidden).length;
  for (const ext of ['.pptx', '.pdf']) console.log(`${path.basename(SLIDES_OUT + ext)}: ${original.length} slides (${hidden} hidden)${ext === '.pptx' ? ', notes for ' + original.reduce((n, s) => n + s.steps, 0) + ' clicks' : ''}, ${(fs.statSync(SLIDES_OUT + ext).size / 1e6).toFixed(1)} MB`);
}
