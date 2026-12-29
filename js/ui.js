/* Dog Dash UI: save, world map, Pup Shop, settings, level flow. No ads, no timers, no waiting. */
(function () {
  const D = window.DD_DATA, A = window.DDArt, AU = window.DDAudio, GM = window.DDGame;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const KEY = 'dogdash.save.v2', KEY_V1 = 'dogdash.save.v1', SAVE_V = 2;
  const ALL = D.READING.concat(D.MATH, D.GEOGRAPHY || [], D.BONUS, D.ENDLESS || [], D.FREEPLAY || []);
  const byId = id => ALL.find(w => w.id === id);
  const OLD_MAIN = { reading: ['r1', 'r2', 'r3', 'r4', 'r5'], math: ['m1', 'm2', 'm3', 'm4'] };
  const OLD_BONUS = { reading: 'b1', math: 'b2' };
  // ---------------- save ----------------
  function fresh() {
    const best = {}, plays = {}, mastery = {}, done = {}; ALL.forEach(w => { best[w.id] = w.levels.map(() => 0); plays[w.id] = w.levels.map(() => 0); done[w.id] = w.levels.map(() => false); mastery[w.id] = 0; });
    return { v: SAVE_V, stars: 0, earned: 0, best, plays, done, mastery, owned: { pups: ['golden'], squish: ['toastee'], hats: ['none'], trails: ['none'], areas: [] }, eq: { char: 'pup:golden', hat: 'none', trail: 'none' },
      side: 'reading', world: { reading: 0, math: 0, geography: 0 }, worldId: { reading: 'r1', math: 'm1', geography: 'g1' }, resume: null, set: { music: 1, musicVol: .7, sfx: 1, voice: 1, speed: 1, letterAudio: 'both', tipSeen: 0 }, unlockAll: false, seen: {} };
  }
  let S = fresh();
  // v1 -> v2 migration: keeps stars, items and mastery; "done" = any v1 finish; best now = red stars (0-3); stale resume cleared.
  function migrate(o) {
    const f = fresh(), v = +o.v || 1, num = x => (isFinite(+x) && +x > 0 ? Math.floor(+x) : 0), arr = x => Array.isArray(x) ? x : [];
    const n = f; n.stars = num(o.stars); n.earned = Math.max(num(o.earned), n.stars);
    ['pups', 'squish', 'hats', 'trails', 'areas'].forEach(k => { n.owned[k] = [...new Set(f.owned[k].concat(arr((o.owned || {})[k])))]; });
    n.eq = Object.assign(f.eq, o.eq || {}); n.set = Object.assign(f.set, o.set || {}); n.world = Object.assign(f.world, o.world || {});
    n.worldId = Object.assign(f.worldId, o.worldId || {});
    n.side = o.side === 'math' ? 'math' : o.side === 'geography' ? 'geography' : 'reading'; n.unlockAll = !!o.unlockAll; n.seen = o.seen || {};
    ['reading', 'math', 'geography'].forEach(side => {
      if (o.worldId && o.worldId[side] && byId(o.worldId[side])) { n.worldId[side] = o.worldId[side]; return; }
      const idx = Math.max(0, Math.floor(+((o.world || {})[side]) || 0)), main = OLD_MAIN[side] || (side === 'geography' ? (D.GEOGRAPHY || []).map(w => w.id) : []), bonus = OLD_BONUS[side];
      if (idx < main.length) n.worldId[side] = main[idx];
      else if (bonus && idx === main.length && n.owned.areas.includes(bonus)) n.worldId[side] = bonus;
      else n.worldId[side] = main[0] || (side === 'geography' ? 'g1' : side === 'math' ? 'm1' : 'r1');
    });
    ALL.forEach(w => {
      const ob = (o.best || {})[w.id] || [], op = (o.plays || {})[w.id] || [], od = (o.done || {})[w.id] || [];
      n.plays[w.id] = w.levels.map((_, i) => num(op[i]));
      n.done[w.id] = w.levels.map((_, i) => v >= 2 ? !!od[i] : num(ob[i]) > 0);
      n.best[w.id] = w.levels.map((_, i) => v >= 2 ? Math.min(3, num(ob[i])) : 0);
      n.mastery[w.id] = num((o.mastery || {})[w.id]);
    });
    const [ck, cid] = String(n.eq.char || '').split(':');
    if (!((ck === 'pup' && D.PUPS.some(p => p.id === cid)) || (ck === 'sq' && D.SQUISHIES.some(q => q.id === cid)))) n.eq.char = 'pup:golden';
    n.resume = v >= 2 ? validResume(o.resume) : null;
    n.v = SAVE_V; return n;
  }
  function validResume(r) { if (!r) return null; const w = byId(r.w), lv = w && w.levels[r.l]; if (!lv || !(r.r > 0) || r.r >= lv.rounds) return null; return { w: r.w, l: r.l, r: Math.floor(r.r), red: Math.max(0, Math.min(3, r.red | 0)) }; }
  function load() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY); let from = 'v2';
      if (!raw) { raw = localStorage.getItem(KEY_V1); from = 'v1'; }
      if (!raw) return;
      S = migrate(JSON.parse(raw)); window.__ddMigrated = from;
      save(); // persist padded worlds/levels and worldId without touching stars
    } catch (e) { try { if (raw) localStorage.setItem('dogdash.save.bak.' + Date.now(), raw); } catch (e2) {} S = fresh(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  // ---------------- helpers ----------------
  function worldsFor(side) {
    const main = side === 'reading' ? D.READING : side === 'math' ? D.MATH : (D.GEOGRAPHY || []);
    const endless = (D.ENDLESS || []).filter(w => w.side === side);
    const free = (D.FREEPLAY || []).filter(w => w.side === side);
    return main.concat(endless, free, D.BONUS.filter(b => b.side === side && S.owned.areas.includes(b.id)));
  }
  function syncWorldIndex(side) {
    const ws = worldsFor(side), id = (S.worldId && S.worldId[side]) || '';
    let idx = ws.findIndex(w => w.id === id);
    if (idx < 0) idx = Math.min(Math.max(0, S.world[side] || 0), ws.length - 1);
    S.world[side] = idx; S.worldId = S.worldId || { reading: 'r1', math: 'm1', geography: 'g1' }; S.worldId[side] = ws[idx].id;
    return idx;
  }
  function setWorld(side, idx) {
    const ws = worldsFor(side); idx = Math.max(0, Math.min(idx, ws.length - 1));
    S.world[side] = idx; S.worldId = S.worldId || {}; S.worldId[side] = ws[idx].id;
  }
  // v2: every world's first level is open from the start; finishing a level opens the next one in that world.
  function worldUnlocked(side, idx) { const w = worldsFor(side)[idx]; return !!w && (S.unlockAll || w.freeplay || !w.bonus || S.owned.areas.includes(w.id)); }
  function levelUnlocked(w, i) { return S.unlockAll || i === 0 || !!(S.done[w.id] && S.done[w.id][i - 1]); }
  function curChar() { const [k, id] = S.eq.char.split(':'); if (k === 'sq') { const q = D.SQUISHIES.find(s => s.id === id); return Object.assign({ kind: 'sq' }, q); } return D.PUPS.find(p => p.id === id) || D.PUPS[0]; }
  function charName() { return curChar().name; }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200); }
  function show(id) { $$('.screen').forEach(s => s.classList.toggle('show', s.id === id)); cur = id; if (id === 'map') { renderMap(); AU.playMusic(D.SONGS_FOR.map); } if (id === 'shop') { renderShop(); AU.playMusic(D.SONGS_FOR.shop); } if (id === 'album') { renderAlbum(); AU.playMusic(D.SONGS_FOR.shop); } checkRotate(); }
  let albumRaf = 0;
  function renderAlbum() {
    const grid = $('#albumGrid'); if (!grid) return; grid.innerHTML = '';
    const ownedN = D.SQUISHIES.filter(q => S.owned.squish.includes(q.id)).length;
    $('#albumCount').textContent = ownedN + ' / ' + D.SQUISHIES.length;
    D.SQUISHIES.forEach(q => {
      const owned = S.owned.squish.includes(q.id), el = document.createElement('div');
      el.className = 'item' + (owned ? '' : ' lockedSq'); el.dataset.id = q.id;
      const how = q.earn ? (q.earn.world ? 'Finish ' + ((byId(q.earn.world) || {}).name || q.earn.world) : q.earn.freeplay ? 'Play free play' : 'Boss stars') : (q.price ? 'Shop ⭐ ' + q.price : 'Starter friend');
      el.innerHTML = `<canvas width="240" height="200"></canvas><div class="nm">${owned ? q.name : '???'}<br><small>${owned ? how : 'Keep playing!'}</small></div>`;
      const cv = el.querySelector('canvas'), c = cv.getContext('2d'); c.scale(2, 2); c.translate(60, 52); c.scale(.62, .62); try { A.drawSquishy(c, q.id, 0.4, { state: 'idle' }); } catch (e) {}
      el.onclick = () => { if (owned) { AU.sfx(q.sound); AU.say([['p', 'sq_' + q.id]]); } else { AU.sfx('tap'); toast(how); } };
      grid.appendChild(el);
    });
  }
  // ---------------- force landscape ----------------
  let rotPaused = false, rotSaid = 0;
  function isPortrait() { try { return window.matchMedia('(orientation: portrait)').matches; } catch (e) { return innerHeight > innerWidth; } }
  function checkRotate() {
    const el = $('#rotate'); if (!el) return; const p = isPortrait();
    el.classList.toggle('show', p);
    if (p && cur === 'game' && !rotPaused) { rotPaused = true; GM.pause(true); }
    if (p && AU.AU.unlocked && performance.now() - rotSaid > 6000) { rotSaid = performance.now(); AU.say([['p', 'sideways']]); }
    if (!p && rotPaused) { rotPaused = false; if (cur === 'game' && $('#pauseMenu').classList.contains('hidden')) GM.pause(false); }
  }
  function lockLandscape() { try { const o = screen.orientation; if (o && o.lock) { const pr = o.lock('landscape'); if (pr && pr.catch) pr.catch(() => {}); } } catch (e) {} }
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
  function curWorld() { const ws = worldsFor(S.side); return ws[syncWorldIndex(S.side)]; }
  function layoutPath(n, portrait, compact) {
    const nodes = [];
    if (portrait) {
      const rows = Math.ceil(n / 2);
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 2), col = i % 2, leftFirst = row % 2 === 0;
        const y = rows === 1 ? .55 : .90 - row * (.72 / (rows - 1));
        const x = ((col === 0) === leftFirst) ? .26 : .72;
        nodes.push([x, y]);
      }
      return { nodes, portal: [.5, .10], cameos: CAMEO_P };
    }
    const cols = Math.max(1, Math.ceil(n / 2));
    const y0 = compact ? .22 : .36, y1 = compact ? .78 : .76;
    for (let i = 0; i < n; i++) {
      const row = i < cols ? 0 : 1, idx = row === 0 ? i : i - cols;
      const col = row === 0 ? idx : (Math.min(cols, n - cols) - 1 - idx);
      const x = cols === 1 ? .42 : .12 + col * (.70 / (cols - 1));
      nodes.push([x, row === 0 ? y0 : y1]);
    }
    const last = nodes[n - 1] || [.12, y1];
    return { nodes, portal: [Math.max(.045, last[0] - (compact ? .09 : .015)), compact ? .50 : .56], cameos: compact ? [[.50, .50], [.94, .50], [.30, .96], [.55, .96], [.80, .96]] : [[.50, .56], [.96, .56], [.28, .96], [.52, .96], [.76, .96]] };
  }
  function mapPoints(w, h, nLevels) {
    const portrait = w / h < .9, compact = !portrait && h < 520, lay = layoutPath(nLevels || 10, portrait, compact);
    const top = portrait ? 150 : compact ? 108 : 148, bottom = compact ? 28 : 46, ah = h - top - bottom;
    const P = ([x, y]) => [x * w, top + y * ah - (portrait || compact ? 0 : 20)];
    return { portrait, compact, nodes: lay.nodes.map(P), portal: P(lay.portal), cameos: lay.cameos.map(([x, y]) => [x * w, top + y * ah]) };
  }
  function renderMap() {
    const ws = worldsFor(S.side), idx = syncWorldIndex(S.side), w = ws[idx], open = worldUnlocked(S.side, idx);
    $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.side === S.side));
    $('#mapStars').textContent = S.stars;
    $('#wName').textContent = w.name;
    const kind = w.bonus ? 'Bonus World' : w.freeplay ? 'Free Play' : w.endless ? 'Star Circuit' : 'World ' + (idx + 1);
    $('#wSub').textContent = kind + ' · ' + w.title.replace('Bonus: ', '');
    const doneN = (S.done[w.id] || []).filter(Boolean).length, total = w.levels.length, m = S.mastery[w.id] || 0;
    const bd = $('#wBadge'); bd.textContent = (doneN >= total && m >= 10 ? '🏅 Mastered!' : '🏅 ' + doneN + '/' + total); bd.classList.toggle('gold', doneN >= total); bd.title = 'Levels finished in this world. Replay for stars and mastery!';
    $('#wPrev').disabled = idx === 0; $('#wNext').disabled = idx >= ws.length - 1;
    const finished = worldFinished(w);
    $('#wLocked').classList.toggle('hidden', finished || !open);
    $('#wLocked').textContent = '🔒 Finish every level to open the portal!';
    $('#musicBtn').classList.toggle('off', !S.set.music);
    const cv = $('#mapCanvas'), g = fitCanvas(cv); mapGeo = mapPoints(g.w, g.h, w.levels.length);
    const box = $('#mapNodes'); box.innerHTML = ''; box.classList.toggle('many', w.levels.length >= 9);
    let currentIdx = -1;
    w.levels.forEach((lv, i) => {
      const unlocked = open && levelUnlocked(w, i), b = S.best[w.id][i], dn = S.done[w.id][i];
      if (unlocked && !dn && currentIdx < 0) currentIdx = i;
      const el = document.createElement('button'); el.className = 'node' + (unlocked ? '' : ' locked') + (dn ? ' done' : ''); el.dataset.level = i; el.dataset.red = b;
      const [x, y] = mapGeo.nodes[i]; el.style.left = x + 'px'; el.style.top = y + 'px';
      el.innerHTML = unlocked ? `<span class="num">${i + 1}</span><span class="ico">${w.mode === 'math' || w.mode === 'number' ? '🦴' : w.mode === 'geo' ? '🌍' : '🎵'}</span><span class="stars red">${[0, 1, 2].map(k => `<i class="${k < b ? 'on' : 'e'}"></i>`).join('')}</span>` : '🔒';
      el.setAttribute('aria-label', 'Level ' + (i + 1));
      el.onclick = () => { if (!unlocked) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); AU.sfx('oops'); AU.say([['p', open ? 'locked_level' : 'locked_level']]); return; } AU.sfx('tap'); playLevel(w, i); };
      box.appendChild(el);
    });
    if (currentIdx < 0) { currentIdx = 0; for (let i = w.levels.length - 1; i >= 0; i--) if (open && levelUnlocked(w, i)) { currentIdx = i; break; } }
    mapGeo.current = currentIdx; const curEl = box.querySelector(`[data-level="${currentIdx}"]`); if (curEl && open) curEl.classList.add('current');
    const pEl = document.createElement('button'); pEl.className = 'portalHit'; pEl.setAttribute('aria-label', 'Portal to next world'); pEl.style.left = mapGeo.portal[0] + 'px'; pEl.style.top = mapGeo.portal[1] + 'px'; pEl.onclick = portalTap; box.appendChild(pEl);
    const ids = cameoIds(performance.now());
    mapGeo.cameos.forEach((pos, i) => { const e = document.createElement('button'); e.className = 'cameoHit'; e.dataset.slot = i; e.dataset.sq = ids[i]; e.style.left = pos[0] + 'px'; e.style.top = pos[1] + 'px'; e.onclick = () => { const id = cameoIds(performance.now())[i], q = D.SQUISHIES.find(s => s.id === id); cheer[id] = performance.now(); AU.sfx(q.sound); AU.say([['p', 'sq_' + q.id]]); }; box.appendChild(e); });
    if (!mapRaf) mapRaf = requestAnimationFrame(mapLoop);
  }
  // 5 map spots rotate through all the squishy friends (a new crew every 8 s)
  function cameoIds(now) { const n = D.SQUISHIES.length, base = Math.floor(now / 8000) * 5; return [0, 1, 2, 3, 4].map(k => D.SQUISHIES[(base + k) % n].id); }
  function worldFinished(w) { return S.unlockAll || (S.done[w.id] && w.levels.every((_, i) => S.done[w.id][i])); }
  function nextWorldOpen() {
    const ws = worldsFor(S.side), i = syncWorldIndex(S.side), w = ws[i];
    if (!worldFinished(w) && !S.unlockAll) return false;
    if (i < ws.length - 1) return worldUnlocked(S.side, i + 1);
    return true;
  }
  function portalTap() {
    const ws = worldsFor(S.side), i = syncWorldIndex(S.side), w = ws[i];
    if (!worldFinished(w)) { AU.sfx('oops'); AU.say([['p', 'portal_locked']]); toast('Finish every level to open the portal! 🔒'); return; }
    if (i < ws.length - 1 && worldUnlocked(S.side, i + 1)) { setWorld(S.side, i + 1); save(); AU.sfx('unlock'); confetti(60); AU.say([['p', 'world_' + ws[i + 1].id]]); renderMap(); return; }
    const loopId = S.side === 'reading' ? 'rE' : S.side === 'math' ? 'mE' : 'gE', loopIdx = ws.findIndex(x => x.id === loopId);
    if (loopIdx >= 0 && loopIdx !== i) { setWorld(S.side, loopIdx); save(); AU.sfx('unlock'); confetti(60); AU.say([['p', 'world_' + loopId]]); toast('Star Circuit is open — keep dashing! ⭐'); renderMap(); return; }
    AU.sfx('unlock'); toast('You finished this world! Play any level again for more stars ⭐');
  }
  function mapLoop(now) {
    if (cur !== 'map') { mapRaf = 0; return; }
    const cv = $('#mapCanvas'), g = fitCanvas(cv), c = cv.getContext('2d'), t = now / 1000, w = curWorld(), open = worldUnlocked(S.side, syncWorldIndex(S.side));
    if (!mapGeo || Math.abs(mapGeo.w - g.w) > 1 || Math.abs(mapGeo.h - g.h) > 1 || (mapGeo.nodes && mapGeo.nodes.length !== w.levels.length)) { mapGeo = Object.assign(mapPoints(g.w, g.h, w.levels.length), { w: g.w, h: g.h, current: mapGeo ? mapGeo.current : 0 }); renderMapPositions(); }
    c.setTransform(g.d, 0, 0, g.d, 0, 0);
    A.drawScene(c, w.theme, g.w, g.h, 0, t, g.h - 40);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, g.w, g.h);
    // winding path
    const pts = mapGeo.nodes.concat([mapGeo.portal]);
    const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; c.quadraticCurveTo(x0, y0, mx, my); c.quadraticCurveTo(x1, y1, x1, y1); } };
    path(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = A.OL; c.stroke(); c.lineWidth = 22; c.strokeStyle = '#fff4d6'; c.stroke();
    c.setLineDash([2, 22]); c.lineWidth = 9; c.strokeStyle = '#ffcf3a'; c.stroke(); c.setLineDash([]);
    A.drawPortal(c, mapGeo.portal[0], mapGeo.portal[1], 46, t, !nextWorldOpen());
    // squishy cameos (cheering)
    const cids = cameoIds(now); $$('.cameoHit').forEach((e, i) => { if (e.dataset.sq !== cids[i]) { e.dataset.sq = cids[i]; } });
    cids.forEach((id, i) => {
      const q = D.SQUISHIES.find(s => s.id === id), [x, y] = mapGeo.cameos[i], ch = cheer[q.id] && now - cheer[q.id] < 1200, owned = S.owned.squish.includes(q.id);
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
    const rs = validResume(S.resume), useRs = !restart && rs && rs.w === w.id && rs.l === i;
    const fromRound = useRs ? rs.r : 0, red = useRs ? rs.red : 0;
    playing = { w, i };
    S.resume = fromRound ? { w: w.id, l: i, r: fromRound, red } : null; save();
    show('game');
    $('#pauseMenu').classList.add('hidden'); $('#doneMenu').classList.add('hidden');
    requestAnimationFrame(() => { GM.start(w, i, { char: curChar(), hat: S.eq.hat, trail: S.eq.trail, speed: +S.set.speed || 1, opts: { letterAudio: S.set.letterAudio, tipSeen: S.set.tipSeen }, fromRound, red, cameoPool: D.SQUISHIES.map(q => q.id) }); rotPaused = false; checkRotate(); });
    if (fromRound) toast('Back at checkpoint ' + fromRound + '! 🚩');
  }
  function stopLoops() { cancelAnimationFrame(mapRaf); mapRaf = 0; }
  GM.hooks.onCheckpoint = (r, red) => { if (playing) { S.resume = r ? validResume({ w: playing.w.id, l: playing.i, r, red }) : null; save(); } };
  GM.hooks.onComplete = res => {
    const w = res.world, i = res.lvIdx, red = Math.max(0, Math.min(3, res.red | 0)), nextNew = i < w.levels.length - 1 && !S.done[w.id][i];
    const bonus = red * 3 + (res.perfect ? 3 : 0), total = res.stars + bonus;
    S.stars += total; S.earned += total; S.plays[w.id][i]++;
    S.done[w.id][i] = true; S.best[w.id][i] = Math.max(S.best[w.id][i] || 0, red);
    if (res.perfect) S.mastery[w.id]++;
    S.set.tipSeen = 1; S.resume = null; save();
    const notes = [];
    if (res.perfect && S.mastery[w.id] === 10) notes.push('🏅 Mastery badge for ' + w.name + '!');
    if (nextNew) notes.push('🔓 Level ' + (i + 2) + ' is open!');
    const gift = grantSquishies(w, i, red);
    if (gift) notes.push('🧸 ' + gift.name + ' joined your collection!');
    const ds = $('#doneStars'); ds.innerHTML = [0, 1, 2].map(k => `<i class="${k < red ? 'on' : 'e'}" style="animation-delay:${.2 + k * .25}s"></i>`).join(''); ds.dataset.red = red;
    $('#doneEarn').textContent = '+' + total + ' ⭐  (' + res.stars + ' caught + ' + bonus + ' bonus)';
    $('#doneNote').textContent = notes.join(' ');
    $('#doneTitle').textContent = red === 3 ? 'All 3 Red Stars!' : res.perfect ? 'Perfect Run!' : 'Level Complete!';
    $('#dNext').textContent = i < w.levels.length - 1 ? 'Next ▶' : 'Map ▶';
    $('#doneMenu').classList.remove('hidden');
    doneCameo = { id: D.SQUISHIES[Math.floor(Math.random() * D.SQUISHIES.length)].id, t0: performance.now() };
    if (!doneRaf) doneRaf = requestAnimationFrame(doneLoop);
    confetti(120); AU.sfx('win');
    const q = D.SQUISHIES.find(s => s.id === doneCameo.id); AU.sfx(q.sound, .9);
    AU.playMusic(D.SONGS_FOR.done);
    AU.say([['p', red === 3 ? 'red_all' : red === 2 ? 'red_two' : 'level_done']].concat(res.perfect ? [['p', 'perfect']] : [], res.perfect && S.mastery[w.id] === 10 ? [['p', 'badge']] : []));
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
  function grantSquishies(w, i, red) {
    let got = null;
    D.SQUISHIES.forEach(q => {
      if (!q.earn || S.owned.squish.includes(q.id)) return;
      const e = q.earn, worldDone = S.done[w.id] && w.levels.every((_, k) => S.done[w.id][k]);
      const ok = (e.world && e.world === w.id && worldDone) || (e.freeplay && e.freeplay === w.id && S.plays[w.id][i] >= 1) || (e.boss && e.boss === w.id && i === w.levels.length - 1 && red === 3);
      if (ok) { S.owned.squish.push(q.id); got = q; }
    });
    if (got) { save(); AU.sfx('unlock'); AU.say([['p', 'squish_gift'], ['p', 'sq_' + got.id]]); }
    return got;
  }
  function leaveGame() { GM.stop(); AU.stopVoice(); $('#pauseMenu').classList.add('hidden'); $('#doneMenu').classList.add('hidden'); show('map'); }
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
    else if (id === 'bones') { c.font = '22px system-ui'; for (let i = 0; i < 4; i++) c.fillText('🦴', 6 + i * 20, 58); }
    else if (id === 'hearts') { c.font = '22px system-ui'; for (let i = 0; i < 4; i++) c.fillText('💖', 6 + i * 20, 58); }
    else if (id === 'bubbles') { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(10 + i * 12, 48 + Math.sin(i) * 8, 6, 0, 6.28); c.strokeStyle = '#4ab8ff'; c.lineWidth = 2; c.stroke(); } }
    else if (id === 'confetti') { ['#ff6fa8', '#ffd23a', '#4ab8ff', '#5be37a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(8 + i * 18, 40 + (i % 2) * 10, 10, 6); }); }
    else if (id === 'firefly') { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff38a' : '#b8ff6a'; c.beginPath(); c.arc(8 + i * 9, 50 + Math.sin(i * 1.4) * 10, 3, 0, 6.28); c.fill(); } }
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
    } else if (kind === 'areas') { const b = D.BONUS.find(x => x.id === it.id); S.side = b.side; setWorld(b.side, worldsFor(b.side).indexOf(b)); save(); show('map'); AU.say([['p', it.say]]); return; }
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
  function applySound() { AU.setOpts({ music: S.set.music, musicVol: S.set.musicVol == null ? .7 : +S.set.musicVol, sfx: S.set.sfx, voice: S.set.voice }); $('#musicBtn').classList.toggle('off', !S.set.music); $('#pMusic').textContent = '🎵 Music: ' + (S.set.music ? 'On' : 'Off'); }
  function openSettings() {
    $('#sMusic').checked = !!S.set.music; $('#sSfx').checked = !!S.set.sfx; $('#sVoice').checked = !!S.set.voice; $('#sSpeed').value = String(S.set.speed); $('#sVol').value = String(Math.round((S.set.musicVol == null ? .7 : S.set.musicVol) * 100)); $('#sLetters').value = S.set.letterAudio;
    $('#sUnlock').textContent = S.unlockAll ? '🔒 Grown-ups: hold to re-lock levels' : '🔓 Grown-ups: hold to open all levels';
    $('#buildId').textContent = '(build ' + (window.APP_BUILD || 'dev') + ')';
    $('#setMenu').classList.remove('hidden');
  }
  // ---------------- wire up ----------------
  function bind() {
    $('#startBtn').onclick = () => { AU.unlock(); applySound(); lockLandscape(); AU.say([['p', 'welcome']]); show('map'); };
    $('#sVol').addEventListener('input', () => { S.set.musicVol = +$('#sVol').value / 100; applySound(); });
    $('#restartBtn').onclick = () => { AU.sfx('tap'); GM.stop(); if (playing) { S.resume = null; save(); playLevel(playing.w, playing.i, true); } };
    try { window.matchMedia('(orientation: portrait)').addEventListener('change', checkRotate); } catch (e) {}
    window.addEventListener('orientationchange', () => setTimeout(checkRotate, 50));
    $$('.tab').forEach(b => b.onclick = () => { S.side = b.dataset.side; save(); AU.sfx('tap'); AU.say([['p', S.side]]); renderMap(); });
    $('#wPrev').onclick = () => { const i = syncWorldIndex(S.side); if (i > 0) { setWorld(S.side, i - 1); save(); AU.sfx('tap'); AU.say([['p', 'world_' + curWorld().id]]); renderMap(); } };
    $('#wNext').onclick = () => { const i = syncWorldIndex(S.side); if (i < worldsFor(S.side).length - 1) { setWorld(S.side, i + 1); save(); AU.sfx('tap'); AU.say([['p', 'world_' + curWorld().id]]); renderMap(); } };
    $('#shopBtn').onclick = () => { AU.sfx('tap'); AU.say([['p', 'shop']]); show('shop'); };
    $('#shopBack').onclick = () => { AU.sfx('tap'); show('map'); };
    $('#albumBtn').onclick = () => { AU.sfx('tap'); show('album'); };
    $('#albumBack').onclick = () => { AU.sfx('tap'); show('map'); };
    $$('.stab').forEach(b => b.onclick = () => { shopTab = b.dataset.tab; AU.sfx('tap'); renderShop(); });
    $('#musicBtn').onclick = () => { S.set.music = S.set.music ? 0 : 1; save(); applySound(); };
    $('#setBtn').onclick = openSettings;
    $('#sClose').onclick = () => { S.set.music = $('#sMusic').checked ? 1 : 0; S.set.sfx = $('#sSfx').checked ? 1 : 0; S.set.voice = $('#sVoice').checked ? 1 : 0; S.set.speed = +$('#sSpeed').value; S.set.musicVol = +$('#sVol').value / 100; S.set.letterAudio = $('#sLetters').value; save(); applySound(); $('#setMenu').classList.add('hidden'); if (cur === 'map') renderMap(); };
    let holdT = 0; const ub = $('#sUnlock');
    const startHold = e => { e.preventDefault(); ub.classList.add('holding'); holdT = setTimeout(() => { S.unlockAll = !S.unlockAll; save(); ub.classList.remove('holding'); AU.sfx('unlock'); toast(S.unlockAll ? 'All levels open 🔓' : 'Levels locked again 🔒'); openSettings(); }, 1800); };
    const endHold = () => { clearTimeout(holdT); ub.classList.remove('holding'); };
    ub.addEventListener('pointerdown', startHold); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => ub.addEventListener(n, endHold));
    $('#pauseBtn').onclick = () => { GM.pause(true); $('#pauseMenu').classList.remove('hidden'); };
    $('#pResume').onclick = () => { $('#pauseMenu').classList.add('hidden'); if (!rotPaused) GM.pause(false); };
    $('#pRestart').onclick = () => { GM.stop(); if (playing) { S.resume = null; playLevel(playing.w, playing.i, true); } };
    $('#pMap').onclick = leaveGame;
    $('#pMusic').onclick = () => { S.set.music = S.set.music ? 0 : 1; save(); applySound(); };
    $('#sayBtn').onclick = () => GM.replayPrompt();
    $('#hudTarget').addEventListener('click', () => { const cv = document.querySelector('#hudTarget canvas.tgGeo.speak'); if (cv) GM.replayPrompt(); });
    $('#dAgain').onclick = () => { if (playing) playLevel(playing.w, playing.i, true); };
    $('#dMap').onclick = leaveGame;
    $('#dNext').onclick = () => { if (!playing) return leaveGame(); const { w, i } = playing; if (i < w.levels.length - 1) playLevel(w, i + 1, true); else leaveGame(); };
    window.addEventListener('resize', () => { checkRotate(); if (cur === 'map') renderMap(); GM.resize(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); } });
    GM.bindInput();
  }
  load(); bind(); applySound(); checkRotate();
  startRaf = requestAnimationFrame(startLoop);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__dd = { S: () => S, save, load, show, renderMap, renderShop, renderAlbum, playLevel, worldsFor, byId, GM, setTab: t => { shopTab = t; renderShop(); }, fresh: () => { S = fresh(); save(); }, migrate, validResume, worldUnlocked, levelUnlocked, worldFinished, cameoIds, checkRotate, KEY, setWorld, syncWorldIndex, grantSquishies };
})();
