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
      c.fillStyle = fill || '#7bc96f'; c.fill();
      c.lineWidth = 1.2; c.strokeStyle = fill || '#7bc96f'; c.stroke();
      return true;
    }
    rings(c, fitted, fill || '#7bc96f', 2.4);
    return true;
  }
  function drawWorld(c, hi) {
    const world = M.world || {};
    c.fillStyle = '#7ec8f0'; rr(c, -34, -28, 68, 56, 8); c.fill();
    Object.keys(world).forEach(k => rings(c, world[k], hi === k ? '#ffcf3a' : '#8fbf6a', 1.2));
    if (hi && M.oceanAt && M.oceanAt[hi]) {
      const [x, y] = M.oceanAt[hi];
      c.globalAlpha = .85; ell(c, x * 0.92, y * 0.92, hi === 'pacific' ? 10 : 8, 7); c.fillStyle = '#ffcf3a'; c.fill(); c.globalAlpha = 1;
    }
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
    const ang = { north: -Math.PI / 2, east: 0, south: Math.PI / 2, west: Math.PI, n: -Math.PI / 2, e: 0, s: Math.PI / 2, w: Math.PI }[dir] || -Math.PI / 2;
    c.save(); c.rotate(ang); c.beginPath(); c.moveTo(17, 0); c.lineTo(-11, 6); c.lineTo(-7, 0); c.lineTo(-11, -6); c.closePath(); P(c, '#e23b4a', 2.4); c.restore();
    ell(c, 0, 0, 3.5, 3.5); P(c, '#ffd23a', 2);
  }
  function pine(c, x, y, s) { c.fillStyle = '#8b5a33'; c.fillRect(x - 2 * s, y, 4 * s, 8 * s); poly(c, [[x, y - 16 * s], [x + 9 * s, y + 2 * s], [x - 9 * s, y + 2 * s]], '#2f9a4a', 2); }
  const PICS = {
    listen(c) { ell(c, 0, 0, 26, 26); P(c, '#fff4c8', 3); c.fillStyle = '#7b3fe4'; rr(c, -8, -10, 16, 18, 6); c.fill(); c.beginPath(); c.arc(0, 4, 12, 0.15, Math.PI - 0.15); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); c.fillStyle = OL; c.fillRect(-2, 14, 4, 6); },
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
    ocean(c) { PICS.water(c); },
    waterfall(c) {
      c.fillStyle = '#8d9a78'; c.beginPath(); c.moveTo(-30, 24); c.lineTo(-30, -8); c.lineTo(-8, -18); c.lineTo(-8, 24); c.closePath(); P(c, '#8d9a78', 2.4);
      c.fillStyle = '#6fbf4a'; c.fillRect(-30, -22, 24, 8);
      c.fillStyle = '#4aa8e0'; c.beginPath(); c.moveTo(-8, -16); c.lineTo(4, -16); c.quadraticCurveTo(8, 6, 2, 22); c.lineTo(-10, 22); c.quadraticCurveTo(-4, 4, -8, -16); c.fill();
      c.fillStyle = '#d7f3ff'; ell(c, -2, 22, 16, 5); c.fill();
    },
    pond(c) { c.fillStyle = '#cfe9a8'; rr(c, -32, -26, 64, 54, 8); c.fill(); ell(c, 0, 4, 14, 9); P(c, '#4aade6', 2.5); },
    bay(c) { PICS.water(c); c.beginPath(); c.moveTo(-32, -4); c.quadraticCurveTo(-10, 18, 0, 2); c.quadraticCurveTo(12, 18, 32, -6); c.lineTo(32, -26); c.lineTo(-32, -26); c.closePath(); P(c, '#6fbf4a', 2.5); },
    map(c) { rr(c, -26, -22, 52, 44, 4); P(c, '#f4e2b0', 3); drawWorld(c); },
    globe(c) { ell(c, 0, 0, 28, 28); P(c, '#3aa0e0', 3); c.save(); ell(c, 0, 0, 28, 28); c.clip(); c.scale(.78, .78); drawWorld(c); c.restore(); ell(c, 0, 0, 28, 28); P(c, null, 3); },
    compass(c) { compass(c, 'north'); },
    mtn_symbol(c) { PICS.map(c); c.save(); c.scale(.45, .45); PICS.mountain(c); c.restore(); },
    water_symbol(c) { PICS.map(c); c.strokeStyle = '#1d6fa8'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(-6, -2, 2, 4); c.quadraticCurveTo(10, 10, 16, 4); c.stroke(); },
    tree_symbol(c) { PICS.map(c); pine(c, 0, 6, .8); },
    road_symbol(c) { PICS.map(c); c.strokeStyle = '#666'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, 10); c.quadraticCurveTo(0, -10, 16, 8); c.stroke(); },
    city_symbol(c) { PICS.map(c); star(c, 0, 0, 8, '#e23b4a'); },
    north(c) { compass(c, 'north'); }, south(c) { compass(c, 'south'); }, east(c) { compass(c, 'east'); }, west(c) { compass(c, 'west'); },
    lakes(c) { drawLakes(c); },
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
    tahqua(c) { PICS.waterfall(c); },
    liberty(c) {
      c.fillStyle = '#7dcea0'; rr(c, -8, -2, 16, 26, 3); P(c, '#6fbf90', 2.4);
      ell(c, 0, -12, 8, 8); P(c, '#7dcea0', 2.4);
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 4, -18); c.lineTo(i * 5, -26); c.lineWidth = 2.2; c.strokeStyle = OL; c.stroke(); }
      c.fillStyle = '#7dcea0'; c.fillRect(8, -22, 4, 16); ell(c, 10, -26, 4, 5); P(c, '#ffd23a', 2);
      rr(c, -14, 2, 7, 12, 1); P(c, '#e6d3a0', 2);
    },
    eiffel(c) {
      c.beginPath(); c.moveTo(-22, 28); c.lineTo(-10, 6); c.lineTo(-6, -8); c.lineTo(-2, -22); c.lineTo(0, -32); c.lineTo(2, -22); c.lineTo(6, -8); c.lineTo(10, 6); c.lineTo(22, 28); c.closePath(); P(c, '#c4b49a', 2.4);
      c.strokeStyle = OL; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, 16); c.lineTo(16, 16); c.moveTo(-10, 2); c.lineTo(10, 2); c.moveTo(-5, -12); c.lineTo(5, -12); c.stroke();
      c.beginPath(); c.moveTo(-18, 28); c.quadraticCurveTo(0, 16, 18, 28); c.stroke();
    },
    greatwall(c) { c.fillStyle = '#c4b49a'; for (let i = 0; i < 6; i++) { const y = -6 - (i % 2) * 5; c.fillRect(-30 + i * 11, y, 10, 28); c.fillRect(-30 + i * 11, y - 6, 10, 6); } },
    pyramids(c) { poly(c, [[-26, 22], [-8, -20], [12, 22]], '#e0c070', 3); poly(c, [[4, 22], [18, -8], [32, 22]], '#d4b060', 3); },
    bigben(c) { rr(c, -9, -8, 18, 34, 2); P(c, '#d9c48a', 3); rr(c, -12, -24, 24, 16, 2); P(c, '#efe3b0', 3); ell(c, 0, -16, 6, 6); P(c, '#fff', 2); c.beginPath(); c.moveTo(-8, -24); c.lineTo(0, -34); c.lineTo(8, -24); P(c, '#8a7a4a', 2.4); },
    opera(c) { c.fillStyle = '#d9d3c4'; c.fillRect(-28, 16, 56, 8); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-26 + i * 16, 16); c.quadraticCurveTo(-16 + i * 16, -26, -6 + i * 16, 16); P(c, '#f7f3ea', 2.4); } },
    redeemer(c) { c.fillStyle = '#efe8d8'; c.fillRect(-4, -6, 8, 30); P(c, '#efe8d8', 2); c.fillRect(-18, -8, 36, 6); ell(c, 0, -16, 7, 8); P(c, '#efe8d8', 2.4); },
    taj(c) { rr(c, -22, 2, 44, 20, 2); P(c, '#f7f3ea', 3); c.beginPath(); c.arc(0, 2, 14, Math.PI, 0); P(c, '#f7f3ea', 3); c.fillRect(-2, -22, 4, 10); c.fillRect(-20, 6, 5, 16); c.fillRect(15, 6, 5, 16); },
    colosseum(c) { rr(c, -28, -10, 56, 32, 12); P(c, '#d8c2a0', 3); c.fillStyle = '#8a7358'; for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { rr(c, -20 + i * 9, -4 + row * 12, 6, 9, 2); c.fill(); } },
    rushmore(c) { c.fillStyle = '#b7b1a6'; c.beginPath(); c.moveTo(-32, 26); c.lineTo(-32, -4); c.lineTo(32, -8); c.lineTo(32, 26); c.closePath(); P(c, '#c8c2b6', 2.6); [[-18, -2], [-6, -6], [8, -4], [20, -2]].forEach(([x, y]) => { ell(c, x, y, 6, 8); P(c, '#d9d3c8', 1.8); ell(c, x - 1.5, y - 1, 1.1, 1.3); c.fillStyle = OL; c.fill(); ell(c, x + 1.8, y - 1, 1.1, 1.3); c.fill(); }); },
    goldengate(c) { c.fillStyle = '#3aa0e0'; rr(c, -34, 12, 68, 16, 3); c.fill(); c.strokeStyle = '#d4452a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 12); c.quadraticCurveTo(0, -20, 30, 12); c.stroke(); c.fillStyle = '#d4452a'; c.fillRect(-22, -10, 5, 24); c.fillRect(17, -10, 5, 24); }
  };
  const MAP_IDS = { namerica: 1, samerica: 1, europe: 1, africa: 1, asia: 1, australia: 1, antarctica: 1, michigan: 1, florida: 1, usa: 1, canada: 1, mexico: 1, uk: 1, france: 1, japan: 1, brazil: 1, italy: 1, germany: 1, spain: 1, india: 1, china: 1, egypt: 1, ireland: 1, greece: 1 };
  function drawPic(c, id) {
    if (!id) return;
    if (id === 'listen') { PICS.listen(c); return; }
    if (id.indexOf('compass_') === 0) { compass(c, id.slice(8)); return; }
    if (id.indexOf('world_') === 0) { drawWorld(c, id.slice(6)); return; }
    if (id.indexOf('lakes_') === 0) { drawLakes(c, id.slice(6)); return; }
    if (FLAGS[id]) { FLAGS[id](c); return; }
    if (id === 'superior' || id === 'michiganlake' || id === 'huron' || id === 'erie' || id === 'ontario') { rings(c, fitRings([M.greatlakes[id]], 1), '#2f8fd6', 2.6); return; }
    if (id === 'pacific' || id === 'atlantic' || id === 'indian' || id === 'southern' || id === 'arctic') { drawWorld(c, id); return; }
    if (MAP_IDS[id]) { drawMapShape(c, id === 'australia' ? 'australia' : id, id === 'michigan' ? '#7bc96f' : '#8fbf6a'); return; }
    if (PICS[id]) PICS[id](c);
    else { ell(c, 0, 0, 18, 18); P(c, '#ffd23a', 3); }
  }
  function draw(c, id, x, y, s) { c.save(); c.translate(x, y); c.scale(s || 1, s || 1); drawPic(c, id); c.restore(); }
  function paintHud(root) {
    (root || document).querySelectorAll('canvas.tgGeo').forEach(cv => {
      const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 90, 70);
      draw(c, cv.dataset.geo, 45, 35, .95);
    });
  }
  window.DDGeoArt = { draw, drawPic, paintHud, FLAGS };
})();
