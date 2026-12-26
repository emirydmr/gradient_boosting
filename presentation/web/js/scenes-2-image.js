/* Images: neighbouring pixels and convolutions, an image as a table, boosted trees on raw pixels. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', NET = 'var(--neck)';
  Deck.sections('image', [['Convolution', 'image-convolution'], ['An image as a table', 'image-table'], ['Boosted trees on photos', 'image-errors']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function grey(v) { return 'color-mix(in srgb, var(--ink) ' + (100 * v / 255).toFixed(0) + '%, var(--cell0))'; }
  /** The digit as 784 squares; at(i): column and row of pixel i. */
  function digit(x, y, size) {
    var c = size / 28, cells = Digit.map(function (v, i) { return L.rect(x + (i % 28) * c, y + Math.floor(i / 28) * c, c + .4, c + .4, { style: 'fill:' + grey(v) }); });
    return { g: s('g', cells), cells: cells, c: c };
  }

  var FILTER = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], OUT = [], MAX = 0;   // vertical edges
  for (var r = 0; r < 26; r++) for (var q = 0; q < 26; q++) { var sum = 0; FILTER.forEach(function (row, a) { row.forEach(function (w, b) { sum += w * Digit[(r + a) * 28 + q + b]; }); }); OUT.push(Math.abs(sum)); MAX = Math.max(MAX, Math.abs(sum)); }
  L.scene({
    id: 'image-convolution', ch: Deck.chapter.image, title: 'A convolution looks at neighbouring pixels',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A filter of 3 by 3 weights moves over a handwritten digit and finds the vertical edges'), S = 504, Y = 40, d = digit(0, Y, S), c = d.c, X2 = 952;
      var out = OUT.map(function (v, i) { return L.rect(X2 + (1 + i % 26) * c, Y + (1 + Math.floor(i / 26)) * c, c + .4, c + .4, { style: 'fill:color-mix(in srgb, ' + NET + ' ' + (100 * v / MAX).toFixed(0) + '%, var(--cell0))' }); });
      var win = L.rect(0, 0, 3 * c, 3 * c, { rx: 3, style: 'fill:none;stroke:' + NET + ';stroke-width:6' }), hit = L.rect(0, 0, c, c, { style: 'fill:none;stroke:' + NET + ';stroke-width:5' });
      var weights = s('g', FILTER.map(function (row, a) { return s('g', row.map(function (w, b) { var x = 613 + b * 78, y = 175 + a * 78; return s('g', L.rect(x, y, 74, 74, { rx: 6, style: 'fill:var(--neck-soft);stroke:' + NET + ';stroke-width:2.5' }), mid(x + 37, y + 49, String(w).replace('-', '−'), 34, BOLD)); })); }));
      var mapped = s('g', L.rect(X2 + c, Y + c, 26 * c, 26 * c, { style: 'fill:var(--cell0)' }), out, hit);
      svg.append(L.type(0, -22, 'Convolution', 58, { style: BOLD + ';fill:' + NET }), d.g, win, mid(S / 2, Y + S + 44, '28 × 28 pixels', 28, '', 't-ink2'),
        s('g', { show: '1' }, weights, mid(728, 450, '9 weights,', 30, BOLD), mid(728, 488, 'the same everywhere', 30, BOLD), mapped, mid(X2 + S / 2, Y + S + 44, 'vertical edges', 28, '', 't-ink2'),
          Kit.arrow({ w: 5 }).set(522, 288, 594, 288), Kit.arrow({ w: 5 }).set(864, 288, 936, 288)),
        L.type(1456, 640, 'digit: MNIST', 20, { 'text-anchor': 'end', class: 't-muted' }));
      var REST = 11 * 26 + 12;
      function at(n) {
        var x = n % 26, y = Math.floor(n / 26);
        win.setAttribute('x', x * c); win.setAttribute('y', Y + y * c); hit.setAttribute('x', X2 + (x + 1) * c); hit.setAttribute('y', Y + (y + 1) * c);
      }
      function shown(n) { out.forEach(function (e, i) { e.style.opacity = i <= n ? 1 : 0; }); }
      return { step: function (i) {
        at(REST); shown(676);
        if (i === 1 && ctx.animate && ctx.forward) { shown(-1); ctx.run(4200, function (t) { var n = Math.min(675, Math.floor(t * 676)); at(n); shown(n); }, Kit.ease.linear, function () { at(REST); }); }
      } };
    }
  });

  // The same shuffle for a digit (784 columns, one per pixel) and for a row of sales data.
  L.scene({
    id: 'image-table', ch: Deck.chapter.image, title: 'An image as a table',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A digit and a row of sales data, first with the columns in order, then with the columns shuffled'), W = 668, XR = 788, S = 322, Y = -14, m = M5.day;
      var rand = L.rng(5), order = Digit.map(function (_, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }   // order[i]: new place of pixel i
      function picture(x) { return digit(x + (W - S) / 2, Y, S); }
      function strip(x) { return Digit.map(function (v, i) { return L.rect(x + i * W / 784, 352, W / 784 + .3, 44, { style: 'fill:' + grey(v) }); }); }
      var cells = [['weekday', L.weekday(m.weekday)], ['month', 'Oct'], ['to Christmas', String(m.toChristmas)], ['discount', m.ownDiscount + ' %'], ['sold', String(m.sales)]], NEW = [3, 0, 4, 2, 1], w = W / 5;
      function row(x) { return cells.map(function (c, k) { return s('g', L.rect(x + k * w, 488, w, 92, { style: 'fill:var(--bg);stroke:var(--ink2);stroke-width:2' }), mid(x + (k + .5) * w, 520, c[0], 20, '', 't-ink2'), mid(x + (k + .5) * w, 562, c[1], 34, BOLD)); }); }
      var left = picture(0), right = picture(XR), stripR = strip(XR), rowR = row(XR);
      function head(x, str) { return mid(x + W / 2, -40, str, 32, BOLD); }
      svg.append(head(0, 'columns in order'), left.g, s('g', strip(0)), L.type(0, 428, '784 columns, one per pixel', 24, { class: 't-ink2' }),
        s('g', { show: '1' }, row(0), L.type(0, 612, 'one day of sales', 24, { class: 't-ink2' })),
        s('g', { show: '2' }, L.line(728, -60, 728, 600, { class: 'g-tick' }), head(XR, 'columns shuffled'), right.g, s('g', stripR), rowR),
        L.type(1456, 640, 'digit: MNIST, sales: Walmart (M5)', 20, { 'text-anchor': 'end', class: 't-muted' }));
      function shift(t) {
        right.cells.forEach(function (e, i) { var n = order[i], c = right.c; e.setAttribute('transform', 'translate(' + (t * (n % 28 - i % 28) * c).toFixed(2) + ' ' + (t * (Math.floor(n / 28) - Math.floor(i / 28)) * c).toFixed(2) + ')'); });
        stripR.forEach(function (e, i) { e.setAttribute('transform', 'translate(' + (t * (order[i] - i) * W / 784).toFixed(2) + ' 0)'); });
        rowR.forEach(function (e, k) { e.setAttribute('transform', 'translate(' + (t * (NEW[k] - k) * w).toFixed(2) + ' 0)'); });
      }
      return { step: function (i) { shift(1); if (i === 2 && ctx.animate && ctx.forward) { shift(0); ctx.later(700, function () { ctx.run(2200, shift); }); } } };
    }
  });

  // Kegl 2013, section 3.2 (AdaBoost.MH, trees with 20 leaves, raw pixels); He et al. 2015, table 6 (ResNet-110).
  L.scene({
    id: 'image-errors', ch: Deck.chapter.image, title: 'Boosted trees on photos',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Wrong answers on CIFAR-10: boosted trees 39.1 percent, convolutional network 6.4 percent'), K = 25;
      svg.append(L.type(0, -22, 'Small photos, 10 classes', 46, { style: BOLD }), L.type(0, 22, 'wrong answers on CIFAR-10', 30, { class: 't-ink2' }));
      var bars = [['Boosted trees', 'on the raw pixels', 39.1, 'var(--k)'], ['Convolutional network', 'ResNet-110', 6.43, NET]].map(function (b, k) {
        var y = 120 + k * 220, bar = L.rect(0, y + 62, b[2] * K, 92, { rx: 8, style: 'fill:' + b[3] }), value = L.type(b[2] * K + 24, y + 128, b[2].toFixed(1) + ' %', 64, { style: BOLD });
        svg.append(L.type(0, y + 40, b[0], 38, { style: BOLD + ';fill:' + b[3] }), L.type(b[0].length * 19 + 14, y + 40, b[1], 28, { class: 't-ink2' }), bar, value);
        return [bar, value, b[2]];
      });
      svg.appendChild(L.type(0, 640, 'Boosted trees: AdaBoost.MH, Kégl 2013. ResNet: He et al. 2015', 20, { class: 't-muted' }));
      return { step: function () {
        function grow(t) { bars.forEach(function (b) { b[0].setAttribute('width', b[2] * K * t); b[1].setAttribute('x', b[2] * K * t + 24); }); }
        grow(1); if (ctx.animate && ctx.forward) ctx.run(1100, grow);
      } };
    }
  });
})();
