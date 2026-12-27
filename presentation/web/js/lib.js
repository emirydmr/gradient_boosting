/* Shared drawing helpers: SVG shorthands, layouts, brackets and pseudo-networks (from the YOLO deck).
   Pieces of the running example (the data, trees, curves) belong here as well. */
(function () {
  'use strict';
  var h = Kit.h, s = Kit.s;
  var L = (Deck.lib = {});

  // ---- small helpers ---------------------------------------------------------------------------------------------
  /** Deterministic random numbers (mulberry32), so every drawing is the same on every run. */
  L.rng = function (seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  L.svg = function (w, hh, label) { return s('svg', { viewBox: '0 0 ' + w + ' ' + hh, role: 'img', 'aria-label': label || '' }); };
  L.rect = function (x, y, w, hh, attrs) { return s('rect', Object.assign({ x: x, y: y, width: w, height: hh }, attrs || {})); };
  L.text = function (x, y, str, attrs) { return s('text', Object.assign({ x: x, y: y, text: str }, attrs || {})); };
  L.line = function (x1, y1, x2, y2, attrs) { return s('line', Object.assign({ x1: x1, y1: y1, x2: x2, y2: y2 }, attrs || {})); };
  L.place = function (el, x, y, k) { el.setAttribute('transform', 'translate(' + x + ' ' + y + ')' + (k != null && k !== 1 ? ' scale(' + k + ')' : '')); return el; };
  L.center = function (b) { return [b[0] + b[2] / 2, b[1] + b[3] / 2]; };
  L.fmt = function (n, d) { return n.toFixed(d == null ? 2 : d); };
  /** True when a step should jump to its finished state (preview, backwards, reduced motion). */
  L.instant = function (ctx) { return !ctx.animate; };
  /** Two-column content: copy on the left (400 px), a visual on the right (1016 x 656). Returns {copy, vis, svg}. */
  L.split = function (body, copy, w, hh, label) {
    var c = h('div.y-copy'), v = h('div.y-vis'), svg = L.svg(w || 1016, hh || 656, label);
    if (copy) c.appendChild(copy);
    v.appendChild(svg);
    body.appendChild(h('div.y-split', c, v));
    return { copy: c, vis: v, svg: svg };
  };
  /** Full-width visual (1456 x 656 by default). */
  L.full = function (body, w, hh, label, foot) {
    var wrap = h('div.y-full' + (foot ? '.with-foot' : '')), svg = L.svg(w || 1456, hh || 656, label);
    wrap.appendChild(svg); body.appendChild(wrap);
    if (foot) body.appendChild(h('div.y-foot', { html: foot }));
    return svg;
  };

  /** Position along a polyline for t in 0..1 (for pulses that travel through a diagram). */
  L.along = function (pts) {
    var seg = [], total = 0, i;
    for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    return function (t) {
      var dist = Kit.clamp(t, 0, 1) * total;
      for (var k = 0; k < seg.length; k++) {
        if (dist <= seg[k] || k === seg.length - 1) { var f = seg[k] ? Math.min(1, dist / seg[k]) : 0; return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]; }
        dist -= seg[k];
      }
      return pts[pts.length - 1];
    };
  };
  /** Layer bars of a network part, centred on yc: heights[i] at x0 + i * step. Returns the group and the bars. */
  L.layers = function (x0, yc, heights, opts) {
    opts = opts || {};
    var g = s('g'), w = opts.w || 34, step = opts.step || w + 18, bars = heights.map(function (hh, i) {
      var r = L.rect(x0 + i * step, yc - hh / 2, w, hh, { rx: 6, style: 'fill:' + (opts.fill || 'var(--bb)') + (opts.stroke ? ';stroke:' + opts.stroke + ';stroke-width:2.5' : '') });
      g.appendChild(r); return r;
    });
    return { g: g, bars: bars, x1: x0 + (heights.length - 1) * step + w };
  };
  /** A bracket under a span with a label: the name of a network part. */
  L.bracket = function (x0, x1, y, label, colour, sub) {
    var g = s('g');
    var lab = L.text((x0 + x1) / 2, y + 40, label, { 'text-anchor': 'middle', style: 'font:700 22px var(--text);fill:' + colour });
    g.append(s('path', { d: 'M' + x0 + ' ' + y + ' v10 H' + x1 + ' v-10', style: 'fill:none;stroke:' + colour + ';stroke-width:2.5' }), lab);
    // bilingual: the label may have a Chinese line under it
    if (sub) g.appendChild(L.text((x0 + x1) / 2, y + (lab.querySelector('.bi-cn') ? 90 : 66), sub, { 'text-anchor': 'middle', class: 'small t-muted' }));
    return g;
  };
  /** A pseudo-network: columns of nodes, every node connected to the next column, then split into separate heads.
      spec: {x, y, body: [nodes per column], gap, dy, r, bodyColour, split, heads: [{cols, dy, colour, gap}], sep, sepLabel, sepLen}.
      Returns {g, body: [col], heads: [[col]], ends: [[x, y]]}; col: {x, nodes: [{x, y}], circles, edges}. */
  L.nnet = function (spec) {
    var gap = spec.gap || 46, dy = spec.dy || 28, r = spec.r || 8, g = s('g'), edgeG = s('g'), nodeG = s('g');
    function column(x, yc, n, colour) {
      var nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: x, y: yc + (i - (n - 1) / 2) * (spec.dyOf ? spec.dyOf(n) : dy) });
      return { x: x, nodes: nodes, colour: colour, edges: [], circles: [] };
    }
    var body = spec.body.map(function (n, c) { return column(spec.x + c * gap, spec.y, n, spec.bodyColour || 'var(--bb)'); });
    var xs = spec.x + (spec.body.length - 1) * gap + (spec.split || gap);
    var heads = (spec.heads || []).map(function (hd) {
      return hd.cols.map(function (n, c) { return column(xs + c * (hd.gap || gap), spec.y + (hd.dy || 0), n, hd.colour || 'var(--k)'); });
    });
    function connect(a, b, colour, op) {
      a.nodes.forEach(function (p) { b.nodes.forEach(function (q) { var l = L.line(p.x, p.y, q.x, q.y, { style: 'stroke:' + colour + ';stroke-width:1.3;opacity:' + op }); l._c = colour; edgeG.appendChild(l); b.edges.push(l); }); });
    }
    for (var c = 1; c < body.length; c++) connect(body[c - 1], body[c], body[c].colour, 0.3);
    heads.forEach(function (cols) { cols.forEach(function (col, k) { connect(k ? cols[k - 1] : body[body.length - 1], col, col.colour, 0.42); }); });
    function draw(col) { col.circles = col.nodes.map(function (p) { var ci = s('circle', { cx: p.x, cy: p.y, r: r, style: 'fill:var(--bg);stroke:' + col.colour + ';stroke-width:2.5' }); nodeG.appendChild(ci); return ci; }); }
    body.forEach(draw); heads.forEach(function (cols) { cols.forEach(draw); });
    g.append(edgeG, nodeG);
    var sep = null;
    if (spec.sep && heads.length > 1) {
      var ys = spec.y + ((spec.heads[0].dy || 0) + (spec.heads[1].dy || 0)) / 2, x1 = xs + (heads[0].length - 1) * gap + (spec.sepLen || 110);
      sep = s('g', L.line(xs - 14, ys, x1, ys, { style: 'stroke:var(--ink2);stroke-width:2.5;stroke-dasharray:9 6' }));
      if (spec.sepLabel !== false) sep.appendChild(L.text(x1 + 12, ys + 6, spec.sepLabel || 'no exchange between the heads', { class: 'small', style: 'fill:var(--ink2);font-style:italic' }));
      g.appendChild(sep);
    }
    return {
      g: g, body: body, heads: heads, sep: sep,
      ends: heads.map(function (cols) { var last = cols[cols.length - 1]; return [last.x, (last.nodes[0].y + last.nodes[last.nodes.length - 1].y) / 2]; }),
      bodyEnd: [body[body.length - 1].x, spec.y]
    };
  };
  /** The wave reaches the last column before it fades. Both heads travel in parallel. */
  L.flow = function (ctx, net, colour, dur, options) {
    options = options || {};
    var order = net.body.map(function (col) { return [col]; }), hmax = 0;
    net.heads.forEach(function (cols) { hmax = Math.max(hmax, cols.length); });
    for (var k = 0; k < hmax; k++) order.push(net.heads.map(function (cols) { return cols[k]; }).filter(Boolean));
    if (options.backward) order.reverse();
    function paint(front) {
      order.forEach(function (cols, k) {
        var a = Math.max(0, 1 - Math.abs(front - k) / 1.3);
        cols.forEach(function (col) {
          col.circles.forEach(function (ci) { ci.style.fill = a > 0.03 ? 'color-mix(in srgb, ' + colour + ' ' + Math.round(a * 100) + '%, var(--bg))' : 'var(--bg)'; });
          col.edges.forEach(function (e) { e.style.stroke = a > 0.03 ? colour : e._c; });
        });
      });
    }
    function frontAt(t) { return t * (order.length + 1.6) - 0.8; }
    if (options.loop) {
      ctx.loop(function (seconds) { paint(frontAt((seconds * 1000 / dur) % 1)); });
      return;
    }
    if (!ctx.animate) {
      paint(-9);
      if (options.arrive) options.arrive();
      if (options.done) options.done();
      return;
    }
    var arrived = false;
    ctx.run(dur, function (t) {
      var front = frontAt(t);
      paint(front);
      if (!arrived && front >= order.length - 1) {
        arrived = true;
        if (options.arrive) options.arrive();
      }
    }, Kit.ease.linear, options.done);
  };
  /** Colour every node and edge of a pseudo-network (or clear it with an empty colour). */
  L.tintNet = function (net, colour, which) {
    var cols = (which === 'heads' ? [] : net.body).concat(which === 'body' ? [] : [].concat.apply([], net.heads));
    cols.forEach(function (col) {
      col.circles.forEach(function (ci) { ci.style.fill = colour ? 'color-mix(in srgb, ' + colour + ' 35%, var(--bg))' : 'var(--bg)'; });
      col.edges.forEach(function (e) { e.style.stroke = colour || e._c; });
    });
  };

  /** A pulse that travels through a diagram. */
  L.pulse = function (colour) { return s('circle', { r: 8, cx: -100, cy: -100, style: 'fill:' + colour + ';stroke:var(--bg);stroke-width:2.5;opacity:0' }); };

  // ---- The regression chart: weekly sales ------------------------------------------------------------------------------------
  L.type = function (x, y, str, size, attrs) { attrs = Object.assign({}, attrs || {}); attrs.style = 'font-size:' + size + 'px;' + (attrs.style || ''); return L.text(x, y, str, attrs); };
  /** The name of the method, always at the top of the right column. */
  L.name = function (str, colour, size) { return L.type(1270, 20, str, size || 42, { 'text-anchor': 'middle', style: 'font-weight:700;fill:' + colour }); };
  var WEEKS = null, PROMOS = null;
  /** The two years of the made-up store; with a promotion: more weeks of the same store. Same data on every slide. */
  L.weeks = function () { return WEEKS || (WEEKS = Store.weeks(2, 4)); };
  L.promos = function () { return PROMOS || (PROMOS = Store.promoWeeks(9)); };
  /** One chart that stays on screen: week of the year to the right, sales upwards, one dot per week. The models are lines on it.
      Returns {svg, scale (the sales axis and its title), layer, rows, dots, X, Y, path(cls), level(f), miss(f), gaps(rows), draw(path, t)}. Words: right column, centred at x = 1270. */
  L.sales = function (body, label, max) {
    var svg = L.full(body, 1456, 656, label), A = { x: 96, y: -70, w: 900, h: 650, w0: 0, w1: 53, max: max || 120 }, rows = L.weeks(), text = L.type, scale = s('g.tween'); svg.appendChild(scale);
    function X(week) { return A.x + A.w * (week - A.w0) / (A.w1 - A.w0); }
    function Y(v) { return A.y + A.h * (1 - v / A.max); }
    for (var v = 20; v <= A.max; v += 20) scale.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), text(A.x - 14, Y(v) + 7, String(v), 20, { 'text-anchor': 'end', class: 't-muted t-mono' }));
    [1, 10, 20, 30, 40, 50].forEach(function (w) { svg.appendChild(text(X(w), Y(0) + 32, String(w), 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
    svg.append(L.line(A.x, Y(0), A.x + A.w, Y(0), { class: 'g-axis' }), text(A.x + A.w / 2, Y(0) + 68, 'week of the year', 24, { 'text-anchor': 'middle', class: 't-ink2' }));
    scale.appendChild(text(A.x, A.y - 14, 'weekly sales, thousand $', 24, { class: 't-ink2' }));
    var layer = s('g'), dots = rows.map(function (d) { return s('circle', { cx: X(d.week), cy: Y(d.sales), r: 6.5, class: 'g-dot' }); });
    svg.appendChild(layer); dots.forEach(function (e) { svg.appendChild(e); });
    var grid = []; for (var k = 0; k <= 520; k++) grid.push(.5 + k / 10);
    return {
      svg: svg, scale: scale, layer: layer, rows: rows, dots: dots, X: X, Y: Y, grid: grid, text: text, area: A,
      path: function (cls) { var p = s('path.g-line' + (cls || ''), { pathLength: 1 }); layer.appendChild(p); return p; },
      /** Curve of a model f(week) as path data; steps stay vertical. */
      level: function (f) {
        var d = '', last = null;
        grid.forEach(function (g) { var v = f(g), x = X(g).toFixed(1), y = Y(v).toFixed(1); d += last === null ? 'M' + x + ' ' + y : (Math.abs(v - last) > 1.2 ? 'H' + x + 'V' + y : 'L' + x + ' ' + y); last = v; });
        return d;
      },
      /** Red sticks between the weeks and a model: set(f) with f(row). */
      gaps: function (of) {
        of = of || rows;
        var sticks = of.map(function (d) { var e = L.line(X(d.week), Y(d.sales), X(d.week), Y(d.sales), { class: 'g-stick' }); layer.appendChild(e); return e; });
        return { set: function (f) { sticks.forEach(function (e, i) { var y = Y(f(of[i])); e.setAttribute('y2', y); e.style.visibility = Math.abs(y - Y(of[i].sales)) < 1 ? 'hidden' : ''; }); } };
      },
      /** The area between a model and the true pattern. */
      miss: function (f) {
        return 'M' + grid.map(function (g) { return X(g).toFixed(1) + ' ' + Y(f(g)).toFixed(1); }).join('L') + 'L' + grid.slice().reverse().map(function (g) { return X(g).toFixed(1) + ' ' + Y(Store.truth(g)).toFixed(1); }).join('L') + 'Z';
      },
      draw: function (p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }
    };
  };
  /** Draws a learned tree ({no, yes} in every node, leaves without them) into the box {x, y, w, h}: yes left, no right, leaves evenly spread, every node
      above the middle of its children. mark(entry) draws a node or leaf (default: dots and small squares in `colour`), yesno: labels on
      the branches. Returns {g, list, depth, only(test)}; entry: {node, leaf, depth, parent, side, x, y}. */
  L.tree = function (root, o) {
    var list = [], leaves = 0, depth = 0, edges = s('g'), marks = s('g'), r = o.r || 6;
    (function walk(n, d, parent, side) {
      var e = { node: n, depth: d, parent: parent, side: side, leaf: !n.no }; list.push(e); depth = Math.max(depth, d);
      if (e.leaf) e.u = leaves++; else { var a = walk(n.yes, d + 1, e, 'yes'), b = walk(n.no, d + 1, e, 'no'); e.u = (a.u + b.u) / 2; }
      return e;
    })(root, 0, null, '');
    list.forEach(function (e) { e.x = o.x + o.w * (e.u + .5) / leaves; e.y = o.y + o.h * e.depth / Math.max(1, o.levels || depth); });
    list.forEach(function (e) {
      var p = e.parent, small = { style: 'fill:' + o.colour + (e.leaf ? ';fill-opacity:.35;stroke:' + o.colour + ';stroke-width:' + r / 4 : '') };
      e.edge = p ? s('g.tween', L.line(p.x, p.y, e.x, e.y, { class: 'g-edge', style: o.mark ? '' : 'stroke-width:' + Math.max(1, r / 3) }),
        o.yesno ? L.type(Kit.lerp(p.x, e.x, .5) + (e.side === 'yes' ? -24 : 24), Kit.lerp(p.y, e.y, .5) + 2, e.side, 18, { 'text-anchor': e.side === 'yes' ? 'end' : 'start', class: 't-muted' }) : null) : null;
      e.mark = s('g.tween', o.mark ? o.mark(e) : e.leaf ? L.rect(e.x - r, e.y - r, 2 * r, 2 * r, Object.assign({ rx: r / 3 }, small)) : s('circle', Object.assign({ cx: e.x, cy: e.y, r: r }, small)));
      if (e.edge) edges.appendChild(e.edge);
      marks.appendChild(e.mark);
    });
    return { g: s('g', edges, marks), list: list, depth: depth,
      only: function (test) { list.forEach(function (e) { var v = test(e) ? 1 : 0; e.mark.style.opacity = v; if (e.edge) e.edge.style.opacity = v; }); } };
  };
  /** A thick line along the way of one row through a drawn tree; next(node): 'yes' or 'no'. */
  L.way = function (tree, next, colour, width) {
    var e = tree.list[0], d = 'M' + e.x + ' ' + e.y;
    while (!e.leaf) { var side = next(e.node); e = tree.list.filter(function (c) { return c.parent === e && c.side === side; })[0]; d += 'L' + e.x.toFixed(1) + ' ' + e.y.toFixed(1); }
    return { path: s('path', { d: d, style: 'fill:none;stroke:' + colour + ';stroke-width:' + width + ';stroke-linejoin:round;stroke-linecap:round' }), end: e };
  };
  /** Name of a column of the sales data on the slides, and of a split on it. */
  var DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], COLUMN = { toChristmas: 'days to Christmas', lastWeek: 'sales 1 week ago', holiday: 'public holiday' };
  L.column = function (key) { return COLUMN[key] || key; };
  L.rule = function (n) { return L.column(n.feature) + ' > ' + (n.feature === 'weekday' ? DAYS[Math.floor(n.cut)] : Math.floor(n.cut) + (n.feature === 'discount' ? ' %' : '')); };
  L.weekday = function (k) { return DAYS[k]; };
  var DAILY = null;
  /** The made-up store day by day, two years. */
  L.days = function () { return DAILY || (DAILY = Store.days(2024, 2025, 7)); };
  /** An envelope centred on (x, y), 60 x 42 at k = 1; spam in its colour, other mails grey. */
  L.mail = function (x, y, k, spam) {
    return L.place(s('g.m-mail' + (spam ? '.spam' : ''), L.rect(-30, -21, 60, 42, { rx: 5 }), s('path', { d: 'M-28 -18L0 4L28 -18' })), x, y, k || 1);
  };
  /** Little trees in rows, one per tree of the forest; light(n) colours the first n. colour: one for all, or a function of the tree. */
  L.grove = function (x, y, cols, count, step, colour) {
    var g = s('g'), all = [];
    for (var i = 0; i < count; i++) {
      var cx = x + (i % cols) * step, cy = y + Math.floor(i / cols) * step, u = step / 10;
      var one = s('g', { style: 'color:' + (typeof colour === 'function' ? colour(i) : colour) }, s('path', { d: 'M' + cx + ' ' + (cy - 2 * u) + 'l' + -2.4 * u + ' ' + 4 * u + 'M' + cx + ' ' + (cy - 2 * u) + 'l' + 2.4 * u + ' ' + 4 * u, style: 'fill:none;stroke:currentColor;stroke-width:' + u * .5 }),
        [[0, -2], [-2.4, 2], [2.4, 2]].map(function (c) { return s('circle', { cx: cx + c[0] * u, cy: cy + c[1] * u, r: 1.15 * u, style: 'fill:currentColor' }); }));
      g.appendChild(one); all.push(one);
    }
    g.light = function (n) { all.forEach(function (e, k) { e.style.opacity = k < n ? 1 : .15; }); };
    return g;
  };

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
})();
