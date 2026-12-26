/* Tables: a sales data set, three competitions, training time and the work for one prediction. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', BLUE = BOLD + ';fill:var(--q)', NET = 'var(--neck)', TREES = 'var(--k)';
  Deck.sections('table', [['A sales data set', 'table-dataset'], ['Three competitions', 'table-competitions'], ['Training time', 'table-training'], ['One prediction', 'table-prediction']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  // Three days of the made-up store as a table, then what follows from one of them.
  L.scene({
    id: 'table-dataset', was: 'opening-dataset', ch: Deck.chapter.table, title: 'A sales data set',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Three rows of a sales data set and the features that follow from the date and from the other columns');
      var all = L.days(), at = all.findIndex(function (d) { return d.date === '2025-12-12'; }), d = all[at], X = [0, 380, 700, 960, 1456];
      function row(y, cells, style, cls) { return s('g', cells.map(function (c, k) { return L.type(X[k], y, c, 32, { 'text-anchor': k === 4 ? 'end' : 'start', style: style || '', class: cls || '' }); })); }
      function yes(v) { return v ? 'yes' : 'no'; }
      svg.append(L.type(0, -28, 'Sales data set', 46, { style: BOLD }), row(48, ['date', 'temperature', 'discount', 'public holiday', 'sales, thousand $'], '', 't-ink2'), L.line(0, 68, 1456, 68, { class: 'g-axis' }),
        L.rect(-16, 134, 1488, 58, { rx: 8, show: '1', style: 'fill:var(--q-soft)' }),
        all.slice(at - 1, at + 2).map(function (e, k) { return row(116 + 58 * k, [e.date, String(e.temperature).replace('-', '−') + ' °C', e.discount + ' %', yes(e.holiday), e.sales.toFixed(1)], k === 1 ? BOLD : ''); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      function features(y, head, list, show) {
        return s('g', { show: show }, L.type(0, y, head, 28, { style: BLUE }), list.map(function (f, k) {
          var x = k * 210, w = 196;
          return s('g', L.rect(x, y + 22, w, 92, { rx: 10, style: 'fill:none;stroke:var(--q);stroke-width:2.5' }), mid(x + w / 2, y + 58, f[0], 22, '', 't-ink2'), mid(x + w / 2, y + 97, f[1], 32, BOLD));
        }));
      }
      var month = all.slice(at - 28, at).reduce(function (a, e) { return a + e.sales; }, 0) / 28;
      svg.append(features(322, 'from the date', [['year', d.year], ['month', d.month], ['week', d.week], ['day', d.day], ['weekday', L.weekday(d.weekday)], ['weekend', yes(d.weekend)], ['days to Christmas', d.toChristmas]].map(function (f) { return [f[0], String(f[1])]; }), '1'));
      var more = features(502, 'from the other columns', [['promotion', yes(d.promotion)], ['one week ago', d.lastWeek.toFixed(1)], ['4-week average', month.toFixed(1)]], '2');
      svg.append(more, L.type(1456, 616, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });

  // Makridakis et al. 2022, section 4.2; Miller et al. 2020, table 2; Adam-Bourdarios et al. 2015, table 2 (second place: regularized greedy forest).
  var N = 'neural network', RACES = [
    ['M5', '2020', 'Walmart sales', [['LightGBM'], ['LightGBM', N], [N + 's']]],
    ['ASHRAE', '2019', 'energy of buildings', [['LightGBM, CatBoost', N], ['XGBoost, LightGBM, CatBoost', N], ['LightGBM, CatBoost', N]]],
    ['Higgs', '2014', 'particle physics', [[N + 's'], ['boosted trees (RGF)'], [N + 's']]]];
  L.scene({
    id: 'table-competitions', ch: Deck.chapter.table, title: 'Three competitions and their best three teams',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The models of the first three places in the M5, ASHRAE and Higgs competitions'), X = [330, 710, 1090], W = 356;
      svg.appendChild(s('g', ['1st', '2nd', '3rd'].map(function (p, k) { return mid(X[k] + W / 2, -22, p, 40, BOLD); })));
      RACES.forEach(function (r, n) {
        var y = 16 + n * 196;
        svg.appendChild(s('g', n ? { show: String(n) } : {}, L.line(0, y, 1456, y, { class: 'g-axis' }), L.type(0, y + 74, r[0], 48, { style: BOLD }), L.type(0, y + 114, r[2], 27, {}), L.type(0, y + 148, r[1], 25, { class: 't-ink2' }),
          r[3].map(function (models, k) {
            return s('g', models.map(function (m, i) {
              var net = m.indexOf(N) === 0, h = models.length > 1 ? 70 : 148, top = y + 24 + i * 78;
              return s('g', L.rect(X[k], top, W, h, { rx: 10, style: 'fill:' + (net ? NET : TREES) }), mid(X[k] + W / 2, top + h / 2 + 9, m, m.length > 22 ? 23 : 29, BOLD + ';fill:#fff'));
            }));
          })));
      });
      svg.appendChild(L.type(0, 640, 'Makridakis et al. 2022, Miller et al. 2020, Adam-Bourdarios et al. 2015', 20, { class: 't-muted' }));
      return {};
    }
  });

  // McElfresh et al. 2023, table 1, "Time /1000 inst.", median. All models on the same machines.
  var TIMES = [['LightGBM', .34, TREES], ['XGBoost', .37, TREES], ['CatBoost', 2.08, TREES], ['ResNet', 9.34, NET], ['SAINT', 146.16, NET]];
  L.scene({
    id: 'table-training', ch: Deck.chapter.table, title: 'Training time',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Median training time per 1,000 rows: LightGBM 0.34, XGBoost 0.37, CatBoost 2.08, ResNet 9.34 and SAINT 146 seconds'), X0 = 230, K = 270;
      function X(v) { return X0 + K * (Math.log10(v) + 1); }
      svg.append(L.type(0, -22, 'Training time for 1,000 rows', 46, { style: BOLD }), L.type(0, 20, 'seconds, median of 98 data sets', 28, { class: 't-ink2' }));
      [.1, 1, 10, 100].forEach(function (v) { svg.append(L.line(X(v), 54, X(v), 516, { class: 'g-tick' }), mid(X(v), 548, String(v), 22, '', 't-muted t-mono')); });
      var bars = TIMES.map(function (m, k) {
        var y = 72 + k * 90, bar = L.rect(X0, y, X(m[1]) - X0, 62, { rx: 8, style: 'fill:' + m[2] }), value = L.type(X(m[1]) + 18, y + 45, m[1] < 10 ? m[1].toFixed(m[1] < 1 ? 2 : 1) : String(Math.round(m[1])), 40, { style: BOLD });
        svg.append(L.type(0, y + 43, m[0], 36, { style: BOLD + ';fill:' + m[2] }), bar, value); return [bar, value, X(m[1]) - X0];
      });
      svg.append(s('g', { show: '1' }, L.rect(1090, 72, 366, 152, { rx: 14, style: 'fill:var(--k-soft)' }), mid(1273, 134, 'no GPU needed', 42, BOLD), mid(1273, 184, 'trained on 8 CPU cores', 28)),
        L.type(0, 640, 'McElfresh et al., NeurIPS 2023, Table 1. CPU: TabArena, Erickson et al. 2025', 20, { class: 't-muted' }));
      return { step: function (i) {
        function grow(t) { bars.forEach(function (b) { b[0].setAttribute('width', b[2] * t); b[1].setAttribute('x', X0 + b[2] * t + 18); }); }
        grow(1); if (i === 0 && ctx.animate && ctx.forward) ctx.run(1300, grow);
      } };
    }
  });

  // Counted: 100 trees with depth 6. ResNet-50, 3.8 billion multiply-adds for one picture: He et al. 2015, section 4.1.
  L.scene({
    id: 'table-prediction', ch: Deck.chapter.table, title: 'The work for one prediction',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'One prediction with 100 trees needs at most 600 comparisons, one photo in ResNet-50 needs 3.8 billion multiplications and additions'), A = 344, B = 1112;
      var grove = L.grove(A - 198, 76, 10, 100, 44, TREES), net = L.nnet({ x: B - 200, y: 262, body: [7, 9, 9, 9, 9, 7, 5], gap: 67, dy: 42, r: 10, bodyColour: NET });
      svg.append(mid(A, -22, 'one row of a table', 40, BOLD), grove, mid(A, 566, '600 comparisons', 52, BOLD + ';fill:' + TREES), mid(A, 608, 'at most: 100 trees, 6 questions each', 26, '', 't-ink2'),
        s('g', { show: '1' }, L.line(728, -50, 728, 610, { class: 'g-tick' }), mid(B, -22, 'one photo', 40, BOLD), net.g, mid(B, 566, '3.8 billion operations', 52, BOLD + ';fill:' + NET), mid(B, 608, 'ResNet-50, He et al. 2015', 26, '', 't-ink2')));
      return { step: function (i) {
        grove.light(100);
        if (i === 0 && ctx.animate && ctx.forward) { grove.light(0); ctx.run(1500, function (t) { grove.light(Math.round(100 * t)); }, Kit.ease.linear); }
        if (i === 1 && ctx.animate && ctx.forward) L.flow(ctx, net, NET, 1800);
      } };
    }
  });
})();
