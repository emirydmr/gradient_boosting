/* Audience renderer: mathematical scenes, keyboard / clicker navigation and the control-tab connection.
   Scenes register themselves with Deck.add({...}) (js/scenes-*.js); the engine starts on DOMContentLoaded. */
(function () {
  'use strict';
  var h = Kit.h;
  var W = 1600, H = 900;
  var presenter = { name: 'Emir Aydemir', chinese: '松岳' };
  var chapter = Object.create(null);
  var chapters = [
    // [key, name, old key]. The key prefixes the ids of the chapter's slides (forest-vote).
    // Add the chapters of the story between these two; the appendix stays last (tools/check_deck.mjs counts on it).
    ['opening', 'Opening'],
    ['use', 'Everyday use'],
    ['image', 'Images'],
    ['table', 'Tables and time series'],
    ['boost', 'Gradient boosting'],
    ['cost', 'Computing time'],
    // From the first version. Their slides are hidden or move into the new chapters (Story, new outline).
    ['line', 'Linear models'],
    ['tree', 'Decision tree'],
    ['forest', 'Random forest'],
    ['library', 'Libraries'],
    ['explain', 'Explainability'],
    ['results', 'Results'],
    ['appendix', 'Appendix']
  ].map(function (entry, index) {
    chapter[entry[0]] = index;
    return { name: entry[1], was: entry[2] };
  });
  var Deck = (window.Deck = {
    scenes: [],
    presenter: presenter,
    group: [
      { name: 'Rohullah Muhammadee', chinese: '睿穆' },
      { name: 'Luis Ortega', chinese: '赵冬冬' },
      presenter,
      { name: 'Fazzlidin Askaraliev', chinese: '李鼎' },
      { name: 'Kamrul Mithu', chinese: '米图' }
    ],
    chapter: chapter,
    chapters: chapters
  });

  /** Register a scene: {id, ch, title, kind, steps: [{note, title}], build(body, ctx) -> {step(i, info)}}. */
  Deck.add = function (def) {
    if (!def.steps || !def.steps.length) def.steps = [{ note: '' }];
    Deck.scenes.push(def);
  };
  /** The sections of a chapter for the agenda: [[label, id of the scene where the section starts]]. No chapter slides in this
      talk (Emir): the name of the method stands on its slides instead. */
  Deck.sections = function (id, sections) { Deck.chapters[Deck.chapter[id]].sections = sections; };
  /** Page number among the scenes that are shown; hidden scenes have none (0). */
  Deck.pageOf = function (i) {
    if (!Deck.scenes[i] || Deck.scenes[i].hidden) return 0;
    var n = 0; for (var k = 0; k <= i; k++) if (!Deck.scenes[k].hidden) n++;
    return n;
  };
  Deck.page = function (id) { return Deck.pageOf(Deck.scenes.findIndex(function (s) { return s.id === id; })); };

  var params = new URLSearchParams(location.search || '');
  var isPreview = params.get('preview') === '1';
  var animPreview = isPreview && params.get('anim') === '1';
  var reduced = (isPreview && !animPreview) || (!animPreview && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = { i: 0, step: 0 }, live = [], els = {}, link = null, booted = false;
  var notesIssue = '';

  function makeContext() {
    var jobs = [];
    var ctx = {
      animate: true, forward: true, active: false,
      /** Run fn(t) for t = 0..1 over dur ms. Without animation: fn(1) at once. */
      run: function (dur, fn, ease, done) {
        if (!ctx.animate || dur <= 0) { fn(1); if (done) done(); return; }
        ease = ease || Kit.ease.inOut;
        var t0 = null, job = { dead: false };
        function tick(now) {
          if (job.dead) return;
          if (t0 === null) t0 = now;
          var t = Math.min(1, (now - t0) / dur);
          fn(ease(t));
          if (t < 1) job.raf = requestAnimationFrame(tick); else if (done) done();
        }
        job.raf = requestAnimationFrame(tick);
        jobs.push(job);
        return job;
      },
      /** Tween the numeric fields of `obj` to `target`, calling render(obj) on every frame. */
      to: function (obj, target, dur, render, ease, done) {
        var from = {};
        for (var k in target) from[k] = obj[k];
        ctx.run(dur, function (t) {
          for (var k in target) obj[k] = from[k] + (target[k] - from[k]) * t;
          render(obj);
        }, ease, done);
      },
      /** setTimeout that is cancelled with the step. Without animation: runs at once. */
      later: function (ms, fn) {
        if (!ctx.animate) { fn(); return; }
        var job = { dead: false };
        job.timer = setTimeout(function () { if (!job.dead) fn(); }, ms);
        jobs.push(job);
      },
      /** requestAnimationFrame loop while the scene is on screen: fn(seconds). The scene sets its still frame. */
      loop: function (fn) {
        if (reduced) return;
        var job = { dead: false }, t0 = performance.now();
        function tick(now) { if (job.dead) return; fn(Math.max(0, now - t0) / 1000); job.raf = requestAnimationFrame(tick); }
        job.raf = requestAnimationFrame(tick);
        jobs.push(job);
      },
      cancel: function () {
        jobs.forEach(function (j) { j.dead = true; if (j.raf) cancelAnimationFrame(j.raf); if (j.timer) clearTimeout(j.timer); });
        jobs = [];
      }
    };
    return ctx;
  }

  function inRange(spec, step) {
    spec = String(spec);
    if (spec.charAt(0) === '=') return step === +spec.slice(1);
    var m = spec.split('-');
    if (m.length === 1) return step >= +m[0];
    return step >= (m[0] === '' ? -Infinity : +m[0]) && step <= (m[1] === '' ? Infinity : +m[1]);
  }
  function applyReveals(root, step) {
    root.querySelectorAll('[data-show]').forEach(function (el) {
      Kit.reveal(el, inRange(el.getAttribute('data-show'), step));
    });
    root.querySelectorAll('[data-hot]').forEach(function (el) { el.classList.toggle('is-cold', !inRange(el.getAttribute('data-hot'), step)); });
  }
  function ensure(i) {
    if (live[i]) return live[i];
    var def = Deck.scenes[i], ch = Deck.chapters[def.ch];
    var group = def.group || def.id;   // slides split from one build share their group (CSS, js/lang-cn.js)
    var el = h('section.scene.' + (def.kind || 'content'), { 'data-id': def.id, 'data-group': group, 'aria-hidden': 'true' });
    el.inert = true;
    var entry = { el: el, ctx: makeContext(), api: null, h1: null }, body = el;
    if (def.kind !== 'divider' && def.kind !== 'cover' && def.kind !== 'bare') {
      // Template content slide: heading (chapter, bold), subheading (topic, regular), presenter on the right edge, page number.
      entry.h1 = h('h1');
      var heading = def.heading ?? ch.name;
      el.appendChild(h('header.scene-head', heading ? h('div.chapter', { text: heading }) : null, entry.h1));
      entry.page = h('div.deck-page', { text: '', 'aria-hidden': 'true' });
      el.appendChild(entry.page);
      body = h('div.scene-body'); el.appendChild(body);
    }
    els.scenes.appendChild(el);
    Kit.building = group;
    entry.api = def.build(body, entry.ctx, def) || {};
    Kit.building = '';
    // Chinese additions placed per slide in stage coordinates (js/lang-cn.js): {x, y, text, w, style, show}
    if (Kit.lang !== 'en') (Kit.extras[group] || []).filter(function (x) { return !x.lang || x.lang === Kit.lang; }).forEach(function (x) {
      el.appendChild(h('div.cn-extra', { show: x.show || null, html: x.text, style: 'position:absolute;left:' + x.x + 'px;top:' + x.y + 'px;' + (x.w ? 'width:' + x.w + 'px;' : '') + (x.style || '') }));
    });
    live[i] = entry;
    return entry;
  }
  function titleAt(i, step) {
    var def = Deck.scenes[i], t = def.title;
    for (var s = step; s >= 0; s--) if (def.steps[s].title) { t = def.steps[s].title; break; }
    return t;
  }
  function plain(t) { return String(t).replace(/<[^>]+>/g, ''); }
  function updateHash(id, step) {
    var hash = '#/' + id + (step ? '/' + step : '');
    if (location.hash !== hash) { try { history.replaceState(null, '', hash); } catch (e) { location.hash = hash; } }
  }
  function render(dir, entering) {
    var def = Deck.scenes[state.i], entry = ensure(state.i);
    entry.ctx.cancel(); entry.ctx.animate = !reduced && !(entering && dir < 0);
    entry.ctx.forward = dir >= 0; entry.ctx.active = true;
    var tPair = Kit.pair(titleAt(state.i, state.step));
    if (entry.h1 && tPair) entry.h1.innerHTML = '<span class="bi-en">' + tPair.en + '</span><span class="bi-cn">' + tPair.cn + '</span>';
    else if (entry.h1) entry.h1.innerHTML = String(Kit.tr(titleAt(state.i, state.step)) || '').replace(/^(\d)\s+·\s+/, '<span class="tnum">$1</span>');
    if (entry.page) entry.page.textContent = def.hidden ? 'hidden' : String(Deck.pageOf(state.i));
    // A slide split from a longer build counts its clicks from `from` (data-show and step() use the build's numbers).
    var off = def.from || 0;
    if (off && entering && state.step === 0 && entry.ctx.animate) {
      // Arriving forwards: start from the picture of the click before, so the first click animates as before the split.
      entry.ctx.animate = false; entry.el.classList.add('is-set');   // this picture stands at once, without transitions
      applyReveals(entry.el, off - 1);
      if (entry.api.step) entry.api.step(off - 1, { dir: 1, entering: true, animate: false, forward: true });
      entry.ctx.cancel(); entry.ctx.animate = true; entering = false;
      void entry.el.offsetWidth; entry.el.classList.remove('is-set'); void entry.el.offsetWidth;
    }
    // A new slide shows its first picture at once; without this, parts of later clicks would fade out while it appears.
    if (entering) entry.el.classList.add('is-set');
    applyReveals(entry.el, state.step + off);
    if (entry.api.step) entry.api.step(state.step + off, { dir: dir, entering: entering, animate: entry.ctx.animate, forward: entry.ctx.forward });
    if (entering) { void entry.el.offsetWidth; entry.el.classList.remove('is-set'); }
    // Slides split from one build follow each other without a fade: the next one starts with the picture of this one.
    var before = live.filter(function (e) { return e && e !== entry && e.el.classList.contains('is-active'); })[0];
    var cut = !!(def.group && before && before.el.getAttribute('data-group') === def.group);
    live.forEach(function (e, i) {
      if (!e) return;
      var on = i === state.i;
      e.el.classList.toggle('is-cut', cut && (e === entry || e === before));
      if (!on && e.ctx.active) { e.ctx.cancel(); e.ctx.active = false; if (e.api.leave) e.api.leave(); }
      e.el.classList.toggle('is-active', on); e.el.setAttribute('aria-hidden', String(!on)); e.el.inert = !on;
    });
    els.viewport.classList.toggle('is-dark', def.kind === 'divider' || def.kind === 'cover');
    els.announcement.textContent = plain(titleAt(state.i, state.step)) + ', step ' + (state.step + 1) + ' of ' + def.steps.length;
    updateHash(def.id, state.step);
    sync();
    setTimeout(function () { if (state.i + 1 < Deck.scenes.length) ensure(state.i + 1); }, 60);
  }
  function go(i, step, dir) {
    i = Number.isFinite(Number(i)) ? Math.trunc(Number(i)) : state.i;
    i = Kit.clamp(i, 0, Deck.scenes.length - 1);
    var def = Deck.scenes[i];
    if (step === 'last') step = def.steps.length - 1;
    step = Number.isFinite(Number(step)) ? Math.trunc(Number(step)) : 0;
    step = Kit.clamp(step, 0, def.steps.length - 1);
    var entering = i !== state.i || !live[i];
    if (!entering && step === state.step) { updateHash(def.id, step); return; }
    if (dir == null) dir = i > state.i || (i === state.i && step > state.step) ? 1 : -1;
    state.i = i; state.step = step; render(dir, entering);
  }
  /** Next shown scene from index i in direction dir (hidden scenes are skipped), or -1. */
  function shown(i, dir) {
    for (; i >= 0 && i < Deck.scenes.length; i += dir) if (!Deck.scenes[i].hidden) return i;
    return -1;
  }
  function next() {
    if (state.step < Deck.scenes[state.i].steps.length - 1) go(state.i, state.step + 1, 1);
    else { var j = shown(state.i + 1, 1); if (j >= 0) go(j, 0, 1); }
  }
  function prev() {
    if (state.step > 0) go(state.i, state.step - 1, -1);
    else { var j = shown(state.i - 1, -1); if (j >= 0) go(j, 'last', -1); }
  }
  function nextScene() { var j = shown(state.i + 1, 1); if (j >= 0) go(j, 0, 1); }
  function prevScene() { var j = shown(state.i - 1, -1); if (j >= 0) go(j, 0, -1); }
  function refreshPages() {
    live.forEach(function (e, i) { if (e && e.page) e.page.textContent = Deck.scenes[i].hidden ? 'hidden' : String(Deck.pageOf(i)); });
  }
  function jumpToChapter(ch) {
    if (!Deck.chapters[ch] || !Deck.chapters[ch].sections) return;
    var first = Deck.scenes.findIndex(function (scene) { return scene.ch === ch && !scene.hidden; });
    if (first >= 0) go(first, 0, 1);
  }
  Deck.go = go; Deck.next = next; Deck.prev = prev; Deck.state = state;
  Deck.replay = function () { render(1, false); };
  function fit() {
    var w = window.innerWidth, hh = window.innerHeight, scale = Math.min(w / W, hh / H);
    els.stage.style.left = '0'; els.stage.style.top = '0';
    els.stage.style.transform = 'translate(' + ((w - W * scale) / 2).toFixed(2) + 'px,' + ((hh - H * scale) / 2).toFixed(2) + 'px) scale(' + scale.toFixed(5) + ')';
  }
  function following() {
    if (state.step < Deck.scenes[state.i].steps.length - 1) return { i: state.i, step: state.step + 1 };
    var j = shown(state.i + 1, 1);
    return j >= 0 ? { i: j, step: 0 } : null;
  }
  function snapshot() {
    var def = Deck.scenes[state.i], nx = following(), done = state.step + 1;
    for (var i = 0; i < state.i; i++) if (!Deck.scenes[i].hidden) done += Deck.scenes[i].steps.length;
    var pages = Deck.scenes.filter(function (s) { return !s.hidden; }).length;
    function preview(pos) { return pos ? { id: Deck.scenes[pos.i].id, i: pos.i, step: pos.step } : null; }
    return {
      type: 'deck-state', i: state.i, n: Deck.scenes.length, step: state.step, steps: def.steps.length,
      chapter: Deck.chapters[def.ch].name, title: plain(def.label || titleAt(state.i, state.step)),
      note: def.steps[state.step].note || '', noteStep: (function () { var k = state.step; while (k > 0 && def.steps[k].cont) k--; return k; })(), notesIssue: notesIssue, extra: def.extra || '',
      progress: done / Deck.scenes.reduce(function (n, s) { return n + (s.hidden ? 0 : s.steps.length); }, 0),
      page: Deck.pageOf(state.i), pages: pages, hidden: !!def.hidden,
      current: preview(state), next: preview(nx), nextIsScene: nx ? nx.i !== state.i : false,
      nextTitle: nx ? plain(Deck.scenes[nx.i].label || titleAt(nx.i, nx.step)) : '', nextNote: nx ? Deck.scenes[nx.i].steps[nx.step].note || '' : '',
      theme: document.documentElement.getAttribute('data-theme') || 'light', lang: Kit.lang,
      stepTitles: def.steps.map(function (_, step) { return plain(titleAt(state.i, step)); }),
      scenes: Deck.scenes.map(function (s, i) { return { i: i, id: s.id, title: plain(s.label || s.title), chapter: Deck.chapters[s.ch].name, ch: s.ch, steps: s.steps.length, hidden: !!s.hidden, page: Deck.pageOf(i), search: s.steps.map(function (s) { return (s.title || '') + ' ' + (s.note || ''); }).join(' ') }; })
    };
  }
  function sync() { if (link && booted) link.send(snapshot()); }
  async function reloadNotes() {
    try {
      var response = await fetch('/api/notes', { cache: 'no-store' });
      if (!response.ok) throw new Error('Talk script unavailable');
      var markdown = await response.text();
      notesIssue = window.TalkNotes.attach(Deck.scenes, markdown).join('\n');
      refreshPages();
    } catch (error) {
      notesIssue = 'Could not refresh speaker notes. Reload the audience tab to try again.';
    }
    sync();
  }
  function openPresenter() {
    if (link) link.open('presenter.html', 'gb-control');
  }
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    if (!isPreview) try { localStorage.setItem('gb-theme', theme); } catch (e) {}
    live.forEach(function (e) { if (e && e.api.theme) e.api.theme(); });
    sync();
  }
  /** Red pointer dot, driven by the mouse over the control tab's current preview (x, y: 0..1 of the stage). */
  var pointerTimer = null;
  function pointer(data) {
    if (!els.pointer) return;
    clearTimeout(pointerTimer);
    var on = !!data.show && Number.isFinite(Number(data.x)) && Number.isFinite(Number(data.y));
    if (on) {
      els.pointer.style.transform = 'translate(' + (Kit.clamp(+data.x, 0, 1) * W).toFixed(1) + 'px,' + (Kit.clamp(+data.y, 0, 1) * H).toFixed(1) + 'px)';
      // The control tab repeats a resting position every 1.5 s; without it (tab closed or frozen) the dot fades out.
      pointerTimer = setTimeout(function () { pointer({ show: false }); }, 4000);
    }
    els.pointer.classList.toggle('is-on', on);
  }
  function receive(data) {
    if (data.type === 'deck-hello') { sync(); return; }
    if (data.type !== 'deck-cmd' || !booted) return;
    if (data.cmd === 'next') next();
    else if (data.cmd === 'prev') prev();
    else if (data.cmd === 'next-scene') nextScene();
    else if (data.cmd === 'prev-scene') prevScene();
    else if (data.cmd === 'goto') go(data.i, data.step, data.dir);
    else if (data.cmd === 'chapter') jumpToChapter(data.ch);
    else if (data.cmd === 'replay') render(1, false);
    else if (data.cmd === 'reload-notes' && window.TalkNotes) reloadNotes();
    else if (data.cmd === 'theme') setTheme(data.theme);
    else if (data.cmd === 'lang') {
      var u = new URL(location.href); if (data.lang === 'cn' || data.lang === 'bi') u.searchParams.set('lang', data.lang); else u.searchParams.delete('lang');
      location.replace(u.href);
    }
    else if (data.cmd === 'pointer') pointer(data);
  }
  function toggleFullscreen() {
    var d = document, target = d.fullscreenElement || d.webkitFullscreenElement ? d : d.documentElement;
    var fn = target === d ? d.exitFullscreen || d.webkitExitFullscreen : target.requestFullscreen || target.webkitRequestFullscreen;
    try { var result = fn && fn.call(target); if (result && result.catch) result.catch(function () {}); } catch (e) {}
  }
  function onKey(ev) {
    if (isPreview) return;
    // Mouse side buttons that a driver sends as history keys: ⌘[ / ⌘], Alt+← / →, BrowserBack / BrowserForward
    var back = ev.key === 'BrowserBack' || (ev.metaKey && ev.key === '[') || (ev.altKey && ev.key === 'ArrowLeft');
    var fwd = ev.key === 'BrowserForward' || (ev.metaKey && ev.key === ']') || (ev.altKey && ev.key === 'ArrowRight');
    if (back || fwd) { ev.preventDefault(); if (back) prev(); else next(); return; }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName, k = ev.key;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
    if ((k === ' ' || k === 'Enter') && ev.target && ev.target.closest('button, a')) return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { if (ev.shiftKey) nextScene(); else next(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { if (ev.shiftKey) prevScene(); else prev(); }
    else if (k === 'Home') go(0, 0, -1);
    else if (k === 'End') go(Deck.scenes.length - 1, 0, 1);
    else if (/^[1-9]$/.test(k)) jumpToChapter(+k);
    else if (k.toLowerCase() === 'p') openPresenter();
    else if (k.toLowerCase() === 'r') render(1, false);
    else if (k.toLowerCase() === 'f') toggleFullscreen();
    else return;
    ev.preventDefault();
  }
  /** Mouse: side buttons back/forward, left click next, right click back, wheel steps. Controls on a slide keep their clicks. */
  function attachMouse() {
    var controls = 'input, button, a, textarea, select, label, summary, [contenteditable]';
    var side = function (ev) { return ev.button === 3 || ev.button === 4; };
    document.addEventListener('mousedown', function (ev) { if (side(ev)) ev.preventDefault(); });
    document.addEventListener('auxclick', function (ev) { if (side(ev)) ev.preventDefault(); });
    document.addEventListener('mouseup', function (ev) {
      if (!side(ev)) return;
      ev.preventDefault();   // without this the browser goes back in its history instead
      if (ev.button === 3) prev(); else next();
    });
    els.viewport.addEventListener('click', function (ev) { if (!ev.target.closest(controls)) next(); });
    els.viewport.addEventListener('contextmenu', function (ev) { if (ev.target.closest(controls)) return; ev.preventDefault(); prev(); });
    var wheelAt = 0;
    window.addEventListener('wheel', function (ev) {
      if (Math.abs(ev.deltaY) < 15 || ev.target.closest(controls)) return;
      var now = Date.now(); if (now - wheelAt < 450) return; wheelAt = now;
      if (ev.deltaY > 0) next(); else prev();
    }, { passive: true });
  }
  function fromHash() {
    var m = /^#\/([^/]+)(?:\/(\d+))?$/.exec(location.hash || '');
    if (!m) return null;
    var i = Deck.scenes.findIndex(function (s) { return s.id === m[1]; }), step = +(m[2] || 0);
    if (i >= 0) return { i: i, step: Kit.clamp(step, 0, Deck.scenes[i].steps.length - 1) };
    // an old id (before the slides were renamed and split): the slide that now holds that click
    i = Deck.scenes.findIndex(function (s) { return s.was && s.was.id === m[1] && step >= s.was.from && step < s.was.from + s.steps.length; });
    if (i >= 0) return { i: i, step: step - Deck.scenes[i].was.from };
    i = Deck.scenes.findIndex(function (s) { return s.was && s.was.id === m[1]; });
    return i < 0 ? null : { i: i, step: 0 };
  }
  function start() {
    if (window.TalkNotes) {
      notesIssue = window.TalkNotes.attach(Deck.scenes, window.TalkNotesMarkdown).join('\n');
      if (notesIssue) console.error('TalkScript_GradientBoosting.md:\n' + notesIssue);
    }
    // The standalone upload copy has no notes; its hidden scenes come as a list.
    if (window.DeckHidden) Deck.scenes.forEach(function (s) { s.hidden = window.DeckHidden.indexOf(s.id) >= 0; });
    els.viewport = document.getElementById('viewport'); els.stage = document.getElementById('stage');
    els.scenes = document.getElementById('scenes'); els.announcement = document.getElementById('announcement');
    document.body.classList.add(animPreview ? 'preview-anim' : isPreview ? 'preview' : 'audience');
    document.body.classList.add('lang-' + Kit.lang);
    if (!isPreview) {
      els.pointer = document.createElement('div'); els.pointer.id = 'pointer'; els.pointer.setAttribute('aria-hidden', 'true');
      els.stage.appendChild(els.pointer);
    }
    if (reduced) document.documentElement.classList.add('no-motion');
    try { var theme = isPreview ? params.get('theme') : localStorage.getItem('gb-theme'); if (theme) setTheme(theme); } catch (e) {}
    fit(); window.addEventListener('resize', fit); document.addEventListener('keydown', onKey);
    if (!isPreview) attachMouse();
    window.addEventListener('hashchange', function () { var pos = fromHash(); if (pos) go(pos.i, pos.step); });
    if (!isPreview) {
      link = new TalkLink(receive, 'gb-audience');
      link.follow(sync);
    }
    var pos = fromHash() || { i: 0, step: 0 }; state.i = pos.i; state.step = pos.step;
    var boot = function () { if (booted) return; booted = true; fit(); render(1, true); };
    var faces = ['400 35px "Zilla Slab"', '700 35px "Zilla Slab"', 'italic 400 35px "Zilla Slab"', '400 35px "Zilla Slab Digits"', '700 35px "Zilla Slab Digits"', '500 20px "Geist Mono"', '20px KaTeX_Main', 'italic 20px KaTeX_Math', '20px KaTeX_Size1', '20px KaTeX_Size2', '20px KaTeX_Size3'];
    if (document.fonts && document.fonts.load) {
      var fonts = faces.map(function (f) { return document.fonts.load(f).catch(function () {}); });
      fonts.push(document.fonts.load('26px "Noto Sans CJK SC"', presenter.chinese).catch(function () {}));
      Promise.all(fonts).then(boot, boot);
      setTimeout(boot, 1500);
    } else boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
