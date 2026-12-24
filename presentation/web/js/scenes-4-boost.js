/* Ask one after another: gradient boosting on the shop. Every tree learns the gaps that are left; then the size of the
   steps, when to stop, and the same small trees as a forest. All curves come from js/shop.js. */
(function () {
  'use strict';
  var h = Kit.h, s = Kit.s, L = Deck.lib;
  Deck.divider('boost', [['Learn the gaps', 'boost-first-tree'], ['Small steps', 'boost-small-steps'], ['Two ways of asking', 'boost-vs-forest']]);

  var WEEKS = 6, N = WEEKS * 7, X0 = 132, DX = 21, WIDE = N * DX;
  function txt(x, y, str, size, attrs) {
    attrs = Object.assign({}, attrs || {});
    attrs.style = 'font-size:' + size + 'px;' + (attrs.style || '');
    return L.text(x, y, str, attrs);
  }
  /** One level per day, joined by vertical lines. y: function(day index) -> y. */
  function steps(y, x0, dx) {
    var d = '';
    for (var i = 0; i < N; i++) d += (i ? 'V' : 'M' + x0.toFixed(1) + ' ') + y(i).toFixed(1) + 'H' + (x0 + (i + 1) * dx).toFixed(1);
    return d;
  }
  function signed(v) { return (v < 0 ? '−' : '+') + Math.abs(Math.round(v)); }
  /** A tree of depth 2: questions, yes on the left, and what each box answers. leaf(value) -> text. */
  function treePicture(tree, leaf) {
    var g = s('g'), cx = 1262, idle = tree.feature === 'date';
    function node(x, y, n) {
      var str = Shop.question(n), w = Math.max(112, str.length * 11.6 + 26);
      g.append(L.rect(x - w / 2, y - 24, w, 48, { rx: 8, class: 'g-node' + (n.feature === 'date' ? ' idle' : '') }), txt(x, y + 7, str, 22, { 'text-anchor': 'middle' }));
    }
    function edge(x0, y0, x1, y1) { g.appendChild(L.line(x0, y0 + 24, x1, y1 - 24, { class: 'g-edge' })); }
    function yesno(x0, x1, y, dy) {
      g.append(txt((cx + x0 * 1.6) / 2.6 - 16, y, 'yes', 18, { 'text-anchor': 'end', class: 't-muted' }), txt((cx + x1 * 1.6) / 2.6 + 16, y, 'no', 18, { class: 't-muted' }));
    }
    var Y = [-28, 88, 200], kids = [[tree.yes, cx - 102], [tree.no, cx + 102]];
    kids.forEach(function (k) {
      edge(cx, Y[0], k[1], Y[1]);
      var leaves = k[0].feature ? [[k[0].yes, k[1] - 48], [k[0].no, k[1] + 48]] : [[k[0], k[1]]];
      leaves.forEach(function (lf) {
        edge(k[1], Y[1], lf[1], Y[2]);
        g.append(L.rect(lf[1] - 41, Y[2] - 24, 82, 48, { rx: 8, class: 'g-leaf' }), txt(lf[1], Y[2] + 9, leaf(lf[0].value), 25, { 'text-anchor': 'middle', class: 't-mono t-k', style: 'font-weight:600' }));
      });
      if (k[0].feature) node(k[1], Y[1], k[0]);
    });
    node(cx, Y[0], tree); yesno(cx - 102, cx + 102, 34);
    return g;
  }
  /** What the tree knows about each day: three rows of marks under the chart. */
  function table(days, y) {
    var g = s('g');
    [['promotion', function (d) { return d.promo; }], ['holiday', function (d) { return d.holiday; }], ['over 24 °C', function (d) { return d.temp > 24; }]].forEach(function (row, r) {
      g.appendChild(txt(X0 - 14, y + r * 21 + 13, row[0], 17, { 'text-anchor': 'end', class: 't-muted' }));
      days.forEach(function (d, i) { if (row[1](d)) g.appendChild(L.rect(X0 + i * DX + 3.5, y + r * 21, 14, 14, { rx: 3, class: 'g-mark' })); });
    });
    return g;
  }
  function weekends(days, x0, dx, y, hh) {
    return s('g', days.map(function (d, i) { return d.weekday === 5 ? L.rect(x0 + i * dx, y, 2 * dx, hh, { class: 'g-week' }) : null; }));
  }

  // ---- Learn the gaps ---------------------------------------------------------------------------------------------------
  // The build's clicks: 0 tree 1, 1 its gaps, 2 the gaps move down, 3 tree 2 learns them, 4 add it, 5 tree 3, 6 tree 4.
  L.scene({
    id: 'boost-loop', ch: Deck.chapter.boost, title: 'Learn the gaps',
    slides: [
      { id: 'boost-first-tree', label: 'Tree 1 and its gaps', steps: 2 },
      { id: 'boost-learn-gaps', label: 'Tree 2 learns the gaps', steps: 2 },
      { id: 'boost-add-tree', label: 'Add tree 2', steps: 1 },
      { id: 'boost-tree-3', label: 'Tree 3', steps: 1 },
      { id: 'boost-tree-4', label: 'Tree 4 asks for the date', steps: 1 }
    ],
    stepCount: 7,
    build: function (body, ctx) {
      var FROM = 18 * 7, days = Shop.days.slice(FROM, FROM + N), model = Shop.boost(1, 300, 2), miss = Shop.curve(model, Shop.days);
      var TOP = -84, TALL = 600, LOW = 388, ZERO = 552, MIN = -36, MAX = 240, PX = LOW / (MAX - MIN);   // LOW: chart height once the gaps have their own panel
      function level(count) { return days.map(function (d) { return Shop.predict(model, d, count); }); }
      function answer(m) { return days.map(function (d) { return Shop.ask(model.trees[m - 1], d); }); }

      var svg = L.full(body, 1456, 656, 'Six weeks of sales of the shop, the prediction of the trees so far and the gaps that are left');
      // upper chart
      var bands = weekends(days, X0, DX, TOP, 1), ticks = [0, 100, 200].map(function (v) {
        return { v: v, line: L.line(X0, 0, X0 + WIDE, 0, { class: v ? 'g-tick' : 'g-axis' }), text: txt(X0 - 14, 0, String(v), 18, { 'text-anchor': 'end', class: 't-muted t-mono' }) };
      });
      var marks = table(days, 0), dots = days.map(function () { return s('circle', { r: 5.5, class: 'g-dot' }); });
      var line = s('path', { class: 'g-line', pathLength: 1 });
      var stems = days.map(function () { return s('line', { class: 'g-gap' }); });
      // lower panel: the gaps on their own zero line
      var lower = s('g', weekends(days, X0, DX, ZERO - 104, 208), L.line(X0, ZERO, X0 + WIDE, ZERO, { class: 'g-axis' }),
        txt(X0 - 14, ZERO + 6, '0', 18, { 'text-anchor': 'end', class: 't-muted t-mono' }), txt(X0 - 14, ZERO - 82, 'the gaps', 20, { 'text-anchor': 'end', class: 't-neg', style: 'font-weight:700' }));
      var fit = s('path', { class: 'g-line', pathLength: 1 });
      svg.append(bands, lower);
      ticks.forEach(function (t) { svg.append(t.line, t.text); });
      svg.append(txt(X0 - 14, TOP + 14, 'sales', 20, { 'text-anchor': 'end', style: 'font-weight:700' }), marks);
      stems.forEach(function (e) { svg.appendChild(e); });
      svg.appendChild(line); dots.forEach(function (e) { svg.appendChild(e); }); svg.appendChild(fit);

      // right column: the current tree, the sum so far, the gap that is left
      var cards = [1, 2, 3, 4].map(function (m) {
        var g = s('g.tween', txt(1262, -72, 'tree ' + m, 30, { 'text-anchor': 'middle', class: 't-k', style: 'font-weight:700' }),
          treePicture(model.trees[m - 1], function (v) { return m === 1 ? String(Math.round(model.start + v)) : signed(v); }));
        svg.appendChild(g); return g;
      });
      var noise = s('g.tween', txt(1262, 262, 'the date means nothing in this shop', 21, { 'text-anchor': 'middle', class: 't-neg' })); svg.appendChild(noise);
      var sum = [1, 2, 3, 4].map(function (m) {
        var x = 1100 + (m - 1) * 104, g = s('g.tween', m > 1 ? txt(x - 32, 353, '+', 30, { 'text-anchor': 'middle', class: 't-k' }) : null,
          s('path', { d: 'M' + (x + 20) + ' 324L' + (x + 4) + ' 350M' + (x + 20) + ' 324L' + (x + 36) + ' 350', style: 'stroke:var(--k);stroke-width:3;fill:none' }),
          [[20, 324], [4, 350], [36, 350]].map(function (c) { return s('circle', { cx: x + c[0], cy: c[1], r: 7.5, style: 'fill:var(--k)' }); }),
          txt(x + 20, 382, String(m), 18, { 'text-anchor': 'middle', class: 't-muted t-mono' }));
        svg.appendChild(g); return g;
      });
      var number = txt(1262, 552, '', 76, { 'text-anchor': 'middle', class: 't-neg', style: 'font-weight:700' });
      var left = s('g.tween', number, txt(1262, 590, 'items: the average gap per day', 21, { 'text-anchor': 'middle', class: 't-muted' })); svg.appendChild(left);
      body.appendChild(h('div.y-foot', { style: 'bottom:-44px', text: 'Made-up shop. Six of 52 weeks are shown; the trees and the average use all 52.' }));

      var st = {};
      function render() {
        var hh = st.h, y = function (v) { return TOP + hh * (MAX - v) / (MAX - MIN); }, yl = function (v) { return ZERO - v * PX; };
        bands.querySelectorAll('rect').forEach(function (r) { r.setAttribute('height', hh); });
        ticks.forEach(function (t) { Kit.set(t.line, { y1: y(t.v), y2: y(t.v) }); t.text.setAttribute('y', y(t.v) + 6); });
        marks.setAttribute('transform', 'translate(0 ' + (TOP + hh + 8) + ')');
        dots.forEach(function (e, i) { Kit.set(e, { cx: X0 + (i + .5) * DX, cy: y(days[i].sales) }); });
        line.setAttribute('d', steps(function (i) { return y(st.pred[i]); }, X0, DX));
        stems.forEach(function (e, i) {
          var a = Kit.lerp(y(st.pred[i]), yl(0), st.down), b = Kit.lerp(y(days[i].sales), yl(st.gaps[i]), st.down), x = X0 + (i + .5) * DX;
          Kit.set(e, { x1: x, x2: x, y1: a, y2: a + (b - a) * st.grow });
          e.style.opacity = st.grow > 0.01 ? 1 : 0;
        });
        lower.style.opacity = st.down;
        fit.setAttribute('d', steps(function (i) { return yl(st.fit[i]); }, X0, DX)); fit.style.opacity = st.fitOn;
      }
      function draw(path, t) { path.style.strokeDasharray = t < 1 ? '1 1' : ''; path.style.strokeDashoffset = t < 1 ? 1 - t : ''; }
      function gapsOf(pred) { return days.map(function (d, i) { return d.sales - pred[i]; }); }
      function show(els, on) { els.forEach(function (e, i) { e.style.opacity = on(i + 1) ? 1 : 0; }); }
      /** The finished picture: `count` trees are added, `card` is the tree on the right. */
      function rest(o) {
        st = { h: o.down ? LOW : TALL, down: o.down ? 1 : 0, grow: o.gaps ? 1 : 0, pred: level(o.count), gaps: gapsOf(level(o.count)), fit: answer(o.card), fitOn: o.fit ? 1 : 0 };
        draw(line, 1); draw(fit, 1); render();
        show(cards, function (m) { return m === o.card; }); show(sum, function (m) { return m <= o.count; });
        left.style.opacity = o.gaps ? 1 : 0; number.textContent = miss[o.count - 1].toFixed(1); noise.style.opacity = o.card === 4 ? 1 : 0;
      }
      var FINAL = [
        { count: 1, card: 1 }, { count: 1, card: 1, gaps: 1 }, { count: 1, card: 1, gaps: 1, down: 1 }, { count: 1, card: 2, gaps: 1, down: 1, fit: 1 },
        { count: 2, card: 2, gaps: 1, down: 1 }, { count: 3, card: 3, gaps: 1, down: 1 }, { count: 4, card: 4, gaps: 1, down: 1 }
      ];
      /** The tree's answer moves up into the prediction, and the gaps become smaller. */
      function add(m) {
        var p0 = level(m - 1), p1 = level(m), g0 = gapsOf(p0), g1 = gapsOf(p1), f = answer(m);
        ctx.run(1300, function (t) {
          for (var i = 0; i < N; i++) { st.pred[i] = Kit.lerp(p0[i], p1[i], t); st.gaps[i] = Kit.lerp(g0[i], g1[i], t); st.fit[i] = f[i] * (1 - t); }
          st.fitOn = t < .7 ? 1 : (1 - t) / .3;
          number.textContent = Kit.lerp(miss[m - 2], miss[m - 1], t).toFixed(1);
          render();
        }, Kit.ease.inOut, function () { show(sum, function (k) { return k <= m; }); });
      }
      function learn(m, done) {
        rest({ count: m - 1, card: m, gaps: 1, down: 1, fit: 1 }); draw(fit, 0);
        ctx.later(350, function () { ctx.run(1300, function (t) { draw(fit, t); }, Kit.ease.inOut, done); });
      }
      return {
        step: function (i) {
          if (!(ctx.animate && ctx.forward)) { rest(FINAL[i]); return; }
          if (i === 0) { rest(FINAL[0]); draw(line, 0); ctx.later(500, function () { ctx.run(1800, function (t) { draw(line, t); }); }); }
          else if (i === 1) { rest(FINAL[1]); ctx.run(1000, function (t) { st.grow = t; render(); }); }
          else if (i === 2) {
            rest(FINAL[2]); st.down = 0; st.h = TALL; render();
            ctx.run(1500, function (t) { st.down = t; st.h = Kit.lerp(TALL, LOW, t); render(); });
          }
          else if (i === 3) learn(2);
          else if (i === 4) { rest(FINAL[3]); add(2); }
          else learn(i - 2, function () { ctx.later(700, function () { add(i - 2); }); });
        }
      };
    }
  });

  // ---- Small steps, and when to stop ----------------------------------------------------------------------------------------
  L.scene({
    id: 'boost-steps', ch: Deck.chapter.boost, title: 'Small steps, and when to stop',
    slides: [{ id: 'boost-small-steps', label: 'Small steps, and when to stop', steps: 3 }],
    stepCount: 3,
    build: function (body, ctx) {
      var MOST = 300, full = Shop.curve(Shop.boost(1, MOST, 2), Shop.next), small = Shop.curve(Shop.boost(.1, MOST, 2), Shop.next), floor = Shop.floor(Shop.next);
      var svg = L.full(body, 1456, 656, 'Average gap on days the model has never seen, against the number of trees, for full steps and for steps of ten percent');
      var A = { x: 130, y: -50, w: 1010, h: 590, lo: 9, hi: 24 };
      function X(n) { return A.x + A.w * Math.log(n) / Math.log(MOST); }
      function Y(v) { return A.y + A.h * (1 - (v - A.lo) / (A.hi - A.lo)); }
      function curve(c) { return s('path', { class: 'g-line', pathLength: 1, d: c.map(function (v, i) { return (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(v).toFixed(1); }).join('') }); }
      function lowest(c) { return c.indexOf(Math.min.apply(null, c)) + 1; }
      [10, 12, 14, 16, 18, 20, 22, 24].forEach(function (v) { svg.append(L.line(A.x, Y(v), A.x + A.w, Y(v), { class: 'g-tick' }), txt(A.x - 14, Y(v) + 6, String(v), 18, { 'text-anchor': 'end', class: 't-muted t-mono' })); });
      [1, 3, 10, 30, 100, 300].forEach(function (n) { svg.append(L.line(X(n), Y(A.lo), X(n), Y(A.lo) + 8, { class: 'g-axis' }), txt(X(n), Y(A.lo) + 32, String(n), 18, { 'text-anchor': 'middle', class: 't-muted t-mono' })); });
      svg.append(L.line(A.x, Y(A.lo), A.x + A.w, Y(A.lo), { class: 'g-axis' }), txt(A.x + A.w / 2, Y(A.lo) + 66, 'number of trees', 22, { 'text-anchor': 'middle', class: 't-muted' }),
        txt(0, 0, 'average gap on days it has never seen', 22, { 'text-anchor': 'middle', class: 't-muted', transform: 'translate(58 ' + (A.y + A.h / 2) + ') rotate(-90)' }));
      svg.append(L.rect(A.x, Y(floor), A.w, Y(A.lo) - Y(floor) - 1, { class: 'g-week' }), txt(A.x + 18, Y(floor) + 32, 'pure chance: nobody can predict this part', 20, { class: 't-muted' }));
      var a = curve(full), b = curve(small), na = lowest(full), nb = lowest(small);
      a.style.stroke = 'var(--bb)';
      var la = s('g.tween', txt(X(MOST) + 22, Y(full[MOST - 1]) - 6, 'full steps', 28, { style: 'font-weight:700;fill:var(--bb)' }), txt(X(MOST) + 22, Y(full[MOST - 1]) + 22, 'soon learns noise', 20, { class: 't-muted' }));
      var lb = s('g.tween', txt(X(MOST) + 22, Y(small[MOST - 1]) + 16, '10 % of every step', 28, { class: 't-k', style: 'font-weight:700' }), txt(X(MOST) + 22, Y(small[MOST - 1]) + 44, 'learning rate 0.1', 20, { class: 't-muted' }));
      var stop = s('g', { show: '2' }, L.line(X(nb), Y(small[nb - 1]) - 20, X(nb), Y(small[nb - 1]) - 176, { style: 'stroke:var(--ink);stroke-width:3' }),
        s('circle', { cx: X(nb), cy: Y(small[nb - 1]), r: 11, style: 'fill:var(--bg);stroke:var(--ink);stroke-width:4' }),
        txt(X(nb), Y(small[nb - 1]) - 218, 'stop here', 30, { 'text-anchor': 'middle', style: 'font-weight:700' }), txt(X(nb), Y(small[nb - 1]) - 189, nb + ' trees', 22, { 'text-anchor': 'middle', class: 't-muted' }));
      svg.append(a, b, la, lb, stop);
      body.appendChild(h('div.y-foot', { style: 'bottom:-44px', text: 'Computed on the made-up shop: trees learn from year one and are tested on year two.' }));
      function draw(p, t) { p.style.strokeDasharray = t < 1 ? '1 1' : ''; p.style.strokeDashoffset = t < 1 ? 1 - t : ''; }
      return {
        step: function (i) {
          var play = ctx.animate && ctx.forward;
          draw(a, 1); draw(b, 1); la.style.opacity = 1; b.style.opacity = i ? 1 : 0; lb.style.opacity = i ? 1 : 0;
          if (play && i < 2) {
            var p = i ? b : a, lab = i ? lb : la;
            draw(p, 0); lab.style.opacity = 0;
            ctx.later(350, function () { ctx.run(2200, function (t) { draw(p, t); }, Kit.ease.inOut, function () { lab.style.opacity = 1; }); });
          }
        }
      };
    }
  });

  // ---- The same small trees, asked in two ways ---------------------------------------------------------------------------------
  L.scene({
    id: 'boost-forest', ch: Deck.chapter.boost, title: 'The same small trees, asked in two ways',
    slides: [{ id: 'boost-vs-forest', label: 'Forest against boosting', steps: 2 }],
    stepCount: 2,
    build: function (body, ctx) {
      var FROM = 17 * 7, days = Shop.next.slice(FROM, FROM + N), COUNT = 100, svg = L.full(body, 1456, 656, 'One hundred small trees, averaged on the left and added one after another on the right, against the true pattern');
      function off(model, count) { return Shop.next.reduce(function (a, d) { return a + Math.abs(Shop.predict(model, d, count) - d.truth); }, 0) / Shop.next.length; }
      var sides = [
        { x: 60, name: 'Random forest', how: '100 small trees at the same time, averaged', model: Shop.forest(COUNT, 2, 3), cls: '.forest', col: 'var(--q)' },
        { x: 796, name: 'Boosting', how: '100 small trees, one after another', model: Shop.boost(.1, 300, 2), cls: '', col: 'var(--k)' }
      ];
      var DXS = 15, TOP = 36, HH = 420, MAX = 260;
      function Y(v) { return TOP + HH * (1 - v / MAX); }
      sides.forEach(function (sd) {
        var w = N * DXS;
        sd.miss = s('path', { class: 'g-miss' }); sd.line = s('path.g-line' + sd.cls);
        sd.num = txt(sd.x + w / 2, TOP + HH + 84, '', 64, { 'text-anchor': 'middle', class: 't-neg', style: 'font-weight:700' });
        sd.at = counts(sd.model);
        svg.append(weekends(days, sd.x, DXS, TOP, HH), L.line(sd.x, Y(0), sd.x + w, Y(0), { class: 'g-axis' }),
          txt(sd.x, -44, sd.name, 36, { style: 'font-weight:700;fill:' + sd.col }), txt(sd.x, -8, sd.how, 23, { class: 't-ink2' }),
          sd.miss, s('path', { class: 'g-truth', d: steps(function (i) { return Y(days[i].truth); }, sd.x, DXS) }), sd.line, sd.num,
          txt(sd.x + w / 2, TOP + HH + 116, 'items away from the true pattern', 21, { 'text-anchor': 'middle', class: 't-muted' }));
      });
      /** Prediction of the shown days and the distance from the truth over the whole year, at a few tree counts. */
      function counts(model) {
        return [1, 2, 3, 5, 8, 12, 18, 26, 36, 50, 70, 100].map(function (n) { return { n: n, level: days.map(function (d) { return Shop.predict(model, d, n); }), off: off(model, n) }; });
      }
      var tally = txt(728, TOP + HH + 60, '', 30, { 'text-anchor': 'middle', class: 't-mono', style: 'font-weight:600' }), tallyLabel = txt(728, TOP + HH + 88, 'trees', 20, { 'text-anchor': 'middle', class: 't-muted' });
      svg.append(tally, tallyLabel);
      var top = days.reduce(function (m, d, i) { return d.truth > days[m].truth ? i : m; }, 0);   // the label sits on the highest day
      sides.forEach(function (sd) { svg.appendChild(txt(sd.x + (top + .5) * DXS, Y(days[top].truth) - 12, 'true pattern', 21, { 'text-anchor': 'middle', class: 't-v', style: 'font-weight:600' })); });
      body.appendChild(h('div', { show: '1', style: 'position:absolute;left:0;right:0;bottom:-52px;text-align:center;font-size:23px;color:var(--ink2)' },
        'To be fair: a usual forest grows deep trees and gets to ' + off(Shop.forest(COUNT, 30, 3)).toFixed(1) + '.'));
      /** k runs over the list of tree counts; between two of them the picture is interpolated. */
      function render(k) {
        var i = Math.min(Math.floor(k), 10), t = k - i;
        sides.forEach(function (sd) {
          var a = sd.at[i], b = sd.at[i + 1], lv = a.level.map(function (v, j) { return Kit.lerp(v, b.level[j], t); });
          sd.line.setAttribute('d', steps(function (j) { return Y(lv[j]); }, sd.x, DXS));
          sd.miss.setAttribute('d', lv.map(function (v, j) { var y0 = Y(Math.max(v, days[j].truth)), y1 = Y(Math.min(v, days[j].truth)); return 'M' + (sd.x + j * DXS) + ' ' + y0.toFixed(1) + 'h' + DXS + 'V' + y1.toFixed(1) + 'h' + -DXS + 'z'; }).join(''));
          sd.num.textContent = Kit.lerp(a.off, b.off, t).toFixed(1);
        });
        tally.textContent = String(Math.round(Kit.lerp(sides[0].at[i].n, sides[0].at[i + 1].n, t)));
      }
      return {
        step: function (i) {
          if (i === 0 && ctx.animate && ctx.forward) { render(0); ctx.later(900, function () { ctx.run(5000, function (t) { render(11 * t); }, Kit.ease.inOut); }); }
          else render(11);
        }
      };
    }
  });
})();
