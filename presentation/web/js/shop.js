/* The running example: daily sales of one small shop, and the models that learn from it. Made-up data, real models:
   every tree, curve and error on the slides is computed here, nothing is drawn by hand. No DOM, so the tools can load it too.

   Four things decide a day: weekday, promotion, temperature, holiday. A promotion brings much more on a weekend than on a
   workday (the pair a straight line cannot see), hot days bring more, a holiday empties the shop. Noise comes on top.
   The table has a fifth column, the day of the month. It has no effect at all: a model that asks for it is learning noise.
   Shop.days is the year the models learn from, Shop.next the following year, which they never see. */
(function (root) {
  'use strict';
  var YEAR = 364, NOISE = 12, FEATURES = ['weekday', 'promo', 'temp', 'holiday', 'date'];
  var MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  function rng(seed) {   // mulberry32
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }

  /** The true pattern: expected sales of a day. The models never see it. */
  function truth(d) {
    if (d.holiday) return 30;
    var weekend = d.weekday >= 5;
    return 100 + [0, 0, 0, 5, 15, 45, 30][d.weekday] + (d.promo ? (weekend ? 60 : 15) : 0) + (d.temp > 22 ? 6 * (d.temp - 22) : 0);
  }
  function year(first, r) {
    var days = [], month = 0, date = 0;
    for (var n = 0; n < YEAR; n++) {
      if (++date > MONTHS[month]) { month++; date = 1; }
      var d = { n: first + n, date: date, weekday: n % 7, promo: r() < 0.22 ? 1 : 0, holiday: r() < 0.03 ? 1 : 0,
        temp: Math.round(14 - 12 * Math.cos(2 * Math.PI * (n + 10) / YEAR) + 3 * normal(r)) };
      if (d.holiday) d.promo = 0;
      d.truth = truth(d);
      d.sales = Math.max(0, Math.round(d.truth + NOISE * normal(r)));
      days.push(d);
    }
    return days;
  }

  // ---- Trees ------------------------------------------------------------------------------------------------------------
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  /** Regression tree on squared error. rows: days, y: target per row, idx: which rows (repeats allowed).
      Node: {value, count} or {value, count, feature, cut, yes, no}; "yes" is the side above the cut. */
  function grow(rows, y, idx, depth, minLeaf, tries, r, columns) {
    var n = idx.length, sum = 0, i;
    for (i = 0; i < n; i++) sum += y[idx[i]];
    var node = { value: sum / n, count: n }, best = null;
    if (!depth || n < 2 * minLeaf) return node;
    var features = (columns || FEATURES).slice();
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

  // ---- The simple picture of chapters 1 to 3: one input only, the temperature ----------------------------------------------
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

  // The second question of the same shop: what does a guest order, ice cream (1) or coffee (0)?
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

  var cache = {};
  function once(key, make) { return cache[key] || (cache[key] = make()); }

  var random = rng(6);
  var Shop = {
    YEAR: YEAR, NOISE: NOISE, WEEKDAYS: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    days: year(0, random), next: null, truth: truth, ask: ask,
    /** One tree on the sales of the first year. */
    tree: function (depth, minLeaf) {
      return grow(Shop.days, Shop.days.map(function (d) { return d.sales; }), all(Shop.days), depth, minLeaf || 1, FEATURES.length);
    },
    /** Gradient boosting with squared loss: {start, rate, trees}. With rate 1 the first tree equals a plain tree. */
    boost: function (rate, count, depth) {
      return once('b' + [rate, count, depth], function () {
        var y = Shop.days.map(function (d) { return d.sales; }), start = mean(y), f = y.map(function () { return start; }), trees = [];
        for (var m = 0; m < count; m++) {
          var gaps = y.map(function (v, i) { return v - f[i]; });
          var tree = grow(Shop.days, gaps, all(Shop.days), depth, 5, FEATURES.length);
          trees.push(tree);
          for (var i = 0; i < f.length; i++) f[i] += rate * ask(tree, Shop.days[i]);
        }
        return { start: start, rate: rate, trees: trees };
      });
    },
    /** Random forest: every tree on its own bootstrap sample, `tries` features per split. */
    forest: function (count, depth, tries, minLeaf) {
      return once('f' + [count, depth, tries, minLeaf], function () {
        var r = rng(11), y = Shop.days.map(function (d) { return d.sales; }), trees = [];
        for (var m = 0; m < count; m++) {
          var sample = Shop.days.map(function () { return Math.floor(r() * Shop.days.length); });
          trees.push(grow(Shop.days, y, sample, depth, minLeaf || 1, tries, r));
        }
        return { trees: trees };
      });
    },
    // Chapters 1 to 3: temperature against ice creams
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
    // The guests: ice cream or coffee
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
    leaves: function (tree) { return tree.feature ? Shop.leaves(tree.yes) + Shop.leaves(tree.no) : 1; },
    /** Prediction of a boosted model after `count` trees, or of a forest that averages its first `count` trees. */
    predict: function (model, day, count) {
      var sum = 0, n = count == null ? model.trees.length : count;
      for (var m = 0; m < n; m++) sum += ask(model.trees[m], day);
      return model.rate ? model.start + model.rate * sum : sum / n;
    },
    /** Mean absolute miss against the real sales after 1, 2, ... trees: [items per day]. */
    curve: function (model, days) {
      var sum = days.map(function () { return 0; });
      return model.trees.map(function (tree, m) {
        var miss = 0;
        days.forEach(function (d, i) {
          sum[i] += ask(tree, d);
          miss += Math.abs(d.sales - (model.rate ? model.start + model.rate * sum[i] : sum[i] / (m + 1)));
        });
        return miss / days.length;
      });
    },
    /** What is left even if you know the true pattern: the noise. */
    floor: function (days) { return mean(days.map(function (d) { return Math.abs(d.sales - d.truth); })); },
    /** The question a split asks, as words. */
    question: function (node) {
      if (node.feature === 'promo') return 'Promotion?';
      if (node.feature === 'holiday') return 'Holiday?';
      if (node.feature === 'temp') return 'Over ' + Math.floor(node.cut) + ' °C?';
      if (node.feature === 'date') {
        var c = Math.floor(node.cut);
        return 'After the ' + c + (c % 10 === 1 && c !== 11 ? 'st' : c % 10 === 2 && c !== 12 ? 'nd' : c % 10 === 3 && c !== 13 ? 'rd' : 'th') + '?';
      }
      return { 4: 'Weekend?', 3: 'Fri, Sat, Sun?', 5: 'Sunday?' }[Math.floor(node.cut)] || 'After ' + Shop.WEEKDAYS[Math.floor(node.cut)] + '?';
    }
  };
  Shop.next = year(YEAR, random);
  root.Shop = Shop;
})(typeof window === 'undefined' ? globalThis : window);
