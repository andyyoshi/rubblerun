/* Live five-bar linkage, drawn from the same geometry as the CAD.
 *
 *   base     60 mm between the two servo axes
 *   crank    50 mm
 *   coupler 105 mm
 *   wheel    80 mm diameter
 *
 * Three modes:
 *   height  the wheel sweeps from 100 mm to 180 mm of ride height
 *   swing   the cranks offset, carrying the axle fore and aft
 *   ground  two legs on a scrolling uneven floor, body held level
 */
(function () {
  'use strict';

  var BASE = 60, CRANK = 50, COUPLER = 105, WHEEL_R = 40;

  var cv = document.getElementById('leg');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var readA = document.getElementById('ro-a'), readB = document.getElementById('ro-b');
  var labA = document.getElementById('ro-la'), labB = document.getElementById('ro-lb');

  var W = 0, H = 0, S = 1, OX = 0, OY = 0, mode = 'height', t0 = performance.now();

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = cv.getBoundingClientRect();
    W = Math.max(300, rect.width || 600);
    H = Math.round(W * 0.66);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = Math.min(W / 250, H / 245);          // mm -> px
    OX = W / 2 - 28 * S;                     // model x = 0 lands here
    OY = H * 0.13;                           // the wheel needs the room below
  }

  function P(x, y) { return { x: OX + x * S, y: OY + y * S }; }

  /* forward kinematics: the axle from two crank angles, in millimetres */
  function solve(tLdeg, tRdeg) {
    var r = Math.PI / 180;
    var B = { x: CRANK * Math.cos(tLdeg * r), y: CRANK * Math.sin(tLdeg * r) };
    var D = { x: BASE - CRANK * Math.cos(tRdeg * r), y: CRANK * Math.sin(tRdeg * r) };
    var dx = D.x - B.x, dy = D.y - B.y, d = Math.hypot(dx, dy);
    if (d > 2 * COUPLER || d === 0) return null;
    var a = d / 2, h = Math.sqrt(Math.max(0, COUPLER * COUPLER - a * a));
    var mx = B.x + dx * a / d, my = B.y + dy * a / d;
    var ux = -dy / d, uy = dx / d;
    var c1 = { x: mx + ux * h, y: my + uy * h };
    var c2 = { x: mx - ux * h, y: my - uy * h };
    return { B: B, D: D, C: c1.y > c2.y ? c1 : c2 };
  }

  /* crank angle that puts the axle a wanted distance below the servo axis */
  function crankForDepth(depth) {
    var best = 21, err = 1e9;
    for (var p = -40; p <= 110; p += 0.5) {
      var g = solve(90 + p, 90 + p);
      if (!g) continue;
      var e = Math.abs(g.C.y - depth);
      if (e < err) { err = e; best = p; }
    }
    return best;
  }

  function ease(t) { return 0.5 - 0.5 * Math.cos(t * Math.PI * 2); }

  /* ------------------------------------------------------------- drawing */
  function seg(p, q, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
  }

  function dot(p, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, 6.2832);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function plate(x0, x1) {
    var a = P(x0, 0), b = P(x1, 13);
    var r = 4;
    ctx.beginPath();
    ctx.moveTo(a.x + r, a.y);
    ctx.lineTo(b.x - r, a.y);
    ctx.quadraticCurveTo(b.x, a.y, b.x, a.y + r);
    ctx.lineTo(b.x, b.y - r);
    ctx.quadraticCurveTo(b.x, b.y, b.x - r, b.y);
    ctx.lineTo(a.x + r, b.y);
    ctx.quadraticCurveTo(a.x, b.y, a.x, b.y - r);
    ctx.lineTo(a.x, a.y + r);
    ctx.quadraticCurveTo(a.x, a.y, a.x + r, a.y);
    ctx.fillStyle = '#39424D';
    ctx.fill();
    ctx.strokeStyle = '#5C6A78';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function wheel(c) {
    var p = P(c.x, c.y), r = WHEEL_R * S;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, 6.2832);
    ctx.fillStyle = '#11161B';
    ctx.fill();
    ctx.lineWidth = Math.max(3, r * 0.13);
    ctx.strokeStyle = '#232B33';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 0.56, 0, 6.2832);
    ctx.strokeStyle = 'rgba(255,255,255,.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(3, r * 0.13), 0, 6.2832);
    ctx.fillStyle = '#F3F6F8';
    ctx.fill();
  }

  /* one leg, drawn at a station on the chassis */
  function leg(g, station, tint) {
    if (!g) return;
    var col = tint || '#FF6B2C';
    var O1 = P(station, 0), O2 = P(station + BASE, 0);
    var B = P(station + g.B.x, g.B.y), D = P(station + g.D.x, g.D.y), C = P(station + g.C.x, g.C.y);
    var lw = Math.max(4, S * 1.6);

    // servo bodies between the plate and the shaft line
    [0, BASE].forEach(function (sx) {
      var a = P(station + sx - 10, 12), b = P(station + sx + 10, -2);
      ctx.fillStyle = '#2A323B';
      ctx.fillRect(a.x, Math.min(a.y, b.y), b.x - a.x, Math.abs(b.y - a.y));
    });

    seg(O1, B, col, lw);
    seg(O2, D, col, lw);
    seg(B, C, col, lw);
    seg(D, C, col, lw);
    dot(O1, 5, '#0A0E12', '#F3F6F8');
    dot(O2, 5, '#0A0E12', '#F3F6F8');
    dot(B, 4, '#0A0E12', col);
    dot(D, 4, '#0A0E12', col);
    wheel({ x: station + g.C.x, y: g.C.y });
    dot(C, 3.2, '#F3F6F8', '#F3F6F8');
  }

  function readout(la, va, lb, vb) {
    if (labA) labA.textContent = la;
    if (readA) readA.innerHTML = va;
    if (labB) labB.textContent = lb;
    if (readB) readB.innerHTML = vb;
  }

  /* -------------------------------------------------------------- frames */
  function frameHeight(t) {
    var phi = 21 + ease((t / 9000) % 1) * 79;
    var g = solve(90 + phi, 90 + phi);
    plate(-70, 150);
    leg(g, 0);
    readout('Ride height', (g.C.y + WHEEL_R).toFixed(0) + '<em>mm</em>',
            'Crank, from vertical', phi.toFixed(0) + '<em>deg</em>');
  }

  function frameSwing(t) {
    var psi = -45 + ease((t / 8500) % 1) * 90;
    var g = solve(111.2 + psi, 111.2 - psi);

    // dotted path of the axle
    ctx.save();
    ctx.setLineDash([2, 7]);
    ctx.strokeStyle = 'rgba(243,246,248,.45)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    var first = true;
    for (var p = -45; p <= 45; p += 1.5) {
      var q = solve(111.2 + p, 111.2 - p);
      if (!q) continue;
      var s = P(q.C.x, q.C.y);
      if (first) { ctx.moveTo(s.x, s.y); first = false; } else ctx.lineTo(s.x, s.y);
    }
    ctx.stroke();
    ctx.restore();

    plate(-70, 150);
    leg(g, 0);
    readout('Axle, from centre', (g.C.x - 30).toFixed(0) + '<em>mm</em>',
            'Ride height', (g.C.y + WHEEL_R).toFixed(0) + '<em>mm</em>');
  }

  function groundAt(x, s) {
    var u = (x + s * 120) / 34;
    return 152 + 21 * Math.sin(u) + 8 * Math.sin(u * 2.6 + 1.1);
  }

  function frameGround(t) {
    var s = t / 900;
    plate(-80, 165);

    ctx.save();
    ctx.strokeStyle = '#3A4753';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (var i = -20; i <= W + 20; i += 5) {
      var xm = (i - OX) / S;
      var p = P(xm, groundAt(xm, s));
      if (i === -20) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();

    var stations = [-58, 92], clear = [];
    stations.forEach(function (st) {
      var gy = groundAt(st, s);
      clear.push(gy);
      leg(solve(90 + crankForDepth(gy - WHEEL_R), 90 + crankForDepth(gy - WHEEL_R)), st);
    });

    readout('Front clearance', clear[0].toFixed(0) + '<em>mm</em>',
            'Rear clearance', clear[1].toFixed(0) + '<em>mm</em>');
  }

  function loop(now) {
    if (!W) resize();
    ctx.clearRect(0, 0, W, H);
    var t = now - t0;
    if (mode === 'height') frameHeight(t);
    else if (mode === 'swing') frameSwing(t);
    else frameGround(t);
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------- wire */
  var pills = document.querySelectorAll('[data-mode]');
  Array.prototype.forEach.call(pills, function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.mode;
      Array.prototype.forEach.call(pills, function (o) { o.classList.toggle('on', o === b); });
    });
  });
  window.addEventListener('resize', function () { W = 0; resize(); });

  resize();
  requestAnimationFrame(loop);
})();
