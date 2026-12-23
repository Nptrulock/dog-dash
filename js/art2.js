/* Dog Dash v2 Squishy Friends (drawn from Wesley's real plushes, generic names). Each fits ~[-46,46]x[-60,46], feet at y≈45. */
(function () {
  const A = window.DDArt, { P, ell, rr, eye, cheek, smile, openMouth, OL, SQ_ANCH } = A, TAU = Math.PI * 2;
  const X = window.DDArtExtra = {};
  const anch = (id, top, ey, ew, hy, hr) => { SQ_ANCH[id] = { top: { x: 0, y: top }, eyes: { x: 0, y: ey, w: ew || 36 }, neck: { x: 0, y: 34 }, head: { x: 0, y: hy == null ? 0 : hy, r: hr || 52 } }; };
  function fuzzy(c, x, y, r, col, n, amp) { c.beginPath(); n = n || 18; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, q = r + (i % 2 ? amp || 2.5 : -(amp || 2.5) * .3); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); P(c, col); }
  function scallopEll(c, x, y, rx, ry, col, n) { c.beginPath(); n = n || 16; for (let i = 0; i <= n; i++) { const a0 = i / n * TAU, a1 = (i + .5) / n * TAU; const p0 = [x + Math.cos(a0) * rx, y + Math.sin(a0) * ry], p1 = [x + Math.cos(a1) * rx * 1.08, y + Math.sin(a1) * ry * 1.08]; if (!i) c.moveTo(p0[0], p0[1]); else c.quadraticCurveTo(c._px, c._py, p0[0], p0[1]); c._px = p1[0]; c._py = p1[1]; } c.closePath(); P(c, col); }
  function lashed(c, x, y, s) { c.beginPath(); c.arc(x, y, 6 * s, Math.PI * .15, Math.PI * .85); c.lineWidth = 3; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); [[-5, 4, -8, 8], [0, 6, 0, 10], [5, 4, 8, 8]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(x + a * s, y + b * s); c.lineTo(x + d * s, y + e * s); c.lineWidth = 2; c.stroke(); }); }
  function glitterEye(c, x, y, r, t) {
    ell(c, x, y, r, r * 1.05); P(c, '#ff6fae', 3); ell(c, x, y, r * .78, r * .82); c.fillStyle = '#2a1640'; c.fill();
    const g = c.createRadialGradient(x, y + r * .3, 1, x, y, r * .8); g.addColorStop(0, 'rgba(180,120,255,.8)'); g.addColorStop(1, 'rgba(42,22,64,0)'); ell(c, x, y, r * .78, r * .82); c.fillStyle = g; c.fill();
    ell(c, x - r * .25, y - r * .3, r * .28, r * .24); c.fillStyle = '#fff'; c.fill(); ell(c, x + r * .3, y + r * .25, r * .12, r * .12); c.fill();
    for (let i = 0; i < 6; i++) { const a = i * 1.7 + t * 2, q = r * .55; c.fillStyle = ['#fff', '#ffd6f0', '#c9f2ff'][i % 3]; c.fillRect(x + Math.cos(a) * q * .7 - .8, y + Math.sin(a) * q * .7 - .8, 1.6, 1.6); }
  }
  function whiskers(c, y, w) { c.lineWidth = 2; c.strokeStyle = OL; [[-1, -3], [-1, 3], [1, -3], [1, 3]].forEach(([s, d]) => { c.beginPath(); c.moveTo(s * w, y); c.lineTo(s * (w + 18), y + d - 2); c.stroke(); }); }
  // 1 Rainbow Caterpillar
  anch('caterpillar', -34, -4, 30, -2, 34);
  X.caterpillar = (c, t, o) => {
    const segs = [[-40, 20, 13, '#ff8fc0'], [-28, 14, 15, '#59a8ff'], [-13, 10, 17, '#5fd16b'], [2, 8, 19, '#ff9a3c']];
    segs.forEach(([x, y, r, col], i) => { o.foot(x - 3, 40, 6, '#ffd23a', i); o.foot(x + 5, 41, 6, '#ffd23a', i + 1); });
    segs.forEach(([x, y, r, col], i) => fuzzy(c, x, y + (o.run ? Math.sin(t * 10 + i) * 2 : 0), r, col, 14, 2.2));
    c.beginPath(); c.moveTo(12, -24); c.quadraticCurveTo(10, -48, 28, -50); c.lineWidth = 9; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffd23a'; c.stroke();
    ell(c, 30, -50, 6, 6); P(c, '#ffd23a', 3);
    ell(c, 16, 0, 26, 25); P(c, '#ffe14a');
    eye(c, 7, -4, .9, true); eye(c, 25, -4, .9, true); cheek(c, 2, 8, .8); cheek(c, 31, 8, .8);
    if (o.happy) openMouth(c, 16, 9, 6); else smile(c, 16, 13, 6);
  };
  // 2 Sleepy Reindeer
  anch('reindeer', -40, 4, 40, 6, 50);
  X.reindeer = (c, t, o) => {
    const ant = s => { c.save(); c.scale(s, 1); c.beginPath(); c.moveTo(12, -16); c.lineTo(18, -44); c.moveTo(16, -34); c.lineTo(28, -40); c.moveTo(17, -40); c.lineTo(10, -50); c.lineCap = 'round'; c.lineWidth = 10; c.strokeStyle = OL; c.stroke(); c.lineWidth = 6; const g = c.createLinearGradient(10, -50, 20, -16); g.addColorStop(0, '#ffe0cc'); g.addColorStop(1, '#d9917a'); c.strokeStyle = g; c.stroke(); c.restore(); };
    ant(1); ant(-1);
    o.foot(-22, 43, 8, '#f4a6bd', 0); o.foot(22, 43, 8, '#f4a6bd', 1);
    ell(c, 0, 12, 44, 33); P(c, '#f7b3c6');
    c.fillStyle = '#fff1e4'; [[-28, 26], [-6, 34], [22, 28], [30, 6], [-32, 4], [12, -14], [-16, -16]].forEach(([x, y]) => { ell(c, x, y, 4, 3.5); c.fill(); });
    c.save(); c.translate(-40, -2); c.rotate(-.5 + Math.sin(t * 3) * .1); ell(c, 0, 0, 14, 7); P(c, '#ff9fbb', 3.5); c.restore();
    c.save(); c.translate(40, -2); c.rotate(.5 - Math.sin(t * 3) * .1); ell(c, 0, 0, 14, 7); P(c, '#ff9fbb', 3.5); c.restore();
    ell(c, -14, 4, 12, 9); c.fillStyle = '#fff1e4'; c.fill();
    lashed(c, -14, 2, 1); lashed(c, 14, 2, 1);
    ell(c, 0, 18, 15, 10); P(c, '#ffffff', 3.5); ell(c, 0, 14, 4, 3); c.fillStyle = '#ff6f97'; c.fill();
    if (o.happy) openMouth(c, 0, 21, 5); else smile(c, 0, 24, 4);
    cheek(c, -26, 16, .7); cheek(c, 26, 16, .7);
  };
  // 3 Pumpkin Pup (blue heeler in a pumpkin costume)
  anch('pumpkinpup', -44, -16, 30, -14, 40);
  X.pumpkinpup = (c, t, o) => {
    ell(c, 0, 16, 42, 29); P(c, '#ff8a2a');
    c.lineWidth = 3; c.strokeStyle = '#d4641a'; [-20, 0, 20].forEach(x => { c.beginPath(); c.ellipse(x, 16, 9, 27, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); });
    ell(c, -16, 40, 9, 6); P(c, '#9fd3f5', 3); ell(c, 16, 40, 9, 6); P(c, '#9fd3f5', 3);
    c.beginPath(); for (let i = 0; i <= 12; i++) { const x = -34 + i * 68 / 12; c.lineTo(x, i % 2 ? -4 : 6); } c.lineTo(34, -8); c.lineTo(-34, -8); c.closePath(); P(c, '#46b04a', 3);
    c.beginPath(); c.moveTo(-22, -26); c.lineTo(-30, -46); c.lineTo(-10, -36); c.closePath(); P(c, '#d9a05a', 3.5); c.beginPath(); c.moveTo(22, -26); c.lineTo(30, -46); c.lineTo(10, -36); c.closePath(); P(c, '#d9a05a', 3.5);
    ell(c, 0, -16, 25, 21); P(c, '#33447a');
    c.save(); ell(c, 0, -16, 25, 21); c.clip(); c.fillStyle = '#8fc0e6'; [[-14, -26, 8], [12, -30, 7], [16, -10, 6], [-18, -6, 5]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .8); c.fill(); }); c.restore(); ell(c, 0, -16, 25, 21); P(c, null);
    rr(c, -3, -46, 6, 10, 3); P(c, '#46b04a', 3); c.beginPath(); c.moveTo(3, -42); c.quadraticCurveTo(12, -48, 10, -40); P(c, null, 2.5);
    ell(c, 0, -6, 12, 8); P(c, '#e2b47a', 3); ell(c, 0, -10, 4.5, 3.2); c.fillStyle = '#111'; c.fill();
    [-11, 11].forEach(x => { ell(c, x, -20, 7, 7); P(c, '#fff', 2.5); ell(c, x + 1, -20, 4, 4.5); c.fillStyle = '#111'; c.fill(); ell(c, x + 2, -22, 1.5, 1.5); c.fillStyle = '#fff'; c.fill(); });
    if (o.happy) openMouth(c, 0, -2, 5); else smile(c, 0, 0, 3.5);
  };
  // 4 Shadow Bat
  anch('bat', -36, 4, 32, 6, 48);
  X.bat = (c, t, o) => {
    const fl = Math.sin(t * (o.run ? 16 : 5)) * .25;
    [-1, 1].forEach(s => { c.save(); c.translate(s * 30, 10); c.scale(s, 1); c.rotate(-fl); c.beginPath(); c.moveTo(0, -8); c.lineTo(26, -16); c.quadraticCurveTo(22, -4, 26, 6); c.quadraticCurveTo(18, 2, 16, 12); c.quadraticCurveTo(8, 6, 0, 12); c.closePath(); P(c, '#3a3a46', 3.5); c.restore(); });
    o.foot(-12, 44, 6, '#55555f', 0); o.foot(12, 44, 6, '#55555f', 1);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 30, -6); c.lineTo(s * 26, -42); c.lineTo(s * 8, -24); c.closePath(); P(c, '#555560'); c.beginPath(); c.moveTo(s * 25, -12); c.lineTo(s * 24, -32); c.lineTo(s * 14, -22); c.closePath(); c.fillStyle = '#ff9fbf'; c.fill(); });
    ell(c, 0, 10, 35, 33); P(c, '#555560');
    ell(c, -11, 2, 3.6, 4); c.fillStyle = '#16121c'; c.fill(); ell(c, 11, 2, 3.6, 4); c.fill(); c.fillStyle = '#fff'; ell(c, -10, 1, 1.2, 1.2); c.fill(); ell(c, 12, 1, 1.2, 1.2); c.fill();
    c.beginPath(); c.arc(0, 8, 7, Math.PI * .15, Math.PI * .85); c.lineWidth = 2.5; c.strokeStyle = OL; c.stroke();
    rr(c, -4.5, 14, 4, 5, 1); P(c, '#fff', 1.5); rr(c, .5, 14, 4, 5, 1); P(c, '#fff', 1.5);
    cheek(c, -20, 12, .6); cheek(c, 20, 12, .6);
  };
  // 5 Blue Alien Buddy
  anch('bluealien', -30, -6, 40, -2, 50);
  X.bluealien = (c, t, o) => {
    const wig = Math.sin(t * 6) * .08;
    [-1, 1].forEach(s => { c.save(); c.translate(s * 30, -18); c.rotate(s * (-.5 + wig)); ell(c, s * 14, -6, 20, 11, s * .3); P(c, '#4a8fe0'); ell(c, s * 14, -6, 13, 6, s * .3); c.fillStyle = '#b48cf0'; c.fill(); c.restore(); });
    o.foot(-18, 43, 9, '#4a8fe0', 0); o.foot(18, 43, 9, '#4a8fe0', 1);
    ell(c, 0, 22, 32, 22); P(c, '#4a8fe0'); ell(c, 0, 28, 18, 12); c.fillStyle = '#a9d4ff'; c.fill();
    ell(c, 0, -4, 34, 27); P(c, '#4a8fe0'); ell(c, 0, 6, 25, 15); c.fillStyle = '#a9d4ff'; c.fill();
    [-14, 14].forEach(x => { ell(c, x, -8, 9, 10.5, x < 0 ? .25 : -.25); c.fillStyle = '#121a30'; c.fill(); ell(c, x - 2, -12, 3, 3.2); c.fillStyle = '#fff'; c.fill(); });
    ell(c, 0, 4, 7, 4.5); c.fillStyle = '#1e2a66'; c.fill();
    if (o.happy) openMouth(c, 0, 12, 7); else smile(c, 0, 15, 6);
  };
  // 6 Tall Giraffe
  anch('giraffe', -60, -40, 26, -38, 28);
  X.giraffe = (c, t, o) => {
    const ph = o.ph; const leg = (x, i) => { c.save(); c.translate(x, 26); c.rotate(o.run ? Math.sin(ph + i * Math.PI) * .35 : 0); rr(c, -5, -2, 10, 20, 4); P(c, '#fff2d6', 3.5); rr(c, -5, 14, 10, 5, 2); c.fillStyle = '#c98a4a'; c.fill(); c.restore(); };
    leg(-18, 0); leg(-6, 1); leg(8, 1); leg(20, 0);
    ell(c, 0, 20, 28, 15); P(c, '#fff2d6');
    c.beginPath(); c.moveTo(-8, 14); c.lineTo(-6, -32); c.lineTo(8, -32); c.lineTo(12, 12); c.closePath(); P(c, '#fff2d6');
    c.fillStyle = '#e8963e'; [[-14, 18, 6], [8, 22, 5], [18, 14, 4], [0, -4, 4], [2, -20, 3.5], [-2, 8, 4]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .8); c.fill(); });
    [-7, 7].forEach(x => { c.beginPath(); c.moveTo(x, -50); c.lineTo(x, -58); P(c, null, 3.5); ell(c, x, -60, 3.5, 3.5); P(c, '#d9a05a', 2.5); });
    [-1, 1].forEach(s => { ell(c, s * 21, -46, 9, 5, s * .4); P(c, '#ffffff', 3); });
    ell(c, 0, -38, 19, 15); P(c, '#fff2d6');
    ell(c, 0, -30, 11, 7); c.fillStyle = '#f7dcb0'; c.fill();
    eye(c, -7, -42, .7, o.happy); eye(c, 7, -42, .7, o.happy); cheek(c, -13, -32, .55); cheek(c, 13, -32, .55);
    smile(c, 0, -27, 4);
  };
  // 7 Green Boogie (silly sack)
  anch('boogie', -48, -6, 38, 0, 52);
  X.boogie = (c, t, o) => {
    o.foot(-16, 44, 8, '#7fd04a', 0); o.foot(16, 44, 8, '#7fd04a', 1);
    c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-42, -16, -40, 18); c.quadraticCurveTo(-38, 42, 0, 42); c.quadraticCurveTo(38, 42, 40, 18); c.quadraticCurveTo(42, -16, 14, -30); c.closePath(); P(c, '#8cd64e');
    c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(-18, -44, -8, -50); c.lineTo(0, -42); c.lineTo(8, -50); c.quadraticCurveTo(18, -44, 14, -30); c.closePath(); P(c, '#dff2bf');
    c.lineWidth = 2; c.strokeStyle = OL; for (let x = -12; x <= 12; x += 6) { c.beginPath(); c.moveTo(x - 2, -32); c.lineTo(x + 2, -28); c.stroke(); }
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 6, -8); c.lineTo(s * 24, -16); c.lineTo(s * 20, -2); c.closePath(); c.fillStyle = '#16121c'; c.fill(); });
    c.beginPath(); c.moveTo(-26, 10); for (let i = 1; i <= 8; i++) c.lineTo(-26 + i * 6.5, 10 + (i % 2 ? 7 : -1) + (o.happy ? 2 : 0)); c.quadraticCurveTo(0, 34, -26, 10); c.closePath(); c.fillStyle = '#16121c'; c.fill();
    c.strokeStyle = '#dff2bf'; c.lineWidth = 1.5; for (let x = -20; x <= 20; x += 8) { c.beginPath(); c.moveTo(x, 14); c.lineTo(x, 22); c.stroke(); }
  };
  // 8 Pumpkin King Skull
  anch('skull', -40, -6, 40, -4, 46);
  X.skull = (c, t, o) => {
    ell(c, 0, 36, 32, 12); P(c, '#4aa84a'); c.lineWidth = 2; c.strokeStyle = '#2f7a35'; [-14, 0, 14].forEach(x => { c.beginPath(); c.moveTo(x, 28); c.lineTo(x + 4, 44); c.stroke(); });
    c.beginPath(); c.ellipse(0, -4, 36, 33, 0, 0, TAU); P(c, '#ffffff');
    [-14, 14].forEach(x => { ell(c, x, -10, 10, 13, x < 0 ? -.15 : .15); c.fillStyle = '#16121c'; c.fill(); });
    if (o.happy) { c.fillStyle = '#fff'; ell(c, -12, -14, 2.5, 2.5); c.fill(); ell(c, 16, -14, 2.5, 2.5); c.fill(); }
    c.fillStyle = '#16121c'; ell(c, -3, 6, 1.6, 3.5); c.fill(); ell(c, 3, 6, 1.6, 3.5); c.fill();
    c.beginPath(); c.moveTo(-26, 12); c.quadraticCurveTo(0, o.happy ? 30 : 24, 26, 12); c.lineWidth = 3; c.strokeStyle = OL; c.stroke();
    for (let i = -4; i <= 4; i++) { const x = i * 5.5, y = 12 + (1 - (i / 4.7) ** 2) * (o.happy ? 9 : 6); c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x, y + 4); c.lineWidth = 2; c.stroke(); }
  };
  // 9 Glitter Kitty
  anch('glitterkitty', -28, 0, 40, 6, 48);
  X.glitterkitty = (c, t, o) => {
    o.foot(-14, 43, 7, '#ffffff', 0); o.foot(14, 43, 7, '#ffffff', 1);
    c.beginPath(); c.moveTo(-32, -2); c.lineTo(-28, -32); c.lineTo(-8, -20); c.closePath(); P(c, '#ffffff'); c.beginPath(); c.moveTo(-27, -8); c.lineTo(-25, -26); c.lineTo(-14, -19); c.closePath(); c.fillStyle = '#ffa6c9'; c.fill();
    c.beginPath(); c.moveTo(32, -2); c.lineTo(28, -32); c.lineTo(8, -20); c.closePath(); P(c, '#ffffff'); c.save(); c.beginPath(); c.moveTo(32, -2); c.lineTo(28, -32); c.lineTo(8, -20); c.closePath(); c.clip(); c.fillStyle = '#222'; c.fillRect(18, -36, 16, 14); c.restore(); c.beginPath(); c.moveTo(32, -2); c.lineTo(28, -32); c.lineTo(8, -20); c.closePath(); P(c, null, 3.5);
    fuzzy(c, 0, 10, 34, '#ffffff', 22, 2.8);
    glitterEye(c, -13, 2, 10.5, t); glitterEye(c, 13, 2, 10.5, t);
    c.beginPath(); c.moveTo(-3, 14); c.lineTo(3, 14); c.lineTo(0, 18); c.closePath(); c.fillStyle = '#ff7aa8'; c.fill();
    smile(c, 0, 22, 3.5); whiskers(c, 16, 20); cheek(c, -22, 16, .6); cheek(c, 22, 16, .6);
  };
  // 10 Snowy Cat (lying down)
  anch('snowycat', -26, -2, 30, 0, 40);
  X.snowycat = (c, t, o) => {
    c.save(); c.translate(-38, 20); c.rotate(Math.sin(t * 3) * .2); fuzzy(c, -6, -8, 11, '#ffffff', 12, 3); c.restore();
    o.foot(-22, 42, 7, '#ffffff', 0); o.foot(20, 42, 7, '#ffffff', 1);
    c.save(); c.beginPath(); c.ellipse(-4, 24, 42, 20, 0, 0, TAU); c.restore(); scallopEll(c, -4, 24, 40, 19, '#ffffff', 18);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(10 + s * 20, -10); c.lineTo(10 + s * 18, -32); c.lineTo(10 + s * 4, -20); c.closePath(); P(c, '#ffffff'); c.beginPath(); c.moveTo(10 + s * 18, -14); c.lineTo(10 + s * 17, -26); c.lineTo(10 + s * 9, -19); c.closePath(); c.fillStyle = '#ffc6d6'; c.fill(); });
    scallopEll(c, 10, -2, 25, 22, '#ffffff', 16);
    [-1, 1].forEach(s => { ell(c, 10 + s * 9, -4, 4.5, 5.5); c.fillStyle = '#6f87a0'; c.fill(); ell(c, 10 + s * 9 + 1.2, -6, 1.5, 1.6); c.fillStyle = '#fff'; c.fill(); });
    c.beginPath(); c.moveTo(7.5, 5); c.lineTo(12.5, 5); c.lineTo(10, 8); c.closePath(); c.fillStyle = '#ff8fb0'; c.fill(); smile(c, 10, 12, 3);
    c.save(); c.translate(10, 0); whiskers(c, 6, 14); c.restore();
  };
})();
(function () {
  const A = window.DDArt, { P, ell, rr, eye, cheek, smile, openMouth, OL, SQ_ANCH } = A, TAU = Math.PI * 2, X = window.DDArtExtra;
  const anch = (id, top, ey, ew, hy, hr) => { SQ_ANCH[id] = { top: { x: 0, y: top }, eyes: { x: 0, y: ey, w: ew || 36 }, neck: { x: 0, y: 34 }, head: { x: 0, y: hy == null ? 0 : hy, r: hr || 52 } }; };
  function fuzzy(c, x, y, r, col, n, amp) { c.beginPath(); n = n || 18; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, q = r + (i % 2 ? amp || 2.5 : -(amp || 2.5) * .3); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); P(c, col); }
  function glitterEye(c, x, y, r, t) {
    ell(c, x, y, r, r * 1.05); P(c, '#ff6fae', 3); ell(c, x, y, r * .78, r * .82); c.fillStyle = '#2a1640'; c.fill();
    ell(c, x - r * .25, y - r * .3, r * .28, r * .24); c.fillStyle = '#fff'; c.fill(); ell(c, x + r * .3, y + r * .25, r * .12, r * .12); c.fill();
    for (let i = 0; i < 6; i++) { const a = i * 1.7 + t * 2, q = r * .55; c.fillStyle = ['#fff', '#ffd6f0', '#c9f2ff'][i % 3]; c.fillRect(x + Math.cos(a) * q * .7 - .8, y + Math.sin(a) * q * .7 - .8, 1.6, 1.6); }
  }
  function whiskers(c, y, w) { c.lineWidth = 2; c.strokeStyle = OL; [[-1, -3], [-1, 3], [1, -3], [1, 3]].forEach(([s, d]) => { c.beginPath(); c.moveTo(s * w, y); c.lineTo(s * (w + 18), y + d - 2); c.stroke(); }); }
  function catEars(c, body, inner, dx) { [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 32, -4); c.lineTo(s * 28, -36); c.lineTo(s * 8, -22); c.closePath(); P(c, body); c.beginPath(); c.moveTo(s * 27, -10); c.lineTo(s * 26, -29); c.lineTo(s * 14, -21); c.closePath(); c.fillStyle = inner; c.fill(); }); }
  // 11 Ginger Tiger Cat
  anch('tigercat', -32, 0, 40, 6, 48);
  X.tigercat = (c, t, o) => {
    o.foot(-15, 44, 8, '#f39a3b', 0); o.foot(15, 44, 8, '#f39a3b', 1);
    catEars(c, '#f39a3b', '#ffb3c6');
    ell(c, 0, 10, 37, 34); P(c, '#f39a3b');
    c.save(); ell(c, 0, 10, 37, 34); c.clip(); c.strokeStyle = '#c4601a'; c.lineWidth = 4; c.lineCap = 'round';
    [[-8, -24, -6, -14], [0, -26, 0, -15], [8, -24, 6, -14], [-36, 0, -24, 4], [-36, 12, -24, 14], [36, 0, 24, 4], [36, 12, 24, 14]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }); c.restore();
    ell(c, 0, 14, 15, 10); c.fillStyle = '#ffffff'; c.fill();
    [-13, 13].forEach(x => { if (o.happy) eye(c, x, 0, .9, true); else { ell(c, x, 0, 6, 6.5); P(c, '#5fc24a', 2.5); ell(c, x, 0, 1.8, 5); c.fillStyle = '#111'; c.fill(); ell(c, x + 2, -2, 1.3, 1.3); c.fillStyle = '#fff'; c.fill(); } });
    c.beginPath(); c.moveTo(-3, 9); c.lineTo(3, 9); c.lineTo(0, 13); c.closePath(); c.fillStyle = '#ff7aa8'; c.fill(); smile(c, 0, 18, 3.5); whiskers(c, 14, 16);
    for (let i = 0; i < 11; i++) { const a = Math.PI * (.15 + i * .07), x = Math.cos(a) * 30, y = 14 + Math.sin(a) * 22; ell(c, x, y, 3.6, 3.6); P(c, i % 2 ? '#ffffff' : '#3b7fe0', 1.8); }
  };
  // 12 Little Green Alien (big pointy ears, tan robe)
  anch('littlealien', -26, -2, 36, 0, 46);
  X.littlealien = (c, t, o) => {
    const ew = Math.sin(t * 4) * .06;
    [-1, 1].forEach(s => { c.save(); c.translate(s * 22, -8); c.rotate(s * ew); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(s * 30, -22, s * 46, -16); c.quadraticCurveTo(s * 30, 2, 0, 10); c.closePath(); P(c, '#a9c98c'); c.beginPath(); c.moveTo(s * 4, -4); c.quadraticCurveTo(s * 28, -16, s * 40, -14); c.quadraticCurveTo(s * 28, -2, s * 4, 5); c.closePath(); c.fillStyle = '#f2a56b'; c.fill(); c.restore(); });
    fuzzy(c, 0, 34, 30, '#c9a77a', 18, 3); ell(c, 0, 30, 32, 10); c.fillStyle = '#d9b98c'; c.fill();
    o.foot(-12, 45, 6, '#a9c98c', 0); o.foot(12, 45, 6, '#a9c98c', 1);
    ell(c, 0, 0, 28, 25); P(c, '#a9c98c');
    [-11, 11].forEach(x => { ell(c, x, -2, 7, 8.5); c.fillStyle = '#16121c'; c.fill(); ell(c, x - 2, -5, 2.4, 2.6); c.fillStyle = '#fff'; c.fill(); });
    if (o.happy) openMouth(c, 0, 11, 4); else smile(c, 0, 13, 3);
    cheek(c, -18, 9, .5); cheek(c, 18, 9, .5);
  };
  // 13 Peppermint Cocoa
  anch('cocoa', -44, 14, 30, 10, 48);
  X.cocoa = (c, t, o) => {
    c.save(); c.translate(16, -30); c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -16); c.arc(8, -16, 8, Math.PI, 0); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = OL; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([4, 4]); c.strokeStyle = '#e8333a'; c.stroke(); c.setLineDash([]); c.restore();
    o.foot(-14, 44, 7, '#c92a30', 0); o.foot(14, 44, 7, '#c92a30', 1);
    c.beginPath(); c.moveTo(-34, -10); c.lineTo(34, -10); c.lineTo(26, 42); c.quadraticCurveTo(0, 46, -26, 42); c.closePath(); P(c, '#e8333a');
    c.beginPath(); c.moveTo(-32, 2); c.lineTo(32, 2); c.lineTo(29, 28); c.lineTo(-29, 28); c.closePath(); P(c, '#4cb86a', 3.5);
    c.strokeStyle = '#3a9a55'; c.lineWidth = 1.5; for (let x = -26; x <= 26; x += 6) { c.beginPath(); c.moveTo(x, 4); c.lineTo(x + 2, 26); c.stroke(); }
    [[-24, -14, 12], [-10, -20, 14], [8, -20, 14], [24, -14, 11], [0, -28, 10]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .8); P(c, '#ffffff', 3.5); });
    [[-24, -14, 10.5], [-10, -20, 12.5], [8, -20, 12.5], [24, -14, 9.5], [0, -28, 8.5]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .8); c.fillStyle = '#fff'; c.fill(); });
    [[-16, -30, -.6], [-8, -32, .4]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); ell(c, 0, 0, 8, 4); P(c, '#3fae5a', 2.5); c.restore(); });
    ell(c, -11, -28, 2.5, 2.5); c.fillStyle = '#e8333a'; c.fill();
    eye(c, -10, 13, .75, false); eye(c, 10, 13, .75, true); cheek(c, -19, 21, .6); cheek(c, 19, 21, .6);
    if (o.happy) openMouth(c, 0, 19, 5); else smile(c, 0, 22, 4);
  };
  // 14 Kiki Tabby
  anch('kiki', -32, 2, 40, 6, 48);
  X.kiki = (c, t, o) => {
    o.foot(-15, 44, 8, '#8a9cb5', 0); o.foot(15, 44, 8, '#8a9cb5', 1);
    catEars(c, '#8a9cb5', '#ffb3c6');
    ell(c, 0, 10, 37, 34); P(c, '#8a9cb5');
    c.save(); ell(c, 0, 10, 37, 34); c.clip(); c.strokeStyle = '#4f5d75'; c.lineWidth = 4; c.lineCap = 'round';
    [[-8, -24, -6, -14], [0, -26, 0, -15], [8, -24, 6, -14], [-36, 2, -24, 6], [-36, 16, -24, 18], [36, 2, 24, 6], [36, 16, 24, 18]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); }); c.restore();
    ell(c, 0, 18, 22, 15); c.fillStyle = '#f6ead2'; c.fill();
    glitterEye(c, -13, 2, 10, t); glitterEye(c, 13, 2, 10, t);
    c.beginPath(); c.moveTo(-3, 14); c.lineTo(3, 14); c.lineTo(0, 18); c.closePath(); c.fillStyle = '#ff7aa8'; c.fill(); smile(c, 0, 23, 3.5); whiskers(c, 17, 18);
  };
  // 15 Blue Mushroom
  anch('bluemush', -40, 14, 30, 6, 50);
  X.bluemush = (c, t, o) => {
    ell(c, 0, 40, 28, 8); P(c, '#2c4f9e');
    rr(c, -24, 0, 48, 40, 18); P(c, '#d4ecff');
    c.beginPath(); c.moveTo(-44, 6); c.quadraticCurveTo(-44, -38, 0, -38); c.quadraticCurveTo(44, -38, 44, 6); c.quadraticCurveTo(0, 14, -44, 6); c.closePath(); P(c, '#8fcaff');
    c.save(); c.clip(); c.fillStyle = '#3f7fd6'; [[-24, -14, 7], [-2, -28, 6], [20, -16, 8], [32, -2, 5], [-34, 0, 4], [4, -6, 5]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .85); c.fill(); }); c.restore();
    eye(c, -9, 18, .7, o.happy); eye(c, 9, 18, .7, o.happy);
    c.beginPath(); c.arc(0, 23, 5, Math.PI * .15, Math.PI * .85); c.lineWidth = 3; c.strokeStyle = '#ff6f9a'; c.stroke(); cheek(c, -16, 26, .55); cheek(c, 16, 26, .55);
  };
  // 16 Dolphin
  anch('dolphin', -18, 4, 30, 8, 44);
  X.dolphin = (c, t, o) => {
    const sw = Math.sin(t * (o.run ? 10 : 3)) * .2;
    c.save(); c.translate(-38, 10); c.rotate(sw); c.beginPath(); c.moveTo(4, 0); c.lineTo(-14, -14); c.quadraticCurveTo(-10, 0, -14, 14); c.closePath(); P(c, '#7cc6ea'); c.restore();
    c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(0, -34, 10, -30); c.quadraticCurveTo(8, -20, 12, -12); c.closePath(); P(c, '#7cc6ea');
    ell(c, 0, 12, 40, 21); P(c, '#8fd3f2');
    ell(c, 38, 18, 12, 7); P(c, '#ffffff', 3.5);
    c.save(); ell(c, 0, 12, 40, 21); c.clip(); ell(c, 4, 28, 32, 11); c.fillStyle = '#ffffff'; c.fill(); c.restore(); ell(c, 0, 12, 40, 21); P(c, null);
    c.save(); c.translate(0, 24); c.rotate(.6); ell(c, 0, 0, 10, 4.5); P(c, '#7cc6ea', 3); c.restore();
    eye(c, 20, 6, .7, o.happy); cheek(c, 26, 14, .5); smile(c, 34, 22, 4);
  };
  // 17 Octopus
  anch('octopus', -40, -8, 30, -6, 44);
  X.octopus = (c, t, o) => {
    const cols = ['#6fb7e8', '#9fe8cf'];
    for (let i = 0; i < 6; i++) {
      const x0 = -26 + i * 10.4, dir = i < 3 ? -1 : 1, w = Math.sin(t * 6 + i) * 3;
      c.beginPath(); c.moveTo(x0, 12); c.quadraticCurveTo(x0 + dir * 6, 34 + w, x0 + dir * 16, 36); c.quadraticCurveTo(x0 + dir * 24, 34, x0 + dir * 18, 26);
      c.lineCap = 'round'; c.lineWidth = 13; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8; c.strokeStyle = cols[i % 2]; c.stroke();
    }
    ell(c, 0, -6, 34, 28); P(c, '#e8fbf3');
    c.fillStyle = 'rgba(111,183,232,.35)'; [[-18, -18], [14, -24], [22, -6]].forEach(([x, y]) => { ell(c, x, y, 4, 3.5); c.fill(); });
    eye(c, -11, -8, .7, o.happy); eye(c, 11, -8, .7, o.happy);
    if (o.happy) openMouth(c, 0, 2, 8); else { c.beginPath(); c.arc(0, -2, 10, Math.PI * .15, Math.PI * .85); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); }
    cheek(c, -20, 2, .6); cheek(c, 20, 2, .6);
  };
  // 18 Rainbow Mushroom
  anch('rainbowmush', -44, 16, 30, 8, 52);
  X.rainbowmush = (c, t, o) => {
    o.foot(-12, 44, 7, '#fff3dc', 0); o.foot(12, 44, 7, '#fff3dc', 1);
    rr(c, -22, 2, 44, 40, 16); P(c, '#fff3dc');
    const cap = () => { c.beginPath(); const n = 14; c.moveTo(-46, 6); c.quadraticCurveTo(-46, -42, 0, -42); c.quadraticCurveTo(46, -42, 46, 6); for (let i = 0; i <= n; i++) { const x = 46 - i * 92 / n; c.lineTo(x, 6 + (i % 2 ? 6 : 0)); } c.closePath(); };
    cap(); P(c, '#ffe98a'); c.save(); cap(); c.clip(); ['#ffe98a', '#a8f0d0', '#cdb6ff', '#ffb6d5'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-50, -44 + i * 13, 100, 13); }); c.fillStyle = 'rgba(255,255,255,.45)'; [[-22, -24], [10, -32], [26, -12]].forEach(([x, y]) => { ell(c, x, y, 5, 4); c.fill(); }); c.restore(); cap(); P(c, null);
    ell(c, -10, 18, 7, 8); c.fillStyle = '#2a1640'; c.fill(); ell(c, -12, 15, 2.6, 2.8); c.fillStyle = '#fff'; c.fill(); ell(c, -8, 21, 1.2, 1.2); c.fill();
    eye(c, 10, 18, .9, true); cheek(c, -17, 27, .55); cheek(c, 17, 27, .55);
    if (o.happy) openMouth(c, 0, 26, 5); else smile(c, 1, 30, 4);
  };
  // 19 Puddles Duck
  anch('duck', -36, -6, 30, 2, 48);
  X.duck = (c, t, o) => {
    const fl = Math.sin(t * (o.run ? 14 : 3)) * .2;
    o.foot(-14, 44, 9, '#ff9a2a', 0); o.foot(14, 44, 9, '#ff9a2a', 1);
    [-1, 1].forEach(s => { c.save(); c.translate(s * 30, 14); c.rotate(s * fl); fuzzy(c, s * 8, 0, 14, '#ffffff', 10, 2.5); c.restore(); });
    fuzzy(c, 0, 10, 36, '#ffffff', 24, 2);
    c.beginPath(); c.moveTo(-4, -26); c.quadraticCurveTo(0, -38, 6, -30); c.quadraticCurveTo(2, -32, 2, -24); P(c, '#ffffff', 3);
    eye(c, -11, -6, .85, o.happy); eye(c, 11, -6, .85, o.happy);
    ell(c, 0, 6, 13, 6); P(c, '#ff9a2a', 3); c.beginPath(); c.moveTo(-11, 6); c.lineTo(11, 6); c.lineWidth = 2; c.strokeStyle = OL; c.stroke();
    cheek(c, -21, 4, .6); cheek(c, 21, 4, .6);
  };
})();
(function () {
  const A = window.DDArt, { P, ell, rr, eye, cheek, smile, openMouth, OL, SQ_ANCH } = A, X = window.DDArtExtra;
  const anch = (id, top, ey) => { SQ_ANCH[id] = { top: { x: 0, y: top }, eyes: { x: 0, y: ey, w: 36 }, neck: { x: 0, y: 34 }, head: { x: 0, y: 2, r: 50 } }; };
  function face(c, o, y) { eye(c, -11, y, .85, o.happy); eye(c, 11, y, .85, o.happy); cheek(c, -20, y + 10, .6); cheek(c, 20, y + 10, .6); if (o.happy) openMouth(c, 0, y + 12, 6); else smile(c, 0, y + 16, 5); }
  // Wendy: green frog Squishmallow with mushroom spots
  anch('wendy', -28, 0);
  X.wendy = (c, t, o) => {
    o.foot(-16, 44, 8, '#5fbf4a', 0); o.foot(16, 44, 8, '#5fbf4a', 1);
    ell(c, 0, 8, 38, 34); P(c, '#6dcf55');
    ell(c, -16, -18, 12, 12); P(c, '#6dcf55'); ell(c, 16, -18, 12, 12); P(c, '#6dcf55');
    ell(c, -16, -18, 6, 6); c.fillStyle = '#fff'; c.fill(); ell(c, 16, -18, 6, 6); c.fill();
    c.fillStyle = '#f4e2b0'; [[-18, 10, 6], [14, 16, 5], [4, 2, 4]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .8); c.fill(); });
    face(c, o, 2);
  };
  // Cam: calico cat with purple hat
  anch('cam', -46, 2);
  X.cam = (c, t, o) => {
    o.foot(-14, 44, 8, '#f4efe6', 0); o.foot(14, 44, 8, '#f4efe6', 1);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 28, -8); c.lineTo(s * 22, -34); c.lineTo(s * 8, -16); c.closePath(); P(c, s < 0 ? '#3a2a22' : '#c9843a'); });
    ell(c, 0, 8, 36, 32); P(c, '#f7f1e6');
    c.fillStyle = '#3a2a22'; ell(c, -16, -4, 12, 10); c.fill(); c.fillStyle = '#d0893c'; ell(c, 16, 6, 11, 9); c.fill();
    rr(c, -16, -48, 32, 16, 6); P(c, '#7b4fd6', 3); rr(c, -22, -36, 44, 8, 4); P(c, '#6a3fc4', 3);
    face(c, o, 4);
  };
  anch('claire', -30, 6);
  X.claire = (c, t, o) => {
    o.foot(-14, 44, 8, '#e0b072', 0); o.foot(14, 44, 8, '#e0b072', 1);
    ell(c, 0, 10, 36, 28); P(c, '#e8c48a');
    ell(c, 0, -2, 30, 16); P(c, '#ff9ec4', 3);
    c.fillStyle = '#fff'; [[-12, -6], [0, -10], [12, -4], [-4, 2], [8, 0]].forEach(([x, y]) => { ell(c, x, y, 2.2, 2.2); c.fill(); });
    face(c, o, 12);
  };
  anch('ivy', -28, -2);
  X.ivy = (c, t, o) => {
    [[-28, 16, '#b7e08a'], [-10, 12, '#c6ea96'], [8, 10, '#d4f0a4']].forEach(([x, y, col], i) => { o.foot(x, 40, 6, '#f0d36a', i); ell(c, x, y, 14, 13); P(c, col); });
    ell(c, 22, 2, 18, 16); P(c, '#e7f7b8');
    face(c, o, 0);
  };
  anch('fabian', -40, 14);
  X.fabian = (c, t, o) => {
    o.foot(-12, 44, 7, '#f3e2c4', 0); o.foot(12, 44, 7, '#f3e2c4', 1);
    rr(c, -18, 4, 36, 36, 14); P(c, '#f6e6cc');
    c.beginPath(); c.moveTo(-40, 8); c.quadraticCurveTo(-40, -36, 0, -36); c.quadraticCurveTo(40, -36, 40, 8); c.quadraticCurveTo(0, 16, -40, 8); c.closePath(); P(c, '#ff9a3c');
    c.fillStyle = '#fff'; [[-16, -12], [8, -20], [18, -4]].forEach(([x, y]) => { ell(c, x, y, 5, 4); c.fill(); });
    face(c, o, 16);
  };
  anch('clicks', -16, 4);
  X.clicks = (c, t, o) => {
    c.beginPath(); c.moveTo(-8, -8); c.quadraticCurveTo(0, -30, 12, -24); c.quadraticCurveTo(8, -14, 12, -8); c.closePath(); P(c, '#7ec8ea');
    ell(c, 0, 12, 40, 20); P(c, '#8fd4f2');
    ell(c, 4, 22, 26, 8); c.fillStyle = '#fff'; c.fill();
    ell(c, 34, 16, 10, 6); P(c, '#fff', 3);
    eye(c, 16, 6, .7, o.happy); smile(c, 28, 18, 4);
  };
  anch('ditsy', -36, -6);
  X.ditsy = (c, t, o) => {
    for (let i = 0; i < 6; i++) { const x = -24 + i * 10; c.beginPath(); c.moveTo(x, 10); c.quadraticCurveTo(x + (i < 3 ? -8 : 8), 36, x + (i < 3 ? -16 : 16), 34); c.lineWidth = 8; c.strokeStyle = i % 2 ? '#7d6ad6' : '#9b86ef'; c.stroke(); }
    ell(c, 0, -4, 32, 28); P(c, '#b7a6ff');
    face(c, o, -6);
  };
  anch('darling', -30, -4);
  X.darling = (c, t, o) => {
    o.foot(-12, 44, 8, '#ff9a2a', 0); o.foot(12, 44, 8, '#ff9a2a', 1);
    ell(c, 0, 10, 32, 30); P(c, '#ffe56a');
    c.beginPath(); c.moveTo(-2, -24); c.quadraticCurveTo(2, -38, 8, -26); P(c, '#ffe56a', 3);
    ell(c, 0, 6, 10, 5); P(c, '#ff9a2a', 3);
    face(c, o, -4);
  };
  anch('amanita', -40, 14);
  X.amanita = (c, t, o) => {
    o.foot(-12, 44, 7, '#f7efe4', 0); o.foot(12, 44, 7, '#f7efe4', 1);
    rr(c, -16, 6, 32, 34, 12); P(c, '#fff6ea');
    c.beginPath(); c.moveTo(-40, 8); c.quadraticCurveTo(-38, -36, 0, -38); c.quadraticCurveTo(38, -36, 40, 8); c.quadraticCurveTo(0, 16, -40, 8); c.closePath(); P(c, '#e23b3b');
    c.fillStyle = '#fff'; [[-14, -10], [6, -18], [16, -2], [-2, -4]].forEach(([x, y]) => { ell(c, x, y, 5, 4); c.fill(); });
    face(c, o, 16);
  };
  anch('meowkitty', -30, 2);
  X.meowkitty = (c, t, o) => {
    o.foot(-14, 44, 8, '#fff', 0); o.foot(14, 44, 8, '#fff', 1);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 28, -4); c.lineTo(s * 24, -32); c.lineTo(s * 8, -16); c.closePath(); P(c, '#f0a03a'); });
    ell(c, 0, 8, 34, 30); P(c, '#f0a03a');
    ell(c, 0, 16, 14, 10); c.fillStyle = '#fff'; c.fill();
    c.strokeStyle = '#c46a18'; c.lineWidth = 3; [[-8, -16, -6, -6], [0, -18, 0, -8], [8, -16, 6, -6]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); });
    face(c, o, 2);
  };
  anch('bee', -28, -8);
  X.bee = (c, t, o) => {
    const wf = Math.abs(Math.sin(t * 10));
    ell(c, -16, -16, 12, 8 + wf * 3); P(c, 'rgba(220,240,255,.9)', 3); ell(c, 16, -16, 12, 8 + wf * 3); P(c, 'rgba(220,240,255,.9)', 3);
    rr(c, -28, -18, 56, 52, 8); P(c, '#f5c431');
    c.fillStyle = '#2a2118'; c.fillRect(-28, -4, 56, 8); c.fillRect(-28, 12, 56, 8);
    face(c, o, -8);
  };
  anch('aspen', -24, -4);
  X.aspen = (c, t, o) => {
    ['#e23b3b', '#f0a03a', '#f0d36a', '#e23b3b', '#f0a03a'].forEach((col, i) => { const a = -2.4 + i * .5; c.save(); c.translate(0, 8); c.rotate(a); ell(c, 0, -28, 8, 20); P(c, col, 3); c.restore(); });
    o.foot(-12, 44, 7, '#f5a623', 0); o.foot(12, 44, 7, '#f5a623', 1);
    ell(c, 0, 12, 28, 24); P(c, '#c46a32');
    face(c, o, 4);
  };
  anch('vivi', -28, 2);
  X.vivi = (c, t, o) => {
    o.foot(-14, 44, 8, '#ff9ec4', 0); o.foot(14, 44, 8, '#ff9ec4', 1);
    ell(c, 0, 8, 34, 30); P(c, '#fff');
    c.save(); ell(c, 0, 8, 34, 30); c.clip(); ['#ff6b6b', '#ffb84a', '#ffe14a', '#6be36b', '#4ab8ff', '#a77bff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-36, -24 + i * 10, 72, 10); }); c.restore();
    ell(c, 0, 8, 34, 30); P(c, null);
    face(c, o, 4);
  };
  anch('amazonia', -16, 4);
  X.amazonia = (c, t, o) => {
    c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(2, -28, 12, -22); c.closePath(); P(c, '#ff8fbf');
    ell(c, 0, 12, 40, 20); P(c, '#ff9ec8');
    ell(c, 6, 22, 24, 8); c.fillStyle = '#ffe0ee'; c.fill();
    eye(c, 16, 6, .7, o.happy); smile(c, 28, 18, 4);
  };
  anch('hedgie', -28, 2);
  X.hedgie = (c, t, o) => {
    o.foot(-12, 44, 7, '#c9a27a', 0); o.foot(12, 44, 7, '#c9a27a', 1);
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * .35; c.beginPath(); c.moveTo(Math.cos(a) * 16, 4 + Math.sin(a) * 12); c.lineTo(Math.cos(a) * 34, 4 + Math.sin(a) * 26); c.lineTo(Math.cos(a + .2) * 16, 4 + Math.sin(a + .2) * 12); c.closePath(); P(c, '#8a6238', 2.5); }
    ell(c, 6, 10, 26, 22); P(c, '#e8c9a0');
    face(c, o, 6);
  };
  anch('airy', -30, 4);
  X.airy = (c, t, o) => {
    o.foot(-12, 44, 7, '#7dbe4a', 0); o.foot(12, 44, 7, '#7dbe4a', 1);
    ell(c, 0, 8, 28, 34); P(c, '#8fd15a');
    ell(c, 0, 10, 12, 14); P(c, '#8a5a32', 3);
    face(c, o, -2);
  };
  anch('ax', -28, 0);
  X.ax = (c, t, o) => {
    o.foot(-14, 44, 7, '#ff9ec8', 0); o.foot(14, 44, 7, '#ff9ec8', 1);
    [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { ell(c, s * (28 + k * 2), -8 + k * 8, 8, 4, s * .4); P(c, '#ff7eb0', 2.5); } });
    ell(c, 0, 8, 32, 28); P(c, '#ffb0d4');
    face(c, o, 2);
  };
  anch('chomps', -22, 0);
  X.chomps = (c, t, o) => {
    c.beginPath(); c.moveTo(-4, -10); c.lineTo(6, -32); c.lineTo(14, -8); c.closePath(); P(c, '#8a93a3');
    ell(c, 0, 10, 38, 24); P(c, '#9aa3b2');
    ell(c, 4, 20, 22, 8); c.fillStyle = '#eef2f6'; c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(8 + i * 5, 16); c.lineTo(10 + i * 5, 22); c.lineTo(13 + i * 5, 16); c.fill(); }
    eye(c, 10, 2, .75, o.happy); smile(c, 16, 12, 5);
  };
  anch('scales', -24, 2);
  X.scales = (c, t, o) => {
    o.foot(-14, 44, 8, '#3f8f45', 0); o.foot(14, 44, 8, '#3f8f45', 1);
    ell(c, 0, 10, 38, 26); P(c, '#4caf50');
    ell(c, 0, 18, 20, 10); c.fillStyle = '#b7e08a'; c.fill();
    rr(c, 22, 0, 8, 22, 3); P(c, '#d4a017', 3);
    face(c, o, 2);
  };
  anch('meowchi', -30, 2);
  X.meowchi = (c, t, o) => {
    o.foot(-14, 44, 8, '#4aa3e0', 0); o.foot(14, 44, 8, '#4aa3e0', 1);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 28, -4); c.lineTo(s * 24, -32); c.lineTo(s * 8, -16); c.closePath(); P(c, '#3d8fd4'); });
    ell(c, 0, 8, 34, 30); P(c, '#4eb0ef');
    face(c, o, 2);
  };
})();
