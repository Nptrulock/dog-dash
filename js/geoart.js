/* Geography Dash pictures. Map outlines are simplified Natural Earth 50m shapes. */
(function () {
  const A = window.DDArt, G = window.DD_GEO, M = window.DD_MAPS || {};
  const OL = A.OL, P = A.P, ell = A.ell, rr = A.rr;
  function poly(c, pts, fill, lw) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); P(c, fill, lw == null ? 3 : lw);
  }
  function rings(c, list, fill, lw) {
    if (!list || !list.length) return;
    c.beginPath();
    list.forEach(r => { r.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); });
    P(c, fill, lw == null ? 2.2 : lw);
  }
  function ringBox(r) {
    let minx = 99, maxx = -99, miny = 99, maxy = -99;
    r.forEach(p => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    return (maxx - minx) * (maxy - miny);
  }
  function fitRings(list, keep) {
    const use = (list || []).slice().sort((a, b) => ringBox(b) - ringBox(a)).slice(0, keep || 8);
    let minx = 99, maxx = -99, miny = 99, maxy = -99;
    use.forEach(r => r.forEach(p => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }));
    const s = 52 / Math.max(maxx - minx, maxy - miny, 1), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    return use.map(r => r.map(p => [(p[0] - cx) * s, (p[1] - cy) * s]));
  }
  function drawMapShape(c, id, fill) {
    const src = M[id] || (id === 'australia' ? M.australia : null);
    if (!src) return false;
    const cont = id === 'namerica' || id === 'samerica' || id === 'europe' || id === 'africa' || id === 'asia' || id === 'australia' || id === 'antarctica';
    const fitted = fitRings(src, cont ? 40 : id === 'usa' || id === 'france' || id === 'spain' ? 1 : id === 'canada' ? 3 : 5);
    if (cont) {
      c.beginPath();
      fitted.forEach(r => { r.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); });
      c.fillStyle = fill || '#6fbf4a'; c.fill();
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.lineWidth = 3.2; c.strokeStyle = fill || '#6fbf4a'; c.stroke();
      c.lineWidth = 1.5; c.strokeStyle = '#2f6b32'; c.stroke();
      return true;
    }
    rings(c, fitted, fill || '#7bc96f', 2.6);
    return true;
  }
  function paintOcean(c, hi) {
    c.save();
    rr(c, -36, -30, 72, 60, 8); c.clip();
    c.fillStyle = '#ffcf3a';
    if (hi === 'pacific') { c.fillRect(-36, -30, 20, 60); c.fillRect(20, -30, 16, 60); }
    else if (hi === 'atlantic') { c.beginPath(); c.moveTo(-11, -18); c.lineTo(3, -16); c.lineTo(5, 14); c.lineTo(-9, 16); c.closePath(); c.fill(); }
    else if (hi === 'indian') { c.beginPath(); c.moveTo(5, -2); c.lineTo(26, -3); c.lineTo(28, 15); c.lineTo(3, 16); c.closePath(); c.fill(); }
    else if (hi === 'southern') c.fillRect(-36, 6, 72, 24);
    else if (hi === 'arctic') c.fillRect(-36, -30, 72, 18);
    c.restore();
  }
  function ringBounds(list) {
    let minx = 99, maxx = -99, miny = 99, maxy = -99;
    (list || []).forEach(r => r.forEach(p => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); }));
    return { minx, maxx, miny, maxy, w: maxx - minx, h: maxy - miny, cx: (minx + maxx) / 2, cy: (miny + maxy) / 2 };
  }
  function worldAntarctica() {
    const src = M.antarctica;
    if (!src || !src.length) return (M.world && M.world.antarctica) || [];
    const b = ringBounds(src);
    const s = Math.min(46 / Math.max(b.w, 1), 14 / Math.max(b.h, 1));
    return src.map(r => r.map(p => [(p[0] - b.cx) * s, 19.5 + (p[1] - b.cy) * s]));
  }
  function worldRings(world, k) { return k === 'antarctica' ? worldAntarctica() : (world[k] || []); }
  function drawWorld(c, hi) {
    const world = M.world || {};
    const ocean = hi === 'pacific' || hi === 'atlantic' || hi === 'indian' || hi === 'southern' || hi === 'arctic';
    c.save();
    rr(c, -36, -30, 72, 60, 8); c.clip();
    c.fillStyle = '#6eb6e8'; c.fillRect(-36, -30, 72, 60);
    if (ocean) paintOcean(c, hi);
    const focus = !ocean && (world[hi] || hi === 'antarctica');
    if (focus) {
      const b = ringBounds(worldRings(world, hi));
      const pad = Math.max(7, Math.max(b.w, b.h) * 0.62);
      const scale = Math.min(64 / Math.max(b.w + pad * 2, 1), 52 / Math.max(b.h + pad * 2, 1));
      c.translate(0, 1);
      c.scale(scale, scale);
      c.translate(-b.cx, -b.cy);
    }
    const keys = Object.keys(world);
    keys.sort((a, b) => (a === hi) - (b === hi));
    keys.forEach(k => {
      const ringsK = worldRings(world, k);
      if (!ringsK.length) return;
      const hot = !ocean && hi === k;
      c.beginPath();
      ringsK.forEach(r => { r.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); });
      c.fillStyle = hot ? '#ffcf3a' : '#7dbe62'; c.fill();
      c.lineJoin = 'round';
      c.lineWidth = hot ? 1.8 : 0.9; c.strokeStyle = hot ? '#c48412' : '#2f6b32'; c.stroke();
    });
    c.restore();
    rr(c, -36, -30, 72, 60, 8); P(c, null, 1.6);
  }
  function boldLand(c) {
    c.fillStyle = '#6fbf4a';
    c.beginPath(); c.moveTo(-22, -10); c.quadraticCurveTo(-16, -18, -8, -12); c.quadraticCurveTo(-4, -6, -10, -2); c.quadraticCurveTo(-18, 0, -22, -10); c.fill();
    c.beginPath(); c.moveTo(-12, 2); c.quadraticCurveTo(-8, 0, -6, 6); c.quadraticCurveTo(-8, 14, -12, 12); c.quadraticCurveTo(-16, 6, -12, 2); c.fill();
    c.beginPath(); c.moveTo(-2, -2); c.quadraticCurveTo(4, -6, 6, 0); c.quadraticCurveTo(4, 10, -1, 8); c.quadraticCurveTo(-6, 2, -2, -2); c.fill();
    c.beginPath(); c.moveTo(-1, -12); c.quadraticCurveTo(4, -16, 7, -11); c.quadraticCurveTo(3, -8, -1, -12); c.fill();
    c.beginPath(); c.moveTo(8, -12); c.quadraticCurveTo(20, -16, 24, -8); c.quadraticCurveTo(22, 0, 12, -2); c.quadraticCurveTo(6, -6, 8, -12); c.fill();
    c.beginPath(); c.moveTo(16, 4); c.quadraticCurveTo(22, 2, 24, 7); c.quadraticCurveTo(18, 10, 16, 4); c.fill();
  }
  function drawLakes(c, hi) {
    c.fillStyle = '#d7efc4'; rr(c, -34, -30, 68, 60, 10); c.fill();
    const lakes = M.greatlakes || {};
    const fitted = fitRings(Object.keys(lakes).map(k => lakes[k]), 5);
    const keys = Object.keys(lakes).slice().sort((a, b) => ringBox(lakes[b]) - ringBox(lakes[a]));
    keys.forEach((k, i) => rings(c, [fitted[i]], hi && hi !== k ? '#b9d7ea' : hi === k ? '#ffcf3a' : '#2f8fd6', 1.8));
  }
  function star(c, x, y, r, fill) {
    c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .4 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath();
    c.fillStyle = fill; c.fill();
  }
  function maple(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
    c.moveTo(0, 18); c.lineTo(-3, 8); c.lineTo(-14, 10); c.lineTo(-8, 2); c.lineTo(-16, -2); c.lineTo(-7, -6); c.lineTo(-10, -16); c.lineTo(0, -10); c.lineTo(10, -16); c.lineTo(7, -6); c.lineTo(16, -2); c.lineTo(8, 2); c.lineTo(14, 10); c.lineTo(3, 8); c.closePath();
    P(c, '#d52b1e', 2); c.restore();
  }
  function flagRect(c, draw) {
    rr(c, -30, -20, 60, 40, 4); c.save(); rr(c, -30, -20, 60, 40, 4); c.clip(); draw(); c.restore();
    rr(c, -30, -20, 60, 40, 4); P(c, null, 3);
  }
  const FLAGS = {
    flag_usa(c) { flagRect(c, () => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#b22234'; c.fillRect(-30, -20 + i * 40 / 13, 60, 40 / 13 + .4); } c.fillStyle = '#3c3b6e'; c.fillRect(-30, -20, 26, 22); c.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) c.fillRect(-27 + k * 4.6, -17 + r * 4.6, 1.7, 1.7); }); },
    flag_canada(c) { flagRect(c, () => { c.fillStyle = '#ff0000'; c.fillRect(-30, -20, 15, 40); c.fillRect(15, -20, 15, 40); c.fillStyle = '#fff'; c.fillRect(-15, -20, 30, 40); maple(c, 0, 0, .75); }); },
    flag_mexico(c) { flagRect(c, () => { c.fillStyle = '#006847'; c.fillRect(-30, -20, 20, 40); c.fillStyle = '#fff'; c.fillRect(-10, -20, 20, 40); c.fillStyle = '#ce1126'; c.fillRect(10, -20, 20, 40); ell(c, 0, 1, 5.5, 5.5); c.fillStyle = '#8b5a2b'; c.fill(); }); },
    flag_uk(c) { flagRect(c, () => { c.fillStyle = '#012169'; c.fillRect(-30, -20, 60, 40); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(-30, -20); c.lineTo(30, 20); c.moveTo(30, -20); c.lineTo(-30, 20); c.stroke(); c.strokeStyle = '#c8102e'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -20); c.lineTo(30, 20); c.moveTo(30, -20); c.lineTo(-30, 20); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-5, -20, 10, 40); c.fillRect(-30, -5, 60, 10); c.fillStyle = '#c8102e'; c.fillRect(-3, -20, 6, 40); c.fillRect(-30, -3, 60, 6); }); },
    flag_france(c) { flagRect(c, () => { c.fillStyle = '#0055a4'; c.fillRect(-30, -20, 20, 40); c.fillStyle = '#fff'; c.fillRect(-10, -20, 20, 40); c.fillStyle = '#ef4135'; c.fillRect(10, -20, 20, 40); }); },
    flag_japan(c) { flagRect(c, () => { c.fillStyle = '#fff'; c.fillRect(-30, -20, 60, 40); ell(c, 0, 0, 11, 11); c.fillStyle = '#bc002d'; c.fill(); }); },
    flag_brazil(c) { flagRect(c, () => { c.fillStyle = '#009c3b'; c.fillRect(-30, -20, 60, 40); poly(c, [[0, -15], [24, 0], [0, 15], [-24, 0]], '#ffdf00', 0); ell(c, 0, 0, 8, 8); c.fillStyle = '#002776'; c.fill(); }); },
    flag_australia(c) { flagRect(c, () => { c.fillStyle = '#012169'; c.fillRect(-30, -20, 60, 40); c.save(); c.translate(-15, -9); c.scale(.42, .42); FLAGS.flag_uk(c); c.restore(); star(c, -15, 11, 4, '#fff'); star(c, 12, -8, 3, '#fff'); star(c, 19, 2, 2.4, '#fff'); star(c, 11, 9, 2.4, '#fff'); star(c, 17, 13, 2, '#fff'); }); },
    flag_italy(c) { flagRect(c, () => { c.fillStyle = '#009246'; c.fillRect(-30, -20, 20, 40); c.fillStyle = '#fff'; c.fillRect(-10, -20, 20, 40); c.fillStyle = '#ce2b37'; c.fillRect(10, -20, 20, 40); }); },
    flag_germany(c) { flagRect(c, () => { c.fillStyle = '#000'; c.fillRect(-30, -20, 60, 13.4); c.fillStyle = '#d00'; c.fillRect(-30, -6.6, 60, 13.3); c.fillStyle = '#ffce00'; c.fillRect(-30, 6.7, 60, 13.3); }); },
    flag_spain(c) { flagRect(c, () => { c.fillStyle = '#c60b1e'; c.fillRect(-30, -20, 60, 10); c.fillStyle = '#ffc400'; c.fillRect(-30, -10, 60, 20); c.fillStyle = '#c60b1e'; c.fillRect(-30, 10, 60, 10); }); },
    flag_india(c) { flagRect(c, () => { c.fillStyle = '#ff9933'; c.fillRect(-30, -20, 60, 13.4); c.fillStyle = '#fff'; c.fillRect(-30, -6.6, 60, 13.3); c.fillStyle = '#138808'; c.fillRect(-30, 6.7, 60, 13.3); ell(c, 0, 0, 5, 5); c.lineWidth = 1.4; c.strokeStyle = '#000080'; c.stroke(); }); },
    flag_china(c) { flagRect(c, () => { c.fillStyle = '#de2910'; c.fillRect(-30, -20, 60, 40); star(c, -16, -8, 6, '#ffde00'); star(c, -6, -14, 2.2, '#ffde00'); star(c, -3, -9, 2.2, '#ffde00'); star(c, -3, -3, 2.2, '#ffde00'); star(c, -6, 1, 2.2, '#ffde00'); }); },
    flag_egypt(c) { flagRect(c, () => { c.fillStyle = '#ce1126'; c.fillRect(-30, -20, 60, 13.4); c.fillStyle = '#fff'; c.fillRect(-30, -6.6, 60, 13.3); c.fillStyle = '#000'; c.fillRect(-30, 6.7, 60, 13.3); c.fillStyle = '#c09300'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 4); c.lineTo(-4, 4); c.closePath(); c.fill(); }); },
    flag_ireland(c) { flagRect(c, () => { c.fillStyle = '#169b62'; c.fillRect(-30, -20, 20, 40); c.fillStyle = '#fff'; c.fillRect(-10, -20, 20, 40); c.fillStyle = '#ff883e'; c.fillRect(10, -20, 20, 40); }); },
    flag_greece(c) { flagRect(c, () => { for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#0d5eaf'; c.fillRect(-30, -20 + i * 40 / 9, 60, 40 / 9 + .3); } c.fillStyle = '#0d5eaf'; c.fillRect(-30, -20, 22, 22); c.fillStyle = '#fff'; c.fillRect(-21, -20, 4, 22); c.fillRect(-30, -11, 22, 4); }); }
  };
  function compass(c, dir) {
    ell(c, 0, 0, 30, 30); P(c, '#fff6d8', 3);
    c.font = '800 12px ' + A.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OL;
    c.fillText('N', 0, -19); c.fillText('S', 0, 19); c.fillText('E', 19, 0); c.fillText('W', -19, 0);
    const turns = { north: -Math.PI / 2, east: 0, south: Math.PI / 2, west: Math.PI, n: -Math.PI / 2, e: 0, s: Math.PI / 2, w: Math.PI };
    const ang = Object.prototype.hasOwnProperty.call(turns, dir) ? turns[dir] : -Math.PI / 2;
    c.save(); c.rotate(ang); c.beginPath(); c.moveTo(17, 0); c.lineTo(-11, 6); c.lineTo(-7, 0); c.lineTo(-11, -6); c.closePath(); P(c, '#e23b4a', 2.4); c.restore();
    ell(c, 0, 0, 3.5, 3.5); P(c, '#ffd23a', 2);
  }
  function pine(c, x, y, s) { c.fillStyle = '#8b5a33'; c.fillRect(x - 2 * s, y, 4 * s, 8 * s); poly(c, [[x, y - 16 * s], [x + 9 * s, y + 2 * s], [x - 9 * s, y + 2 * s]], '#2f9a4a', 2); }
  const PICS = {
    listen(c) { PICS.speaker(c); },
    speaker(c) {
      c.fillStyle = '#7b3fe4';
      c.beginPath(); c.moveTo(-16, -8); c.lineTo(-6, -8); c.lineTo(6, -18); c.lineTo(6, 18); c.lineTo(-6, 8); c.lineTo(-16, 8); c.closePath(); P(c, '#7b3fe4', 2.6);
      c.strokeStyle = OL; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(8, 0, 10, -0.9, 0.9); c.stroke();
      c.beginPath(); c.arc(8, 0, 16, -0.9, 0.9); c.stroke();
    },
    land(c) {
      c.fillStyle = '#8fd0f5'; rr(c, -32, -26, 64, 54, 10); c.fill();
      c.beginPath(); c.moveTo(-28, 16); c.quadraticCurveTo(-18, -2, -8, 6); c.quadraticCurveTo(2, -8, 12, 2); c.quadraticCurveTo(22, -4, 30, 16); c.lineTo(30, 26); c.lineTo(-28, 26); c.closePath(); P(c, '#6fbf4a', 2.6);
      pine(c, -10, 8, 1); pine(c, 8, 10, .8);
    },
    water(c) {
      c.fillStyle = '#2f8fd6'; rr(c, -32, -26, 64, 54, 10); c.fill();
      c.strokeStyle = '#d7f3ff'; c.lineWidth = 3;
      for (let y = -12; y <= 16; y += 10) { c.beginPath(); for (let x = -26; x <= 26; x += 10) c.quadraticCurveTo(x + 5, y - 5, x + 10, y); c.stroke(); }
    },
    island(c) { PICS.water(c); ell(c, 0, 8, 16, 9); P(c, '#e6c56a', 2.4); pine(c, 0, 4, .9); },
    peninsula(c) { PICS.water(c); c.beginPath(); c.moveTo(-26, 18); c.lineTo(-18, -8); c.quadraticCurveTo(-4, 4, 6, -2); c.quadraticCurveTo(16, -14, 26, 8); c.lineTo(26, 20); c.lineTo(-26, 20); c.closePath(); P(c, '#6fbf4a', 2.5); },
    mountain(c) { c.beginPath(); c.moveTo(-30, 24); c.lineTo(-8, -26); c.lineTo(6, 2); c.lineTo(16, -14); c.lineTo(32, 24); c.closePath(); P(c, '#8aa0b8', 3); c.beginPath(); c.moveTo(-16, -8); c.lineTo(-8, -26); c.lineTo(0, -8); c.closePath(); c.fillStyle = '#fff'; c.fill(); },
    hill(c) { c.beginPath(); c.moveTo(-30, 22); c.quadraticCurveTo(-10, -20, 8, 6); c.quadraticCurveTo(20, -8, 32, 22); c.closePath(); P(c, '#6fbf4a', 3); },
    valley(c) { c.beginPath(); c.moveTo(-32, 22); c.lineTo(-16, -16); c.lineTo(-2, 8); c.lineTo(14, -18); c.lineTo(32, 22); c.closePath(); P(c, '#7aa86a', 3); c.beginPath(); c.moveTo(-6, 22); c.quadraticCurveTo(2, 4, 10, 22); c.fillStyle = '#3aa0e0'; c.fill(); },
    plain(c) { c.fillStyle = '#b7e08a'; rr(c, -32, -8, 64, 34, 8); c.fill(); c.fillStyle = '#ffe27a'; for (let i = 0; i < 7; i++) { ell(c, -24 + i * 8, 4 + (i % 2) * 6, 2.2, 2.2); c.fill(); } },
    river(c) { c.fillStyle = '#cfe9a8'; rr(c, -32, -26, 64, 54, 8); c.fill(); c.beginPath(); c.moveTo(-8, -26); c.bezierCurveTo(16, -8, -18, 4, 4, 26); c.lineTo(16, 26); c.bezierCurveTo(-4, 6, 22, -6, 6, -26); c.closePath(); P(c, '#3aa0e0', 2.4); },
    lake(c) { c.fillStyle = '#cfe9a8'; rr(c, -32, -26, 64, 54, 8); c.fill(); ell(c, 0, 2, 22, 14); P(c, '#3aa0e0', 2.6); },
    ocean(c) {
      c.save(); rr(c, -32, -26, 64, 54, 10); c.clip();
      c.fillStyle = '#9ad7f5'; c.fillRect(-32, -26, 64, 22);
      c.fillStyle = '#ffe27a'; ell(c, 16, -12, 8, 8); c.fill();
      c.fillStyle = '#1d78c4'; c.fillRect(-32, -6, 64, 32);
      c.strokeStyle = '#d7f3ff'; c.lineWidth = 2.6;
      for (let y = 2; y <= 18; y += 8) { c.beginPath(); for (let x = -28; x <= 28; x += 12) c.quadraticCurveTo(x + 6, y - 5, x + 12, y); c.stroke(); }
      c.restore();
      rr(c, -32, -26, 64, 54, 10); P(c, null, 2.4);
    },
    waterfall(c) {
      c.fillStyle = '#7d8f62'; c.beginPath(); c.moveTo(-32, 26); c.lineTo(-32, -6); c.lineTo(-10, -22); c.lineTo(8, -16); c.lineTo(8, 26); c.closePath(); P(c, '#8a9a70', 2.4);
      c.fillStyle = '#5aa0d8'; c.fillRect(-28, -26, 22, 8);
      c.fillStyle = '#3d96d4'; c.beginPath(); c.moveTo(-8, -18); c.lineTo(10, -16); c.quadraticCurveTo(16, 4, 12, 22); c.lineTo(-6, 22); c.quadraticCurveTo(-2, 2, -8, -18); c.fill();
      c.strokeStyle = '#e8f7ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -14); c.quadraticCurveTo(4, 2, 0, 18); c.moveTo(6, -12); c.quadraticCurveTo(10, 4, 7, 18); c.stroke();
      c.fillStyle = '#d7f3ff'; ell(c, 4, 24, 20, 6); c.fill();
      pine(c, 22, 10, .7);
    },
    pond(c) { c.fillStyle = '#cfe9a8'; rr(c, -32, -26, 64, 54, 8); c.fill(); ell(c, 0, 4, 14, 9); P(c, '#4aade6', 2.5); },
    bay(c) { PICS.water(c); c.beginPath(); c.moveTo(-32, -4); c.quadraticCurveTo(-10, 18, 0, 2); c.quadraticCurveTo(12, 18, 32, -6); c.lineTo(32, -26); c.lineTo(-32, -26); c.closePath(); P(c, '#6fbf4a', 2.5); },
    map(c) {
      rr(c, -32, -26, 64, 52, 6); P(c, '#f6e7b8', 3);
      c.fillStyle = '#8fd0f2'; rr(c, -26, -20, 52, 40, 4); c.fill();
      c.save(); rr(c, -26, -20, 52, 40, 4); c.clip(); boldLand(c); c.restore();
      c.strokeStyle = '#c4a46a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-32, 0); c.lineTo(32, 0); c.stroke();
    },
    globe(c) {
      ell(c, 0, 2, 30, 30); P(c, '#3aa0e0', 3);
      c.save(); ell(c, 0, 2, 30, 30); c.clip(); c.translate(0, 2); c.scale(.92, .92); boldLand(c); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 2, 12, 30, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(0, 2, 30, 10, 0, 0, Math.PI * 2); c.stroke();
      ell(c, 0, 2, 30, 30); P(c, null, 3);
    },
    compass(c) { compass(c, 'north'); },
    mtn_symbol(c) { c.beginPath(); c.moveTo(-28, 22); c.lineTo(-6, -24); c.lineTo(8, 2); c.lineTo(16, -12); c.lineTo(30, 22); c.closePath(); P(c, '#7d8ea3', 3); c.beginPath(); c.moveTo(-14, -6); c.lineTo(-6, -24); c.lineTo(2, -6); c.closePath(); c.fillStyle = '#fff'; c.fill(); },
    water_symbol(c) { c.fillStyle = '#2f8fd6'; rr(c, -30, -22, 60, 46, 12); c.fill(); c.strokeStyle = '#e7f6ff'; c.lineWidth = 4; for (let y = -8; y <= 12; y += 12) { c.beginPath(); c.moveTo(-20, y); c.quadraticCurveTo(-10, y - 8, 0, y); c.quadraticCurveTo(10, y + 8, 20, y); c.stroke(); } },
    tree_symbol(c) { c.fillStyle = '#8b5a33'; c.fillRect(-5, 6, 10, 20); poly(c, [[0, -28], [22, 8], [-22, 8]], '#2f9a4a', 3); poly(c, [[0, -16], [18, 16], [-18, 16]], '#3cb85a', 3); },
    road_symbol(c) { c.fillStyle = '#6d6a66'; rr(c, -16, -30, 32, 60, 6); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 24); c.stroke(); c.setLineDash([]); },
    city_symbol(c) { c.fillStyle = '#d9d3c4'; rr(c, -26, -4, 16, 28, 2); c.fill(); rr(c, -6, -18, 18, 42, 2); c.fill(); rr(c, 14, 2, 14, 22, 2); c.fill(); c.fillStyle = '#ffe27a'; c.fillRect(-22, 2, 5, 5); c.fillRect(-2, -10, 5, 5); c.fillRect(8, -10, 5, 5); c.fillRect(18, 8, 5, 5); star(c, 0, -26, 7, '#e23b4a'); },
    north(c) { compass(c, 'north'); }, south(c) { compass(c, 'south'); }, east(c) { compass(c, 'east'); }, west(c) { compass(c, 'west'); },
    lakes(c) { c.save(); c.scale(1.02, 1.02); drawLakes(c); c.restore(); },
    mackinac(c) {
      c.fillStyle = '#3aa0e0'; rr(c, -34, 8, 68, 20, 4); c.fill();
      c.fillStyle = '#d9d3c4'; c.fillRect(-34, 6, 12, 10); c.fillRect(22, 6, 12, 10);
      c.strokeStyle = '#5c6b7a'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(-28, 8); c.lineTo(-28, -16); c.moveTo(28, 8); c.lineTo(28, -16); c.stroke();
      c.beginPath(); c.moveTo(-28, -16); c.quadraticCurveTo(0, 2, 28, -16); c.stroke();
      c.beginPath(); c.moveTo(-28, -16); c.lineTo(-8, 8); c.moveTo(28, -16); c.lineTo(8, 8); c.stroke();
      c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(-32, 8); c.lineTo(32, 8); c.stroke();
    },
    sleepingbear(c) {
      c.fillStyle = '#3aa0e0'; rr(c, -34, 10, 68, 18, 4); c.fill();
      c.beginPath(); c.moveTo(-30, 14); c.quadraticCurveTo(-16, -18, 2, -2); c.quadraticCurveTo(10, -16, 18, -4); c.quadraticCurveTo(26, -10, 32, 14); c.closePath(); P(c, '#e6c56a', 2.6);
      c.fillStyle = '#d7b56a'; c.beginPath(); c.moveTo(-8, 2); c.quadraticCurveTo(2, -8, 10, 2); c.fill();
    },
    tahqua(c) {
      c.fillStyle = '#2f6b38'; c.fillRect(-34, -28, 14, 56); c.fillRect(20, -28, 14, 56);
      pine(c, -27, -4, .85); pine(c, 27, -2, .85);
      c.fillStyle = '#6b4423'; c.fillRect(-20, -24, 40, 10);
      c.fillStyle = '#d4893a'; c.beginPath(); c.moveTo(-16, -14); c.lineTo(16, -14); c.quadraticCurveTo(18, 8, 14, 20); c.lineTo(-14, 20); c.quadraticCurveTo(-18, 8, -16, -14); c.fill();
      c.strokeStyle = '#ffe7b0'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(-8, -12); c.quadraticCurveTo(-6, 4, -8, 18); c.moveTo(0, -12); c.quadraticCurveTo(2, 4, 0, 18); c.moveTo(8, -12); c.quadraticCurveTo(10, 4, 8, 18); c.stroke();
      c.fillStyle = '#f0c98a'; ell(c, 0, 22, 24, 7); c.fill();
    },
    liberty(c) {
      c.fillStyle = '#d9c39a'; rr(c, -16, 16, 32, 14, 2); P(c, '#d9c39a', 2.2);
      c.fillStyle = '#c4ae86'; c.fillRect(-12, 12, 24, 6);
      c.beginPath(); c.moveTo(-11, 14); c.lineTo(-8, -2); c.lineTo(6, -2); c.lineTo(12, 14); c.closePath(); P(c, '#5fbf8a', 2.4);
      ell(c, -1, -10, 7, 8); P(c, '#78d0a0', 2.2);
      c.fillStyle = '#5fbf8a';
      [[-9, -16, -13, -28], [-4, -18, -6, -30], [0, -19, 1, -32], [5, -18, 8, -30], [9, -16, 14, -27]].forEach(([x1, y1, x2, y2]) => {
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x2 + 2, y2 + 3); c.closePath(); c.fill();
      });
      c.strokeStyle = '#5fbf8a'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(5, -4); c.lineTo(16, -18); c.stroke();
      c.fillStyle = '#ffbf2e'; c.beginPath(); c.moveTo(16, -30); c.quadraticCurveTo(24, -22, 16, -16); c.quadraticCurveTo(10, -22, 16, -30); c.fill();
      c.fillStyle = '#f4e6c0'; rr(c, -20, -4, 10, 16, 1); P(c, '#f4e6c0', 1.8);
      c.strokeStyle = '#8a7048'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-17, 2); c.lineTo(-13, 2); c.moveTo(-17, 6); c.lineTo(-13, 6); c.stroke();
    },
    eiffel(c) {
      c.beginPath(); c.moveTo(-22, 28); c.lineTo(-10, 6); c.lineTo(-6, -8); c.lineTo(-2, -22); c.lineTo(0, -32); c.lineTo(2, -22); c.lineTo(6, -8); c.lineTo(10, 6); c.lineTo(22, 28); c.closePath(); P(c, '#c4b49a', 2.4);
      c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, 16); c.lineTo(16, 16); c.moveTo(-10, 2); c.lineTo(10, 2); c.moveTo(-5, -12); c.lineTo(5, -12); c.stroke();
      c.beginPath(); c.moveTo(-18, 28); c.quadraticCurveTo(0, 16, 18, 28); c.stroke();
    },
    greatwall(c) {
      c.fillStyle = '#7dba62'; c.beginPath(); c.moveTo(-34, 28); c.lineTo(-22, 2); c.lineTo(-6, 14); c.lineTo(10, -6); c.lineTo(34, 10); c.lineTo(34, 28); c.closePath(); P(c, '#7dba62', 2.2);
      c.strokeStyle = '#e6d3b0'; c.lineWidth = 11; c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-32, 10); c.lineTo(-16, -6); c.lineTo(0, 6); c.lineTo(16, -12); c.lineTo(32, 2); c.stroke();
      c.strokeStyle = '#3b2346'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-32, 5); c.lineTo(-16, -11); c.lineTo(0, 1); c.lineTo(16, -17); c.lineTo(32, -3); c.stroke();
      c.fillStyle = '#f0e2c4';
      [[-16, -20], [16, -26]].forEach(([x, y]) => {
        c.fillRect(x - 7, y, 14, 16); P(c, '#f0e2c4', 1.8);
        c.fillRect(x - 8, y - 5, 5, 6); c.fillRect(x + 3, y - 5, 5, 6);
        c.fillStyle = '#3b2346'; c.fillRect(x - 2, y + 6, 4, 6); c.fillStyle = '#f0e2c4';
      });
    },
    pyramids(c) { poly(c, [[-26, 22], [-8, -20], [12, 22]], '#e0c070', 3); poly(c, [[4, 22], [18, -8], [32, 22]], '#d4b060', 3); },
    bigben(c) {
      c.fillStyle = '#f3e6b8'; rr(c, -11, -2, 22, 32, 2); P(c, '#f3e6b8', 2.4);
      rr(c, -15, -22, 30, 22, 2); P(c, '#fff6d8', 2.4);
      ell(c, 0, -11, 9, 9); P(c, '#fff', 2.2);
      c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, -11); c.lineTo(0, -18); c.moveTo(0, -11); c.lineTo(6, -8); c.stroke();
      c.beginPath(); c.moveTo(-12, -22); c.lineTo(0, -36); c.lineTo(12, -22); P(c, '#6e6240', 2.2);
      c.fillStyle = '#e2cc90'; c.fillRect(-3, 10, 6, 18);
      c.fillStyle = '#fff6d8'; c.fillRect(-7, 4, 4, 6); c.fillRect(3, 4, 4, 6);
    },
    opera(c) {
      c.fillStyle = '#3aa0e0'; rr(c, -34, 16, 68, 14, 4); c.fill();
      c.fillStyle = '#efe6d2'; rr(c, -30, 10, 60, 10, 2); P(c, '#efe6d2', 2);
      c.beginPath(); c.moveTo(-28, 12); c.quadraticCurveTo(-22, -8, -8, 12); P(c, '#fff', 2.3);
      c.beginPath(); c.moveTo(-22, 12); c.quadraticCurveTo(-10, -28, 4, 12); P(c, '#fffaf2', 2.3);
      c.beginPath(); c.moveTo(-6, 12); c.quadraticCurveTo(8, -34, 20, 12); P(c, '#fff', 2.3);
      c.beginPath(); c.moveTo(8, 12); c.quadraticCurveTo(20, -16, 32, 12); P(c, '#f7f1e4', 2.3);
    },
    redeemer(c) {
      c.fillStyle = '#5aaa45'; c.beginPath(); c.moveTo(-30, 28); c.lineTo(-10, 6); c.lineTo(8, 10); c.lineTo(32, 28); c.closePath(); P(c, '#5aaa45', 2.2);
      c.fillStyle = '#efe6d4'; rr(c, -7, 2, 14, 16, 2); P(c, '#efe6d4', 2);
      c.fillStyle = '#fffaf2';
      c.beginPath(); c.moveTo(-8, 4); c.lineTo(-6, -12); c.lineTo(6, -12); c.lineTo(8, 4); c.closePath(); P(c, '#fffaf2', 2.2);
      c.fillRect(-28, -10, 56, 8); P(c, '#fffaf2', 2);
      ell(c, 0, -18, 6, 7); P(c, '#fffaf2', 2.2);
    },
    taj(c) {
      c.fillStyle = '#7ec8ea'; rr(c, -32, 20, 64, 12, 3); c.fill();
      c.fillStyle = '#f4efe4'; rr(c, -28, 12, 56, 12, 2); P(c, '#f4efe4', 2.2);
      c.fillStyle = '#fffaf2'; rr(c, -16, -2, 32, 16, 2); P(c, '#fffaf2', 2.3);
      c.beginPath(); c.moveTo(-13, -2); c.quadraticCurveTo(-13, -22, 0, -26); c.quadraticCurveTo(13, -22, 13, -2); c.closePath(); P(c, '#fffaf2', 2.3);
      c.fillStyle = '#f0c14a'; c.fillRect(-1.5, -34, 3, 9);
      c.beginPath(); c.moveTo(0, -38); c.lineTo(3, -33); c.lineTo(-3, -33); c.closePath(); c.fillStyle = '#f0c14a'; c.fill();
      [[-26, -8], [20, -8]].forEach(([x, y]) => {
        c.fillStyle = '#fffaf2'; c.fillRect(x, y, 7, 22); P(c, '#fffaf2', 1.8);
        c.beginPath(); c.moveTo(x - 1, y); c.quadraticCurveTo(x + 3.5, y - 10, x + 8, y); P(c, '#fffaf2', 1.8);
        c.fillStyle = '#f0c14a'; c.fillRect(x + 2.4, y - 14, 2.2, 5);
      });
      c.fillStyle = '#c4a46a'; c.beginPath(); c.moveTo(-5, 14); c.lineTo(-5, 4); c.quadraticCurveTo(0, -2, 5, 4); c.lineTo(5, 14); c.closePath(); c.fill();
    },
    colosseum(c) {
      c.fillStyle = '#e4cba6'; c.beginPath(); c.moveTo(-32, 22); c.lineTo(-30, -8); c.quadraticCurveTo(0, -22, 30, -8); c.lineTo(32, 22); c.closePath(); P(c, '#e4cba6', 2.6);
      c.fillStyle = '#cbb48e'; c.fillRect(-32, 16, 64, 8);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
        const x = -24 + i * 11, y = -6 + row * 9;
        c.fillStyle = '#6d5840';
        c.beginPath(); c.moveTo(x, y + 7); c.lineTo(x, y + 2); c.quadraticCurveTo(x + 3.5, y - 3, x + 7, y + 2); c.lineTo(x + 7, y + 7); c.closePath(); c.fill();
      }
      c.fillStyle = '#f3e6cc'; c.beginPath(); c.moveTo(18, -16); c.lineTo(32, -6); c.lineTo(32, 10); c.lineTo(20, 4); c.closePath(); c.fill();
    },
    rushmore(c) {
      c.fillStyle = '#c5bfb4'; c.beginPath(); c.moveTo(-34, 28); c.lineTo(-32, -10); c.lineTo(-8, -18); c.lineTo(16, -14); c.lineTo(34, -6); c.lineTo(34, 28); c.closePath(); P(c, '#d2ccc2', 2.4);
      [[-20, 0], [-7, 1], [7, 2], [21, 3]].forEach(([x, kind]) => {
        ell(c, x, -1, 7.5, 10); P(c, '#f0e6d8', 1.7);
        c.fillStyle = OL; ell(c, x - 2.2, -3, 1.3, 1.5); c.fill(); ell(c, x + 2.4, -3, 1.3, 1.5); c.fill();
        c.strokeStyle = OL; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x - 2, 4); c.quadraticCurveTo(x, 6, x + 2.5, 4); c.stroke();
        if (kind === 2) { c.beginPath(); c.arc(x - 2.2, -3, 2.4, 0, Math.PI * 2); c.arc(x + 2.4, -3, 2.4, 0, Math.PI * 2); c.stroke(); }
        if (kind === 3) { c.fillStyle = '#8d847a'; c.fillRect(x - 5, 5, 10, 4); }
      });
    },
    goldengate(c) { c.fillStyle = '#3aa0e0'; rr(c, -34, 12, 68, 16, 3); c.fill(); c.strokeStyle = '#d4452a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 12); c.quadraticCurveTo(0, -20, 30, 12); c.stroke(); c.fillStyle = '#d4452a'; c.fillRect(-22, -10, 5, 24); c.fillRect(17, -10, 5, 24); }
  };
  const MAP_IDS = { namerica: 1, samerica: 1, europe: 1, africa: 1, asia: 1, australia: 1, antarctica: 1, michigan: 1, florida: 1, usa: 1, canada: 1, mexico: 1, uk: 1, france: 1, japan: 1, brazil: 1, italy: 1, germany: 1, spain: 1, india: 1, china: 1, egypt: 1, ireland: 1, greece: 1 };
  function drawPic(c, id) {
    if (!id) return;
    if (id === 'listen' || id === 'speaker') { PICS.speaker(c); return; }
    if (id.indexOf('compass_') === 0) { compass(c, id.slice(8)); return; }
    if (id.indexOf('world_') === 0) { c.save(); c.scale(0.92, 0.92); drawWorld(c, id.slice(6)); c.restore(); return; }
    if (id.indexOf('lakes_') === 0) { c.save(); c.scale(1.2, 1.2); drawLakes(c, id.slice(6)); c.restore(); return; }
    if (FLAGS[id]) { FLAGS[id](c); return; }
    if (id === 'superior' || id === 'michiganlake' || id === 'huron' || id === 'erie' || id === 'ontario') { rings(c, fitRings([M.greatlakes[id]], 1), '#2f8fd6', 2.6); return; }
    if (id === 'pacific' || id === 'atlantic' || id === 'indian' || id === 'southern' || id === 'arctic') { c.save(); c.scale(0.92, 0.92); drawWorld(c, id); c.restore(); return; }
    if (MAP_IDS[id]) { drawMapShape(c, id === 'australia' ? 'australia' : id, id === 'michigan' ? '#7bc96f' : '#8fbf6a'); return; }
    if (PICS[id]) PICS[id](c);
    else { ell(c, 0, 0, 18, 18); P(c, '#ffd23a', 3); }
  }
  function draw(c, id, x, y, s) { c.save(); c.translate(x, y); c.scale(s || 1, s || 1); drawPic(c, id); c.restore(); }
  function paintHud(root) {
    (root || document).querySelectorAll('canvas.tgGeo').forEach(cv => {
      const c = cv.getContext('2d');
      const w = cv.width / 2, h = cv.height / 2;
      c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, w, h);
      const clue = cv.classList.contains('clue');
      const id = cv.dataset.geo || '';
      const lakes = id.indexOf('lakes_') === 0;
      const map = id.indexOf('world_') === 0 || lakes || id === 'pacific' || id === 'atlantic' || id === 'indian' || id === 'southern' || id === 'arctic';
      draw(c, id, w / 2, h / 2, clue ? (lakes ? 2.35 : 3.15) : map ? 1.15 : 1.05);
    });
  }
  window.DDGeoArt = { draw, drawPic, paintHud, FLAGS };
})();
