/* Dog Dash runner: smooth up/down steering, catch the right bubble, checkpoints, stars, gentle obstacles. */
(function () {
  const D = window.DD_DATA, A = window.DDArt, AU = window.DDAudio;
  const H = 600, GROUND = H - 64, TOP = 150, BOT = GROUND - 46;
  let cv, c, W = 800, scale = 1, dpr = 1, G = null, raf = 0, last = 0, hooks = {};
  const keys = {};
  const T = { auto: false, fast: false, timeScale: 1 };
  const COLORS = ['#ff6fa8', '#4ab8ff', '#9b6bff', '#ffa53b', '#36c98a', '#ff5b5b', '#2fc7d6'];
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function $(s) { return document.querySelector(s); }
  function resize() {
    if (!cv) return; const r = cv.getBoundingClientRect(); if (!r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    scale = r.height / H; W = r.width / scale;
  }
  // ---------------- rounds ----------------
  function fill(items, n) { let out = []; while (out.length < n) out = out.concat(shuffle(items)); return out.slice(0, n); }
  function buildRounds(world, lv) {
    const m = world.mode, n = lv.rounds;
    if (m === 'letter') return fill(lv.items, n).map(l => ({ type: 'letter', l, seq: [l, l, l] }));
    if (m === 'word') return fill(lv.items, n).map(w => ({ type: 'word', word: w, seq: w.split('') }));
    if (m === 'sentence') return fill(lv.items, n).map(s => ({ type: 'sentence', text: s, seq: D.sentWords(s) }));
    if (m === 'mix') { const ss = fill(lv.items, Math.ceil(n / 2)), sw = fill(lv.sight, Math.floor(n / 2)), r = []; for (let i = 0; i < n; i++) r.push(i % 2 === 0 ? { type: 'sentence', text: ss[i / 2], seq: D.sentWords(ss[i / 2]) } : { type: 'sight', word: sw[(i - 1) / 2], seq: [sw[(i - 1) / 2], sw[(i - 1) / 2]] }); return r; }
    if (m === 'number') return fill(lv.items, n).map(k => ({ type: 'number', n: k, seq: [k, k] }));
    if (m === 'math') return fill(lv.items, n).map(([op, a, b]) => ({ type: 'math', op, a, b, ans: op === '+' ? a + b : a - b, seq: [op === '+' ? a + b : a - b] }));
    return [];
  }
  function choicesFor(world, lvIdx, lv) { if (lv.choices) return lv.choices; if ((world.id === 'r1' || world.id === 'm1') && lvIdx < 2) return 2; return 3; }
  function distractors(r, target, k) {
    const out = new Set(), lv = G.lv;
    const add = v => { if (out.size < k && String(v).toLowerCase() !== String(target).toLowerCase()) out.add(v); };
    let pool = [];
    if (r.type === 'letter') { pool = shuffle(lv.items.length > 3 ? lv.items : D.LETTERS); pool = pool.concat(shuffle(D.LETTERS)); }
    else if (r.type === 'word') { pool = shuffle([].concat(...lv.items.map(w => w.split('')))).concat(shuffle(D.LETTERS)); }
    else if (r.type === 'sentence') { pool = shuffle(r.seq.slice(r.step + 1)).concat(shuffle(D.SIGHT.map(s => s.toUpperCase()))); }
    else if (r.type === 'sight') { pool = shuffle(lv.sight || D.SIGHT).concat(shuffle(D.SIGHT)); }
    else if (r.type === 'number' || r.type === 'math') { const lo = r.type === 'number' ? Math.min(...lv.items) : 0, hi = r.type === 'number' ? Math.max(...lv.items) : 20; for (let d = 1; d < 6; d++) { pool.push(target + d, target - d); } pool = shuffle(pool.slice(0, 6)).concat(pool.slice(6)).filter(v => v >= lo && v <= hi); for (let v = lo; v <= hi; v++) pool.push(v); }
    pool.forEach(add);
    return [...out];
  }
  function stepLabel(r, v) {
    if (r.type === 'letter') return G.lv.lower ? v : v.toUpperCase();
    if (r.type === 'word') return v.toUpperCase();
    if (r.type === 'sight') return v;
    return String(v);
  }
  // ---------------- audio cues ----------------
  const letterAudio = l => (G.opts.letterAudio === 'names' ? [['ln', l]] : G.opts.letterAudio === 'sounds' ? [['ls', l]] : [['ln', l], ['ls', l]]);
  function promptItems(r) {
    if (r.type === 'letter') return [['p', 'catch_letter']].concat(letterAudio(r.l));
    if (r.type === 'word') return [['p', 'spell'], ['w', r.word]];
    if (r.type === 'sentence') return [['p', 'build'], ['s', r.text]];
    if (r.type === 'sight') return [['p', 'find_word'], ['w', r.word]];
    if (r.type === 'number') return [['p', 'catch_number'], ['n', r.n]];
    if (r.type === 'math') return [['p', 'what_is'], ['n', r.a], ['p', r.op === '+' ? 'plus' : 'minus'], ['n', r.b]];
    return [];
  }
  function catchItems(r, v) {
    if (r.type === 'letter') return letterAudio(v);
    if (r.type === 'word') return G.world.id === 'r2' ? [['ls', v]] : [['ln', v]];
    if (r.type === 'sentence' || r.type === 'sight') return [['w', v]];
    if (r.type === 'number' || r.type === 'math') return [['n', v]];
    return [];
  }
  function doneItems(r) {
    const pr = ['p', 'praise_' + rnd(6)];
    if (r.type === 'letter') return [['ln', r.l], ['p', 'says']].concat([['ls', r.l]], [pr]);
    if (r.type === 'word') return [['w', r.word], pr];
    if (r.type === 'sentence') return [['s', r.text], pr];
    if (r.type === 'sight') return [['w', r.word], pr];
    if (r.type === 'number') return [['n', r.n], pr];
    if (r.type === 'math') return [['n', r.a], ['p', r.op === '+' ? 'plus' : 'minus'], ['n', r.b], ['p', 'equals'], ['n', r.ans], pr];
    return [pr];
  }
  function preloadLevel() { const it = []; G.rounds.forEach(r => { it.push(...promptItems(r), ...doneItems(r)); r.seq.forEach(v => it.push(...catchItems(r, v))); }); ['oops_0', 'oops_1', 'oops_2', 'bonk', 'level_done'].forEach(p => it.push(['p', p])); for (let i = 0; i < 6; i++) it.push(['p', 'praise_' + i]); AU.preload(it); }
  function hold(promise, maxMs) { G.hold++; const my = G; let done = false; const rel = () => { if (done) return; done = true; if (G === my) G.hold = Math.max(0, G.hold - 1); }; promise.then(rel, rel); setTimeout(rel, T.fast ? 50 : maxMs); }
  // ---------------- start / stop ----------------
  function start(world, lvIdx, o) {
    o = o || {}; cv = $('#gameCanvas'); c = cv.getContext('2d'); resize();
    const lv = world.levels[lvIdx];
    G = { world, lv, lvIdx, opts: o.opts || {}, rounds: buildRounds(world, lv), round: o.fromRound || 0, t: 0, dist: 0, nextWave: 380, waveId: 0, ents: [], parts: [], pops: [],
      pup: { y: (TOP + BOT) / 2, ty: (TOP + BOT) / 2, woof: 0, hurt: 0, shake: 0, hist: [] }, stars: 0, mistakes: 0, combo: 0, hold: 0, ended: false, char: o.char, hat: o.hat, trail: o.trail,
      checkpoint: o.fromRound || 0, choices: choicesFor(world, lvIdx, lv), speed: 150 * (world.speed || 1) * (o.speed || 1) * (1 + lvIdx * .025), cameo: null, trailT: 0, bonks: 0, respawns: 0 };
    G.rounds.forEach(r => r.step = 0);
    preloadLevel();
    AU.playMusic((A.THEMES[world.theme] || {}).song || 'happy');
    announce(true);
    hud();
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (G) G.ended = true; }
  function cur() { return G && G.rounds[G.round]; }
  function announce(first) { const r = cur(); if (!r) return; hold(AU.say((first ? [['p', 'ready']] : []).concat(promptItems(r))), 4500); hud(); }
  // ---------------- spawning ----------------
  function lanes(n) { const ys = []; for (let i = 0; i < n; i++) ys.push(n === 1 ? (TOP + BOT) / 2 : TOP + (BOT - TOP) * i / (n - 1)); return ys; }
  function spawnWave() {
    const r = cur(); if (!r) return;
    const target = r.seq[r.step], n = G.choices, ds = distractors(r, target, n - 1), vals = shuffle([target].concat(ds)), ys = lanes(vals.length), id = ++G.waveId;
    const isWord = r.type === 'sentence' || r.type === 'sight';
    vals.forEach((v, i) => {
      const label = stepLabel(r, v), w = isWord ? Math.max(84, label.length * 25 + 40) : 0;
      G.ents.push({ k: 'bub', wave: id, x: W + 70 + (isWord ? w / 2 : 0), y: ys[i], r: isWord ? 32 : 40, w, v, label, ok: String(v) === String(target), col: COLORS[(id + i) % COLORS.length],
        dots: (r.type === 'number' && G.lv.dots) ? v : 0, ph: Math.random() * 6 });
    });
  }
  function spawnStars() {
    const n = 3 + rnd(3), y0 = TOP + rnd(BOT - TOP), amp = 40 + rnd(40), dir = Math.random() < .5 ? -1 : 1;
    for (let i = 0; i < n; i++) { const y = Math.max(TOP - 30, Math.min(BOT + 20, y0 + dir * Math.sin(i / (n - 1) * Math.PI) * amp)); G.ents.push({ k: 'star', x: W + 40 + i * 46, y, r: 18 }); }
  }
  function obstacleKinds() {
    const th = G.world.theme, lvl = G.world.obstacles || 0;
    const soft = { living: ['block', 'ball'], city: ['ball', 'puff'], clouds: ['puff'], snow: ['snow'], candy: ['gum'], island: ['ball'], playground: ['ball'] }[th] || ['ball'];
    return lvl >= 2 ? soft.concat(['bee']) : soft;
  }
  function spawnObstacle() {
    if (!G.world.obstacles || T.auto) return;
    const kind = pick(obstacleKinds()), y = TOP + 20 + rnd(BOT - TOP - 40);
    G.ents.push({ k: 'obs', kind, x: W + 60, y, r: kind === 'bee' ? 26 : 28, vy: 0, bonk: kind === 'bee', base: y });
  }
  // ---------------- update ----------------
  const PUPX = () => Math.max(90, Math.min(W * .22, 230));
  function update(dt) {
    G.t += dt; const v = G.speed, P = G.pup, px = PUPX();
    // input
    if (keys.up) P.ty -= 520 * dt; if (keys.down) P.ty += 520 * dt;
    if (T.auto) { const tgt = G.ents.filter(e => e.k === 'bub' && e.ok && !e.gone && e.x > px - 10).sort((a, b) => a.x - b.x)[0]; if (tgt) P.ty = tgt.y; }
    P.ty = Math.max(TOP - 40, Math.min(BOT + 24, P.ty));
    P.y += (P.ty - P.y) * Math.min(1, dt * 9);
    P.woof = Math.max(0, P.woof - dt); P.hurt = Math.max(0, P.hurt - dt); P.shake = Math.max(0, P.shake - dt);
    P.hist.unshift(P.y); if (P.hist.length > 40) P.hist.pop();
    G.dist += v * dt;
    const r = cur();
    if (r && !G.hold && G.dist >= G.nextWave && !G.ents.some(e => e.k === 'bub' && !e.gone)) {
      spawnWave(); G.nextWave = G.dist + 470;
      G.midAt = G.dist + 235; G.midDone = false;
    }
    if (G.midAt && !G.midDone && G.dist >= G.midAt) { G.midDone = true; if (G.world.obstacles && Math.random() < .55) spawnObstacle(); else spawnStars(); }
    // trail
    G.trailT -= dt; if (G.trailT <= 0) { G.trailT = .06; trailParticle(px - 40, P.y + 10); }
    const hx = px + 12, hy = P.y - 6, hr = 40;
    let missedWave = 0;
    for (const e of G.ents) {
      if (e.k === 'obs') { e.x -= (v + 30) * dt; if (e.kind === 'bee') e.y = e.base + Math.sin(G.t * 3 + e.x * .01) * 30; e.y += e.vy * dt; e.vy *= .96; }
      else e.x -= v * dt;
      if (e.gone) { e.fade = (e.fade || 0) + dt; continue; }
      if (e.k === 'flag' && !e.passed && e.x < px) { e.passed = true; AU.sfx('checkpoint'); pop('Checkpoint!', px + 30, TOP - 40, '#5be37a'); }
      if (e.k === 'bub') {
        const dx = Math.max(0, Math.abs(e.x - hx) - (e.w ? e.w / 2 - e.r : 0)), dy = e.y - hy;
        if (dx * dx + dy * dy < (e.r + hr - 8) ** 2) { onCatch(e); continue; }
        if (e.ok && e.x + (e.w ? e.w / 2 : e.r) < px - 50) missedWave = e.wave;
      }
      if (e.k === 'star' && Math.hypot(e.x - hx, e.y - hy) < e.r + hr) { e.gone = true; G.stars++; AU.sfx('star'); sparkle(e.x, e.y, '#ffd23a', 6); hudStars(); }
      if (e.k === 'obs' && P.hurt <= 0 && Math.hypot(e.x - hx, e.y - hy) < e.r + hr - 10) {
        if (e.bonk) bonk(); else { P.ty += (P.y < e.y ? -1 : 1) * 110; e.vy = (P.y < e.y ? 1 : -1) * 240; P.hurt = .4; AU.sfx('boing'); pop('Boing!', px, P.y - 70, '#4ab8ff'); }
      }
    }
    if (missedWave) {
      G.ents.forEach(e => { if (e.k === 'bub' && e.wave === missedWave) e.gone = true; });
      G.combo = 0; const rr = cur(); if (rr && !G.hold) AU.say(rr.type === 'math' ? promptItems(rr) : [['p', 'again']].concat(catchItems(rr, rr.seq[rr.step])));
    }
    G.ents = G.ents.filter(e => e.x > -260 && !(e.gone && e.fade > .5));
    for (const p of G.parts) { p.x += (p.vx - (p.fixed ? v : 0)) * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.life -= dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt; }
    G.parts = G.parts.filter(p => p.life > 0);
    for (const p of G.pops) { p.y -= 40 * dt; p.life -= dt; }
    G.pops = G.pops.filter(p => p.life > 0);
    if (G.cameo) { G.cameo.t += dt; if (G.cameo.t > 2.2) G.cameo = null; }
    if (G.finishing && !G.hold && !G.ended) finish();
  }
  function onCatch(e) {
    const r = cur(), P = G.pup, px = PUPX();
    e.gone = true;
    if (!r) return;
    if (!e.ok) {
      G.mistakes++; G.combo = 0; P.shake = .35; AU.sfx('oops'); AU.say([['p', 'oops_' + rnd(3)]]);
      sparkle(e.x, e.y, '#bbb', 8); pop('Oops!', e.x, e.y - 50, '#ff7a9a'); return;
    }
    // correct
    G.ents.forEach(o => { if (o.k === 'bub' && o.wave === e.wave) o.gone = true; });
    r.step++; G.combo++; P.woof = .7; G.stars++;
    bark(); AU.sfx('catch'); sparkle(e.x, e.y, e.col, 14); notes(px + 40, P.y - 60);
    pop('WOOF!', px + 60, P.y - 80, '#ff8a3a');
    if (G.combo > 0 && G.combo % 3 === 0) { G.stars += 2; AU.sfx('combo', .15); pop('Combo x' + G.combo + '! +2⭐', W / 2, TOP - 10, '#ffb800'); }
    G.nextWave = Math.min(G.nextWave, G.dist + 300);
    if (r.step >= r.seq.length) roundDone(r); else { AU.say(catchItems(r, e.v)); }
    hud(); hudStars();
  }
  function roundDone(r) {
    const bonus = r.type === 'sentence' ? 5 : r.type === 'letter' || r.type === 'number' || r.type === 'sight' ? 2 : 3;
    G.stars += bonus; pop('+' + bonus + '⭐', PUPX() + 40, G.pup.y - 110, '#ffb800');
    confetti(40); AU.sfx('win', .1);
    G.cameo = { id: pick(D.SQUISHIES).id, t: 0, side: Math.random() < .5 ? 0 : 1 }; AU.sfx(D.SQUISHIES.find(q => q.id === G.cameo.id).sound, .5);
    const items = r.type === 'word' || r.type === 'letter' || r.type === 'sight' || r.type === 'number' ? catchItems(r, r.seq[r.seq.length - 1]).concat(doneItems(r)) : doneItems(r);
    hold(AU.say(items, { gap: r.type === 'math' ? 40 : 90 }), 7000);
    G.round++; G.checkpoint = G.round;
    G.ents.push({ k: 'flag', x: W + 40, y: GROUND + 6 });
    if (hooks.onCheckpoint) hooks.onCheckpoint(G.round);
    hudStars();
    if (G.round >= G.rounds.length) { G.finishing = true; return; }
    setTimeout(() => { if (G && !G.ended && !G.finishing) waitHoldThen(() => announce(false)); }, 50);
  }
  function waitHoldThen(fn) { const my = G; const tick = () => { if (G !== my || G.ended) return; if (!G.hold) fn(); else setTimeout(tick, 80); }; tick(); }
  function bonk() {
    const P = G.pup; G.bonks++; G.respawns++;
    const r = cur(); if (r) r.step = 0;
    G.ents = G.ents.filter(e => e.k === 'flag'); P.hurt = 1.6; P.ty = P.y = (TOP + BOT) / 2; G.combo = 0;
    G.nextWave = G.dist + 200; AU.sfx('boing'); sparkle(PUPX(), P.y, '#fff', 16); pop('Back to checkpoint!', W / 2, TOP, '#9b6bff');
    AU.say([['p', 'bonk']].concat(r ? promptItems(r) : []));
    hud();
  }
  function finish() {
    G.ended = true; cancelAnimationFrame(raf); raf = 0;
    const rating = G.mistakes <= 1 ? 3 : G.mistakes <= 4 ? 2 : 1;
    if (hooks.onComplete) hooks.onComplete({ stars: G.stars, rating, mistakes: G.mistakes, world: G.world, lvIdx: G.lvIdx });
  }
  // ---------------- fx ----------------
  function bark() {
    const ch = G.char || {}; if (ch.kind === 'sq') { const q = D.SQUISHIES.find(s => s.id === ch.id); AU.sfx(q ? q.sound : 'squeak'); } else AU.sfx(ch.bark || pick(['woof', 'arf', 'yip']));
  }
  function sparkle(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 80 + Math.random() * 180; G.parts.push({ t: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .5 + Math.random() * .3, col, sz: 3 + Math.random() * 4 }); } }
  function notes(x, y) { for (let i = 0; i < 3; i++) G.parts.push({ t: 'note', x: x + i * 14, y, vx: 30 + i * 20, vy: -60 - i * 20, life: 1.1, txt: i % 2 ? '♫' : '♪', col: ['#ff6fa8', '#9b6bff', '#4ab8ff'][i] }); }
  function confetti(n) { const cols = ['#ff6fa8', '#ffd23a', '#4ab8ff', '#5be37a', '#b88cff', '#ff8a3a']; for (let i = 0; i < n; i++) G.parts.push({ t: 'conf', x: Math.random() * W, y: -10 - Math.random() * 80, vx: (Math.random() - .5) * 80, vy: 80 + Math.random() * 120, g: 60, life: 2.4, col: pick(cols), vr: (Math.random() - .5) * 10, sz: 6 + Math.random() * 5 }); }
  function pop(txt, x, y, col) { G.pops.push({ txt, x, y, col, life: 1.1 }); }
  function trailParticle(x, y) {
    const tr = G.trail || 'none';
    if (tr === 'rainbow') return;
    if (tr === 'paws') G.parts.push({ t: 'paw', x, y: y + 24 + (G.pawFlip = !G.pawFlip) * 10, vx: 0, vy: 0, life: 1, fixed: 1 });
    else if (tr === 'notes') G.parts.push({ t: 'note', x, y: y - 10, vx: -20, vy: -30, life: 1, txt: Math.random() < .5 ? '♪' : '♫', col: pick(['#ff6fa8', '#9b6bff', '#4ab8ff', '#ffb800']) });
    else if (tr === 'stars') G.parts.push({ t: 'star', x, y: y + (Math.random() - .5) * 30, vx: -40, vy: (Math.random() - .5) * 30, life: .8, sz: 7 + Math.random() * 5 });
    else G.parts.push({ t: 'spark', x, y: y + (Math.random() - .5) * 26, vx: -60, vy: (Math.random() - .5) * 20, life: .5, col: Math.random() < .5 ? '#fff' : '#fff2a0', sz: 2 + Math.random() * 3 });
  }
  // ---------------- render ----------------
  function draw() {
    c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    A.drawScene(c, G.world.theme, W, H, G.dist, G.t);
    const P = G.pup, px = PUPX();
    for (const e of G.ents) if (e.k === 'flag') A.drawFlag(c, e.x, e.y, 150, G.t, e.passed);
    // rainbow trail
    if (G.trail === 'rainbow') { const cols = ['#ff6b6b', '#ffb84a', '#ffe14a', '#6be36b', '#4ab8ff', '#a77bff']; cols.forEach((col, k) => { c.beginPath(); P.hist.forEach((y, i) => { const x = px - 36 - i * 7, yy = y + 2 + (k - 2.5) * 5; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.lineWidth = 5.5; c.strokeStyle = col; c.globalAlpha = .9; c.stroke(); c.globalAlpha = 1; }); }
    for (const p of G.parts) {
      c.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      if (p.t === 'spark') { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.sz, 0, 6.28); c.fill(); }
      else if (p.t === 'note') { c.font = '800 28px ' + A.FONT; c.fillStyle = p.col; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText(p.txt, p.x, p.y); c.fillText(p.txt, p.x, p.y); }
      else if (p.t === 'star') A.drawStar(c, p.x, p.y, p.sz, G.t);
      else if (p.t === 'paw') { c.fillStyle = 'rgba(90,60,110,.45)'; c.beginPath(); c.ellipse(p.x, p.y, 6, 5, 0, 0, 6.28); c.fill(); [[-6, -7], [0, -9], [6, -7]].forEach(([dx, dy]) => { c.beginPath(); c.arc(p.x + dx, p.y + dy, 2.4, 0, 6.28); c.fill(); }); }
      else if (p.t === 'conf') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); c.restore(); }
      c.globalAlpha = 1;
    }
    for (const e of G.ents) {
      const a = e.gone ? Math.max(0, 1 - e.fade * 2) : 1; if (a <= 0) continue; c.globalAlpha = a;
      if (e.k === 'star') A.drawStar(c, e.x, e.y, e.r, G.t);
      if (e.k === 'bub') A.drawBubble(c, e.x, e.y + Math.sin(G.t * 3 + e.ph) * 5, e.r, e.label, e.col, G.t, { w: e.w, dots: e.dots, scale: e.gone ? 1 + e.fade : 1 });
      if (e.k === 'obs') A.drawObstacle(c, e, G.t);
      c.globalAlpha = 1;
    }
    // pup
    c.save(); c.translate(px + (P.shake ? Math.sin(G.t * 60) * 5 : 0), P.y); c.rotate((P.ty - P.y) * .0016);
    if (P.hurt > 0 && Math.floor(G.t * 12) % 2) c.globalAlpha = .45;
    const ch = G.char; c.scale(.95, .95);
    A.drawChar(c, ch, G.t, { state: P.woof > 0 ? 'woof' : 'run', hat: G.hat });
    c.restore(); c.globalAlpha = 1;
    // pops
    for (const p of G.pops) { c.globalAlpha = Math.min(1, p.life * 2); c.font = '800 30px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#3b2346'; c.lineJoin = 'round'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); c.globalAlpha = 1; }
    // squishy cameo
    if (G.cameo) { const k = G.cameo, u = Math.min(1, k.t * 4) * Math.min(1, (2.2 - k.t) * 4), x = k.side ? W - 80 : W * .55, y = H + 60 - u * 140; c.save(); c.translate(x, y); c.rotate(Math.sin(k.t * 10) * .08); A.drawSquishy(c, k.id, G.t, { state: 'woof' }); c.restore(); c.font = '800 24px ' + A.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.lineWidth = 6; c.strokeStyle = '#3b2346'; const nm = D.SQUISHIES.find(q => q.id === k.id).name; c.globalAlpha = u; c.strokeText('Yay! - ' + nm, x, y - 70); c.fillText('Yay! - ' + nm, x, y - 70); c.globalAlpha = 1; }
  }
  function loop(now) {
    if (!G || G.ended) return;
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!G.paused) { const k = Math.max(1, Math.round(T.timeScale)); for (let i = 0; i < k; i++) { update(dt); if (G.ended) return; } }
    draw();
    raf = requestAnimationFrame(loop);
  }
  // ---------------- HUD ----------------
  function esc(s) { return String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch])); }
  function hud() {
    const r = cur(), el = $('#hudTarget'); if (!el) return;
    let h = '';
    if (!r) h = '<div class="tgDone">🎉</div>';
    else if (r.type === 'letter') { const L = r.l; h = `<span class="tgEmoji">${D.LETTER_EMOJI[L] || ''}</span><span class="tgBig">${L.toUpperCase()}${L}</span><span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`; }
    else if (r.type === 'word') h = `<span class="tgEmoji">${D.EMOJI[r.word] || '⭐'}</span><span class="tgWord">${r.seq.map((l, i) => `<b class="${i < r.step ? 'on' : i === r.step ? 'next' : ''}">${l.toUpperCase()}</b>`).join('')}</span>`;
    else if (r.type === 'sentence') h = `<span class="tgSent">${r.seq.map((w, i) => `<b class="${i < r.step ? 'on' : i === r.step ? 'next' : ''}">${esc(w)}</b>`).join(' ')}</span>`;
    else if (r.type === 'sight') h = `<span class="tgLabel">Find</span><span class="tgWord sight"><b class="next">${esc(r.word)}</b></span><span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`;
    else if (r.type === 'number') h = `<span class="tgBig num">${r.n}</span>${G.lv.dots ? `<span class="tgFrame">${Array.from({ length: 10 }, (_, i) => `<i class="${i < r.n ? 'on' : ''}"></i>`).join('')}</span>` : ''}<span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`;
    else if (r.type === 'math') { const solved = r.step >= 1; h = `<span class="tgEq">${r.a} ${r.op === '+' ? '+' : '−'} ${r.b} = <b class="${solved ? 'on' : 'q'}">${solved ? r.ans : '?'}</b></span>` + (G.lv.helper ? `<span class="tgBones">${'<i>🦴</i>'.repeat(r.a)}<em>${r.op === '+' ? '+' : '−'}</em>${(r.op === '+' ? '<i class="b2">🦴</i>' : '<i class="x">🦴</i>').repeat(r.b)}</span>` : ''); }
    el.innerHTML = h; el.dataset.type = r ? r.type : 'done';
    const pr = $('#hudProg'); if (pr) { const n = G.rounds.length; pr.innerHTML = `<div class="pbFill" style="width:${G.round / n * 100}%"></div>` + G.rounds.map((_, i) => `<span class="pbFlag ${i < G.round ? 'on' : ''}" style="left:${(i + 1) / n * 100}%"></span>`).join('') + `<span class="pbPup" style="left:${G.round / n * 100}%">🐾</span>`; }
  }
  function hudStars() { const s = $('#hudStars'); if (s) s.textContent = G.stars; }
  // ---------------- input ----------------
  function toLogical(ev) { const r = cv.getBoundingClientRect(); return (ev.clientY - r.top) / scale; }
  function bindInput() {
    const gc = $('#gameCanvas');
    let down = false;
    const move = ev => { if (!G || !down) return; G.pup.ty = toLogical(ev) - 10; };
    gc.addEventListener('pointerdown', ev => { down = true; try { gc.setPointerCapture(ev.pointerId); } catch (e) {} move(ev); ev.preventDefault(); });
    gc.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach(n => gc.addEventListener(n, () => { down = false; }));
    gc.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    window.addEventListener('keydown', e => { if (!G || G.ended) return; if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { keys.up = 1; e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { keys.down = 1; e.preventDefault(); } });
    window.addEventListener('keyup', e => { if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = 0; if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = 0; });
    window.addEventListener('resize', resize);
  }
  function nudge(dir) { if (G) G.pup.ty += dir * 110; }
  function replayPrompt() { const r = cur(); if (r) AU.say(promptItems(r)); }
  function pause(p) { if (G) { G.paused = p; if (!p) last = performance.now(); } }
  window.DDGame = { start, stop, bindInput, hooks, T, state: () => G, resize, replayPrompt, pause, nudge, bonk: () => G && bonk(), PUPX, lanes, consts: { H, TOP, BOT } };
})();
