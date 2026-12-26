/* Gradient boosting: small trees one after another, each trained on the remaining errors (sales), learning rate, early stopping,
   the gradient descent view with the quotes from the papers, and the spam filter. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)', DASH = 'stroke:var(--k);stroke-width:3;stroke-dasharray:8 7';
  Deck.sections('boost', [['Trees on the errors', 'boost-tree-1'], ['Finding the split', 'boost-histogram'], ['Learning rate', 'boost-learning-rate'], ['Early stopping', 'boost-early-stopping'], ['Gradient descent in function space', 'boost-gradient'], ['Spam filter', 'boost-spam']]);
  function at(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function mid(y, str, size, style, cls) { return at(CX, y, str, size, style, cls); }
  function name() { return L.name('Gradient boosting', 'var(--k)'); }
  function signed(v) { v = Math.round(v); return (v < 0 ? '−' : '+') + Math.abs(v); }
  /** A tree with one split at height y; its leaves hold corrections. */
  function stump(y, tree) {
    var a = CX - 88, b = CX + 88, low = y + 108;
    function leaf(x, n) { return s('g', L.rect(x - 52, low - 27, 104, 54, { rx: 8, class: 'g-leaf' }), L.type(x, low + 10, signed(n.value), 28, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600;fill:var(--k)' })); }
    return s('g', L.line(CX, y + 27, a, low - 27, { class: 'g-edge' }), L.line(CX, y + 27, b, low - 27, { class: 'g-edge' }),
      L.type(CX - 72, y + 60, 'no', 20, { 'text-anchor': 'end', class: 't-muted' }), L.type(CX + 72, y + 60, 'yes', 20, { class: 't-muted' }),
      L.rect(CX - 88, y - 27, 176, 54, { rx: 8, class: 'g-node' }), mid(y + 9, 'week > ' + Math.floor(tree.cut), 26), leaf(a, tree.no), leaf(b, tree.yes));
  }
  function plus(y) { return mid(y, '+', 40, BOLD, 't-muted'); }
  function stroke(p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }

  // Steps 0 to 4: the average, tree 1 on its errors, tree 1 added, tree 2 on the new errors, tree 2 added. Full steps, so every correction is easy to see.
  L.scene({
    id: 'boost-trees', ch: Deck.chapter.boost, title: 'Each tree is trained on the errors',
    slides: [{ id: 'boost-tree-1', label: 'Tree 1 on the errors of the average', steps: 2 }, { id: 'boost-tree-2', label: 'Tree 2 on the remaining errors', steps: 2 }, { id: 'boost-sum', label: 'Average + tree 1 + tree 2', steps: 1 }],
    stepCount: 5,
    build: function (body, ctx) {
      var c = L.sales(body, 'Start with the average; every tree is trained on the red errors, and its correction is added'), model = Store.boost(c.rows, 1, 2), one = model.trees[0], two = model.trees[1];
      function cut(tree, when) { return L.line(c.X(tree.cut), c.Y(0), c.X(tree.cut), c.area.y + 10, { style: DASH, show: when }); }
      var gaps = c.gaps(), line = c.path(''); line.style.strokeWidth = 6;
      c.layer.append(cut(one, '=1'), cut(two, '=3'));
      c.svg.append(name(), mid(90, 'average: ' + Math.round(model.start), 32, BOLD), s('g', { show: '1' }, plus(142), stump(198, one)), s('g', { show: '3' }, plus(386), stump(442, two)));
      function blend(k) { var n = Math.floor(k), t = k - n; return function (w) { return Kit.lerp(model.at(w, n), model.at(w, Math.min(n + 1, 2)), t); }; }
      function show(k) { var f = blend(k); line.setAttribute('d', c.level(f)); gaps.set(function (d) { return f(d.week); }); }
      return { step: function (i) {
        var n = i >> 1;
        c.draw(line, 1); show(n);
        if (!ctx.animate || !ctx.forward) return;
        if (i === 0) { gaps.set(function (d) { return d.sales; }); c.draw(line, 0); ctx.later(400, function () { ctx.run(900, function (t) { c.draw(line, t); }, Kit.ease.inOut, function () { ctx.run(800, function (t) { gaps.set(function (d) { return Kit.lerp(d.sales, model.start, t); }); }); }); }); }
        if (i === 2 || i === 4) { show(n - 1); ctx.later(300, function () { ctx.run(1400, function (t) { show(n - 1 + Math.min(t, .9999)); }, Kit.ease.inOut, function () { show(n); }); }); }
      } };
    }
  });

  function errorsOf(rows) { var mean = rows.reduce(function (a, d) { return a + d.sales; }, 0) / rows.length; return rows.map(function (d) { return d.sales - mean; }); }
  function whole(v) { return (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('en-US'); }

  // How tree 1 finds its split: the errors of the average as a histogram, and the gain of every cut between two bars below it.
  L.scene({
    id: 'boost-histogram', ch: Deck.chapter.boost, title: 'How a tree finds its split',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The errors of the average added up in bars of two weeks, and below how much every possible split reduces the squared error');
      var rows = L.weeks(), h = Store.histogram(rows, errorsOf(rows), 'week', 2), best = h.cuts.indexOf(h.best), ZERO = 226, BASE = 552, LEFT = 1064, COLS = [1290, 1456];
      function X(week) { return 96 + 900 * week / 53; }
      var up = 250 / Math.max.apply(null, h.bins.map(function (b) { return b.sum; })), tall = 130 / h.best.gain;
      svg.append(L.type(96, -44, 'errors of the average, added up, two weeks per bar', 24, { class: 't-ink2' }),
        s('g', h.bins.map(function (b) { var y = up * b.sum; return L.rect(X(b.to - 1.5) + 2, ZERO - Math.max(0, y), X(2) - X(0) - 4, Math.max(2, Math.abs(y)), { rx: 3, style: 'fill:var(--neg);opacity:.75' }); })),
        L.line(96, ZERO, 996, ZERO, { class: 'g-axis' }), L.line(96, BASE, 996, BASE, { class: 'g-axis' }),
        [1, 10, 20, 30, 40, 50].map(function (w) { return at(X(w), BASE + 32, String(w), 20, '', 't-muted t-mono'); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')),
        at(546, BASE + 66, 'week of the year', 24, '', 't-ink2'), L.type(996, BASE + 66, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      function point(k) { return [X(h.cuts[k].to + .5), BASE - tall * h.cuts[k].gain]; }
      var curve = s('path.g-line'), dots = h.cuts.map(function (c, k) { var p = point(k); return s('circle', { cx: p[0], cy: p[1], r: 5, style: 'fill:var(--k)' }); });
      var line = L.line(0, -20, 0, BASE, { style: DASH }), top = s('circle', { r: 12, style: 'fill:var(--k);stroke:var(--bg);stroke-width:3' });
      function cell(x, y, size, style) { return L.type(x, y, '', size || 28, { 'text-anchor': 'end', style: style || BOLD }); }
      var heads = [cell(COLS[0], 130, 24, ''), cell(COLS[1], 130, 24, '')], count = [cell(COLS[0], 184), cell(COLS[1], 184)], sum = [cell(COLS[0], 228, 28, BOLD + ';fill:var(--neg)'), cell(COLS[1], 228, 28, BOLD + ';fill:var(--neg)')], leaf = [cell(COLS[0], 272, 28, ORANGE), cell(COLS[1], 272, 28, ORANGE)], after = L.type(LEFT, 396, '', 34, { style: BOLD });
      svg.append(name(), mid(64, 'tree 1', 28, '', 't-ink2'), s('g', { show: '1' }, L.type(96, 384, 'gain of every possible split', 24, { class: 't-ink2' }), curve, dots, line, top, heads, L.line(LEFT, 146, 1456, 146, { class: 'g-axis' }),
        L.type(LEFT, 184, 'weeks', 28), L.type(LEFT, 228, 'Σ errors', 28), L.type(LEFT, 272, 'leaf: average', 28), count, sum, leaf, L.type(LEFT, 352, 'sum of squared errors', 28, { class: 't-ink2' }), after));
      function low(str, dy) { return s('tspan', { text: str, dy: dy, style: 'font-size:17px' }); }
      function part(str, dy) { return s('tspan', { text: str, dy: dy || 0 }); }
      svg.append(s('g', { show: '2' }, s('text', { x: LEFT, y: 480, style: 'font-size:27px;' + ORANGE }, part('gain = G'), low('L', 8), part('² / n', -8), low('L', 8), part(' + G', -8), low('R', 8), part('² / n', -8), low('R', 8), part(' − G² / n', -8)),
        L.type(LEFT, 524, 'G: sum of errors, n: weeks', 26, { class: 't-ink2' }), L.type(LEFT, 560, 'L, R: left and right of the split', 26, { class: 't-ink2' })));
      /** The cut after bar k with its numbers; the gain curve is drawn up to `upto`. */
      function show(k, upto) {
        var c = h.cuts[k], p = point(k);
        line.setAttribute('x1', p[0]); line.setAttribute('x2', p[0]); top.setAttribute('cx', p[0]); top.setAttribute('cy', p[1]);
        curve.setAttribute('d', h.cuts.slice(0, upto + 1).map(function (_, j) { return (j ? 'L' : 'M') + point(j).map(function (v) { return v.toFixed(1); }).join(' '); }).join('')); dots.forEach(function (e, j) { e.style.opacity = j <= upto ? 1 : 0; });
        heads[0].textContent = 'week ≤ ' + c.to; heads[1].textContent = 'week > ' + c.to; count[0].textContent = c.n; count[1].textContent = c.rest; sum[0].textContent = signed(c.sum); sum[1].textContent = signed(c.other);
        leaf[0].textContent = signed(c.sum / c.n); leaf[1].textContent = signed(c.other / c.rest); after.textContent = whole(h.loss) + '  →  ' + whole(h.loss - c.gain);
      }
      return { step: function (i) {
        var last = h.cuts.length - 1; show(best, last);
        if (i !== 1 || !ctx.animate || !ctx.forward) return;
        show(0, 0); ctx.later(500, function () { ctx.run(5000, function (t) { var k = Math.round(last * t); show(k, k); }, Kit.ease.linear, function () { ctx.later(300, function () { show(best, last); }); }); });
      } };
    }
  });

  // The same search on the daily sales: one histogram per feature, and the largest gain wins the split.
  L.scene({
    id: 'boost-features', ch: Deck.chapter.boost, title: 'One histogram per feature',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The errors of the average as one histogram per feature, with the best split of each'), rows = L.days(), errors = errorsOf(rows), W = 256, H = 130;
      var all = [['toChristmas', 5], ['discount', 10], ['weekday', 1], ['temperature', 1], ['week', 1], ['month', 1], ['day', 1], ['weekend', 1], ['promotion', 1], ['holiday', 1]].map(function (f) { return { key: f[0], h: Store.histogram(rows, errors, f[0], f[1]) }; });
      var most = all.reduce(function (a, b) { return b.h.best.gain > a.h.best.gain ? b : a; });
      svg.append(L.type(0, -28, 'Gradient boosting', 46, { style: ORANGE }), L.type(0, 14, 'first split on the daily sales, errors of the average added up', 28, { class: 't-ink2' }), L.type(1456, 640, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      all.forEach(function (f, k) {
        var x = (k % 5) * 300, y = 80 + Math.floor(k / 5) * 280, bins = f.h.bins, w = W / bins.length, high = Math.max.apply(null, bins.map(function (b) { return Math.max(0, b.sum); })), deep = Math.max.apply(null, bins.map(function (b) { return Math.max(0, -b.sum); })), up = H / (high + deep), zero = y + 24 + up * high, wins = f === most, c = f.h.best, cut = x + w * (bins.findIndex(function (b) { return b.to === c.to; }) + 1);
        var rule = f.key === 'weekday' ? '> ' + L.weekday(c.to) : bins.length === 2 ? 'yes or no' : '> ' + (c.to < 0 ? '−' : '') + Math.abs(c.to) + (f.key === 'discount' ? ' %' : f.key === 'temperature' ? ' °C' : '');
        svg.append(L.type(x, y, L.column(f.key), 28, { style: BOLD }), s('g', bins.map(function (b, j) { var v = up * b.sum; return L.rect(x + w * j + Math.min(1, w / 8), zero - Math.max(0, v), Math.max(1, w - Math.min(2, w / 4)), Math.max(1, Math.abs(v)), { style: 'fill:var(--neg);opacity:.75' }); })), L.line(x, zero, x + W, zero, { class: 'g-axis' }),
          s('g', { show: '1' }, L.line(cut, y + 14, cut, y + H + 34, { style: wins ? DASH + ';stroke-width:5' : 'stroke:var(--ink2);stroke-width:3;stroke-dasharray:8 7' }), L.type(x, y + H + 68, rule, 26, { style: wins ? ORANGE : '', class: wins ? '' : 't-ink2' }), L.type(x + W, y + H + 68, 'loss −' + Math.round(100 * c.gain / f.h.loss) + ' %', 26, { 'text-anchor': 'end', style: wins ? ORANGE : '', class: wins ? '' : 't-ink2' })));
        if (wins) svg.appendChild(L.rect(x - 14, y - 38, W + 28, H + 124, { rx: 12, show: '1', style: 'fill:none;stroke:var(--k);stroke-width:4' }));
      });
      return {};
    }
  });

  L.scene({
    id: 'boost-learning-rate', ch: Deck.chapter.boost, title: 'Learning rate',
    stepCount: 2,
    build: function (body, ctx) {
      var N = 100, c = L.sales(body, 'A hundred small trees one after another come close to the true pattern'), model = Store.boost(c.rows, .1, N);
      var after = [c.grid.map(function () { return model.start; })];   // the prediction after 0, 1, 2, ... trees on the grid
      model.trees.forEach(function (tree, m) { after.push(c.grid.map(function (g, j) { return after[m][j] + model.rate * Store.ask(tree, { week: g }); })); });
      var truth = s('path', { class: 'g-truth', d: c.level(Store.truth), show: '1' }), line = c.path('');
      c.layer.insertBefore(truth, line); line.style.strokeWidth = 7;
      var grove = L.grove(CX - 171, 80, 10, N, 38, 'var(--k)'), number = mid(510, '', 44, BOLD);
      c.svg.append(name(), grove, number, mid(552, 'learning rate 0.1', 26, '', 't-ink2'),
        s('g', { show: '1' }, L.type(c.X(46), c.Y(104), 'true pattern', 24, { 'text-anchor': 'end', class: 't-v', style: BOLD })));
      c.dots.forEach(function (e) { e.style.opacity = .3; });
      function show(k) {
        var n = Math.min(Math.floor(k), N - 1), t = k - n;
        line.setAttribute('d', c.level(function (g) { var j = Math.round((g - .5) * 10); return Kit.lerp(after[n][j], after[n + 1][j], t); }));
        grove.light(Math.round(k)); number.textContent = Math.round(k) + (Math.round(k) === 1 ? ' tree' : ' trees');
      }
      return { step: function (i) {
        show(N);
        if (i === 0 && ctx.animate && ctx.forward) { show(0); ctx.later(700, function () { ctx.run(5000, function (t) { show(N * t); }); }); }
      } };
    }
  });

  /** Axes for a curve over the number of trees, in the place of the sales chart. */
  function treeAxis(body, label, N, step, max, marks, unit, title, note) {
    var svg = L.full(body, 1456, 656, label), A = { x: 96, y: -70, w: 900, h: 650 };
    function X(n) { return A.x + A.w * n / N; }
    function Y(v) { return A.y + A.h * (1 - v / max); }
    marks.forEach(function (v) { svg.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), L.type(A.x - 14, Y(v) + 7, v + unit, 20, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
    for (var n = step; n <= N; n += step) svg.appendChild(at(X(n), Y(0) + 32, String(n), 20, '', 't-muted t-mono'));
    svg.append(L.line(A.x, Y(0), A.x + A.w, Y(0), { class: 'g-axis' }), at(A.x + A.w / 2, Y(0) + 68, 'number of trees', 24, '', 't-ink2'), L.type(A.x, A.y - 14, title, 24, { class: 't-ink2' }), L.type(A.x + A.w, Y(0) + 68, note, 18, { 'text-anchor': 'end', class: 't-muted' }));
    return { svg: svg, X: X, Y: Y, area: A, curve: function (values, colour) { var d = ''; values.forEach(function (v, k) { if (v <= max) d += (d ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1); }); return s('path.g-line', { d: d, pathLength: 1, style: 'stroke:' + colour }); } };
  }

  // Deeper trees than before (three levels). The trees above the curves are the ones the model really built; after the lowest error on new data they are left out.
  L.scene({
    id: 'boost-early-stopping', ch: Deck.chapter.boost, title: 'Early stopping',
    stepCount: 2,
    build: function (body, ctx) {
      var N = 150, SHOW = [1, 25, 50, 75, 100, 125, 150], svg = L.full(body, 1456, 656, 'Trees of the model in the order they were added, above the error on the training data and on new data'), A = { x: 90, y: 180, w: 1290, h: 380 }, MAX = 12;
      var rows = L.weeks(), model = Store.boost(rows, .05, N, 3), seen = Store.errors(model, rows), fresh = Store.errors(model, Store.weeks(8, 99)), best = fresh.indexOf(Math.min.apply(null, fresh));
      function X(n) { return A.x + A.w * n / N; }
      function Y(v) { return A.y + A.h * (1 - v / MAX); }
      function curve(values, colour) { return s('path.g-line', { d: values.map(function (v, k) { return (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(''), pathLength: 1, style: 'stroke:' + colour }); }
      var trees = SHOW.map(function (n) {
        var g = s('g.tween', L.tree(model.trees[n - 1], { x: X(n) - 80, y: -50, w: 160, h: 120, levels: 3, r: 7, colour: 'var(--k)' }).g, mid2(X(n), 112, 'tree ' + n));
        svg.appendChild(g); return { n: n, g: g };
      });
      function mid2(x, y, str) { return at(x, y, str, 24, '', 't-ink2'); }
      [3, 6, 9, 12].forEach(function (v) { svg.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), L.type(A.x - 14, Y(v) + 7, String(v), 20, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
      var known = curve(seen, 'var(--k)'), unknown = curve(fresh, 'var(--ink)'); unknown.setAttribute('data-show', '1');
      var stop = s('g.tween', L.line(X(best), 134, X(best), Y(0), { style: 'stroke:var(--ink);stroke-width:3;stroke-dasharray:3 9;stroke-linecap:round' }), s('circle', { cx: X(best), cy: Y(fresh[best]), r: 11, style: 'fill:var(--ink);stroke:var(--bg);stroke-width:3' }),
        L.type(X(best) + 22, 240, 'early stopping', 38, { style: BOLD }), L.type(X(best) + 22, 278, 'the later trees are not used', 26, { class: 't-ink2' }));
      svg.append(L.line(A.x, Y(0), A.x + A.w, Y(0), { class: 'g-axis' }), at(A.x + A.w / 2, Y(0) + 42, 'number of trees', 24, '', 't-ink2'), L.type(A.x, A.y - 12, 'average error', 24, { class: 't-ink2' }), L.type(1380, Y(0) + 42, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }),
        L.type(1380, 240, 'Gradient boosting', 38, { 'text-anchor': 'end', style: ORANGE }), known, unknown, L.type(1380, Y(seen[N]) + 40, 'training data', 26, { 'text-anchor': 'end', style: ORANGE }), s('g', { show: '1' }, L.type(1380, Y(fresh[N]) - 20, 'new data', 26, { 'text-anchor': 'end', style: BOLD }), stop));
      function fade(on) { trees.forEach(function (e) { e.g.style.opacity = on && e.n > best ? .16 : 1; }); }
      return { step: function (i) {
        stroke(known, 1); stroke(unknown, 1); stop.style.opacity = 1; fade(i);
        if (!ctx.animate || !ctx.forward) return;
        if (!i) { stroke(known, 0); trees.forEach(function (e) { e.g.style.opacity = 0; }); ctx.later(300, function () { ctx.run(3000, function (t) { stroke(known, t); trees.forEach(function (e) { if (e.n <= t * N + .01) e.g.style.opacity = 1; }); }, Kit.ease.linear); }); }
        else { stroke(unknown, 0); stop.style.opacity = 0; fade(false); ctx.later(300, function () { ctx.run(2000, function (t) { stroke(unknown, t); }, Kit.ease.inOut, function () { stop.style.opacity = 1; fade(true); }); }); }
      } };
    }
  });

  // Left: gradient descent on a parameter. Right: the same step on the prediction itself, one arrow per week.
  L.scene({
    id: 'boost-gradient', ch: Deck.chapter.boost, title: 'Gradient descent in function space',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Gradient descent moves a parameter, gradient boosting moves the prediction'), A = 320, B = 1136, TOP = 40, H = 210;
      function X(w) { return A - 250 + 500 * w; }
      function Y(w) { return TOP + H - 200 * (2 * w - 1.1) * (2 * w - 1.1) / 1.21 - 6; }
      var d = ''; for (var k = 0; k <= 100; k++) d += (k ? 'L' : 'M') + X(k / 100).toFixed(1) + ' ' + Y(k / 100).toFixed(1);
      var at0 = .04, points = [at0]; for (var j = 0; j < 5; j++) { at0 += .42 * (.55 - at0); points.push(at0); }
      var walk = points.map(function (w, i) { return s('g.tween', i ? L.line(X(points[i - 1]), Y(points[i - 1]), X(w), Y(w), { style: 'stroke:var(--neg);stroke-width:4' }) : null, s('circle', { cx: X(w), cy: Y(w), r: 9, style: 'fill:var(--bb)' })); });
      svg.append(at(A, -44, 'Gradient descent', 42, BOLD + ';fill:var(--bb)'), at(A, 0, 'moves the parameters w', 28, '', 't-ink2'), s('path', { d: d, class: 'g-line plain' }), s('g', walk), L.line(A - 260, TOP + H + 6, A + 260, TOP + H + 6, { class: 'g-axis' }), at(A, TOP + H + 40, 'parameter w', 22, '', 't-ink2'),
        L.type(A - 300, TOP + 30, 'loss', 22, { class: 't-ink2' }), at(A, 350, 'w  ←  w − η · ∂L/∂w', 38, BOLD));
      var rows = L.weeks(), model = Store.boost(rows, .5, 2), F = function (w) { return model.at(w, 2); }, x = function (w) { return B - 270 + 540 * w / 53; }, y = function (v) { return TOP + H * (1 - (v - 25) / 95); }, line = '';
      for (var w = .5; w <= 52.5; w += .1) line += (line ? 'L' : 'M') + x(w).toFixed(1) + ' ' + y(F(w)).toFixed(1);
      svg.append(s('g', { show: '1' }, L.line(728, -70, 728, 400, { class: 'g-tick' }), at(B, -44, 'Gradient boosting', 42, ORANGE), at(B, 0, 'moves the prediction F', 28, '', 't-ink2'),
        rows.map(function (r) { return L.line(x(r.week), y(F(r.week)), x(r.week), y(r.sales), { class: 'g-stick', style: 'stroke-width:2.5' }); }), s('path', { d: line, class: 'g-line' }), rows.map(function (r) { return s('circle', { cx: x(r.week), cy: y(r.sales), r: 3.5, class: 'g-dot' }); }),
        L.line(B - 270, TOP + H + 6, B + 270, TOP + H + 6, { class: 'g-axis' }), at(B, TOP + H + 40, 'red: −∂L/∂F, for squared loss the error y − F', 22, '', 't-ink2'), at(B, 350, 'F  ←  F + ν · tree,   tree ≈ −∂L/∂F', 38, BOLD)));
      svg.append(s('g', { show: '2' }, L.rect(0, 420, 1456, 205, { rx: 14, class: 'g-bot' }),
        at(728, 470, '“Gradient boosting is essentially a process of constructing an ensemble predictor', 32, 'font-style:italic'), at(728, 512, 'by performing gradient descent in a functional space.”', 32, 'font-style:italic'), at(728, 548, 'Prokhorenkova et al., CatBoost, NeurIPS 2018', 22, '', 't-ink2'),
        at(728, 598, 'Friedman 2001: “numerical optimization in function space, rather than parameter space”', 26, '', 't-ink2')));
      return { step: function (i) {
        walk.forEach(function (e) { e.style.opacity = 1; });
        if (i === 0 && ctx.animate && ctx.forward) walk.forEach(function (e, n) { if (n) { e.style.opacity = 0; ctx.later(400 + 450 * n, function () { e.style.opacity = 1; }); } });
      } };
    }
  });

  L.scene({
    id: 'boost-spam', ch: Deck.chapter.boost, title: 'Spam probability of one mail',
    stepCount: 1,
    build: function (body, ctx) {
      var chance = Spam.mail.chance.map(function (v) { return 100 * v; }), c = treeAxis(body, 'The spam probability of one e-mail after 0 to 100 trees', 100, 20, 105, [25, 50, 75, 100], ' %', 'spam probability of the mail', 'real mail, Spambase');
      var line = c.curve(chance, 'var(--k)'), dot = s('circle', { r: 11, style: 'fill:var(--k);stroke:var(--bg);stroke-width:3' }), value = mid(330, '', 90, ORANGE), number = mid(385, '', 34); line.style.strokeWidth = 6;
      c.svg.append(L.line(c.area.x, c.Y(50), c.area.x + c.area.w, c.Y(50), { style: 'stroke:var(--ink2);stroke-width:3;stroke-dasharray:8 7' }), L.type(c.area.x + c.area.w, c.Y(50) + 34, 'above this line: spam', 24, { 'text-anchor': 'end', class: 't-ink2' }), line, dot, name(), L.mail(CX, 150, 2.4, true), value, number);
      function show(k) {
        var n = Math.floor(k), v = n < 100 ? Kit.lerp(chance[n], chance[n + 1], k - n) : chance[100];
        stroke(line, 1); line.setAttribute('d', chance.slice(0, n + 1).concat(n < 100 ? [null] : []).map(function (p, m) { return (m ? 'L' : 'M') + c.X(p === null ? k : m).toFixed(1) + ' ' + c.Y(p === null ? v : p).toFixed(1); }).join(''));
        dot.setAttribute('cx', c.X(k)); dot.setAttribute('cy', c.Y(v)); value.textContent = Math.round(v) + ' %'; number.textContent = n + (n === 1 ? ' tree' : ' trees');
      }
      return { step: function () {
        show(100);
        if (ctx.animate && ctx.forward) { show(0); ctx.later(700, function () { ctx.run(4000, function (t) { show(100 * t); }); }); }
      } };
    }
  });
})();
