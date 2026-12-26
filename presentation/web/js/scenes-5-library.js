/* XGBoost, LightGBM, CatBoost: the first tree each library really builds on the daily sales (tools/library_trees.py), and what its paper adds. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)';
  Deck.sections('library', [['XGBoost', 'library-xgboost'], ['LightGBM', 'library-lightgbm'], ['CatBoost', 'library-catboost']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  /** A split in two lines: the column and the values that go left (yes). */
  function rule(n) {
    var c = n.cut, f = n.feature;
    return [L.column(f), c == null ? 'yes' : f === 'weekday' ? (c < 2 ? 'Mon' : 'Mon to ' + L.weekday(c)) : f === 'discount' ? (c ? '≤ ' : '') + c + ' %' : '≤ ' + String(c).replace('-', '−') + (f === 'temperature' ? ' °C' : '')];
  }
  /** One library: its tree on the left, growing in the real order of the splits, and three facts on the right. */
  function library(def) {
    L.scene({
      id: def.id, ch: Deck.chapter.library, title: def.name,
      stepCount: 2,
      build: function (body, ctx) {
        var svg = L.full(body, 1456, 656, def.name + ': the first tree it builds on the daily sales, with the order of the splits'), last = 0;
        var drawn = L.tree(Libraries[def.name].tree, { x: 0, y: 96, w: 1010, h: 460, mark: function (e) {
          // Leaves in the colours of the gradients: blue corrects the prediction down, orange up.
          if (e.leaf) return s('g', L.rect(e.x - 44, e.y - 25, 88, 50, { rx: 8, style: 'fill:' + (e.node.value < 0 ? 'var(--q)' : 'var(--k)') }), mid(e.x, e.y + 10, (e.node.value < 0 ? '−' : '+') + Math.abs(e.node.value).toFixed(1), 28, BOLD + ';fill:#fff'));
          var leaf = L.rect(e.x - 44, e.y - 25, 88, 50, { rx: 8, class: 'g-leaf' }), n = e.node, str = rule(n), w = Math.max(130, Math.max(str[0].length, str[1].length) * 12.6 + 34); last = Math.max(last, n.order);
          e.box = s('g.tween', L.rect(e.x - w / 2, e.y - 36, w, 72, { rx: 8, class: 'g-node' }), mid(e.x, e.y - 6, str[0], 25, BOLD), mid(e.x, e.y + 24, str[1], 25),
            s('circle', { cx: e.x - w / 2, cy: e.y - 36, r: 17, style: 'fill:var(--ink)' }), mid(e.x - w / 2, e.y - 28, String(n.order), 22, BOLD + ';fill:var(--bg)'));
          return s('g', leaf, e.box);   // a leaf until it is split itself
        } });
        var root = drawn.list[0], sides = s('g', drawn.list.filter(function (e) { return e.parent === root; }).map(function (e) {
          return L.type(Kit.lerp(root.x, e.x, .5) + (e.side === 'yes' ? -14 : 14), Kit.lerp(root.y, e.y, .5) - 8, e.side, 24, { 'text-anchor': e.side === 'yes' ? 'end' : 'start', class: 't-ink2' });
        }));
        svg.append(L.type(0, -28, def.name, 50, { style: ORANGE }), L.type(0, 12, def.from, 26, { class: 't-ink2' }), drawn.g, sides, L.type(0, 632, 'first tree on the daily sales of our made-up store, corrections in thousand $; numbers: order of the splits', 20, { class: 't-muted' }));
        def.facts.forEach(function (f, k) {
          var y = 90 + k * 180, g = s('g', L.type(1060, y, f[0], 34, { style: BOLD }), f.slice(1).map(function (line, i) { return L.type(1060, y + 42 + 36 * i, line, 26, { class: 't-ink2' }); }));
          if (k) g.setAttribute('data-show', '1');
          svg.appendChild(g);
        });
        /** Splits 1 to n and the leaves below them. */
        function grown(n) {
          drawn.only(function (e) { return e.parent ? e.parent.node.order <= n : true; });
          drawn.list.forEach(function (e) { if (e.box) e.box.style.opacity = e.node.order <= n ? 1 : 0; });
        }
        return { step: function (i) {
          grown(last);
          if (i === 0 && ctx.animate && ctx.forward) for (var n = 1; n <= last; n++) (function (n) { if (n === 1) grown(1); else ctx.later(650 * n, function () { grown(n); }); })(n);
        } };
      }
    });
  }
  library({ id: 'library-xgboost', name: 'XGBoost', from: 'University of Washington, 2016', facts: [
    ['Level by level', 'all nodes of a level are split', 'before the next one'],
    ['Penalty', 'γ · leaves + ½ λ · Σ w²', 'against complex trees'],
    ['Missing values', 'every split learns', 'a default side']] });
  library({ id: 'library-lightgbm', name: 'LightGBM', from: 'Microsoft, 2017', facts: [
    ['Leaf by leaf', 'next split: the leaf where', 'the loss drops most'],
    ['GOSS', 'keeps rows with large gradients,', 'samples the others'],
    ['EFB', 'bundles features that are', 'rarely non-zero together']] });
  library({ id: 'library-catboost', name: 'CatBoost', from: 'Yandex, 2018', facts: [
    ['Symmetric trees', 'the same split', 'on a whole level'],
    ['Categories', 'replaced by the average target', 'of earlier rows'],
    ['Ordered boosting', 'errors come from models that', 'have not seen the row']] });
})();
