/* Dog Dash UI: save, world map, Pup Shop, settings, level flow. No ads, no timers, no waiting. */
(function () {
  const D = window.DD_DATA, A = window.DDArt, AU = window.DDAudio, GM = window.DDGame;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const KEY = 'dogdash.save.v1';
  const ALL = D.READING.concat(D.MATH, D.BONUS);
  const byId = id => ALL.find(w => w.id === id);
  // ---------------- save ----------------
  function fresh() {
    const best = {}, plays = {}, mastery = {}; ALL.forEach(w => { best[w.id] = w.levels.map(() => 0); plays[w.id] = w.levels.map(() => 0); mastery[w.id] = 0; });
    return { v: 1, stars: 0, earned: 0, best, plays, mastery, owned: { pups: ['golden'], squish: ['toastee'], hats: ['none'], trails: ['none'], areas: [] }, eq: { char: 'pup:golden', hat: 'none', trail: 'none' },
      side: 'reading', world: { reading: 0, math: 0 }, resume: null, set: { music: 1, sfx: 1, voice: 1, speed: 1, letterAudio: 'both' }, unlockAll: false, seen: {} };
  }
  let S = fresh();
  function load() {
    try {
      const raw = localStorage.getItem(KEY); if (!raw) return;
      const o = JSON.parse(raw), f = fresh();
      S = Object.assign(f, o); S.set = Object.assign(f.set, o.set || {}); S.owned = Object.assign(f.owned, o.owned || {}); S.eq = Object.assign(f.eq, o.eq || {}); S.world = Object.assign(f.world, o.world || {});
      ALL.forEach(w => { ['best', 'plays'].forEach(k => { const a = (o[k] && o[k][w.id]) || []; S[k][w.id] = w.levels.map((_, i) => +a[i] || 0); }); S.mastery[w.id] = +((o.mastery || {})[w.id]) || 0; });
    } catch (e) { S = fresh(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  // ---------------- helpers ----------------
  function worldsFor(side) { const main = side === 'reading' ? D.READING : D.MATH; return main.concat(D.BONUS.filter(b => b.side === side && S.owned.areas.includes(b.id))); }
  function worldUnlocked(side, idx) {
    if (S.unlockAll || idx === 0) return true; const ws = worldsFor(side), w = ws[idx];
    if (w.bonus) return S.owned.areas.includes(w.id);
    const prev = ws[idx - 1]; return S.best[prev.id][prev.levels.length - 1] > 0;
  }
  function levelUnlocked(w, i) { return S.unlockAll || i === 0 || S.best[w.id][i - 1] > 0; }
  function curChar() { const [k, id] = S.eq.char.split(':'); if (k === 'sq') { const q = D.SQUISHIES.find(s => s.id === id); return Object.assign({ kind: 'sq' }, q); } return D.PUPS.find(p => p.id === id) || D.PUPS[0]; }
  function charName() { return curChar().name; }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200); }
  function show(id) { $$('.screen').forEach(s => s.classList.toggle('show', s.id === id)); cur = id; if (id === 'map') renderMap(); if (id === 'shop') renderShop(); }
  let cur = 'start';
  function fitCanvas(cv) { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return { w: r.width, h: r.height, d }; }
  // ---------------- FX confetti on DOM screens ----------------
  const FX = { parts: [], raf: 0 };
  function confetti(n, x, y) {
    const cols = ['#ff6fa8', '#ffd23a', '#4ab8ff', '#5be37a', '#b88cff', '#ff8a3a'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 200 + Math.random() * 400; FX.parts.push({ x: x == null ? Math.random() * innerWidth : x, y: y == null ? -20 : y, vx: x == null ? (Math.random() - .5) * 100 : Math.cos(a) * s, vy: y == null ? 100 + Math.random() * 200 : Math.sin(a) * s - 200, life: 2.5, col: cols[i % 6], r: Math.random() * 6, vr: (Math.random() - .5) * 12, sz: 7 + Math.random() * 6 }); }
    if (!FX.raf) { FX.last = performance.now(); FX.raf = requestAnimationFrame(fxLoop); }
  }
  function fxLoop(now) {
    const cv = $('#fx'), g = fitCanvas(cv), c = cv.getContext('2d'), dt = Math.min(.05, (now - FX.last) / 1000); FX.last = now;
    c.setTransform(g.d, 0, 0, g.d, 0, 0); c.clearRect(0, 0, g.w, g.h);
    FX.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.vx *= .99; p.life -= dt; p.r += p.vr * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.min(1, p.life); c.fillStyle = p.col; c.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); c.restore(); });
    FX.parts = FX.parts.filter(p => p.life > 0 && p.y < g.h + 40);
    if (FX.parts.length) FX.raf = requestAnimationFrame(fxLoop); else { FX.raf = 0; c.clearRect(0, 0, g.w, g.h); }
  }
  // ---------------- start screen ----------------
  let startRaf = 0;
  function startLoop(now) {
    if (cur !== 'start') { startRaf = 0; return; }
    const cv = $('#startCanvas'), g = fitCanvas(cv), c = cv.getContext('2d'), t = now / 1000;
    const H = 600, s = g.h / H, W = g.w / s; c.setTransform(g.d * s, 0, 0, g.d * s, 0, 0);
    A.drawScene(c, 'park', W, H, t * 90, t);
    const row = [D.PUPS[0], { kind: 'sq', id: 'toastee' }, D.PUPS[1], { kind: 'sq', id: 'bluekitty' }, D.PUPS[2], { kind: 'sq', id: 'doughnut' }, D.PUPS[4], { kind: 'sq', id: 'turkey' }, { kind: 'sq', id: 'creeper' }];
    const n = W < 500 ? 4 : row.length, gap = Math.min(150, (W - 80) / n);
    for (let i = 0; i < n; i++) { c.save(); c.translate(W / 2 - (n - 1) * gap / 2 + i * gap, H - 120); const k = Math.min(1, gap / 130); c.scale(k, k); A.drawChar(c, row[i], t + i * .3, { state: Math.sin(t * 2 + i) > .7 ? 'woof' : 'run' }); c.restore(); }
    startRaf = requestAnimationFrame(startLoop);
  }
  // ---------------- map ----------------
  const LAND = [[.08, .80], [.20, .56], [.33, .74], [.45, .48], [.57, .70], [.68, .44], [.78, .68], [.87, .44]], LAND_PORTAL = [.95, .24];
  const PORT = [[.24, .90], [.70, .83], [.34, .74], [.72, .65], [.30, .56], [.70, .47], [.32, .38], [.70, .30]], PORT_PORTAL = [.5, .2];
  const CAMEO_L = [[.04, .42], [.27, .96], [.52, .95], [.73, .95], [.95, .76]], CAMEO_P = [[.1, .66], [.9, .56], [.1, .46], [.9, .76], [.88, .95]];
  let mapRaf = 0, mapGeo = null, cheer = {};
  function curWorld() { const ws = worldsFor(S.side); S.world[S.side] = Math.min(S.world[S.side] || 0, ws.length - 1); return ws[S.world[S.side]]; }
  function mapPoints(w, h) {
    const portrait = w / h < .9, pts = portrait ? PORT : LAND, top = portrait ? 150 : 140, bottom = 46, ah = h - top - bottom;
    const P = ([x, y]) => [x * w, top + y * ah - (portrait ? 0 : 20)];
    return { portrait, nodes: pts.map(P), portal: P(portrait ? PORT_PORTAL : LAND_PORTAL), cameos: (portrait ? CAMEO_P : CAMEO_L).map(([x, y]) => [x * w, top + y * ah]) };
  }
  function renderMap() {
    const ws = worldsFor(S.side), idx = S.world[S.side] = Math.min(S.world[S.side] || 0, ws.length - 1), w = ws[idx], open = worldUnlocked(S.side, idx);
    $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.side === S.side));
    $('#mapStars').textContent = S.stars;
    $('#wName').textContent = w.name; $('#wSub').textContent = (w.bonus ? 'Bonus World' : 'World ' + (idx + 1)) + ' · ' + w.title.replace('Bonus: ', '');
    const m = S.mastery[w.id]; const bd = $('#wBadge'); bd.textContent = (m >= 10 ? '🏅 Mastered!' : '🏅 ' + m + '/10'); bd.classList.toggle('gold', m >= 10); bd.title = '3-star finishes in this world (replays count!)';
    $('#wPrev').disabled = idx === 0; $('#wNext').disabled = idx >= ws.length - 1;
    $('#wLocked').classList.toggle('hidden', open);
    $('#musicBtn').classList.toggle('off', !S.set.music);
    const cv = $('#mapCanvas'), g = fitCanvas(cv); mapGeo = mapPoints(g.w, g.h);
    const box = $('#mapNodes'); box.innerHTML = '';
    let currentIdx = -1;
    w.levels.forEach((lv, i) => {
      const unlocked = open && levelUnlocked(w, i), b = S.best[w.id][i];
      if (unlocked && b === 0 && currentIdx < 0) currentIdx = i;
      const el = document.createElement('button'); el.className = 'node' + (unlocked ? '' : ' locked'); el.dataset.level = i;
      const [x, y] = mapGeo.nodes[i]; el.style.left = x + 'px'; el.style.top = y + 'px';
      el.innerHTML = unlocked ? `<span class="num">${i + 1}</span><span class="ico">${w.mode === 'math' || w.mode === 'number' ? '🦴' : '🎵'}</span><span class="stars">${[0, 1, 2].map(k => `<i class="${k < b ? '' : 'e'}">⭐</i>`).join('')}</span>` : '🔒';
      el.setAttribute('aria-label', 'Level ' + (i + 1));
      el.onclick = () => { if (!unlocked) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); AU.sfx('oops'); AU.say([['p', open ? 'locked_level' : 'locked_level']]); return; } AU.sfx('tap'); playLevel(w, i); };
      box.appendChild(el);
    });
    if (currentIdx < 0) { currentIdx = 0; for (let i = w.levels.length - 1; i >= 0; i--) if (open && levelUnlocked(w, i)) { currentIdx = i; break; } }
    mapGeo.current = currentIdx; const curEl = box.querySelector(`[data-level="${currentIdx}"]`); if (curEl && open) curEl.classList.add('current');
    const pEl = document.createElement('button'); pEl.className = 'portalHit'; pEl.setAttribute('aria-label', 'Portal to next world'); pEl.style.left = mapGeo.portal[0] + 'px'; pEl.style.top = mapGeo.portal[1] + 'px'; pEl.onclick = portalTap; box.appendChild(pEl);
    D.SQUISHIES.forEach((q, i) => { const e = document.createElement('button'); e.className = 'cameoHit'; e.dataset.sq = q.id; e.setAttribute('aria-label', q.name); e.style.left = mapGeo.cameos[i][0] + 'px'; e.style.top = mapGeo.cameos[i][1] + 'px'; e.onclick = () => { cheer[q.id] = performance.now(); AU.sfx(q.sound); AU.say([['p', 'sq_' + q.id]]); }; box.appendChild(e); });
    if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop);
  }
  function nextWorldOpen() { const ws = worldsFor(S.side), i = S.world[S.side]; return i < ws.length - 1 && worldUnlocked(S.side, i + 1); }
  function portalTap() {
    const ws = worldsFor(S.side), i = S.world[S.side];
    if (nextWorldOpen()) { S.world[S.side] = i + 1; save(); AU.sfx('unlock'); confetti(60); AU.say([['p', 'world_' + ws[i + 1].id]]); renderMap(); }
    else if (i >= ws.length - 1) { AU.sfx('oops'); toast('More worlds in the Pup Shop! 🗺️'); }
    else { AU.sfx('oops'); AU.say([['p', 'locked_level']]); toast('Finish level 8 to open the portal!'); }
  }
  function mapLoop(now) {
    if (cur !== 'map') { mapRaf = 0; return; }
    const cv = $('#mapCanvas'), g = fitCanvas(cv), c = cv.getContext('2d'), t = now / 1000, w = curWorld(), open = worldUnlocked(S.side, S.world[S.side]);
    if (!mapGeo || Math.abs(mapGeo.w - g.w) > 1 || Math.abs(mapGeo.h - g.h) > 1) { mapGeo = Object.assign(mapPoints(g.w, g.h), { w: g.w, h: g.h, current: mapGeo ? mapGeo.current : 0 }); renderMapPositions(); }
    c.setTransform(g.d, 0, 0, g.d, 0, 0);
    A.drawScene(c, w.theme, g.w, g.h, 0, t, g.h - 40);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, g.w, g.h);
    // winding path
    const pts = mapGeo.nodes.concat([mapGeo.portal]);
    const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; c.quadraticCurveTo(x0 + (mx - x0) * 1.0, y0 + (y1 - y0) * .05 + (mapGeo.portrait ? 0 : 0), mx, my); c.quadraticCurveTo(mx, my, x1, y1); } };
    path(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = A.OL; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#fff4d6'; c.stroke();
    c.setLineDash([2, 22]); c.lineWidth = 9; c.strokeStyle = '#ffcf3a'; c.stroke(); c.setLineDash([]);
    A.drawPortal(c, mapGeo.portal[0], mapGeo.portal[1], 46, t, !nextWorldOpen());
    // squishy cameos (cheering)
    D.SQUISHIES.forEach((q, i) => {
      const [x, y] = mapGeo.cameos[i], ch = cheer[q.id] && now - cheer[q.id] < 1200, owned = S.owned.squish.includes(q.id);
      c.save(); c.translate(x, y - (ch ? Math.abs(Math.sin(t * 12)) * 20 : 0)); c.scale(.5, .5); if (!owned) c.globalAlpha = .9;
      A.drawSquishy(c, q.id, t + i, { state: ch || Math.sin(t * 1.3 + i * 2) > .85 ? 'woof' : 'idle' }); c.restore();
      if (ch || Math.sin(t * 1.3 + i * 2) > .85) { c.font = '800 16px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = A.OL; c.fillStyle = '#fff'; c.strokeText(ch ? q.name + '!' : 'Go pup!', x, y - 42); c.fillText(ch ? q.name + '!' : 'Go pup!', x, y - 42); }
    });
    // pup on active node
    if (open && mapGeo.nodes[mapGeo.current]) { const [x, y] = mapGeo.nodes[mapGeo.current]; const pt = mapGeo.portrait; c.save(); c.translate(x + (pt ? 58 : 4), y - (pt ? 22 : 74) - Math.abs(Math.sin(t * 3)) * 6); c.scale(pt ? .46 : .62, pt ? .46 : .62); A.drawChar(c, curChar(), t, { state: Math.sin(t * 1.7) > .8 ? 'woof' : 'idle', hat: S.eq.hat }); c.restore(); }
    mapRaf = requestAnimationFrame(mapLoop);
  }
  function renderMapPositions() { $$('#mapNodes .node').forEach(el => { const [x, y] = mapGeo.nodes[+el.dataset.level]; el.style.left = x + 'px'; el.style.top = y + 'px'; }); const p = $('.portalHit'); if (p) { p.style.left = mapGeo.portal[0] + 'px'; p.style.top = mapGeo.portal[1] + 'px'; } $$('.cameoHit').forEach((e, i) => { e.style.left = mapGeo.cameos[i][0] + 'px'; e.style.top = mapGeo.cameos[i][1] + 'px'; }); }
  // ---------------- level flow ----------------
  let playing = null;
  function playLevel(w, i, restart) {
    stopLoops();
    const fromRound = !restart && S.resume && S.resume.w === w.id && S.resume.l === i ? S.resume.r : 0;
    playing = { w, i };
    S.resume = { w: w.id, l: i, r: fromRound }; save();
    show('game');
    $('#pauseMenu').classList.add('hidden'); $('#doneMenu').classList.add('hidden');
    requestAnimationFrame(() => GM.start(w, i, { char: curChar(), hat: S.eq.hat, trail: S.eq.trail, speed: +S.set.speed || 1, opts: { letterAudio: S.set.letterAudio }, fromRound }));
    if (fromRound) toast('Back at checkpoint ' + fromRound + '! 🚩');
  }
  function stopLoops() { cancelAnimationFrame(mapRaf); mapRaf = 0; }
  GM.hooks.onCheckpoint = r => { if (playing) { S.resume = { w: playing.w.id, l: playing.i, r }; save(); } };
  GM.hooks.onComplete = res => {
    const w = res.world, i = res.lvIdx, wasWorldDone = S.best[w.id][w.levels.length - 1] > 0;
    const bonus = res.rating * 3, total = res.stars + bonus;
    S.stars += total; S.earned += total; S.plays[w.id][i]++;
    const prevBest = S.best[w.id][i]; S.best[w.id][i] = Math.max(prevBest, res.rating);
    if (res.rating === 3) S.mastery[w.id]++;
    S.resume = null; save();
    const notes = [];
    if (res.rating === 3 && S.mastery[w.id] === 10) notes.push('🏅 Mastery badge for ' + w.name + '!');
    if (!wasWorldDone && i === w.levels.length - 1 && !w.bonus) notes.push('🌀 The portal is open! A new world awaits!');
    const ds = $('#doneStars'); ds.innerHTML = [0, 1, 2].map(k => `<i class="${k < res.rating ? '' : 'e'}" style="animation-delay:${.2 + k * .25}s">⭐</i>`).join('');
    $('#doneEarn').textContent = '+' + total + ' ⭐  (' + res.stars + ' caught + ' + bonus + ' bonus)';
    $('#doneNote').textContent = notes.join(' ');
    $('#doneTitle').textContent = res.rating === 3 ? 'Pawsome! 3 Stars!' : 'Level Complete!';
    $('#dNext').textContent = i < w.levels.length - 1 ? 'Next ▶' : 'Map ▶';
    $('#doneMenu').classList.remove('hidden');
    doneCameo = { id: (S.owned.squish.length ? S.owned.squish : ['toastee'])[Math.floor(Math.random() * S.owned.squish.length)] || 'toastee', t0: performance.now() };
    if (!doneRaf) doneRaf = requestAnimationFrame(doneLoop);
    confetti(120); AU.sfx('win');
    const q = D.SQUISHIES.find(s => s.id === doneCameo.id); AU.sfx(q.sound, .9);
    AU.say([['p', res.rating === 3 ? 'three_stars' : 'level_done']].concat(notes.length && notes[0].includes('portal') ? [['p', 'new_world']] : []).concat(res.rating === 3 && S.mastery[w.id] === 10 ? [['p', 'badge']] : []));
    window.__ddLast = res;
  };
  let doneRaf = 0, doneCameo = null;
  function doneLoop(now) {
    if ($('#doneMenu').classList.contains('hidden')) { doneRaf = 0; return; }
    const cv = $('#doneCanvas'), g = fitCanvas(cv), c = cv.getContext('2d'), t = now / 1000;
    c.setTransform(g.d, 0, 0, g.d, 0, 0); c.clearRect(0, 0, g.w, g.h);
    const u = Math.min(1, (now - doneCameo.t0) / 400);
    c.save(); c.translate(g.w * .3, g.h * .6 + (1 - u) * 80 - Math.abs(Math.sin(t * 6)) * 8); c.scale(.62, .62); A.drawChar(c, curChar(), t, { state: 'woof', hat: S.eq.hat }); c.restore();
    c.save(); c.translate(g.w * .72, g.h * .62 + (1 - u) * 100 - Math.abs(Math.sin(t * 6 + 1)) * 10); c.scale(.62, .62); c.rotate(Math.sin(t * 8) * .1); A.drawSquishy(c, doneCameo.id, t, { state: 'woof' }); c.restore();
    doneRaf = requestAnimationFrame(doneLoop);
  }
  function leaveGame() { GM.stop(); AU.stopVoice(); $('#pauseMenu').classList.add('hidden'); $('#doneMenu').classList.add('hidden'); AU.playMusic('happy'); show('map'); }
  // ---------------- shop ----------------
  let shopTab = 'pups', heroRaf = 0;
  const shopItems = {
    pups: () => D.PUPS.map(p => ({ id: p.id, name: p.name, price: p.price, owned: S.owned.pups.includes(p.id), eq: S.eq.char === 'pup:' + p.id, say: 'pup_' + p.id, draw: (c, t) => { c.translate(55, 60); c.scale(.62, .62); A.drawDog(c, p, t, { state: 'idle' }); } })),
    squish: () => D.SQUISHIES.map(q => ({ id: q.id, name: q.name, price: q.price, owned: S.owned.squish.includes(q.id), eq: S.eq.char === 'sq:' + q.id, say: 'sq_' + q.id, sound: q.sound, draw: (c, t) => { c.translate(60, 52); c.scale(.62, .62); A.drawSquishy(c, q.id, t, { state: 'idle' }); } })),
    hats: () => D.HATS.map(h => ({ id: h.id, name: h.name, price: h.price, owned: S.owned.hats.includes(h.id), eq: S.eq.hat === h.id, say: h.id === 'none' ? null : 'item_' + h.id, draw: (c, t) => { const ch = curChar(); c.translate(ch.kind === 'sq' ? 60 : 50, ch.kind === 'sq' ? 56 : 64); c.scale(.6, .6); A.drawChar(c, ch, t, { state: 'idle', hat: h.id }); } })),
    trails: () => D.TRAILS.map(r => ({ id: r.id, name: r.name, price: r.price, owned: S.owned.trails.includes(r.id), eq: S.eq.trail === r.id, say: r.id === 'none' ? null : 'item_' + r.id, draw: (c, t) => drawTrailIcon(c, r.id, t) })),
    areas: () => D.BONUS.map(b => ({ id: b.id, name: b.name, price: b.price, owned: S.owned.areas.includes(b.id), eq: false, area: true, say: 'world_' + b.id, sub: b.side === 'reading' ? '📖 Reading' : '🔢 Math', draw: (c, t) => { c.save(); c.scale(120 / 420, 100 / 350); A.drawScene(c, b.theme, 420, 350, 0, t); c.restore(); c.save(); c.translate(60, 70); c.scale(.42, .42); A.drawSquishy(c, b.side === 'reading' ? 'bluekitty' : 'turkey', t, { state: 'woof' }); c.restore(); } }))
  };
  function drawTrailIcon(c, id, t) {
    c.save(); c.translate(0, 0);
    if (id === 'rainbow') ['#ff6b6b', '#ffb84a', '#ffe14a', '#6be36b', '#4ab8ff', '#a77bff'].forEach((col, k) => { c.beginPath(); for (let x = 0; x < 80; x += 4) c.lineTo(x, 40 + k * 5 + Math.sin(x / 14) * 8); c.lineWidth = 5; c.strokeStyle = col; c.stroke(); });
    else if (id === 'paws') { c.fillStyle = 'rgba(90,60,110,.6)'; for (let i = 0; i < 4; i++) { const x = 10 + i * 20, y = 50 + (i % 2) * 14; c.beginPath(); c.ellipse(x, y, 6, 5, 0, 0, 6.28); c.fill(); [[-6, -7], [0, -9], [6, -7]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + dy, 2.4, 0, 6.28); c.fill(); }); } }
    else if (id === 'notes') { c.font = '800 28px ' + A.FONT; ['#ff6fa8', '#9b6bff', '#4ab8ff'].forEach((col, i) => { c.fillStyle = col; c.fillText(i % 2 ? '♫' : '♪', 6 + i * 26, 60 - i * 8); }); }
    else if (id === 'stars') { for (let i = 0; i < 4; i++) A.drawStar(c, 12 + i * 20, 50 + Math.sin(i) * 10, 6 + i * 2, t); }
    else { for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff2a0' : '#ffd23a'; c.beginPath(); c.arc(6 + i * 6, 50 + Math.sin(i * 1.7) * 12, 2 + (i % 3), 0, 6.28); c.fill(); } }
    c.restore();
    const ch = curChar(); c.save(); c.translate(ch.kind === 'sq' ? 98 : 92, 56); c.scale(.42, .42); A.drawChar(c, ch, t, { state: 'run' }); c.restore();
  }
  function renderShop() {
    $('#shopStars').textContent = S.stars; $$('.stab').forEach(b => b.classList.toggle('on', b.dataset.tab === shopTab));
    const grid = $('#shopGrid'); grid.innerHTML = '';
    shopItems[shopTab]().forEach(it => {
      const el = document.createElement('div'); el.className = 'item' + (it.eq ? ' equipped' : ''); el.dataset.id = it.id;
      const can = S.stars >= it.price;
      const label = it.area ? (it.owned ? 'Play ▶' : '⭐ ' + it.price) : it.eq ? 'Equipped ✓' : it.owned ? 'Equip' : '⭐ ' + it.price;
      const cls = it.area ? (it.owned ? '' : can ? 'buy' : 'poor') : it.eq ? 'eq' : it.owned ? '' : can ? 'buy' : 'poor';
      el.innerHTML = `${shopTab === 'squish' && !it.owned ? '<span class="tagNew">Squishy!</span>' : ''}<canvas width="240" height="200"></canvas><div class="nm">${it.name}${it.sub ? '<br><small>' + it.sub + '</small>' : ''}</div><button class="act ${cls}">${label}</button>`;
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'); c.scale(2, 2); try { it.draw(c, 0.4); } catch (e) {}
      el.querySelector('button').onclick = () => shopAction(it);
      cv.onclick = () => { if (it.say) AU.say([['p', it.say]]); if (it.sound) AU.sfx(it.sound); };
      grid.appendChild(el);
    });
    $('#heroName').textContent = charName();
    if (!heroRaf) heroRaf = requestAnimationFrame(heroLoop);
  }
  function shopAction(it) {
    const kind = shopTab;
    if (!it.owned) {
      if (S.stars < it.price) { AU.sfx('oops'); AU.say([['p', 'need_stars']]); toast('Need ' + (it.price - S.stars) + ' more ⭐ — play levels to earn them!'); return; }
      S.stars -= it.price; S.owned[kind === 'squish' ? 'squish' : kind].push(it.id); AU.sfx('unlock'); confetti(80);
      if (kind === 'areas') { save(); AU.say([['p', 'bonus_open'], ['p', it.say]]); renderShop(); toast(it.name + ' is open! 🎉'); return; }
      AU.say([['p', 'unlocked']].concat(it.say ? [['p', it.say]] : []));
    } else if (kind === 'areas') { const b = D.BONUS.find(x => x.id === it.id); S.side = b.side; S.world[b.side] = worldsFor(b.side).indexOf(b); save(); show('map'); AU.say([['p', it.say]]); return; }
    else { AU.sfx('tap'); AU.say(it.say ? [['p', it.say]] : [['p', 'looking_good']]); }
    if (it.sound) AU.sfx(it.sound, .3);
    if (kind === 'pups') S.eq.char = 'pup:' + it.id; if (kind === 'squish') S.eq.char = 'sq:' + it.id; if (kind === 'hats') S.eq.hat = it.id; if (kind === 'trails') S.eq.trail = it.id;
    heroWoof = performance.now(); save(); renderShop();
  }
  let heroWoof = 0;
  function heroLoop(now) {
    if (cur !== 'shop') { heroRaf = 0; return; }
    const cv = $('#shopHero'), g = fitCanvas(cv), c = cv.getContext('2d'), t = now / 1000;
    c.setTransform(g.d, 0, 0, g.d, 0, 0); c.clearRect(0, 0, g.w, g.h);
    const s = Math.min(g.w / 300, g.h / 260), cx = g.w / 2, cy = g.h / 2 + 10 * s;
    c.save(); c.translate(cx, cy); c.scale(s, s);
    // cozy plush armchair
    A.rr(c, -120, -90, 240, 150, 50); A.P(c, '#ff8fb8', 6);
    A.rr(c, -100, -70, 200, 90, 36); A.P(c, '#ffb3d0', 4);
    A.rr(c, -140, -20, 60, 110, 28); A.P(c, '#ff7aa8', 6); A.rr(c, 80, -20, 60, 110, 28); A.P(c, '#ff7aa8', 6);
    A.rr(c, -95, 20, 190, 60, 26); A.P(c, '#ffc4dc', 6);
    A.rr(c, -110, 88, 20, 26, 6); A.P(c, '#9b6a3f', 4); A.rr(c, 90, 88, 20, 26, 6); A.P(c, '#9b6a3f', 4);
    c.fillStyle = 'rgba(255,255,255,.5)'; [[-60, -40], [0, -50], [60, -40]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 0, 6.28); c.fill(); });
    const ch = curChar(); c.save(); c.translate(ch.kind === 'sq' ? 0 : -14, ch.kind === 'sq' ? -12 : -2); c.scale(1.15, 1.15);
    A.drawChar(c, ch, t, { state: now - heroWoof < 900 ? 'woof' : 'sit', hat: S.eq.hat }); c.restore();
    if (now - heroWoof < 900) { c.font = '800 34px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = A.OL; c.fillStyle = '#ffcf3a'; c.strokeText(ch.kind === 'sq' ? 'Yay!' : 'WOOF!', 70, -110); c.fillText(ch.kind === 'sq' ? 'Yay!' : 'WOOF!', 70, -110); }
    c.restore();
    heroRaf = requestAnimationFrame(heroLoop);
  }
  // ---------------- settings ----------------
  function applySound() { AU.setOpts({ music: S.set.music, sfx: S.set.sfx, voice: S.set.voice }); $('#musicBtn').classList.toggle('off', !S.set.music); $('#pMusic').textContent = '🎵 Music: ' + (S.set.music ? 'On' : 'Off'); }
  function openSettings() {
    $('#sMusic').checked = !!S.set.music; $('#sSfx').checked = !!S.set.sfx; $('#sVoice').checked = !!S.set.voice; $('#sSpeed').value = String(S.set.speed); $('#sLetters').value = S.set.letterAudio;
    $('#sUnlock').textContent = S.unlockAll ? '🔒 Grown-ups: hold to re-lock levels' : '🔓 Grown-ups: hold to open all levels';
    $('#buildId').textContent = '(build ' + (window.APP_BUILD || 'dev') + ')';
    $('#setMenu').classList.remove('hidden');
  }
  // ---------------- wire up ----------------
  function bind() {
    $('#startBtn').onclick = () => { AU.unlock(); applySound(); AU.playMusic('happy'); AU.say([['p', 'welcome']]); show('map'); };
    $$('.tab').forEach(b => b.onclick = () => { S.side = b.dataset.side; save(); AU.sfx('tap'); AU.say([['p', S.side]]); renderMap(); });
    $('#wPrev').onclick = () => { if (S.world[S.side] > 0) { S.world[S.side]--; save(); AU.sfx('tap'); AU.say([['p', 'world_' + curWorld().id]]); renderMap(); } };
    $('#wNext').onclick = () => { if (S.world[S.side] < worldsFor(S.side).length - 1) { S.world[S.side]++; save(); AU.sfx('tap'); AU.say([['p', 'world_' + curWorld().id]]); renderMap(); } };
    $('#shopBtn').onclick = () => { AU.sfx('tap'); AU.say([['p', 'shop']]); show('shop'); };
    $('#shopBack').onclick = () => { AU.sfx('tap'); show('map'); };
    $$('.stab').forEach(b => b.onclick = () => { shopTab = b.dataset.tab; AU.sfx('tap'); renderShop(); });
    $('#musicBtn').onclick = () => { S.set.music = S.set.music ? 0 : 1; save(); applySound(); };
    $('#setBtn').onclick = openSettings;
    $('#sClose').onclick = () => { S.set.music = $('#sMusic').checked ? 1 : 0; S.set.sfx = $('#sSfx').checked ? 1 : 0; S.set.voice = $('#sVoice').checked ? 1 : 0; S.set.speed = +$('#sSpeed').value; S.set.letterAudio = $('#sLetters').value; save(); applySound(); $('#setMenu').classList.add('hidden'); if (cur === 'map') renderMap(); };
    let holdT = 0; const ub = $('#sUnlock');
    const startHold = e => { e.preventDefault(); ub.classList.add('holding'); holdT = setTimeout(() => { S.unlockAll = !S.unlockAll; save(); ub.classList.remove('holding'); AU.sfx('unlock'); toast(S.unlockAll ? 'All levels open 🔓' : 'Levels locked again 🔒'); openSettings(); }, 1800); };
    const endHold = () => { clearTimeout(holdT); ub.classList.remove('holding'); };
    ub.addEventListener('pointerdown', startHold); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => ub.addEventListener(n, endHold));
    $('#pauseBtn').onclick = () => { GM.pause(true); $('#pauseMenu').classList.remove('hidden'); };
    $('#pResume').onclick = () => { $('#pauseMenu').classList.add('hidden'); GM.pause(false); };
    $('#pRestart').onclick = () => { GM.stop(); if (playing) { S.resume = null; playLevel(playing.w, playing.i, true); } };
    $('#pMap').onclick = leaveGame;
    $('#pMusic').onclick = () => { S.set.music = S.set.music ? 0 : 1; save(); applySound(); };
    $('#sayBtn').onclick = () => GM.replayPrompt();
    $('#dAgain').onclick = () => { if (playing) playLevel(playing.w, playing.i, true); };
    $('#dMap').onclick = leaveGame;
    $('#dNext').onclick = () => { if (!playing) return leaveGame(); const { w, i } = playing; if (i < w.levels.length - 1) playLevel(w, i + 1, true); else leaveGame(); };
    window.addEventListener('resize', () => { if (cur === 'map') renderMap(); GM.resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); } });
    GM.bindInput();
  }
  load(); bind(); applySound();
  startRaf = requestAnimationFrame(startLoop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__dd = { S: () => S, save, load, show, renderMap, renderShop, playLevel, worldsFor, byId, GM, setTab: t => { shopTab = t; renderShop(); }, fresh: () => { S = fresh(); save(); } };
})();
