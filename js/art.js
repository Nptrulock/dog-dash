/* Dog Dash art: procedural thick-outlined cartoon pups, Squishy Friends, accessories, scenes, props. */
(function () {
  const OL = '#3b2346', LW = 4.5;
  const TAU = Math.PI * 2;
  function P(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.lineWidth = lw || LW; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
  function shade(hex, f) {
    let n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const k = f < 0 ? 0 : 255, a = Math.abs(f); r = Math.round(r + (k - r) * a); g = Math.round(g + (k - g) * a); b = Math.round(b + (k - b) * a);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function eye(c, x, y, s, closed) {
    if (closed) { c.beginPath(); c.arc(x, y + 2 * s, 5 * s, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.5 * s; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); return; }
    ell(c, x, y, 4.6 * s, 6 * s); c.fillStyle = '#1d1226'; c.fill();
    ell(c, x + 1.4 * s, y - 2.2 * s, 1.8 * s, 2 * s); c.fillStyle = '#fff'; c.fill();
  }
  function cheek(c, x, y, s) { ell(c, x, y, 7 * (s || 1), 4.2 * (s || 1)); c.fillStyle = 'rgba(255,110,140,.55)'; c.fill(); }
  function smile(c, x, y, w) { c.beginPath(); c.arc(x, y - w * .4, w, Math.PI * .2, Math.PI * .8); c.lineWidth = 3.2; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke(); }
  function openMouth(c, x, y, w) {
    c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 1.7, x + w, y); c.closePath(); P(c, '#8a1f3c', 3.2);
    c.save(); c.clip(); ell(c, x, y + w * 1.1, w * .7, w * .5); c.fillStyle = '#ff7a9a'; c.fill(); c.restore();
  }
  function starPath(c, x, y, r, ir) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ir : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
  // ---------------- PUPS ----------------
  function dogAnchors() { return { top: { x: 34, y: -50 }, eyes: { x: 41, y: -29, w: 34 }, neck: { x: 16, y: 4 }, head: { x: 38, y: -20, r: 38 } }; }
  function drawDog(c, p, t, o) {
    o = o || {}; const st = o.state || 'run', run = st === 'run' || st === 'woof', ph = t * 15;
    const bob = run ? -Math.abs(Math.sin(ph)) * 5 : (st === 'sit' ? 0 : Math.sin(t * 3) * 1.5);
    c.save(); c.translate(0, bob);
    if (o.hat === 'cape') drawCape(c, -6, -2, t, run);
    c.save(); c.translate(-40, -4); c.rotate(Math.sin(t * (run ? 18 : 10)) * .45 - .5);
    if (p.curl) { ell(c, -8, -10, 12, 12); P(c, p.body); ell(c, -8, -10, 5, 5); P(c, p.belly, 3); }
    else { c.beginPath(); c.moveTo(4, 6); c.quadraticCurveTo(-18, 0, -24, -22); c.quadraticCurveTo(-10, -8, 6, -6); c.closePath(); P(c, p.body); if (p.fluffy) { ell(c, -24, -24, 11, 11); P(c, p.ear); } }
    c.restore();
    const leg = (x, sw, col) => { c.save(); c.translate(x, 22); c.rotate(run ? Math.sin(ph + sw) * .7 : 0); rr(c, -8, -4, 16, p.short ? 18 : 24, 8); P(c, col); c.restore(); };
    const far = shade(p.body, -.15);
    leg(-24, Math.PI, far); leg(18, 0, far);
    ell(c, 0, 8, 44, 28); P(c, p.body);
    c.save(); ell(c, 0, 8, 44, 28); c.clip();
    if (p.saddle) { ell(c, -8, -14, 30, 16); c.fillStyle = p.saddle; c.fill(); }
    if (p.spots) { [[-20, 0, 7], [6, -6, 5], [-4, 18, 6], [22, 12, 4.5], [-30, 18, 4]].forEach(([x, y, r]) => { ell(c, x, y, r, r * .85); c.fillStyle = p.spots; c.fill(); }); }
    if (p.stars) { c.fillStyle = '#fff6a8'; [[-22, -2], [0, -10], [-6, 16], [20, 4]].forEach(([x, y]) => starPath(c, x, y, 4.5, 2)); }
    ell(c, 8, 26, 30, 12); c.fillStyle = p.belly; c.fill();
    if (p.fluffy) { for (let i = 0; i < 7; i++) { ell(c, -36 + i * 12, -16, 9, 9); c.fillStyle = shade(p.body, .2); c.fill(); } }
    c.restore();
    ell(c, 0, 8, 44, 28); P(c, null);
    leg(-12, Math.PI * .5, p.body); leg(28, Math.PI * 1.5, p.body);
    c.save(); c.translate(36, -20); c.rotate(st === 'woof' ? -.12 : Math.sin(t * 3) * .03);
    const flap = Math.sin(t * (run ? 16 : 6)) * (run ? .35 : .12);
    if (p.ears === 'flop' || p.ears === 'longflop') { c.save(); c.translate(-14, -22); c.rotate(.5 + flap); ell(c, -6, p.ears === 'longflop' ? 18 : 14, 11, p.ears === 'longflop' ? 24 : 18); P(c, p.ear); c.restore(); }
    if (p.ears === 'fluff') { ell(c, -22, -2, 15, 18); P(c, p.ear); }
    if (p.fluffy) { [[-14, -28], [0, -32], [14, -27]].forEach(([x, y]) => { ell(c, x, y, 11, 11); P(c, p.ear); }); }
    if (p.ears === 'point') { c.save(); c.rotate(flap * .3); c.beginPath(); c.moveTo(-24, -14); c.lineTo(-20, -48); c.lineTo(-2, -26); c.closePath(); P(c, p.ear); c.beginPath(); c.moveTo(-19, -20); c.lineTo(-17, -38); c.lineTo(-8, -26); c.closePath(); c.fillStyle = '#ffb3c6'; c.fill(); c.restore(); }
    ell(c, 0, 0, 31, 29); P(c, p.body);
    c.save(); ell(c, 0, 0, 31, 29); c.clip();
    if (p.mask) { ell(c, 8, 18, 26, 18); c.fillStyle = p.belly; c.fill(); ell(c, 6, -6, 6, 8); c.fill(); }
    if (p.spots) { ell(c, -14, -14, 6, 5); c.fillStyle = p.spots; c.fill(); }
    if (p.stars) { c.fillStyle = '#fff6a8'; starPath(c, -12, -16, 4, 2); }
    c.restore();
    ell(c, 0, 0, 31, 29); P(c, null);
    if (p.ears === 'point') { c.save(); c.rotate(flap * .3); c.beginPath(); c.moveTo(6, -24); c.lineTo(22, -50); c.lineTo(28, -14); c.closePath(); P(c, p.ear); c.beginPath(); c.moveTo(11, -24); c.lineTo(21, -42); c.lineTo(23, -20); c.closePath(); c.fillStyle = '#ffb3c6'; c.fill(); c.restore(); }
    ell(c, 18, 10, 17, 12.5); P(c, p.belly, 4);
    ell(c, 30, 4, 7, 5.5); c.fillStyle = '#1d1226'; c.fill(); ell(c, 31.5, 2.5, 2.4, 1.6); c.fillStyle = '#fff'; c.fill();
    const happy = st === 'woof';
    eye(c, -4, -8, 1, happy); eye(c, 14, -9, 1, happy);
    if (p.eye && !happy) { ell(c, -4, -8, 2.3, 3); c.fillStyle = p.eye; c.fill(); ell(c, 14, -9, 2.3, 3); c.fill(); }
    cheek(c, -12, 6); cheek(c, 30, 15, .7);
    if (happy) openMouth(c, 20, 17, 9); else smile(c, 21, 20, 6);
    if (p.ears === 'flop' || p.ears === 'longflop') { c.save(); c.translate(14, -24); c.rotate(-.35 - flap); ell(c, 4, 12, 9, p.ears === 'longflop' ? 20 : 14); P(c, p.ear); c.restore(); }
    if (p.ears === 'fluff') { ell(c, 24, -14, 10, 12); P(c, p.ear); }
    c.restore();
    accessories(c, o.hat, dogAnchors(), t);
    c.restore();
  }
  // ---------------- SQUISHY FRIENDS ----------------
  const SQ_ANCH = {
    toastee: { top: { x: 0, y: -46 }, eyes: { x: 0, y: 11, w: 36 }, neck: { x: 0, y: 36 }, head: { x: 0, y: 0, r: 54 } },
    doughnut: { top: { x: 0, y: -42 }, eyes: { x: 0, y: 4, w: 34 }, neck: { x: 0, y: 36 }, head: { x: 0, y: 0, r: 54 } },
    turkey: { top: { x: 0, y: -26 }, eyes: { x: 0, y: -8, w: 36 }, neck: { x: 0, y: 34 }, head: { x: 0, y: 4, r: 48 } },
    bluekitty: { top: { x: 0, y: -30 }, eyes: { x: 0, y: 2, w: 42 }, neck: { x: 0, y: 36 }, head: { x: 0, y: 6, r: 50 } },
    creeper: { top: { x: 0, y: -42 }, eyes: { x: 0, y: -21, w: 44 }, neck: { x: 0, y: 30 }, head: { x: 0, y: 0, r: 56 } }
  };
  const DEF_ANCH = { top: { x: 0, y: -40 }, eyes: { x: 0, y: -4, w: 36 }, neck: { x: 0, y: 34 }, head: { x: 0, y: 2, r: 52 } };
  function drawSquishy(c, id, t, o) {
    o = o || {}; const st = o.state || 'run', run = st === 'run' || st === 'woof', ph = t * (run ? 9 : 3);
    const hop = run ? Math.abs(Math.sin(ph)) * 8 : 0, sq = run ? Math.cos(ph * 2) * .05 : Math.sin(t * 3) * .025;
    c.save(); c.translate(0, -hop); c.translate(0, 45); c.scale(1 + sq, 1 - sq); c.translate(0, -45);
    if (o.hat === 'cape') drawCape(c, 0, 4, t, run);
    const happy = st === 'woof';
    const foot = (x, y, r, col, i) => { ell(c, x, y + (run ? Math.sin(ph + i * Math.PI) * 2.5 : 0), r, r * .85); P(c, col); };
    const X = window.DDArtExtra && window.DDArtExtra[id];
    if (X) X(c, t, { run, happy, ph, foot });
    else if (id === 'toastee') {
      foot(-18, 43, 10, '#d9a052', 0); foot(18, 43, 10, '#d9a052', 1);
      rr(c, -36, -18, 72, 60, 18); P(c, '#fffaf3');
      c.beginPath(); c.moveTo(-39, -26); c.lineTo(39, -26); c.lineTo(39, -10);
      [[30, -2], [22, 6], [14, -4], [4, 4], [-6, -4], [-14, 8], [-24, -2], [-32, 4]].forEach(([x, y]) => c.quadraticCurveTo(x + 4, y + 7, x, y));
      c.lineTo(-39, -10); c.closePath(); P(c, '#5b301c');
      ell(c, 20, -14, 6, 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      rr(c, -41, -46, 82, 24, 8); P(c, '#dba45a');
      c.fillStyle = '#b97c35'; for (let i = 0; i < 4; i++) { ell(c, -27 + i * 18, -34, 2.2, 2.2); c.fill(); }
      eye(c, -12, 12, 1, happy); eye(c, 12, 12, 1, happy); cheek(c, -23, 22); cheek(c, 23, 22);
      if (happy) openMouth(c, 0, 22, 7); else smile(c, 0, 26, 6);
    } else if (id === 'doughnut') {
      const lobes = (fill, pad) => { rr(c, -38 + pad, -16 + pad, 76 - 2 * pad, 58 - 2 * pad, 18 - pad); c.fillStyle = fill; c.fill(); [[-19, -20], [19, -20]].forEach(([x, y]) => { ell(c, x, y, 21 - pad, 20 - pad); c.fillStyle = fill; c.fill(); }); };
      foot(-16, 44, 8, '#e0b072', 0); foot(16, 44, 8, '#e0b072', 1);
      c.save(); c.lineWidth = LW * 2; c.strokeStyle = OL; rr(c, -38, -16, 76, 58, 18); c.stroke(); ell(c, -19, -20, 21, 20); c.stroke(); ell(c, 19, -20, 21, 20); c.stroke(); c.restore();
      lobes('#dca067', 0); lobes('#f3d6a6', 5);
      c.beginPath(); const N = 40;
      for (let i = 0; i <= N; i++) { const a = i / N * TAU, r = 27 + Math.sin(a * 6) * 3; const x = Math.cos(a) * r * 1.1, y = -4 + Math.sin(a) * r * .95; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.closePath(); P(c, '#c7a4f7', 3.5);
      c.beginPath(); for (let a = 0; a < TAU * 2.1; a += .2) { const r = 2 + a * 2.4, x = Math.cos(a) * r * 1.15 + 2, y = -14 + Math.sin(a) * r * .5; a ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.lineWidth = 2.5; c.strokeStyle = '#a77fe6'; c.stroke();
      eye(c, -11, 5, .85, happy); eye(c, 11, 5, .85, happy); cheek(c, -21, 13, .8); cheek(c, 21, 13, .8);
      if (happy) openMouth(c, 0, 13, 6); else smile(c, 0, 17, 5);
    } else if (id === 'turkey') {
      const cols = ['#f6e4c3', '#e07b33', '#d4a466', '#f6e4c3', '#e07b33', '#d4a466', '#f6e4c3'];
      const fan = run ? Math.sin(t * 8) * .06 : Math.sin(t * 2) * .04;
      for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * (Math.PI * .9 / 6) + fan; c.save(); c.translate(0, 10); c.rotate(a + Math.PI / 2); ell(c, 0, -42, 13, 30); P(c, cols[i]); ell(c, 0, -52, 6, 12); c.fillStyle = shade(cols[i], -.2); c.fill(); c.restore(); }
      foot(-14, 44, 7, '#f5a623', 0); foot(14, 44, 7, '#f5a623', 1);
      ell(c, 0, 10, 36, 35); P(c, '#b5532a');
      c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, r = (i % 2 ? 16 : 20); const x = Math.cos(a) * r, y = 24 + Math.sin(a) * r * .8; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fillStyle = '#5a321f'; c.fill();
      eye(c, -12, -8, .9, happy); eye(c, 12, -8, .9, happy);
      c.beginPath(); c.moveTo(4, 2); c.quadraticCurveTo(9, 14, 2, 19); c.quadraticCurveTo(-3, 12, 1, 4); P(c, '#e8302f', 3);
      ell(c, 0, 1, 7, 8); P(c, '#ffd23a', 3);
      cheek(c, -22, 4, .8); cheek(c, 22, 4, .8);
    } else if (id === 'bluekitty') {
      foot(-15, 44, 8, '#7cc4f5', 0); foot(15, 44, 8, '#7cc4f5', 1);
      const ear = s => { c.beginPath(); c.moveTo(s * 34, -6); c.lineTo(s * 30, -40); c.lineTo(s * 8, -22); c.closePath(); P(c, '#8fd1ff'); c.beginPath(); c.moveTo(s * 28, -12); c.lineTo(s * 27, -32); c.lineTo(s * 14, -22); c.closePath(); c.fillStyle = '#1d1226'; c.fill(); };
      ear(-1); ear(1);
      ell(c, 0, 8, 39, 36); P(c, '#8fd1ff');
      ell(c, -14, 2, 8.5, 8.5); c.fillStyle = '#1d1226'; c.fill(); ell(c, -14, 2, 5.2, 5.2); c.fillStyle = '#ff8fb8'; c.fill(); ell(c, -12, -.5, 1.8, 1.8); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.moveTo(21, -4); c.lineTo(11, 2); c.lineTo(21, 8); c.lineWidth = 3.8; c.strokeStyle = OL; c.lineCap = 'round'; c.stroke();
      c.beginPath(); c.arc(-3.5, 12, 3.5, 0, Math.PI); c.arc(3.5, 12, 3.5, 0, Math.PI); c.lineWidth = 3; c.stroke();
      if (happy) { c.beginPath(); c.ellipse(0, 18, 4, 3.5, 0, 0, Math.PI); c.fillStyle = '#ff7a9a'; c.fill(); }
      c.lineWidth = 2.2; [[-24, 10, -44, 5], [-24, 15, -44, 17], [24, 10, 44, 5], [24, 15, 44, 17]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); });
      cheek(c, -24, 20, .7); cheek(c, 24, 20, .7);
    } else if (id === 'creeper') {
      const footB = (x, i, col) => { const y = 34 + (run ? Math.sin(ph + i * Math.PI) * 3 : 0); rr(c, x, y, 20, 12, 3); P(c, col, 3.5); c.fillStyle = '#1d1226'; c.fillRect(x + 3, y + 8, 4, 3); c.fillRect(x + 13, y + 8, 4, 3); };
      footB(-26, 0, '#4fae31'); footB(6, 1, '#4fae31');
      rr(c, -31, -42, 62, 80, 6); P(c, '#76d94f');
      c.save(); rr(c, -31, -42, 62, 80, 6); c.clip();
      const px = ['#5fc33c', '#8de866', '#6ccf46', '#9bf072'];
      for (let gx = 0; gx < 7; gx++) for (let gy = 0; gy < 9; gy++) { const k = (gx * 7 + gy * 13 + gx * gy) % 5; if (k < 4) { c.fillStyle = px[k]; c.fillRect(-31 + gx * 9, -42 + gy * 9, 9, 9); } }
      c.restore(); rr(c, -31, -42, 62, 80, 6); P(c, null);
      c.fillStyle = '#1d1226';
      if (happy) { c.fillRect(-21, -24, 14, 6); c.fillRect(7, -24, 14, 6); } else { c.fillRect(-21, -28, 14, 14); c.fillRect(7, -28, 14, 14); }
      c.fillRect(-7, -14, 14, 12); c.fillRect(-14, -6, 7, 16); c.fillRect(7, -6, 7, 16);
      footB(-32, 1, '#76d94f'); footB(12, 0, '#76d94f');
    }
    accessories(c, o.hat, SQ_ANCH[id] || DEF_ANCH, t);
    c.restore();
  }
  function drawChar(c, ch, t, o) { if (!ch) return; if (ch.kind === 'sq') drawSquishy(c, ch.id, t, o); else drawDog(c, ch, t, o); }
  // ---------------- accessories ----------------
  function drawCape(c, x, y, t, run) {
    const w = Math.sin(t * (run ? 14 : 4)) * 6;
    c.beginPath(); c.moveTo(x + 18, y - 14); c.quadraticCurveTo(x - 20, y - 20 + w, x - 58, y - 4 + w * 1.4); c.lineTo(x - 50, y + 20 + w); c.quadraticCurveTo(x - 20, y + 8, x + 14, y + 6); c.closePath(); P(c, '#ff3b5c');
    c.beginPath(); c.moveTo(x - 30, y - 4 + w); c.lineTo(x - 26, y + 6 + w * .5); c.strokeStyle = '#ffd23a'; c.lineWidth = 3; c.stroke();
  }
  function accessories(c, hat, A, t) {
    if (!hat || hat === 'none' || hat === 'cape') return;
    if (hat === 'crown') { const { x, y } = A.top; c.beginPath(); c.moveTo(x - 20, y + 6); c.lineTo(x - 22, y - 14); c.lineTo(x - 11, y - 4); c.lineTo(x, y - 20); c.lineTo(x + 11, y - 4); c.lineTo(x + 22, y - 14); c.lineTo(x + 20, y + 6); c.closePath(); P(c, '#ffd23a', 3.5); [[-11, 0, '#ff3b7a'], [0, -2, '#3bc6ff'], [11, 0, '#5be37a']].forEach(([dx, dy, col]) => { ell(c, x + dx, y + dy, 3, 3); c.fillStyle = col; c.fill(); }); }
    if (hat === 'propeller') {
      const { x, y } = A.top; const dome = () => { c.beginPath(); c.arc(x, y + 6, 18, Math.PI, 0); c.closePath(); };
      dome(); P(c, '#3bc6ff', 3.5); c.save(); dome(); c.clip(); c.fillStyle = '#ffd23a'; c.fillRect(x - 6, y - 14, 12, 22); c.fillStyle = '#ff3b5c'; c.fillRect(x + 10, y - 14, 10, 22); c.fillRect(x - 20, y - 14, 10, 22); c.restore(); dome(); P(c, null, 3.5);
      c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y - 18); P(c, null, 3); const s = Math.cos(t * 20); ell(c, x, y - 19, 18 * Math.abs(s) + 2, 3.5); P(c, '#ff3b5c', 2.5);
    }
    if (hat === 'shades') { const { x, y, w } = A.eyes; rr(c, x - w / 2 - 4, y - 7, w / 2, 13, 5); P(c, '#1d1226', 3); rr(c, x + 4, y - 7, w / 2, 13, 5); P(c, '#1d1226', 3); c.beginPath(); c.moveTo(x - 4, y - 3); c.lineTo(x + 4, y - 3); P(c, null, 3); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x - w / 2, y - 4, 5, 3); c.fillRect(x + 8, y - 4, 5, 3); }
    if (hat === 'bowtie') { const { x, y } = A.neck; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 14, y - 9); c.lineTo(x + s * 14, y + 9); c.closePath(); P(c, '#ff3b7a', 3); }); ell(c, x, y, 4.5, 4.5); P(c, '#ffd23a', 3); }
    if (hat === 'helmet') { const { x, y, r } = A.head; ell(c, x, y, r, r); c.fillStyle = 'rgba(190,230,255,.35)'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#e8eef7'; c.stroke(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); c.beginPath(); c.arc(x, y, r * .8, Math.PI * 1.15, Math.PI * 1.45); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.stroke(); }
    if (hat === 'party') { const { x, y } = A.top; c.beginPath(); c.moveTo(x - 16, y + 8); c.lineTo(x, y - 28); c.lineTo(x + 16, y + 8); c.closePath(); P(c, '#ff6fa8', 3.5); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(x, y - 28, 5, 0, TAU); c.fill(); }
    if (hat === 'flower') { const { x, y } = A.top; for (let k = 0; k < 6; k++) { ell(c, x + Math.cos(k * 1.05) * 16, y + 2 + Math.sin(k * 1.05) * 6, 7, 6); P(c, ['#ff6fa8', '#ffd23a', '#b88cff', '#5be37a', '#4ab8ff', '#ff8a3a'][k], 2.5); } }
    if (hat === 'wizard') { const { x, y } = A.top; c.beginPath(); c.moveTo(x - 22, y + 8); c.lineTo(x + 4, y - 34); c.lineTo(x + 18, y + 8); c.closePath(); P(c, '#6b4cff', 3.5); rr(c, x - 24, y + 4, 44, 8, 4); P(c, '#ffd23a', 3); }
    if (hat === 'phones') { const { x, y, w } = A.eyes; rr(c, x - w / 2 - 10, y - 10, 12, 20, 5); P(c, '#3b2346', 3); rr(c, x + w / 2 - 2, y - 10, 12, 20, 5); P(c, '#3b2346', 3); c.beginPath(); c.arc(x, y - 16, w / 2 + 6, Math.PI, 0); c.lineWidth = 4; c.strokeStyle = '#ffd23a'; c.stroke(); }
    if (hat === 'bandana') { const { x, y } = A.neck; c.beginPath(); c.moveTo(x - 16, y - 4); c.lineTo(x + 16, y - 4); c.lineTo(x + 10, y + 16); c.lineTo(x, y + 8); c.lineTo(x - 10, y + 16); c.closePath(); P(c, '#ff3b5c', 3); }
    if (hat === 'halo') { const { x, y } = A.top; c.beginPath(); c.ellipse(x, y - 10, 20, 7, 0, 0, TAU); c.lineWidth = 5; c.strokeStyle = '#ffd23a'; c.stroke(); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); }
  }
  // ---------------- props ----------------
  function drawStar(c, x, y, r, t, empty, red) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3 + x) * .15);
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath();
    if (empty) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.lineWidth = r * .16; c.strokeStyle = 'rgba(59,35,70,.45)'; c.stroke(); c.restore(); return; }
    c.shadowColor = red ? 'rgba(255,40,70,.95)' : 'rgba(255,214,60,.9)'; c.shadowBlur = r * (red ? 1.3 : .8); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, red ? '#ff9aa8' : '#fff3a0'); g.addColorStop(1, red ? '#e0102e' : '#ffb800'); c.fillStyle = g; c.fill(); c.shadowBlur = 0;
    c.lineWidth = Math.max(2, r * .16); c.strokeStyle = OL; c.lineJoin = 'round'; c.stroke();
    ell(c, -r * .2, -r * .25, r * .16, r * .1, -.5); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill();
    c.restore();
  }
  const FONT = '"Baloo 2", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
  function drawBubble(c, x, y, r, text, col, t, o) {
    o = o || {}; c.save(); c.translate(x, y); if (o.scale) c.scale(o.scale, o.scale);
    const wide = o.w; c.shadowColor = col; c.shadowBlur = 16;
    if (wide) rr(c, -wide / 2, -r, wide, r * 2, r); else ell(c, 0, 0, r, r);
    const g = c.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.3); g.addColorStop(0, shade(col, .55)); g.addColorStop(1, col); c.fillStyle = g; c.fill(); c.shadowBlur = 0;
    c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    ell(c, (wide ? -wide / 2 + r * .8 : -r * .4), -r * .5, r * .25, r * .13, -.5); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    if (o.geo && window.DDGeoArt) { window.DDGeoArt.draw(c, o.geo, 0, 0, o.geoScale || .72); }
    else {
    const fs = o.fs || (text.length > 2 ? r * .8 : r * 1.05);
    c.font = '800 ' + fs + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ty = o.dots ? -r * .12 : fs * .05;
    c.lineWidth = 7; c.strokeStyle = OL; c.lineJoin = 'round'; c.strokeText(text, 0, ty); c.fillStyle = '#fff'; c.fillText(text, 0, ty);
    }
    if (o.dots) { c.fillStyle = '#fff'; const n = o.dots, per = n > 5 ? 5 : n; for (let i = 0; i < n; i++) { ell(c, -((per - 1) * 6) + (i % 5) * 12, r * .5 + Math.floor(i / 5) * 9, 3.6, 3.6); c.fill(); c.lineWidth = 1.5; c.strokeStyle = OL; c.stroke(); } }
    c.restore();
  }
  function drawFlag(c, x, y, h, t, passed) {
    c.save(); c.translate(x, y);
    rr(c, -4, -h, 8, h, 4); P(c, '#f4f4ff', 3.5);
    const w = Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(4, -h + 4); c.quadraticCurveTo(26, -h + 8 + w, 46, -h + 16); c.quadraticCurveTo(26, -h + 26 - w, 4, -h + 32); c.closePath(); P(c, passed ? '#5be37a' : '#ff5b8a', 3.5);
    c.fillStyle = '#fff'; ell(c, 20, -h + 19, 4, 3.5); c.fill(); [[-5, -5], [0, -7], [5, -5]].forEach(([dx, dy]) => { ell(c, 20 + dx, -h + 19 + dy, 1.8, 1.8); c.fill(); });
    ell(c, 0, -h, 7, 7); P(c, '#ffd23a', 3);
    c.restore();
  }
  function drawPortal(c, x, y, r, t, locked) {
    c.save(); c.translate(x, y);
    const cols = locked ? ['#6b5a85', '#7a6a93', '#8c7ca3', '#6b5a85', '#7a6a93', '#8c7ca3'] : ['#7b3fe4', '#ffcf3a', '#b05cff', '#ff9ce6', '#5b2fd0', '#fff2a8'];
    if (!locked) { c.shadowColor = '#c78bff'; c.shadowBlur = 30; }
    for (let i = 0; i < 6; i++) { ell(c, 0, 0, r * (1 - i * .14), r * (1 - i * .14) * 1.1); c.fillStyle = cols[i]; c.fill(); c.shadowBlur = 0; }
    c.save(); c.rotate(t * 2); c.strokeStyle = locked ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.85)'; c.lineWidth = 3;
    for (let k = 0; k < 3; k++) { c.beginPath(); for (let a = 0; a < 5; a += .2) { const q = a * r * .16; c.lineTo(Math.cos(a + k * 2.1) * q, Math.sin(a + k * 2.1) * q * 1.1); } c.stroke(); }
    c.restore();
    ell(c, 0, 0, r, r * 1.1); c.lineWidth = 5; c.strokeStyle = OL; c.stroke();
    if (locked) { c.font = r * .7 + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔒', 0, 2); }
    c.restore();
  }
  function drawObstacle(c, ob, t) {
    c.save(); c.translate(ob.x, ob.y); const r = ob.r;
    if (ob.kind === 'bee') {
      c.rotate(Math.sin(t * 8) * .1);
      const wf = Math.abs(Math.sin(t * 30)); ell(c, -4, -r * .8, r * .5, r * .35 + wf * 3, -.4); P(c, 'rgba(220,240,255,.85)', 3); ell(c, 8, -r * .8, r * .5, r * .35 + wf * 3, .4); P(c, 'rgba(220,240,255,.85)', 3);
      ell(c, 0, 0, r, r * .78); P(c, '#ffd23a'); c.save(); ell(c, 0, 0, r, r * .78); c.clip(); c.fillStyle = OL; c.fillRect(-r * .25, -r, r * .22, r * 2); c.fillRect(r * .25, -r, r * .22, r * 2); c.restore(); ell(c, 0, 0, r, r * .78); P(c, null);
      eye(c, -r * .62, -r * .12, .8); cheek(c, -r * .55, r * .3, .5);
    } else if (ob.kind === 'puff') {
      const blobs = [[-r * .5, 0, r * .6], [r * .4, -r * .1, r * .7], [0, -r * .4, r * .65]];
      blobs.forEach(([x, y, q]) => { ell(c, x, y, q, q); P(c, '#aab6d6'); }); blobs.forEach(([x, y, q]) => { ell(c, x, y, q - 3, q - 3); c.fillStyle = '#aab6d6'; c.fill(); });
      eye(c, -r * .25, -r * .1, .8); eye(c, r * .3, -r * .1, .8); c.beginPath(); c.arc(0, r * .35, 6, Math.PI * 1.15, Math.PI * 1.85); P(c, null, 3);
    } else {
      c.rotate(t * 2);
      if (ob.kind === 'block') { rr(c, -r, -r, r * 2, r * 2, 8); P(c, '#4ab8ff'); c.font = '800 ' + r + 'px ' + FONT; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('A', 0, 2); }
      else if (ob.kind === 'snow') { ell(c, 0, 0, r, r); P(c, '#ffffff'); ell(c, -r * .3, -r * .3, r * .3, r * .2); c.fillStyle = '#dfefff'; c.fill(); }
      else if (ob.kind === 'gum') { c.beginPath(); c.moveTo(-r, r * .7); c.quadraticCurveTo(-r, -r, 0, -r); c.quadraticCurveTo(r, -r, r, r * .7); c.closePath(); P(c, '#ff6fb5'); c.fillStyle = '#fff'; [[-6, -4], [6, 4], [2, -10]].forEach(([x, y]) => { ell(c, x, y, 2, 2); c.fill(); }); }
      else { ell(c, 0, 0, r, r); P(c, '#ff5b5b'); c.save(); ell(c, 0, 0, r, r); c.clip(); c.fillStyle = '#fff'; c.fillRect(-r, -r * .2, r * 2, r * .4); c.fillStyle = '#ffd23a'; c.fillRect(-r * .2, -r, r * .4, r * 2); c.restore(); ell(c, 0, 0, r, r); P(c, null); }
    }
    c.restore();
  }
  // ---------------- scenes ----------------
  function rnd(i, k) { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }
  const m3 = i => ((i % 3) + 3) % 3, m4 = i => ((i % 4) + 4) % 4;
  function cloud(c, x, y, s, col) { c.fillStyle = col || 'rgba(255,255,255,.95)'; [[0, 0, 26], [24, -10, 30], [52, 0, 24], [26, 8, 26]].forEach(([dx, dy, r]) => { ell(c, x + dx * s, y + dy * s, r * s, r * s * .85); c.fill(); }); }
  function hills(c, W, H, base, amp, per, off, col) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, base - Math.sin((x + off) / per) * amp - Math.sin((x + off) / (per * .37)) * amp * .3); c.lineTo(W + 20, H); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(59,35,70,.35)'; c.stroke(); }
  function tiles(W, scroll, f, tile, cb) { const s = scroll * f, i0 = Math.floor(s / tile) - 1; for (let i = i0; i < i0 + Math.ceil(W / tile) + 3; i++) cb(i * tile - s, i); }
  function tree(c, x, y, s, col) { rr(c, x - 6 * s, y - 40 * s, 12 * s, 42 * s, 4); P(c, '#9b6a3f', 3); [[0, -60, 30], [-18, -46, 22], [18, -46, 22]].forEach(([dx, dy, r]) => { ell(c, x + dx * s, y + dy * s, r * s, r * s); P(c, col || '#56c260', 3); }); }
  function pine(c, x, y, s, snow) { rr(c, x - 5 * s, y - 16 * s, 10 * s, 18 * s, 3); P(c, '#8b5a33', 3); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - (34 - k * 8) * s, y - (14 + k * 22) * s); c.lineTo(x, y - (52 + k * 22) * s); c.lineTo(x + (34 - k * 8) * s, y - (14 + k * 22) * s); c.closePath(); P(c, '#3fae6a', 3); if (snow) { c.beginPath(); c.moveTo(x - 10 * s, y - (40 + k * 22) * s); c.lineTo(x, y - (52 + k * 22) * s); c.lineTo(x + 10 * s, y - (40 + k * 22) * s); c.closePath(); c.fillStyle = '#fff'; c.fill(); } } }
  function palm(c, x, y, s) { c.beginPath(); c.moveTo(x - 5 * s, y); c.quadraticCurveTo(x + 6 * s, y - 50 * s, x + 16 * s, y - 92 * s); c.lineTo(x + 26 * s, y - 92 * s); c.quadraticCurveTo(x + 14 * s, y - 50 * s, x + 7 * s, y); c.closePath(); P(c, '#b8844c', 3); for (let k = 0; k < 5; k++) { c.save(); c.translate(x + 21 * s, y - 94 * s); c.rotate(-2.6 + k * .75); ell(c, 26 * s, 0, 28 * s, 8 * s); P(c, '#47c46a', 3); c.restore(); } }
  function flower(c, x, y, s, col) { c.fillStyle = col; for (let k = 0; k < 5; k++) { ell(c, x + Math.cos(k * 1.256) * 5 * s, y + Math.sin(k * 1.256) * 5 * s, 4 * s, 4 * s); c.fill(); } ell(c, x, y, 3 * s, 3 * s); c.fillStyle = '#ffd23a'; c.fill(); }
  function building(c, x, y, w, h, col, i) { rr(c, x, y - h, w, h, 4); P(c, col, 3); for (let gx = 0; gx < Math.floor((w - 6) / 16); gx++) for (let gy = 0; gy < Math.floor((h - 14) / 20); gy++) { const on = rnd(i * 7 + gx, gy) > .45; c.fillStyle = on ? (rnd(i, gx + gy) > .5 ? '#fff38a' : '#8ff0ff') : 'rgba(0,0,0,.25)'; c.fillRect(x + 7 + gx * 16, y - h + 10 + gy * 20, 8, 11); } }
  function lolly(c, x, y, s, col) { rr(c, x - 3 * s, y - 70 * s, 6 * s, 72 * s, 3); P(c, '#fff', 3); ell(c, x, y - 82 * s, 22 * s, 22 * s); P(c, col, 3); c.beginPath(); for (let a = 0; a < 12; a += .3) c.lineTo(x + Math.cos(a) * a * 1.7 * s, y - 82 * s + Math.sin(a) * a * 1.7 * s); c.strokeStyle = '#fff'; c.lineWidth = 3 * s; c.stroke(); }
  function cane(c, x, y, s) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70 * s); c.arc(x + 14 * s, y - 70 * s, 14 * s, Math.PI, 0); c.lineCap = 'round'; c.lineWidth = 13 * s; c.strokeStyle = OL; c.stroke(); c.lineWidth = 8 * s; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([6 * s, 6 * s]); c.strokeStyle = '#ff3b5c'; c.stroke(); c.setLineDash([]); }
  const THEMES = {
    backyard: { sky: ['#6cc8ff', '#dff5ff'], sun: 1, far: '#a5e384', far2: '#86d36a', ground: '#62bd45', ground2: '#4fa537', mid: 'fence', song: 'happy' },
    park: { sky: ['#8fd8ff', '#effcff'], sun: 1, far: '#9ee08a', far2: '#78cc5f', ground: '#73c853', ground2: '#f1d39b', mid: 'trees', song: 'bounce' },
    living: { indoor: 1, sky: ['#ffd29e', '#ffeccf'], ground: '#c98a52', ground2: '#b07443', mid: 'room', song: 'happy' },
    city: { sky: ['#24145a', '#8a3fb0'], moon: 1, stars: 1, far: '#3a2370', ground: '#33275e', ground2: '#ff5bd1', mid: 'city', song: 'march' },
    clouds: { sky: ['#ffc2ea', '#c4e4ff'], rainbow: 1, ground: '#ffffff', ground2: '#ffe3f6', mid: 'puffs', song: 'dreamy' },
    meadow: { sky: ['#97defe', '#f3fff4'], sun: 1, far: '#b6ea8e', far2: '#93db6d', ground: '#79cc52', ground2: '#68b746', mid: 'flowers', song: 'bounce' },
    beach: { sky: ['#72d4ff', '#fff2d8'], sun: 1, sea: 1, ground: '#f7dc9c', ground2: '#ecc87a', mid: 'palms', song: 'happy' },
    snow: { sky: ['#a9d4ff', '#f2f8ff'], sun: 1, mtn: 1, ground: '#f6fbff', ground2: '#d9e8f8', mid: 'pines', flakes: 1, song: 'dreamy' },
    candy: { sky: ['#ffadd8', '#fff1fa'], sun: 1, far: '#ffc9e6', far2: '#ffb0d8', ground: '#ff94c9', ground2: '#ffffff', mid: 'candy', song: 'march' },
    playground: { sky: ['#8fe0ff', '#fffbe0'], sun: 1, far: '#a5e384', far2: '#86d36a', ground: '#8bd46a', ground2: '#6fc152', mid: 'play', song: 'bounce' },
    island: { sky: ['#62ccff', '#fff3db'], sun: 1, sea: 1, ground: '#f7dc9c', ground2: '#ecc87a', mid: 'islands', song: 'happy' },
    garden: { sky: ['#9be7ff', '#f4ffe8'], sun: 1, far: '#b6ea8e', far2: '#93db6d', ground: '#79cc52', ground2: '#68b746', mid: 'flowers', song: 'bounce' },
    farm: { sky: ['#8fd8ff', '#fff6d8'], sun: 1, far: '#c6e38a', far2: '#9dcc5a', ground: '#d2b06a', ground2: '#b8904a', mid: 'fence', song: 'happy' },
    forest: { sky: ['#7ec8a0', '#e8ffe8'], sun: 1, far: '#4eaa62', far2: '#3d8f50', ground: '#4f9a45', ground2: '#3d7d36', mid: 'trees', song: 'bounce' },
    creek: { sky: ['#7ed0ff', '#e8fbff'], sun: 1, sea: 1, ground: '#8fd46a', ground2: '#6fbf4e', mid: 'trees', song: 'happy' },
    mountain: { sky: ['#9ecfff', '#f4f8ff'], sun: 1, mtn: 1, ground: '#8fbf6a', ground2: '#6ea04e', mid: 'pines', song: 'dreamy' },
    ocean: { sky: ['#5ec8ff', '#e8f8ff'], sun: 1, sea: 1, ground: '#f3d48a', ground2: '#e0bc68', mid: 'palms', song: 'happy' },
    castle: { sky: ['#3a2468', '#c9a0ff'], moon: 1, stars: 1, far: '#4a2e80', ground: '#5a3d8a', ground2: '#ffd36a', mid: 'city', song: 'march' },
    desert: { sky: ['#ffd27a', '#fff1c8'], sun: 1, far: '#f0c070', far2: '#e0a850', ground: '#f0c878', ground2: '#d4a04a', mid: 'flowers', song: 'bounce' },
    mine: { sky: ['#6a5a48', '#d8c4a0'], sun: 1, far: '#8a7058', far2: '#6a5340', ground: '#8a7058', ground2: '#6a5340', mid: 'pines', song: 'march' },
    safari: { sky: ['#ffd27a', '#fff4d0'], sun: 1, far: '#e0c060', far2: '#c8a848', ground: '#d4b45a', ground2: '#b8943e', mid: 'trees', song: 'happy' },
    jungle: { sky: ['#5ecf8a', '#e8ffe0'], sun: 1, far: '#2f9a4a', far2: '#24803c', ground: '#3d8f3a', ground2: '#2d702c', mid: 'trees', song: 'bounce' },
    volcano: { sky: ['#ff8a4a', '#ffe0b0'], sun: 1, far: '#c45a32', far2: '#a34424', ground: '#8a4030', ground2: '#ffb14a', mid: 'pines', song: 'march' },
    bakery: { sky: ['#ffd6ea', '#fff4e8'], sun: 1, far: '#ffc0d8', far2: '#f0a8c4', ground: '#f0c090', ground2: '#d4a070', mid: 'candy', song: 'happy' },
    library: { sky: ['#f0d8b0', '#fff6e4'], sun: 1, far: '#d4b48a', far2: '#c4a070', ground: '#c98a52', ground2: '#a86e3c', mid: 'trees', song: 'dreamy' },
    galaxy: { sky: ['#14082e', '#3a1a6e'], moon: 1, stars: 1, far: '#2a1458', ground: '#2a1850', ground2: '#ffcf3a', mid: 'puffs', song: 'dreamy' },
    lakeshore: { sky: ['#7ed4ff', '#e8fbff'], sun: 1, sea: 1, ground: '#8fd46a', ground2: '#6fbf4e', mid: 'pines', song: 'happy' }
  };
  function drawScene(c, theme, W, H, scroll, t, gyOverride, noGround) {
    const T = THEMES[theme] || THEMES.backyard, gy = gyOverride || H - 64;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (T.indoor) {
      tiles(W, scroll, .3, 120, (x, i) => { c.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(255,150,110,.12)'; c.fillRect(x, 0, 60, gy); });
      tiles(W, scroll, .45, 420, (x, i) => { rr(c, x + 40, 70, 130, 150, 10); P(c, '#9fe2ff', 5); cloud(c, x + 70, 130, .6); c.beginPath(); c.moveTo(x + 105, 70); c.lineTo(x + 105, 220); c.moveTo(x + 40, 145); c.lineTo(x + 170, 145); P(c, null, 5); rr(c, x + 250, 100, 70, 56, 6); P(c, '#ffd23a', 5); c.font = '30px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['🐶', '🦴', '🐾'][m3(i)], x + 285, 128); });
      tiles(W, scroll, .7, 520, (x, i) => { rr(c, x + 30, gy - 90, 200, 90, 26); P(c, ['#ff8fb1', '#7fc8ff', '#b59cff'][m3(i)]); rr(c, x + 20, gy - 110, 40, 106, 18); P(c, null); rr(c, x + 200, gy - 110, 40, 106, 18); P(c, null); rr(c, x + 330, gy - 150, 8, 150, 3); P(c, '#8b5a33', 3); c.beginPath(); c.moveTo(x + 310, gy - 150); c.lineTo(x + 358, gy - 150); c.lineTo(x + 346, gy - 190); c.lineTo(x + 322, gy - 190); c.closePath(); P(c, '#ffe08a'); });
    } else {
      if (T.sun) { c.save(); c.translate(W - 110, 92); c.rotate(t * .2); c.fillStyle = 'rgba(255,220,90,.35)'; for (let k = 0; k < 10; k++) { c.rotate(TAU / 10); c.fillRect(-4, 42, 8, 22); } c.restore(); ell(c, W - 110, 92, 36, 36); P(c, '#ffd84a'); }
      if (T.moon) { ell(c, W - 120, 90, 32, 32); P(c, '#fff6c8'); ell(c, W - 106, 82, 26, 26); c.fillStyle = T.sky[0]; c.fill(); }
      if (T.stars) for (let i = 0; i < 40; i++) { const x = ((rnd(i, 1) * W * 2 - scroll * .05) % W + W) % W, y = rnd(i, 2) * H * .55; c.fillStyle = 'rgba(255,255,255,' + (.5 + .5 * Math.sin(t * 3 + i)) + ')'; c.fillRect(x, y, 3, 3); }
      if (T.rainbow) { const cx = W * .7 - (scroll * .05 % (W * 1.6)); ['#ff6b6b', '#ffb84a', '#ffe14a', '#6be36b', '#4ab8ff', '#a77bff'].forEach((col, k) => { c.beginPath(); c.arc(cx, gy + 40, 300 - k * 18, Math.PI, 0); c.lineWidth = 18; c.strokeStyle = col; c.stroke(); }); }
      tiles(W, scroll, .1, 380, (x, i) => cloud(c, x + rnd(i, 3) * 200, 40 + rnd(i, 4) * 100, .7 + rnd(i, 5) * .5, T.moon ? 'rgba(255,255,255,.15)' : null));
      if (T.sea) { c.fillStyle = '#3fb8ea'; c.fillRect(0, H * .48, W, gy - H * .48); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let r = 0; r < 4; r++) { c.beginPath(); for (let x = -30; x < W + 30; x += 34) { const xx = x - (scroll * (.2 + r * .1)) % 34, yy = H * .53 + r * 28; c.moveTo(xx, yy); c.quadraticCurveTo(xx + 8, yy - 6, xx + 16, yy); } c.stroke(); } }
      else if (T.mtn) { tiles(W, scroll, .15, 300, (x, i) => { const tx = x + 90, ty = gy - 240 - rnd(i, 1) * 80; c.beginPath(); c.moveTo(x - 60, gy); c.lineTo(tx, ty); c.lineTo(x + 240, gy); c.closePath(); P(c, '#9fb6d8', 3); c.beginPath(); c.moveTo(tx - 38, ty + 60); c.lineTo(tx, ty); c.lineTo(tx + 38, ty + 60); c.closePath(); c.fillStyle = '#fff'; c.fill(); }); }
      else if (T.mid === 'city') { tiles(W, scroll, .2, 90, (x, i) => building(c, x, gy, 76, 160 + rnd(i, 9) * 180, T.far, i)); }
      else if (T.far) { hills(c, W, H, gy - 150, 30, 140, scroll * .2, T.far); hills(c, W, H, gy - 80, 24, 90, scroll * .4 + 300, T.far2 || T.far); }
      tiles(W, scroll, .6, 260, (x, i) => {
        const r = rnd(i, 7), mx = x + r * 120;
        if (T.mid === 'fence') { for (let k = 0; k < 6; k++) { rr(c, x + k * 44, gy - 70, 32, 74, 6); P(c, '#f6d3a0', 3); } rr(c, x - 4, gy - 52, 268, 12, 4); P(c, '#e8bb7c', 3); if (r > .4) tree(c, mx + 60, gy - 20, 1.3); }
        if (T.mid === 'trees') { tree(c, mx + 40, gy, 1.4 + r * .4, r > .5 ? '#5ac860' : '#7ad64c'); if (r < .4) { rr(c, x + 160, gy - 34, 70, 10, 4); P(c, '#c98a52', 3); rr(c, x + 166, gy - 26, 6, 24, 2); P(c, '#8b5a33', 3); rr(c, x + 218, gy - 26, 6, 24, 2); P(c, '#8b5a33', 3); } }
        if (T.mid === 'city') { building(c, x, gy, 120, 120 + r * 120, '#4b2c8f', i + 50); c.fillStyle = ['#ff5bd1', '#5bf3ff', '#ffe95b'][m3(i)]; c.fillRect(x + 10, gy - 140 - r * 120, 100, 6); }
        if (T.mid === 'puffs') { cloud(c, mx, gy - 90 - r * 120, 1.3); }
        if (T.mid === 'flowers') { for (let k = 0; k < 5; k++) flower(c, x + k * 52 + r * 20, gy - 10 - rnd(i, k) * 30, 2.2, ['#ff6fa8', '#ffd23a', '#b88cff', '#ff8a4a', '#fff'][k]); if (r > .6) tree(c, mx, gy, 1.2, '#7ad64c'); }
        if (T.mid === 'palms' || T.mid === 'islands') { if (r > .3) palm(c, mx, gy, 1.2); if (T.mid === 'islands' && r < .5) { c.font = '34px system-ui'; c.textAlign = 'center'; c.fillText(['🍉', '🍦', '🧁', '🍓'][m4(i)], x + 200, gy - 20); } }
        if (T.mid === 'pines') { pine(c, mx, gy, 1.4, 1); if (r > .5) pine(c, mx + 90, gy, 1, 1); }
        if (T.mid === 'candy') { lolly(c, mx, gy, 1.2, ['#ff5b8a', '#5bc8ff', '#b88cff', '#ffd23a'][m4(i)]); if (r > .4) cane(c, mx + 110, gy, 1.1); }
        if (T.mid === 'play') { if (r > .5) { c.beginPath(); c.moveTo(x + 40, gy); c.lineTo(x + 60, gy - 130); c.lineTo(x + 80, gy); c.lineWidth = 8; c.strokeStyle = OL; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ff5b5b'; c.stroke(); c.beginPath(); c.moveTo(x + 60, gy - 125); c.quadraticCurveTo(x + 140, gy - 110, x + 170, gy); c.lineWidth = 16; c.strokeStyle = OL; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#ffd23a'; c.stroke(); } else tree(c, mx, gy, 1.3); }
      });
    }
    if (!noGround) { c.fillStyle = T.ground; c.fillRect(0, gy, W, H - gy); c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    if (!noGround) tiles(W, scroll, 1, 80, (x, i) => {
      if (theme === 'living') { c.fillStyle = T.ground2; c.fillRect(x, gy + 4, 4, H - gy); }
      else if (theme === 'city') { c.fillStyle = T.ground2; c.fillRect(x, gy + 28, 40, 6); }
      else if (theme === 'candy') { c.fillStyle = ['#fff', '#5bc8ff', '#ffd23a'][m3(i)]; c.fillRect(x + 20, gy + 20 + rnd(i, 2) * 20, 10, 4); }
      else if (theme === 'park') { c.fillStyle = T.ground2; c.fillRect(x, gy + 22, 60, 16); }
      else { c.fillStyle = T.ground2; ell(c, x + 30, gy + 20 + rnd(i, 1) * 24, 10, 4); c.fill(); if (rnd(i, 3) > .6 && !T.sea && theme !== 'snow' && theme !== 'clouds') flower(c, x + 60, gy + 14, 1, '#ffef7a'); }
    });
    if (T.flakes) { c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { const x = ((rnd(i, 8) * W - scroll * .3 + Math.sin(t + i) * 20) % W + W) % W, y = (rnd(i, 9) * H + t * 40 * (.5 + rnd(i, 3))) % H; ell(c, x, y, 3, 3); c.fill(); } }
  }
  window.DDArt = { eye, cheek, smile, openMouth, starPath, DEF_ANCH, drawDog, drawSquishy, drawChar, drawStar, drawBubble, drawFlag, drawPortal, drawObstacle, drawScene, THEMES, shade, rr, ell, P, OL, cloud, FONT, SQ_ANCH };
})();
