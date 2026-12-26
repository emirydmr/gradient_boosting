/* Everyday use: what gradient boosting is, where people meet it, and how common it is. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', INK = 'fill:none;stroke:var(--ink);stroke-width:6;stroke-linejoin:round;stroke-linecap:round';
  Deck.sections('use', [['Gradient Boosting Decision Trees', 'use-idea'], ['Where you meet it', 'use-daily']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  // The supermarket (js/shop.js), then three real decisions, the last questions of trees 7, 12 and 21 of the worked example (js/m5-data.js),
  // then the whole trees around these decisions and the sum.
  L.scene({
    id: 'use-idea', ch: Deck.chapter.use, title: 'What gradient boosting is',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'People walk into a supermarket and come out with full carts. Then three decisions with the units they add. They are the ends of three whole trees, and a hundred trees add up to 127 units'), d = M5.day, SIDE = 104, DROP = 232, TOP = 220;
      var shop = L.shop(), store = s('g.tween', shop.g), clock = 12.4, soft = 'color-mix(in srgb, var(--k) 45%, var(--bg))';
      function units(v) { return (v < -.05 ? '−' : '+') + Math.abs(v).toFixed(1); }
      function part(t, a, b) { return Kit.clamp((t - a) / (b - a), 0, 1); }
      function find(list, test) { return list.filter(test)[0]; }
      // In tree 7 only Friday to Sunday reach the last question, so "up to Saturday" means Friday or Saturday. Tree 21 asks "month up to August?";
      // the slide asks the other way round and swaps yes and no (flip).
      var ask = [{ tree: 7, words: function () { return ['Friday or', 'Saturday?']; } }, { tree: 12, words: function (t) { return ['fewer than ' + (Math.floor(t) + 1), 'days to Christmas?']; } },
        { tree: 21, flip: true, words: function (t) { return [['', '', '', '', '', '', '', '', 'September'][Math.floor(t)], 'or later?']; } }];
      function answer(node) { return d[M5.keys[node.f]] <= node.t ? 'yes' : 'no'; }
      /** The tree with yes and no swapped at the last question of the day. */
      function flipped(node) {
        if (!node.no) return node;
        var side = answer(node);
        if (!node[side].no) return Object.assign({}, node, { yes: node.no, no: node.yes, flip: true });
        var copy = Object.assign({}, node); copy[side] = flipped(node[side]); return copy;
      }
      var trees = ask.map(function (a, n) {
        var X0 = 210 + n * 462, root = M5.trees[a.tree - 1], tree = L.tree(a.flip ? flipped(root) : root, { x: X0 - 200, y: 92, w: 400, h: 326, r: 5.5, colour: soft }), list = tree.list, way = [list[0]];
        while (!way[way.length - 1].leaf) { var up = way[way.length - 1], side = answer(up.node); if (up.node.flip) side = side === 'yes' ? 'no' : 'yes'; way.push(find(list, function (e) { return e.parent === up && e.side === side; })); }
        var end = way[way.length - 1], q = end.parent, kids = list.filter(function (e) { return e.parent === q; });
        // The tree grows out of the decision: every node starts at its neighbour on the way to the decision.
        var order = [q], far = 0; q.dist = 0;
        for (var k = 0; k < order.length; k++) list.forEach(function (e) { var p = order[k]; if (e.dist == null && (e.parent === p || p.parent === e)) { e.dist = p.dist + 1; e.from = p; far = Math.max(far, e.dist); order.push(e); } });
        list.forEach(function (e) { e.x0 = e.x; e.y0 = e.y; e.mark.classList.remove('tween'); if (e.edge) e.edge.classList.remove('tween'); });
        var run = L.along(way.map(function (e) { return [e.x0, e.y0]; })), trail = s('path', { d: way.map(function (e, j) { return (j ? 'L' : 'M') + e.x0 + ' ' + e.y0; }).join(''), pathLength: 1, style: 'fill:none;stroke:var(--k);stroke-width:6;stroke-linejoin:round;stroke-linecap:round' });
        var halo = s('circle', { r: 19, style: 'fill:var(--k);fill-opacity:.28' }), dot = s('circle', { r: 9, style: 'fill:var(--k);stroke:var(--bg);stroke-width:2.5' }), goal = L.rect(-10, -10, 20, 20, { rx: 4, style: 'fill:var(--k);stroke:var(--bg);stroke-width:2.5' });
        var below = s('path', { style: 'fill:none;stroke:var(--k);stroke-linecap:round' });
        var box = s('g', L.rect(-190, -62, 380, 124, { rx: 12, style: 'fill:var(--bg);stroke:var(--ink);stroke-width:3' }), a.words(q.node.t).map(function (line, j) { return mid(0, -9 + 46 * j, line, 38, BOLD); }));
        var answers = kids.map(function (e) { var on = e === end; return s('g', L.rect(-96, -44, 192, 88, { rx: 10, style: 'fill:' + (on ? 'var(--k)' : 'var(--k-soft)') }), mid(0, 13, units(e.node.v) + ' units', 36, BOLD + (on ? ';fill:#fff' : ''))); });
        var words = kids.map(function (e) { var left = e.side === 'no'; return L.type(X0 + (left ? -SIDE / 2 - 20 : SIDE / 2 + 20), TOP + DROP / 2 + 16, e.side, 28, { 'text-anchor': left ? 'end' : 'start', class: 't-ink2' }); });
        /** t = 0: only the decision, large. t = 1: the whole tree. */
        function grow(t) {
          var near = Kit.ease.inOut(part(t, 0, .55)), gone = part(t, .4, .55);
          order.forEach(function (e) {
            var u = e === q || e.from === q && e.parent === q ? near : Kit.ease.inOut(part(t, .14 + .5 * (e.dist - 1) / far, .5 + .5 * (e.dist - 1) / far));
            if (e === q) { e.x = Kit.lerp(X0, q.x0, near); e.y = Kit.lerp(TOP, q.y0, near); e.seen = gone; }
            else if (e.parent === q) { e.x = q.x + Kit.lerp(e.side === 'no' ? -SIDE : SIDE, e.x0 - q.x0, near); e.y = q.y + Kit.lerp(DROP, e.y0 - q.y0, near); e.seen = gone; }
            else { e.x = Kit.lerp(e.from.x, e.x0, u); e.y = Kit.lerp(e.from.y, e.y0, u); e.seen = Math.min(1, 2 * u); }
            e.mark.setAttribute('transform', 'translate(' + (e.x - e.x0).toFixed(2) + ' ' + (e.y - e.y0).toFixed(2) + ')'); e.mark.style.opacity = e.seen;
          });
          list.forEach(function (e) { if (!e.edge) return; var line = e.edge.firstChild, p = e.parent; line.setAttribute('x1', p.x); line.setAttribute('y1', p.y); line.setAttribute('x2', e.x); line.setAttribute('y2', e.y); line.style.strokeWidth = p === q ? Kit.lerp(4, 1.8, near) : 1.8; e.edge.style.opacity = p === q ? 1 : Math.min(e.seen, p.seen); });
          below.setAttribute('d', 'M' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + 'L' + end.x.toFixed(1) + ' ' + end.y.toFixed(1)); below.style.strokeWidth = Kit.lerp(9, 6, near);
          L.place(box, q.x, q.y, Kit.lerp(1, .05, near)); box.style.opacity = 1 - gone;
          answers.forEach(function (g, j) { L.place(g, kids[j].x, kids[j].y, Kit.lerp(1, .05, near)); g.style.opacity = 1 - gone; });
          words.forEach(function (w) { w.style.opacity = 1 - part(t, 0, .08); });
        }
        /** The day runs through the tree, from the first question to its leaf. */
        function pass(t) {
          var at = run(t), on = t > 0 && t < 1 ? 1 : 0;
          trail.style.strokeDasharray = t < 1 ? '1 1' : ''; trail.style.strokeDashoffset = t < 1 ? 1 - t : ''; trail.style.opacity = t > 0 ? 1 : 0;
          [halo, dot].forEach(function (e) { L.place(e, at[0].toFixed(1), at[1].toFixed(1)); e.style.opacity = on; });
          L.place(goal, end.x0, end.y0); goal.style.opacity = t >= 1 ? 1 : 0;
        }
        var sum = s('g.tween', mid(X0, 482, units(end.node.v), 50, BOLD + ';fill:var(--k)'), mid(X0, 515, 'tree ' + a.tree, 24, '', 't-ink2'));
        return { g: s('g.tween', tree.g, below, trail, halo, dot, goal, words, answers, box), grow: grow, pass: pass, sum: sum };
      });
      var plus = [0, 1, 2].map(function (n) { var e = mid(0, 0, n < 2 ? '+' : '+  …', 46, BOLD); return { g: s('g.tween', e), grow: function (t) { L.place(e, [441, 903, 1388][n], Kit.lerp(360, 270, Kit.ease.inOut(part(t, 0, .55)))); } }; });
      var count = s('g.tween', mid(1388, 515, M5.trees.length + ' trees', 24, '', 't-ink2'));
      var line = L.line(10, 546, 1446, 546, { pathLength: 1, style: 'stroke:var(--ink);stroke-width:4;stroke-linecap:round' });
      var result = s('g.tween', L.type(716, 632, String(Math.round(d.predicted)), 92, { 'text-anchor': 'end', style: BOLD }), L.type(738, 632, 'units sold', 40, { style: BOLD }));
      var day = s('g.tween', L.type(0, 28, 'units sold in one store on Saturday, 3 October', 30, { class: 't-ink2' })), rule = s('g.tween', L.type(0, 28, 'Each tree consists of yes/no decisions. Many trees form one prediction.', 30, { class: 't-ink2' }));
      svg.append(store, s('g', trees.map(function (t) { return t.g; })), s('g', plus.map(function (p) { return p.g; })), s('g', trees.map(function (t) { return t.sum; })), count, line, result, day, rule, L.type(0, -22, 'Gradient Boosting Decision Trees', 58, { style: BOLD + ';fill:var(--k)' }));
      var first = [trees[0].g, plus[0].g, trees[1].g, plus[1].g, trees[2].g, plus[2].g], sums = [trees[0].sum, trees[1].sum, trees[2].sum, count];
      function show(list, v) { list.forEach(function (e) { e.style.opacity = v; }); }
      function appear(list, wait, gap) { list.forEach(function (e, k) { ctx.later(wait + gap * k, function () { e.style.opacity = 1; }); }); }
      function grow(t) { trees.concat(plus).forEach(function (e) { e.grow(t); }); }
      function pass(t) { trees.forEach(function (e) { e.pass(t); }); }
      function add(t) { line.style.strokeDasharray = '1 1'; line.style.strokeDashoffset = 1 - t; line.style.opacity = t > 0 ? 1 : 0; }
      function open() { var from = clock; ctx.loop(function (seconds) { clock = from + seconds; shop.draw(clock); }); }
      shop.draw(clock);
      return { step: function (i) {
        var last = i === 2 ? 1 : 0, moving = ctx.animate && ctx.forward;
        show([store], i ? 0 : 1); show(first, i ? 1 : 0); show(sums, last); show([result, rule], last); show([day], 1 - last); grow(last); pass(last); add(last);
        if (!i) return open();
        if (!moving) return;
        if (i === 1) { open(); show(first, 0); return appear(first, 700, 380); }
        show(sums, 0); show([result], 0); grow(0); pass(0); add(0);
        ctx.later(150, function () { ctx.run(2800, grow, Kit.ease.linear, function () {
          ctx.later(250, function () { ctx.run(1700, pass, Kit.ease.inOut, function () {
            appear(sums, 100, 260);
            ctx.later(1300, function () { ctx.run(600, add, Kit.ease.inOut, function () { result.style.opacity = 1; }); });
          }); });
        }); });
      } };
    }
  });

  var ICON = {
    car: function () { return s('g', s('path', { d: 'M-104 26V2q0-13 14-16l26-5 25-31q7-9 19-9h42q12 0 19 9l24 31 24 5q15 3 15 17v23z', style: INK }), [-56, 56].map(function (x) { return s('circle', { cx: x, cy: 28, r: 20, style: INK + ';fill:var(--bg)' }); }), s('path', { d: 'M-34-19H60M12-55V-19', style: INK })); },
    card: function () { return s('g', L.rect(-98, -64, 196, 122, { rx: 14, style: INK }), L.rect(-98, -36, 196, 26, { style: 'fill:var(--ink)' }), s('path', { d: 'M-72 28h56M40 28h30', style: INK })); },
    phone: function () { return s('g', L.rect(-50, -90, 100, 164, { rx: 16, style: INK }), L.rect(-32, -62, 64, 62, { rx: 6, style: 'fill:var(--k)' }), mid(0, -20, 'Ad', 34, BOLD + ';fill:#fff'), s('path', { d: 'M-30 22h60M-30 44h38', style: INK })); },
    house: function () { return s('g', s('path', { d: 'M-94-8L0-86L94-8M-68-28V66H68V-28', style: INK }), mid(0, 46, '$', 76, BOLD)); }
  };
  // Survey: Bank of England and FCA, Artificial intelligence in UK financial services 2024, section 2.6.
  L.scene({
    id: 'use-daily', was: 'use-share', ch: Deck.chapter.use, title: 'Where you meet it',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Arrival times, card payments, ads and loans. Of 100 AI applications in UK banks and insurers, 32 use gradient boosting and 10 use transformers'), SHARE = [32, 10], W = 1456 / 50;
      var list = [['car', 'arrival times', 'Uber', 'until 2022'], ['card', 'card payments', 'Stripe', 'until 2022'], ['phone', 'ads', 'Facebook', '2014'], ['house', 'loans', 'banks in the UK', '2025']];
      var squares = Array.from({ length: 100 }, function (_, i) { return L.rect(Math.floor(i / 2) * W, 408 + (i % 2) * W, W - 4, W - 4, { rx: 5 }); });
      function share(x, k, name, colour) { return s('g', L.type(x, 556, SHARE[k] + ' %', 78, { style: BOLD + ';fill:' + colour }), L.type(x + 2, 594, name, 32, { style: BOLD })); }
      svg.append(s('g', list.map(function (e, k) { var x = 182 + 364 * k; return s('g', L.place(ICON[e[0]](), x, 62, 1.1), mid(x, 212, e[1], 38, BOLD), mid(x, 258, e[2], 32, BOLD + ';fill:var(--k)'), mid(x, 292, e[3], 25, '', 't-ink2')); })),
        s('g', { show: '1' }, L.type(0, 384, 'AI applications in UK banks and insurers', 32, { style: BOLD }), squares, share(0, 0, 'gradient boosting', 'var(--k)'), share(SHARE[0] / 2 * W, 1, 'transformers, second place', 'var(--neck)')),
        L.type(0, 640, 'Uber Engineering 2022, Stripe 2023, He et al. 2014, Bank of England 2025. Survey: Bank of England and FCA 2024, share of the reported use cases', 20, { class: 't-muted' }));
      function paint(n) { squares.forEach(function (e, i) { e.style.fill = i < Math.min(n, SHARE[0]) ? 'var(--k)' : i < Math.min(n, SHARE[0] + SHARE[1]) ? 'var(--neck)' : 'var(--ham)'; }); }
      return { step: function (i) { paint(100); if (i && ctx.animate && ctx.forward) { paint(0); ctx.run(1400, function (t) { paint(Math.round(t * 42)); }, Kit.ease.linear); } } };
    }
  });
})();
