/* Opening: title, agenda, the puzzle, and the two kinds of questions (a number, a class) with one picture each. */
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

  // One dot per team of the M5 accuracy competition; which dot is the winner is only a picture.
  L.scene({
    id: 'opening-teams', ch: Deck.chapter.opening, title: 'One student against thousands of teams',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, '5,507 dots, one per team, and one of them is the winner'), TEAMS = 5507, COLS = 137, STEP = 10.6, WIN = [96, 17], rows = [];
      for (var n = 0; n < TEAMS; n += COLS) {
        var d = ''; for (var k = 0; k < Math.min(COLS, TEAMS - n); k++) d += 'M' + (7 + k * STEP).toFixed(1) + ' ' + (4 + n / COLS * STEP).toFixed(1) + 'h.01';
        rows.push(s('path', { d: d, class: 'g-team' }));
      }
      var field = s('g.tween', rows), wx = 7 + WIN[0] * STEP, wy = 4 + WIN[1] * STEP;
      svg.append(mid(728, -62, 'How much will Walmart sell in the next 28 days?', 46, BOLD + ';word-spacing:.05em'), field,
        s('g', { show: '1' }, s('circle', { cx: wx, cy: wy, r: 26, style: 'fill:var(--bg)' }), s('circle', { cx: wx, cy: wy, r: 14, style: 'fill:var(--k)' })),
        mid(728, 506, '5,507 teams', 46, BOLD),
        s('g', { show: '1' }, s('circle', { cx: 366, cy: 566, r: 14, style: 'fill:var(--k)' }), L.type(396, 580, 'The winner: an undergraduate student', 40, { style: BOLD + ';word-spacing:.05em' })),
        L.type(1456, 640, 'M5 competition, 2020', 18, { 'text-anchor': 'end', class: 't-muted' }));
      function show(k) { rows.forEach(function (e, i) { e.style.opacity = i < k ? 1 : 0; }); }
      return { step: function (i) {
        show(rows.length); field.style.opacity = i ? .22 : 1;
        if (i === 0 && ctx.animate && ctx.forward) { show(0); ctx.later(900, function () { ctx.run(2200, function (t) { show(Math.round(t * rows.length)); }, Kit.ease.linear); }); }
      } };
    }
  });

  L.scene({
    id: 'opening-questions', ch: Deck.chapter.opening, title: 'Two kinds of questions',
    stepCount: 4,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'How many ice creams: a number, regression. Ice cream or coffee: a class, classification'), A = 344, B = 1112;
      function examples(x, list) { return list.map(function (str, i) { return mid(x, 502 + i * 44, str, 30, '', 't-ink2'); }); }
      svg.append(
        mid(A, -20, 'How many ice creams?', 50, BOLD), L.cone(A - 74, 146, 7.5), mid(A + 78, 182, '× ?', 100, BOLD),
        s('g', { show: '1' }, mid(B, -20, 'Ice cream or coffee?', 50, BOLD), L.cone(B - 138, 146, 7.5), mid(B - 4, 168, 'or', 44, '', 't-ink2'), L.cup(B + 140, 158, 7.5, true)),
        s('g', { show: '2' }, L.line(728, -60, 728, 610, { class: 'g-tick' }), mid(A, 368, 'Regression', 50, BOLD), mid(A, 414, 'the answer is a number', 30), mid(B, 368, 'Classification', 50, BOLD), mid(B, 414, 'the answer is a class', 30)),
        s('g', { show: '3' }, examples(A, ['house price', 'delivery time', 'electricity demand']), examples(B, ['spam or not', 'which disease', 'fraud or not'])));
      return {};
    }
  });

  /** Both charts start the same way: one example with its two guides, then all of them, then the question. */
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
    id: 'opening-number', ch: Deck.chapter.opening, title: 'Regression: how many?',
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.ice(body, 'Forty days of an ice cream shop: temperature against ice creams sold'), ASK = 27;
      var first = c.days.findIndex(function (d) { return d.temp > 24; }), d = c.days[first];
      c.svg.append(
        s('g', { show: '=0' }, mid(CX, 190, 'One day', 40, BOLD), mid(CX, 250, Math.round(d.temp) + '°, ' + d.sales + ' ice creams', 34)),
        s('g', { show: '=1' }, mid(CX, 190, c.days.length + ' days', 40, BOLD)),
        s('g', { show: '2' }, L.line(c.X(ASK), c.Y(0), c.X(ASK), c.area.y + 10, { style: 'stroke:var(--ink);stroke-width:3;stroke-dasharray:3 9;stroke-linecap:round' }), mid(CX, 190, 'Tomorrow: 27°', 40, BOLD), mid(CX, 330, '?', 130, BOLD)));
      return { step: introduce(c, ctx, c.dots, first, c.X(d.temp), c.Y(d.sales)) };
    }
  });

  L.scene({
    id: 'opening-class', ch: Deck.chapter.opening, title: 'Classification: which one?',
    stepCount: 3,
    build: function (body, ctx) {
      var c = L.guests(body, 'Eighty guests: temperature and time of day, and whether they order ice cream or coffee');
      var first = c.rows.findIndex(function (d) { return d.ice && d.temp > 25 && d.hour > 15; }), d = c.rows[first], m = 15 * Math.round(d.hour * 4);   // the time to a quarter of an hour
      c.svg.append(
        s('g', { show: '=0' }, mid(CX, 190, 'One guest', 40, BOLD), mid(CX, 250, Math.round(d.temp) + '°, ' + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), 34), L.cone(CX, 330, 3)),
        s('g', { show: '=1' }, mid(CX, 190, c.rows.length + ' guests', 40, BOLD)),
        s('g', { show: '2' }, c.guest(), mid(CX, 190, 'New guest: 33°, 11:00', 36, BOLD), L.cone(CX - 80, 290, 3.6), mid(CX, 302, 'or', 34, '', 't-ink2'), L.cup(CX + 82, 294, 3.6), mid(CX, 440, '?', 110, BOLD)));
      return { step: introduce(c, ctx, c.marks, first, c.X(d.temp), c.Y(d.hour)) };
    }
  });
})();
