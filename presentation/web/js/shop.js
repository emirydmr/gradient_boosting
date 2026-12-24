/* The running example: one made-up ice cream shop, and the models that learn from it. Made-up data, real models: every line,
   tree, area and number on the slides is computed here, nothing is drawn by hand. No DOM, so the tools can load it too.

   Two questions. The days (regression): how many ice creams at this temperature? The guests (classification): ice cream or
   coffee, at this temperature and time of day? */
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
  /** Regression tree on squared error. rows: days, y: target per row, idx: which rows (repeats allowed).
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
  function ask(tree, day) {
    while (tree.feature) tree = day[tree.feature] > tree.cut ? tree.yes : tree.no;
    return tree.value;
  }
  function all(rows) { return rows.map(function (_, i) { return i; }); }

  // ---- The days: temperature against ice creams -------------------------------------------------------------------------
  /** Expected ice creams on a day: few when it is cool, many when it is warm, fewer again when it is too hot to go out. */
  function icecream(temp) {
    var P = [[5, 14], [16, 40], [21, 78], [27, 178], [30, 186], [36, 70]], sum = 0;
    for (var k = -8; k <= 8; k++) {   // straight pieces, rounded off over 2 degrees to each side
      var t = temp + k / 4;
      for (var i = 1; i < P.length - 1 && t > P[i][0]; i++);
      sum += P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
    }
    return sum / 17;
  }
  function icedays(count, seed) {
    var r = rng(seed), days = [];
    for (var n = 0; n < count; n++) {
      var temp = Math.round(10 * (7 + 28 * (n + r()) / count)) / 10;   // spread over the whole range
      days.push({ temp: temp, sales: Math.max(2, Math.round(icecream(temp) + 15 * normal(r))) });
    }
    return days;
  }

  // ---- The guests: ice cream (1) or coffee (0) --------------------------------------------------------------------------
  var WARM = 21, NOON = 12.5;
  /** Ice cream when it is warm and after lunch, coffee otherwise; about one guest in fifteen wants the other thing. */
  function icelover(temp, hour) { return temp > WARM && hour > NOON ? 1 : 0; }
  /** cols x rows guests, spread evenly over temperature and opening hours (8 to 20). */
  function guests(cols, rows, seed) {
    var r = rng(seed), all = [];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var temp = Math.round(10 * (7 + 28 * (i + .15 + .7 * r()) / cols)) / 10, hour = 8 + 12 * (j + .15 + .7 * r()) / rows, usual = r() > .07;
      all.push({ temp: temp, hour: hour, ice: usual ? icelover(temp, hour) : 1 - icelover(temp, hour) });
    }
    return all;
  }

  var Shop = {
    ask: ask,
    // The days
    icecream: icecream, icedays: icedays,
    /** The straight line with the smallest squared error: {a, b} for a + b * temp. */
    iceline: function (days) {
      var mx = mean(days.map(function (d) { return d.temp; })), my = mean(days.map(function (d) { return d.sales; })), xy = 0, xx = 0;
      days.forEach(function (d) { xy += (d.temp - mx) * (d.sales - my); xx += (d.temp - mx) * (d.temp - mx); });
      return { a: my - xy / xx * mx, b: xy / xx };
    },
    icetree: function (days, depth, minLeaf) { return grow(days, days.map(function (d) { return d.sales; }), all(days), depth, minLeaf || 1, 1, null, ['temp']); },
    /** `count` trees, each on its own random sample of the days. */
    iceforest: function (days, count, depth, minLeaf, seed) {
      var r = rng(seed), y = days.map(function (d) { return d.sales; }), trees = [];
      for (var m = 0; m < count; m++) trees.push(grow(days, y, days.map(function () { return Math.floor(r() * days.length); }), depth, minLeaf || 1, 1, null, ['temp']));
      return trees;
    },
    /** Gradient boosting for a number: start with the average, every tree asks one question about the gaps that are left, and
        `rate` of its answer is added. at(temp, n): prediction after n trees. */
    iceboost: function (days, rate, count) {
      var start = mean(days.map(function (d) { return d.sales; })), f = days.map(function () { return start; }), trees = [];
      for (var m = 0; m < count; m++) {
        var tree = grow(days, days.map(function (d, i) { return d.sales - f[i]; }), all(days), 1, 1, 1, null, ['temp']);
        trees.push(tree);
        for (var i = 0; i < f.length; i++) f[i] += rate * ask(tree, days[i]);
      }
      return { start: start, rate: rate, trees: trees, at: function (temp, n) { var v = start; for (var k = 0; k < n; k++) v += rate * ask(trees[k], { temp: temp }); return v; } };
    },
    /** Average gap to `days` after 0, 1, 2, ... trees. */
    icegaps: function (model, days) {
      var f = days.map(function () { return model.start; });
      function gap() { return mean(days.map(function (d, i) { return Math.abs(d.sales - f[i]); })); }
      return [gap()].concat(model.trees.map(function (tree) { days.forEach(function (d, i) { f[i] += model.rate * ask(tree, d); }); return gap(); }));
    },
    // The guests
    guests: guests, icelover: icelover,
    /** Logistic regression: chance of ice cream = 1 / (1 + exp(-(a + b temp + c hour))). Newton steps until it stands still. */
    guestline: function (rows) {
      var w = [0, 0, 0];
      for (var step = 0; step < 25; step++) {
        var g = [0, 0, 0], H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        rows.forEach(function (d) {
          var x = [1, d.temp, d.hour], p = 1 / (1 + Math.exp(-(w[0] + w[1] * d.temp + w[2] * d.hour)));
          for (var i = 0; i < 3; i++) { g[i] += (d.ice - p) * x[i]; for (var j = 0; j < 3; j++) H[i][j] += p * (1 - p) * x[i] * x[j]; }
        });
        for (var c = 0; c < 3; c++) for (var k = 0; k < 3; k++) if (k !== c) {   // Gauss-Jordan: H d = g
          var q = H[k][c] / H[c][c];
          for (var n = 0; n < 3; n++) H[k][n] -= q * H[c][n];
          g[k] -= q * g[c];
        }
        for (var m = 0; m < 3; m++) w[m] += g[m] / H[m][m];
      }
      return { a: w[0], b: w[1], c: w[2], ask: function (d) { return w[0] + w[1] * d.temp + w[2] * d.hour > 0 ? 1 : 0; } };
    },
    /** A tree whose leaves hold the share of ice cream. Questions that do not change the answer are taken out again. */
    guesttree: function (rows, depth, minLeaf) {
      function prune(n) {
        if (!n.feature) return n;
        n.yes = prune(n.yes); n.no = prune(n.no);
        return !n.yes.feature && !n.no.feature && (n.yes.value > .5) === (n.no.value > .5) ? { value: n.value, count: n.count } : n;
      }
      return prune(grow(rows, rows.map(function (d) { return d.ice; }), all(rows), depth, minLeaf || 1, 2, null, ['temp', 'hour']));
    },
    /** `count` trees, each on its own random sample of the guests, one random column per question. */
    guestforest: function (rows, count, depth, minLeaf, seed) {
      var r = rng(seed), y = rows.map(function (d) { return d.ice; }), trees = [];
      for (var m = 0; m < count; m++) trees.push(grow(rows, y, rows.map(function () { return Math.floor(r() * rows.length); }), depth, minLeaf || 1, 1, r, ['temp', 'hour']));
      return trees;
    },
    /** Gradient boosting for a class (log loss): the gap of a guest is 1 or 0 minus the chance so far. Every tree asks one question
        about the gaps; its answers move the log-odds (Newton step). chance(guest, n): chance of ice cream after n trees. */
    guestboost: function (rows, rate, count, minLeaf) {
      var p0 = mean(rows.map(function (d) { return d.ice; })), start = Math.log(p0 / (1 - p0)), z = rows.map(function () { return start; }), trees = [];
      function sigmoid(v) { return 1 / (1 + Math.exp(-v)); }
      for (var m = 0; m < count; m++) {
        var p = z.map(sigmoid), gap = rows.map(function (d, i) { return d.ice - p[i]; });
        var tree = grow(rows, gap, all(rows), 1, minLeaf || 1, 2, null, ['temp', 'hour']);
        if (!tree.feature) break;
        ['no', 'yes'].forEach(function (side) {
          var up = 0, down = 0;
          rows.forEach(function (d, i) { if (d[tree.feature] > tree.cut === (side === 'yes')) { up += gap[i]; down += p[i] * (1 - p[i]); } });
          tree[side].value = up / down;
        });
        trees.push(tree);
        for (var i = 0; i < z.length; i++) z[i] += rate * ask(tree, rows[i]);
      }
      return { start: start, rate: rate, trees: trees, chance: function (d, n) { var v = start; for (var k = 0; k < n; k++) v += rate * ask(trees[k], d); return sigmoid(v); } };
    },
    leaves: function (tree) { return tree.feature ? Shop.leaves(tree.yes) + Shop.leaves(tree.no) : 1; }
  };
  root.Shop = Shop;
})(typeof window === 'undefined' ? globalThis : window);
