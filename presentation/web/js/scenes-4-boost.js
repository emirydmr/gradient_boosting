/* Gradient boosting: the three frameworks, the gradient of every week as an arrow, the histogram of these arrows, the loss
   curves of the two groups and the best line, two trees, one histogram per feature, 100 trees.
   Hidden: early stopping, the gradient descent view with the quotes from the papers, and the spam filter. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)', DASH = 'stroke:var(--k);stroke-width:3;stroke-dasharray:8 7', LESS = 'var(--q)', MORE = 'var(--k)';
  Deck.sections('boost', [['Three frameworks', 'boost-frameworks'], ['Residuals and gradients', 'boost-residuals'], ['Split of tree 1', 'boost-histogram'], ['Two trees', 'boost-first-tree'], ['All columns', 'boost-features'], ['100 trees', 'boost-learning-rate'], ['Early stopping', 'boost-early-stopping'], ['Gradient descent in function space', 'boost-gradient'], ['Spam filter', 'boost-spam']]);
  function at(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function mid(y, str, size, style, cls) { return at(CX, y, str, size, style, cls); }
  function name() { return L.name('Gradient boosting', 'var(--k)'); }
  /** The search for the split belongs to one tree, so its slides carry another name. */
  function treeName() { return s('g', L.name('Tree 1', 'var(--k)'), mid(56, 'trained on the negative gradients', 23, '', 't-ink2')); }
  function signed(v) { v = Math.round(v); return (v < 0 ? '−' : '+') + Math.abs(v); }
  /** A tree with one split at height y, yes left and no right; its leaves hold corrections. */
  function stump(y, tree) {
    var a = CX - 88, b = CX + 88, low = y + 108;
    function leaf(x, n) { return s('g', L.rect(x - 52, low - 27, 104, 54, { rx: 8, class: 'g-leaf' }), L.type(x, low + 10, signed(n.value), 28, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600;fill:var(--k)' })); }
    return s('g', L.line(CX, y + 27, a, low - 27, { class: 'g-edge' }), L.line(CX, y + 27, b, low - 27, { class: 'g-edge' }),
      L.type(CX - 72, y + 60, 'yes', 20, { 'text-anchor': 'end', class: 't-muted' }), L.type(CX + 72, y + 60, 'no', 20, { class: 't-muted' }),
      L.rect(CX - 88, y - 27, 176, 54, { rx: 8, class: 'g-node' }), mid(y + 9, 'week ≤ ' + Math.floor(tree.cut), 26), leaf(a, tree.no), leaf(b, tree.yes));
  }
  function plus(y) { return mid(y, '+', 40, BOLD, 't-muted'); }
  function stroke(p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }

  /** One arrow, straight up (orange) or down (blue), from y0 to y1; short ones have no head. */
  function arrow(width) {
    var line = s('line', { style: 'stroke-width:' + width }), head = s('path'), g = s('g', line, head);
    return { g: g, set: function (x, y0, y1, colour) {
      var d = y1 < y0 ? -1 : 1, big = 3.4 * width, long = Math.abs(y1 - y0) > 1.4 * big, col = colour || (d < 0 ? MORE : LESS);
      line.setAttribute('x1', x); line.setAttribute('x2', x); line.setAttribute('y1', y0); line.setAttribute('y2', long && !colour ? y1 - d * big * .8 : y1); line.style.stroke = col;
      head.setAttribute('d', long && !colour ? 'M' + x + ' ' + y1 + 'l' + -big / 2 + ' ' + -d * big + 'h' + big + 'z' : ''); head.style.fill = col;
    } };
  }
  /** The negative gradient of every week as an arrow from the prediction to the sales. set(f, colour, t): f(row) is the prediction;
      with a colour the arrows are plain sticks; t = 0 to 1 lets them grow out of the prediction. */
  function arrows(c) {
    var list = c.rows.map(function () { return arrow(3.6); }), g = s('g.tween', list.map(function (a) { return a.g; })); c.layer.appendChild(g);
    return { g: g, set: function (f, colour, t) { list.forEach(function (a, i) { var d = c.rows[i], y = c.Y(f(d)); a.set(c.X(d.week), y, Kit.lerp(y, c.Y(d.sales) + (colour ? 0 : 7 * (d.sales > f(d) ? 1 : -1)), t == null ? 1 : t), colour); }); } };
  }

  // The three frameworks with the years of their papers, then what they have in common: gradients, a histogram of them, the best split.
  L.scene({
    id: 'boost-frameworks', ch: Deck.chapter.boost, title: 'Three frameworks for gradient boosting',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'XGBoost 2016, LightGBM 2017 and CatBoost 2018. All three calculate a gradient for every row, add the gradients up in a histogram and search for the best split'), W = 452, STEP = 502, C = [226, 728, 1230];
      svg.append(L.line(0, 36, 1456, 36, { style: 'stroke:var(--ham);stroke-width:5' }), s('g', [['2016', 'XGBoost', 'University of Washington'], ['2017', 'LightGBM', 'Microsoft'], ['2018', 'CatBoost', 'Yandex']].map(function (f, k) {
        return s('g', at(C[k], 8, f[0], 50, BOLD), s('circle', { cx: C[k], cy: 36, r: 13, style: 'fill:var(--k);stroke:var(--bg);stroke-width:4' }), L.rect(k * STEP, 74, W, 150, { rx: 14, style: 'fill:var(--k)' }), at(C[k], 150, f[1], 58, BOLD + ';fill:#fff'), at(C[k], 194, f[2], 28, 'fill:#fff'));
      })));
      var pull = [-34, -26, -18, -8, 14, 44, 66], mark = s('g', { show: '1' }, L.type(0, 314, 'All three build a tree in this way', 34, { style: BOLD }));
      function X(k, j) { return C[k] - 126 + 42 * j; }
      pull.forEach(function (v, j) { var a = arrow(6); a.set(X(0, j), 468, 468 - 1.5 * v); mark.append(a.g, L.rect(X(1, j) - 18, 468 - Math.max(0, 1.5 * v), 36, Math.abs(1.5 * v), { rx: 3, style: 'fill:' + (v < 0 ? LESS : MORE) })); });
      mark.append(L.line(C[0] - 160, 468, C[0] + 160, 468, { style: 'stroke:var(--k);stroke-width:5' }), L.line(C[1] - 160, 468, C[1] + 160, 468, { class: 'g-axis' }), L.line(X(1, 3.5), 360, X(1, 3.5), 534, { style: 'stroke:var(--ink);stroke-width:4;stroke-dasharray:10 7' }),
        L.line(C[2], 412, C[2] - 88, 502, { class: 'g-edge', style: 'stroke-width:4' }), L.line(C[2], 412, C[2] + 88, 502, { class: 'g-edge', style: 'stroke-width:4' }), L.rect(C[2] - 72, 372, 144, 52, { rx: 10, style: 'fill:var(--bg);stroke:var(--ink);stroke-width:3' }), at(C[2], 407, 'split', 28, BOLD),
        L.rect(C[2] - 146, 482, 116, 52, { rx: 10, style: 'fill:' + LESS }), L.rect(C[2] + 30, 482, 116, 52, { rx: 10, style: 'fill:' + MORE }), at(C[0], 604, 'gradient of every row', 32, BOLD), at(C[1], 604, 'histogram of the gradients', 32, BOLD), at(C[2], 604, 'best split', 32, BOLD));
      [0, 1].forEach(function (k) { mark.appendChild(Kit.arrow({ w: 5 }).set(C[k] + 196, 460, C[k + 1] - 196, 460)); });
      svg.append(mark);
      return {};
    }
  });

  // The weeks and their average, the residuals, then the loss of two weeks: both roll down their curve while their prediction moves in the
  // chart. Last, the negative gradient of every week as an arrow. Three slides.
  L.scene({
    id: 'boost-pull', was: 'boost-residuals', ch: Deck.chapter.boost, title: 'Residuals and gradients',
    stepCount: 4,
    slides: [{ id: 'boost-residuals', label: 'Average and residuals', steps: 2 }, { id: 'boost-loss', label: 'Loss of two weeks', steps: 1 }, { id: 'boost-arrows', label: 'Negative gradient of every week', steps: 1 }],
    build: function (body, ctx) {
      var c = L.sales(body, 'The sales of every week and the average as first prediction. Below the average the negative gradient points down, above it points up'), mean = Store.boost(c.rows, 1, 1).start, pulls = arrows(c), line = c.path(''); line.style.strokeWidth = 6;
      line.setAttribute('d', c.level(function () { return mean; }));
      var top = c.rows.reduce(function (a, d) { return d.sales > a.sales ? d : a; }), low = c.rows.filter(function (d) { return d.week === 1; }).reduce(function (a, d) { return d.sales < a.sales ? d : a; }), two = [low, top], COL = [LESS, MORE];
      var rings = s('g.tween', two.map(function (d) { return s('circle', { cx: c.X(d.week), cy: c.Y(d.sales), r: 13, style: 'fill:none;stroke:var(--neg);stroke-width:4' }); }));
      function example(y, d) { return s('g', mid(y, 'week ' + d.week, 26, '', 't-ink2'), s('text', { x: CX, y: y + 42, 'text-anchor': 'middle', style: 'font-size:38px;' + BOLD }, s('tspan', { text: Math.round(d.sales) + ' − ' + Math.round(mean) + ' = ' }), s('tspan', { text: signed(d.sales - mean), style: 'fill:var(--neg)' }))); }
      c.svg.append(name(), s('g', { show: '-1' }, mid(90, 'average: ' + Math.round(mean), 32, BOLD)), rings, s('g', { show: '=1' }, mid(190, 'residual', 38, BOLD + ';fill:var(--neg)'), mid(228, 'sales − average', 28), example(312, low), example(420, top)));

      // One axis for the prediction, two loss curves: every week has its lowest point at its own sales.
      var P0 = CX - 176, WIDE = 2.07, FLOOR = 392, HIGH = 250, TALL = HIGH / 2150;
      function PX(f) { return P0 + WIDE * f; }
      function PY(f, y) { return FLOOR - TALL * .5 * (f - y) * (f - y); }
      function bowl(d, colour) {
        var p = '', reach = Math.sqrt(2 * HIGH / TALL); for (var f = Math.max(0, d.sales - reach); f <= Math.min(170, d.sales + reach); f += 1) p += (p ? 'L' : 'M') + PX(f).toFixed(1) + ' ' + PY(f, d.sales).toFixed(1);
        return s('path', { d: p, style: 'fill:none;stroke:' + colour + ';stroke-width:4.5;opacity:.55' });
      }
      var balls = two.map(function (d, k) { return s('circle', { r: 12, style: 'fill:' + COL[k] + ';stroke:var(--bg);stroke-width:3' }); }), starts = two.map(function (d, k) { return s('circle', { cx: PX(mean), cy: PY(mean, d.sales), r: 8, style: 'fill:var(--bg);stroke:' + COL[k] + ';stroke-width:4' }); });
      var marks = two.map(function (d, k) { return s('circle', { cx: c.X(d.week), r: 12, style: 'fill:' + COL[k] + ';stroke:var(--bg);stroke-width:3' }); }), trails = two.map(function (d, k) { return L.line(c.X(d.week), c.Y(mean), c.X(d.week), c.Y(mean), { style: 'stroke:' + COL[k] + ';stroke-width:8' }); });
      var losses = two.map(function (d, k) { return mid(478 + 86 * k, '', 28, BOLD); });
      c.svg.append(s('g', { show: '=2' }, trails, marks, mid(92, 'loss = ½ (sales − prediction)²', 25, BOLD), two.map(function (d, k) { return bowl(d, COL[k]); }), L.line(P0, FLOOR, P0 + 352, FLOOR, { class: 'g-axis' }), L.line(PX(mean), 122, PX(mean), FLOOR, { style: 'stroke:var(--ink2);stroke-width:3;stroke-dasharray:7 6' }),
        at(PX(mean), FLOOR + 30, String(Math.round(mean)), 23, BOLD), L.type(P0 + 352, FLOOR + 30, 'prediction', 23, { 'text-anchor': 'end', class: 't-ink2' }), starts, balls, losses,
        two.map(function (d, k) { return mid(510 + 86 * k, 'negative gradient ' + signed(d.sales - mean), 27, BOLD + ';fill:' + COL[k]); })));
      /** Both weeks on their way from the average (0) to their sales (1). */
      function roll(t) {
        two.forEach(function (d, k) {
          var f = Kit.lerp(mean, d.sales, t), v = Math.round(f);
          balls[k].setAttribute('cx', PX(f)); balls[k].setAttribute('cy', PY(f, d.sales)); marks[k].setAttribute('cy', c.Y(f)); trails[k].setAttribute('y2', c.Y(f));
          losses[k].textContent = 'week ' + d.week + ': ' + Math.round(mean) + (t > 0 ? ' → ' + v : '');
        });
      }
      var ups = c.rows.filter(function (d) { return d.sales > mean; }).length;
      function side(y, up, n, str) { var a = arrow(9); a.set(CX - 112, y + (up ? 40 : -40), y + (up ? -40 : 40)); return s('g', a.g, L.type(CX - 74, y + 6, n + ' weeks', 40, { style: BOLD }), L.type(CX - 74, y + 42, str, 27, { class: 't-ink2' })); }
      c.svg.append(s('g', { show: '3' }, mid(100, 'negative gradient', 36, BOLD), mid(140, 'of every week', 28, '', 't-ink2'), side(246, true, ups, 'prediction up'), side(386, false, c.rows.length - ups, 'prediction down'), mid(520, 'target values', 32, BOLD), mid(558, 'of the first tree', 28, '', 't-ink2')));
      function pull(t) { pulls.set(function () { return mean; }, 'var(--neg)', t); }
      function point(t) { pulls.set(function () { return mean; }, null, t); }
      return { step: function (i) {
        c.draw(line, 1); if (i === 3) point(1); else pull(i ? 1 : 0); pulls.g.style.opacity = i === 2 ? .22 : 1; rings.style.opacity = i === 1 ? 1 : 0; roll(1);
        if (!ctx.animate || !ctx.forward) return;
        if (i === 0) { c.draw(line, 0); ctx.later(500, function () { ctx.run(1100, function (t) { c.draw(line, t); }, Kit.ease.inOut); }); }
        if (i === 1) { pull(0); ctx.run(1200, pull); }
        if (i === 2) { roll(0); ctx.later(1400, function () { ctx.run(2600, roll, Kit.ease.inOut); }); }
        if (i === 3) { point(0); ctx.run(1400, point, Kit.ease.inOut); }
      } };
    }
  });

  function errorsOf(rows) { var mean = rows.reduce(function (a, d) { return a + d.sales; }, 0) / rows.length; return rows.map(function (d) { return d.sales - mean; }); }

  // The arrows of the last slide fall into a histogram. One line makes two groups. All weeks of a group get the same correction, so their
  // loss curves are added up to one curve per group; its lowest point is the value of the leaf. The gain is how far both groups fall.
  L.scene({
    id: 'boost-histogram', ch: Deck.chapter.boost, title: 'One line, two groups',
    stepCount: 4,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The negative gradients added up in bars of two weeks. A line makes two groups, and each group has one loss curve. With the line after week 46 the loss falls furthest');
      var rows = L.weeks(), errors = errorsOf(rows), h = Store.histogram(rows, errors, 'week', 2), best = h.cuts.indexOf(h.best), first = h.cuts.findIndex(function (c) { return c.to === 26; }), ZERO = 220, BASE = 600, UP = -30, DOWN = 330, CLEAR = 'paint-order:stroke;stroke:var(--bg);stroke-width:12px', SMALL = LESS, LARGE = MORE;
      function X(week) { return 96 + 900 * week / 53; }
      var up = 240 / Math.max.apply(null, h.bins.map(function (b) { return b.sum; })), tall = 122 / h.best.gain, mean = rows[0].sales - errors[0];
      var left = L.rect(X(.5), UP, 10, DOWN - UP, { style: 'fill:' + SMALL + ';fill-opacity:.13' }), right = L.rect(X(.5), UP, 10, DOWN - UP, { style: 'fill:' + LARGE + ';fill-opacity:.16' }), areas = s('g.tween', left, right);
      var axis = L.line(96, ZERO, 996, ZERO, { class: 'g-axis' }), weeks = s('g'), bars = h.bins.map(function (b) { return L.rect(X(b.to - 1.5) + 2, ZERO, X(2) - X(0) - 4, 2, { rx: 3, style: 'fill:' + (b.sum < 0 ? LESS : MORE) }); });
      var pulls = rows.map(function () { return arrow(3.6); }), sticks = s('g', pulls.map(function (a) { return a.g; })), level = L.line(96, ZERO, 996, ZERO, { style: 'stroke:var(--k);stroke-width:6' });
      /** The arrows, from their place in the last chart (0) to the axis of the histogram (1). */
      function gather(t) { var y = Kit.lerp(-70 + 650 * (1 - mean / 120), ZERO, t), k = Kit.lerp(650 / 120, 240 / Math.max.apply(null, errors), t); pulls.forEach(function (a, j) { a.set(X(rows[j].week), y, y - k * errors[j]); }); level.setAttribute('y1', y); level.setAttribute('y2', y); level.style.opacity = 1 - t; axis.style.opacity = weeks.style.opacity = t; }
      svg.append(areas, L.type(96, -44, 'negative gradients, added up, two weeks per bar', 24, { class: 't-ink2' }), s('g', bars), sticks, level, axis);
      function rise(t) { h.bins.forEach(function (b, k) { var y = up * b.sum * t; bars[k].setAttribute('y', ZERO - Math.max(0, y)); bars[k].setAttribute('height', t && Math.max(2, Math.abs(y))); }); }
      function point(k) { return [X(h.cuts[k].to + .5), BASE - tall * h.cuts[k].gain]; }
      var line = s('line.tween', { style: 'stroke:var(--ink);stroke-width:5;stroke-dasharray:12 8' }), curve = s('path.g-line'), dots = h.cuts.map(function (c, k) { var p = point(k); return s('circle', { cx: p[0], cy: p[1], r: 5, style: 'fill:var(--k)' }); }), top = s('circle', { r: 12, style: 'fill:var(--k);stroke:var(--bg);stroke-width:3' });
      weeks.append(s('g', [1, 10, 20, 30, 40, 50].map(function (w) { return at(X(w), DOWN + 30, String(w), 20, CLEAR, 't-muted t-mono'); })), at(546, DOWN + 64, 'week of the year', 24, CLEAR, 't-ink2'), L.type(996, DOWN + 64, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted', style: CLEAR }));
      // The gain under the line is made of the two falls in the cards, in the same scale.
      var falls = [SMALL, LARGE].map(function (colour) { return L.line(0, BASE, 0, BASE, { style: 'stroke:' + colour + ';stroke-width:14' }); });
      svg.append(line, weeks, s('g', { show: '3' }, L.line(96, BASE, 996, BASE, { class: 'g-axis' }), L.type(96, 446, 'gain: how far the loss of both groups falls', 24, { class: 't-ink2', style: CLEAR }), curve, dots, falls, top));
      /** The card of one group: the loss curves of its weeks added up, against the prediction. Every curve passes the average at the same
          height. set(words, G, n, t): n weeks with the arrow sum G, the ball has gone the part t of the way to the lowest point. */
      function group(y, colour) {
        var START = y + 98, FLOOR = y + 222, HIGH = 42, OFF = 1294, WIDE = 3.34, FROM = -18, TO = 57, fill = 'fill:' + colour, DOTTED = 'stroke:var(--ink2);stroke-width:2.5;stroke-dasharray:7 6';
        var head = L.type(1060, y + 40, '', 28, { style: BOLD }), value = at(1132, y + 146, '', 62, BOLD), size = at(1132, y + 188, '', 25, '', 't-ink2'), bowl = s('path', { style: 'fill:none;stroke:' + colour + ';stroke-width:5' }), fall = L.line(OFF, START, OFF, START, { style: 'stroke:' + colour + ';stroke-width:14' }), ball = s('circle', { r: 11, style: fill + ';stroke:var(--bg);stroke-width:3' });
        function PX(e) { return OFF + WIDE * e; }
        function PY(e, G, n) { return START + 2 * tall * (G * e - n * e * e / 2); }
        return { g: s('g', L.rect(1040, y, 460, 252, { rx: 14, style: fill + ';fill-opacity:.13' }), head, value, size, L.type(1484, y + 40, 'loss of the group', 22, { 'text-anchor': 'end', class: 't-ink2' }),
          L.line(PX(FROM), FLOOR, PX(TO), FLOOR, { class: 'g-axis' }), L.line(OFF, y + 58, OFF, FLOOR, { style: DOTTED }), L.line(PX(FROM), START, PX(TO), START, { style: DOTTED }), at(OFF, y + 244, String(Math.round(mean)), 20, BOLD), L.type(PX(TO), y + 244, 'prediction', 20, { 'text-anchor': 'end', class: 't-ink2' }), fall, bowl, s('circle', { cx: OFF, cy: START, r: 7, style: 'fill:var(--bg);stroke:' + colour + ';stroke-width:4' }), ball),
          set: function (words, G, n, t) {
            var low = n ? G / n : 0, reach = n ? Math.sqrt((HIGH + PY(low, G, n) - START) / tall / n) : 1e3, lo = Math.max(FROM, low - reach), hi = Math.min(TO, low + reach), d = '';
            for (var k = 0; k <= 60; k++) { var e = Kit.lerp(lo, hi, k / 60); d += (k ? 'L' : 'M') + PX(e).toFixed(1) + ' ' + PY(e, G, n).toFixed(1); }
            bowl.setAttribute('d', d); var to = PY(low * t, G, n); ball.setAttribute('cx', PX(low * t)); ball.setAttribute('cy', to);
            fall.setAttribute('x1', PX(low * t)); fall.setAttribute('x2', PX(low * t)); fall.setAttribute('y2', to);
            head.textContent = words; value.textContent = t ? signed(low * t) : ''; size.textContent = Math.round(n) + ' weeks';
          } };
      }
      var one = group(78, SMALL), two = group(344, LARGE), verdict = s('g', { show: '3' }, L.type(X(h.best.to) - 14, 446, 'highest gain', 28, { 'text-anchor': 'end', style: ORANGE + ';' + CLEAR }));
      svg.append(treeName(), s('g', { show: '1' }, one.g, two.g), verdict);
      function groups(c, t) { one.set('up to week ' + c.to, c.sum, c.n, t); two.set('after week ' + c.to, c.other, c.rest, t); }
      /** Click 2: the weeks of both groups are added one bar after the other, t = 0 to 1. */
      function add(c, t) {
        [[one, 'up to week ', 0, h.cuts.indexOf(c) + 1], [two, 'after week ', h.cuts.indexOf(c) + 1, h.bins.length]].forEach(function (q) {
          var G = 0, n = 0, done = t * (q[3] - q[2]);
          for (var k = q[2]; k < q[3]; k++) { var part = Kit.clamp(done - (k - q[2]), 0, 1); G += part * h.bins[k].sum; n += part * h.bins[k].n; bars[k].style.opacity = .3 + .7 * part; }
          q[0].set(q[1] + c.to, G, n, 0);
        });
      }
      /** The line after bar k; the gain curve is drawn up to it. */
      function show(k, upto, t) {
        var c = h.cuts[k], p = point(k), blue = BASE - tall * c.sum * c.sum / c.n;
        line.setAttribute('x1', p[0]); line.setAttribute('x2', p[0]); top.setAttribute('cx', p[0]); top.setAttribute('cy', p[1]);
        left.setAttribute('width', p[0] - X(.5)); right.setAttribute('x', p[0]); right.setAttribute('width', X(52.5) - p[0]);
        falls.forEach(function (f, j) { f.setAttribute('x1', p[0]); f.setAttribute('x2', p[0]); f.setAttribute('y1', j ? blue : BASE); f.setAttribute('y2', j ? p[1] : blue); });
        curve.setAttribute('d', h.cuts.slice(0, upto + 1).map(function (_, j) { return (j ? 'L' : 'M') + point(j).map(function (v) { return v.toFixed(1); }).join(' '); }).join('')); dots.forEach(function (e, j) { e.style.opacity = j <= upto ? 1 : 0; });
        line.setAttribute('y2', DOWN); groups(c, t);
      }
      function sweep(k, upto) { show(k, upto, 1); line.setAttribute('y2', point(k)[1]); }
      return { step: function (i) {
        var last = h.cuts.length - 1; rise(1); gather(1); sticks.style.opacity = 0; verdict.style.opacity = 1; bars.forEach(function (b) { b.style.opacity = 1; });
        areas.style.opacity = i ? 1 : 0; line.style.opacity = i ? 1 : 0; line.setAttribute('y1', UP);
        if (i === 3) sweep(best, last); else show(first, first, i === 2 ? 1 : 0);
        if (!ctx.animate || !ctx.forward) return;
        // The arrows of the last slide first, then they are added up.
        if (i === 0) { rise(0); gather(0); sticks.style.opacity = 1; ctx.later(700, function () { ctx.run(1000, gather, Kit.ease.inOut, function () { ctx.later(300, function () { ctx.run(1500, function (t) { rise(t); sticks.style.opacity = 1 - t; }, Kit.ease.inOut); }); }); }); }
        if (i === 1) { add(h.cuts[first], 0); ctx.later(700, function () { ctx.run(2600, function (t) { add(h.cuts[first], t); }, Kit.ease.linear); }); }
        if (i === 2) { groups(h.cuts[first], 0); ctx.later(300, function () { ctx.run(1800, function (t) { groups(h.cuts[first], t); }, Kit.ease.inOut); }); }
        if (i === 3) { verdict.style.opacity = 0; sweep(0, 0); ctx.later(400, function () { ctx.run(6500, function (t) { var k = Math.round(last * t); sweep(k, k); }, Kit.ease.linear, function () { ctx.later(300, function () { sweep(best, last); verdict.style.opacity = 1; }); }); }); }
      } };
    }
  });

  // The decision is built in: tree 1 on the average, then tree 2 on the new gradients. Full steps, so every correction is easy to see.
  L.scene({
    id: 'boost-two-trees', was: 'boost-trees', ch: Deck.chapter.boost, title: 'Tree 1 and tree 2',
    stepCount: 2,
    slides: [{ id: 'boost-first-tree', label: 'Average and tree 1', steps: 1 }, { id: 'boost-second-tree', label: 'Average, tree 1 and tree 2', steps: 1 }],
    build: function (body, ctx) {
      var c = L.sales(body, 'The average plus tree 1 plus tree 2; the arrows are the negative gradients that are left'), model = Store.boost(c.rows, 1, 2), one = model.trees[0], two = model.trees[1];
      function cut(tree, when) { return L.line(c.X(tree.cut), c.Y(0), c.X(tree.cut), c.area.y + 10, { style: DASH, show: when }); }
      var pulls = arrows(c), line = c.path(''); line.style.strokeWidth = 6;
      c.layer.append(cut(one, '=0'), cut(two, '=1'));
      c.svg.append(name(), mid(90, 'average: ' + Math.round(model.start), 32, BOLD), s('g', plus(142), stump(198, one)), s('g', { show: '1' }, plus(386), stump(442, two)));
      function show(k) { var n = Math.min(Math.floor(k), 1), f = function (w) { return Kit.lerp(model.at(w, n), model.at(w, n + 1), k - n); }; line.setAttribute('d', c.level(f)); pulls.set(function (d) { return f(d.week); }); }
      return { step: function (i) {
        show(i + 1);
        if (ctx.animate && ctx.forward) { show(i); ctx.later(i ? 1500 : 900, function () { ctx.run(1500, function (t) { show(i + t); }, Kit.ease.inOut); }); }
      } };
    }
  });

  // The same search on the daily sales: one histogram per column with its values, yes left and no right. Then the best line of each.
  L.scene({
    id: 'boost-features', ch: Deck.chapter.boost, title: 'One histogram per column',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The negative gradients as one histogram per column, with the line that separates each of them best'), rows = L.days(), errors = errorsOf(rows), W = 256, H = 130;
      function minus(v) { return String(v).replace('-', '−'); }
      var all = [['toChristmas', 5], ['discount', 10], ['weekday', 1], ['temperature', 1], ['week', 1], ['month', 1], ['day', 1], ['weekend', 1], ['promotion', 1], ['holiday', 1]].map(function (f) {
        var h = Store.histogram(rows, errors, f[0], f[1]), values = rows.map(function (d) { return +d[f[0]]; }), unit = f[0] === 'discount' ? ' %' : f[0] === 'temperature' ? ' °C' : '';
        var bins = h.bins.length === 2 ? h.bins.slice().reverse() : h.bins;
        var names = h.bins.length === 2 ? ['yes', 'no'] : f[0] === 'weekday' ? bins.map(function (b) { return L.weekday(b.to).charAt(0); }) : bins.length < 6 ? bins.map(function (b) { return b.to + unit; }) : null;
        return { key: f[0], h: h, bins: bins, names: names, unit: unit, ends: [Math.min.apply(null, values), Math.max.apply(null, values)].map(function (v) { return minus(v) + unit; }) };
      });
      var most = all.reduce(function (a, b) { return b.h.best.gain > a.h.best.gain ? b : a; });
      svg.append(L.type(0, -28, 'Tree 1 with all columns', 46, { style: ORANGE }), L.type(0, 14, 'negative gradients of the daily sales, added up for every column', 28, { class: 't-ink2' }), L.type(1456, 640, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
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
