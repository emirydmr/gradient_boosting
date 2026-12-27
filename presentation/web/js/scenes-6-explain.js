/* Explainability: one coefficient of a regression against SHAP values of a gradient boosting model, both on the daily sales of the
   made-up store, then explainability as a duty. Regression: computed here (js/store.js). SHAP: XGBoost's own function (tools/shap_values.py, js/shap-data.js). */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', SLATE = BOLD + ';fill:var(--bb)', ORANGE = BOLD + ';fill:var(--k)', LEFT = 1064;
  var KEEP = ['toChristmas', 'weekday', 'discount', 'day', 'temperature', 'holiday'];   // one feature of each group, as on the slide line-features
  Deck.sections('explain', [['Coefficients and SHAP values', 'explain-coefficient'], ['One coefficient or one value per day', 'explain-contrast'], ['Explainability is required', 'explain-required'], ['Reading a regression', 'explain-regression'], ['Boosting has no coefficients', 'explain-trees'], ['SHAP values of one day', 'explain-day'], ['SHAP in the libraries', 'explain-native']]);
  function fixed(v, digits) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(digits); }
  function signed(v, digits) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(digits); }
  function dollars(v, se) { return fixed(1000 * v, se < .01 ? 1 : 0); }   // the data are in thousand dollars
  function right(x, y, str, size, attrs) { return L.type(x, y, str, size, Object.assign({ 'text-anchor': 'end' }, attrs || {})); }
  function note(str) { return right(1456, 640, str, 18, { class: 't-muted' }); }

  // Left the discount in a regression, right the same feature in 100 trees. Last click: the trees become the SHAP values of one day.
  L.scene({
    id: 'explain-values', ch: Deck.chapter.explain, title: 'Coefficients and SHAP values',
    stepCount: 3,
    slides: [{ id: 'explain-coefficient', label: 'One coefficient or 57 splits', steps: 2 }, { id: 'explain-shap', label: 'SHAP values of one day', steps: 1 }],
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Left the effect of the discount in a multiple linear regression, one coefficient with its standard error. Right gradient boosting: 100 trees without coefficients, and the SHAP values of one day'), R = 760;
      function head(x, str, sub, style) { return s('g', L.type(x, -28, str, 42, { style: style }), sub ? L.type(x, 12, sub, 27, { class: 't-ink2' }) : null); }
      function foot(x, str, sub, attrs) { return s('g', attrs || {}, L.type(x, 540, str, 32, { style: BOLD }), L.type(x, 582, sub, 27, { class: 't-ink2' })); }

      var f = Store.regression(L.days(), KEEP), k = KEEP.indexOf('discount') + 1, b = f.coef[k], half = Store.significance(f)[k].half;
      function X(d) { return 96 + 17 * d; }
      function Y(v) { return 420 - 112 * v; }
      [0, 1, 2, 3].forEach(function (v) { svg.append(L.line(96, Y(v), 636, Y(v), { class: v ? 'g-tick' : 'g-axis' }), right(82, Y(v) + 7, v ? '+' + v + ',000' : '0', 20, { class: 't-muted t-mono' })); });
      [0, 10, 20, 30].forEach(function (d) { svg.appendChild(L.type(X(d), 454, d + ' %', 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
      svg.append(L.type(0, 62, 'effect on the sales of a day, $', 22, { class: 't-ink2' }), L.type(366, 484, 'discount', 22, { 'text-anchor': 'middle', class: 't-ink2' }),
        s('path', { d: 'M' + X(0) + ' ' + Y(0) + 'L' + X(30) + ' ' + Y(30 * (b + half)) + 'V' + Y(30 * (b - half)) + 'Z', style: 'fill:var(--bb);opacity:.22' }), s('path.g-line.plain', { d: 'M' + X(0) + ' ' + Y(0) + 'L' + X(30) + ' ' + Y(30 * b) }),
        head(0, 'Multiple linear regression', 'strong statistical foundation', SLATE), foot(0, 'discount: +' + Math.round(1000 * b) + ' $ per percentage point', 'standard error ' + Math.round(1000 * f.se[k]) + ' $'),
        L.type(0, 640, 'made-up store; six features, residual standard error ' + Math.round(1000 * f.sigma).toLocaleString('en-US') + ' $', 18, { class: 't-muted' }));

      var total = 0, hit = 0, used = 0, marks = s('g.tween'), forest = Shap.trees.map(function (root, n) {
        var tree = L.tree(root, { x: R + (n % 10) * 70, y: 56 + Math.floor(n / 10) * 44, w: 60, h: 27, levels: 3, r: 2.8, colour: 'var(--k)' }), here = 0;
        tree.list.forEach(function (e) { if (e.leaf) return; total++; if (e.node.feature === 'discount') { here++; marks.appendChild(s('circle', { cx: e.x, cy: e.y, r: 6.5, style: 'fill:var(--k)' })); } });
        hit += here; if (here) used++;
        tree.g.classList.add('tween'); return tree.g;
      });
      svg.append(L.line(700, -60, 700, 600, { class: 'g-tick', show: '1' }), s('g', { show: '1' }, head(R, 'Gradient boosting', '', ORANGE)),
        s('g', { show: '=1' }, L.type(R, 12, forest.length + ' trees, ' + total + ' splits', 27, { class: 't-ink2' }), forest, marks), foot(R, 'discount: ' + hit + ' splits in ' + used + ' trees', 'no coefficient', { show: '=1' }));

      // From the average day to the prediction for the Friday of the data set slide.
      var row = Shap.day.row, sum = Shap.base, TOP = 4;
      function V(v) { return R + 306 + 15.5 * v; }
      function named(key) { return L.column(key) + ' = ' + (key === 'weekday' ? L.weekday(row[key]) : row[key] + (key === 'discount' ? ' %' : '')); }
      var parts = Shap.keys.map(function (key, n) { return [key, Shap.day.values[n]]; }).sort(function (x, y) { return Math.abs(y[1]) - Math.abs(x[1]); }), rest = parts.slice(TOP).reduce(function (a, q) { return a + q[1]; }, 0);
      var rows = [['average day', 0, Shap.base]].concat(parts.slice(0, TOP).map(function (q) { var from = sum; sum += q[1]; return [named(q[0]), from, sum]; }), [['the other ' + (parts.length - TOP) + ' features', sum, sum + rest], ['prediction', 0, Shap.day.predicted]]);
      var bars = rows.map(function (r, n) {
        var y = 92 + 60 * n, whole = n === 0 || n === rows.length - 1, a = V(Math.min(r[1], r[2])), e = V(Math.max(r[1], r[2]));
        return s('g.tween', L.type(R, y + 9, r[0], 28, { style: whole ? BOLD : '' }), L.rect(a, y - 19, Math.max(3, e - a), 38, { rx: 4, style: whole ? 'fill:var(--bb);opacity:.55' : 'fill:' + (r[2] < r[1] ? 'var(--q)' : 'var(--k)') }),
          L.type(e + 12, y + 10, whole ? r[2].toFixed(1) : signed(r[2] - r[1], 1), 28, { style: BOLD }), n < rows.length - 1 ? L.line(V(r[2]), y + 19, V(r[2]), y + 41, { class: 'g-axis' }) : null);
      });
      svg.append(s('g', { show: '2' }, L.type(R, 12, 'SHAP values of Friday, 12 December 2025, thousand $', 27, { class: 't-ink2' }), bars, foot(R, 'average + SHAP values = prediction', 'one value per feature and day'), right(1456, 640, 'Lundberg and Lee, NIPS 2017', 18, { class: 't-muted' })));
      return { step: function (i) {
        forest.forEach(function (g) { g.style.opacity = 1; }); bars.forEach(function (g) { g.style.opacity = i > 1 ? 1 : 0; }); marks.style.opacity = 1; if (i === 1) forest.forEach(function (g) { g.style.opacity = .4; });
        if (!ctx.animate || !ctx.forward) return;
        if (i === 1) { marks.style.opacity = 0; forest.forEach(function (g, n) { g.style.opacity = 0; ctx.later(200 + 14 * n, function () { g.style.opacity = 1; }); }); ctx.later(2300, function () { marks.style.opacity = 1; forest.forEach(function (g) { g.style.opacity = .4; }); }); }
        if (i === 2) bars.forEach(function (g, n) { g.style.opacity = 0; ctx.later(300 + 420 * n, function () { g.style.opacity = 1; }); });
      } };
    }
  });

  // The same feature twice. For a linear model the SHAP value is coefficient · (value − average), so both belong on one axis (Lundberg and Lee 2017, Corollary 1).
  L.scene({
    id: 'explain-contrast', ch: Deck.chapter.explain, title: 'One coefficient or one value per day',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The effect of the days to Christmas: a straight line with a confidence band from the regression, one SHAP value per day from gradient boosting');
      var rows = L.days(), f = Store.regression(rows, KEEP), k = KEEP.indexOf('toChristmas') + 1, sure = Store.significance(f)[k], mean = rows.reduce(function (a, d) { return a + d.toChristmas; }, 0) / rows.length;
      function X(days) { return 996 - 900 * days / 366; }
      function Y(v) { return 380 - 50 * v; }
      [-2, 0, 2, 4, 6, 8].forEach(function (v) { svg.append(L.line(96, Y(v), 996, Y(v), { class: v ? 'g-tick' : 'g-axis' }), right(82, Y(v) + 7, v ? signed(v, 0) : '0', 20, { class: 't-muted t-mono' })); });
      [360, 300, 240, 180, 120, 60, 0].forEach(function (d) { svg.appendChild(L.type(X(d), 562, String(d), 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
      svg.append(L.type(96, -44, 'effect on the sales of a day, thousand $', 24, { class: 't-ink2' }), L.type(546, 598, 'days to Christmas', 24, { 'text-anchor': 'middle', class: 't-ink2' }), right(996, 598, 'made-up store', 18, { class: 't-muted' }));
      function band(side) { return [0, mean, 365].map(function (d) { return [X(d), Y((f.coef[k] + side * (d < mean ? -1 : 1) * sure.half) * (d - mean))]; }); }
      var line = s('path.g-line.plain', { d: 'M' + X(0) + ' ' + Y(-f.coef[k] * mean) + 'L' + X(365) + ' ' + Y(f.coef[k] * (365 - mean)), pathLength: 1 }), area = s('path.tween', { d: 'M' + band(1).concat(band(-1).reverse()).map(function (p) { return p.map(function (v) { return v.toFixed(1); }).join(' '); }).join('L') + 'Z', style: 'fill:var(--bb);opacity:.22' });
      var dots = s('g', { show: '1' }, Shap.toChristmas.map(function (d) { return s('circle', { cx: X(d[0]), cy: Y(d[1]), r: 4.5, style: 'fill:var(--k);opacity:.6' }); }));
      function lines(y, list) { return list.map(function (t, i) { return L.type(LEFT, y + 40 * i, t, 28, { class: 't-ink2' }); }); }
      svg.append(area, line, dots, s('g', L.type(LEFT, 20, 'Multiple linear regression', 32, { style: SLATE }), L.type(LEFT, 70, dollars(f.coef[k], f.se[k]) + ' $ per day', 32, { style: BOLD }), lines(114, ['95 % interval ' + dollars(sure.low, f.se[k]) + ' to ' + dollars(sure.high, f.se[k]), 'one coefficient for all days'])),
        s('g', { show: '1' }, L.type(LEFT, 270, 'SHAP, gradient boosting', 32, { style: ORANGE }), L.type(LEFT, 320, 'one value for every day', 32, { style: BOLD }), lines(364, ['no interval, no p-value', 'explains the model, does', 'not test the effect'])));
      return {};
    }
  });

  // An automated credit check, from the application to the reasons. The application and its reasons are made up, the right to an explanation is not.
  L.scene({
    id: 'explain-required', ch: Deck.chapter.explain, title: 'Explainability is required',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'An application goes into a gradient boosting model and is refused, and SHAP values show the reasons. Then gradient boosting and neural networks compared');
      function centre(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
      var form = s('g', L.rect(20, 92, 150, 190, { rx: 10, class: 'g-node' }), s('circle', { cx: 60, cy: 130, r: 14, style: 'fill:var(--ink2)' }), s('path', { d: 'M36 172a24 24 0 0 1 48 0z', style: 'fill:var(--ink2)' }), [[104, 128, 42], [104, 154, 42], [40, 200, 110], [40, 226, 110], [40, 252, 74]].map(function (q) { return L.line(q[0], q[1], q[0] + q[2], q[1], { class: 'g-edge', style: 'stroke-width:7;stroke-linecap:round' }); }));
      var reasons = [['late payments', 138], ['open loans', 76], ['income', -52]].map(function (r, n) {
        var y = 136 + 58 * n;
        return s('g', L.type(1010, y + 9, r[0], 28), L.rect(Math.min(1290, 1290 + r[1]), y - 18, Math.abs(r[1]), 36, { rx: 4, style: 'fill:' + (r[1] < 0 ? 'var(--q)' : 'var(--k)') }));
      });
      var parts = [s('g.tween', form, centre(95, 330, 'application', 27, '', 't-ink2')), s('g.tween', Kit.arrow({ w: 5 }).set(200, 187, 290, 187), L.grove(338, 116, 5, 20, 46, 'var(--k)'), centre(430, 330, 'gradient boosting', 27, '', 't-ink2')),
        s('g.tween', Kit.arrow({ w: 5 }).set(570, 187, 660, 187), L.rect(690, 148, 170, 78, { rx: 10, style: 'fill:var(--bg);stroke:var(--neg);stroke-width:4' }), centre(775, 199, 'refused', 36, BOLD + ';fill:var(--neg)'), centre(775, 330, 'decision', 27, '', 't-ink2')),
        s('g.tween', Kit.arrow({ w: 5 }).set(890, 187, 980, 187), reasons, L.line(1290, 104, 1290, 286, { class: 'g-axis' }), centre(1220, 330, 'explanation with SHAP', 27, '', 't-ink2'))];
      function card(x, colour, str, lines) { return s('g', L.rect(x, 400, 708, 190, { rx: 14, style: 'fill:' + colour + ';fill-opacity:.13' }), L.type(x + 32, 456, str, 36, { style: BOLD + ';fill:' + colour }), lines.map(function (l, n) { return L.type(x + 32, 506 + 42 * n, l, 30); })); }
      svg.append(L.type(0, -28, 'Explainability is required', 46, { style: BOLD }), L.type(0, 14, 'automated credit check: the customer has a right to an explanation', 28, { class: 't-ink2' }), s('g', parts),
        s('g', { show: '1' }, card(0, 'var(--k)', 'Gradient boosting', ['exact SHAP values, built into the libraries,', 'on a normal computer']), card(748, 'var(--neck)', 'Neural networks', ['SHAP values are only approximated,', 'with much more effort'])),
        note('Court of Justice of the European Union, C-203/22, 2025; Lundberg and Lee 2017; Lundberg et al. 2018; the application is made up'));
      return { step: function (i) {
        parts.forEach(function (g) { g.style.opacity = 1; });
        if (i === 0 && ctx.animate && ctx.forward) parts.forEach(function (g, n) { g.style.opacity = 0; ctx.later(300 + 800 * n, function () { g.style.opacity = 1; }); });
      } };
    }
  });

  // First version, hidden: the full table of the regression, all trees, one day and the functions of the libraries on slides of their own.
  L.scene({
    id: 'explain-regression', ch: Deck.chapter.explain, title: 'Reading a regression',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The coefficients of the regression on the daily sales with standard error, p-value and 95 % interval'), f = Store.regression(L.days(), KEEP), sure = Store.significance(f);
      var AT = [500, 670, 850], ZERO = 1230, UNIT = 12;   // UNIT: pixels per standard error
      svg.append(L.type(0, -28, 'Multiple linear regression', 46, { style: SLATE }), L.type(0, 14, 'sales per day, one feature of each group', 28, { class: 't-ink2' }),
        s('g', ['coefficient, $', 'std. error', 'p-value'].map(function (t, k) { return right(AT[k], 86, t, 26, { class: 't-ink2' }); })), L.type(960, 86, '95 % interval, in standard errors', 26, { class: 't-ink2' }),
        L.line(0, 104, 1456, 104, { class: 'g-axis' }), L.line(ZERO, 112, ZERO, 526, { class: 'g-axis' }), L.type(ZERO, 556, '0', 24, { 'text-anchor': 'middle', class: 't-muted t-mono' }));
      KEEP.forEach(function (key, k) {
        var y = 154 + 68 * k, c = f.coef[k + 1], se = f.se[k + 1], t = sure[k + 1], x = ZERO + UNIT * c / se, half = UNIT * t.half / se, weak = t.p > .05, colour = weak ? 'var(--muted)' : 'var(--bb)';
        svg.append(s('g', L.type(0, y, L.column(key), 32), right(AT[0], y, dollars(c, se), 32, { style: BOLD }), right(AT[1], y, dollars(se, se), 32), right(AT[2], y, t.p < .001 ? '< 0.001' : t.p.toFixed(2), 32, { style: weak ? '' : BOLD }),
          L.line(x - half, y - 10, x + half, y - 10, { style: 'stroke:' + colour + ';stroke-width:6;stroke-linecap:round' }), s('circle', { cx: x, cy: y - 10, r: 9, style: 'fill:' + colour }), L.line(0, y + 22, 1456, y + 22, { class: 'g-tick' })));
        if (key === 'temperature') svg.appendChild(right(1456, y, 'really: no effect', 28, { show: '1', style: BOLD + ';fill:var(--neg)' }));
      });
      svg.append(L.type(0, 612, 'valid only with straight lines and independent errors', 32, { show: '1', style: BOLD }), note('made-up store'));
      return {};
    }
  });

  // Every tree of the XGBoost model. Click: only the splits on the discount stay coloured.
  L.scene({
    id: 'explain-trees', ch: Deck.chapter.explain, title: 'Boosting has no coefficients',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'All 100 trees of a gradient boosting model, with the splits on the discount'), marks = s('g.tween'), total = 0, hit = 0, trees = 0;
      var drawn = Shap.trees.map(function (root, k) {
        var tree = L.tree(root, { x: (k % 20) * 73 + 4, y: 78 + Math.floor(k / 20) * 106, w: 61, h: 62, levels: 3, r: 3.6, colour: 'var(--k)' }), here = 0;
        tree.list.forEach(function (e) { if (e.leaf) return; total++; if (e.node.feature === 'discount') { here++; marks.appendChild(s('circle', { cx: e.x, cy: e.y, r: 8, style: 'fill:var(--k)' })); } });
        hit += here; if (here) trees++;
        tree.g.classList.add('tween'); svg.appendChild(tree.g); return tree.g;
      });
      svg.append(marks, L.type(0, -28, 'Gradient boosting', 46, { style: ORANGE }), L.type(0, 14, drawn.length + ' trees, ' + total + ' splits', 28, { class: 't-ink2' }),
        s('g', { show: '1' }, right(1456, -28, 'discount: ' + hit + ' splits in ' + trees + ' trees', 34, { style: BOLD }), right(1456, 14, 'no coefficient, no standard error', 28, { class: 't-ink2' })), note('XGBoost on the daily sales, made-up store'));
      return { step: function (i) {
        marks.style.opacity = i ? 1 : 0; drawn.forEach(function (g) { g.style.opacity = i ? .28 : 1; });
        if (i === 0 && ctx.animate && ctx.forward) drawn.forEach(function (g, k) { g.style.opacity = 0; ctx.later(200 + 22 * k, function () { g.style.opacity = 1; }); });
      } };
    }
  });

  // From the average day to the prediction for the Friday of the data set slide.
  L.scene({
    id: 'explain-day', ch: Deck.chapter.explain, title: 'SHAP values of one day',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The SHAP values of one prediction, from the average day to the predicted sales'), row = Shap.day.row, sum = Shap.base, TOP = 5;
      function X(v) { return 390 + 26 * v; }
      function named(key) { return L.column(key) + ' = ' + (key === 'weekday' ? L.weekday(row[key]) : row[key] + (key === 'discount' ? ' %' : '')); }
      var parts = Shap.keys.map(function (key, k) { return [key, Shap.day.values[k]]; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
      var rest = parts.slice(TOP).reduce(function (a, p) { return a + p[1]; }, 0);
      var rows = [['average day', 0, Shap.base]].concat(parts.slice(0, TOP).map(function (p) { var from = sum; sum += p[1]; return [named(p[0]), from, sum]; }), [['the other ' + (parts.length - TOP) + ' features', sum, sum + rest], ['prediction', 0, Shap.day.predicted]]);
      var bars = rows.map(function (r, k) {
        var y = 78 + 68 * k, whole = k === 0 || k === rows.length - 1, a = X(Math.min(r[1], r[2])), b = X(Math.max(r[1], r[2]));
        var g = s('g.tween', L.type(0, y + 10, r[0], 31, { style: whole ? BOLD : '' }), L.rect(a, y - 21, Math.max(3, b - a), 42, { rx: 4, style: whole ? 'fill:var(--bb);opacity:.55' : 'fill:var(--k)' }),
          L.type(b + 14, y + 11, whole ? r[2].toFixed(1) : signed(r[2] - r[1], 1), 31, { style: BOLD }), k < rows.length - 1 ? L.line(X(r[2]), y + 21, X(r[2]), y + 47, { class: 'g-axis' }) : null);
        svg.appendChild(g); return g;
      });
      svg.append(L.type(0, -28, 'SHAP', 46, { style: ORANGE }), L.type(0, 14, 'Friday, 12 December 2025, sales in thousand $', 28, { class: 't-ink2' }),
        L.type(LEFT, 88, 'average + SHAP values', 32, { style: BOLD }), L.type(LEFT, 130, '= prediction', 32, { style: BOLD }),
        s('g', { show: '1' }, L.type(LEFT, 260, 'Shapley value, 1953', 32, { style: BOLD }), ['what a feature adds,', 'averaged over all orders', 'of adding the features'].map(function (t, k) { return L.type(LEFT, 304 + 38 * k, t, 28, { class: 't-ink2' }); })),
        note('Lundberg and Lee, NIPS 2017; XGBoost on the made-up store'));
      return { step: function (i) {
        bars.forEach(function (g) { g.style.opacity = 1; });
        if (i === 0 && ctx.animate && ctx.forward) bars.forEach(function (g, k) { g.style.opacity = 0; ctx.later(300 + 420 * k, function () { g.style.opacity = 1; }); });
      } };
    }
  });

  L.scene({
    id: 'explain-native', ch: Deck.chapter.explain, title: 'SHAP in the libraries',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Tree SHAP computes exact Shapley values for trees and is built into XGBoost, LightGBM and CatBoost');
      function cost(y, name, base, power, style) {
        return s('g', L.type(0, y, name, 34, { style: style }), s('text', { x: 480, y: y, style: 'font-size:38px;' + style }, s('tspan', { text: 'O(T · L · ' + base }), s('tspan', { text: power, dy: -14, style: 'font-size:26px' }), s('tspan', { text: ')', dy: 14 })));
      }
      svg.append(L.type(0, -28, 'Tree SHAP', 46, { style: ORANGE }), L.type(0, 14, 'exact Shapley values for models made of trees', 28, { class: 't-ink2' }),
        cost(100, 'all combinations', '2', 'M', ''), cost(160, 'Tree SHAP', 'D', '2', ORANGE), ['T trees, L leaves,', 'M features, D depth'].map(function (t, k) { return L.type(LEFT, 106 + 40 * k, t, 28, { class: 't-ink2' }); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      svg.append(s('g', { show: '1' }, L.type(0, 262, 'built into the libraries', 32, { style: BOLD }), L.line(0, 282, 1456, 282, { class: 'g-axis' }),
        [['XGBoost', 'booster.predict(data, pred_contribs=True)'], ['LightGBM', 'model.predict(X, pred_contrib=True)'], ['CatBoost', "model.get_feature_importance(pool, type='ShapValues')"], ['shap package', 'shap.TreeExplainer(model)']].map(function (r, k) {
          var y = 334 + 74 * k;
          return s('g', L.type(0, y, r[0], 34, { style: k < 3 ? ORANGE : BOLD }), L.type(300, y, r[1], 28, { class: 't-mono' }), L.line(0, y + 26, 1456, y + 26, { class: 'g-tick' }));
        })), note('Lundberg, Erion, Lee, 2018; Lundberg et al., Nature Machine Intelligence 2020'));
      return {};
    }
  });
})();
