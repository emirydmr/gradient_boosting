#!/usr/bin/env node
/* Prints the numbers of the sales slides from js/store.js, the same data, models and settings the deck draws. For the fact register. */
import fs from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(fs.readFileSync(new URL('../js/store.js', import.meta.url), 'utf8'));
const n0 = (v) => v.toFixed(0), n1 = (v) => v.toFixed(1), n2 = (v) => v.toFixed(2), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, S = Store;
const show = (t) => (t.feature ? `${t.feature} > ${t.cut} (${show(t.no)} | ${show(t.yes)})` : n1(t.value));
const rows = S.weeks(2, 4), both = rows.concat(S.promoWeeks(9)), days = S.days(2024, 2025, 7), day = days.findIndex((d) => d.date === '2025-12-12');
console.log(`week 50: real ${rows.filter((d) => d.week === 50).map((d) => n0(d.sales)).join(' and ')}, OLS ${n0(S.ols(rows)({ week: 50 }))}, quadratic ${n0(S.quadratic(rows)({ week: 50 }))}`);
const learned = (name, f, keys, k = 1, d = 3) => console.log(`${name}: ` + f.coef.map((c, i) => `${['b0', ...keys][i]} ${(k * c).toFixed(d)} ± ${(k * f.se[i]).toFixed(d)}`).join(', ') + `; residual standard error ${n2(f.sigma)}`);
learned('OLS', S.ols(rows), ['week']); learned('multiple regression', S.multiple(both), ['week', 'promotion']); learned('quadratic regression', S.quadratic(rows), ['week', 'week²'], 1, 4);
console.log(`real effect of a promotion: ${S.bonus(20)}, before Christmas ${S.bonus(50)}; quadratic terms for 57 inputs: ${57 * 58 / 2}`);
const some = ['toChristmas', 'weekday', 'discount', 'day', 'temperature', 'holiday'], every = ['month', 'week', 'weekend', 'promotion', ...some];
learned('all features, dollars per day', S.regression(days, every), every, 1000, 1); learned('one of each group, dollars per day', S.regression(days, some), some, 1000, 1);
console.log(`data set row: ${JSON.stringify(days[day])}, 4-week average ${n1(mean(days.slice(day - 28, day).map((d) => d.sales)))}`);
console.log('correlations: ' + [['month', 'week'], ['month', 'toChristmas'], ['week', 'toChristmas'], ['weekday', 'weekend'], ['discount', 'promotion']].map(([a, b]) => `${a}/${b} ${n2(S.correlation(days, a, b))}`).join(', '));
console.log(`tree with all features: ${show(S.tree(days, 3, 10, ['year', 'month', 'week', 'day', 'weekday', 'weekend', 'toChristmas', 'temperature', 'discount', 'promotion', 'holiday']))}`);
console.log(`weekly trees: one split ${show(S.tree(rows, 1, 2))}; four leaves ${show(S.tree(rows, 2, 2))}; complete: ${S.leaves(S.tree(rows, 99, 1))} leaves`);
const forest = S.forest(rows, 100, 99, 5, 3).map((t) => S.ask(t, { week: 50 })), full = S.boost(rows, 1, 3), slow = S.boost(rows, .05, 150, 3);
console.log(`forest, week 50: first six trees ${forest.slice(0, 6).map(n0).join(', ')}; average of 100: ${n0(mean(forest))}`);
console.log(`boosting: average ${n1(full.start)}; ` + full.trees.map(show).join('; '));
const fresh = S.errors(slow, S.weeks(8, 99));
console.log(`early stopping: lowest error on new weeks at tree ${fresh.indexOf(Math.min(...fresh))} of 150`);
