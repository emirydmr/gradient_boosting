/* Opening: title and agenda. */
(function () {
  'use strict';
  var h = Kit.h, L = Deck.lib;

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
})();
