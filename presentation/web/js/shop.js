/* The supermarket of the first slide: people queue on the right, walk in and come out on the left with a full cart, under a shining sun.
   L.shop() returns {g, draw(seconds), period}: every picture depends only on the time, and the animation repeats after `period` seconds. */
(function () {
  'use strict';
  var s = Kit.s, L = Deck.lib, G = 610;                                      // G: the ground
  var WALL = [430, 1026], DOOR = 70, EVERY = 1.9, SPEED = 135, FRONT = 1164, GAP = 84, SLOTS = 7, STRIDE = 84;
  var FAR = 'color-mix(in srgb, black 24%, ', LEG = 36, HIP = 77.5, ANKLE = 6;
  // One look per person: size, skin, hair, top, trousers.
  var LOOKS = [
    { k: 1, skin: '#e9b78f', hair: '#3b2a20', cut: 'short', top: 'var(--q)', legs: '#3d4654' },
    { k: .95, skin: '#8a5a3b', hair: '#1f1a18', cut: 'bun', top: 'var(--k)', legs: '#2f3b55' },
    { k: 1.04, skin: '#f3cfae', hair: '#a9763f', cut: 'short', top: '#c9a227', legs: '#54452f', bag: 'var(--neg)' },
    { k: .93, skin: '#d79a6c', hair: '#2a211c', cut: 'long', top: 'var(--neck)', legs: '#3d4654' },
    { k: 1.02, skin: '#6b4429', hair: '#17130f', cut: 'short', top: 'var(--v)', legs: '#463a4f', phone: true },
    { k: .96, skin: '#f0c6a4', hair: '#b8bcc2', cut: 'bun', top: 'var(--z)', legs: '#5a5f68', bag: '#c9a227' },
    { k: 1, skin: '#c98d5e', hair: '#2a211c', cut: 'cap', cap: 'var(--neg)', top: '#6d7f94', legs: '#2f3b55' },
    { k: .97, skin: '#e9b78f', hair: '#8c4a26', cut: 'long', top: 'var(--spam)', legs: '#3d4654', child: { k: .62, skin: '#e9b78f', hair: '#8c4a26', cut: 'short', top: '#c9a227', legs: '#2f5f86' } },
    { k: 1.05, skin: '#f3cfae', hair: '#d8dbdf', cut: 'short', top: 'var(--neck)', legs: '#54452f' },
    { k: .94, skin: '#a8703f', hair: 'var(--q)', cut: 'scarf', top: 'var(--q)', legs: '#463a4f' },
    { k: 1.01, skin: '#e2ab80', hair: '#4a3224', cut: 'short', top: 'var(--k)', legs: '#3d4654', phone: true },
    { k: .95, skin: '#f3cfae', hair: '#d9a441', cut: 'long', top: 'var(--v)', legs: '#2f3b55', bag: 'var(--neck)' },
    { k: 1.03, skin: '#54351f', hair: '#17130f', cut: 'cap', cap: 'var(--v)', top: '#c9a227', legs: '#5a5f68' },
    { k: .98, skin: '#d79a6c', hair: '#6a4a33', cut: 'bun', top: 'var(--neg)', legs: '#2f3b55' }
  ];
  function smooth(t) { t = Kit.clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function limb(colour, w) { return s('path', { style: 'fill:none;stroke:' + colour + ';stroke-width:' + w + ';stroke-linecap:round;stroke-linejoin:round' }); }

  // ---- What is in the cart and on the shelves: drawn upwards from (0, 0) ---------------------------------------------------
  var GOODS = {
    bottle: function (c) { return s('path', { d: 'M-7 0V-24q0-6 4-9V-42h6v9q4 3 4 9V0z', style: 'fill:' + c }); },
    box: function (c) { return s('g', L.rect(-10, -34, 20, 34, { rx: 2, style: 'fill:' + c }), L.rect(-10, -24, 20, 8, { style: 'fill:#fff;fill-opacity:.75' })); },
    can: function (c) { return s('g', L.rect(-8, -22, 16, 22, { rx: 3, style: 'fill:' + c }), L.rect(-8, -15, 16, 7, { style: 'fill:#fff;fill-opacity:.75' })); },
    fruit: function (c) { return s('g', [[-9, -7], [9, -7], [0, -20]].map(function (p) { return s('circle', { cx: p[0], cy: p[1], r: 8.5, style: 'fill:' + c }); })); },
    bread: function () { return s('path', { d: 'M-5 0L8-52q3-7 9-4t3 9L8 0z', style: 'fill:#c98a45' }); },
    leek: function () { return s('g', s('path', { d: 'M-3 0L-6-34h9L4 0z', style: 'fill:#e6efd2' }), s('path', { d: 'M-6-32L-18-60l12 9 3-14 5 14 11-8-9 27z', style: 'fill:var(--v)' })); }
  };
  var TINTS = ['var(--k)', 'var(--q)', 'var(--v)', 'var(--neck)', '#c9a227', 'var(--neg)', 'var(--z)'];

  /** The cart in front of a person who walks to the left: handle at (0, -100), wheels on the ground. */
  function cart(n) {
    var line = 'fill:none;stroke:var(--ink2);stroke-width:4;stroke-linecap:round;stroke-linejoin:round', load = [['bread', 'leek', 'box'], ['bottle', 'box', 'leek'], ['leek', 'fruit', 'bottle'], ['box', 'bread', 'fruit']][n % 4];
    return s('g', load.map(function (name, k) { return L.place(GOODS[name](TINTS[(n + 2 * k) % TINTS.length]), -34 - 24 * k, -56, 1.05); }),
      s('path', { d: 'M-14-90L-102-82L-92-46H-22z', style: 'fill:var(--bg);fill-opacity:.55;stroke:none' }),
      s('path', { d: 'M4-102L-12-96L-22-46H-92L-102-82L-14-90M-18-68L-97-64M-40-88V-46M-62-86V-46M-83-84V-46', style: line + ';stroke-width:3' }),
      s('path', { d: 'M4-102L-12-96L-24-26H-92', style: line }), [-34, -86].map(function (x) { return s('circle', { cx: x, cy: -9, r: 8, style: 'fill:var(--bg);stroke:var(--ink2);stroke-width:4' }); }),
      s('path', { d: 'M-34-26V-17M-86-26V-17', style: line }));
  }

  function person(o, n) {
    var far = { leg: limb(FAR + o.legs + ')', 14), arm: limb(FAR + o.top + ')', 11), shoe: limb('var(--ink)', 9), hand: s('circle', { r: 6, style: 'fill:' + o.skin }) };
    var near = { leg: limb(o.legs, 14), arm: limb(FAR.replace('24%', '10%') + o.top + ')', 11), shoe: limb('var(--ink)', 9), hand: s('circle', { r: 6, style: 'fill:' + o.skin }) };
    var hair = 'fill:' + o.hair, top = s('g',
      o.cut === 'long' ? s('path', { d: 'M0-172q22 0 21 24l-1 26q-10 6-18 1z', style: hair }) : null,
      L.rect(-5, -142, 11, 16, { style: 'fill:' + o.skin }), L.rect(-17, -134, 35, 68, { rx: 14, style: 'fill:' + o.top }),
      s('circle', { cx: 0, cy: -153, r: 17, style: 'fill:' + o.skin }), s('circle', { cx: -16.5, cy: -151, r: 3.5, style: 'fill:' + o.skin }),
      o.cut === 'scarf' ? s('path', { d: 'M-9-168Q4-178 15-166Q23-155 19-138Q16-124 -6-128Q-13-131 -8-137Q0-146 -9-168z', style: 'fill:' + FAR.replace('24%', '30%') + o.hair + ')' })
        : s('path', { d: 'M-15-161q3-13 16-13q18 1 18 21q0 9-5 14q-3-14-9-20q-11 2-20-2z', style: hair }),
      o.cut === 'bun' ? s('circle', { cx: 15, cy: -169, r: 8, style: hair }) : null,
      o.cut === 'cap' ? s('path', { d: 'M-15-160q1-15 16-15t17 15zM-14-160h-15q0-6 8-6h9z', style: 'fill:' + o.cap }) : null);
    var bag = o.bag ? s('g', s('path', { d: 'M8-134L20-82', style: 'fill:none;stroke:' + o.bag + ';stroke-width:4' }), L.rect(6, -88, 30, 34, { rx: 5, style: 'fill:' + o.bag })) : null;
    var phone = o.phone ? L.rect(-38, -128, 8, 18, { rx: 2, style: 'fill:var(--ink)' }) : null, push = n == null ? null : cart(n), child = o.child ? person(o.child) : null;
    var body = s('g', far.arm, far.hand, far.leg, far.shoe, near.leg, near.shoe, top, bag, phone, near.arm, near.hand), g = s('g', push ? L.place(push, -40, 0) : null, body, child ? child.g : null);

    function leg(e, phase, walk, hip) {
      // The foot stands still on the ground for 60 % of a stride and swings forward for the rest; the knee follows from the two lengths.
      phase -= Math.floor(phase);
      var reach = .3 * STRIDE, u = (phase - .6) / .4, x = walk * (phase < .6 ? -reach + 2 * reach * phase / .6 : reach - 2 * reach * smooth(u)), y = -ANKLE - (phase < .6 ? 0 : walk * 13 * Math.sin(Math.PI * u));
      var dx = x, dy = y - hip, d = Math.min(Math.hypot(dx, dy), 2 * LEG - .01), bend = Math.sqrt(LEG * LEG - d * d / 4), kx = dx / 2 - bend * dy / d, ky = hip + dy / 2 + bend * dx / d;
      if (kx > dx / 2) { kx = dx - kx; ky = 2 * hip + dy - ky; }
      e.leg.setAttribute('d', 'M0 ' + hip.toFixed(1) + 'L' + kx.toFixed(1) + ' ' + ky.toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1));
      e.shoe.setAttribute('d', 'M' + (x + 2).toFixed(1) + ' ' + (y + 2).toFixed(1) + 'h-11');
    }
    function arm(e, x, y, ex, ey) { e.arm.setAttribute('d', 'M2-122L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1)); e.hand.setAttribute('cx', x.toFixed(1)); e.hand.setAttribute('cy', y.toFixed(1)); }
    /** walk: 0 stands, 1 walks; way: distance walked, it sets the legs. */
    function pose(x, way, walk, pushing) {
      var phase = way / (STRIDE * o.k) + .3, drop = walk * (3 + 2 * Math.cos(4 * Math.PI * phase)), swing = Math.sin(2 * Math.PI * (phase - .3)) * 20 * walk;
      L.place(g, x.toFixed(1), G, o.k);
      leg(near, phase, walk, drop - HIP); leg(far, phase + .5, walk, drop - HIP);
      [top, bag, phone].forEach(function (e) { if (e) L.place(e, pushing ? -2 : 0, drop.toFixed(1)); });
      if (push) push.style.display = pushing ? '' : 'none';
      if (phone) phone.style.display = pushing || walk > .5 ? 'none' : '';
      if (pushing) { arm(near, -36, -101, -12, -98); arm(far, -36, -103, -14, -101); }
      else {
        if (o.phone && walk <= .5) arm(near, -31, -113, -4, -98); else arm(near, 2 - swing, -78, 5 - swing * .4, -99);
        arm(far, 2 + swing, -78, 5 + swing * .4, -99);
      }
      if (child) { child.pose(0, way / o.k, walk, false); L.place(child.g, pushing ? 46 : 38, 0, o.child.k); }
    }
    return { g: g, pose: pose };
  }

  function building() {
    var rnd = L.rng(5), names = ['bottle', 'box', 'can', 'fruit'], W = 166, wall = WALL[1] - WALL[0];
    var back = s('g', [WALL[0] - DOOR, WALL[1]].map(function (x) { return L.rect(x, 372, DOOR, G - 372, { style: 'fill:color-mix(in srgb, var(--v) 34%, var(--bg))' }); }));
    var windows = [0, 1, 2].map(function (k) {
      var x = WALL[0] + 27 + k * (W + 22), g = s('g', L.rect(x, 316, W, 226, { rx: 4, style: 'fill:color-mix(in srgb, #ffd27a 30%, var(--bg))' }));
      [406, 470, 534].forEach(function (y) {
        for (var i = 0; i < 6; i++) g.appendChild(L.place(GOODS[names[Math.floor(rnd() * 4)]](TINTS[Math.floor(rnd() * TINTS.length)]), x + 18 + i * 26, y, .92));
        g.appendChild(L.rect(x, y, W, 6, { style: 'fill:color-mix(in srgb, var(--ink2) 55%, var(--bg))' }));
      });
      g.appendChild(L.rect(x, 316, W, 226, { rx: 4, style: 'fill:none;stroke:var(--v);stroke-width:6' }));
      return g;
    });
    var stripes = Array.from({ length: 17 }, function (_, i) { var w = (wall - 24) / 17, x = WALL[0] + 12 + i * w; return s('path', { d: 'M' + x + ' 270h' + w + 'v44a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + -w + ' 0z', style: 'fill:' + (i % 2 ? 'var(--bg)' : 'var(--neg)') }); });
    var front = s('g', L.rect(WALL[0], 250, wall, G - 250, { style: 'fill:color-mix(in srgb, var(--v) 16%, var(--bg))' }), L.rect(WALL[0], 572, wall, G - 572, { style: 'fill:color-mix(in srgb, var(--v) 34%, var(--bg))' }), windows, stripes,
      L.rect(WALL[0] - 24, 168, wall + 48, 104, { rx: 10, style: 'fill:var(--v)' }), L.type((WALL[0] + WALL[1]) / 2, 240, 'SUPERMARKET', 62, { 'text-anchor': 'middle', style: 'font-weight:700;letter-spacing:5px;fill:var(--bg)' }),
      [WALL[0] - DOOR - 16, WALL[1] - 10].map(function (x) { return L.rect(x, 350, DOOR + 26, 24, { rx: 6, style: 'fill:var(--v)' }); }));
    return { back: back, front: front };
  }

  /** The sun: the rays turn slowly and get longer and shorter one after the other. turn(t): t = 0..1 is one period, the end looks like the start. */
  function sun(x, y) {
    var N = 12, GOLD = '#f7b733', rays = Array.from({ length: N }, function () { return s('line', { x1: 0, x2: 0, y1: -78, style: 'stroke:' + GOLD + ';stroke-width:11;stroke-linecap:round' }); }), glow = s('circle', { style: 'fill:' + GOLD + ';fill-opacity:.2' });
    function turn(t) {
      rays.forEach(function (e, k) {
        e.setAttribute('transform', 'rotate(' + (360 * k / N + 120 * t).toFixed(2) + ')');
        e.setAttribute('y2', (-(k % 2 ? 98 : 112) - 10 * Math.sin(2 * Math.PI * (9 * t - 2 * k / N))).toFixed(1));
      });
      glow.setAttribute('r', (68 + 4 * Math.sin(2 * Math.PI * 9 * t)).toFixed(1));
    }
    return { g: L.place(s('g', glow, rays, s('circle', { r: 56, style: 'fill:' + GOLD })), x, y), turn: turn };
  }

  L.shop = function () {
    var sky = sun(1384, -28), house = building(), people = LOOKS.map(person), period = LOOKS.length * EVERY;
    var g = s('g', sky.g, house.back, people.map(function (p) { return p.g; }), house.front, L.line(-72, G, 1528, G, { style: 'stroke:var(--ink);stroke-width:5' }));
    /** Position of a person `t` seconds after leaving the queue: before that they move up one place whenever somebody leaves. */
    function where(t) {
      var x = FRONT, walk = 0;
      for (var j = 1; j <= SLOTS; j++) { var u = (t + j * EVERY - .09 * j) / .85; x += GAP * (1 - smooth(u)); if (u > 0 && u < 1) walk = Math.max(walk, Math.min(1, 5 * u * (1 - u))); }
      if (t > 0) { var a = .5; x -= t < a ? SPEED * t * t / (2 * a) : SPEED * (t - a / 2); walk = Math.min(1, t / a); }
      return { x: x, walk: walk };
    }
    function draw(seconds) {
      sky.turn(seconds / period % 1);
      people.forEach(function (p, k) {
        var t = (seconds - k * EVERY + SLOTS * EVERY) % period; if (t < 0) t += period; t -= SLOTS * EVERY;
        var at = where(t); p.pose(at.x, FRONT - at.x + 100 * STRIDE, at.walk, at.x < (WALL[0] + WALL[1]) / 2);
      });
    }
    return { g: g, draw: draw, period: period };
  };
})();
