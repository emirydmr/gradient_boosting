/* Gradient boosting: small trees one after another, each trained on the remaining errors. First the number (the forty days), then
   the class (the eighty guests). Every tree has one split only. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', DASH = 'stroke:var(--k);stroke-width:3;stroke-dasharray:8 7';
  Deck.sections('boost', [['Trees on the errors', 'boost-tree-1'], ['Learning rate', 'boost-learning-rate'], ['Early stopping', 'boost-early-stopping'], ['Classification', 'boost-class']]);
  function mid(y, str, size, style, cls) { return L.type(CX, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function name() { return L.name('Gradient boosting', 'var(--k)'); }
  function signed(v) { return (v < 0 ? '−' : '+') + Math.abs(Math.round(v)); }
  /** A tree with one split at height y; answer(x, y, leaf) draws what a leaf says. */
  function stump(y, question, tree, answer) {
    var a = CX - 88, b = CX + 88, low = y + 108;
    function leaf(x, n) { return s('g', L.rect(x - 52, low - 27, 104, 54, { rx: 8, class: 'g-leaf' }), answer(x, low, n)); }
    return s('g', L.line(CX, y + 27, a, low - 27, { class: 'g-edge' }), L.line(CX, y + 27, b, low - 27, { class: 'g-edge' }),
      L.type(CX - 72, y + 60, 'no', 20, { 'text-anchor': 'end', class: 't-muted' }), L.type(CX + 72, y + 60, 'yes', 20, { class: 't-muted' }),
      L.rect(CX - 88, y - 27, 176, 54, { rx: 8, class: 'g-node' }), L.type(CX, y + 9, question, 26, { 'text-anchor': 'middle' }), leaf(a, tree.no), leaf(b, tree.yes));
  }
  function plus(y) { return mid(y, '+', 40, BOLD, 't-muted'); }

  // Steps 0 to 4: the average, tree 1 on its errors, tree 1 added, tree 2 on the new errors, tree 2 added. Full steps, so every correction is easy to see.
  L.scene({
    id: 'boost-trees', ch: Deck.chapter.boost, title: 'Each tree is trained on the errors',
    slides: [{ id: 'boost-tree-1', label: 'Tree 1 on the errors of the average', steps: 2 }, { id: 'boost-tree-2', label: 'Tree 2 on the remaining errors', steps: 2 }, { id: 'boost-sum', label: 'Average + tree 1 + tree 2', steps: 1 }],
    stepCount: 5,
    build: function (body, ctx) {
      var c = L.ice(body, 'Start with the average; every tree is trained on the red errors, and its correction is added'), model = Shop.iceboost(c.days, 1, 2), one = model.trees[0], two = model.trees[1];
      function number(x, y, n) { return L.type(x, y + 10, signed(n.value), 28, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600;fill:var(--k)' }); }
      function cut(tree, when) { return L.line(c.X(tree.cut), c.Y(0), c.X(tree.cut), c.area.y + 10, { style: DASH, show: when }); }
      var gaps = c.gaps(), line = c.path(''), first = s('g.tween', { show: '1' }, plus(142), stump(198, 'temp > ' + Math.round(one.cut) + '°', one, number)), second = s('g', { show: '3' }, plus(386), stump(442, 'temp > ' + Math.round(two.cut) + '°', two, number));
      c.layer.append(cut(one, '=1'), cut(two, '=3'));
      c.svg.append(name(), mid(90, 'average: ' + Math.round(model.start), 32, BOLD), first, second);
      function at(k) { var n = Math.floor(k), t = k - n; return function (temp) { return Kit.lerp(model.at(temp, n), model.at(temp, Math.min(n + 1, 2)), t); }; }
      function show(k) { var f = at(k); line.setAttribute('d', c.level(f)); gaps.set(function (d) { return f(d.temp); }); }
      return { step: function (i) {
        var n = i >> 1;
        c.draw(line, 1); show(n);
        if (!ctx.animate || !ctx.forward) return;
        if (i === 0) { gaps.set(function (d) { return d.sales; }); c.draw(line, 0); ctx.later(400, function () { ctx.run(900, function (t) { c.draw(line, t); }, Kit.ease.inOut, function () { ctx.run(800, function (t) { gaps.set(function (d) { return Kit.lerp(d.sales, model.start, t); }); }); }); }); }
        if (i === 2 || i === 4) { show(n - 1); ctx.later(300, function () { ctx.run(1400, function (t) { show(n - 1 + Math.min(t, .9999)); }, Kit.ease.inOut, function () { show(n); }); }); }
      } };
    }
  });

  L.scene({
    id: 'boost-learning-rate', ch: Deck.chapter.boost, title: 'Learning rate',
    stepCount: 3,
    build: function (body, ctx) {
      var N = 100, c = L.ice(body, 'A hundred small trees one after another come close to the true pattern; the average of a hundred small trees does not'), model = Shop.iceboost(c.days, .1, N);
      var after = [c.grid.map(function () { return model.start; })];   // the prediction after 0, 1, 2, ... trees on the grid
      model.trees.forEach(function (tree, m) { after.push(c.grid.map(function (g, j) { return after[m][j] + model.rate * Shop.ask(tree, { temp: g }); })); });
      var forest = Shop.iceforest(c.days, N, 1, 1, 3), blue = c.path('.forest'), truth = s('path', { class: 'g-truth', d: c.level(Shop.icecream), show: '1' }), line = c.path('');
      blue.setAttribute('d', c.level(function (t) { return forest.reduce(function (sum, tree) { return sum + Shop.ask(tree, { temp: t }); }, 0) / N; })); blue.setAttribute('data-show', '2');
      c.layer.insertBefore(truth, line); line.style.strokeWidth = 7; blue.style.strokeWidth = 5;
      var grove = L.grove(CX - 171, 80, 10, N, 38, 'var(--k)'), number = mid(510, '', 44, BOLD);
      c.svg.append(name(), grove, number, mid(552, 'learning rate 0.1', 26, '', 't-ink2'),
        s('g', { show: '1' }, L.type(c.X(22.4), c.Y(178), 'true pattern', 24, { 'text-anchor': 'middle', class: 't-v', style: BOLD })),
        s('g', { show: '2' }, mid(612, 'random forest, one split per tree', 24, BOLD, 't-q')));
      c.dots.forEach(function (e) { e.style.opacity = .3; });
      function show(k) {
        var n = Math.min(Math.floor(k), N - 1), t = k - n;
        line.setAttribute('d', c.level(function (g) { var j = Math.round((g - 6.5) * 10); return Kit.lerp(after[n][j], after[n + 1][j], t); }));
        grove.light(Math.round(k)); number.textContent = Math.round(k) + (Math.round(k) === 1 ? ' tree' : ' trees');
      }
      return { step: function (i) {
        show(N);
        if (i === 0 && ctx.animate && ctx.forward) { show(0); ctx.later(700, function () { ctx.run(5000, function (t) { show(N * t); }); }); }
      } };
    }
  });

  // How far off the same model is, on the forty days it learned from and on four hundred new days of the same shop.
  L.scene({
    id: 'boost-early-stopping', ch: Deck.chapter.boost, title: 'Early stopping',
    stepCount: 2,
    build: function (body, ctx) {
      var N = 600, TOP = 30, svg = L.full(body, 1456, 656, 'Average error against the number of trees: on the training data it keeps falling, on new data it rises again'), A = { x: 96, y: -70, w: 900, h: 650 };
      var days = Shop.icedays(40, 3), model = Shop.iceboost(days, .1, N), seen = Shop.icegaps(model, days), fresh = Shop.icegaps(model, Shop.icedays(400, 77)), best = fresh.indexOf(Math.min.apply(null, fresh));
      function X(n) { return A.x + A.w * n / N; }
      function Y(v) { return A.y + A.h * (1 - v / TOP); }
      function curve(gaps, colour) { var d = ''; gaps.forEach(function (v, n) { if (v <= TOP) d += (d ? 'L' : 'M') + X(n).toFixed(1) + ' ' + Y(v).toFixed(1); }); return s('path.g-line', { d: d, pathLength: 1, style: 'stroke:' + colour }); }
      [10, 20, 30].forEach(function (v) { svg.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), L.type(A.x - 14, Y(v) + 7, String(v), 20, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
      [100, 200, 300, 400, 500, 600].forEach(function (v) { svg.appendChild(L.type(X(v), Y(0) + 32, String(v), 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
      var known = curve(seen, 'var(--k)'), unknown = curve(fresh, 'var(--ink)');
      unknown.setAttribute('data-show', '1');
      svg.append(L.line(A.x, Y(0), A.x + A.w, Y(0), { class: 'g-axis' }), L.type(A.x + A.w / 2, Y(0) + 68, 'number of trees', 24, { 'text-anchor': 'middle', class: 't-ink2' }), L.type(A.x, A.y - 14, 'average error, ice creams', 24, { class: 't-ink2' }),
        L.type(A.x + A.w, Y(0) + 68, 'made-up shop', 18, { 'text-anchor': 'end', class: 't-muted' }), known, L.type(X(N), Y(seen[N]) + 40, 'training data, 40 days', 26, { 'text-anchor': 'end', style: BOLD + ';fill:var(--k)' }));
      var stop = s('g.tween', L.line(X(best), Y(0), X(best), Y(fresh[best]), { style: 'stroke:var(--ink);stroke-width:3;stroke-dasharray:3 9;stroke-linecap:round' }), s('circle', { cx: X(best), cy: Y(fresh[best]), r: 11, style: 'fill:var(--ink);stroke:var(--bg);stroke-width:3' }), mid(230, 'early stopping', 40, BOLD), mid(280, 'at ' + best + ' trees', 34));
      svg.append(unknown, s('g', { show: '1' }, L.type(X(N), Y(fresh[N]) - 24, 'new data, 400 days', 26, { 'text-anchor': 'end', style: BOLD }), stop), name());
      function draw(p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }
      return { step: function (i) {
        draw(known, 1); draw(unknown, 1); stop.style.opacity = 1;
        if (!ctx.animate || !ctx.forward) return;
        var p = i ? unknown : known; draw(p, 0); if (i) stop.style.opacity = 0;
        ctx.later(300, function () { ctx.run(2000, function (t) { draw(p, t); }, Kit.ease.inOut, function () { stop.style.opacity = 1; }); });
      } };
    }
  });

  // The chance of ice cream: 0 trees (the share among all guests), then a split on the temperature, then one on the time.
  L.scene({
    id: 'boost-class', ch: Deck.chapter.boost, title: 'Classification',
    stepCount: 3,
    build: function (body) {
      var c = L.guests(body, 'Every tree moves the probability of ice cream up or down; two splits are enough for the corner'), A = c.area, model = Shop.guestboost(c.rows, 1, 2, 3), one = model.trees[0], two = model.trees[1];
      if (one.feature !== 'temp' || two.feature !== 'hour') throw new Error('boost-class: the trees changed');
      function box(a, b, h0, h1, n) { return c.paint([[a, h0], [b, h0], [b, h1], [a, h1]], model.chance({ temp: (a + b) / 2, hour: (h0 + h1) / 2 }, n), .4); }
      var maps = [s('g.tween', box(A.t0, A.t1, A.h0, A.h1, 0)), s('g.tween', box(A.t0, one.cut, A.h0, A.h1, 1), box(one.cut, A.t1, A.h0, A.h1, 1)),
        s('g.tween', [[A.t0, one.cut], [one.cut, A.t1]].map(function (t) { return [box(t[0], t[1], A.h0, two.cut, 2), box(t[0], t[1], two.cut, A.h1, 2)]; }))];
      c.back.append(maps[0], maps[1], maps[2]);
      c.layer.append(L.line(c.X(one.cut), c.Y(A.h0), c.X(one.cut), c.Y(A.h1), { style: DASH, show: '1' }), L.line(c.X(A.t0), c.Y(two.cut), c.X(A.t1), c.Y(two.cut), { style: DASH, show: '2' }));
      function more(x, y, n) { return s('g', L.type(x - 18, y + 12, n.value > 0 ? '+' : '−', 36, { 'text-anchor': 'middle', style: BOLD + ';fill:var(--k)' }), L.cone(x + 18, y, 1.3)); }
      var clock = Math.round(two.cut * 2) / 2, percent = [0, 1, 2].map(function (n) { return Math.round(100 * model.chance(c.ask, n) + 1e-6) + ' %'; });
      c.svg.append(name(), c.guest(), s('g', { show: '1' }, stump(92, 'temp > ' + Math.round(one.cut) + '°', one, more)), s('g', { show: '2' }, plus(262), stump(306, 'time > ' + Math.floor(clock) + ':' + (clock % 1 ? '30' : '00'), two, more)),
        mid(510, 'P(ice cream) at 33°, 11:00', 30, BOLD), L.type(CX - 130, 568, percent[0], 40, { 'text-anchor': 'middle', style: BOLD }),
        s('g', { show: '1' }, L.type(CX - 65, 568, '→', 34, { 'text-anchor': 'middle', class: 't-muted' }), L.type(CX, 568, percent[1], 40, { 'text-anchor': 'middle', style: BOLD })),
        s('g', { show: '2' }, L.type(CX + 65, 568, '→', 34, { 'text-anchor': 'middle', class: 't-muted' }), L.type(CX + 130, 568, percent[2], 40, { 'text-anchor': 'middle', style: BOLD + ';fill:var(--k)' })));
      return { step: function (i) { maps.forEach(function (e, n) { e.style.opacity = n === i ? 1 : 0; }); } };
    }
  });
})();
