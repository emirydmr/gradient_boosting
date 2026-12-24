/* Opening: title, agenda, the method in one picture, regression and classification, and the two data sets of the talk. */
(function () {
  'use strict';
  var h = Kit.h, s = Kit.s, L = Deck.lib, CX = 1270;

  /** Scenes own the click count. The Markdown script supplies the speaker notes.
      `was`: the scene's old id, so old links (#/old/step) still open it.
      `slides`: one build shown as several slides, [{id, label, steps}] in order. Use it where a click shows a new
      picture instead of adding to the current one: every slide gets its own page, notes and PPTX/PDF picture (its last
      step), while the animation code stays one piece. def.id then names the group (CSS, js/lang-cn.js). */
  /** A fresh SVG id: a split scene builds once per slide, so fixed ids would repeat and url(#id) would hit a hidden copy. */
  var uidCount = 0;
  L.uid = function (base) { return base + '-' + (++uidCount); };
  L.scene = function (def) {
    var steps = Array.from({ length: def.stepCount }, function (_, i) { return def.stepTitles && def.stepTitles[i] ? { title: def.stepTitles[i] } : {}; });
    var slides = def.slides, was = def.was;
    delete def.stepCount; delete def.stepTitles; delete def.slides; delete def.was;
    if (!slides) { def.steps = steps; def.was = was ? { id: was, from: 0 } : null; Deck.add(def); return; }
    var from = 0;
    slides.forEach(function (slide) {
      var title = def.title;   // the heading in force at the slide's first click
      for (var k = from; k >= 0; k--) if (steps[k].title) { title = steps[k].title; break; }
      Deck.add(Object.assign({}, def, { id: slide.id, label: slide.label, group: def.id, from: from, title: title,
        steps: steps.slice(from, from + slide.steps), was: was ? { id: was, from: from } : null }));
      from += slide.steps;
    });
    if (from !== steps.length) throw new Error(def.id + ': its slides cover ' + from + ' of ' + steps.length + ' steps');
  };

  L.scene({
    id: 'title', ch: Deck.chapter.opening, title: 'Gradient Boosting', kind: 'cover',
    stepCount: 1,
    build: function (body) {
      body.appendChild(h('h1.title-main', { text: 'Gradient Boosting' }));
      body.appendChild(h('ul.title-by', { role: 'list' }, Deck.group.map(function (member) {
        return h('li', h('span', { text: member.name }), h('span.name-zh', { lang: 'zh-Hans', text: member.chinese }));
      })));
    }
  });

  L.scene({
    id: 'agenda', ch: Deck.chapter.opening, title: 'Agenda', kind: 'bare',
    stepCount: 1,
    build: function (body) {
      body.appendChild(h('div.agenda-title', { text: 'Agenda' }));
      body.appendChild(h('div.deck-page', { text: String(Deck.page('agenda')), 'aria-hidden': 'true' }));
      var rows = [];
      Deck.chapters.forEach(function (c, n) {
        if (!c.sections) return;
        var first = Deck.scenes.find(function (scene) { return scene.ch === n; });
        rows.push(h('div.agenda-row',
          h('div.agenda-ch', { text: 'Chapter ' + n }),
          h('div', h('div.agenda-name', { text: c.name }), c.sections.map(function (sec) { return h('div.agenda-sub', { text: sec[0] }); })),
          h('div.agenda-pages', h('b', { text: String(Deck.page(first.id)) }), c.sections.map(function (sec) { return h('span', { text: String(Deck.page(sec[1])) }); }))));
      });
      body.appendChild(h('div.agenda', rows));
    }
  });

  function mid(x, y, str, size, style, cls) { return L.type(x, y, str, size, { 'text-anchor': 'middle', style: style || '', class: cls || '' }); }
  var BOLD = 'font-weight:700';

  /** The day and the guest that stand for their data set on the next slides. */
  function sampleDay(days) { return days.findIndex(function (d) { return d.temp > 24; }); }
  function sampleGuest(rows) { return rows.findIndex(function (d) { return d.ice && d.temp > 25 && d.hour > 15; }); }
  function clock(hour) { var m = 15 * Math.round(hour * 4); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }   // to a quarter of an hour

  // The method in one picture, on the forty days of the regression slides, then the models of the talk in order.
  L.scene({
    id: 'opening-overview', ch: Deck.chapter.opening, title: 'Gradient boosting in one picture',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The same data with a model of 1, 2, 5 and 30 small trees'), days = Shop.icedays(40, 3), model = Shop.iceboost(days, 1, 30);
      var W = 316, H = 230, GAP = 64, TOP = 80;
      var panels = [1, 2, 5, 30].map(function (n, k) {
        var x0 = k * (W + GAP), X = function (t) { return x0 + W * (t - 6) / 30; }, Y = function (v) { return TOP + H * (1 - v / 210); }, d = '';
        for (var t = 6.5; t <= 35.5; t += .1) d += (d ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(model.at(t, n)).toFixed(1);
        return s('g.tween', days.map(function (e) { return s('circle', { cx: X(e.temp), cy: Y(e.sales), r: 4, class: 'g-dot', style: 'opacity:.45' }); }), s('path', { d: d, class: 'g-line' }),
          L.line(x0, TOP + H, x0 + W, TOP + H, { class: 'g-axis' }), mid(x0 + W / 2, TOP + H + 46, n + (n === 1 ? ' tree' : ' trees'), 32, BOLD));
      });
      var way = [['OLS', '', 130, '--bb'], ['Decision tree', '1984', 440, '--q'], ['Random forest', '2001', 810, '--q'], ['Gradient boosting', '2001', 1230, '--k']];
      svg.append(mid(728, -40, 'Gradient boosting', 50, BOLD + ';fill:var(--k)'), mid(728, 8, 'each new tree is trained on the remaining errors', 32, '', 't-ink2'), s('g', panels),
        s('g', { show: '1' }, way.map(function (w) { return [mid(w[2], 530, w[0], 40, BOLD + ';fill:var(' + w[3] + ')'), mid(w[2], 570, w[1], 26, '', 't-ink2')]; }), [245, 625, 1000].map(function (x) { return mid(x, 530, '→', 40, '', 't-muted'); })));
      return { step: function (i) {
        panels.forEach(function (e) { e.style.opacity = 1; });
        if (i === 0 && ctx.animate && ctx.forward) panels.forEach(function (e, k) { e.style.opacity = 0; ctx.later(500 + 900 * k, function () { e.style.opacity = 1; }); });
      } };
    }
  });

  L.scene({
    id: 'opening-tasks', ch: Deck.chapter.opening, title: 'Regression and classification',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Regression predicts a number, classification predicts a class'), A = 344, B = 1112;
      var days = Shop.icedays(40, 3), day = days[sampleDay(days)], rows = Shop.guests(10, 8, 3), guest = rows[sampleGuest(rows)];
      function examples(x, list) { return list.map(function (str, i) { return mid(x, 430 + i * 46, str, 32, '', 't-ink2'); }); }
      svg.append(
        mid(A, -10, 'Regression', 54, BOLD), mid(A, 40, 'predicts a number', 32, '', 't-ink2'), mid(A, 210, Math.round(day.temp) + '°  →  ' + day.sales, 66, BOLD), mid(A, 270, 'ice creams sold on one day', 28),
        s('g', { show: '1' }, L.line(728, -60, 728, 560, { class: 'g-tick' }), mid(B, -10, 'Classification', 54, BOLD), mid(B, 40, 'predicts a class', 32, '', 't-ink2'),
          mid(B - 60, 210, Math.round(guest.temp) + '°, ' + clock(guest.hour) + '  →', 66, BOLD), L.cone(B + 218, 186, 4.2), mid(B, 270, 'what one guest orders', 28)),
        s('g', { show: '2' }, examples(A, ['house prices', 'delivery times', 'electricity demand']), examples(B, ['spam filter', 'medical diagnosis', 'payment fraud'])));
      return {};
    }
  });

  /** Both charts start the same way: one example with its two guides, then all of them. */
  function introduce(c, ctx, marks, first, x, y) {
    var guide = 'stroke:var(--ink2);stroke-width:2.5;stroke-dasharray:3 8;stroke-linecap:round';
    var guides = s('g.tween', L.line(x, y, x, c.area.y + c.area.h, { style: guide }), L.line(x, y, c.area.x, y, { style: guide }));
    c.svg.insertBefore(guides, marks[0]);
    function show(n) { marks.forEach(function (e, i) { e.style.opacity = i < n || i === first ? 1 : 0; }); }
    return function (i) {
      show(i ? marks.length : 0); guides.style.opacity = i ? 0 : 1;
      if (i === 1 && ctx.animate && ctx.forward) { show(0); ctx.run(1800, function (t) { show(Math.round(t * marks.length)); }, Kit.ease.linear); }
    };
  }

  L.scene({
    id: 'opening-regression', ch: Deck.chapter.opening, title: 'Regression data: 40 days',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.ice(body, 'Forty days of an ice cream shop: temperature against ice creams sold');
      var first = sampleDay(c.days), d = c.days[first];
      c.svg.append(
        L.name('Regression', 'var(--ink)'),
        s('g', { show: '=0' }, mid(CX, 190, 'one day', 40, BOLD), mid(CX, 250, Math.round(d.temp) + '°, ' + d.sales + ' ice creams', 34)),
        s('g', { show: '1' }, mid(CX, 190, c.days.length + ' days', 40, BOLD), mid(CX, 250, 'sales against temperature', 30)));
      return { step: introduce(c, ctx, c.dots, first, c.X(d.temp), c.Y(d.sales)) };
    }
  });

  L.scene({
    id: 'opening-classification', ch: Deck.chapter.opening, title: 'Classification data: 80 guests',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.guests(body, 'Eighty guests: temperature and time of day, and whether they order ice cream or coffee');
      var first = sampleGuest(c.rows), d = c.rows[first];
      c.svg.append(
        L.name('Classification', 'var(--ink)'),
        s('g', { show: '=0' }, mid(CX, 190, 'one guest', 40, BOLD), mid(CX, 250, Math.round(d.temp) + '°, ' + clock(d.hour), 34), L.cone(CX, 330, 3)),
        s('g', { show: '1' }, mid(CX, 190, c.rows.length + ' guests', 40, BOLD), mid(CX, 250, 'ice cream or coffee', 30)));
      return { step: introduce(c, ctx, c.marks, first, c.X(d.temp), c.Y(d.hour)) };
    }
  });
})();
