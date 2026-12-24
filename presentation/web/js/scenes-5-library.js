/* XGBoost, LightGBM, CatBoost: how each one grows a tree, and all three on the spam mails (tools/library_models.py). */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)';
  Deck.sections('library', [['Three libraries', 'library-three'], ['Compared on the spam mails', 'library-equal']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  /** A tree with three splits. nodes: [x, y, number of the split, parent]; without a number: a leaf. Returns one group per number. */
  function growth(cx, top, nodes) {
    var parts = [1, 2, 3].map(function () { return s('g.tween'); });
    nodes.forEach(function (n) {
      var parent = nodes[n[3]], part = parts[(parent ? parent[2] : 1) - 1];   // the two children appear with the split above them
      if (parent) part.insertBefore(L.line(cx + parent[0], top + parent[1], cx + n[0], top + n[1], { class: 'g-edge' }), part.firstChild);
      if (!n[2] || parent) part.appendChild(L.rect(cx + n[0] - 26, top + n[1] - 20, 52, 40, { rx: 8, class: 'g-leaf' }));
      if (n[2]) parts[n[2] - 1].append(s('circle', { cx: cx + n[0], cy: top + n[1], r: 27, class: 'g-node' }), mid(cx + n[0], top + n[1] + 10, String(n[2]), 28, BOLD));
    });
    return parts;
  }
  var LEVELS = function (last) { return [[0, 0, 1], [-96, 92, 2, 0], [96, 92, last, 0], [-144, 184, 0, 1], [-48, 184, 0, 1], [48, 184, 0, 2], [144, 184, 0, 2]]; };
  var LIBRARIES = [
    { name: 'XGBoost', from: 'University of Washington, 2016', tree: LEVELS(3), order: 'level by level', extra: 'penalty for complex trees' },
    { name: 'LightGBM', from: 'Microsoft, 2017', tree: [[-60, 0, 1], [-132, 92, 0, 0], [12, 92, 2, 0], [-60, 184, 0, 2], [84, 184, 3, 2], [20, 276, 0, 4], [148, 276, 0, 4]], order: 'best leaf first', extra: 'fast on large data' },
    { name: 'CatBoost', from: 'Yandex, 2018', tree: LEVELS(2), order: 'same split on a whole level', extra: 'handles categories directly' }
  ];

  L.scene({
    id: 'library-three', ch: Deck.chapter.library, title: 'XGBoost, LightGBM and CatBoost',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Three libraries for gradient boosting and the order in which each one splits a tree');
      svg.append(mid(728, -34, 'Gradient boosting', 54, ORANGE), mid(728, 14, 'three libraries for the same method', 32, '', 't-ink2'));
      var trees = LIBRARIES.map(function (b, i) {
        var x = 240 + 488 * i, parts = growth(x, 210, b.tree);
        svg.appendChild(s('g', { show: String(i) }, mid(x, 106, b.name, 46, BOLD), mid(x, 146, b.from, 24, '', 't-ink2'), parts, mid(x, 568, b.order, 32, BOLD), mid(x, 612, b.extra, 28, '', 't-ink2')));
        return parts;
      });
      svg.appendChild(mid(728, 668, 'numbers: order of the splits, default settings', 20, '', 't-muted'));
      return { step: function (i) {
        trees.forEach(function (parts) { parts.forEach(function (e) { e.style.opacity = 1; }); });
        if (ctx.animate && ctx.forward) trees[i].forEach(function (e, k) { if (k) { e.style.opacity = 0; ctx.later(300 + 700 * k, function () { e.style.opacity = 1; }); } });
      } };
    }
  });

  // One dot per random split into training and test mails, so the spread of one library can be compared with the distance between them.
  L.scene({
    id: 'library-equal', ch: Deck.chapter.library, title: 'Three libraries on the spam mails',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Errors of the three libraries on ten random splits of the spam mails'), A = { x: 580, w: 640, lo: 3, hi: 6 }, runs = Libraries[0].wrong.length, dots = [];
      function X(v) { return A.x + A.w * (v - A.lo) / (A.hi - A.lo); }
      svg.append(L.type(0, -30, 'Spam filter', 46, { style: BOLD }), L.type(0, 14, 'default settings', 28, { class: 't-ink2' }), mid(A.x + A.w / 2, 14, 'wrong on the test mails', 28, '', 't-ink2'), L.type(1456, 14, 'average', 28, { 'text-anchor': 'end', class: 't-ink2' }));
      for (var v = A.lo; v <= A.hi; v++) svg.append(L.line(X(v), 50, X(v), 500, { class: 'g-tick' }), mid(X(v), 534, v + ' %', 20, '', 't-muted t-mono'));
      Libraries.forEach(function (b, i) {
        var y = 125 + i * 150, mean = b.wrong.reduce(function (a, c) { return a + c; }, 0) / runs;
        svg.append(L.type(0, y, b.name, 40, { style: ORANGE }), L.type(0, y + 40, b.call + '().fit(X, y)', 22, { class: 't-mono t-ink2' }), L.line(X(A.lo), y, X(A.hi), y, { class: 'g-tick' }),
          s('g', b.wrong.map(function (w, k) { var e = s('circle.tween', { cx: X(w), cy: y, r: 13, style: 'fill:var(--k);fill-opacity:.45;stroke:var(--k);stroke-width:2' }); dots.push([k, e]); return e; })),
          L.line(X(mean), y - 32, X(mean), y + 32, { style: 'stroke:var(--ink);stroke-width:5;stroke-linecap:round' }), L.type(1456, y + 14, mean.toFixed(1) + ' %', 40, { 'text-anchor': 'end', style: BOLD }));
      });
      svg.appendChild(L.type(1456, 600, 'one dot per random split of the Spambase mails, ' + runs + ' splits', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return { step: function () {
        dots.forEach(function (d) { d[1].style.opacity = 1; });
        if (ctx.animate && ctx.forward) dots.forEach(function (d) { d[1].style.opacity = 0; ctx.later(400 + 200 * d[0], function () { d[1].style.opacity = 1; }); });
      } };
    }
  });
})();
