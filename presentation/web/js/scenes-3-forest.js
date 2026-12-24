/* Random forest: many deep trees averaged, the same as a vote, then the mistake that averaging cannot repair. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, COUNTS = [1, 2, 3, 5, 8, 12, 20, 35, 60, 100];
  Deck.sections('forest', [['Average of many trees', 'forest-average'], ['Classification', 'forest-vote'], ['What averaging cannot fix', 'forest-shared-error']]);

  /** minLeaf 4: a tree of the forest stops at four days per answer (forests for numbers usually stop at about five).
      Adds trees one by one: thin lines for the first trees, the thick line is their average. */
  function crowd(c, trees, thin, depth) {
    var lines = trees.slice(0, thin).map(function (t) { var p = c.path('.forest.thin'); p.setAttribute('d', c.level(function (x) { return Shop.ask(t, { temp: x }); })); return p; });
    var red = s('path', { class: 'g-miss' }); c.layer.appendChild(red);
    var truth = s('path', { class: 'g-truth', d: c.level(Shop.icecream) }); c.layer.appendChild(truth);
    var avg = c.path('.forest'); avg.style.strokeWidth = 7;
    var level = COUNTS.map(function (n) { return c.grid.map(function (g) { var v = 0; for (var m = 0; m < n; m++) v += Shop.ask(trees[m], { temp: g }); return v / n; }); });
    var grove = L.grove(CX - 171, 80, 10, 100, 38, 'var(--q)'), number = c.text(CX, 510, '', 44, { 'text-anchor': 'middle', style: 'font-weight:700' });
    var note = c.text(CX, 552, '', 28, { 'text-anchor': 'middle', class: 't-ink2' });
    c.svg.append(L.name('Random forest', 'var(--q)'), grove, number, note);
    c.dots.forEach(function (e) { e.style.opacity = .3; });
    return {
      red: red, truth: truth,
      render: function (k) {
        var i = Math.min(Math.floor(k), COUNTS.length - 2), t = k - i, n = Math.round(Kit.lerp(COUNTS[i], COUNTS[i + 1], t));
        var f = function (g) { var j = Math.round((g - 6.5) * 10); return Kit.lerp(level[i][j], level[i + 1][j], t); };
        avg.setAttribute('d', c.level(f)); red.setAttribute('d', c.miss(f));
        lines.forEach(function (p, m) { p.style.opacity = m < n ? '' : 0; });
        grove.light(n); number.textContent = n === 1 ? '1 tree' : 'average of ' + n + ' trees'; note.textContent = depth === 1 ? 'one split per tree' : '';
      }
    };
  }
  function scene(def, depth, minLeaf, extra) {
    def.stepCount = 2; def.ch = Deck.chapter.forest;
    def.build = function (body, ctx) {
      var c = L.ice(body, def.label), w = crowd(c, Shop.iceforest(c.days, 100, depth, minLeaf, 3), 12, depth), END = COUNTS.length - 1;
      var say = extra(c, w);
      return { step: function (i) {
        w.render(END); w.truth.style.opacity = i; w.red.style.opacity = i && depth === 1 ? 1 : 0; say.style.opacity = i;
        if (i === 0 && ctx.animate && ctx.forward) { w.render(0); ctx.later(900, function () { ctx.run(4500, function (t) { w.render(END * t); }); }); }
      } };
    };
    L.scene(def);
  }
  function words(c, x, y, str, cls) { var g = s('g.tween', c.text(x, y, str, 24, { 'text-anchor': 'middle', class: cls, style: 'font-weight:700' })); c.svg.append(g); return g; }

  scene({ id: 'forest-average', title: 'Average of many trees', label: 'Many deep trees, each on its own random days, and their average' }, 40, 4, function (c) {
    return words(c, c.X(22.4), c.Y(178), 'true pattern', 't-v');
  });
  L.scene({
    id: 'forest-vote', ch: Deck.chapter.forest, title: 'Classification: the trees vote',
    stepCount: 1,
    build: function (body, ctx) {
      var c = L.guests(body, 'A hundred trees vote: ice cream or coffee; the colour of the chart shows how clear the vote is'), trees = Shop.guestforest(c.rows, 100, 40, 1, 3);
      var ice = trees.map(function (t) { return Shop.ask(t, c.ask) > .5; }), maps = c.votes(trees, COUNTS); maps.forEach(function (e) { c.back.appendChild(e); });
      c.marks.forEach(function (e) { e.style.opacity = .45; });
      var grove = L.grove(CX - 171, 80, 10, 100, 38, function (i) { return ice[i] ? 'var(--ice)' : 'var(--coffee)'; });
      var no = c.text(CX - 78, 550, '', 64, { 'text-anchor': 'middle', style: 'font-weight:700' }), yes = c.text(CX + 92, 550, '', 64, { 'text-anchor': 'middle', style: 'font-weight:700' });
      c.svg.append(L.name('Random forest', 'var(--q)'), c.guest(), grove, c.text(CX, 480, '33°, 11:00', 32, { 'text-anchor': 'middle', style: 'font-weight:700' }), no, yes, L.cup(CX - 78, 592, 2), L.cone(CX + 92, 592, 2));
      function render(k) {
        var i = Math.min(Math.floor(k), COUNTS.length - 1), next = COUNTS[Math.min(i + 1, COUNTS.length - 1)], n = Math.round(Kit.lerp(COUNTS[i], next, k - i)), y = ice.slice(0, n).filter(Boolean).length;
        maps.forEach(function (e, m) { e.style.display = m === i ? '' : 'none'; });
        grove.light(n); no.textContent = n - y; yes.textContent = y;
      }
      return { step: function () {
        render(COUNTS.length - 1);
        if (ctx.animate && ctx.forward) { render(0); ctx.later(900, function () { ctx.run(4500, function (t) { render((COUNTS.length - 1) * t); }); }); }
      } };
    }
  });
  scene({ id: 'forest-shared-error', title: 'What averaging cannot fix', label: 'Many trees with one question each, and the mistake they share' }, 1, 1, function (c) {
    return words(c, c.X(22.4), c.Y(178), 'true pattern', 't-v');
  });
})();
