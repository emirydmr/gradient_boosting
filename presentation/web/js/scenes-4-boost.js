/* Gradient boosting: the three frameworks, residuals, the histogram of the residuals and its best line, two trees, one histogram per feature, 100 trees. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)', DASH = 'stroke:var(--k);stroke-width:3;stroke-dasharray:8 7', LESS = 'var(--q)', MORE = 'var(--k)';
  Deck.sections('boost', [['Three frameworks', 'boost-frameworks'], ['Residuals and gradients', 'boost-residuals'], ['Split of tree 1', 'boost-histogram'], ['Two trees', 'boost-first-tree'], ['All columns', 'boost-features'], ['100 trees', 'boost-learning-rate']]);
  function at(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function mid(y, str, size, style, cls) { return at(CX, y, str, size, style, cls); }
  function name() { return L.name('Gradient boosting', 'var(--k)'); }
  function signed(v) { v = Math.round(v); return (v < 0 ? '−' : '+') + Math.abs(v); }
  /** A tree with one split at height y, yes left and no right; its leaves hold corrections, blue down and orange up. set(week, yes, no). */
  function stump(y, tree) {
    var a = CX - 88, b = CX + 88, low = y + 108;
    function leaf(x) { var box = L.rect(x - 52, low - 27, 104, 54, { rx: 8 }), t = L.type(x, low + 10, '', 28, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600;fill:#fff' }); return { g: s('g', box, t), set: function (v) { box.style.fill = v < 0 ? LESS : MORE; t.textContent = signed(v); } }; }
    var rule = mid(y + 9, '', 26), yes = leaf(a), no = leaf(b), g = s('g', L.line(CX, y + 27, a, low - 27, { class: 'g-edge' }), L.line(CX, y + 27, b, low - 27, { class: 'g-edge' }),
      L.type(CX - 72, y + 60, 'yes', 20, { 'text-anchor': 'end', class: 't-muted' }), L.type(CX + 72, y + 60, 'no', 20, { class: 't-muted' }),
      L.rect(CX - 88, y - 27, 176, 54, { rx: 8, class: 'g-node' }), rule, yes.g, no.g);
    g.set = function (week, down, up) { Kit.say(rule, 'week ≤ ' + week); yes.set(down); no.set(up); };
    if (tree) g.set(Math.floor(tree.cut), tree.no.value, tree.yes.value);   // Store asks "week > cut", the slides ask the other way round
    return g;
  }
  function plus(y) { return mid(y, '+', 40, BOLD, 't-muted'); }
  function stroke(p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }

  /** The residual of every week as a red line from the prediction to the sales. set(f, t): f(row) is the prediction; t = 0 to 1 lets the
      lines grow out of the prediction. */
  function residuals(c) {
    var list = c.rows.map(function (d) { return L.line(c.X(d.week), 0, c.X(d.week), 0, { style: 'stroke:var(--neg);stroke-width:3.6' }); }), g = s('g.tween', list); c.layer.appendChild(g);
    return { g: g, set: function (f, t) { list.forEach(function (e, i) { var d = c.rows[i], y = c.Y(f(d)); e.setAttribute('y1', y); e.setAttribute('y2', Kit.lerp(y, c.Y(d.sales), t == null ? 1 : t)); }); } };
  }

  // The three frameworks with the years of their papers, then what they have in common: the average as first prediction (drawn from the
  // weekly sales that follow on the next slide) and the search for the best split.
  L.scene({
    id: 'boost-frameworks', ch: Deck.chapter.boost, title: 'Three frameworks for gradient boosting',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'XGBoost 2016, LightGBM 2017 and CatBoost 2018. All three form an initial average prediction and then search for the best split'), W = 452, STEP = 502, C = [226, 728, 1230];
      svg.append(L.line(0, 36, 1456, 36, { style: 'stroke:var(--ham);stroke-width:5' }), s('g', [['2016', 'XGBoost', 'University of Washington'], ['2017', 'LightGBM', 'Microsoft'], ['2018', 'CatBoost', 'Yandex']].map(function (f, k) {
        return s('g', at(C[k], 8, f[0], 50, BOLD), s('circle', { cx: C[k], cy: 36, r: 13, style: 'fill:var(--k);stroke:var(--bg);stroke-width:4' }), L.rect(k * STEP, 74, W, 150, { rx: 14, style: 'fill:var(--k)' }), at(C[k], 150, f[1], 58, BOLD + ';fill:#fff'), at(C[k], 194, f[2], 28, 'fill:#fff'));
      })));
      var A = 400, B = 1056, rows = L.weeks(), mean = rows.reduce(function (a, d) { return a + d.sales; }, 0) / rows.length;
      function Y(v) { return 560 - 1.75 * v; }
      svg.append(s('g', { show: '1' }, L.type(0, 314, 'All three work in this way', 34, { style: BOLD }),
        rows.map(function (d) { return s('circle', { cx: A - 180 + 360 * (d.week - 1) / 51, cy: Y(d.sales), r: 5, class: 'g-dot' }); }), L.line(A - 196, Y(mean), A + 196, Y(mean), { style: 'stroke:var(--k);stroke-width:7;stroke-linecap:round' }),
        Kit.arrow({ w: 5 }).set(A + 250, 460, B - 210, 460),
        L.line(B, 412, B - 88, 502, { class: 'g-edge', style: 'stroke-width:4' }), L.line(B, 412, B + 88, 502, { class: 'g-edge', style: 'stroke-width:4' }), L.rect(B - 72, 372, 144, 52, { rx: 10, style: 'fill:var(--bg);stroke:var(--ink);stroke-width:3' }), at(B, 407, 'split', 28, BOLD),
        L.rect(B - 146, 482, 116, 52, { rx: 10, style: 'fill:' + LESS }), L.rect(B + 30, 482, 116, 52, { rx: 10, style: 'fill:' + MORE }), at(A, 604, 'form an initial average prediction', 32, BOLD), at(B, 604, 'find the best split', 32, BOLD)));
      return {};
    }
  });

  function errorsOf(rows) { var mean = rows.reduce(function (a, d) { return a + d.sales; }, 0) / rows.length; return rows.map(function (d) { return d.sales - mean; }); }

  // One chart for four slides, so everything that they share stays exactly where it is: the weeks, the line of the prediction, the tree.
  // 1. The average as first prediction, then the residuals. 2. The residuals as a histogram, one bar per week, on the line of the average and
  // in the scale of the chart; then a border goes through it, both groups get the average of their residuals, and it stays where the loss
  // falls furthest. 3. and 4. Tree 1 on the average and tree 2 on the new residuals, in full steps, so every correction is easy to see.
  L.scene({
    id: 'boost-steps', was: 'boost-trees', ch: Deck.chapter.boost, title: 'Residuals and trees',
    stepCount: 6,
    slides: [{ id: 'boost-residuals', label: 'Average and residuals', steps: 2 }, { id: 'boost-histogram', label: 'Histogram of the residuals', steps: 2 }, { id: 'boost-first-tree', label: 'Average and tree 1', steps: 1 }, { id: 'boost-second-tree', label: 'Average, tree 1 and tree 2', steps: 1 }],
    build: function (body, ctx) {
      var c = L.sales(body, 'The sales of every week and the average as first prediction. The residuals are drawn as red lines, then as a histogram. A border after week 46 makes the two groups of tree 1. Tree 2 corrects what is left'), rows = c.rows, model = Store.boost(rows, 1, 2), mean = model.start, two = model.trees[1];
      var h = Store.histogram(rows, errorsOf(rows), 'week', 1), best = h.cuts.indexOf(h.best), last = h.cuts.length - 1, ZERO = c.Y(mean), TOP = c.area.y + 10, LOW = c.Y(0), W = 13;
      // In the chart: the two groups, the bars, the residuals, the prediction.
      var bars = s('g.tween', h.bins.map(function (b) { var y = c.Y(mean + b.sum / b.n); return L.rect(c.X(b.to) - W / 2, Math.min(ZERO, y), W, Math.max(1, Math.abs(y - ZERO)), { rx: 2, style: 'fill:' + (b.sum < 0 ? LESS : MORE) }); }));
      var left = L.rect(c.X(.5), TOP, 10, LOW - TOP, { style: 'fill:' + LESS + ';fill-opacity:.13' }), right = L.rect(c.X(.5), TOP, 10, LOW - TOP, { style: 'fill:' + MORE + ';fill-opacity:.16' }), border = L.line(0, TOP, 0, LOW, { style: 'stroke:var(--ink);stroke-width:5;stroke-dasharray:12 8' });
      c.layer.append(s('g', { show: '=3' }, left, right), bars, s('g', { show: '=3' }, border));
      function cut(tree, when) { return L.line(c.X(tree.cut), LOW, c.X(tree.cut), TOP, { style: DASH, show: when }); }
      c.layer.append(cut(model.trees[0], '=4'), cut(two, '=5'));
      var gaps = residuals(c), line = c.path(''); line.style.strokeWidth = 6; c.dots.forEach(function (e) { e.classList.add('tween'); });
      var top = rows.reduce(function (a, d) { return d.sales > a.sales ? d : a; }), low = rows.filter(function (d) { return d.week === 1; }).reduce(function (a, d) { return d.sales < a.sales ? d : a; });
      c.svg.append(s('g', { show: '=1' }, [low, top].map(function (d) { return s('circle', { cx: c.X(d.week), cy: c.Y(d.sales), r: 13, style: 'fill:none;stroke:var(--neg);stroke-width:4' }); })),
        s('g', { show: '2-3' }, L.type(96, c.area.y - 14, 'residuals, average of both years, thousand $', 24, { class: 't-ink2' }), L.type(82, ZERO + 7, '0', 20, { 'text-anchor': 'end', class: 't-muted t-mono' })));

      // Right column, slide by slide.
      function example(y, d) { return s('g', mid(y, 'week ' + d.week, 26, '', 't-ink2'), s('text', { x: CX, y: y + 42, 'text-anchor': 'middle', style: 'font-size:38px;' + BOLD }, s('tspan', { text: Math.round(d.sales) + ' − ' + Math.round(mean) + ' = ' }), s('tspan', { text: signed(d.sales - mean), style: 'fill:var(--neg)' }))); }
      function start(when) { return s('g', { show: when }, name(), mid(90, 'average: ' + Math.round(mean), 32, BOLD)); }
      function key(y, colour, str) { return s('g', L.rect(CX - 124, y - 27, 32, 32, { rx: 6, style: 'fill:' + colour }), L.type(CX - 76, y, str, 32)); }
      // The key term of the method is marked like with a pen.
      var term = s('g', L.rect(CX - 200, 62, 190, 58, { rx: 10, style: 'fill:var(--k)' }), at(CX - 105, 103, 'gradient', 40, BOLD + ';fill:#fff'), s('text', { x: CX + 6, y: 103, style: 'font-size:40px;' + BOLD }, s('tspan', { text: '= ' }), s('tspan', { text: '−residual', style: 'fill:var(--neg)' })));
      var tree = stump(198), word = mid(462, '', 34, BOLD), gain = mid(526, '', 62, ORANGE);
      c.svg.append(start('-1'), s('g', { show: '=1' }, mid(190, 'residual', 38, BOLD + ';fill:var(--neg)'), mid(228, 'sales − average', 28), example(312, low), example(420, top)),
        s('g', { show: '2-3' }, L.name('Tree 1', 'var(--k)'), term), s('g', { show: '=2' }, key(230, MORE, 'prediction up'), key(288, LESS, 'prediction down')),
        s('g.even', { show: '3' }, tree), s('g.even', { show: '=3' }, mid(372, 'average of the residuals', 26, '', 't-ink2'), word, gain, mid(566, 'how far the loss falls', 26, '', 't-ink2')),
        start('4'), s('g', { show: '4' }, plus(142)), s('g.even', { show: '5' }, plus(386), stump(442, two)));

      /** The prediction after k trees, also between two of them; the residuals are drawn up to the part t. */
      function show(k, t) { var n = Math.min(Math.floor(k), 1), f = function (w) { return Kit.lerp(model.at(w, n), model.at(w, n + 1), k - n); }; line.setAttribute('d', c.level(f)); gaps.set(function (d) { return f(d.week); }, t); }
      /** The sales with their residuals (1) or the histogram (0). */
      function chart(v) { [c.scale, gaps.g].concat(c.dots).forEach(function (e) { e.style.opacity = v; }); bars.style.opacity = 1 - v; }
      /** The border after bar k, with the tree that belongs to it. */
      function split(k, done) {
        var q = h.cuts[k], x = c.X(q.to + .5); border.setAttribute('x1', x); border.setAttribute('x2', x);
        left.setAttribute('width', x - c.X(.5)); right.setAttribute('x', x); right.setAttribute('width', c.X(52.5) - x);
        tree.set(q.to, q.sum / q.n, q.other / q.rest); gain.textContent = Math.round(100 * q.gain / h.loss) + ' %'; Kit.say(word, done ? 'highest gain' : 'gain');
      }
      return { step: function (i) {
        var trees = Math.max(0, i - 3);
        c.draw(line, 1); show(trees, i ? 1 : 0); chart(i === 2 || i === 3 ? 0 : 1); split(best, true);
        if (!ctx.animate || !ctx.forward) return;
        if (i === 0) { c.draw(line, 0); ctx.later(500, function () { ctx.run(1100, function (t) { c.draw(line, t); }, Kit.ease.inOut); }); }
        if (i === 1) { show(0, 0); ctx.run(1200, function (t) { show(0, t); }); }
        if (i === 3) { split(0); ctx.later(600, function () { ctx.run(4200, function (t) { split(Math.round(last * t)); }, Kit.ease.linear, function () { ctx.later(300, function () { ctx.run(500, function (t) { split(Math.round(Kit.lerp(last, best, t)), t === 1); }, Kit.ease.inOut); }); }); }); }
        if (trees) { show(trees - 1, 1); ctx.later(trees === 1 ? 900 : 1500, function () { ctx.run(1500, function (t) { show(trees - 1 + t, 1); }, Kit.ease.inOut); }); }
      } };
    }
  });

  // The same search on the daily sales: one histogram per column with its values, yes left and no right. Then the best line of each.
  L.scene({
    id: 'boost-features', ch: Deck.chapter.boost, title: 'One histogram per column',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The residuals as one histogram per column, with the line that separates each of them best'), rows = L.days(), errors = errorsOf(rows), W = 256, H = 130;
      function minus(v) { return String(v).replace('-', '−'); }
      var all = [['toChristmas', 5], ['discount', 10], ['weekday', 1], ['temperature', 1], ['week', 1], ['month', 1], ['day', 1], ['weekend', 1], ['promotion', 1], ['holiday', 1]].map(function (f) {
        var h = Store.histogram(rows, errors, f[0], f[1]), values = rows.map(function (d) { return +d[f[0]]; }), unit = f[0] === 'discount' ? ' %' : f[0] === 'temperature' ? ' °C' : '';
        var bins = h.bins.length === 2 ? h.bins.slice().reverse() : h.bins;
        var names = h.bins.length === 2 ? ['yes', 'no'] : f[0] === 'weekday' ? bins.map(function (b) { var d = L.weekday(b.to), word = Kit.word(d); return word === d ? d.charAt(0) : word.slice(-1); }) : bins.length < 6 ? bins.map(function (b) { return b.to + unit; }) : null;
        return { key: f[0], h: h, bins: bins, names: names, unit: unit, ends: [Math.min.apply(null, values), Math.max.apply(null, values)].map(function (v) { return minus(v) + unit; }) };
      });
      var most = all.reduce(function (a, b) { return b.h.best.gain > a.h.best.gain ? b : a; });
      svg.append(L.type(0, -28, 'Tree 1 with all columns', 46, { style: ORANGE }), L.type(0, 14, 'residuals of the daily sales, added up for every column', 28, { class: 't-ink2' }));
      all.forEach(function (f, k) {
        var x = (k % 5) * 300, y = 80 + Math.floor(k / 5) * 284, bins = f.bins, w = W / bins.length, high = Math.max.apply(null, bins.map(function (b) { return Math.max(0, b.sum); })), deep = Math.max.apply(null, bins.map(function (b) { return Math.max(0, -b.sum); })), up = H / (high + deep), zero = y + 24 + up * high, wins = f === most, c = f.h.best, cut = bins.length === 2 ? x + w : x + w * (bins.findIndex(function (b) { return b.to === c.to; }) + 1), low = y + H + 52;
        svg.append(L.type(x, y, L.column(f.key), 28, { style: BOLD }), s('g', bins.map(function (b, j) { var v = up * b.sum; return L.rect(x + w * j + Math.min(1, w / 8), zero - Math.max(0, v), Math.max(1, w - Math.min(2, w / 4)), Math.max(1, Math.abs(v)), { style: 'fill:' + (v < 0 ? LESS : MORE) }); })), L.line(x, zero, x + W, zero, { class: 'g-axis' }),
          f.names ? s('g', f.names.map(function (n, j) { return at(x + w * (j + .5), low, n, 24, bins.length === 2 ? BOLD : '', bins.length === 2 ? '' : 't-ink2'); })) : s('g', L.type(x, low, f.ends[0], 24, { class: 't-ink2' }), L.type(x + W, low, f.ends[1], 24, { 'text-anchor': 'end', class: 't-ink2' })),
          s('g', { show: '1' }, L.line(cut, y + 14, cut, y + H + 30, { style: wins ? DASH + ';stroke-width:6' : 'stroke:var(--ink);stroke-width:4;stroke-dasharray:8 6' }), at(x + W / 2, low + 34, 'gain ' + Math.round(100 * c.gain / f.h.loss) + ' %', 26, wins ? ORANGE : '', wins ? '' : 't-ink2')));
        if (wins) svg.appendChild(L.rect(x - 14, y - 38, W + 28, H + 140, { rx: 12, show: '1', style: 'fill:none;stroke:var(--k);stroke-width:4' }));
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
        grove.light(Math.round(k)); Kit.say(number, Math.round(k) + (Math.round(k) === 1 ? ' tree' : ' trees'));
      }
      return { step: function (i) {
        show(N);
        if (i === 0 && ctx.animate && ctx.forward) { show(0); ctx.later(700, function () { ctx.run(5000, function (t) { show(N * t); }); }); }
      } };
    }
  });
})();
