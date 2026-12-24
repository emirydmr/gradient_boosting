/* Opening: title, agenda, the method in one picture, regression and classification, and the sales data. */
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

  // The method in one picture, on the sales data of the regression slides, then the models of the talk in order.
  L.scene({
    id: 'opening-overview', ch: Deck.chapter.opening, title: 'Gradient boosting in one picture',
    stepCount: 2,
    build: function (body, ctx) {
      var svg = L.full(body, 1456, 656, 'The same sales data with a model of 1, 3, 10 and 100 small trees'), rows = L.weeks(), model = Store.boost(rows, .5, 100);
      var W = 316, H = 230, GAP = 64, TOP = 80;
      var panels = [1, 3, 10, 100].map(function (n, k) {
        var x0 = k * (W + GAP), X = function (w) { return x0 + W * w / 53; }, Y = function (v) { return TOP + H * (1 - (v - 25) / 90); }, d = '';
        for (var w = .5; w <= 52.5; w += .1) d += (d ? 'L' : 'M') + X(w).toFixed(1) + ' ' + Y(model.at(w, n)).toFixed(1);
        return s('g.tween', rows.map(function (e) { return s('circle', { cx: X(e.week), cy: Y(e.sales), r: 3.5, class: 'g-dot', style: 'opacity:.4' }); }), s('path', { d: d, class: 'g-line' }),
          L.line(x0, TOP + H, x0 + W, TOP + H, { class: 'g-axis' }), mid(x0 + W / 2, TOP + H + 46, n + (n === 1 ? ' tree' : ' trees'), 32, BOLD));
      });
      var way = [['Linear models', '', 170, '--bb'], ['Decision tree', '1984', 520, '--q'], ['Random forest', '2001', 860, '--q'], ['Gradient boosting', '2001', 1240, '--k']];
      svg.append(mid(728, -40, 'Gradient boosting', 50, BOLD + ';fill:var(--k)'), mid(728, 8, 'each new tree is trained on the remaining errors', 32, '', 't-ink2'), s('g', panels),
        s('g', { show: '1' }, way.map(function (w) { return [mid(w[2], 530, w[0], 40, BOLD + ';fill:var(' + w[3] + ')'), mid(w[2], 570, w[1], 26, '', 't-ink2')]; }), [347, 690, 1035].map(function (x) { return mid(x, 530, '→', 40, '', 't-muted'); })));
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
      function examples(x, list) { return list.map(function (str, i) { return mid(x, 430 + i * 46, str, 32, '', 't-ink2'); }); }
      svg.append(
        mid(A, -10, 'Regression', 54, BOLD), mid(A, 40, 'predicts a number', 32, '', 't-ink2'), mid(A, 210, 'week 50  →  ' + Math.round(L.weeks().filter(function (d) { return d.week === 50; })[0].sales), 66, BOLD), mid(A, 270, 'sales of a store, thousand $', 28),
        s('g', { show: '1' }, L.line(728, -60, 728, 560, { class: 'g-tick' }), mid(B, -10, 'Classification', 54, BOLD), mid(B, 40, 'predicts a class', 32, '', 't-ink2'),
          L.mail(B - 140, 188, 2.2, true), mid(B + 70, 210, '→  spam', 66, BOLD), mid(B, 270, 'spam filter for e-mails', 28)),
        s('g', { show: '2' }, examples(A, ['house prices', 'delivery times', 'electricity demand']), examples(B, ['payment fraud', 'medical diagnosis', 'customer churn'])));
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
