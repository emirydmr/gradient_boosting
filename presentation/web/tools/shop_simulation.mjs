#!/usr/bin/env node
/* Prints the numbers of the shop slides from js/shop.js, the same data, models and settings the deck draws. For the fact register. */
import fs from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(fs.readFileSync(new URL('../js/shop.js', import.meta.url), 'utf8'));
const n0 = (v) => v.toFixed(0), n1 = (v) => v.toFixed(1), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

const days = Shop.icedays(40, 3), line = Shop.iceline(days), one = Shop.icetree(days, 1), two = Shop.icetree(days, 2, 3);
const grid = Array.from({ length: 291 }, (_, k) => 6.5 + k / 10), off = (f) => n1(mean(grid.map((t) => Math.abs(f(t) - Shop.icecream(t)))));
const forest = (trees) => (t) => mean(trees.map((k) => Shop.ask(k, { temp: t })));
const full = Shop.iceboost(days, 1, 30), small = Shop.iceboost(days, 0.1, 600), deep = forest(Shop.iceforest(days, 100, 40, 4, 3)), stumps = forest(Shop.iceforest(days, 100, 1, 1, 3));
console.log('Regression, 40 days');
console.log(`  at 27 degrees: OLS ${n0(line.a + 27 * line.b)}, tree with four leaves ${n0(Shop.ask(two, { temp: 27 }))}, forest ${n0(deep(27))}, boosting (rate 0.1, 100 trees) ${n0(small.at(27, 100))}, true pattern ${n0(Shop.icecream(27))}`);
console.log(`  tree: split ${n1(one.cut)}: ${n0(one.no.value)} / ${n0(one.yes.value)}; then ${n1(two.no.cut)}: ${n0(two.no.no.value)} / ${n0(two.no.yes.value)}, ${n1(two.yes.cut)}: ${n0(two.yes.no.value)} / ${n0(two.yes.yes.value)}; without a limit: ${Shop.leaves(Shop.icetree(days, 40))} leaves`);
console.log(`  boosting: average ${n1(full.start)}; ` + full.trees.slice(0, 2).map((t, i) => `tree ${i + 1} at ${n1(t.cut)}: ${n0(t.no.value)} / ${n0(t.yes.value)}`).join('; '));
console.log(`  distance from the true pattern: OLS ${off((t) => line.a + line.b * t)}, forest of deep trees ${off(deep)}, forest with one split per tree ${off(stumps)}, boosting ${off((t) => small.at(t, 100))}`);
const seen = Shop.icegaps(small, days), fresh = Shop.icegaps(small, Shop.icedays(400, 77)), best = fresh.indexOf(Math.min(...fresh));
console.log(`  early stopping: lowest error on 400 new days ${n1(fresh[best])} at ${best} trees, ${n1(fresh[600])} at 600; training error ${n1(seen[best])} and ${n1(seen[600])}`);

const guests = Shop.guests(10, 8, 3), guest = { temp: 33, hour: 11 }, logit = Shop.guestline(guests), boxes = Shop.guesttree(guests, 2, 3), vote = Shop.guestforest(guests, 100, 40, 1, 3), boost = Shop.guestboost(guests, 1, 2, 3);
const name = (ice) => (ice ? 'ice cream' : 'coffee'), wrong = (f) => guests.filter((d) => f(d) !== d.ice).length, percent = (v) => n0(100 * v + 1e-6) + ' %';
console.log('Classification, 80 guests');
console.log(`  33 degrees, 11:00: logistic regression ${name(logit.ask(guest))}, tree ${name(Shop.ask(boxes, guest) > .5)}, forest ${vote.filter((t) => Shop.ask(t, guest) > .5).length} of 100 for ice cream, boosting ${[0, 1, 2].map((n) => percent(boost.chance(guest, n))).join(' -> ')} ice cream`);
console.log(`  wrong of ${guests.length}: logistic regression ${wrong(logit.ask)}, tree ${wrong((d) => +(Shop.ask(boxes, d) > .5))}, boosting with two trees ${wrong((d) => +(boost.chance(d, 2) > .5))}, unusual guests ${wrong((d) => Shop.icelover(d.temp, d.hour))}`);
console.log(`  splits: tree ${n1(boxes.cut)} degrees and ${boxes.yes.cut.toFixed(2)} h; boosting ${boost.trees.map((t) => `${t.feature} ${t.cut.toFixed(2)}`).join(', ')}`);
