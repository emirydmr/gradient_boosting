/* Small drawing kit: DOM and SVG builders, KaTeX wrapper, tweens. No dependencies besides KaTeX. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var Kit = (window.Kit = {});

  // ---- Language: ?lang=cn shows the Chinese version. js/lang-cn.js fills Kit.dict and Kit.extras ----------------------
  // en: English · cn: Chinese · bi: bilingual (English with the Chinese added, unless the entry is already bilingual)
  // ?lang= wins; a standalone upload file sets its own language in window.DeckLang
  Kit.lang = ({ cn: 'cn', bi: 'bi' })[new URLSearchParams(location.search).get('lang') || window.DeckLang] || 'en';
  Kit.dict = {}; Kit.patterns = []; Kit.fit = {}; Kit.keep = []; Kit.extras = {}; Kit.biOff = {}; Kit.biOffAll = []; Kit.biInline = {}; Kit.biCn = {}; Kit.seen = []; Kit.building = '';
  function own(o, key) { return Object.prototype.hasOwnProperty.call(o || {}, key) ? o[key] : undefined; }
  /** What js/lang-cn.js says about an English text: a string, null (drop it), a term {beside | below: Chinese} that stays English, or
      undefined. A fit of the scene comes first, then the dictionary, then the patterns (texts with numbers). */
  Kit.entry = function (key) {
    var fit = own(Kit.fit[Kit.building], key), e = own(Kit.dict, key);
    if (typeof fit === 'string') return fit;
    if (fit && fit.text) return fit.text;
    if (e === undefined) Kit.patterns.some(function (p) { if (p[0].test(key)) { e = key.replace(p[0], p[1]); return true; } });
    return fit && (fit.beside || fit.below) ? Object.assign({}, fit) : e && typeof e === 'object' ? Object.assign({}, e, fit) : e;
  };
  /** A term that stays English, with its Chinese: {en, cn, below, mid, size}, or null. */
  Kit.term = function (s) {
    if (Kit.lang === 'en' || typeof s !== 'string' || !s.trim() || Kit.building === 'agenda') return null;
    var e = Kit.entry(s.trim());
    if (!e || typeof e !== 'object') return null;
    if (Kit.building) Kit.seen.push([Kit.building, s.trim()]);
    return { en: s.trim(), cn: e.below || e.beside, below: !!e.below, mid: e.mid, size: e.size || .8 };
  };
  /** One word inside a computed text, for example the name of a column: Chinese in the Chinese version, else English. */
  Kit.word = function (s) {
    var e = Kit.lang === 'cn' ? Kit.entry(s) : null;
    return !e ? s : typeof e === 'object' ? e.beside || e.below : e;
  };
  /** How many Latin letters wide a text is on the slide; for boxes that are drawn around it. */
  Kit.letters = function (s) { return Array.from(String(Kit.lang === 'cn' ? Kit.tr(s) : s)).reduce(function (n, c) { return n + (c > '\u2fff' ? 2.3 : 1); }, 0); };
  /** Slide text in the current language: the dictionary entry for the English text, or the text itself. null: drop it. */
  Kit.tr = function (s) {
    if (typeof s !== 'string' || !s.trim()) return s;
    var key = s.trim();
    if (Kit.building) Kit.seen.push([Kit.building, key]);
    if (Kit.lang === 'en' || Kit.building === 'agenda') return s;
    var cn = Kit.entry(key);
    if (cn === undefined) return s;
    if (cn && typeof cn === 'object') return key + ' ' + (cn.beside || cn.below);
    if (Kit.lang === 'cn') return cn;
    // bilingual: dropped or already bilingual entries (they contain the English) stay as they are
    if (Object.prototype.hasOwnProperty.call(Kit.biInline, key)) return Kit.biInline[key];
    if (cn === null || (Kit.biOff[Kit.building] || []).indexOf(key) >= 0 || Kit.biOffAll.indexOf(key) >= 0) return s;
    if (Object.prototype.hasOwnProperty.call(Kit.biCn, key)) return key + '\n' + Kit.biCn[key];
    if (cn.toLowerCase().indexOf(key.toLowerCase()) >= 0) return cn;   // already bilingual: 'Classification（分类）'
    return key + '\n' + cn;
  };
  /** Bilingual mode: {en, cn} when a text gets a Chinese line under the English one, else null. The agenda stays English. */
  Kit.pair = function (s) {
    if (Kit.lang !== 'bi' || typeof s !== 'string' || Kit.building === 'agenda') return null;
    var key = s.trim(), cn = Kit.entry(key);
    if (cn && typeof cn === 'object') return null;   // a term, see Kit.term
    if (Kit.building) Kit.seen.push([Kit.building, key]);
    if ((Kit.biOff[Kit.building] || []).indexOf(key) >= 0 || Kit.biOffAll.indexOf(key) >= 0) return null;   // stays English here
    if (Object.prototype.hasOwnProperty.call(Kit.biInline, key)) return null;                               // one line, see Kit.tr
    if (Object.prototype.hasOwnProperty.call(Kit.biCn, key)) return { en: s, cn: Kit.biCn[key] };         // own Chinese line
    return cn && cn.toLowerCase().indexOf(key.toLowerCase()) < 0 ? { en: s, cn: cn } : null;
  };
  var SVGNS = 'http://www.w3.org/2000/svg';
  /** English line, then the Chinese line in its own (smaller) size: tspans in SVG text, block spans in HTML. */
  function putPair(el, p) {
    if (el.namespaceURI === SVGNS) {
      var host = el.tagName === 'tspan' && el.parentNode ? el.parentNode : el, x = el.getAttribute('x') || host.getAttribute('x') || 0;
      var en = document.createElementNS(SVGNS, 'tspan'); en.textContent = p.en;
      var cn = document.createElementNS(SVGNS, 'tspan'); cn.textContent = p.cn;
      cn.setAttribute('x', x); cn.setAttribute('dy', '1.15em'); cn.setAttribute('class', 'bi-cn');
      el.append(en, cn);
      // scenes move labels later by setting x on the text: the Chinese line follows
      new MutationObserver(function () { cn.setAttribute('x', host.getAttribute('x') || 0); }).observe(host, { attributes: true, attributeFilter: ['x'] });
    } else {
      var a = document.createElement('span'), b = document.createElement('span');
      a.className = 'bi-en'; a.textContent = p.en; b.className = 'bi-cn'; b.textContent = p.cn;
      el.append(a, b);
    }
  };
  /** A term: the English text as it is, its Chinese smaller next to it or below it (mid: both lines around the place of the one). */
  function putTerm(el, t) {
    if (el.namespaceURI === SVGNS) {
      var en = document.createElementNS(SVGNS, 'tspan'), cn = document.createElementNS(SVGNS, 'tspan'), LINE = 1.02;
      en.textContent = t.en; cn.textContent = t.cn; cn.setAttribute('class', 'cn-add'); cn.style.fontSize = t.size + 'em';
      if (!t.below) cn.setAttribute('dx', '.35em');
      else { cn.setAttribute('x', el.getAttribute('x') || 0); cn.setAttribute('dy', (LINE / t.size).toFixed(2) + 'em'); if (t.mid) en.setAttribute('dy', (-LINE / 2).toFixed(2) + 'em'); }
      el.append(en, cn);
    } else {
      var a = document.createElement('span'), b = document.createElement('span');
      a.textContent = t.en; b.textContent = t.cn; b.className = 'cn-add' + (t.below ? ' is-below' : ''); b.style.fontSize = t.size + 'em';
      el.append(a, b);
    }
  }
  /** Text that a scene sets later (captions, counters): the same translation as built text. */
  Kit.say = function (el, s) {
    var p = Kit.pair(s), term = Kit.term(s);
    el.textContent = '';
    if (term) { putTerm(el, term); return; }
    if (p) { putPair(el, p); return; }
    var t = Kit.tr(s);
    el.textContent = t === null ? '' : t;
  };
  function apply(el, attrs) {
    var fit = Kit.lang === 'cn' && typeof attrs.text === 'string' ? own(Kit.fit[Kit.building], attrs.text.trim()) : null;
    if (fit) attrs = Object.assign({}, attrs, fit.x == null ? {} : { x: fit.x }, fit.y == null ? {} : { y: fit.y });
    for (var key in attrs) {
      var v = attrs[key];
      if (v == null || v === false) continue;
      if (key === 'text' || key === 'html') {
        var term = key === 'text' ? Kit.term(String(v)) : null;
        if (term) { el.textContent = ''; putTerm(el, term); continue; }
        var pr = Kit.pair(String(v));
        if (pr && key === 'text') { el.textContent = ''; putPair(el, pr); continue; }
        if (pr) { el.innerHTML = '<span class="bi-en">' + pr.en + '</span><span class="bi-cn">' + pr.cn + '</span>'; continue; }   // HTML entries keep their markup
        var tv = Kit.tr(String(v));
        if (tv === null) { el.style.display = 'none'; tv = ''; }
        if (key === 'text') el.textContent = tv; else el.innerHTML = tv;
      }
      else if (key === 'show') el.setAttribute('data-show', v);
      else if (key === 'hot') el.setAttribute('data-hot', v);
      else if (key === 'on') { for (var ev in v) el.addEventListener(ev, v[ev]); }
      else el.setAttribute(key, v);
    }
    if (fit && fit.px) el.style.fontSize = fit.px + 'px';
  }
  function append(el, kids) {
    kids.forEach(function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) append(el, c);
      else if (c.nodeType) el.appendChild(c);
      else {
        var pc = Kit.pair(String(c));
        if (pc) putPair(el, pc);
        else { var tc = Kit.tr(String(c)); if (tc !== null) el.appendChild(document.createTextNode(tc)); }
      }
    });
  }
  function make(create) {
    return function (spec, attrs) {
      var parts = spec.split('.');
      var el = create(parts[0] || 'div');
      if (parts.length > 1) el.setAttribute('class', parts.slice(1).join(' '));
      var kids = Array.prototype.slice.call(arguments, 1);
      if (attrs && typeof attrs === 'object' && !attrs.nodeType && !Array.isArray(attrs)) {
        if (attrs.class && parts.length > 1) { el.setAttribute('class', parts.slice(1).join(' ') + ' ' + attrs.class); attrs = Object.assign({}, attrs); delete attrs.class; }
        apply(el, attrs);
        kids.shift();
      }
      append(el, kids);
      return el;
    };
  }
  /** h('div.a.b', {attrs}, ...children) -> HTML element; s(...) -> SVG element. */
  Kit.h = make(function (tag) { return document.createElement(tag); });
  Kit.s = make(function (tag) { return document.createElementNS(NS, tag); });
  Kit.set = function (el, attrs) { apply(el, attrs); return el; };
  Kit.reveal = function (el, visible) {
    el.classList.toggle('is-hidden', !visible);
    el.setAttribute('aria-hidden', String(!visible));
    el.inert = !visible;
  };

  // ---- Math -------------------------------------------------------------------------------------
  var MACROS = {
    '\\cq': '\\htmlClass{c-q}{#1}',      // query colour
    '\\ck': '\\htmlClass{c-k}{#1}',      // key colour
    '\\cv': '\\htmlClass{c-v}{#1}',      // value colour
    '\\hc': '\\htmlClass{#1}{#2}'
  };
  Kit.tex = function (src, display) {
    return window.katex.renderToString(src, { displayMode: !!display, throwOnError: false, trust: true, strict: false, macros: Object.assign({}, MACROS) });
  };
  /** Display equation as a block element. */
  Kit.eq = function (src, cls, attrs) {
    return Kit.h('div.eq' + (cls ? '.' + cls : ''), Object.assign({ html: Kit.tex(src, true) }, attrs || {}));
  };
  /** Inline math as a span. */
  Kit.m = function (src, attrs) { return Kit.h('span', Object.assign({ html: Kit.tex(src, false) }, attrs || {})); };

  // ---- Numbers and colours ------------------------------------------------------------------------
  Kit.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  Kit.lerp = function (a, b, t) { return a + (b - a) * t; };
  Kit.softmax = function (xs) {
    var m = Math.max.apply(null, xs), e = xs.map(function (x) { return Math.exp(x - m); });
    var sum = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (x) { return x / sum; });
  };
  /** Neutral ramp for scores and weights (t in 0..1), theme aware. */
  Kit.ramp = function (t) {
    return 'color-mix(in srgb, var(--cell1) ' + (Kit.clamp(t, 0, 1) * 100).toFixed(1) + '%, var(--cell0))';
  };
  Kit.onRamp = function (t) { return t > 0.55 ? 'var(--on-cell1)' : 'var(--ink2)'; };
  Kit.ease = {
    inOut: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    linear: function (t) { return t; },
    back: function (t) { var c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };

  // ---- SVG pieces -----------------------------------------------------------------------------------
  /** Arrow as line + head; call .set(x0, y0, x1, y1). Colour follows CSS `color` of the group. */
  Kit.arrow = function (opts) {
    opts = opts || {};
    var w = opts.w || 5, size = opts.head || w * 3.4;
    var g = Kit.s('g', { class: opts.class || '', style: 'color:' + (opts.color || 'var(--ink)') });
    var line = Kit.s('line', { stroke: 'currentColor', 'stroke-width': w, 'stroke-linecap': 'round' });
    if (opts.dash) line.setAttribute('stroke-dasharray', opts.dash);
    var head = Kit.s('polygon', { fill: 'currentColor' });
    g.appendChild(line); g.appendChild(head);
    g.set = function (x0, y0, x1, y1) {
      var a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), sn = Math.sin(a);
      var bx = x1 - c * size * 0.85, by = y1 - sn * size * 0.85;
      line.setAttribute('x1', x0); line.setAttribute('y1', y0); line.setAttribute('x2', bx); line.setAttribute('y2', by);
      var hw = size * 0.46;
      head.setAttribute('points', [x1, y1, x1 - c * size + sn * hw, y1 - sn * size - c * hw, x1 - c * size - sn * hw, y1 - sn * size + c * hw].map(function (n) { return n.toFixed(2); }).join(' '));
      return g;
    };
    return g;
  };

  /** Arc path between two angles (degrees, counter-clockwise, y up), centre (cx, cy), radius r. */
  Kit.arc = function (cx, cy, r, a0, a1) {
    var lo = Math.min(a0, a1), hi = Math.max(a0, a1);
    var p = function (a) { var t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; };
    var s0 = p(lo), s1 = p(hi);
    return 'M' + s0[0].toFixed(2) + ' ' + s0[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (hi - lo > 180 ? 1 : 0) + ' 0 ' + s1[0].toFixed(2) + ' ' + s1[1].toFixed(2);
  };

  /** Pointer position in the coordinates of an SVG element (works inside the scaled stage). */
  Kit.svgPoint = function (svg, ev) {
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  /** Left label column: items [{name, text, show, hot}]. */
  Kit.labels = function (items) {
    return Kit.h('div.labels', items.map(function (it) {
      return Kit.h('div.label', { show: it.show, hot: it.hot },
        Kit.h('div.name', { text: it.name }), Kit.h('div.text', { html: it.text }));
    }));
  };

  /** Heat grid in SVG. opts: {x, y, cell, rows, cols, gap}; returns {g, cells[i][j] = {rect, text}}. */
  Kit.grid = function (opts) {
    var g = Kit.s('g'), cells = [], c = opts.cell, gap = opts.gap == null ? 4 : opts.gap;
    for (var i = 0; i < opts.rows; i++) {
      cells.push([]);
      for (var j = 0; j < opts.cols; j++) {
        var rect = Kit.s('rect.fade', { x: opts.x + j * c + gap / 2, y: opts.y + i * c + gap / 2, width: c - gap, height: c - gap, rx: opts.rx == null ? 5 : opts.rx, style: 'fill:var(--cell0)' });
        var text = opts.numbers ? Kit.s('text.fade.t-mono', { x: opts.x + j * c + c / 2, y: opts.y + i * c + c / 2 + (opts.font || 15) * 0.36, 'text-anchor': 'middle', 'font-size': opts.font || 15, 'font-weight': 500 }) : null;
        g.appendChild(rect); if (text) g.appendChild(text);
        cells[i].push({ rect: rect, text: text });
      }
    }
    return { g: g, cells: cells };
  };
})();
