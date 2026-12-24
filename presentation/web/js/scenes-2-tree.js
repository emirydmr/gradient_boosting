/* Decision tree: a scripted chatbot as an everyday decision tree, trees on the sales data, a tree as spam filter, overfitting. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', BLUE = BOLD + ';fill:var(--q)';
  Deck.sections('tree', [['Chatbots with fixed rules', 'tree-chatbot'], ['Splits and leaves', 'tree-split'], ['All features', 'tree-features'], ['Spam filter', 'tree-spam'], ['Overfitting', 'tree-grown']]);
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

  /** A big learned tree: rules in boxes, predictions in the leaves. */
  function big(tree, box, size) {
    return L.tree(tree, Object.assign({ yesno: true, mark: function (e) {
      if (e.leaf) return s('g', L.rect(e.x - 48, e.y - 30, 96, 60, { rx: 8, class: 'g-leaf forest' }), L.type(e.x, e.y + 11, e.node.value.toFixed(1), 30, { 'text-anchor': 'middle', class: 't-mono t-q', style: 'font-weight:600' }));
      var str = L.rule(e.node), w = str.length * size * .5 + 40;
      return s('g', L.rect(e.x - w / 2, e.y - 32, w, 64, { rx: 8, class: 'g-node' }), mid(e.x, e.y + size / 3, str, size));
    } }, box));
  }
  L.scene({
    id: 'tree-features', ch: Deck.chapter.tree, title: 'A tree with all features',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A decision tree that was trained with all features of the sales data and picked four of them');
      var FEATURES = ['year', 'month', 'week', 'day', 'weekday', 'weekend', 'toChristmas', 'temperature', 'discount', 'promotion', 'holiday'], tree = Store.tree(L.days(), 3, 10, FEATURES);
      var drawn = big(tree, { x: 0, y: 70, w: 1456, h: 460 }, 28), day = L.days().filter(function (d) { return d.date === '2025-12-12'; })[0];
      var way = L.way(drawn, function (n) { return day[n.feature] > n.cut ? 'yes' : 'no'; }, 'var(--q)', 9); way.path.setAttribute('data-show', '1');
      drawn.g.insertBefore(way.path, drawn.g.lastChild);
      svg.append(mid(728, -36, 'Decision tree with all features', 42, BLUE), drawn.g,
        s('g', { show: '1' }, L.type(0, 612, 'Friday, 12 December, ' + day.discount + ' % discount: ' + way.end.node.value.toFixed(1) + ' thousand $', 30, { style: BOLD })),
        L.type(1456, 612, 'sales per day, thousand $, made-up store', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return { step: function (i) {
        drawn.only(function () { return true; });
        if (i === 0 && ctx.animate && ctx.forward) for (var k = 0; k <= drawn.depth; k++) (function (k) { if (k) ctx.later(700 * k, function () { drawn.only(function (e) { return e.depth <= k; }); }); else drawn.only(function (e) { return !e.depth; }); })(k);
      } };
    }
  });

  L.scene({
    id: 'tree-regression', ch: Deck.chapter.tree, title: 'Multiple regression and decision tree',
    stepCount: 1,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'How a multiple regression and a decision tree use the same features'), X = [0, 480, 1000];
      svg.append(L.type(X[1], -20, 'Multiple regression', 40, { style: BOLD + ';fill:var(--bb)' }), L.type(X[2], -20, 'Decision tree', 40, { style: BLUE }), L.line(0, 16, 1456, 16, { class: 'g-axis' }),
        [['correlated features', 'leave some out', 'takes the best split'], ['weekday', 'six yes/no columns', 'one column'], ['temperature', 'one straight line', 'any threshold'], ['discount before Christmas', 'extra term, by hand', 'two splits in a row']].map(function (r, k) {
          var y = 100 + k * 124;
          return s('g', L.type(X[0], y, r[0], 32, { class: 't-ink2' }), L.type(X[1], y, r[1], 36, {}), L.type(X[2], y, r[2], 36, {}), L.line(0, y + 52, 1456, y + 52, { class: 'g-tick' }));
        }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      return {};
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

  // The tree of the next slide, drawn completely. Thick: the first two levels, the small tree from before.
  L.scene({
    id: 'tree-grown', ch: Deck.chapter.tree, title: 'A tree that keeps splitting',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The complete decision tree for the weekly sales, split until every week has its own leaf'), full = Store.tree(L.weeks(), 99);
      var drawn = L.tree(full, { x: 0, y: 40, w: 1456, h: 520, r: 8, colour: 'var(--q)' });
      svg.append(L.type(0, -28, 'Decision tree', 42, { style: BLUE }), L.type(0, 16, 'split until every week has its own leaf', 28, { class: 't-ink2' }), drawn.g,
        L.type(1456, -28, Store.leaves(full) + ' leaves', 42, { 'text-anchor': 'end', style: BOLD }), L.type(1456, 616, 'weekly sales, made-up store', 20, { 'text-anchor': 'end', class: 't-muted' }));
      return { step: function () {
        drawn.only(function () { return true; });
        if (ctx.animate && ctx.forward) for (var k = 0; k <= drawn.depth; k++) (function (k) { if (k) ctx.later(260 * k, function () { drawn.only(function (e) { return e.depth <= k; }); }); else drawn.only(function (e) { return !e.depth; }); })(k);
      } };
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
