#!/usr/bin/env node
/* The classification example: trains one tree, a random forest and gradient boosting on the real Spambase mails (data/spambase)
   and writes what the slides show to js/spam-data.js. node tools/spam_models.mjs */
import fs from 'node:fs';
const DATA = new URL('../../../data/spambase/', import.meta.url), OUT = new URL('../js/spam-data.js', import.meta.url);
const names = fs.readFileSync(new URL('spambase.names', DATA), 'utf8').split('\n').filter((l) => /^(word|char|capital)_/.test(l)).map((l) => l.slice(0, l.lastIndexOf(':')).trim());
const rows = fs.readFileSync(new URL('spambase.data', DATA), 'utf8').trim().split('\n').map((l) => l.split(',').map(Number));
const K = names.length;
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// One third of the mails is kept aside for testing.
const r = rng(1), order = rows.map((_, i) => i);
for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
const test = order.slice(0, 1534).map((i) => rows[i]), train = order.slice(1534).map((i) => rows[i]);
const spam = train.map((d) => d[K]), all = train.map((_, i) => i);
const values = names.map((_, f) => [...new Set(train.map((d) => d[f]))].sort((a, b) => a - b));
const bin = names.map((_, f) => { const at = new Map(values[f].map((v, i) => [v, i])); return Int32Array.from(train, (d) => at.get(d[f])); });

/** Tree on squared error (for 0/1 targets the same splits as the Gini index). leaf(idx): what a leaf says. */
function grow(y, idx, depth, minLeaf, tries, random, leaf) {
  const n = idx.length, sum = idx.reduce((s, i) => s + y[i], 0), node = { n, value: leaf(idx) };
  if (!depth || n < 2 * minLeaf) return node;
  let features = names.map((_, f) => f), best = null;
  if (tries < K) { for (let i = 0; i < tries; i++) { const j = i + Math.floor(random() * (K - i)); [features[i], features[j]] = [features[j], features[i]]; } features = features.slice(0, tries); }
  for (const f of features) {
    const count = new Int32Array(values[f].length), total = new Float64Array(values[f].length);
    for (const i of idx) { count[bin[f][i]]++; total[bin[f][i]] += y[i]; }
    for (let v = 0, nl = 0, sl = 0, last = -1; v < count.length; v++) {
      if (!count[v]) continue;
      if (last >= 0 && nl >= minLeaf && n - nl >= minLeaf) {
        const gain = sl * sl / nl + (sum - sl) ** 2 / (n - nl) - sum * sum / n;
        if (gain > 1e-9 && (!best || gain > best.gain)) best = { gain, f, cut: (values[f][last] + values[f][v]) / 2 };
      }
      nl += count[v]; sl += total[v]; last = v;
    }
  }
  if (!best) return node;
  node.f = best.f; node.cut = best.cut;
  node.no = grow(y, idx.filter((i) => train[i][best.f] <= best.cut), depth - 1, minLeaf, tries, random, leaf);
  node.yes = grow(y, idx.filter((i) => train[i][best.f] > best.cut), depth - 1, minLeaf, tries, random, leaf);
  return node;
}
const ask = (t, d) => { while (t.f !== undefined) t = d[t.f] > t.cut ? t.yes : t.no; return t.value; };
const leaves = (t) => (t.f === undefined ? 1 : leaves(t.no) + leaves(t.yes));
const share = (idx) => idx.reduce((s, i) => s + spam[i], 0) / idx.length;
const wrong = (says) => Math.round(1000 * test.filter((d, i) => says(d, i) !== d[K]).length / test.length) / 10;   // percent of the test mails

const small = grow(spam, all, 2, 20, K, null, share), deep = grow(spam, all, 99, 1, K, null, share);
const random = rng(3), forest = Array.from({ length: 100 }, () => grow(spam, all.map(() => Math.floor(random() * all.length)), 99, 1, 7, random, share));
const votes = test.map((d) => forest.map((t) => (ask(t, d) > .5 ? 1 : 0))), count = votes.map((v) => v.reduce((a, b) => a + b, 0));

/** Gradient boosting with log loss: trees with up to four leaves, learning rate 0.1. chance[m]: spam probability of every test mail after m trees. */
const sigmoid = (v) => 1 / (1 + Math.exp(-v)), RATE = .1, start = Math.log(share(all) / (1 - share(all)));
const z = spam.map(() => start), zt = test.map(() => start), chance = [zt.map(sigmoid)];
let boostLeaves100 = 0;
for (let m = 0; m < 100; m++) {
  const p = z.map(sigmoid), error = spam.map((y, i) => y - p[i]);
  const tree = grow(error, all, 2, 10, K, null, (idx) => { let up = 0, down = 0; for (const i of idx) { up += error[i]; down += p[i] * (1 - p[i]); } return up / Math.max(down, 1e-9); });
  boostLeaves100 += leaves(tree);
  train.forEach((d, i) => { z[i] += RATE * ask(tree, d); }); test.forEach((d, i) => { zt[i] += RATE * ask(tree, d); });
  chance.push(zt.map(sigmoid));
}

// The mail on the slides: a spam mail without "$" and "remove" that the small tree misses and most trees of the forest recognise.
const free = ['char_freq_$', 'word_freq_remove'].map((n) => names.indexOf(n));
const pick = test.findIndex((d, i) => d[K] === 1 && free.every((f) => d[f] === 0) && count[i] >= 80 && count[i] <= 92 && chance[100][i] > .8);
const mail = test[pick], label = (f) => names[f].replace(/^(word|char)_freq_/, '');
const top = names.map((_, f) => f).filter((f) => f < 54 && mail[f] > 0).sort((a, b) => mail[b] - mail[a]).slice(0, 4);
const node = (t) => (t.f === undefined ? { n: t.n, spam: t.value } : { n: t.n, spam: t.value, name: label(t.f), kind: names[t.f].split('_')[0], cut: t.cut, no: node(t.no), yes: node(t.yes) });
const out = {
  mails: rows.length, inputs: K, train: train.length, test: test.length, tree: node(small),
  mail: { words: top.map((f) => ({ name: label(f), share: mail[f] })), votes: votes[pick], chance: chance.map((c) => Math.round(1000 * c[pick]) / 1000) },
  models: [
    { name: 'one deep tree', trees: 1, leaves: leaves(deep), wrong: wrong((d) => +(ask(deep, d) > .5)) },
    { name: 'random forest', trees: 100, leaves: forest.reduce((s, t) => s + leaves(t), 0), wrong: wrong((d, i) => +(count[i] > 50)) },
    { name: 'gradient boosting', trees: 100, leaves: boostLeaves100, wrong: wrong((d, i) => +(chance[100][i] > .5)) }
  ]
};
fs.writeFileSync(OUT, '/* Written by tools/spam_models.mjs from the Spambase data (UCI, CC BY 4.0). Do not edit by hand. */\nwindow.Spam = ' + JSON.stringify(out) + ';\n');
console.log(`small tree: ${wrong((d) => +(ask(small, d) > .5))} % of the test mails wrong`);
console.log(JSON.stringify({ ...out, mail: { ...out.mail, votes: count[pick], chance: [0, 1, 2, 3, 5, 10, 20, 50, 100].map((m) => out.mail.chance[m]) } }, null, 1));
