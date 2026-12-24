/* Linear models on the sales data: OLS, multiple linear regression, quadratic regression, and where each of them fails. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', SLATE = BOLD + ';fill:var(--bb)', ASK = 50;
  Deck.sections('line', [['OLS', 'line-ols'], ['Multiple linear regression', 'line-multiple'], ['Quadratic regression', 'line-quadratic']]);
  function mid(y, str, size, style, cls) { return L.type(CX, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function real(rows) { return rows.filter(function (d) { return d.week === ASK; }).map(function (d) { return Math.round(d.sales); }).join(' and '); }
  /** The prediction for week 50 next to what the store really sold. */
  function compare(c, f, y) {
    return s('g', { show: '1' }, s('circle', { cx: c.X(ASK), cy: c.Y(f({ week: ASK })), r: 12, style: 'fill:var(--bb);stroke:var(--bg);stroke-width:3' }),
      mid(y, 'week ' + ASK, 32, BOLD), mid(y + 60, 'predicted: ' + Math.round(f({ week: ASK })), 36, SLATE), mid(y + 110, 'real: ' + real(c.rows), 36, BOLD));
  }
  /** Draws the line first, then the red errors. */
  function appear(c, ctx, line, gaps, f) {
    function grow(t) { gaps.set(function (d) { return Kit.lerp(d.sales, f(d), t); }); }
    return function (i) {
      c.draw(line, 1); grow(1);
      if (i === 0 && ctx.animate && ctx.forward) { c.draw(line, 0); grow(0); ctx.later(500, function () { ctx.run(1200, function (t) { c.draw(line, t); }, Kit.ease.inOut, function () { ctx.run(800, grow); }); }); }
    };
  }

  L.scene({
    id: 'line-ols', ch: Deck.chapter.line, title: 'OLS',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.sales(body, 'The OLS line through the weekly sales, with the error of every week'), f = Store.ols(c.rows), gaps = c.gaps(), line = c.path('.plain');
      line.setAttribute('d', c.level(function (w) { return f({ week: w }); }));
      c.svg.append(L.name('OLS', 'var(--bb)'), mid(64, 'smallest sum of squared errors', 28, '', 't-ink2'), mid(150, 'sales = a + b · week', 30), compare(c, f, 260));
      return { step: appear(c, ctx, line, gaps, f) };
    }
  });

  // More weeks of the same store, this time with a promotion. The model shifts the line by the same amount in every week.
  L.scene({
    id: 'line-multiple', ch: Deck.chapter.line, title: 'Multiple linear regression',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.sales(body, 'Two inputs, week and promotion: two parallel lines', 150), promos = L.promos(), f = Store.multiple(c.rows.concat(promos)), gaps = c.gaps(promos);
      var low = c.path('.plain'), high = c.path('.plain');
      low.setAttribute('d', c.level(function (w) { return f({ week: w, promo: 0 }); })); high.setAttribute('d', c.level(function (w) { return f({ week: w, promo: 1 }); })); high.style.stroke = 'var(--z)';
      c.dots.forEach(function (e) { e.style.opacity = .3; });
      var extra = s('g.tween', promos.map(function (d) { return s('circle', { cx: c.X(d.week), cy: c.Y(d.sales), r: 7, style: 'fill:var(--z)' }); })); c.svg.appendChild(extra);
      function sign(v) { return '+' + Math.round(v); }
      c.svg.append(L.name('Multiple linear regression', 'var(--bb)', 34), mid(80, 'sales = a + b · week', 30), mid(120, '+ c · promotion', 30, 'fill:var(--z);font-weight:700'),
        mid(230, 'effect of a promotion', 30, BOLD), mid(280, 'model: ' + sign(f.coef[2]) + ' in every week', 32, SLATE),
        s('g', { show: '1' }, mid(350, 'real: ' + sign(Store.bonus(20)) + ' in most weeks', 32, BOLD), mid(396, sign(Store.bonus(50)) + ' before Christmas', 32, BOLD)));
      return { step: function (i) {
        c.draw(low, 1); c.draw(high, 1); extra.style.opacity = 1; gaps.set(i ? f : function (d) { return d.sales; });
        if (!ctx.animate || !ctx.forward) return;
        if (i === 0) { c.draw(low, 0); c.draw(high, 0); extra.style.opacity = 0; ctx.later(500, function () { extra.style.opacity = 1; }); ctx.later(1300, function () { ctx.run(1300, function (t) { c.draw(low, t); c.draw(high, t); }); }); }
        else { ctx.run(900, function (t) { gaps.set(function (d) { return Kit.lerp(d.sales, f(d), t); }); }); }
      } };
    }
  });

  L.scene({
    id: 'line-quadratic', ch: Deck.chapter.line, title: 'Quadratic regression',
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.sales(body, 'A parabola through the weekly sales, with the error of every week'), f = Store.quadratic(c.rows), gaps = c.gaps(), line = c.path('.plain'), K = Spam.inputs;
      line.setAttribute('d', c.level(function (w) { return f({ week: w }); }));
      c.svg.append(L.name('Quadratic regression', 'var(--bb)', 38), mid(80, 'sales = a + b · week', 30), mid(120, '+ c · week²', 30, SLATE), compare(c, f, 230),
        s('g', { show: '2' }, mid(440, 'with ' + K + ' inputs', 32, BOLD), mid(486, (K * (K + 1) / 2).toLocaleString('en-US') + ' quadratic terms', 32, BOLD)));
      return { step: appear(c, ctx, line, gaps, f) };
    }
  });
})();
