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

  // ---- The simple pictures of the opening and chapters 1 to 3 ----------------------------------------------------------------------------------
  /** One chart that stays on screen: temperature to the right, ice creams upwards, one dot per day. The models are lines on it.
      Returns {svg, days, X, Y, dots, level(f), miss(f), path(cls), draw(path, t), text}. Column for words: x from 1090 to 1456. */
  L.type = function (x, y, str, size, attrs) { attrs = Object.assign({}, attrs || {}); attrs.style = 'font-size:' + size + 'px;' + (attrs.style || ''); return L.text(x, y, str, attrs); };
  /** The name of the method, always at the top of the right column. */
  L.name = function (str, colour) { return L.type(1270, 20, str, 42, { 'text-anchor': 'middle', style: 'font-weight:700;fill:' + colour }); };
  var ICE = null;
  L.ice = function (body, label) {
    var svg = L.full(body, 1456, 656, label), A = { x: 96, y: -70, w: 900, h: 650, t0: 6, t1: 36, max: 210 };
    var days = ICE || (ICE = Shop.icedays(40, 3));
    function X(temp) { return A.x + A.w * (temp - A.t0) / (A.t1 - A.t0); }
    function Y(v) { return A.y + A.h * (1 - v / A.max); }
    var text = L.type;
    [50, 100, 150, 200].forEach(function (v) { svg.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), text(A.x - 14, Y(v) + 7, String(v), 20, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
    [10, 15, 20, 25, 30, 35].forEach(function (v) { svg.appendChild(text(X(v), Y(0) + 32, v + '°', 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
    svg.append(L.line(A.x, Y(0), A.x + A.w, Y(0), { class: 'g-axis' }), text(A.x + A.w / 2, Y(0) + 68, 'temperature', 24, { 'text-anchor': 'middle', class: 't-ink2' }), text(A.x, A.y - 4, 'ice creams sold', 24, { class: 't-ink2' }),
      text(A.x + A.w, Y(0) + 68, 'made-up shop', 18, { 'text-anchor': 'end', class: 't-muted' }));
    var layer = s('g'), dots = days.map(function (d) { return s('circle', { cx: X(d.temp), cy: Y(d.sales), r: 7.5, class: 'g-dot' }); });
    svg.appendChild(layer); dots.forEach(function (e) { svg.appendChild(e); });
    var grid = []; for (var k = 0; k <= 290; k++) grid.push(6.5 + k / 10);
    return {
      svg: svg, layer: layer, days: days, dots: dots, X: X, Y: Y, grid: grid, text: text, area: A,
      path: function (cls) { var p = s('path.g-line' + (cls || ''), { pathLength: 1 }); layer.appendChild(p); return p; },
      /** Curve of a model f(temperature) as path data; steps stay vertical. */
      level: function (f) {
        var d = '', last = null;
        grid.forEach(function (g) { var v = f(g); d += last === null ? 'M' + X(g).toFixed(1) + ' ' + Y(v).toFixed(1) : (Math.abs(v - last) > 3 ? 'H' + X(g).toFixed(1) + 'V' + Y(v).toFixed(1) : 'L' + X(g).toFixed(1) + ' ' + Y(v).toFixed(1)); last = v; });
        return d;
      },
      /** Red sticks between the days and a model: set(f) with f(day). */
      gaps: function () {
        var sticks = days.map(function (d) { var e = L.line(X(d.temp), Y(d.sales), X(d.temp), Y(d.sales), { class: 'g-stick' }); layer.appendChild(e); return e; });
        return { set: function (f) { sticks.forEach(function (e, i) { var y = Y(f(days[i])); e.setAttribute('y2', y); e.style.visibility = Math.abs(y - Y(days[i].sales)) < 1 ? 'hidden' : ''; }); } };
      },
      /** The area between a model and the true pattern. */
      miss: function (f) {
        return 'M' + grid.map(function (g) { return X(g).toFixed(1) + ' ' + Y(f(g)).toFixed(1); }).join('L') + 'L' + grid.slice().reverse().map(function (g) { return X(g).toFixed(1) + ' ' + Y(Shop.icecream(g)).toFixed(1); }).join('L') + 'Z';
      },
      draw: function (p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }
    };
  };
  /** The two answers of the second question, drawn around (x, y); k = 1 is the size in the chart (about 26 px). */
  L.cone = function (x, y, k) {
    return L.place(s('g.m-ice', s('path', { d: 'M-6.6 2.6H6.6L0 16.5Z', class: 'wafer' }), s('circle', { cx: 0, cy: -4.5, r: 8 })), x, y - 2 * (k || 1), k || 1);
  };
  L.cup = function (x, y, k, steam) {
    return L.place(s('g.m-coffee', s('path', { d: 'M-10 -8H7V2a6 6 0 0 1 -6 6H-4a6 6 0 0 1 -6 -6Z' }), s('path', { d: 'M7 -5h1.5a4 4 0 0 1 0 8H7', class: 'open' }),
      steam ? s('path', { d: 'M-5 -11.5q-2 -2 0 -4t0 -4M2 -11.5q-2 -2 0 -4t0 -4', class: 'open steam' }) : null), x, y, k || 1);
  };
  L.order = function (ice, x, y, k) { return ice ? L.cone(x, y, k) : L.cup(x, y, k); };
  /** The chart of the second question, in the same place as L.ice: temperature to the right, time of day upwards, one icon per
      guest. Models are areas behind the icons: rects(tree) for one tree, votes(trees, counts) for a forest. */
  var GUESTS = null;
  L.guests = function (body, label) {
    var svg = L.full(body, 1456, 656, label), A = { x: 96, y: -70, w: 900, h: 650, t0: 6, t1: 36, h0: 8, h1: 20 };
    var rows = GUESTS || (GUESTS = Shop.guests(10, 8, 3)), text = L.type;
    function X(temp) { return A.x + A.w * (temp - A.t0) / (A.t1 - A.t0); }
    function Y(hour) { return A.y + A.h * (1 - (hour - A.h0) / (A.h1 - A.h0)); }
    var back = s('g'), layer = s('g');
    svg.appendChild(back);
    [8, 12, 16, 20].forEach(function (v) { if (v > 8) svg.appendChild(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' })); svg.appendChild(text(A.x - 14, Y(v) + 7, v + ':00', 20, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
    [10, 15, 20, 25, 30, 35].forEach(function (v) { svg.appendChild(text(X(v), Y(8) + 32, v + '°', 20, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
    svg.append(L.line(A.x, Y(8), A.x + A.w, Y(8), { class: 'g-axis' }), text(A.x + A.w / 2, Y(8) + 68, 'temperature', 24, { 'text-anchor': 'middle', class: 't-ink2' }), text(A.x, A.y - 14, 'time of day', 24, { class: 't-ink2' }),
      L.cone(A.x + A.w - 246, A.y - 22), text(A.x + A.w - 228, A.y - 14, 'ice cream', 24, { class: 't-ink2' }), L.cup(A.x + A.w - 88, A.y - 21), text(A.x + A.w, A.y - 14, 'coffee', 24, { 'text-anchor': 'end', class: 't-ink2' }),
      text(A.x + A.w, Y(8) + 68, 'made-up shop', 18, { 'text-anchor': 'end', class: 't-muted' }));
    svg.appendChild(layer);
    var marks = rows.map(function (d) { var e = L.order(d.ice, X(d.temp), Y(d.hour)); svg.appendChild(e); return e; });
    /** Area behind the icons; share: how many of the answers there say ice cream (one half: no colour). */
    function area(d, share, strength) { return s('path', { d: d, class: share > .5 ? 'g-ice' : 'g-coffee', style: 'fill-opacity:' + ((strength || .2) * Math.abs(2 * share - 1)).toFixed(3) }); }
    return {
      svg: svg, back: back, layer: layer, rows: rows, marks: marks, X: X, Y: Y, text: text, area: A,
      /** The guest we ask about on every slide. */
      ask: { temp: 33, hour: 11 },
      guest: function (attrs) { var x = X(33), y = Y(11); return s('g', attrs || {}, s('circle', { cx: x, cy: y, r: 17, class: 'g-new' }), s('circle', { cx: x, cy: y, r: 6, class: 'g-dot' })); },
      paint: function (points, share, strength) { return area('M' + points.map(function (p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('L') + 'Z', share, strength); },
      /** One area per answer of a tree, with its majority as colour. */
      rects: function (tree) {
        var out = s('g');
        (function walk(n, a, b, c, d) {   // temperature a..b, hour c..d
          if (!n.feature) { out.appendChild(area('M' + X(a) + ' ' + Y(c) + 'H' + X(b) + 'V' + Y(d) + 'H' + X(a) + 'Z', n.value > .5 ? 1 : 0)); return; }
          if (n.feature === 'temp') { walk(n.no, a, n.cut, c, d); walk(n.yes, n.cut, b, c, d); } else { walk(n.no, a, b, c, n.cut); walk(n.yes, a, b, n.cut, d); }
        })(tree, A.t0, A.t1, A.h0, A.h1);
        return out;
      },
      /** One group of areas per entry of counts: how the first n trees vote, on cells of half a degree and a quarter of an hour. */
      votes: function (trees, counts) {
        var groups = counts.map(function () { return {}; });
        for (var i = 0; i < 60; i++) for (var j = 0; j < 48; j++) {
          var d = { temp: A.t0 + (i + .5) / 2, hour: A.h0 + (j + .5) / 4 }, sum = 0, k = 0;
          trees.forEach(function (t, m) {
            sum += Shop.ask(t, d) > .5 ? 1 : 0;
            if (m + 1 === counts[k]) { var level = Math.round(10 * sum / (m + 1)); (groups[k][level] = groups[k][level] || []).push([i, j]); k++; }
          });
        }
        return groups.map(function (g) {
          return s('g', { 'shape-rendering': 'crispEdges' }, Object.keys(g).map(function (level) {
            return area(g[level].map(function (c) { return 'M' + X(A.t0 + c[0] / 2).toFixed(2) + ' ' + Y(A.h0 + c[1] / 4).toFixed(2) + 'h15v-13.55h-15Z'; }).join(''), level / 10);
          }));
        });
      }
    };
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
})();
