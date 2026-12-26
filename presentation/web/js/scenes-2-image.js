/* Images: neighbouring pixels and convolutions next to the columns of a table, boosted trees on raw pixels. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, BOLD = 'font-weight:700', NET = 'var(--neck)';
  Deck.sections('image', [['Images and tables', 'image-convolution'], ['An image as a table', 'image-table'], ['Boosted trees on photos', 'image-errors']]);
  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function grey(v) { return 'color-mix(in srgb, var(--ink) ' + (100 * v / 255).toFixed(0) + '%, var(--cell0))'; }
  /** The digit as 784 squares; at(i): column and row of pixel i. */
  function digit(x, y, size) {
    var c = size / 28, cells = Digit.map(function (v, i) { return L.rect(x + (i % 28) * c, y + Math.floor(i / 28) * c, c + .4, c + .4, { style: 'fill:' + grey(v) }); });
    return { g: s('g', cells), cells: cells, c: c };
  }

  var FILTER = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];   // vertical edges
  /** What the filter finds in a picture of 28 x 28 pixels: 26 x 26 values. */
  function edges(pixels) {
    var out = [];
    for (var r = 0; r < 26; r++) for (var q = 0; q < 26; q++) { var sum = 0; FILTER.forEach(function (row, a) { row.forEach(function (w, b) { sum += w * pixels[(r + a) * 28 + q + b]; }); }); out.push(Math.abs(sum)); }
    return out;
  }
  /** A fixed shuffle of the 784 pixels: order[i] is the new place of pixel i. */
  function shuffled() {
    var rand = L.rng(5), order = Digit.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    return order;
  }

  // Two parts with a line between them: above the picture and the filter, below a row of the table and a real question of the worked example (last question of tree 7, js/m5-data.js).
  // The last click shuffles the pixels and the columns: the filter finds only noise, the tree gives the same answer.
  L.scene({
    id: 'image-convolution', ch: Deck.chapter.image, title: 'Neighbouring pixels and columns of a table',
    stepCount: 4,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Above, a filter of 3 by 3 weights finds the vertical edges of a handwritten digit. Below, a decision tree asks for the weekday in a row of a table. After shuffling the pixels and the columns the filter finds only noise, and the tree gives the same answer');
      var S = 300, MID = 776, IN = 361, OUT = 1191, X1 = IN - S / 2, X2 = OUT - S / 2,   // three columns: input, method, result
        m = M5.day, d = digit(X1, 0, S), c = d.c, order = shuffled(), mixed = [];
      order.forEach(function (n, i) { mixed[n] = Digit[i]; });
      var MAPS = [edges(Digit), edges(mixed)], MAX = Math.max.apply(null, MAPS[0].concat(MAPS[1]));
      var out = MAPS[0].map(function (_, i) { return L.rect(X2 + (1 + i % 26) * c, (1 + Math.floor(i / 26)) * c, c + .4, c + .4); });
      var win = L.rect(0, 0, 3 * c, 3 * c, { rx: 3, style: 'fill:none;stroke:' + NET + ';stroke-width:5' }), hit = L.rect(0, 0, c, c, { style: 'fill:none;stroke:' + NET + ';stroke-width:4' });
      var weights = s('g', FILTER.map(function (row, a) { return s('g', row.map(function (w, b) { var x = MID - 102 + b * 69, y = 8 + a * 69; return s('g', L.rect(x, y, 66, 66, { rx: 6, style: 'fill:var(--neck-soft);stroke:' + NET + ';stroke-width:2.5' }), mid(x + 33, y + 44, String(w).replace('-', '−'), 31, BOLD)); })); }));
      var found = [s('g.tween', mid(OUT, 336, 'vertical edges', 30, BOLD)), s('g.tween', mid(OUT, 336, 'only noise', 30, BOLD))];
      function task(y, str) { var e = mid(0, 0, str, 31, BOLD, 't-ink2'); e.setAttribute('transform', 'translate(24 ' + y + ') rotate(-90)'); return e; }
      svg.append(task(S / 2, 'Image classification'), d.g, win, mid(IN, 336, '28 × 28 pixels', 26, '', 't-ink2'),
        s('g', { show: '1' }, mid(MID, -24, 'Convolution', 46, BOLD + ';fill:' + NET), weights, mid(MID, 256, '9 weights,', 26, BOLD), mid(MID, 290, 'the same everywhere', 26, BOLD), L.rect(X2 + c, c, 26 * c, 26 * c, { style: 'fill:var(--cell0)' }), out, hit, found,
          Kit.arrow({ w: 5 }).set(X1 + S + 20, 110, MID - 120, 110), Kit.arrow({ w: 5 }).set(MID + 122, 110, X2 - 8, 110)));

      var q = M5.trees[6]; while (q.no) { var next = m[M5.keys[q.f]] <= q.t ? q.yes : q.no; if (!next.no) break; q = next; }
      var TOP = 456, H = 100, w = 134, LEFT = IN - 2 * w, LOW = TOP + H + 36, NEW = [2, 0, 3, 1], cells = [['weekday', L.weekday(m.weekday)], ['month', 'Oct'], ['to Christmas', String(m.toChristmas)], ['discount', m.ownDiscount + ' %']];
      var row = cells.map(function (e, k) { return s('g', L.rect(LEFT + k * w, TOP, w, H, { style: 'fill:var(--bg);stroke:var(--ink2);stroke-width:2' }), mid(LEFT + (k + .5) * w, TOP + 36, e[0], 21, '', 't-ink2'), mid(LEFT + (k + .5) * w, TOP + 79, e[1], 34, BOLD)); });
      var frame = L.rect(LEFT, TOP, w, H, { style: 'fill:none;stroke:var(--k);stroke-width:6' }), wire = s('path', { style: 'fill:none;stroke:var(--k);stroke-width:5;stroke-linejoin:round' }), tip = Kit.arrow({ w: 5, color: 'var(--k)' }).set(MID, LOW, MID, TOP + H + 4);
      var same = s('g.tween', mid(OUT, LOW + 4, 'same answer', 30, BOLD));
      svg.appendChild(s('g', { show: '2' }, L.line(0, 370, 1456, 370, { style: 'stroke:var(--ink);stroke-width:2.5' }), task(TOP + H / 2 - 4, 'Sales prediction'), mid(MID, 428, 'Decision tree', 46, BOLD + ';fill:var(--k)'), wire, tip, row.slice(1), row[0], frame,
        L.rect(MID - 112, TOP, 224, H, { rx: 12, style: 'fill:var(--bg);stroke:var(--ink);stroke-width:3' }), mid(MID, TOP + 43, 'Friday or', 34, BOLD), mid(MID, TOP + 80, 'Saturday?', 34, BOLD),
        Kit.arrow({ w: 5 }).set(MID + 124, TOP + H / 2, OUT - 120, TOP + H / 2), mid((MID + OUT) / 2, TOP + H / 2 - 16, 'yes', 24, '', 't-ink2'),
        L.rect(OUT - 112, TOP, 224, H, { rx: 10, style: 'fill:var(--k)' }), mid(OUT, TOP + 63, '+' + q.yes.v.toFixed(1) + ' units', 38, BOLD + ';fill:#fff'), same));
      svg.appendChild(L.type(0, 650, 'digit: MNIST, sales: Walmart (M5)', 20, { class: 't-muted' }));

      var REST = 11 * 26 + 12;
      function at(n) {
        var x = n % 26, y = Math.floor(n / 26);
        win.setAttribute('x', X1 + x * c); win.setAttribute('y', y * c); hit.setAttribute('x', X2 + (x + 1) * c); hit.setAttribute('y', (y + 1) * c);
      }
      function paint(map) { out.forEach(function (e, i) { e.style.fill = 'color-mix(in srgb, ' + NET + ' ' + (100 * MAPS[map][i] / MAX).toFixed(0) + '%, var(--cell0))'; }); }
      function shown(n) { out.forEach(function (e, i) { e.style.opacity = i <= n ? 1 : 0; }); }
      function scan(dur, done) { ctx.run(dur, function (t) { var n = Math.min(675, Math.floor(t * 676)); at(n); shown(n); }, Kit.ease.linear, function () { at(REST); shown(676); if (done) done(); }); }
      /** t = 0: pixels and columns in order, t = 1: shuffled. */
      function mix(t) {
        d.cells.forEach(function (e, i) { var n = order[i]; e.setAttribute('transform', 'translate(' + (t * (n % 28 - i % 28) * c).toFixed(2) + ' ' + (t * (Math.floor(n / 28) - Math.floor(i / 28)) * c).toFixed(2) + ')'); });
        row.forEach(function (e, k) { e.setAttribute('transform', 'translate(' + (t * (NEW[k] - k) * w).toFixed(2) + ' 0)'); });
        var x = t * NEW[0] * w; frame.setAttribute('transform', 'translate(' + x.toFixed(2) + ' 0)');
        wire.setAttribute('d', 'M' + (LEFT + x + w / 2).toFixed(1) + ' ' + (TOP + H) + 'V' + LOW + 'H' + MID + 'V' + (TOP + H + 22));
      }
      function say(noise) { found[0].style.opacity = noise ? 0 : 1; found[1].style.opacity = noise; same.style.opacity = noise; }
      return { step: function (i) {
        var last = i === 3 ? 1 : 0;
        at(REST); shown(676); paint(last); mix(last); say(last);
        if (!ctx.animate || !ctx.forward) return;
        if (i === 1) { shown(-1); scan(4200); }
        if (last) {
          mix(0); paint(0); say(0); found[0].style.opacity = 0;
          ctx.later(300, function () { shown(-1); ctx.run(2200, mix, Kit.ease.inOut, function () { ctx.later(200, function () { paint(1); same.style.opacity = 1; scan(2600, function () { found[1].style.opacity = 1; }); }); }); });
        }
      } };
    }
  });

  // Hidden, its shuffle is now on the slide before: a digit as 784 columns, one per pixel, next to a row of sales data.
  L.scene({
    id: 'image-table', ch: Deck.chapter.image, title: 'An image as a table',
    stepCount: 3,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'A digit and a row of sales data, first with the columns in order, then with the columns shuffled'), W = 668, XR = 788, S = 322, Y = -14, m = M5.day;
      var order = shuffled();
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

  // Bertsimas et al. 2024, table 10 (XGBoost with grid search, accuracy 55.41 %); He et al. 2015, table 6 (ResNet-110).
  L.scene({
    id: 'image-errors', ch: Deck.chapter.image, title: 'Boosted trees on photos',
    stepCount: 1,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'Wrong answers on CIFAR-10: XGBoost 44.6 percent, convolutional network 6.4 percent'), K = 25;
      svg.append(L.type(0, -22, 'Small photos, 10 classes', 46, { style: BOLD }), L.type(0, 22, 'wrong answers on CIFAR-10', 30, { class: 't-ink2' }));
      var bars = [['XGBoost', 'on the pixels', 100 - 55.41, 'var(--k)', 164], ['Convolutional network', 'ResNet-110', 6.43, NET, 413]].map(function (b, k) {
        var y = 120 + k * 220, bar = L.rect(0, y + 62, b[2] * K, 92, { rx: 8, style: 'fill:' + b[3] }), value = L.type(b[2] * K + 24, y + 128, b[2].toFixed(1) + ' %', 64, { style: BOLD });
        svg.append(L.type(0, y + 40, b[0], 38, { style: BOLD + ';fill:' + b[3] }), L.type(b[4], y + 40, b[1], 28, { class: 't-ink2' }), bar, value);
        return [bar, value, b[2]];
      });
      svg.appendChild(L.type(0, 640, 'XGBoost: Bertsimas et al. 2024. ResNet: He et al. 2015', 20, { class: 't-muted' }));
      return { step: function () {
        function grow(t) { bars.forEach(function (b) { b[0].setAttribute('width', b[2] * K * t); b[1].setAttribute('x', b[2] * K * t + 24); }); }
        grow(1); if (ctx.animate && ctx.forward) ctx.run(1100, grow);
      } };
    }
  });
})();
