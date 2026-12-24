/* XGBoost, LightGBM, CatBoost: the first tree each library really builds on the spam mails (tools/library_trees.py), and what its paper adds. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', ORANGE = BOLD + ';fill:var(--k)';
  Deck.sections('library', [['XGBoost', 'library-xgboost'], ['LightGBM', 'library-lightgbm'], ['CatBoost', 'library-catboost']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  /** One library: its tree on the left, growing in the real order of the splits, and three facts on the right. */
  function library(def) {
    L.scene({
      id: def.id, ch: Deck.chapter.library, title: def.name,
      stepCount: 2,
      build: function (body, ctx) {
        var svg = L.full(body, 1456, 656, def.name + ': the first tree it builds on the spam mails, with the order of the splits'), last = 0;
        var drawn = L.tree(Libraries[def.name].tree, { x: 0, y: 90, w: 1010, h: 470, mark: function (e) {
          var leaf = L.rect(e.x - 30, e.y - 20, 60, 40, { rx: 8, class: 'g-leaf' });
          if (e.leaf) return leaf;
          var n = e.node, str = n.name + ' > ' + Number(n.cut.toPrecision(2)), w = str.length * 12.5 + 34; last = Math.max(last, n.order);
          e.box = s('g.tween', L.rect(e.x - w / 2, e.y - 27, w, 54, { rx: 8, class: 'g-node' }), mid(e.x, e.y + 8, str, 24),
            s('circle', { cx: e.x - w / 2, cy: e.y - 27, r: 18, style: 'fill:var(--k)' }), mid(e.x - w / 2, e.y - 19, String(n.order), 22, BOLD + ';fill:var(--bg)'));
          return s('g', leaf, e.box);   // a leaf until it is split itself
        } });
        svg.append(L.type(0, -28, def.name, 50, { style: ORANGE }), L.type(0, 12, def.from, 26, { class: 't-ink2' }), drawn.g, L.type(0, 632, 'first tree on the Spambase mails, 8 leaves; numbers: order of the splits', 20, { class: 't-muted' }));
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
