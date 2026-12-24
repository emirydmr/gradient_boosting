/* Ask a line: OLS for the number, logistic regression for the class, and why straight is not enough. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, ASK = 27, CX = 1270, BOLD = 'font-weight:700', SLATE = BOLD + ';fill:var(--bb)';
  Deck.divider('line', [['OLS', 'line-ols'], ['A straight border', 'line-border']]);
  function mid(y, str, size, style, cls) { return L.type(CX, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }

  L.scene({
    id: 'line-ols', ch: Deck.chapter.line, title: 'OLS',
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.ice(body, 'The OLS line through the forty days, with the gap of every day'), m = Shop.iceline(c.days), f = function (t) { return m.a + m.b * t; };
      var sticks = c.days.map(function (d) { var e = L.line(c.X(d.temp), c.Y(d.sales), c.X(d.temp), c.Y(f(d.temp)), { class: 'g-stick' }); c.layer.appendChild(e); return e; });
      var line = c.path('.plain'), y = c.Y(f(ASK)); line.setAttribute('d', c.level(f));
      c.svg.append(mid(50, 'OLS', 64, SLATE), mid(92, 'smallest squared gaps', 28, '', 't-ink2'),
        s('g', { show: '1' }, L.line(c.X(ASK), c.Y(0), c.X(ASK), y, { style: 'stroke:var(--bb);stroke-width:3;stroke-dasharray:3 9;stroke-linecap:round' }), s('circle', { cx: c.X(ASK), cy: y, r: 12, style: 'fill:var(--bb);stroke:var(--bg);stroke-width:3' }),
          mid(230, '27° →', 40, BOLD), mid(340, String(Math.round(f(ASK))), 110, SLATE)),
        s('g', { show: '2' }, mid(460, 'A line cannot bend.', 32, BOLD, 't-neg')));
      function grow(t) { sticks.forEach(function (e, i) { var d = c.days[i]; e.setAttribute('y2', c.Y(Kit.lerp(d.sales, f(d.temp), t))); e.style.visibility = t > 0 ? '' : 'hidden'; }); }
      return { step: function (i) {
        c.draw(line, 1); grow(1);
        if (i === 0 && ctx.animate && ctx.forward) { c.draw(line, 0); grow(0); ctx.later(500, function () { ctx.run(1200, function (t) { c.draw(line, t); }, Kit.ease.inOut, function () { ctx.run(800, grow); }); }); }
      } };
    }
  });

  L.scene({
    id: 'line-border', ch: Deck.chapter.line, title: 'A straight border',
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.guests(body, 'Logistic regression draws a straight border between ice cream and coffee'), m = Shop.guestline(c.rows), A = c.area;
      var at = function (hour) { return -(m.a + m.c * hour) / m.b; }, on = function (temp) { return -(m.a + m.b * temp) / m.c; };   // the border: chance one half
      var top = [at(A.h1), A.h1], right = [A.t1, on(A.t1)];   // it leaves the chart at the top and on the right
      if (top[0] < A.t0 || right[1] < A.h0) throw new Error('line-border: the border leaves the chart elsewhere');
      var areas = s('g.tween', c.paint([top, [A.t1, A.h1], right], 1), c.paint([[A.t0, A.h0], [A.t0, A.h1], top, right, [A.t1, A.h0]], 0)); c.back.appendChild(areas);
      var border = s('path.g-line.plain', { pathLength: 1, d: 'M' + c.X(top[0]) + ' ' + c.Y(top[1]) + 'L' + c.X(right[0]) + ' ' + c.Y(right[1]) }); c.layer.appendChild(border);
      var wrong = c.rows.filter(function (d) { return m.ask(d) !== d.ice; });
      c.svg.append(mid(50, 'logistic regression', 42, SLATE),
        s('g', { show: '1' }, c.guest(), mid(200, '33°, 11:00 →', 40, BOLD), L.order(m.ask(c.ask), CX, 300, 5)),
        s('g', { show: '2' }, wrong.map(function (d) { return s('circle', { cx: c.X(d.temp), cy: c.Y(d.hour), r: 21, class: 'g-wrong' }); }),
          mid(460, 'A line has no corners.', 32, BOLD, 't-neg'), mid(504, wrong.length + ' of ' + c.rows.length + ' wrong', 28, '', 't-neg')));
      return { step: function (i) {
        border.style.strokeDasharray = ''; areas.style.opacity = 1;
        if (i === 0 && ctx.animate && ctx.forward) {
          var draw = function (t) { border.style.strokeDasharray = t < 1 ? '1 1' : ''; border.style.strokeDashoffset = t < 1 ? 1 - t : ''; };
          draw(0); areas.style.opacity = 0; ctx.later(500, function () { ctx.run(1200, draw, Kit.ease.inOut, function () { areas.style.opacity = 1; }); });
        }
      } };
    }
  });
})();
