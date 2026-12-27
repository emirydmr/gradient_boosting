/* Computing time: boosted trees on a CPU next to neural networks on a GPU (tables), and five models on one computer (time series). */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', NET = 'var(--neck)', TREES = 'var(--k)';
  Deck.sections('cost', [['Tables', 'cost-table'], ['Time series', 'cost-series']]);
  /** A processor with cols × rows cores. */
  function chip(x, y, cols, rows, colour) {
    var g = s('g'), W = 168, H = 116, pad = 14, gap = cols > 8 ? 3 : 8, w = (W - 2 * pad - gap * (cols - 1)) / cols, h = (H - 2 * pad - gap * (rows - 1)) / rows, k, c, r;
    for (k = 0; k < 6; k++) { c = x + 24 + k * 24; g.append(L.line(c, y - 10, c, y + H + 10, { style: 'stroke:var(--ham);stroke-width:5' })); }
    g.append(L.rect(x, y, W, H, { rx: 12, style: 'fill:var(--bg);stroke:var(--ham);stroke-width:4' }));
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) g.append(L.rect(x + pad + c * (w + gap), y + pad + r * (h + gap), w, h, { rx: cols > 8 ? 1 : 4, style: 'fill:' + colour }));
    return g;
  }
  /** One bar with its name and value. grow(t) sets its length from 0 to 1. */
  function bar(x0, y, h, name, value, width, colour) {
    var r = L.rect(x0, y, width, h, { rx: 8, style: 'fill:' + colour }), v = L.type(x0 + width + 16, y + h / 2 + 12, value, 36, { style: BOLD });
    return { el: s('g', L.type(x0 - 24, y + h / 2 + 11, name, 33, { 'text-anchor': 'end', style: BOLD }), r, v), grow: function (t) { r.setAttribute('width', width * t); v.setAttribute('x', x0 + width * t + 16); } };
  }

  // TabArena (Erickson et al. 2025), appendix table, "Train time per 1K [s]" of the tuned models: the default and 200 random settings, median of 51 data sets.
  // Hardware, section 3: boosted trees on 8 Xeon cores, TabM and ModernNCA on an Nvidia L40S.
  var GROUPS = [
    { chip: [4, 2], label: '8 CPU cores', colour: TREES, models: [['LightGBM', 416.98], ['XGBoost', 693.49], ['CatBoost', 1658.41]] },
    { chip: [16, 8], label: 'one GPU', colour: NET, models: [['TabM', 3285.87], ['ModernNCA', 4621.67]] }];
  L.scene({
    id: 'cost-table', ch: Deck.chapter.cost, title: 'Computing time on tables',
    stepCount: 2,
    build: function (body, ctx) {
      function minutes(sec) { return Math.round(sec / 60) + ' min'; }
      var svg = L.full(body, 1456, 656, 'Training time with 200 settings per 1,000 rows. On 8 CPU cores: ' + GROUPS[0].models.map(function (m) { return m[0] + ' ' + minutes(m[1]); }).join(', ') + '. On a GPU: ' + GROUPS[1].models.map(function (m) { return m[0] + ' ' + minutes(m[1]); }).join(', ')), X0 = 480, K = 800 / 4621.67;
      svg.append(L.type(0, -22, 'Training time for 1,000 rows', 46, { style: BOLD }), L.type(0, 20, '200 settings per model, median of 51 data sets', 28, { class: 't-ink2' }));
      var tops = [66, 372], bars = GROUPS.map(function (g, n) {
        var y = tops[n], tall = g.models.length * 88 - 24, c = y + tall / 2;
        var list = g.models.map(function (m, k) { return bar(X0, y + k * 88, 64, m[0], minutes(m[1]), m[1] * K, g.colour); });
        svg.append(s('g', n ? { show: '1' } : {}, n ? L.line(0, y - 32, 1456, y - 32, { class: 'g-axis' }) : null, chip(0, c - 78, g.chip[0], g.chip[1], g.colour), L.type(84, c + 82, g.label, 30, { 'text-anchor': 'middle', style: BOLD }), list.map(function (b) { return b.el; })));
        return list;
      });
      svg.append(L.type(0, 640, 'TabArena, Erickson et al. 2025', 20, { class: 't-muted' }));
      return { step: function (i) {
        function grow(t) { bars[i].forEach(function (b) { b.grow(t); }); }
        bars.forEach(function (l) { l.forEach(function (b) { b.grow(1); }); });
        if (ctx.animate && ctx.forward) { grow(0); ctx.run(i ? 1800 : 1100, grow); }
      } };
    }
  });

  // Kohyarnejadfard and Reavie 2026, table 7, four weeks ahead: one fit and one forecast for 1,000 series, all on one computer (8 vCPUs, one T4).
  // These are all models of the paper that are trained once on all series together. The curve is a sketch.
  var SECONDS = [['LightGBM', 5.8, TREES], ['DLinear', 7.5, NET], ['N-HiTS', 16.8, NET], ['Temporal Fusion Transformer', 45.2, NET], ['PatchTST', 54.4, NET]];
  L.scene({
    id: 'cost-series', ch: Deck.chapter.cost, title: 'Computing time on time series',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Weekly sales as 1,000 time series, forecast for the next four weeks. Computing time: ' + SECONDS.map(function (m) { return m[0] + ' ' + m[1] + ' seconds'; }).join(', '));
      var PAST = 56, ALL = 60, STEP = 1456 / ALL, NOW = PAST * STEP, X0 = 500, K = 800 / 54.4, rng = L.rng(11), sales = [], n;
      // Sketch: about a year of weekly sales with a peak before Christmas.
      for (n = 0; n <= ALL; n++) sales.push(46 + 14 * Math.sin(n / 5.2) + 88 * Math.exp(-Math.pow((n - 41) / 3.4, 2)) + (rng() - .5) * (n > PAST ? 8 : 24));
      function curve(from, to) { var d = ''; to = Math.round(to); for (var w = from; w <= to; w++) d += (d ? 'L' : 'M') + (w * STEP).toFixed(1) + ' ' + (210 - sales[w]).toFixed(1); return d; }
      var past = s('path', { style: 'fill:none;stroke:var(--q);stroke-width:4;stroke-linejoin:round' }), next = s('path', { style: 'fill:none;stroke:' + TREES + ';stroke-width:6;stroke-linejoin:round;stroke-dasharray:11 7' });
      svg.append(L.type(0, -22, 'Weekly sales, 1,000 time series', 46, { style: BOLD }), L.rect(NOW, 28, 1456 - NOW, 186, { rx: 10, style: 'fill:var(--k-soft)' }), L.type(1456, 10, 'next 4 weeks', 30, { 'text-anchor': 'end', style: BOLD }),
        past, next, L.line(0, 214, 1456, 214, { class: 'g-axis' }), L.type(0, 242, 'sketch of one of them', 22, { class: 't-muted' }));
      var bars = SECONDS.map(function (m, k) { var b = bar(X0, 326 + k * 57, 42, m[0], m[1].toFixed(1) + ' s', m[1] * K, m[2]); return b; });
      svg.append(s('g', L.type(0, 300, 'Training and forecast on the same computer', 32, { class: 't-ink2' }), bars.map(function (b) { return b.el; }), L.type(0, 640, 'Kohyarnejadfard and Reavie 2026, Table 7', 20, { class: 't-muted' })));
      function known(t) { past.setAttribute('d', curve(0, PAST * t)); }
      function forecast(t) { next.setAttribute('d', curve(PAST, PAST + (ALL - PAST) * t)); }
      function grow(t) { bars.forEach(function (b) { b.grow(t); }); }
      // One click: the series, its forecast, then the bars.
      return { step: function () {
        known(1); forecast(1); grow(1);
        if (!ctx.animate || !ctx.forward) return;
        known(0); forecast(0); grow(0);
        ctx.run(1000, known, Kit.ease.linear, function () { ctx.run(400, forecast, Kit.ease.linear, function () { ctx.run(1400, grow); }); });
      } };
    }
  });
})();
