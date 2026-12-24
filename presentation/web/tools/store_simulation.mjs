#!/usr/bin/env node
/* Prints the numbers of the sales slides from js/store.js, the same data, models and settings the deck draws. For the fact register. */
import fs from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(fs.readFileSync(new URL('../js/store.js', import.meta.url), 'utf8'));
const n0 = (v) => v.toFixed(0), n1 = (v) => v.toFixed(1), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, S = Store;
const rows = S.weeks(2, 4), promo = S.promoWeeks(9), both = rows.concat(promo), grid = Array.from({ length: 52 }, (_, i) => i + 1);
const off = (f) => n1(mean(grid.map((w) => Math.abs(f({ week: w, promo: 0 }) - S.truth(w))))), at50 = (f) => n0(f({ week: 50, promo: 0 }));
const show = (t) => (t.feature ? `${t.feature} > ${t.cut} (${show(t.no)} | ${show(t.yes)})` : n0(t.value));
const ols = S.ols(rows), quad = S.quadratic(rows), multi = S.multiple(both), two = S.tree(rows, 2, 2), deep = S.tree(rows, 99, 1);
const average = (trees) => (d) => mean(trees.map((t) => S.ask(t, d))), forest = average(S.forest(rows, 100, 99, 5, 3)), stumps = average(S.forest(rows, 100, 1, 1, 3));
const full = S.boost(rows, 1, 30), small = S.boost(rows, 0.1, 100), deeper = S.boost(rows, 0.1, 400, 3), boost = (d) => small.at(d.week, 100);
console.log(`week 50: real weeks ${rows.filter((d) => d.week === 50).map((d) => n0(d.sales)).join(' and ')}, truth ${n0(S.truth(50))}; week 2: real ${rows.filter((d) => d.week === 2).map((d) => n0(d.sales)).join(' and ')}, truth ${n0(S.truth(2))}`);
for (const [name, f] of [['OLS', ols], ['quadratic', quad], ['tree, four leaves', (d) => S.ask(two, d)], ['deep tree', (d) => S.ask(deep, d)], ['forest', forest], ['forest, one split per tree', stumps], ['boosting 0.1, 100 trees', boost]]) console.log(`  ${name}: week 50 ${at50(f)}, week 2 ${n0(f({ week: 2, promo: 0 }))}, distance from the true pattern ${off(f)}`);
console.log(`multiple regression: promotion ${n1(multi.coef[2])} in every week; true 6, before Christmas 30; quadratic terms for 57 inputs: ${57 * 58 / 2}`);
console.log(`trees: one split ${show(S.tree(rows, 1, 2))}; four leaves ${show(two)}; with promotion ${show(S.tree(both, 2, 2, ['week', 'promo']))}; depth 3 ${show(S.tree(both, 3, 2, ['week', 'promo']))}; deep: ${S.leaves(deep)} leaves for ${rows.length} weeks`);
console.log(`boosting: average ${n1(full.start)}; ` + full.trees.slice(0, 3).map(show).join('; '));
const seen = S.errors(deeper, rows), fresh = S.errors(deeper, S.weeks(8, 99)), best = fresh.indexOf(Math.min(...fresh));
console.log(`early stopping, trees with up to 8 leaves: lowest error on 416 new weeks ${fresh[best].toFixed(2)} at ${best} trees, ${fresh[200].toFixed(2)} at 200, ${fresh[400].toFixed(2)} at 400; training ${seen[best].toFixed(2)}, ${seen[200].toFixed(2)}`);
