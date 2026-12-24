/* Opening: title, agenda, regression and classification, and the sales data. */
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
  var BOLD = 'font-weight:700', BLUE = BOLD + ';fill:var(--q)';

  L.scene({
    id: 'opening-tasks', ch: Deck.chapter.opening, title: 'Regression and classification',
    stepCount: 2,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Regression predicts a number, classification predicts a class'), A = 344, B = 1112;
      function examples(x, list) { return list.map(function (str, i) { return mid(x, 430 + i * 46, str, 32, '', 't-ink2'); }); }
      svg.append(
        mid(A, -10, 'Regression', 54, BOLD), mid(A, 40, 'predicts a number', 32, '', 't-ink2'), mid(A, 210, 'week 50  →  ' + Math.round(L.weeks().filter(function (d) { return d.week === 50; })[0].sales), 66, BOLD), mid(A, 270, 'sales of a store, thousand $', 28),
        s('g', L.line(728, -60, 728, 560, { class: 'g-tick' }), mid(B, -10, 'Classification', 54, BOLD), mid(B, 40, 'predicts a class', 32, '', 't-ink2'),
          L.mail(B - 140, 188, 2.2, true), mid(B + 70, 210, '→  spam', 66, BOLD), mid(B, 270, 'spam filter for e-mails', 28)),
        s('g', { show: '1' }, examples(A, ['house prices', 'delivery times', 'electricity demand']), examples(B, ['payment fraud', 'medical diagnosis', 'customer churn'])));
      return {};
    }
  });

  // Three days of the made-up store as a table, then what follows from one of them.
  L.scene({
    id: 'opening-dataset', ch: Deck.chapter.opening, title: 'A sales data set',
    stepCount: 3,
    build: function (body) {
      var svg = L.full(body, 1456, 656, 'Three rows of a sales data set and the features that follow from the date and from the other columns');
      var all = L.days(), at = all.findIndex(function (d) { return d.date === '2025-12-12'; }), d = all[at], X = [0, 380, 700, 960, 1456];
      function row(y, cells, style, cls) { return s('g', cells.map(function (c, k) { return L.type(X[k], y, c, 32, { 'text-anchor': k === 4 ? 'end' : 'start', style: style || '', class: cls || '' }); })); }
      function yes(v) { return v ? 'yes' : 'no'; }
      svg.append(L.type(0, -28, 'Sales data set', 46, { style: BOLD }), row(48, ['date', 'temperature', 'discount', 'public holiday', 'sales, thousand $'], '', 't-ink2'), L.line(0, 68, 1456, 68, { class: 'g-axis' }),
        L.rect(-16, 134, 1488, 58, { rx: 8, show: '1', style: 'fill:var(--q-soft)' }),
        all.slice(at - 1, at + 2).map(function (e, k) { return row(116 + 58 * k, [e.date, String(e.temperature).replace('-', '−') + ' °C', e.discount + ' %', yes(e.holiday), e.sales.toFixed(1)], k === 1 ? BOLD : ''); }).reduce(function (g, e) { g.appendChild(e); return g; }, s('g')));
      function features(y, head, list, show) {
        return s('g', { show: show }, L.type(0, y, head, 28, { style: BLUE }), list.map(function (f, k) {
          var x = k * 210, w = 196;
          return s('g', L.rect(x, y + 22, w, 92, { rx: 10, style: 'fill:none;stroke:var(--q);stroke-width:2.5' }), mid(x + w / 2, y + 58, f[0], 22, '', 't-ink2'), mid(x + w / 2, y + 97, f[1], 32, BOLD));
        }));
      }
      var month = all.slice(at - 28, at).reduce(function (a, e) { return a + e.sales; }, 0) / 28;
      svg.append(features(322, 'from the date', [['year', d.year], ['month', d.month], ['week', d.week], ['day', d.day], ['weekday', L.weekday(d.weekday)], ['weekend', yes(d.weekend)], ['days to Christmas', d.toChristmas]].map(function (f) { return [f[0], String(f[1])]; }), '1'));
      var more = features(502, 'from the other columns', [['promotion', yes(d.promotion)], ['one week ago', d.lastWeek.toFixed(1)], ['4-week average', month.toFixed(1)]], '2');
      svg.append(more, L.type(1456, 616, 'made-up store', 18, { 'text-anchor': 'end', class: 't-muted' }));
      return {};
    }
  });

  L.scene({
    id: 'opening-sales', ch: Deck.chapter.opening, title: 'Regression data: weekly sales',
    stepCount: 2,
    build: function (body, ctx) {
      var c = L.sales(body, 'Weekly sales of a made-up store over two years'), first = c.rows.findIndex(function (d) { return d.week === 50; }), d = c.rows[first], x = c.X(d.week), y = c.Y(d.sales);
      var guide = 'stroke:var(--ink2);stroke-width:2.5;stroke-dasharray:3 8;stroke-linecap:round', guides = s('g.tween', L.line(x, y, x, c.Y(0), { style: guide }), L.line(x, y, c.area.x, y, { style: guide }));
      c.svg.insertBefore(guides, c.dots[0]);
      c.svg.append(L.name('Sales', 'var(--ink)'), s('g', { show: '=0' }, mid(CX, 190, 'one week', 40, BOLD), mid(CX, 250, 'week ' + d.week + ': ' + Math.round(d.sales), 34)),
        s('g', { show: '1' }, mid(CX, 190, c.rows.length + ' weeks', 40, BOLD), mid(CX, 250, 'two years of one store', 30)));
      function show(n) { c.dots.forEach(function (e, i) { e.style.opacity = i < n || i === first ? 1 : 0; }); }
      return { step: function (i) {
        show(i ? c.dots.length : 0); guides.style.opacity = i ? 0 : 1;
        if (i === 1 && ctx.animate && ctx.forward) { show(0); ctx.run(2000, function (t) { show(Math.round(t * c.dots.length)); }, Kit.ease.linear); }
      } };
    }
  });
})();
