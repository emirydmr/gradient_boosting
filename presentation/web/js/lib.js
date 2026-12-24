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
})();
