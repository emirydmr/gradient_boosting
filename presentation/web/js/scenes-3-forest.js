/* Random forest: many deep trees averaged (sales) or voting (spam), and the error that averaging cannot remove. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', COUNTS = [1, 2, 3, 5, 8, 12, 20, 35, 60, 100];
  Deck.sections('forest', [['Many different trees', 'forest-trees'], ['Average of many trees', 'forest-average'], ['Vote of many trees', 'forest-vote'], ['What averaging cannot fix', 'forest-shared-error']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function name() { return L.name('Random forest', 'var(--q)'); }

  // Six real trees of the forest. The blue way is the one week 50 takes through each of them.
  L.scene({
    id: 'forest-trees', ch: Deck.chapter.forest, title: 'Many different trees',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Six of a hundred trees, each trained on its own random sample of the weeks, and their predictions for week 50'), rows = L.weeks(), trees = Store.forest(rows, 100, 99, 5, 3), W = 456;
      function predict(t) { return Store.ask(t, { week: 50 }); }
      svg.append(L.type(0, -28, 'Random forest', 42, { style: BOLD + ';fill:var(--q)' }), L.type(0, 14, 'every tree gets its own random sample of the weeks', 28, { class: 't-ink2' }),
        trees.slice(0, 6).map(function (t, k) {
          var x = (k % 3) * (W + 44), y = 60 + Math.floor(k / 3) * 262, drawn = L.tree(t, { x: x, y: y, w: W - 90, h: 200, levels: 8, r: 6.5, colour: 'var(--q)' });
          var way = L.way(drawn, function (n) { return 50 > n.cut ? 'yes' : 'no'; }, 'var(--q)', 6); drawn.g.insertBefore(way.path, drawn.g.lastChild); way.path.setAttribute('data-show', '1');
          return s('g', drawn.g, s('g', { show: '1' }, L.type(x + W - 66, y + 110, String(Math.round(predict(t))), 40, { style: BOLD + ';fill:var(--q)' })));
        }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')),
        s('g', { show: '1' }, L.type(0, 608, 'week 50, average of all 100 trees: ' + Math.round(trees.reduce(function (a, t) { return a + predict(t); }, 0) / 100), 34, { style: BOLD })),
        L.type(1456, 608, 'six of 100 trees, made-up store', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });

  /** Trees join one by one: thin lines for the first twelve, the thick line is the average. */
  function crowd(def, depth, minLeaf, note) {
    def.stepCount = 2; def.ch = Deck.chapter.forest;
    def.build = function (body, ctx) {
      var c = L.sales(body, def.label), trees = Store.forest(c.rows, 100, depth, minLeaf, 3), END = COUNTS.length - 1;
      var lines = trees.slice(0, 12).map(function (t) { var p = c.path('.forest.thin'); p.setAttribute('d', c.level(function (w) { return Store.ask(t, { week: w }); })); return p; });
      var red = s('path', { class: 'g-miss' }), truth = s('path', { class: 'g-truth', d: c.level(Store.truth) }); c.layer.append(red, truth);
      var avg = c.path('.forest'); avg.style.strokeWidth = 7;
      var level = COUNTS.map(function (n) { return c.grid.map(function (g) { var v = 0; for (var m = 0; m < n; m++) v += Store.ask(trees[m], { week: g }); return v / n; }); });
      var grove = L.grove(CX - 171, 80, 10, 100, 38, 'var(--q)'), number = mid(CX, 510, '', 44, BOLD), say = s('g.tween', L.type(c.X(46), c.Y(104), 'true pattern', 24, { 'text-anchor': 'end', class: 't-v', style: BOLD }));
      c.svg.append(name(), grove, number, mid(CX, 552, note, 28, '', 't-ink2'), say);
      c.dots.forEach(function (e) { e.style.opacity = .3; });
      function render(k) {
        var i = Math.min(Math.floor(k), END - 1), t = k - i, n = Math.round(Kit.lerp(COUNTS[i], COUNTS[i + 1], t));
        var f = function (g) { var j = Math.round((g - .5) * 10); return Kit.lerp(level[i][j], level[i + 1][j], t); };
        avg.setAttribute('d', c.level(f)); red.setAttribute('d', c.miss(f));
        lines.forEach(function (p, m) { p.style.opacity = m < n ? '' : 0; });
        grove.light(n); number.textContent = n === 1 ? '1 tree' : 'average of ' + n + ' trees';
      }
      return { step: function (i) {
        render(END); truth.style.opacity = i; say.style.opacity = i; red.style.opacity = i && depth === 1 ? 1 : 0;
        if (i === 0 && ctx.animate && ctx.forward) { render(0); ctx.later(900, function () { ctx.run(4500, function (t) { render(END * t); }); }); }
      } };
    };
    L.scene(def);
  }
  // minLeaf 5: a tree stops at five weeks per leaf, a usual default for regression forests.
  crowd({ id: 'forest-average', title: 'Average of many trees', label: 'Many deep trees, each on its own random weeks, and their average' }, 99, 5, 'deep trees');

  // One real spam mail. Every small tree on the right is one deep tree of the forest, in the colour of its vote.
  L.scene({
    id: 'forest-vote', ch: Deck.chapter.forest, title: 'Vote of many trees',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A hundred trees vote on one e-mail: spam or not'), m = Spam.mail, top = m.words[0].share, Y0 = 190, W = 460;
      svg.append(L.mail(150, 20, 2.6, true), L.type(270, 12, 'one spam mail', 40, { style: BOLD }), L.type(270, 56, 'share of its words', 28, { class: 't-ink2' }),
        s('g', m.words.map(function (w, i) {
          var y = Y0 + i * 72;
          return s('g', L.type(250, y + 30, w.name, 32, { 'text-anchor': 'end', style: BOLD }), L.rect(274, y, W * w.share / top, 42, { rx: 4, class: 'g-spam' }), L.type(290 + W * w.share / top, y + 30, w.share.toFixed(1) + ' %', 28, {}));
        })),
        L.type(72, 540, 'no $ sign and no “remove”: the small tree does not recognise it', 28, { class: 't-ink2' }),
        L.type(72, 600, 'real mail from Spambase, not used for training', 20, { class: 't-muted' }));
      var grove = L.grove(CX - 171, 80, 10, 100, 38, function (i) { return m.votes[i] ? 'var(--spam)' : 'var(--muted)'; }), yes = mid(CX - 80, 530, '', 64, BOLD + ';fill:var(--spam)'), no = mid(CX + 90, 530, '', 64, BOLD);
      svg.append(name(), s('g', { show: '1' }, grove, yes, no, mid(CX - 80, 572, 'spam', 28), mid(CX + 90, 572, 'not spam', 28)));
      function render(n) { var y = m.votes.slice(0, n).filter(Boolean).length; grove.light(n); yes.textContent = y; no.textContent = n - y; }
      return { step: function (i) {
        render(100);
        if (i === 1 && ctx.animate && ctx.forward) { render(0); ctx.later(300, function () { ctx.run(3500, function (t) { render(Math.round(100 * t)); }); }); }
      } };
    }
  });

  crowd({ id: 'forest-shared-error', title: 'What averaging cannot fix', label: 'Many trees with one split each, and the error they share' }, 1, 1, 'one split per tree');
})();
