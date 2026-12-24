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
  /** Least squares for sales = sum of coefficients times columns(row); returns the prediction, with .coef. */
  function leastSquares(rows, columns) {
    var X = rows.map(columns), n = X[0].length, M = [];
    for (var i = 0; i < n; i++) { M.push([]); for (var j = 0; j <= n; j++) M[i].push(X.reduce(function (s, x, k) { return s + x[i] * (j < n ? x[j] : rows[k].sales); }, 0)); }
    for (var c = 0; c < n; c++) for (var q = 0; q < n; q++) if (q !== c) { var f = M[q][c] / M[c][c]; for (var m = c; m <= n; m++) M[q][m] -= f * M[c][m]; }
    var coef = M.map(function (row, k) { return row[n] / row[k]; });
    function predict(row) { return columns(row).reduce(function (s, x, k) { return s + coef[k] * x; }, 0); }
    predict.coef = coef; return predict;
  }
  function sales(rows) { return rows.map(function (d) { return d.sales; }); }

  root.Store = {
    truth: truth, bonus: bonus, weeks: weeks, promoWeeks: promoWeeks, ask: ask,
    ols: function (rows) { return leastSquares(rows, function (d) { return [1, d.week]; }); },
    multiple: function (rows) { return leastSquares(rows, function (d) { return [1, d.week, d.promo]; }); },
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
