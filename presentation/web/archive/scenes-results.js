/* Results from research papers only: tuned models on many data sets (McElfresh et al. 2023), the M5 competition, and tuning (Grinsztajn et al. 2022, Optuna). */
(function () {
  'use strict';
  var h = Kit.h, s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700';
  Deck.sections('results', [['98 data sets', 'results-models'], ['M5: Walmart sales', 'results-m5'], ['Hyperparameter tuning', 'results-tuning']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  // McElfresh et al. 2023, Table 1, column "Rank, mean": 19 algorithms, 98 classification data sets, accuracy, up to 30 settings each.
  // The models of this talk plus the best neural network trained from scratch (ResNet) and the pretrained one (TabPFN).
  var RANKS = [['CatBoost', 5.50, '--k'], ['TabPFN, pretrained network', 5.89, '--neck'], ['XGBoost', 6.87, '--k'], ['ResNet, neural network', 7.65, '--neck'], ['Random forest', 8.26, '--q'], ['LightGBM', 8.46, '--k'], ['Decision tree', 11.81, '--q'], ['Linear model', 12.18, '--bb']];
  L.scene({
    id: 'results-models', ch: Deck.chapter.results, title: 'Models compared on 98 data sets',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Average rank of eight of the 19 tuned models on 98 data sets'), X0 = 560, W = 780;
      function X(r) { return X0 + W * (r - 1) / 12; }
      svg.append(L.type(0, -28, '98 data sets, 19 models', 46, { style: BOLD }), L.type(0, 14, 'average rank after tuning, 1 = always the best model', 28, { class: 't-ink2' }));
      [1, 4, 7, 10, 13].forEach(function (r) { svg.append(L.line(X(r), 50, X(r), 560, { class: 'g-tick' }), mid(X(r), 592, String(r), 22, '', 't-muted t-mono')); });
      var dots = RANKS.map(function (m, k) {
        var y = 86 + k * 63, dot = s('circle.tween', { cx: X(m[1]), cy: y, r: 15, style: 'fill:var(' + m[2] + ')' });
        svg.append(L.type(0, y + 11, m[0], 34, { style: BOLD + ';fill:var(' + m[2] + ')' }), L.line(X(1), y, X(m[1]), y, { style: 'stroke:var(' + m[2] + ');stroke-width:4;opacity:.35' }), dot, L.type(X(m[1]) + 28, y + 11, m[1].toFixed(1), 32, { style: BOLD }));
        return dot;
      });
      svg.appendChild(L.type(1456, 640, 'McElfresh et al., NeurIPS 2023, Table 1 (8 of 19 models)', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return { step: function () {
        dots.forEach(function (e) { e.style.opacity = 1; });
        if (ctx.animate && ctx.forward) dots.forEach(function (e, k) { e.style.opacity = 0; ctx.later(250 + 180 * (RANKS.length - k), function () { e.style.opacity = 1; }); });
      } };
    }
  });

  // Makridakis et al., M5 accuracy competition, section 4.2.
  L.scene({
    id: 'results-m5', ch: Deck.chapter.results, title: 'M5: forecasting Walmart sales',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The five best teams of the M5 competition and their models'), X = [0, 130, 760];
      svg.append(L.type(0, -28, 'M5 competition, 2020', 46, { style: BOLD }), L.type(0, 14, 'Walmart sales, 28 days ahead', 28, { class: 't-ink2' }),
        [['42,840', 'time series'], ['5,507', 'teams']].map(function (f, k) { return s('g', L.type(1130 + k * 326, -20, f[0], 54, { 'text-anchor': 'end', style: BOLD }), L.type(1130 + k * 326, 16, f[1], 26, { 'text-anchor': 'end', class: 't-ink2' })); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      svg.appendChild(s('g', { show: '1' }, L.line(0, 62, 1456, 62, { class: 'g-axis' }),
        [['1', 'LightGBM', '220 models', '--k'], ['2', 'LightGBM', '50 models, trend from a neural network', '--k'], ['3', 'Neural networks (LSTM)', '43 models', '--neck'], ['4', 'LightGBM', '40 models', '--k'], ['5', 'LightGBM', '7 models', '--k']].map(function (r, k) {
          var y = 126 + k * 96;
          return s('g', L.type(X[0] + 20, y, r[0] + '.', 38, { style: BOLD }), L.type(X[1], y, r[1], 38, { style: BOLD + ';fill:var(' + r[3] + ')' }), L.type(X[2], y, r[2], 32, {}), L.line(0, y + 36, 1456, y + 36, { class: 'g-tick' }));
        })));
      svg.appendChild(L.type(1456, 640, 'Makridakis et al., International Journal of Forecasting 2022', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });

  // The original figure of the paper, unchanged: default settings against up to 400 tried settings per model.
  L.scene({
    id: 'results-tuning', ch: Deck.chapter.results, title: 'Hyperparameter tuning',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Figure 1 of Grinsztajn et al. 2022: test score of the best model against the number of tried settings');
      svg.append(L.rect(0, -72, 790, 690, { rx: 12, style: 'fill:#fff' }), s('image', { href: 'img/grinsztajn-2022-figure1-regression.jpg', x: 12, y: -62, width: 766, height: 657, preserveAspectRatio: 'xMidYMid meet' }),
        L.type(0, 646, 'Grinsztajn et al., NeurIPS 2022, Figure 1: 19 regression data sets; dotted: default settings', 20, { class: 't-muted' }));
      function block(y, head, lines, show) { return s('g', show ? { show: show } : {}, L.type(850, y, head, 34, { style: BOLD }), lines.map(function (l, i) { return L.type(850, y + 44 + 38 * i, l, 28, { class: 't-ink2' }); })); }
      svg.append(L.type(850, -28, 'Hyperparameter tuning', 46, { style: BOLD }), block(60, 'Settings of gradient boosting', ['learning rate, number of trees,', 'depth or leaves, penalties']),
        block(250, 'Optuna', ['tries settings and measures them', 'on validation data', 'searches more where it went well', 'stops bad trials early'], '1'),
        L.type(850, 500, 'Akiba et al., KDD 2019', 20, { show: '1', class: 't-muted' }));
      return {};
    }
  });
})();
