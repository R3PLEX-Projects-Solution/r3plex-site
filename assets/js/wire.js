/* Hero: conceptual isometric structural wireframe (generated SVG). Restored from the pre-Rev.03 homepage. */
(function () {
  var svg = document.getElementById('wire'); if (!svg) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var BX = 6, BY = 4, FL = 5, S = 40, H = 0.95, OX = 300, OY = 360, c30 = Math.cos(Math.PI / 6), s30 = 0.5;
  function P(x, y, z) { return [OX + (x - y) * c30 * S, OY + (x + y) * s30 * S - z * H * S]; }
  function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; }
  function line(a, b, cls, delay) {
    var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': cls + (reduce ? '' : ' draw') });
    l.style.setProperty('--len', len.toFixed(1)); if (delay != null) l.style.setProperty('--d', delay.toFixed(2) + 's');
    return l;
  }
  function poly(pts, cls) { return el('polygon', { points: pts.map(function (p) { return p.join(','); }).join(' '), 'class': cls }); }
  var ox = -BX / 2 + 0.2, oy = -BY / 2 - 2.0;
  function Q(x, y, z) { return P(x + ox, y + oy, z); }
  var i, j, f, z;
  for (i = -2; i <= BX + 2; i++) line(Q(i, -2, 0), Q(i, BY + 2, 0), 'grid-l', 0);
  for (j = -2; j <= BY + 2; j++) line(Q(-2, j, 0), Q(BX + 2, j, 0), 'grid-l', 0);
  for (f = 1; f <= FL; f++) poly([Q(0, 0, f), Q(BX, 0, f), Q(BX, BY, f), Q(0, BY, f)], 'slab');
  poly([Q(0.15, 0.15, 3), Q(3.85, 0.15, 3), Q(3.85, BY - 0.15, 3), Q(0.15, BY - 0.15, 3)], 'hilite');
  if (!reduce) { var sc = poly([Q(0, 0, 0), Q(BX, 0, 0), Q(BX, BY, 0), Q(0, BY, 0)], 'scan'); sc.style.setProperty('--scanY', (-FL * H * S) + 'px'); }
  for (i = 0; i <= BX; i++) for (j = 0; j <= BY; j++) {
    var edge = i === 0 || j === 0 || i === BX || j === BY;
    line(Q(i, j, 0), Q(i, j, FL), edge ? 'col' : 'beam-i', 0.1 + (i + j) * 0.04);
  }
  for (f = 1; f <= FL; f++) {
    var d = 0.35 + f * 0.18, top = f === FL;
    for (j = 0; j <= BY; j++) line(Q(0, j, f), Q(BX, j, f), top ? 'roof' : (j === 0 || j === BY ? 'beam' : 'beam-i'), d);
    for (i = 0; i <= BX; i++) line(Q(i, 0, f), Q(i, BY, f), top ? 'roof' : (i === 0 || i === BX ? 'beam' : 'beam-i'), d + 0.05);
  }
  var cx = -1.3, cy = BY + 0.9, ch = FL + 1.8;
  [[0, 0], [0.35, 0], [0.35, 0.35], [0, 0.35]].forEach(function (o) { line(Q(cx + o[0], cy + o[1], 0), Q(cx + o[0], cy + o[1], ch), 'crane', 0.9); });
  for (z = 0; z < ch; z += 0.55) { line(Q(cx, cy, z), Q(cx + 0.35, cy, z + 0.55), 'crane', 1); line(Q(cx + 0.35, cy, z), Q(cx, cy, z + 0.55), 'crane', 1); }
  line(Q(cx - 1.6, cy + 0.17, ch), Q(cx + 5.6, cy + 0.17, ch), 'crane', 1.3);
  line(Q(cx + 0.17, cy + 0.17, ch + 0.9), Q(cx + 5.6, cy + 0.17, ch), 'crane', 1.4);
  line(Q(cx + 0.17, cy + 0.17, ch + 0.9), Q(cx - 1.6, cy + 0.17, ch), 'crane', 1.4);
  line(Q(cx + 3.8, cy + 0.17, ch), Q(cx + 3.8, cy + 0.17, ch - 1.4), 'crane', 1.6);
  [[0.15, 0.15], [3.85, 0.15], [3.85, BY - 0.15], [0.15, BY - 0.15]].forEach(function (v) { var p = Q(v[0], v[1], 3); el('circle', { cx: p[0], cy: p[1], r: 4, 'class': 'vtx' }); });
})();
