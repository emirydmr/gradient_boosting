/* Small drawing kit: DOM and SVG builders, KaTeX wrapper, tweens. No dependencies besides KaTeX. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var Kit = (window.Kit = {});

  // ---- Language: ?lang=cn shows the Chinese version. js/lang-cn.js fills Kit.dict and Kit.extras ----------------------
  // en: English · cn: Chinese, key terms stay English with the Chinese added · bi: English with the Chinese added everywhere
  // ?lang= wins; a standalone upload file sets its own language in window.DeckLang
  Kit.lang = ({ cn: 'cn', bi: 'bi' })[new URLSearchParams(location.search).get('lang') || window.DeckLang] || 'en';
  Kit.dict = {}; Kit.patterns = []; Kit.fit = {}; Kit.keep = []; Kit.extras = {}; Kit.bi = { dict: {}, patterns: [], fit: {} }; Kit.seen = []; Kit.building = '';
  var SVGNS = 'http://www.w3.org/2000/svg';
  function own(o, key) { return Object.prototype.hasOwnProperty.call(o || {}, key) ? o[key] : undefined; }
  function find(dict, patterns, key) {
    var e = own(dict, key);
    if (e === undefined) patterns.some(function (p) { if (p[0].test(key)) { e = key.replace(p[0], p[1]); return true; } });
    return e;
  }
  /** What the current slide does differently with a text (Kit.fit, Kit.bi.fit). In its key, # stands for any number. */
  function fitOf(key) {
    var list = (Kit.lang === 'bi' ? Kit.bi.fit : Kit.fit)[Kit.building], f = own(list, key);
    return f === undefined ? own(list, key.replace(/\d[\d,]*(\.\d+)?/g, '#')) : f;
  }
  /** The Chinese of an English text, without the English. */
  Kit.zh = function (s) { var e = find(Kit.dict, Kit.patterns, s); return !e ? s : typeof e === 'object' ? e.beside || e.below : e; };
  /** What a text becomes: a string, null (dropped), or {beside | below: Chinese, size, mid} when the English stays and gets its Chinese.
      undefined: no translation. The fit of the slide comes first. */
  Kit.entry = function (key) {
    var bi = Kit.lang === 'bi', fit = fitOf(key), e = bi ? find(Kit.bi.dict, Kit.bi.patterns, key) : undefined;
    if (typeof fit === 'string') return fit;
    if (fit && fit.same) return key;
    if (typeof e === 'string' && e.charAt(0) === '|') e = { beside: e.slice(1) };
    if (e === undefined) { e = find(Kit.dict, Kit.patterns, key); if (bi && typeof e === 'string') e = { beside: e }; }
    if (!fit || !e || typeof e === 'string' && !fit.below && !fit.beside) return e;
    var out = Object.assign({}, typeof e === 'object' ? e : {}, fit), zh = typeof e === 'object' ? e.beside || e.below : e;
    if (fit.below) { delete out.beside; out.below = fit.below === true ? zh : fit.below; }
    return out;
  };
  var CHINESE = /([\u3000-\u9fff\uff00-\uffef]+)/;
  /** A text that keeps its English and gets the Chinese: {en, cn, below, mid, size}, or null. {mixed}: one text with both, the Chinese
      parts smaller. */
  Kit.term = function (s) {
    if (Kit.lang === 'en' || typeof s !== 'string' || !s.trim() || Kit.building === 'agenda') return null;
    var e = Kit.entry(s.trim());
    var mixed = Kit.lang === 'bi' && typeof e === 'string' && CHINESE.test(e);
    if (!e || typeof e !== 'object' && !mixed) return null;
    if (Kit.building) Kit.seen.push([Kit.building, s.trim()]);
    if (mixed) return { mixed: e };
    return { en: s.trim(), cn: e.below || e.beside, below: !!e.below, mid: e.mid, size: e.size || .8 };
  };
  /** One word inside a computed text, for example the name of a column: Chinese in the Chinese version, else English. */
  Kit.word = function (s) { return Kit.lang === 'cn' ? Kit.zh(s) : s; };
  /** How many Latin letters wide a text is on the slide; for boxes that are drawn around it. */
  Kit.letters = function (s) {
    function count(str, k) { return Array.from(str).reduce(function (n, c) { return n + (c > '\u2fff' ? 2.3 : 1) * k; }, 0); }
    var t = Kit.term(s);
    return !t || t.mixed ? count(String(Kit.tr(s)), 1) : t.below ? Math.max(count(t.en, 1), count(t.cn, t.size)) : count(t.en, 1) + 1 + count(t.cn, t.size);
  };
  /** Slide text in the current language as one string: the translation, or the text itself. null: drop it. */
  Kit.tr = function (s) {
    if (typeof s !== 'string' || !s.trim()) return s;
    var key = s.trim();
    if (Kit.building) Kit.seen.push([Kit.building, key]);
    if (Kit.lang === 'en' || Kit.building === 'agenda') return s;
    var e = Kit.entry(key);
    return e === undefined ? s : e && typeof e === 'object' ? key + ' ' + (e.beside || e.below) : e;
  };
  /** The English text as it is, its Chinese smaller next to it or below it (mid: both lines around the place of the one). */
  function putTerm(el, t) {
    if (t.mixed) {
      t.mixed.split(CHINESE).forEach(function (part, i) {
        if (!part) return;
        var e = el.namespaceURI === SVGNS ? document.createElementNS(SVGNS, 'tspan') : document.createElement('span');
        e.textContent = part; if (i % 2) e.style.fontSize = '.8em';
        el.appendChild(e);
      });
      return;
    }
    if (el.namespaceURI === SVGNS) {
      var en = document.createElementNS(SVGNS, 'tspan'), cn = document.createElementNS(SVGNS, 'tspan'), LINE = 1.02;
      en.textContent = t.en; cn.textContent = t.cn; cn.setAttribute('class', 'cn-add'); cn.style.fontSize = t.size + 'em';
      if (!t.below) cn.setAttribute('dx', '.35em');
      else { cn.setAttribute('x', el.getAttribute('x') || 0); cn.setAttribute('dy', (LINE / t.size).toFixed(2) + 'em'); if (t.mid) en.setAttribute('dy', (-LINE / 2 - .1).toFixed(2) + 'em'); }
      el.append(en, cn);
    } else {
      var a = document.createElement('span'), b = document.createElement('span');
      a.textContent = t.en; b.textContent = t.cn; b.className = 'cn-add' + (t.below ? ' is-below' : ''); b.style.fontSize = t.size + 'em';
      el.append(a, b);
    }
  }
  /** Text that a scene sets later (captions, counters): the same translation as built text. */
  Kit.say = function (el, s) {
    var term = Kit.term(s);
    el.textContent = '';
    if (term) { putTerm(el, term); return; }
    var t = Kit.tr(s);
    el.textContent = t === null ? '' : t;
  };
  function apply(el, attrs) {
    var fit = Kit.lang !== 'en' && typeof attrs.text === 'string' ? fitOf(attrs.text.trim()) : null;
    if (fit) attrs = Object.assign({}, attrs, fit.x == null ? {} : { x: fit.x }, fit.y == null ? {} : { y: fit.y }, fit.dy == null ? {} : { y: attrs.y + fit.dy });
    for (var key in attrs) {
      var v = attrs[key];
      if (v == null || v === false) continue;
      if (key === 'text' || key === 'html') {
        var term = key === 'text' ? Kit.term(String(v)) : null;
        if (term) { el.textContent = ''; putTerm(el, term); continue; }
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
        var term = Kit.term(String(c));
        if (term) putTerm(el, term);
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
