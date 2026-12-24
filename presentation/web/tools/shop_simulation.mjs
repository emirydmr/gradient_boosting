#!/usr/bin/env node
/* Prints the numbers of the shop slides from js/shop.js, the same data and models the deck draws. For the fact register. */
import fs from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(fs.readFileSync(new URL('../js/shop.js', import.meta.url), 'utf8'));
const show = (t) => (t.feature ? `${Shop.question(t)} (yes: ${show(t.yes)} | no: ${show(t.no)})` : t.value.toFixed(1));
const at = (c, ns) => ns.filter((n) => n <= c.length).map((n) => `${n}: ${c[n - 1].toFixed(1)}`).join('  ');
const low = (c) => { const m = Math.min(...c); return `lowest ${m.toFixed(1)} at ${c.indexOf(m) + 1} trees`; };
const off = (m, n) => (Shop.next.reduce((a, d) => a + Math.abs(Shop.predict(m, d, n) - d.truth), 0) / Shop.next.length).toFixed(1);
const full = Shop.boost(1, 300, 2), small = Shop.boost(0.1, 300, 2), NS = [1, 2, 3, 4, 10, 30, 100, 300];
console.log(`Average sales per day in year one: ${full.start.toFixed(1)}`);
full.trees.slice(0, 5).forEach((t, i) => console.log(`  tree ${i + 1}: ${show(t)}`));
console.log('Average gap per day, trees of depth 2');
console.log('  full steps, year one (seen)    ', at(Shop.curve(full, Shop.days), NS));
console.log('  full steps, year two (unseen)  ', at(Shop.curve(full, Shop.next), NS), ' ', low(Shop.curve(full, Shop.next)));
console.log('  10 % steps, year two (unseen)  ', at(Shop.curve(small, Shop.next), NS), ' ', low(Shop.curve(small, Shop.next)));
console.log(`  noise nobody can predict         ${Shop.floor(Shop.next).toFixed(1)}`);
console.log('Average distance from the true pattern in year two, 100 trees');
console.log(`  forest, depth 2   ${off(Shop.forest(100, 2, 3))}\n  boosting, depth 2 ${off(small, 100)}\n  forest, full depth ${off(Shop.forest(100, 30, 3))}`);

// The simple pictures of the opening and chapters 1 to 3 (same settings as L.ice, L.guests and the scenes)
const days = Shop.icedays(40, 3), line = Shop.iceline(days), one = Shop.icetree(days, 1), two = Shop.icetree(days, 2, 3), n0 = (v) => v.toFixed(0);
console.log(`Ice creams at 27 degrees: OLS ${n0(line.a + 27 * line.b)}, tree with two levels ${n0(Shop.ask(two, { temp: 27 }))}, true pattern ${n0(Shop.icecream(27))}`);
console.log(`  tree: over ${one.cut.toFixed(1)}? ${n0(one.no.value)} / ${n0(one.yes.value)}; then over ${two.no.cut.toFixed(1)}? ${n0(two.no.no.value)} / ${n0(two.no.yes.value)}, over ${two.yes.cut.toFixed(1)}? ${n0(two.yes.no.value)} / ${n0(two.yes.yes.value)}; asked to the end: ${Shop.leaves(Shop.icetree(days, 40))} answers`);
const guests = Shop.guests(10, 8, 3), guest = { temp: 33, hour: 11 }, logit = Shop.guestline(guests), boxes = Shop.guesttree(guests, 2, 3), vote = Shop.guestforest(guests, 100, 40, 1, 3);
const name = (ice) => (ice ? 'ice cream' : 'coffee'), wrong = (f) => guests.filter((d) => f(d) !== d.ice).length;
console.log(`Guest at 33 degrees, 11:00: logistic regression ${name(logit.ask(guest))}, tree ${name(Shop.ask(boxes, guest) > .5)}, forest ${vote.filter((t) => Shop.ask(t, guest) > .5).length} of 100 for ice cream`);
console.log(`  wrong about the ${guests.length} guests: logistic regression ${wrong(logit.ask)}, tree ${wrong((d) => +(Shop.ask(boxes, d) > .5))} (over ${boxes.cut.toFixed(1)} degrees, after ${boxes.yes.cut.toFixed(2)} h), unusual guests ${wrong((d) => Shop.icelover(d.temp, d.hour))}`);
