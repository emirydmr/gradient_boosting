/* Linear models on the sales data: OLS, multiple linear regression, quadratic regression, and where each of them fails. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, CX = 1270, BOLD = 'font-weight:700', SLATE = BOLD + ';fill:var(--bb)', ASK = 50;
  Deck.sections('line', [['OLS', 'line-ols'], ['Multiple linear regression', 'line-multiple'], ['Quadratic regression', 'line-quadratic'], ['Many features', 'line-features']]);
  function mid(y, str, size, style, cls) { return L.type(CX, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  function real(rows) { return rows.filter(function (d) { return d.week === ASK; }).map(function (d) { return Math.round(d.sales); }).join(' and '); }
  // ---- Tables in the right column ------------------------------------------------------------------------------------------
  var LEFT = 1064, RIGHT = 1456;
  function fixed(v, digits) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(digits); }
  /** Decimals that show `n` significant digits of a standard error; the coefficient gets the same number. */
  function decimals(se, n) { return Math.max(0, n - 1 - Math.floor(Math.log10(se))); }
  /** Heads over right-aligned columns that end at `at`, a line, then the rows: [label, values, style]; an empty value reads "left out". */
  function table(y, left, at, heads, rows) {
    return s('g', heads.map(function (t, k) { return L.type(k ? at[k - 1] : left, y, t, 22, { 'text-anchor': k ? 'end' : 'start', class: 't-ink2' }); }), L.line(left, y + 13, RIGHT, y + 13, { class: 'g-axis' }),
      rows.map(function (row, i) {
        return s('g', L.type(left, y + 52 + 42 * i, row[0], 28, { style: row[2] || '' }), row[1].map(function (v, k) { return v ? L.type(at[k], y + 52 + 42 * i, v, 28, { 'text-anchor': 'end', style: BOLD + ';' + (row[2] || '') }) : L.type(at[k], y + 52 + 42 * i, 'left out', 26, { 'text-anchor': 'end', class: 't-muted' }); }));
      }));
  }
  /** What the regression learned: every coefficient with its standard error, then the residual standard error. */
  function learned(y, f, names, styles) {
    var end = y + 52 + 42 * names.length;
    return s('g', table(y, LEFT, [1330, RIGHT], ['', 'coefficient', 'std. error'], names.map(function (name, k) {
      var d = decimals(f.se[k], 2); return [name, [fixed(f.coef[k], d), fixed(f.se[k], d)], (styles || [])[k]];
    })), L.line(LEFT, end - 26, RIGHT, end - 26, { class: 'g-tick' }), L.type(LEFT, end + 6, 'residual standard error', 24, { style: 'fill:var(--neg)' }), L.type(RIGHT, end + 6, fixed(f.sigma, 1), 28, { 'text-anchor': 'end', style: BOLD + ';fill:var(--neg)' }));
  }
  /** The prediction for week 50 next to what the store really sold. */
  function compare(c, f, y) {
    return s('g', { show: '1' }, s('circle', { cx: c.X(ASK), cy: c.Y(f({ week: ASK })), r: 12, style: 'fill:var(--bb);stroke:var(--bg);stroke-width:3' }),
      table(y, LEFT, [1270, RIGHT], ['', 'predicted', 'real'], [['week ' + ASK, [String(Math.round(f({ week: ASK }))), real(c.rows)]]]));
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
      c.svg.append(L.name('OLS', 'var(--bb)'), mid(64, 'smallest sum of squared errors', 28, '', 't-ink2'), mid(140, 'sales = b₀ + b₁ · week', 30), learned(206, f, ['b₀', 'b₁  week']), compare(c, f, 430));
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
      var TEAL = 'fill:var(--z)', effect = '+' + fixed(f.coef[2], 1), x0 = c.X(46.5), x1 = c.X(51.5);
      c.svg.insertBefore(s('g', { show: '1' }, L.rect(x0, c.Y(150), x1 - x0, c.Y(0) - c.Y(150), { style: 'fill:var(--z);opacity:.12' }), L.type(x0 - 12, c.Y(133), 'before Christmas', 24, { 'text-anchor': 'end', style: BOLD + ';' + TEAL })), c.layer);
      c.svg.append(L.name('Multiple linear regression', 'var(--bb)', 32), mid(76, 'sales = b₀ + b₁ · week', 30), mid(116, '+ b₂ · promotion', 30, BOLD + ';' + TEAL),
        learned(176, f, ['b₀', 'b₁  week', 'b₂  promotion'], ['', '', TEAL]),
        s('g', { show: '1' }, L.type(LEFT, 438, 'effect of a promotion', 28, { style: BOLD }), table(478, LEFT, [1270, RIGHT], ['', 'most weeks', 'before Christmas'], [['model', [effect, effect], TEAL], ['real', ['+' + Store.bonus(20), '+' + Store.bonus(50)]]])));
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
      c.svg.append(L.name('Quadratic regression', 'var(--bb)', 38), mid(76, 'sales = b₀ + b₁ · week', 30), mid(116, '+ b₂ · week²', 30, SLATE),
        learned(176, f, ['b₀', 'b₁  week', 'b₂  week²'], ['', '', 'fill:var(--bb)']), compare(c, f, 428),
        s('g', { show: '2' }, L.type(LEFT, 562, K + ' inputs: ' + (K * (K + 1) / 2).toLocaleString('en-US') + ' quadratic terms', 26, { style: BOLD })));
      return { step: appear(c, ctx, line, gaps, f) };
    }
  });

  // The features of the data set slide. Red: pairs that say almost the same (correlation computed on the daily data). The table shows what
  // that does to the coefficients: the regression with all ten features, and the one with one feature of each group.
  L.scene({
    id: 'line-features', ch: Deck.chapter.line, title: 'Multiple linear regression with many features',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'The features of the sales data; strongly correlated features are connected, and only one of each group stays in the regression'), rows = L.days();
      var AT = { month: [170, 0], week: [610, 0], toChristmas: [390, 170], weekday: [170, 310], weekend: [610, 310], discount: [170, 440], promotion: [610, 440], day: [130, 580], temperature: [390, 580], holiday: [680, 580] };
      var PAIRS = [['month', 'week'], ['month', 'toChristmas'], ['week', 'toChristmas'], ['weekday', 'weekend'], ['discount', 'promotion']], OUT = ['week', 'month', 'weekend', 'promotion'];
      function chip(key) { var p = AT[key], w = L.column(key).length * 14 + 60; return s('g', L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 32, style: 'fill:var(--bg)' }), s('g.tween', L.rect(p[0] - w / 2, p[1] - 32, w, 64, { rx: 32, class: 'g-node' }), L.type(p[0], p[1] + 10, L.column(key), 30, { 'text-anchor': 'middle' }))); }
      svg.append(s('g', PAIRS.map(function (k) {
        var a = AT[k[0]], b = AT[k[1]], r = Store.correlation(rows, k[0], k[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        return s('g', L.line(a[0], a[1], b[0], b[1], { style: 'stroke:var(--neg);stroke-width:' + (10 * Math.abs(r)).toFixed(1) + ';opacity:.55' }), L.rect(x - 48, y - 20, 96, 40, { rx: 8, style: 'fill:var(--bg)' }), L.type(x, y + 9, (r < 0 ? '−' : '') + Math.abs(r).toFixed(2), 26, { 'text-anchor': 'middle', class: 't-neg', style: BOLD }));
      })));
      var chips = {}; Object.keys(AT).forEach(function (key) { chips[key] = chip(key); svg.appendChild(chips[key]); });
      var KEYS = Object.keys(AT), KEEP = KEYS.filter(function (k) { return OUT.indexOf(k) < 0; }), all = Store.regression(rows, KEYS), few = Store.regression(rows, KEEP), X = 880;
      /** In dollars per day (the data are in thousand dollars). */
      function value(f, keys, key) { var k = keys.indexOf(key) + 1, d = f.se[k] < .01 ? 1 : 0; return k ? fixed(1000 * f.coef[k], d) + ' ± ' + fixed(1000 * f.se[k], d) : ''; }
      svg.append(L.type(X, 20, 'Multiple linear regression', 34, { style: SLATE }), L.type(X, 72, 'red: correlation', 28, { style: BOLD + ';fill:var(--neg)' }), L.type(X, 108, 'the features say almost the same', 26, { class: 't-ink2' }),
        s('g', { show: '1' }, table(186, X, [1246, RIGHT], ['', 'all features', 'one of each group'], ['month', 'week', 'toChristmas', 'weekday', 'weekend', 'discount', 'promotion'].map(function (key) {
          return [L.column(key), [value(all, KEYS, key), value(few, KEEP, key)]];
        })), L.type(X, 546, 'coefficient ± standard error, dollars per day', 24, { class: 't-ink2' })), L.type(1456, 616, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      return { step: function (i) { OUT.forEach(function (key) { chips[key].lastChild.style.opacity = i ? .3 : 1; }); } };
    }
  });
})();
