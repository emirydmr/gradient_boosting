/* Tables and time series: two competitions and a sales data set. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', BLUE = BOLD + ';fill:var(--q)', NET = 'var(--neck)', TREES = 'var(--k)';
  Deck.sections('table', [['Two competitions', 'table-competitions'], ['A sales data set', 'table-dataset']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  // Makridakis et al. 2022, section 4.2; Browell et al. 2025, section 3 and figure 6 (forecasting track; the library of the second place is not named).
  var N = 'neural network', RACES = [
    ['M5', '2020', 'Walmart sales', [['LightGBM'], ['LightGBM', N], [N + 's']]],
    ['HEFTCom', '2024', 'wind and solar power', [['CatBoost'], ['boosted trees'], [N + 's']]]];
  L.scene({
    id: 'table-competitions', ch: Deck.chapter.table, title: 'Two competitions and their best three teams',
    stepCount: RACES.length,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The models of the first three places in the ' + RACES.map(function (r) { return r[0]; }).join(' and ') + ' competitions'), X = [330, 710, 1090], W = 356, ROW = 270, BOX = 206;
      svg.appendChild(L.type(0, -22, 'Time series', 40, { style: BOLD }));
      svg.appendChild(s('g', ['1st', '2nd', '3rd'].map(function (p, k) { return mid(X[k] + W / 2, -22, p, 40, BOLD); })));
      RACES.forEach(function (r, n) {
        var y = 16 + n * ROW;
        svg.appendChild(s('g', n ? { show: String(n) } : {}, L.line(0, y, 1456, y, { class: 'g-axis' }), L.type(0, y + 104, r[0], 54, { style: BOLD }), L.type(0, y + 148, r[2], 29, {}), L.type(0, y + 186, r[1], 27, { class: 't-ink2' }),
          r[3].map(function (models, k) {
            return s('g', models.map(function (m, i) {
              var net = m.indexOf(N) === 0, h = models.length > 1 ? BOX / 2 - 5 : BOX, top = y + (ROW - BOX) / 2 + i * (BOX / 2 + 5);
              return s('g', L.rect(X[k], top, W, h, { rx: 10, style: 'fill:' + (net ? NET : TREES) }), mid(X[k] + W / 2, top + h / 2 + 9, m, m.length > 22 ? 24 : 32, BOLD + ';fill:#fff'));
            }));
          })));
      });
      svg.appendChild(L.type(0, 640, 'Makridakis et al. 2022, Browell et al. 2025', 20, { class: 't-muted' }));
      return {};
    }
  });

  // Three days of the made-up store as a table, then what follows from one of them.
  L.scene({
    id: 'table-dataset', was: 'opening-dataset', ch: Deck.chapter.table, title: 'A sales data set',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Three rows of a sales data set and the features that follow from the date and from the other columns');
      var all = L.days(), at = all.findIndex(function (d) { return d.date === '2025-12-12'; }), d = all[at], X = [0, 380, 700, 960, 1456];
      function row(y, cells, style, cls) { return s('g', cells.map(function (c, k) { return L.type(X[k], y, c, 32, { 'text-anchor': k === 4 ? 'end' : 'start', style: style || '', class: cls || '' }); })); }
      function yes(v) { return v ? 'yes' : 'no'; }
      svg.append(L.type(0, -28, 'Sales data set', 46, { style: BOLD }), L.type(1456, -28, 'time series, one row per day', 32, { 'text-anchor': 'end', class: 't-ink2' }), row(48, ['date', 'temperature', 'discount', 'public holiday', 'sales, thousand $'], '', 't-ink2'), L.line(0, 68, 1456, 68, { class: 'g-axis' }),
        L.rect(-16, 134, 1488, 58, { rx: 8, show: '1', style: 'fill:var(--q-soft)' }),
        all.slice(at - 1, at + 2).map(function (e, k) { return row(116 + 58 * k, [e.date, String(e.temperature).replace('-', '−') + ' °C', e.discount + ' %', yes(e.holiday), e.sales.toFixed(1)], k === 1 ? BOLD : ''); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      function features(y, head, list, show) {
        return s('g', { show: show }, L.type(0, y, head, 28, { style: BLUE }), list.map(function (f, k) {
          var x = k * 210, w = f[2] || 196;
          return s('g', L.rect(x, y + 22, w, 92, { rx: 10, style: 'fill:none;stroke:var(--q);stroke-width:2.5' }), mid(x + w / 2, y + 58, f[0], 22, '', 't-ink2'), mid(x + w / 2, y + 97, f[1], 32, BOLD));
        }));
      }
      var month = all.slice(at - 28, at).reduce(function (a, e) { return a + e.sales; }, 0) / 28;
      svg.append(features(322, 'from the date', [['year', d.year], ['month', d.month], ['week', d.week], ['day', d.day], ['weekday', L.weekday(d.weekday)], ['weekend', yes(d.weekend)], ['days to Christmas', d.toChristmas]].map(function (f) { return [f[0], String(f[1])]; }), '1'));
      var more = features(502, 'from the other columns', [['promotion', yes(d.promotion)], ['sales 1 week ago', d.lastWeek.toFixed(1)], ['sales 4-week average', month.toFixed(1), 224]], '2');
      svg.append(more, L.type(1456, 616, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });
})();
