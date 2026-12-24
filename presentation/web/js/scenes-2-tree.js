/* Decision tree: a scripted chatbot as an everyday decision tree, trees on the sales data, a tree as spam filter, overfitting. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', BLUE = BOLD + ';fill:var(--q)';
  Deck.sections('tree', [['Chatbots with fixed rules', 'tree-chatbot'], ['Splits and leaves', 'tree-split'], ['Several inputs', 'tree-inputs'], ['Spam filter', 'tree-spam'], ['Overfitting', 'tree-overfitting']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function name() { return L.name('Decision tree', 'var(--q)'); }
  function leaf(x, y, v) { return s('g', L.rect(x - 41, y - 26, 82, 52, { rx: 8, class: 'g-leaf forest' }), L.type(x, y + 10, String(Math.round(v)), 28, { 'text-anchor': 'middle', class: 't-mono t-q', style: 'font-weight:600' })); }
  function box(x, y, str, w) { return s('g', L.rect(x - w / 2, y - 28, w, 56, { rx: 8, class: 'g-node' }), mid(x, y + 9, str, 26)); }
  function edge(x0, y0, x1, y1, attrs) { return L.line(x0, y0 + 28, x1, y1 - 27, Object.assign({ class: 'g-edge' }, attrs || {})); }
  function yesno(x, y, d) { return s('g', L.type(x - d, y, 'no', 20, { 'text-anchor': 'end', class: 't-muted' }), L.type(x + d, y, 'yes', 20, { class: 't-muted' })); }
  function week(n) { return 'week > ' + Math.floor(n.cut); }

  // The chat on the left walks through the tree on the right.
  L.scene({
    id: 'tree-chatbot', ch: Deck.chapter.tree, title: 'A chatbot with fixed rules',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'A support chatbot asks fixed questions; every answer leads to the next branch of a decision tree');
      function say(y, str, user, show) {
        var w = str.length * 13.2 + 56, x = user ? 560 - w : 40;
        return s('g', { show: show }, L.rect(x, y, w, 64, { rx: 20, class: user ? 'g-user' : 'g-bot' }), L.type(x + 28, y + 41, str, 28));
      }
      svg.append(L.rect(0, -70, 600, 660, { rx: 18, style: 'fill:none;stroke:var(--faint);stroke-width:2.5' }), L.type(40, -18, 'Support chat', 30, { style: BOLD }), L.line(0, 8, 600, 8, { class: 'g-tick' }),
        say(40, 'My internet is not working.', true), say(124, 'Is the router switched on?', false), say(208, 'Yes', true, '1'), say(292, 'Is there a red light?', false, '1'), say(376, 'Yes', true, '2'), say(460, 'Please restart the router.', false, '2'));
      var R = [1070, 90], N = [880, 280], Y = [1260, 280], A = [1110, 470], B = [1410, 470];
      function node(p, str, w, on) { return s('g', L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 8, class: 'g-node' }), on ? L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 8, class: 'g-node on', show: on, style: 'fill:none' }) : null, mid(p[0], p[1] + 10, str, 28)); }
      function end(p, str, w, on) { return s('g', L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 8, class: 'g-leaf forest' }), on ? L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 8, class: 'g-node on', show: on, style: 'fill:none' }) : null, mid(p[0], p[1] + 10, str, 28)); }
      function link(p, q, on) { return s('g', L.line(p[0], p[1] + 32, q[0], q[1] - 32, { class: 'g-edge' }), on ? L.line(p[0], p[1] + 32, q[0], q[1] - 32, { class: 'g-edge on', show: on }) : null); }
      svg.append(mid(1130, -20, 'Decision tree, written by hand', 38, BLUE), link(R, N), link(R, Y, '1'), link(Y, A), link(Y, B, '2'), yesno(R[0], 190, 130), yesno(Y[0], 380, 108),
        node(R, 'router on', 180, '0'), end(N, 'switch it on', 200), node(Y, 'red light', 170, '1'), end(A, 'call support', 200), end(B, 'restart it', 170, '2'));
      return {};
    }
  });

  L.scene({
    id: 'tree-splits', ch: Deck.chapter.tree, title: 'Splits and leaves',
    slides: [{ id: 'tree-split', label: 'One split', steps: 2 }, { id: 'tree-more-splits', label: 'Three splits, four leaves', steps: 1 }],
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.sales(body, 'A tree splits the weeks into ranges and predicts the average of each range'), one = Store.tree(c.rows, 1, 2), two = Store.tree(c.rows, 2, 2);
      var f1 = function (w) { return Store.ask(one, { week: w }); }, f2 = function (w) { return Store.ask(two, { week: w }); }, Y0 = 110, Y1 = 250, Y2 = 390, W = CX - 98, E = CX + 98;
      function cut(n) { return L.line(c.X(n.cut), c.Y(0), c.X(n.cut), c.area.y + 10, { style: 'stroke:var(--q);stroke-width:2.5;stroke-dasharray:8 7;opacity:.7' }); }
      c.layer.appendChild(s('g', cut(two), s('g', { show: '2' }, cut(two.no), cut(two.yes))));
      var line = c.path('.forest'); line.style.strokeWidth = 6;
      c.svg.append(name(), s('g', { show: '1' }, edge(CX, Y0, W, Y1), edge(CX, Y0, E, Y1), yesno(CX, 182, 76)), s('g', { show: '=1' }, leaf(W, Y1, one.no.value), leaf(E, Y1, one.yes.value)),
        s('g', { show: '2' }, [[two.no, W], [two.yes, E]].map(function (k) { return s('g', edge(k[1], Y1, k[1] - 47, Y2), edge(k[1], Y1, k[1] + 47, Y2), leaf(k[1] - 47, Y2, k[0].no.value), leaf(k[1] + 47, Y2, k[0].yes.value), box(k[1], Y1, week(k[0]), 160)); })),
        box(CX, Y0, week(two), 160));
      function mix(t) { line.setAttribute('d', c.level(function (x) { return Kit.lerp(f1(x), f2(x), t); })); }
      return { step: function (i) {
        var play = ctx.animate && ctx.forward;
        mix(i === 2 ? 1 : 0); c.draw(line, 1); line.style.opacity = i ? 1 : 0;
        if (play && i === 1) { c.draw(line, 0); ctx.run(1200, function (t) { c.draw(line, t); }); }
        if (play && i === 2) { mix(0); ctx.later(700, function () { ctx.run(1100, mix); }); }
      } };
    }
  });

  // The data of the multiple regression again. The right column shows the path of the tree that ends at the promotion.
  L.scene({
    id: 'tree-inputs', ch: Deck.chapter.tree, title: 'Several inputs',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.sales(body, 'A tree with two inputs: the promotion counts more in the weeks before Christmas', 150), promos = L.promos(), tree = Store.tree(c.rows.concat(promos), 3, 2, ['week', 'promo']);
      var season = tree.yes, promo = season.no;
      if (tree.feature !== 'week' || season.feature !== 'week' || promo.feature !== 'promo') throw new Error('tree-inputs: the tree changed');
      c.dots.forEach(function (e) { e.style.opacity = .3; });
      var low = c.path('.forest'), high = c.path('.forest'); high.style.stroke = 'var(--z)';
      [[low, 0], [high, 1]].forEach(function (k) { k[0].style.strokeWidth = 6; k[0].setAttribute('d', c.level(function (w) { return Store.ask(tree, { week: w, promo: k[1] }); })); });
      c.layer.appendChild(low);
      c.svg.appendChild(s('g', promos.map(function (d) { return s('circle', { cx: c.X(d.week), cy: c.Y(d.sales), r: 7, style: 'fill:var(--z)' }); })));
      var x = [CX - 40, CX + 40, CX - 20], y = [120, 255, 390, 520];
      c.svg.append(name(), mid(CX, 64, 'path to the weeks before Christmas', 24, '', 't-ink2'),
        s('g', { show: '1' }, edge(x[0], y[0], x[1], y[1]), edge(x[1], y[1], x[2], y[2]), edge(x[2], y[2], x[2] - 80, y[3]), edge(x[2], y[2], x[2] + 80, y[3]),
          L.type(x[0] + 60, 192, 'yes', 20, { class: 't-muted' }), L.type(x[1] - 50, 326, 'no', 20, { 'text-anchor': 'end', class: 't-muted' }), yesno(x[2], 460, 62),
          box(x[0], y[0], week(tree), 160), box(x[1], y[1], week(season), 160), box(x[2], y[2], 'promotion', 160), leaf(x[2] - 80, y[3], promo.no.value),
          s('g', L.rect(x[2] + 39, y[3] - 26, 82, 52, { rx: 8, class: 'g-leaf forest' }), L.type(x[2] + 80, y[3] + 10, String(Math.round(promo.yes.value)), 28, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600;fill:var(--z)' }))));
      return { step: function (i) {
        c.draw(low, 1); c.draw(high, 1);
        if (i === 0 && ctx.animate && ctx.forward) { c.draw(low, 0); c.draw(high, 0); ctx.later(500, function () { ctx.run(1500, function (t) { c.draw(low, t); c.draw(high, t); }); }); }
      } };
    }
  });

  // Real mails (Spambase). The bar under a node: how many mails arrive there and how many of them are spam.
  L.scene({
    id: 'tree-spam', ch: Deck.chapter.tree, title: 'Spam filter',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'A decision tree as spam filter, learned from real e-mails'), t = Spam.tree, FULL = 620;
      function rule(n) { return (n.kind === 'char' ? n.name + ' sign' : '“' + n.name + '”') + ' > ' + n.cut.toFixed(2) + ' %'; }
      function node(x, y, n, last) {
        var w = Math.max(24, FULL * n.n / t.n), spam = w * n.spam, top = last ? y - 18 : y + 38;
        return s('g', last ? null : s('g', L.rect(x - 150, y - 32, 300, 64, { rx: 8, class: 'g-node' }), mid(x, y + 11, rule(n), 32)),
          L.rect(x - w / 2, top, spam, 26, { class: 'g-spam' }), L.rect(x - w / 2 + spam, top, w - spam, 26, { class: 'g-ham' }),
          last ? s('g', mid(x, top + 66, Math.round(100 * n.spam) + ' % spam', 32, BOLD + (n.spam > .5 ? ';fill:var(--spam)' : '')), mid(x, top + 102, n.n.toLocaleString('en-US') + ' mails', 24, '', 't-ink2')) : null);
      }
      var R = [728, 30], N = [390, 240], Y = [1080, 240], ends = [[200, 450, t.no.no], [580, 450, t.no.yes], [930, 450, t.yes.no], [1240, 450, t.yes.yes]];
      function link(a, b, c, d) { return L.line(a, b, c, d, { class: 'g-edge' }); }
      svg.append(mid(728, -44, 'Decision tree as spam filter', 42, BLUE),
        s('g', { show: '1' }, link(R[0], 94, N[0], 208), link(R[0], 94, Y[0], 208), yesno(R[0], 160, 240), s('g', { show: '=1' }, [[N, t.no], [Y, t.yes]].map(function (k) { return node(k[0][0], k[0][1], k[1], true); }))),
        s('g', { show: '2' }, link(N[0], 304, 200, 426), link(N[0], 304, 580, 426), link(Y[0], 304, 930, 426), link(Y[0], 304, 1240, 426), yesno(N[0], 370, 120), yesno(Y[0], 370, 100), node(N[0], N[1], t.no), node(Y[0], Y[1], t.yes), ends.map(function (k) { return node(k[0], k[1], k[2], true); })),
        node(R[0], R[1], t),
        L.rect(0, 612, 22, 22, { class: 'g-spam' }), L.type(32, 631, 'spam', 24, { class: 't-ink2' }), L.rect(110, 612, 22, 22, { class: 'g-ham' }), L.type(142, 631, 'other mails', 24, { class: 't-ink2' }),
        L.type(1456, 631, t.n.toLocaleString('en-US') + ' of ' + Spam.mails.toLocaleString('en-US') + ' real mails, Spambase, 1999', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });

  L.scene({
    id: 'tree-overfitting', ch: Deck.chapter.tree, title: 'Overfitting',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.sales(body, 'A tree that splits until every week has its own leaf, and the same for the next two years'), other = Store.weeks(2, 5), full = Store.tree(c.rows, 99), again = Store.tree(other, 99);
      var b = c.path('.forest'), a = c.path('.forest');
      a.setAttribute('d', c.level(function (w) { return Store.ask(full, { week: w }); })); b.setAttribute('d', c.level(function (w) { return Store.ask(again, { week: w }); })); b.style.stroke = 'var(--z)';
      var dots = s('g.tween', other.map(function (d) { return s('circle', { cx: c.X(d.week), cy: c.Y(d.sales), r: 5.5, class: 'g-dot other', style: 'stroke:var(--z)' }); })); c.svg.append(dots);
      c.svg.append(name(), mid(CX, 64, 'overfitting', 28, '', 't-ink2'), mid(CX, 200, Store.leaves(full) + ' leaves', 40, BLUE), mid(CX, 244, 'one for every week', 28),
        s('g', { show: '1' }, mid(CX, 340, 'tree from two other years', 30, BOLD + ';fill:var(--z)')));
      return { step: function (i) {
        c.draw(a, 1); c.draw(b, 1); b.style.opacity = i; dots.style.opacity = i; a.style.opacity = i ? .45 : 1;
        c.dots.forEach(function (e) { e.style.opacity = i ? .2 : 1; });
        if (ctx.animate && ctx.forward) { var p = i ? b : a; c.draw(p, 0); ctx.later(400, function () { ctx.run(2400, function (t) { c.draw(p, t); }); }); }
      } };
    }
  });
})();
