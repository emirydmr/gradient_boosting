/* Shared by the tools: dependency lookup, a headless Chromium, and a static server for this folder. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { notesSource } from './build_notes.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
export const DEP_DIRS = [process.env.DECK_NODE_MODULES, path.join(root, 'tools', 'node_modules'),
  path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')].filter(Boolean);

/** require() a package from $DECK_NODE_MODULES, tools/node_modules or the Codex runtime. */
export function dep(name) {
  for (const dir of DEP_DIRS) { try { return require(require.resolve(name, { paths: [dir] })); } catch (e) { /* next */ } }
  throw new Error(`${name} not found in ${DEP_DIRS.join(', ')}`);
}

/** A Chromium to drive: $CHROME_PATH, the newest Playwright headless shell, or Google Chrome. */
export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const cache of [path.join(os.homedir(), 'Library/Caches/ms-playwright'), path.join(os.homedir(), '.cache/ms-playwright')]) {
    if (!fs.existsSync(cache)) continue;
    const shells = fs.readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse();
    for (const d of shells) {
      for (const sub of fs.readdirSync(path.join(cache, d))) {
        const exe = path.join(cache, d, sub, 'chrome-headless-shell');
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  return fs.existsSync(mac) ? mac : undefined;
}

export async function launch() {
  const { chromium } = dep('playwright-core');
  return chromium.launch({ executablePath: chromePath() });
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
/** Serve this folder on a free local port. */
export function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'js/notes-source.js') {
      try {
        const script = notesSource();
        res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(script);
      } catch (err) {
        res.writeHead(404);
        res.end(err.message);
      }
      return;
    }
    const file = path.resolve(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() })));
}

/** Open the audience view in preview mode (finished states, no animation) and wait for the deck. */
export async function openDeck(browser, base, { theme = 'light', anim = false, scale = 1, lang = 'en', file = 'index.html' } = {}) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}${file}?preview=1${anim ? '&anim=1' : ''}&theme=${theme}${lang !== 'en' ? '&lang=' + lang : ''}`);
  await page.waitForFunction(() => window.Deck && document.querySelector('.scene.is-active'));
  await page.evaluate(() => document.fonts.ready);
  return { page, errors };
}
