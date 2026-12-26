/* Everyday use: what gradient boosting is, where people meet it, and how common it is. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', INK = 'fill:none;stroke:var(--ink);stroke-width:6;stroke-linejoin:round;stroke-linecap:round';
  Deck.sections('use', [['Gradient boosting', 'use-idea'], ['Four examples', 'use-daily'], ['Banks and insurers', 'use-share']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  // One row of a table, three real trees of the worked example (js/m5-data.js), one number.
  L.scene({
    id: 'use-idea', ch: Deck.chapter.use, title: 'What gradient boosting is',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A row of a table goes through many small trees, and their results are added up to one number'), d = M5.day, Y = 270;
      var cells = [['weekday', L.weekday(d.weekday)], ['month', 'Oct'], ['days to Christmas', String(d.toChristmas)], ['discount', d.ownDiscount + ' %'], ['public holiday in', d.toHoliday + ' days']];
      svg.append(L.type(0, -22, 'Gradient boosting', 58, { style: BOLD + ';fill:var(--k)' }),
        s('g', cells.map(function (c, k) {
          var y = 92 + k * 74;
          return s('g', L.rect(0, y, 272, 74, { style: 'fill:none;stroke:var(--ink2);stroke-width:2' }), L.type(16, y + 28, c[0], 21, { class: 't-ink2' }), L.type(16, y + 61, c[1], 32, { style: BOLD }));
        })), mid(136, 510, 'one row of a table', 28, '', 't-ink2'));
      var trees = [0, 1, 2].map(function (n) {
        var x = 350 + n * 262, t = L.tree(M5.trees[n], { x: x, y: 130, w: 206, h: 280, r: 4, colour: 'var(--k)' });
        return s('g.tween', n ? mid(x - 28, Y + 14, '+', 46, BOLD) : null, t.g, mid(x + 103, 460, 'tree ' + (n + 1), 28, '', 't-ink2'));
      });
      var rest = s('g.tween', mid(1134, Y + 14, '+  …', 46, BOLD), mid(1134, 460, M5.trees.length + ' trees', 28, '', 't-ink2'));
      var result = s('g.tween', Kit.arrow({ w: 5 }).set(1196, Y, 1258, Y), mid(1366, Y + 20, String(Math.round(d.predicted)), 92, BOLD), mid(1366, Y + 66, 'sold', 28, '', 't-ink2'));
      svg.append(Kit.arrow({ w: 5 }).set(286, Y, 340, Y), s('g', trees), rest, result,
        mid(747, 590, 'every tree corrects the errors of the trees before it', 34, BOLD, ''));
      svg.lastChild.setAttribute('data-show', '1');
      var later = [trees[1], trees[2], rest, result];
      return { step: function (i) {
        later.forEach(function (e) { e.style.opacity = i ? 1 : 0; });
        if (i && ctx.animate && ctx.forward) later.forEach(function (e, k) { e.style.opacity = 0; ctx.later(150 + 550 * k, function () { e.style.opacity = 1; }); });
      } };
    }
  });

  var ICON = {
    car: function () { return s('g', s('path', { d: 'M-104 26V2q0-13 14-16l26-5 25-31q7-9 19-9h42q12 0 19 9l24 31 24 5q15 3 15 17v23z', style: INK }), [-56, 56].map(function (x) { return s('circle', { cx: x, cy: 28, r: 20, style: INK + ';fill:var(--bg)' }); }), s('path', { d: 'M-34-19H60M12-55V-19', style: INK })); },
    card: function () { return s('g', L.rect(-98, -64, 196, 122, { rx: 14, style: INK }), L.rect(-98, -36, 196, 26, { style: 'fill:var(--ink)' }), s('path', { d: 'M-72 28h56M40 28h30', style: INK })); },
    phone: function () { return s('g', L.rect(-50, -90, 100, 164, { rx: 16, style: INK }), L.rect(-32, -62, 64, 62, { rx: 6, style: 'fill:var(--k)' }), mid(0, -20, 'Ad', 34, BOLD + ';fill:#fff'), s('path', { d: 'M-30 22h60M-30 44h38', style: INK })); },
    house: function () { return s('g', s('path', { d: 'M-94-8L0-86L94-8M-68-28V66H68V-28', style: INK }), mid(0, 46, '$', 76, BOLD)); }
  };
  L.scene({
    id: 'use-daily', ch: Deck.chapter.use, title: 'Where you meet it',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Arrival times, card payments, ads and loans');
      var list = [['car', 'arrival times', 'Uber', 'until 2022'], ['card', 'card payments', 'Stripe', 'until 2022'], ['phone', 'ads', 'Facebook', '2014'], ['house', 'loans', 'banks in the UK', '2025']];
      svg.append(s('g', list.map(function (e, k) { var x = 182 + 364 * k; return s('g', L.place(ICON[e[0]](), x, 150, 1.25), mid(x, 330, e[1], 42, BOLD)); })),
        s('g', { show: '1' }, list.map(function (e, k) { var x = 182 + 364 * k; return s('g', mid(x, 412, e[2], 36, BOLD + ';fill:var(--k)'), mid(x, 456, e[3], 28, '', 't-ink2')); }),
          L.type(0, 640, 'Uber Engineering 2022, Stripe 2023, He et al. 2014, Bank of England 2025', 20, { class: 't-muted' })));
      return {};
    }
  });

  // Bank of England and FCA, Artificial intelligence in UK financial services 2024, section 2.6.
  L.scene({
    id: 'use-share', ch: Deck.chapter.use, title: 'AI in banks and insurers',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Of 100 AI applications in UK banks and insurers, 32 use gradient boosting and 10 use transformers'), SHARE = [32, 10];
      var squares = Array.from({ length: 100 }, function (_, i) { return L.rect(60 + Math.floor(i / 10) * 56, 20 + (i % 10) * 56, 48, 48, { rx: 7, class: 'tween' }); });
      svg.append(s('g', squares), L.type(60, -22, 'AI applications in UK banks and insurers', 36, { style: BOLD }),
        L.type(760, 180, SHARE[0] + ' %', 150, { style: BOLD + ';fill:var(--k)' }), L.type(764, 236, 'gradient boosting', 42, { style: BOLD }),
        L.type(760, 420, SHARE[1] + ' %', 100, { style: BOLD + ';fill:var(--neck)' }), L.type(764, 470, 'transformers, second place', 34, {}),
        L.type(60, 640, 'Bank of England and FCA, survey 2024, share of the reported use cases', 20, { class: 't-muted' }));
      function paint(n) { squares.forEach(function (e, i) { e.style.fill = i < Math.min(n, SHARE[0]) ? 'var(--k)' : i < Math.min(n, SHARE[0] + SHARE[1]) ? 'var(--neck)' : 'var(--ham)'; }); }
      return { step: function () { paint(100); if (ctx.animate && ctx.forward) { paint(0); ctx.run(1400, function (t) { paint(Math.round(t * 42)); }, Kit.ease.linear); } } };
    }
  });
})();
