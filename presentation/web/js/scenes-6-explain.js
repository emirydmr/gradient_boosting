/* Explainability: one coefficient of a regression against SHAP values of a gradient boosting model, both on the daily sales of the
   made-up store, then explainability as a duty. Regression: computed here (js/store.js). SHAP: XGBoost's own function (tools/shap_values.py, js/shap-data.js). */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', SLATE = BOLD + ';fill:var(--bb)', ORANGE = BOLD + ';fill:var(--k)', LEFT = 1064;
  var KEEP = ['toChristmas', 'weekday', 'discount', 'day', 'temperature', 'holiday'];   // one feature of each group, as on the slide line-features
  Deck.sections('explain', [['Coefficients and SHAP values', 'explain-coefficient'], ['One coefficient or one value per day', 'explain-contrast'], ['Explainability is required', 'explain-required']]);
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
        L.type(0, 640, 'residual standard error ' + Math.round(1000 * f.sigma).toLocaleString('en-US') + ' $', 18, { class: 't-muted' }));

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
      svg.append(L.type(96, -44, 'effect on the sales of a day, thousand $', 24, { class: 't-ink2' }), L.type(546, 598, 'days to Christmas', 24, { 'text-anchor': 'middle', class: 't-ink2' }));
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
})();
