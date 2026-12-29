/* Geography Dash pictures: landforms, maps, continent/ocean globes, flags, landmarks. */
(function () {
  const A = window.DDArt, G = window.DD_GEO;
  const OL = A.OL, P = A.P, ell = A.ell, rr = A.rr;
  function poly(c, pts, fill, lw) {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); P(c, fill, lw == null ? 3 : lw);
  }
  function wave(c, x, y, w, col) {
    c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 6; i++) c.quadraticCurveTo(x + i * w / 6 + w / 12, y + (i % 2 ? 5 : -5), x + (i + 1) * w / 6, y);
    c.lineWidth = 3; c.strokeStyle = col || '#1d6fa8'; c.stroke();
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
  // Simplified but recognizable outlines, north-up, kid scale.
  const SHAPES = {
    michigan: [[-8, -6], [4, -10], [10, -4], [18, -2], [22, 6], [14, 8], [16, 16], [8, 28], [-2, 32], [-10, 24], [-14, 10], [-16, -2], [-12, -6]],
    florida: [[-8, -30], [6, -32], [10, -18], [8, -4], [12, 10], [8, 28], [2, 34], [-4, 22], [-6, 6], [-10, -8], [-8, -22]],
    usa: [[-34, -8], [-30, -18], [-18, -22], [-8, -16], [4, -20], [18, -18], [30, -10], [34, 0], [28, 8], [18, 6], [10, 12], [4, 8], [-6, 14], [-16, 10], [-22, 16], [-28, 8], [-34, 4]],
    canada: [[-36, 6], [-32, -10], [-22, -22], [-8, -28], [8, -26], [22, -20], [34, -8], [36, 6], [28, 14], [16, 10], [6, 16], [-6, 12], [-18, 16], [-28, 10]],
    mexico: [[-10, -28], [8, -26], [16, -16], [12, -4], [18, 8], [10, 22], [2, 30], [-6, 22], [-4, 8], [-12, -2], [-16, -16]],
    namerica: [[-8, -36], [10, -34], [22, -26], [18, -16], [26, -8], [20, 2], [24, 12], [12, 18], [8, 28], [0, 34], [-6, 22], [-4, 10], [-14, 8], [-22, 0], [-28, -10], [-24, -22], [-16, -30]],
    samerica: [[-6, -34], [8, -32], [16, -22], [14, -8], [18, 4], [10, 16], [6, 30], [-2, 36], [-8, 24], [-12, 10], [-16, -4], [-14, -18], [-10, -28]],
    europe: [[-16, -8], [-10, -22], [2, -26], [14, -20], [18, -8], [12, 2], [16, 12], [6, 20], [-6, 16], [-14, 8], [-18, 0]],
    africa: [[-8, -32], [10, -30], [20, -18], [18, -4], [22, 8], [14, 22], [4, 34], [-6, 30], [-14, 16], [-18, 2], [-20, -12], [-16, -24]],
    asia: [[-28, -6], [-22, -22], [-6, -30], [12, -28], [28, -18], [34, -4], [30, 10], [18, 16], [10, 26], [-2, 22], [-8, 12], [-18, 14], [-26, 4]],
    australia: [[-22, -8], [-10, -18], [8, -16], [22, -6], [24, 8], [12, 18], [-4, 16], [-18, 10], [-24, 0]],
    antarctica: [[-30, -4], [-18, -14], [0, -16], [18, -12], [30, -2], [26, 10], [8, 16], [-10, 14], [-26, 8]]
  };
  const LAKES = {
    superior: [[-28, -6], [-18, -16], [4, -18], [22, -12], [28, -2], [18, 8], [-2, 10], [-20, 6]],
    michiganlake: [[-6, -28], [6, -26], [8, -8], [6, 10], [2, 28], [-6, 26], [-8, 8], [-8, -10]],
    huron: [[-8, -22], [10, -24], [16, -10], [8, -2], [14, 8], [6, 20], [-6, 22], [-12, 8], [-8, -4], [-14, -12]],
    erie: [[-26, -4], [-10, -10], [12, -8], [26, -2], [22, 8], [4, 10], [-16, 8], [-26, 2]],
    ontario: [[-20, -6], [-4, -10], [16, -8], [22, 0], [14, 8], [-6, 10], [-20, 4]]
  };
  function drawShape(c, id, fill) {
    if (id === 'michigan') {
      c.save(); c.scale(1.15, 1.15);
      poly(c, [[-30, -26], [-10, -32], [14, -30], [30, -24], [24, -16], [6, -14], [-14, -16], [-28, -20]], fill || '#7bc96f', 3);
      poly(c, SHAPES.michigan, fill || '#7bc96f', 3);
      c.restore();
      return;
    }
    const pts = SHAPES[id]; if (!pts) return;
    c.save(); c.scale(1.05, 1.05); poly(c, pts, fill || '#7bc96f', 3); c.restore();
  }
  function drawLakes(c, hi) {
    c.fillStyle = '#d9f3c8'; rr(c, -34, -30, 68, 60, 10); c.fill();
    const lakes = [
      ['superior', -12, -16, 18, 9],
      ['michiganlake', -10, 6, 7, 16],
      ['huron', 8, -6, 12, 11],
      ['erie', 8, 14, 14, 6],
      ['ontario', 22, 8, 8, 5]
    ];
    lakes.forEach(([id, x, y, rx, ry]) => {
      ell(c, x, y, rx, ry); P(c, hi && hi !== id ? '#c5e4f4' : hi === id ? '#ffcf3a' : '#2f8fd6', 2.4);
    });
  }
  function drawGlobe(c, hiLand, hiOcean) {
    ell(c, 0, 0, 30, 30); P(c, '#3aa0e0', 3);
    c.save(); ell(c, 0, 0, 30, 30); c.clip();
    const land = (id, pts, col) => { poly(c, pts, hiLand ? (hiLand === id ? '#ffcf3a' : '#d5e8c4') : col, 1.6); };
    land('namerica', [[-24, -18], [-10, -22], [-2, -12], [-8, 0], [-18, 4], [-26, -6]], '#6fbf5a');
    land('samerica', [[-14, 4], [-6, 2], [-2, 14], [-8, 26], [-16, 18]], '#62b552');
    land('europe', [[0, -18], [10, -20], [12, -10], [4, -8]], '#78c45e');
    land('africa', [[0, -6], [12, -8], [16, 6], [8, 20], [0, 12]], '#d2b15a');
    land('asia', [[12, -20], [28, -14], [26, 2], [14, 6], [10, -8]], '#7bc45a');
    land('australia', [[16, 12], [26, 10], [26, 20], [16, 20]], '#c9b15a');
    land('antarctica', [[-18, 22], [18, 22], [14, 29], [-14, 29]], '#eef6ff');
      if (hiOcean) {
      c.fillStyle = 'rgba(255, 207, 58, .72)';
      if (hiOcean === 'pacific') c.fillRect(-30, -18, 18, 40);
      if (hiOcean === 'atlantic') c.fillRect(-8, -16, 14, 36);
      if (hiOcean === 'indian') { ell(c, 16, 10, 12, 12); c.fill(); }
      if (hiOcean === 'southern') c.fillRect(-28, 18, 56, 12);
      if (hiOcean === 'arctic') c.fillRect(-28, -30, 56, 12);
    }
    c.restore(); ell(c, 0, 0, 30, 30); P(c, null, 3);
  }
  function flagRect(c, draw) {
    rr(c, -28, -18, 56, 36, 4); c.save(); rr(c, -28, -18, 56, 36, 4); c.clip(); draw(); c.restore();
    rr(c, -28, -18, 56, 36, 4); P(c, null, 3);
  }
  const FLAGS = {
    flag_usa(c) {
      flagRect(c, () => {
        for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#b22234'; c.fillRect(-28, -18 + i * 36 / 13, 56, 36 / 13 + .4); }
        c.fillStyle = '#3c3b6e'; c.fillRect(-28, -18, 24, 20);
        c.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) c.fillRect(-25 + k * 4.4, -15.5 + r * 4.4, 1.6, 1.6);
      });
    },
    flag_canada(c) {
      flagRect(c, () => { c.fillStyle = '#ff0000'; c.fillRect(-28, -18, 14, 36); c.fillRect(14, -18, 14, 36); c.fillStyle = '#fff'; c.fillRect(-14, -18, 28, 36); maple(c, 0, 0, .7); });
    },
    flag_mexico(c) {
      flagRect(c, () => { c.fillStyle = '#006847'; c.fillRect(-28, -18, 18.7, 36); c.fillStyle = '#fff'; c.fillRect(-9.3, -18, 18.6, 36); c.fillStyle = '#ce1126'; c.fillRect(9.3, -18, 18.7, 36);
        ell(c, 0, 1, 5, 5); c.fillStyle = '#8b5a2b'; c.fill(); c.fillStyle = '#006847'; c.fillRect(-1, -4, 2, 8); });
    },
    flag_uk(c) {
      flagRect(c, () => {
        c.fillStyle = '#012169'; c.fillRect(-28, -18, 56, 36);
        c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(-28, -18); c.lineTo(28, 18); c.moveTo(28, -18); c.lineTo(-28, 18); c.stroke();
        c.strokeStyle = '#c8102e'; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -18); c.lineTo(28, 18); c.moveTo(28, -18); c.lineTo(-28, 18); c.stroke();
        c.fillStyle = '#fff'; c.fillRect(-5, -18, 10, 36); c.fillRect(-28, -5, 56, 10);
        c.fillStyle = '#c8102e'; c.fillRect(-3, -18, 6, 36); c.fillRect(-28, -3, 56, 6);
      });
    },
    flag_france(c) { flagRect(c, () => { c.fillStyle = '#0055a4'; c.fillRect(-28, -18, 18.7, 36); c.fillStyle = '#fff'; c.fillRect(-9.3, -18, 18.6, 36); c.fillStyle = '#ef4135'; c.fillRect(9.3, -18, 18.7, 36); }); },
    flag_japan(c) { flagRect(c, () => { c.fillStyle = '#fff'; c.fillRect(-28, -18, 56, 36); ell(c, 0, 0, 10, 10); c.fillStyle = '#bc002d'; c.fill(); }); },
    flag_brazil(c) {
      flagRect(c, () => { c.fillStyle = '#009c3b'; c.fillRect(-28, -18, 56, 36); poly(c, [[0, -14], [22, 0], [0, 14], [-22, 0]], '#ffdf00', 0); ell(c, 0, 0, 8, 8); c.fillStyle = '#002776'; c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 1, 6, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
    },
    flag_australia(c) {
      flagRect(c, () => {
        c.fillStyle = '#012169'; c.fillRect(-28, -18, 56, 36);
        c.save(); c.translate(-14, -8); c.scale(.42, .42); FLAGS.flag_uk(c); c.restore();
        c.fillStyle = '#fff'; star(c, -14, 10, 4, '#fff'); star(c, 12, -8, 3, '#fff'); star(c, 18, 2, 2.4, '#fff'); star(c, 10, 8, 2.4, '#fff'); star(c, 16, 12, 2, '#fff'); star(c, 20, -2, 1.6, '#fff');
      });
    },
    flag_italy(c) { flagRect(c, () => { c.fillStyle = '#009246'; c.fillRect(-28, -18, 18.7, 36); c.fillStyle = '#fff'; c.fillRect(-9.3, -18, 18.6, 36); c.fillStyle = '#ce2b37'; c.fillRect(9.3, -18, 18.7, 36); }); },
    flag_germany(c) { flagRect(c, () => { c.fillStyle = '#000'; c.fillRect(-28, -18, 56, 12); c.fillStyle = '#d00'; c.fillRect(-28, -6, 56, 12); c.fillStyle = '#ffce00'; c.fillRect(-28, 6, 56, 12); }); },
    flag_spain(c) { flagRect(c, () => { c.fillStyle = '#c60b1e'; c.fillRect(-28, -18, 56, 9); c.fillStyle = '#ffc400'; c.fillRect(-28, -9, 56, 18); c.fillStyle = '#c60b1e'; c.fillRect(-28, 9, 56, 9); }); },
    flag_india(c) {
      flagRect(c, () => { c.fillStyle = '#ff9933'; c.fillRect(-28, -18, 56, 12); c.fillStyle = '#fff'; c.fillRect(-28, -6, 56, 12); c.fillStyle = '#138808'; c.fillRect(-28, 6, 56, 12);
        ell(c, 0, 0, 5, 5); c.lineWidth = 1.4; c.strokeStyle = '#000080'; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 5, Math.sin(a) * 5); c.stroke(); } });
    },
    flag_china(c) {
      flagRect(c, () => { c.fillStyle = '#de2910'; c.fillRect(-28, -18, 56, 36); star(c, -16, -8, 6, '#ffde00'); star(c, -6, -14, 2.2, '#ffde00'); star(c, -3, -9, 2.2, '#ffde00'); star(c, -3, -3, 2.2, '#ffde00'); star(c, -6, 1, 2.2, '#ffde00'); });
    },
    flag_egypt(c) {
      flagRect(c, () => { c.fillStyle = '#ce1126'; c.fillRect(-28, -18, 56, 12); c.fillStyle = '#fff'; c.fillRect(-28, -6, 56, 12); c.fillStyle = '#000'; c.fillRect(-28, 6, 56, 12);
        c.fillStyle = '#c09300'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 4); c.lineTo(-4, 4); c.closePath(); c.fill(); });
    },
    flag_ireland(c) { flagRect(c, () => { c.fillStyle = '#169b62'; c.fillRect(-28, -18, 18.7, 36); c.fillStyle = '#fff'; c.fillRect(-9.3, -18, 18.6, 36); c.fillStyle = '#ff883e'; c.fillRect(9.3, -18, 18.7, 36); }); },
    flag_greece(c) {
      flagRect(c, () => {
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#0d5eaf'; c.fillRect(-28, -18 + i * 4, 56, 4.1); }
        c.fillStyle = '#0d5eaf'; c.fillRect(-28, -18, 20, 20); c.fillStyle = '#fff'; c.fillRect(-20, -18, 4, 20); c.fillRect(-28, -10, 20, 4);
      });
    }
  };
  function compass(c, dir) {
    ell(c, 0, 0, 28, 28); P(c, '#fff6d8', 3);
    c.font = '800 11px ' + A.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = OL;
    c.fillText('N', 0, -18); c.fillText('S', 0, 18); c.fillText('E', 18, 0); c.fillText('W', -18, 0);
    const ang = { north: -Math.PI / 2, east: 0, south: Math.PI / 2, west: Math.PI, n: -Math.PI / 2, e: 0, s: Math.PI / 2, w: Math.PI }[dir] || -Math.PI / 2;
    c.save(); c.rotate(ang); c.beginPath(); c.moveTo(16, 0); c.lineTo(-10, 6); c.lineTo(-6, 0); c.lineTo(-10, -6); c.closePath(); P(c, '#e23b4a', 2.4); c.restore();
    ell(c, 0, 0, 3.5, 3.5); P(c, '#ffd23a', 2);
  }
  const PICS = {
    land(c) { ell(c, 0, 10, 26, 12); P(c, '#6fbf4a', 3); c.beginPath(); c.moveTo(-16, 8); c.quadraticCurveTo(-8, -16, 0, -6); c.quadraticCurveTo(10, -20, 18, 8); c.closePath(); P(c, '#57a83a', 3); A.cloud(c, -18, -18, .28); },
    water(c) { ell(c, 0, 4, 28, 20); P(c, '#3aa0e0', 3); wave(c, -18, 0, 36); wave(c, -16, 10, 32, '#d7f3ff'); },
    island(c) { PICS.water(c); ell(c, 0, 6, 14, 8); P(c, '#e6c56a', 2.5); c.beginPath(); c.moveTo(-2, 4); c.lineTo(0, -12); c.lineTo(8, 4); P(c, '#3fae6a', 2.4); },
    peninsula(c) { PICS.water(c); c.beginPath(); c.moveTo(-22, 10); c.lineTo(-8, -8); c.lineTo(4, 2); c.lineTo(18, -10); c.lineTo(22, 10); c.closePath(); P(c, '#6fbf4a', 2.6); },
    mountain(c) { c.beginPath(); c.moveTo(-26, 20); c.lineTo(-6, -22); c.lineTo(8, 4); c.lineTo(16, -10); c.lineTo(28, 20); c.closePath(); P(c, '#8aa0b8', 3); c.beginPath(); c.moveTo(-12, -8); c.lineTo(-6, -22); c.lineTo(0, -8); c.closePath(); c.fillStyle = '#fff'; c.fill(); },
    hill(c) { c.beginPath(); c.moveTo(-26, 18); c.quadraticCurveTo(-8, -18, 8, 4); c.quadraticCurveTo(18, -10, 28, 18); c.closePath(); P(c, '#6fbf4a', 3); },
    valley(c) { PICS.hill(c); c.beginPath(); c.moveTo(-8, 18); c.quadraticCurveTo(0, 2, 10, 18); c.fillStyle = '#3aa0e0'; c.fill(); },
    plain(c) { rr(c, -28, 4, 56, 16, 6); P(c, '#8fd46a', 3); c.fillStyle = '#ffe27a'; for (let i = 0; i < 5; i++) { ell(c, -18 + i * 9, 0, 2, 2); c.fill(); } },
    river(c) { c.fillStyle = '#cfe9a8'; c.fillRect(-28, -22, 56, 44); c.beginPath(); c.moveTo(-6, -22); c.quadraticCurveTo(10, -6, -4, 6); c.quadraticCurveTo(-16, 16, 8, 22); c.lineTo(18, 22); c.quadraticCurveTo(-4, 14, 8, 4); c.quadraticCurveTo(18, -8, 6, -22); c.closePath(); P(c, '#3aa0e0', 2.6); },
    lake(c) { ell(c, 0, 4, 24, 16); P(c, '#3aa0e0', 3); wave(c, -14, 4, 28, '#d7f3ff'); },
    ocean(c) { rr(c, -28, -18, 56, 40, 8); P(c, '#2b86cc', 3); wave(c, -20, -4, 40, '#d7f3ff'); wave(c, -18, 8, 36); },
    waterfall(c) { c.fillStyle = '#8aa0b8'; c.fillRect(-22, -22, 16, 18); c.fillRect(6, -8, 16, 28); c.fillStyle = '#3aa0e0'; c.fillRect(-6, -8, 12, 26); wave(c, -18, 18, 36, '#d7f3ff'); },
    pond(c) { ell(c, 0, 6, 16, 10); P(c, '#4aade6', 3); },
    bay(c) { PICS.water(c); c.beginPath(); c.moveTo(-28, -8); c.quadraticCurveTo(-8, 16, 0, 4); c.quadraticCurveTo(10, 16, 28, -8); c.lineTo(28, -22); c.lineTo(-28, -22); c.closePath(); P(c, '#6fbf4a', 2.6); },
    map(c) { rr(c, -22, -18, 44, 36, 4); P(c, '#f4e2b0', 3); c.strokeStyle = '#c9a36a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -18); c.lineTo(-8, 18); c.moveTo(8, -18); c.lineTo(8, 18); c.stroke(); poly(c, [[-16, 4], [-6, -6], [4, 2], [14, -8], [16, 8], [0, 12]], '#7bc96f', 2); },
    globe(c) { drawGlobe(c); },
    compass(c) { compass(c, 'north'); },
    mtn_symbol(c) { PICS.map(c); PICS.mountain(c); },
    water_symbol(c) { PICS.map(c); wave(c, -12, 4, 24); },
    tree_symbol(c) { PICS.map(c); c.fillStyle = '#8b5a33'; c.fillRect(-2, 2, 4, 10); poly(c, [[0, -12], [10, 4], [-10, 4]], '#3fae6a', 2); },
    road_symbol(c) { PICS.map(c); c.strokeStyle = '#666'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, 10); c.quadraticCurveTo(0, -8, 16, 8); c.stroke(); },
    city_symbol(c) { PICS.map(c); star(c, 0, 0, 8, '#e23b4a'); },
    north(c) { compass(c, 'north'); }, south(c) { compass(c, 'south'); }, east(c) { compass(c, 'east'); }, west(c) { compass(c, 'west'); },
    lakes(c) { drawLakes(c); },
    mackinac(c) {
      c.fillStyle = '#3aa0e0'; c.fillRect(-30, 8, 60, 16);
      c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 10); c.quadraticCurveTo(0, -18, 26, 10); c.stroke();
      c.beginPath(); c.moveTo(-18, 10); c.lineTo(-18, -2); c.moveTo(18, 10); c.lineTo(18, -2); c.stroke();
      c.fillStyle = '#d9d3c4'; c.fillRect(-28, 8, 10, 8); c.fillRect(18, 8, 10, 8);
    },
    sleepingbear(c) { c.fillStyle = '#3aa0e0'; c.fillRect(-30, 10, 60, 14); c.beginPath(); c.moveTo(-24, 12); c.quadraticCurveTo(-8, -16, 10, 0); c.quadraticCurveTo(18, -8, 26, 12); c.closePath(); P(c, '#e6c56a', 3); },
    tahqua(c) { PICS.waterfall(c); },
    liberty(c) {
      c.fillStyle = '#7dcea0';
      rr(c, -7, -2, 14, 24, 3); P(c, '#7dcea0', 2.4);
      ell(c, 0, -10, 8, 8); P(c, '#7dcea0', 2.4);
      [[-8, -16], [-4, -20], [0, -22], [4, -20], [8, -16]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x, y); c.lineWidth = 2.4; c.strokeStyle = OL; c.stroke(); });
      c.fillStyle = '#7dcea0'; c.fillRect(8, -18, 4, 14); c.fillStyle = '#ffd23a'; ell(c, 10, -22, 4, 5); P(c, '#ffd23a', 2);
      rr(c, -12, 2, 6, 10, 1); P(c, '#d9c48a', 2);
    },
    eiffel(c) {
      c.beginPath(); c.moveTo(-18, 24); c.lineTo(-6, -4); c.lineTo(-3, -18); c.lineTo(0, -28); c.lineTo(3, -18); c.lineTo(6, -4); c.lineTo(18, 24); c.closePath(); P(c, '#c4b49a', 2.6);
      c.strokeStyle = OL; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-12, 10); c.lineTo(12, 10); c.moveTo(-8, -2); c.lineTo(8, -2); c.moveTo(-4, -14); c.lineTo(4, -14); c.stroke();
    },
    greatwall(c) { c.fillStyle = '#c4b49a'; for (let i = 0; i < 5; i++) { c.fillRect(-26 + i * 12, -4 - (i % 2) * 6, 10, 22); c.fillRect(-26 + i * 12, -10 - (i % 2) * 6, 10, 6); } },
    pyramids(c) { poly(c, [[-22, 18], [-6, -16], [10, 18]], '#e0c070', 3); poly(c, [[2, 18], [16, -8], [28, 18]], '#d4b060', 3); },
    bigben(c) { rr(c, -8, -10, 16, 32, 2); P(c, '#d9c48a', 3); rr(c, -10, -22, 20, 14, 2); P(c, '#efe3b0', 3); ell(c, 0, -15, 5, 5); P(c, '#fff', 2); c.beginPath(); c.moveTo(-8, -22); c.lineTo(0, -32); c.lineTo(8, -22); P(c, '#8a7a4a', 2.4); },
    opera(c) { c.fillStyle = '#f4f0e6'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-20 + i * 12, 16); c.quadraticCurveTo(-12 + i * 12, -18, -4 + i * 12, 16); P(c, '#f7f3ea', 2.4); } },
    redeemer(c) { c.fillStyle = '#d9d3c4'; c.fillRect(-3, -8, 6, 28); c.fillRect(-16, -10, 32, 5); ell(c, 0, -16, 6, 7); P(c, '#efe8d8', 2.4); },
    taj(c) { rr(c, -18, 0, 36, 18, 2); P(c, '#f7f3ea', 3); c.beginPath(); c.arc(0, 0, 12, Math.PI, 0); P(c, '#f7f3ea', 3); c.fillRect(-2, -20, 4, 8); [[-16, 4], [16, 4]].forEach(([x, y]) => { c.fillRect(x - 2, y, 4, 14); }); },
    colosseum(c) { rr(c, -24, -8, 48, 26, 10); P(c, '#d8c2a0', 3); c.fillStyle = '#8a7358'; for (let i = 0; i < 5; i++) { rr(c, -18 + i * 8, -2, 5, 10, 2); c.fill(); } },
    rushmore(c) { c.fillStyle = '#b7b1a6'; c.beginPath(); c.moveTo(-26, 20); c.lineTo(-16, -8); c.lineTo(-6, 4); c.lineTo(4, -12); c.lineTo(14, 2); c.lineTo(24, -6); c.lineTo(28, 20); c.closePath(); P(c, '#c8c2b6', 3); },
    goldengate(c) { c.fillStyle = '#3aa0e0'; c.fillRect(-30, 10, 60, 14); c.strokeStyle = '#d4452a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 12); c.quadraticCurveTo(0, -16, 26, 12); c.stroke(); c.fillStyle = '#d4452a'; c.fillRect(-20, -8, 4, 20); c.fillRect(16, -8, 4, 20); }
  };
  function drawPic(c, id) {
    if (!id) return;
    if (id.indexOf('compass_') === 0) { compass(c, id.slice(8)); return; }
    if (FLAGS[id]) { FLAGS[id](c); return; }
    if (LAKES[id]) { drawLakes(c, id); return; }
    if (id === 'pacific' || id === 'atlantic' || id === 'indian' || id === 'southern' || id === 'arctic') { drawGlobe(c, null, id); return; }
    if (SHAPES[id] && (G.ITEMS[id] && (G.ITEMS[id].kind === 'continent' || G.ITEMS[id].kind === 'shape'))) {
      if (G.ITEMS[id].kind === 'continent') { c.save(); c.scale(1.15, 1.15); drawShape(c, id, '#7bc96f'); c.restore(); }
      else drawShape(c, id, id === 'michigan' ? '#7bc96f' : '#8fbf6a');
      return;
    }
    const ctryFlag = { usa: 'flag_usa', canada: 'flag_canada', mexico: 'flag_mexico', uk: 'flag_uk', france: 'flag_france', japan: 'flag_japan', brazil: 'flag_brazil', australia: 'flag_australia', italy: 'flag_italy', germany: 'flag_germany', spain: 'flag_spain', india: 'flag_india', china: 'flag_china', egypt: 'flag_egypt', ireland: 'flag_ireland', greece: 'flag_greece' };
    if (ctryFlag[id] && !(SHAPES[id] && G.ITEMS[id] && G.ITEMS[id].kind === 'shape')) { FLAGS[ctryFlag[id]](c); return; }
    if (PICS[id]) PICS[id](c);
    else { ell(c, 0, 0, 18, 18); P(c, '#ffd23a', 3); }
  }
  function draw(c, id, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s || 1, s || 1); drawPic(c, id); c.restore();
  }
  function paintHud(root) {
    (root || document).querySelectorAll('canvas.tgGeo').forEach(cv => {
      const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 90, 70);
      draw(c, cv.dataset.geo, 45, 35, .9);
    });
  }
  window.DDGeoArt = { draw, drawPic, paintHud, FLAGS, SHAPES, LAKES };
})();
