/* Control tab. Audience-only rendering stays in index.html; this tab owns all presentation UI. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  // Version stamp of this script: passed on to the preview frames, so Safari never shows a cached older deck.
  var VERSION = (/[?&]v=(\d+)/.exec((document.currentScript && document.currentScript.src) || '') || [0, '0'])[1];
  var last = null, lastSeen = null, scenesKey = '', stepsKey = '';
  var draft = null;
  var canEdit = location.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(location.hostname);
  var link = new TalkLink(receive, 'gb-control');
  function send(cmd, extra) { link.send(Object.assign({ type: 'deck-cmd', cmd: cmd }, extra || {})); }
  function hello() { link.send({ type: 'deck-hello' }); }
  function slidePath(position) {
    return '/' + position.id + (position.step ? '/' + position.step : '');
  }
  function showNote() {
    var note = last && last.note;
    if (last) {
      $('note').textContent = note || 'No spoken notes for this step.';
      $('note').className = note ? '' : 'empty';
    }
    $('note').hidden = !!(draft && last && draft.position.id === last.current.id);
    $('editNote').hidden = !!draft;
    $('editNote').disabled = !canEdit || !note;
    $('editNote').title = !canEdit ? 'Open the presenter through the local deck server to edit notes.'
      : !last ? 'Open the audience tab to load speaker notes.' : !note ? 'This step has no note to edit.' : '';
    $('noteEditor').hidden = !draft;
  }
  function noteStatus(message) {
    $('noteStatus').textContent = message;
    $('noteStatus').hidden = !message;
  }
  $('editNote').addEventListener('click', function () {
    // On a click that continues the previous note (…), edit the note where it is written.
    draft = { position: Object.assign({}, last.current, { step: last.noteStep != null ? last.noteStep : last.current.step }), previous: last.note };
    $('noteEditorLabel').textContent = 'Edit note for ' + slidePath(draft.position);
    $('noteDraft').value = draft.previous;
    noteStatus('');
    showNote();
    $('noteDraft').focus();
  });
  $('cancelNote').addEventListener('click', function () {
    draft = null;
    noteStatus('');
    showNote();
    $('editNote').focus();
  });
  $('noteEditor').addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!draft || $('saveNote').disabled) return;
    var text = $('noteDraft').value.trim();
    if (!text) { noteStatus('Enter a note before saving.'); return; }
    ['noteDraft', 'saveNote', 'cancelNote'].forEach(function (id) { $(id).disabled = true; });
    noteStatus('Saving…');
    try {
      var response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scene: draft.position.id, step: draft.position.step, previous: draft.previous, text: text })
      });
      if (!response.headers.get('Content-Type')?.startsWith('application/json')) {
        throw new Error('The note editor requires the current local deck server.');
      }
      var result = await response.json();
      if (response.status === 409) send('reload-notes');
      if (!response.ok) throw new Error(result.message);
      if (last && draft.position.id === last.current.id) last.note = text;
      draft = null;
      showNote();
      send('reload-notes');
      noteStatus(result.message);
      $('editNote').focus();
    } catch (error) {
      noteStatus(error.message);
    } finally {
      ['noteDraft', 'saveNote', 'cancelNote'].forEach(function (id) { $(id).disabled = false; });
    }
  });
  function openAudience() {
    var hash = last && last.current ? '#' + slidePath(last.current) : '';
    var audience = link.open('index.html', 'gb-audience', hash);
    hello();
    if (!audience) $('connection').textContent = 'Allow this tab to open the audience tab';
  }
  function status() {
    var connected = lastSeen !== null && Date.now() - lastSeen < 8000;
    document.body.classList.toggle('connected', connected);
    $('connection').textContent = connected ? 'Audience connected' : 'Open audience tab to connect';
    ['prev', 'next', 'replay', 'theme'].forEach(function (id) { $(id).disabled = !connected; });
    if (connected && last) {
      $('prev').disabled = last.i === 0 && last.step === 0;
      $('next').disabled = last.i === last.n - 1 && last.step === last.steps - 1;
    }
  }
  function preview(id, position, theme) {
    var frame = $(id);
    frame.hidden = !position;
    if (!position) return;
    // The current-slide preview plays the animations; the next-step preview shows the finished state.
    var base = 'index.html?v=' + VERSION + '&' + (id === 'currentPreview' ? 'anim=1&' : '') + 'preview=1&theme=' + theme + (last && last.lang && last.lang !== 'en' ? '&lang=' + last.lang : '');
    var hash = '#' + slidePath(position), url = base + hash, old = frame._url || frame.getAttribute('src') || '';
    frame._url = url;
    if (old === url) return;
    var win = null;
    try { win = frame.contentWindow && frame.contentWindow.Deck ? frame.contentWindow : null; } catch (e) {}
    // Same page: change only the hash, so the page is not reloaded and the step animates (Safari reloads on a new src).
    // replace(): a preview step must not add a browser-history entry, or back / forward would move the previews
    if (win && old.split('#')[0] === base) { frame._url = url; win.location.replace(url); return; }
    frame.setAttribute('src', url);
  }
  // Pointer: the mouse over the current preview appears as a red dot at the same place on the audience slide.
  var pointerOn = true, pointerAt = null;
  try { pointerOn = localStorage.getItem('gb-pointer') !== 'off'; } catch (e) {}
  function sendPointer() { send('pointer', pointerAt ? { show: true, x: pointerAt.x, y: pointerAt.y } : { show: false }); }
  function hidePointer() { if (pointerAt) { pointerAt = null; sendPointer(); } }
  function movePointer(ev) {
    if (!pointerOn) return;
    var r = $('currentPreview').getBoundingClientRect();
    // The preview frame fits the 1600 × 900 stage exactly as the audience tab does: scaled to fit and centred.
    var scale = Math.min(r.width / 1600, r.height / 900);
    var x = scale > 0 ? (ev.clientX - r.left - (r.width - 1600 * scale) / 2) / (1600 * scale) : -1;
    var y = scale > 0 ? (ev.clientY - r.top - (r.height - 900 * scale) / 2) / (900 * scale) : -1;
    if (x < 0 || x > 1 || y < 0 || y > 1) { hidePointer(); return; }
    pointerAt = { x: x, y: y }; sendPointer();
  }
  function setPointer(on) {
    pointerOn = on; if (!on) hidePointer();
    try { localStorage.setItem('gb-pointer', on ? 'on' : 'off'); } catch (e) {}
    document.body.classList.toggle('pointer-on', on);
    $('pointer').textContent = on ? 'Pointer on' : 'Pointer off'; $('pointer').setAttribute('aria-pressed', String(on));
  }
  async function setHidden(scene, hidden) {
    $('hiddenStatus').hidden = false;
    if (!canEdit) { $('hiddenStatus').textContent = 'Saving needs the local server: open the talk with Present.command (double-click), not as a file.'; return; }
    $('hiddenStatus').textContent = 'Saving…';
    try {
      var response = await fetch('/api/hidden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scene: scene, hidden: hidden }) });
      if (!(response.headers.get('Content-Type') || '').startsWith('application/json')) throw new Error('The running server is too old: close its window and start Present.command again.');
      var result = await response.json();
      if (!response.ok) throw new Error(result.message);
      send('reload-notes');
      $('hiddenStatus').textContent = result.message + ' (saved to TalkScript_GradientBoosting.md)';
    } catch (error) {
      $('hiddenStatus').textContent = error.message || 'Could not save.';
    }
  }
  function filterScenes() {
    var words = $('search').value.toLowerCase().trim().split(/\s+/);
    Array.prototype.forEach.call($('sceneList').children, function (button) {
      button.hidden = !words.every(function (word) { return button._search.indexOf(word) !== -1; });
    });
  }
  function receive(s) {
    if (s.type !== 'deck-state') return;
    var changed = !last || s.i !== last.i || s.step !== last.step;
    last = s; lastSeen = Date.now();
    $('chapter').textContent = s.chapter; $('title').textContent = s.title;
    $('slidePath').textContent = slidePath(s.current);
    $('slidePath').hidden = false;
    $('stepInfo').textContent = 'Step ' + (s.step + 1) + ' / ' + s.steps;
    showNote();
    $('notesIssue').hidden = !s.notesIssue;
    $('notesIssue').textContent = s.notesIssue ? 'TalkScript_GradientBoosting.md\n' + s.notesIssue : '';
    $('extra').hidden = !s.extra; $('extra').innerHTML = s.extra || '';
    $('nextLabel').textContent = s.nextIsScene ? 'Next scene' : 'Next step';
    $('nextTitle').textContent = s.nextTitle || 'End of the presentation'; $('nextNote').textContent = s.nextNote || '';
    $('bar').style.width = (s.progress * 100).toFixed(1) + '%'; $('count').textContent = (s.hidden ? 'hidden' : s.page) + ' / ' + s.pages;
    $('theme').textContent = s.theme === 'dark' ? 'Light background' : 'Dark background';
    $('lang').textContent = ({ en: 'English', cn: '中文', bi: 'EN + 中文' })[s.lang || 'en'] + ' ⟳';
    preview('currentPreview', s.current, s.theme); preview('nextPreview', s.next, s.theme);
    var key = JSON.stringify(s.scenes) + s.theme + s.lang;
    if (key !== scenesKey) {
      scenesKey = key; $('sceneList').innerHTML = '';
      s.scenes.forEach(function (scene) {
        var row = document.createElement('div'); row.className = 'slide-row' + (scene.hidden ? ' is-hidden' : ''); row._i = scene.i;
        row._search = (scene.title + ' ' + scene.chapter + ' ' + scene.search).toLowerCase();
        var button = document.createElement('button'); button.type = 'button'; button.className = 'go';
        button.setAttribute('aria-label', (scene.hidden ? 'Hidden: ' : 'Slide ' + scene.page + ': ') + scene.title);
        // A live miniature of the slide in its finished state; it loads when it scrolls into view.
        var thumb = document.createElement('div'); thumb.className = 'thumb';
        var frame = document.createElement('iframe'); frame.loading = 'lazy'; frame.tabIndex = -1; frame.title = scene.title;
        frame.src = 'index.html?v=' + VERSION + '&preview=1&theme=' + (s.theme || 'light') + (s.lang && s.lang !== 'en' ? '&lang=' + s.lang : '') + '#/' + scene.id + (scene.steps > 1 ? '/' + (scene.steps - 1) : '');
        var num = document.createElement('b'); num.textContent = scene.hidden ? 'hidden' : String(scene.page);
        thumb.append(frame, num);
        button.append(thumb);
        button.title = scene.hidden ? 'Hidden: skipped by next and back. Click to open it anyway.' : 'Open this slide';
        button.addEventListener('click', function () { send('goto', { i: scene.i }); button.blur(); });
        var eye = document.createElement('button'); eye.type = 'button'; eye.className = 'eye';
        eye.textContent = scene.hidden ? 'show' : 'hide';
        eye.title = !canEdit ? 'Open the presenter through the local deck server to hide or show slides.' : (scene.hidden ? 'Show this slide in the talk' : 'Hide this slide from the talk');
        eye.addEventListener('click', function () { setHidden(scene.id, !scene.hidden); });
        row.append(button, eye);
        $('sceneList').appendChild(row);
      });
      filterScenes();
    }
    Array.prototype.forEach.call($('sceneList').children, function (row) {
      var button = row.firstChild;
      if (row._i === s.i) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
      if (row._i === s.i && changed) row.scrollIntoView({ block: 'nearest' });
    });
    key = s.i + ':' + s.steps;
    if (key !== stepsKey) {
      stepsKey = key; $('steps').innerHTML = '';
      for (var i = 0; i < s.steps; i++) (function (step) {
        var button = document.createElement('button'); button.type = 'button'; button.textContent = step + 1;
        button.title = s.stepTitles[step]; button.setAttribute('aria-label', 'Go to step ' + (step + 1));
        button.addEventListener('click', function () { send('goto', { i: s.i, step: step }); button.blur(); });
        $('steps').appendChild(button);
      })(i);
    }
    Array.prototype.forEach.call($('steps').children, function (button, i) {
      if (i === s.step) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    if (changed && !draft) document.querySelector('.current').scrollTop = 0;
    status();
  }
  document.addEventListener('keydown', function (ev) {
    var tag = ev.target && ev.target.tagName, k = ev.key;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(ev.target && ev.target.isContentEditable);
    // Mouse side buttons that a driver sends as history keys: ⌘[ / ⌘], Alt+← / →, BrowserBack / BrowserForward.
    // In a text field Alt+← / → moves the cursor by one word, so it stays with the browser there.
    var alt = ev.altKey && !typing;
    var back = k === 'BrowserBack' || (ev.metaKey && k === '[') || (alt && k === 'ArrowLeft');
    var fwd = k === 'BrowserForward' || (ev.metaKey && k === ']') || (alt && k === 'ArrowRight');
    if (back || fwd) { ev.preventDefault(); send(back ? 'prev' : 'next'); return; }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (typing) {
      if (k === 'Escape') { $('search').value = ''; filterScenes(); ev.target.blur(); }
      return;
    }
    if ((k === ' ' || k === 'Enter') && ev.target && ev.target.closest('button, a, summary')) return;
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') {
      if (ev.shiftKey) send('next-scene'); else send('next');
    } else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') {
      if (ev.shiftKey) send('prev-scene'); else send('prev');
    } else if (k === 'Home') send('goto', { i: 0 });
    else if (k === 'End' && last) send('goto', { i: last.n - 1 });
    else if (/^[1-9]$/.test(k)) send('chapter', { ch: +k });
    else if (k.toLowerCase() === 'o') $('search').focus();
    else if (k.toLowerCase() === 'r') { send('replay'); replayPreview(); }
    else if (k.toLowerCase() === 'd' && last) send('theme', { theme: last.theme === 'dark' ? 'light' : 'dark' });
    else if (k.toLowerCase() === 'l') setPointer(!pointerOn);
    else return;
    ev.preventDefault();
  });
  // Mouse side buttons (back / forward) step the talk from the control tab too, instead of the browser history.
  document.addEventListener('mousedown', function (ev) { if (ev.button === 3 || ev.button === 4) ev.preventDefault(); });
  document.addEventListener('auxclick', function (ev) { if (ev.button === 3 || ev.button === 4) ev.preventDefault(); });
  document.addEventListener('mouseup', function (ev) {
    if (ev.button !== 3 && ev.button !== 4) return;
    ev.preventDefault(); send(ev.button === 3 ? 'prev' : 'next');
  });
  $('search').addEventListener('input', filterScenes);
  $('search').addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    var first = Array.prototype.find.call($('sceneList').children, function (row) { return !row.hidden; });
    if (first) first.firstChild.click(); $('search').blur(); ev.preventDefault();
  });
  $('openAudience').addEventListener('click', openAudience);
  $('next').addEventListener('click', function () { send('next'); });
  $('prev').addEventListener('click', function () { send('prev'); });
  function replayPreview() { try { var w = $('currentPreview').contentWindow; if (w && w.Deck && w.Deck.replay) w.Deck.replay(); } catch (e) {} }
  $('replay').addEventListener('click', function () { send('replay'); replayPreview(); });
  $('theme').addEventListener('click', function () { if (last) send('theme', { theme: last.theme === 'dark' ? 'light' : 'dark' }); });
  $('pointer').addEventListener('click', function () { setPointer(!pointerOn); $('pointer').blur(); });
  $('lang').addEventListener('click', function () { if (last) send('lang', { lang: ({ en: 'cn', cn: 'bi', bi: 'en' })[last.lang || 'en'] }); $('lang').blur(); });
  $('pointerArea').addEventListener('pointermove', movePointer);
  $('pointerArea').addEventListener('pointerleave', hidePointer);
  window.addEventListener('blur', hidePointer);
  window.addEventListener('pagehide', hidePointer);
  document.addEventListener('visibilitychange', function () { if (document.hidden) hidePointer(); });
  // The resting pointer is repeated, so the audience tab can drop a dot whose control tab is gone.
  setInterval(function () { hello(); status(); if (pointerAt) sendPointer(); }, 1500);
  showNote(); setPointer(pointerOn); status(); hello();
})();
