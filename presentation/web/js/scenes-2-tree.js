/* Decision tree: one question, two more, the same for classes, then one answer per day. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270;
  Deck.sections('tree', [['Splits and leaves', 'tree-split'], ['Classification', 'tree-class'], ['Overfitting', 'tree-overfitting']]);
  function question(n) { return 'temp > ' + Math.round(n.cut) + '°'; }
  function leaf(c, x, y, v) { return s('g', L.rect(x - 41, y - 26, 82, 52, { rx: 8, class: 'g-leaf forest' }), c.text(x, y + 10, String(Math.round(v)), 28, { 'text-anchor': 'middle', class: 't-mono t-q', style: 'font-weight:600' })); }
  function box(c, x, y, n) { return s('g', L.rect(x - 68, y - 28, 136, 56, { rx: 8, class: 'g-node' }), c.text(x, y + 9, question(n), 26, { 'text-anchor': 'middle' })); }
  function edge(x0, y0, x1, y1) { return L.line(x0, y0 + 28, x1, y1 - 27, { class: 'g-edge' }); }
  function yesno(c, y) { return s('g', c.text(CX - 76, y, 'no', 20, { 'text-anchor': 'end', class: 't-muted' }), c.text(CX + 76, y, 'yes', 20, { class: 't-muted' })); }
  /** Where a question cuts the picture. */
  function cut(c, n) { return L.line(c.X(n.cut), c.Y(0), c.X(n.cut), c.area.y + 10, { style: 'stroke:var(--q);stroke-width:2.5;stroke-dasharray:8 7;opacity:.7' }); }

  // Colder is on the left in the chart, so "no" is on the left in the tree.
  L.scene({
    id: 'tree-questions', ch: Deck.chapter.tree, title: 'Splits and leaves',
    slides: [{ id: 'tree-split', label: 'One split', steps: 2 }, { id: 'tree-more-splits', label: 'Three splits, four leaves', steps: 1 }],
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.ice(body, 'A tree cuts the temperature into ranges and answers with the average of each range'), one = Shop.icetree(c.days, 1), two = Shop.icetree(c.days, 2, 3);
      var f1 = function (t) { return Shop.ask(one, { temp: t }); }, f2 = function (t) { return Shop.ask(two, { temp: t }); };
      var cuts = s('g', cut(c, two), s('g', { show: '2' }, cut(c, two.no), cut(c, two.yes))); c.layer.appendChild(cuts);
      var line = c.path('.forest');
      var Y0 = 110, Y1 = 250, Y2 = 390;
      c.svg.append(
        L.name('Decision tree', 'var(--q)'),
        s('g', { show: '-1' }, s('g', { show: '1' }, edge(CX, Y0, CX - 98, Y1), edge(CX, Y0, CX + 98, Y1), yesno(c, 182), leaf(c, CX - 98, Y1, one.no.value), leaf(c, CX + 98, Y1, one.yes.value))),
        s('g', { show: '2' }, edge(CX, Y0, CX - 98, Y1), edge(CX, Y0, CX + 98, Y1), yesno(c, 182),
          [[two.no, CX - 98], [two.yes, CX + 98]].map(function (k) { return s('g', edge(k[1], Y1, k[1] - 47, Y2), edge(k[1], Y1, k[1] + 47, Y2), leaf(c, k[1] - 47, Y2, k[0].no.value), leaf(c, k[1] + 47, Y2, k[0].yes.value), box(c, k[1], Y1, k[0])); })),
        box(c, CX, Y0, two));
      function mix(t) { line.setAttribute('d', c.level(function (x) { return Kit.lerp(f1(x), f2(x), t); })); }
      return { step: function (i) {
        var play = ctx.animate && ctx.forward;
        mix(i === 2 ? 1 : 0); c.draw(line, 1); line.style.opacity = i ? 1 : 0;
        if (play && i === 1) { c.draw(line, 0); ctx.run(1200, function (t) { c.draw(line, t); }); }
        if (play && i === 2) { mix(0); ctx.later(700, function () { ctx.run(1100, mix); }); }
      } };
    }
  });

  L.scene({
    id: 'tree-class', ch: Deck.chapter.tree, title: 'Classification tree',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.guests(body, 'A tree cuts the chart into boxes; in every box the majority decides: ice cream or coffee'), A = c.area;
      var two = Shop.guesttree(c.rows, 2, 3), one = Shop.guesttree(c.rows, 1, 3), hour = two.yes;
      if (two.feature !== 'temp' || hour.feature !== 'hour' || two.no.feature) throw new Error('tree-class: the tree changed');
      var dash = 'stroke:var(--q);stroke-width:3;stroke-dasharray:8 7', a = c.rects(one), b = c.rects(two), clock = Math.round(hour.cut * 2) / 2;
      a.classList.add('tween'); b.classList.add('tween'); c.back.append(a, b);
      c.layer.append(L.line(c.X(two.cut), c.Y(A.h0), c.X(two.cut), c.Y(A.h1), { style: dash }), L.line(c.X(two.cut), c.Y(hour.cut), c.X(A.t1), c.Y(hour.cut), { style: dash, show: '1' }));
      function node(x, y, str, w) { return s('g', L.rect(x - w / 2, y - 28, w, 56, { rx: 8, class: 'g-node' }), c.text(x, y + 9, str, 26, { 'text-anchor': 'middle' })); }
      function end(x, y, n) { return s('g', L.rect(x - 38, y - 30, 76, 60, { rx: 8, class: 'g-leaf forest' }), L.order(n.value > .5, x, y, 1.6)); }
      var Y0 = 110, Y1 = 250, Y2 = 390, R = CX + 92, W = CX - 98;
      c.svg.append(L.name('Decision tree', 'var(--q)'), edge(CX, Y0, W, Y1), edge(CX, Y0, R, Y1), yesno(c, 182), node(CX, Y0, 'temp > ' + Math.round(two.cut) + '°', 152), end(W, Y1, two.no),
        s('g', { show: '-0' }, end(R, Y1, one.yes)),
        s('g', { show: '1' }, edge(R, Y1, R - 50, Y2), edge(R, Y1, R + 50, Y2), node(R, Y1, 'time > ' + Math.floor(clock) + ':' + (clock % 1 ? '30' : '00'), 172), end(R - 50, Y2, hour.no), end(R + 50, Y2, hour.yes)),
        s('g', { show: '1' }, c.guest(), c.text(CX - 40, 530, '33°, 11:00 →', 36, { 'text-anchor': 'middle', style: 'font-weight:700' }), L.order(Shop.ask(two, c.ask) > .5, CX + 128, 520, 3)));
      return { step: function (i) { a.style.opacity = i ? 0 : 1; b.style.opacity = i ? 1 : 0; } };
    }
  });

  L.scene({
    id: 'tree-overfitting', ch: Deck.chapter.tree, title: 'Overfitting',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.ice(body, 'A tree that asks until every day has its own answer, and the same for forty other days'), other = Shop.icedays(40, 5);
      var full = Shop.icetree(c.days, 40), again = Shop.icetree(other, 40);
      var b = c.path('.forest'), a = c.path('.forest');
      a.setAttribute('d', c.level(function (t) { return Shop.ask(full, { temp: t }); })); b.setAttribute('d', c.level(function (t) { return Shop.ask(again, { temp: t }); }));
      b.style.stroke = 'var(--z)';
      var dots = s('g.tween', other.map(function (d) { return s('circle', { cx: c.X(d.temp), cy: c.Y(d.sales), r: 6.5, class: 'g-dot other' }); })); c.svg.append(dots);
      c.svg.append(L.name('Decision tree', 'var(--q)'), s('g', c.text(CX, 64, 'overfitting', 28, { 'text-anchor': 'middle', class: 't-ink2' }), c.text(CX, 200, c.days.length + ' days, ' + Shop.leaves(full) + ' leaves', 40, { 'text-anchor': 'middle', class: 't-q', style: 'font-weight:700' })),
        s('g', { show: '1' }, c.text(CX, 290, 'tree from 40 other days', 32, { 'text-anchor': 'middle', style: 'font-weight:700;fill:var(--z)' })));
      return { step: function (i) {
        var play = ctx.animate && ctx.forward;
        c.draw(a, 1); c.draw(b, 1); b.style.opacity = i; dots.style.opacity = i; a.style.opacity = i ? .35 : 1;
        c.dots.forEach(function (e) { e.style.opacity = i ? .25 : 1; });
        if (play) { var p = i ? b : a; c.draw(p, 0); ctx.later(400, function () { ctx.run(2400, function (t) { c.draw(p, t); }); }); }
      } };
    }
  });
})();
