/* The regression example: weekly sales of a made-up store over two years, and the models that learn from it. Made-up data, real
   models: every line, tree and number on the slides is computed here, nothing is drawn by hand. No DOM, so the tools can load it too.
   (The classification example uses real mails: tools/spam_models.mjs.) */
(function (root) {
  'use strict';
  function rng(seed) {   // mulberry32
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }

  // ---- Trees ------------------------------------------------------------------------------------------------------------
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  /** Regression tree on squared error. rows: weeks, y: target per row, idx: which rows (repeats allowed).
      Node: {value, count} or {value, count, feature, cut, yes, no}; "yes" is the side above the cut. */
  function grow(rows, y, idx, depth, minLeaf, tries, r, columns) {
    var n = idx.length, sum = 0, i;
    for (i = 0; i < n; i++) sum += y[idx[i]];
    var node = { value: sum / n, count: n }, best = null;
    if (!depth || n < 2 * minLeaf) return node;
    var features = columns.slice();
    while (features.length > tries) features.splice(Math.floor(r() * features.length), 1);
    features.forEach(function (f) {
      var count = {}, total = {}, values = [];
      for (var k = 0; k < n; k++) {
        var v = rows[idx[k]][f];
        if (!(v in count)) { count[v] = 0; total[v] = 0; values.push(v); }
        count[v]++; total[v] += y[idx[k]];
      }
      values.sort(function (a, b) { return a - b; });
      for (var c = 0, nl = 0, sl = 0; c < values.length - 1; c++) {
        nl += count[values[c]]; sl += total[values[c]];
        if (nl < minLeaf || n - nl < minLeaf) continue;
        var gain = sl * sl / nl + (sum - sl) * (sum - sl) / (n - nl) - sum * sum / n;
        if (gain > 1e-9 && (!best || gain > best.gain)) best = { gain: gain, feature: f, cut: (values[c] + values[c + 1]) / 2 };
      }
    });
    if (!best) return node;
    node.feature = best.feature; node.cut = best.cut;
    node.no = grow(rows, y, idx.filter(function (k) { return rows[k][best.feature] <= best.cut; }), depth - 1, minLeaf, tries, r, columns);
    node.yes = grow(rows, y, idx.filter(function (k) { return rows[k][best.feature] > best.cut; }), depth - 1, minLeaf, tries, r, columns);
    return node;
  }
  function ask(tree, row) {
    while (tree.feature) tree = row[tree.feature] > tree.cut ? tree.yes : tree.no;
    return tree.value;
  }
  function all(rows) { return rows.map(function (_, i) { return i; }); }

  // ---- The weeks ------------------------------------------------------------------------------------------------------------
  /** True weekly sales in thousand dollars: a weak January, a summer dip, a high peak before Christmas. */
  function truth(week) {
    var P = [[0, 40], [4, 42], [14, 52], [22, 56], [30, 46], [34, 46], [42, 56], [46, 60], [49, 96], [51, 100], [52, 62], [53, 44]], sum = 0;
    for (var k = -4; k <= 4; k++) {   // straight pieces, rounded off over a week
      var t = Math.max(0, Math.min(53, week + k / 5));
      for (var i = 1; i < P.length - 1 && t > P[i][0]; i++);
      sum += P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    }
    return sum / 9;
  }
  /** What a promotion really adds: a little in most weeks, a lot before Christmas. */
  function bonus(week) { return week > 46 && week < 52 ? 30 : 6; }
  function weeks(years, seed) {
    var r = rng(seed), out = [];
    for (var y = 0; y < years; y++) for (var w = 1; w <= 52; w++) out.push({ week: w, promo: 0, sales: truth(w) + 5 * normal(r) });
    return out;
  }
  /** The same store in weeks with a promotion: every third week of two more years. */
  function promoWeeks(seed) {
    var r = rng(seed), out = [];
    for (var y = 0; y < 2; y++) for (var w = 2 - y; w <= 52; w += 3) out.push({ week: w, promo: 1, sales: truth(w) + bonus(w) + 5 * normal(r) });
    return out;
  }
  /** The same store day by day, with the columns a sales data set has (date, temperature, discount, holiday) and what follows from them. */
  function days(first, last, seed) {
    var r = rng(seed), out = [], DAY = 864e5, HOLIDAYS = ['01-01', '05-01', '12-25', '12-26'], WEEKDAY = [.85, .85, .9, .95, 1.15, 1.35, .95], offer = 0, left = 0;
    for (var t = Date.UTC(first, 0, 1); t <= Date.UTC(last, 11, 31); t += DAY) {
      var d = new Date(t), y = d.getUTCFullYear(), weekday = d.getUTCDay() || 7, thursday = new Date(t + (4 - weekday) * DAY), day = Math.round((t - Date.UTC(y, 0, 1)) / DAY);
      var xmas = Date.UTC(y, 11, 25); if (t > xmas) xmas = Date.UTC(y + 1, 11, 25);
      if (!left && weekday === 1) { offer = r() < .3 ? [10, 20, 30][Math.floor(r() * 3)] : 0; left = 7; }   // promotions run from Monday to Sunday
      if (left) left--;
      var row = { date: d.toISOString().slice(0, 10), year: y, month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: weekday, weekend: weekday > 5 ? 1 : 0,
        week: Math.floor((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / DAY / 7) + 1, toChristmas: Math.round((xmas - t) / DAY),
        temperature: Math.round(11 - 10 * Math.cos(2 * Math.PI * (day - 20) / 365) + 3 * normal(r)), discount: offer, promotion: offer ? 1 : 0, holiday: HOLIDAYS.indexOf(d.toISOString().slice(5, 10)) < 0 ? 0 : 1 };
      var w = Math.min(52.5, day / 7 + .5);
      row.sales = (truth(w) / 7 * WEEKDAY[weekday - 1] + bonus(w) / 7 * offer / 20) * (row.holiday ? .3 : 1) + .6 * normal(r);
      out.push(row);
    }
    out.forEach(function (d, i) { d.lastWeek = out[Math.max(0, i - 7)].sales; });
    return out;
  }
  /** Correlation of two columns. */
  function correlation(rows, a, b) {
    var x = rows.map(function (d) { return d[a]; }), y = rows.map(function (d) { return d[b]; }), mx = mean(x), my = mean(y), sxy = 0, sx = 0, sy = 0;
    x.forEach(function (v, i) { sxy += (v - mx) * (y[i] - my); sx += (v - mx) * (v - mx); sy += (y[i] - my) * (y[i] - my); });
    return sxy / Math.sqrt(sx * sy);
  }
  /** Least squares for sales = sum of coefficients times columns(row); returns the prediction, with .coef, their standard errors .se
      and the residual standard error .sigma. */
  function leastSquares(rows, columns) {
    var X = rows.map(columns), n = X[0].length, M = [];   // M: X'X | X'y | identity, which becomes the inverse of X'X
    for (var i = 0; i < n; i++) {
      M.push([]); for (var j = 0; j <= n; j++) M[i].push(X.reduce(function (s, x, k) { return s + x[i] * (j < n ? x[j] : rows[k].sales); }, 0));
      for (var u = 0; u < n; u++) M[i].push(u === i ? 1 : 0);
    }
    for (var c = 0; c < n; c++) for (var q = 0; q < n; q++) if (q !== c) { var f = M[q][c] / M[c][c]; for (var m = c; m <= 2 * n; m++) M[q][m] -= f * M[c][m]; }
    var coef = M.map(function (row, k) { return row[n] / row[k]; });
    function predict(row) { return columns(row).reduce(function (s, x, k) { return s + coef[k] * x; }, 0); }
    predict.coef = coef;
    predict.sigma = Math.sqrt(rows.reduce(function (s, d) { var e = d.sales - predict(d); return s + e * e; }, 0) / (rows.length - n));
    predict.df = rows.length - n;
    predict.se = M.map(function (row, k) { return predict.sigma * Math.sqrt(row[n + 1 + k] / row[k]); });
    return predict;
  }
  /** For every coefficient the t-test against zero: {p, half, low, high}, with the 95 % interval coefficient ± half. */
  function significance(f) {
    function area(to) {   // of the t density from 0, without its constant (Simpson)
      var N = 2 * Math.ceil(to * 100), h = to / N, sum = 0;
      for (var i = 0; i <= N; i++) sum += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * Math.pow(1 + i * h * i * h / f.df, -(f.df + 1) / 2);
      return sum * h / 3;
    }
    var all = area(80), lo = 0, hi = 20;
    while (hi - lo > 1e-6) { var q = (lo + hi) / 2; if (area(q) / all < .95) lo = q; else hi = q; }
    return f.coef.map(function (c, k) { var half = lo * f.se[k]; return { p: Math.max(0, 1 - area(Math.min(80, Math.abs(c / f.se[k])) || 1e-9) / all), half: half, low: c - half, high: c + half }; });
  }
  /** Histogram-based split search on one column: the errors added up in bins of `width`, and for every cut between two bins the gain,
      which is how much the sum of squared errors falls. Bin and cut `to`: the largest value on the left side. */
  function histogram(rows, errors, key, width) {
    var bins = [], first = Infinity, G = 0, loss = 0, at = rows.map(function (d) { var b = Math.ceil(d[key] / width); first = Math.min(first, b); return b; });
    at.forEach(function (b, i) {
      while (bins.length <= b - first) bins.push({ n: 0, sum: 0 });
      bins[b - first].n++; bins[b - first].sum += errors[i]; G += errors[i]; loss += errors[i] * errors[i];
    });
    var left = 0, n = 0, best = null, cuts = [];
    bins.forEach(function (b, k) {
      b.to = (first + k) * width; left += b.sum; n += b.n;
      if (k === bins.length - 1) return;
      var other = rows.length - n, cut = { to: b.to, n: n, sum: left, rest: other, other: G - left, gain: left * left / n + (G - left) * (G - left) / other - G * G / rows.length };
      cuts.push(cut); if (!best || cut.gain > best.gain) best = cut;
    });
    return { bins: bins, cuts: cuts, best: best, loss: loss };
  }
  function sales(rows) { return rows.map(function (d) { return d.sales; }); }

  root.Store = {
    truth: truth, bonus: bonus, weeks: weeks, promoWeeks: promoWeeks, days: days, correlation: correlation, significance: significance, histogram: histogram, ask: ask,
    ols: function (rows) { return leastSquares(rows, function (d) { return [1, d.week]; }); },
    multiple: function (rows) { return leastSquares(rows, function (d) { return [1, d.week, d.promo]; }); },
    /** Linear regression on any columns of the data set; coef[0] is the intercept. */
    regression: function (rows, keys) { return leastSquares(rows, function (d) { return [1].concat(keys.map(function (k) { return d[k]; })); }); },
    quadratic: function (rows) { return leastSquares(rows, function (d) { return [1, d.week, d.week * d.week]; }); },
    tree: function (rows, depth, minLeaf, columns) { columns = columns || ['week']; return grow(rows, sales(rows), all(rows), depth, minLeaf || 1, columns.length, null, columns); },
    /** `count` trees, each on its own random sample of the weeks. */
    forest: function (rows, count, depth, minLeaf, seed) {
      var r = rng(seed), y = sales(rows), trees = [];
      for (var m = 0; m < count; m++) trees.push(grow(rows, y, rows.map(function () { return Math.floor(r() * rows.length); }), depth, minLeaf || 1, 1, null, ['week']));
      return trees;
    },
    leaves: function leaves(tree) { return tree.feature ? leaves(tree.yes) + leaves(tree.no) : 1; },
    /** Gradient boosting: start with the average, train every tree (one split, or `depth` levels) on the errors that are left, add
        `rate` of it. at(week, n): prediction after n trees. */
    boost: function (rows, rate, count, depth) {
      var y = sales(rows), start = mean(y), f = y.map(function () { return start; }), trees = [];
      for (var m = 0; m < count; m++) {
        var tree = grow(rows, y.map(function (v, i) { return v - f[i]; }), all(rows), depth || 1, 2, 1, null, ['week']);
        trees.push(tree);
        for (var i = 0; i < f.length; i++) f[i] += rate * ask(tree, rows[i]);
      }
      return { start: start, rate: rate, trees: trees, at: function (week, n) { var v = start; for (var k = 0; k < n; k++) v += rate * ask(trees[k], { week: week }); return v; } };
    },
    /** Average error on `rows` after 0, 1, 2, ... trees. */
    errors: function (model, rows) {
      var f = rows.map(function () { return model.start; });
      function error() { return mean(rows.map(function (d, i) { return Math.abs(d.sales - f[i]); })); }
      return [error()].concat(model.trees.map(function (tree) { rows.forEach(function (d, i) { f[i] += model.rate * ask(tree, d); }); return error(); }));
    }
  };
})(typeof window === 'undefined' ? globalThis : window);
