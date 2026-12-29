/* Dog Dash v2 runner: fast side-scroll with light platforming (ground, gaps, platforms, ramps),
   tap to jump / tap again for a double jump / hold to float. Catch the right bubble, find 3 red stars.
   Spawning is distance-based only and NEVER waits for audio. */
(function () {
  const D = window.DD_DATA, A = window.DDArt, AU = window.DDAudio;
  const H = 600, GROUND = H - 64, TOP = 150, BOT = GROUND - 46;
  const GRAV = 2600, JUMP = 900, JUMP2 = 883, FLOAT = 110, BASEV = 320;
  const LANE = { low: GROUND - 55, mid: GROUND - 200, high: GROUND - 350 };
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
  // Levels are short auto-runs (~35-45 s at Normal, like Cat Dash): at most MAX_GROUPS bubble groups per level.
  const MAX_GROUPS = 12;
  function buildRounds(world, lv) { const all = buildRoundsAll(world, lv), out = []; let g = 0; for (const r of all) { if (out.length && g + r.seq.length > MAX_GROUPS) break; out.push(r); g += r.seq.length; } return out; }
  function buildRoundsAll(world, lv) {
    const m = world.mode, n = lv.rounds;
    if (m === 'letter') return fill(lv.items, n).map(l => ({ type: 'letter', l, seq: [l, l] }));
    if (m === 'word') return fill(lv.items, n).map(w => ({ type: 'word', word: w, seq: w.split('') }));
    if (m === 'sentence') return fill(lv.items, n).map(s => ({ type: 'sentence', text: s, seq: D.sentWords(s) }));
    if (m === 'mix') { const ss = fill(lv.items, Math.ceil(n / 2)), sw = fill(lv.sight, Math.floor(n / 2)), r = []; for (let i = 0; i < n; i++) r.push(i % 2 === 0 ? { type: 'sentence', text: ss[i / 2], seq: D.sentWords(ss[i / 2]) } : { type: 'sight', word: sw[(i - 1) / 2], seq: [sw[(i - 1) / 2], sw[(i - 1) / 2]] }); return r; }
    if (m === 'number') return fill(lv.items, n).map(k => ({ type: 'number', n: k, seq: [k, k] }));
    if (m === 'math') return fill(lv.items, n).map(item => {
      const [op, a, b] = item;
      if (op === '+?') return { type: 'math', op: '+', a, b, miss: 1, ans: b - a, seq: [b - a] };
      return { type: 'math', op, a, b, ans: op === '+' ? a + b : a - b, seq: [op === '+' ? a + b : a - b] };
    });
    if (m === 'shape') return fill(lv.items, n).map(s => ({ type: 'shape', shape: s, seq: [s] }));
    if (m === 'clock') return fill(lv.items, n).map(h => ({ type: 'clock', hour: h, seq: [h] }));
    if (m === 'story' || m === 'place' || m === 'coin' || m === 'compare') return fill(lv.items, n).map(it => ({ type: m, prompt: it.prompt, ans: it.ans, other: it.other, coin: it.coin, seq: [it.ans] }));
    if (m === 'geo') return fill(lv.items, n).map(it => ({ type: 'geo', prompt: it.prompt, say: it.say, show: it.show, ask: it.ask || 'intro', ans: it.ans, pool: it.pool || [], seq: [it.ans] }));
    return [];
  }
  function choicesFor(world, lvIdx, lv) { if (lv.choices) return lv.choices; if ((world.id === 'r1' || world.id === 'm1' || world.id === 'g1') && lvIdx < 2) return 2; return 3; }
  function distractors(r, target, k) {
    const out = new Set(), lv = G.lv;
    const add = v => { if (out.size < k && String(v).toLowerCase() !== String(target).toLowerCase()) out.add(v); };
    let pool = [];
    if (r.type === 'letter') { pool = shuffle(lv.items.length > 3 ? lv.items : D.LETTERS); pool = pool.concat(shuffle(D.LETTERS)); }
    else if (r.type === 'word') { pool = shuffle([].concat(...lv.items.map(w => w.split('')))).concat(shuffle(D.LETTERS)); }
    else if (r.type === 'sentence') { pool = shuffle(r.seq.slice(r.step + 1)).concat(shuffle(D.SIGHT.map(s => s.toUpperCase()))); }
    else if (r.type === 'sight') { pool = shuffle(lv.sight || D.SIGHT).concat(shuffle(D.SIGHT)); }
    else if (r.type === 'shape') { pool = shuffle(D.SHAPES || []); }
    else if (r.type === 'geo') { pool = shuffle((r.pool && r.pool.length ? r.pool : [target]).concat(r.pool || [])); }
    else if (r.type === 'clock') { pool = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); }
    else if (r.type === 'number' || r.type === 'math' || r.type === 'story' || r.type === 'place' || r.type === 'coin' || r.type === 'compare') { const lo = r.type === 'number' ? Math.min(...lv.items) : 0, hi = r.type === 'coin' ? 25 : r.type === 'place' ? 40 : r.type === 'number' ? Math.max(...lv.items) : 20; for (let d = 1; d < 6; d++) { pool.push(target + d, target - d); } if (r.type === 'compare' && r.other != null) pool.unshift(r.other); if (r.type === 'coin') pool = pool.concat([1, 5, 10, 25]); pool = shuffle(pool.slice(0, 8)).concat(pool.slice(8)).filter(v => v >= lo && v <= hi); for (let v = lo; v <= hi; v++) pool.push(v); }
    pool.forEach(add);
    return [...out];
  }
  function stepLabel(r, v) {
    if (r.type === 'letter') return G.lv.lower ? v : v.toUpperCase();
    if (r.type === 'word') return v.toUpperCase();
    if (r.type === 'sight' || r.type === 'shape') return v;
    return String(v);
  }
  // ---------------- audio cues ----------------
  const letterAudio = l => (G.opts.letterAudio === 'names' ? [['ln', l]] : G.opts.letterAudio === 'sounds' ? [['ls', l]] : [['ln', l], ['ls', l]]);
  function promptItems(r) {
    if (r.type === 'letter') return [['p', 'catch_letter']].concat(letterAudio(r.l));
    if (r.type === 'word') return [['p', 'spell'], ['w', r.word]];
    if (r.type === 'sentence') return [['p', 'build'], ['s', r.text]];
    if (r.type === 'sight') return [['p', 'find_word'], ['w', r.word]];
    if (r.type === 'number') return [['n', r.n]];
    if (r.type === 'math') return r.miss ? [['n', r.a], ['p', 'plus_what_makes'], ['n', r.b]] : [['n', r.a], ['p', r.op === '+' ? 'plus' : 'minus'], ['n', r.b]];
    if (r.type === 'shape') return [['p', 'catch_shape'], ['w', r.shape]];
    if (r.type === 'clock') return [['p', 'catch_time'], ['n', r.hour]];
    if (r.type === 'coin') return [['p', 'catch_coin'], ['w', r.coin]];
    if (r.type === 'story') return [['p', 'word_problem'], ['s', r.prompt]];
    if (r.type === 'place') return [['p', 'place_value'], ['s', r.prompt]];
    if (r.type === 'compare') return [['p', 'compare'], ['s', r.prompt]];
    if (r.type === 'geo') return [['p', r.say]];
    return [];
  }
  function catchItems(r, v) {
    if (r.type === 'letter') return letterAudio(v);
    if (r.type === 'word') return G.world.id === 'r2' ? [['ls', v]] : [['ln', v]];
    if (r.type === 'sentence' || r.type === 'sight') return [['w', v]];
    if (r.type === 'number' || r.type === 'math' || r.type === 'clock' || r.type === 'coin' || r.type === 'story' || r.type === 'place' || r.type === 'compare') return [['n', v]];
    if (r.type === 'shape') return [['w', v]];
    if (r.type === 'geo') return [['p', 'geoname_' + v]];
    return [];
  }
  function doneItems(r) {
    const pr = ['p', 'praise_' + rnd(6)];
    if (r.type === 'letter') return [['ln', r.l], ['p', 'says']].concat([['ls', r.l]], [pr]);
    if (r.type === 'word') return [['w', r.word], pr];
    if (r.type === 'sentence') return [['s', r.text], pr];
    if (r.type === 'sight') return [['w', r.word], pr];
    if (r.type === 'number') return [['n', r.n], pr];
    if (r.type === 'math') return r.miss ? [['n', r.a], ['p', 'plus'], ['n', r.ans], ['p', 'equals'], ['n', r.b], pr] : [['n', r.a], ['p', r.op === '+' ? 'plus' : 'minus'], ['n', r.b], ['p', 'equals'], ['n', r.ans], pr];
    if (r.type === 'shape') return [['w', r.shape], pr];
    if (r.type === 'clock' || r.type === 'coin' || r.type === 'story' || r.type === 'place' || r.type === 'compare') return [['n', r.ans != null ? r.ans : r.hour], pr];
    if (r.type === 'geo') { const fact = G.facts && !G.facts[r.ans] && D.PHRASES['fact_' + r.ans]; if (G.facts) G.facts[r.ans] = 1; return [['p', 'geoname_' + r.ans]].concat(fact ? [['p', 'fact_' + r.ans]] : [], [pr]); }
    return [pr];
  }
  function preloadLevel() { const it = []; G.rounds.forEach(r => { it.push(...promptItems(r), ...doneItems(r)); r.seq.forEach(v => it.push(...catchItems(r, v))); }); ['oops_0', 'oops_1', 'oops_2', 'bonk', 'level_done'].forEach(p => it.push(['p', p])); for (let i = 0; i < 6; i++) it.push(['p', 'praise_' + i]); AU.preload(it); }
  // ---------------- start / stop ----------------
  function totalGroups(rounds, from) { let n = 0; for (let i = from; i < rounds.length; i++) n += rounds[i].seq.length; return n; }
  function start(world, lvIdx, o) {
    o = o || {}; cv = $('#gameCanvas'); c = cv.getContext('2d'); resize();
    const lv = world.levels[lvIdx], rounds = buildRounds(world, lv);
    // P0 fix: a stale resume at/after the last checkpoint (or garbage) restarts the level from the beginning.
    let from = Math.floor(Number(o.fromRound) || 0); if (!(from > 0 && from < rounds.length)) from = 0;
    const red0 = from ? Math.max(0, Math.min(3, o.red | 0)) : 0;
    G = { world, lv, lvIdx, opts: o.opts || {}, rounds, round: from, t: 0, dist: 0, ents: [], parts: [], pops: [],
      pup: { feet: GROUND, vy: 0, ground: true, jumps: 0, held: false, dropT: 0, woof: 0, hurt: 0, shake: 0, hist: [], plat: null },
      stars: 0, red: red0, redSpawned: red0, mistakes: 0, combo: 0, ended: false, char: o.char, hat: o.hat, trail: o.trail,
      checkpoint: from, choices: choicesFor(world, lvIdx, lv),
      speed: BASEV * (world.speed || 1) * (o.speed || 1) * (1 + lvIdx * .02) * (world.bossLast && lvIdx === world.levels.length - 1 ? 1.06 : 1), boss: !!(world.bossLast && lvIdx === world.levels.length - 1), freeplay: !!world.freeplay, power: null, powerT: 0, cameo: null, cameoPool: o.cameoPool, trailT: 0, bonks: 0, respawns: 0,
      pieces: [], plats: [], gaps: [], spikes: [], slots: [], genX: 0, featN: 0, slotN: 0, grp: null, grpId: 0, groupsDone: 0, missed: false,
      firstPrompt: true, voiceP: Promise.resolve(), finishAt: 0, finishWx: 0, finishT0: 0, crossedAt: 0, spawnLog: [], hints: [], tut: lvIdx === 0, slowT: 0, bumps: 0, facts: {},
      gTotal: totalGroups(rounds, 0), gBase: totalGroups(rounds, 0) - totalGroups(rounds, from) };
    G.rounds.forEach(r => r.step = 0);
    // red stars go in the feature just before these slot indexes (always reached before the level can end)
    const Tg = totalGroups(rounds, from), need = 3 - red0, cand = [1, Math.floor(Tg * .45), Math.floor(Tg * .8)].slice(3 - need);
    G.redAt = []; cand.forEach(k => { k = Math.max(1, Math.min(Tg - 1, k)); while (G.redAt.includes(k) && k < Tg - 1) k++; G.redAt.push(k); });
    G.redKinds = ['plat', 'gap', 'high'].slice(red0); G.redFrac = G.redAt.map(k => (G.gBase + k) / G.gTotal);
    preloadLevel();
    AU.playMusic((D.SONGS_FOR || {})[world.id] || 'bingo', { game: true });
    genTerrain();
    hud(); hudStars(); hudRed();
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (G) G.ended = true; }
  function cur() { return G && G.rounds[G.round]; }
  // ---------------- terrain ----------------
  function addGround(x0, x1, y0, y1) { if (y0 == null) y0 = GROUND; G.pieces.push({ x0, x1, y0, y1: y1 == null ? y0 : y1 }); }
  function addStarArc(x0, x1, yBase, h, n) { for (let i = 0; i < n; i++) { const u = n === 1 ? .5 : i / (n - 1); G.ents.push({ k: 'star', wx: x0 + (x1 - x0) * u, y: yBase - Math.sin(u * Math.PI) * h, r: 17 }); } }
  function addRed(wx, y) { G.ents.push({ k: 'red', wx, y, r: 26, ph: Math.random() * 6 }); G.redSpawned++; }
  function hint(wx, txt) { if (G.tut) G.hints.push({ wx, txt: txt || 'TAP' }); }
  function spikes(x, n) { G.spikes.push({ x0: x, x1: x + n * 28, n }); hint(x - 70); }
  // Hazards (one per beat, every ~3 s): spike rows (1-3), step-up ledge + step-down, small spike pit, platforms,
  // stairs, and a longer set piece (a spike pit crossed on a thin floating platform). No lives: hits just bump.
  function feature(x, idx) {
    const redHere = G.redAt.includes(idx) ? G.redKinds[G.redAt.indexOf(idx)] : null;
    const obsOK = (G.world.obstacles || G.boss) && !T.auto && !G.freeplay;
    let type;
    if (redHere === 'plat') type = 'platforms'; else if (redHere === 'gap') type = 'gapJump'; else if (redHere === 'high') type = 'stairs';
    else { const pool = ['spikes', 'ledge', 'spikes', 'gapJump', 'platforms', 'spikes', 'ledge', 'stairs']; if (obsOK) pool.push('obstacle'); if (G.poolOff == null) G.poolOff = rnd(pool.length); type = pool[(idx + G.poolOff) % pool.length]; if (type === G.lastType) type = pool[(idx + G.poolOff + 1) % pool.length];
      if (idx === 4 || (idx > 4 && idx % 7 === 4)) type = 'gapPlatform'; }
    G.lastType = type; let L = 560;
    if (type === 'spikes') { L = 420; addGround(x, x + L); const n = 1 + Math.min(2, rnd(2) + (idx > 3 ? 1 : 0)); spikes(x + 180, n); addStarArc(x + 150, x + 210 + n * 28, GROUND - 70, 100, 3 + n); }
    else if (type === 'ledge') { L = 560; addGround(x, x + 140); addGround(x + 140, x + 420, GROUND - 70); addGround(x + 420, x + L); hint(x + 70); addStarArc(x + 200, x + 360, GROUND - 120, 0, 4); }
    else if (type === 'gapJump') { L = 520; addGround(x, x + 200); G.gaps.push({ x0: x + 200, x1: x + 320, spikes: 1 }); addGround(x + 320, x + L); hint(x + 130); if (redHere) addRed(x + 260, GROUND - 205); else addStarArc(x + 190, x + 330, GROUND - 90, 110, 5); }
    else if (type === 'platforms') { L = 700; addGround(x, x + L); G.plats.push({ x0: x + 150, x1: x + 350, y: GROUND - 130 }, { x0: x + 430, x1: x + 630, y: GROUND - 250 }); hint(x + 90); addStarArc(x + 190, x + 310, GROUND - 160, 0, 3); if (redHere) { addStarArc(x + 450, x + 490, GROUND - 280, 0, 2); addRed(x + 560, GROUND - 298); } else addStarArc(x + 470, x + 590, GROUND - 280, 0, 3); }
    else if (type === 'gapPlatform') { L = 720; addGround(x, x + 180); G.gaps.push({ x0: x + 180, x1: x + 540, spikes: 1 }); G.plats.push({ x0: x + 260, x1: x + 460, y: GROUND - 110, thin: 1 }); addGround(x + 540, x + L); hint(x + 110); hint(x + 400); addStarArc(x + 290, x + 430, GROUND - 140, 0, 4); }
    else if (type === 'stairs') { L = 760; addGround(x, x + L); G.plats.push({ x0: x + 100, x1: x + 260, y: GROUND - 120 }, { x0: x + 300, x1: x + 460, y: GROUND - 205 }, { x0: x + 500, x1: x + 680, y: GROUND - 290 }); hint(x + 40); addStarArc(x + 140, x + 220, GROUND - 150, 0, 2); addStarArc(x + 340, x + 420, GROUND - 235, 0, 2); if (redHere) addRed(x + 590, GROUND - 338); else addStarArc(x + 550, x + 630, GROUND - 320, 0, 2); }
    else { L = 520; addGround(x, x + L); const lvl = G.world.obstacles || 0, bee = lvl >= 2 && Math.random() < .45;
      G.ents.push(bee ? { k: 'obs', kind: 'bee', wx: x + 320, y: GROUND - 175, base: GROUND - 175, r: 24, bonk: true } : { k: 'obs', kind: pick(obstacleKinds()), wx: x + 360, y: GROUND - 26, r: 26, roll: 1 }); addStarArc(x + 260, x + 400, GROUND - 110, 60, 4); }
    if (!G.freeplay && idx > 1 && idx % 5 === 0) G.ents.push({ k: 'pow', kind: idx % 10 === 0 ? 'shield' : 'magnet', wx: x + L * .55, y: GROUND - 150, r: 22 });
    G.featTypes = (G.featTypes || []).concat(type);
    return L;
  }
  function obstacleKinds() { const th = G.world.theme; return { living: ['block', 'ball'], library: ['block', 'ball'], bakery: ['gum', 'ball'], city: ['ball', 'puff'], clouds: ['puff'], snow: ['snow'], candy: ['gum'], island: ['ball'], playground: ['ball'], galaxy: ['puff'] }[th] || ['ball']; }
  function genTerrain() {
    if (!G.genX) { addGround(0, 1430); G.slots.push({ wx: 1150, idx: G.slotN++ }); G.genX = 1430; }
    while (G.genX < G.dist + W + 1500) {
      G.featN++; G.genX += feature(G.genX, G.featN);
      addGround(G.genX, G.genX + 380); G.slots.push({ wx: G.genX + 190, idx: G.slotN++ }); G.genX += 380;
    }
    const cut = G.dist - 500;
    G.pieces = G.pieces.filter(p => p.x1 > cut); G.plats = G.plats.filter(p => p.x1 > cut); G.gaps = G.gaps.filter(p => p.x1 > cut); G.spikes = G.spikes.filter(p => p.x1 > cut); G.hints = G.hints.filter(h => h.wx > cut);
  }
  // Guaranteed finish: once the last bubble is caught, everything past the right edge is cleared and a flat run
  // leads to a checkered finish line just off-screen (~3 s away). Crossing it ends the level; a timer backs it up.
  function setupFinish() {
    if (G.finishWx) return; const X = G.dist + W + 40; let start = X;
    G.gaps.forEach(g => { if (g.x0 < X && g.x1 > X) start = Math.max(start, g.x1); });
    G.pieces = G.pieces.filter(p => p.x0 < X); G.pieces.forEach(p => { if (p.x1 > X && p.y0 === p.y1 && p.y0 === GROUND) p.x1 = X; });
    G.gaps = G.gaps.filter(g => g.x0 < X); G.plats = G.plats.filter(p => p.x0 < X); G.spikes = G.spikes.filter(p => p.x0 < X); G.hints = G.hints.filter(h => h.wx < X);
    G.ents = G.ents.filter(e => !(e.wx >= X && (e.k === 'star' || e.k === 'obs')));
    G.slots.forEach(sl => sl.used = true);
    addGround(start, start + 6000); G.genX = Infinity;
    G.finishWx = start + 300; G.finishT0 = G.t;
    for (let i = 0; i < 5; i++) G.ents.push({ k: 'treat', wx: G.finishWx + 70 + i * 46, y: GROUND - 20 - (i % 2) * 10, kind: i % 2 ? '🦴' : '🍪' });
    addStarArc(start + 20, G.finishWx - 40, GROUND - 60, 70, 5);
  }
  function groundY(wx) { for (const p of G.pieces) if (wx >= p.x0 && wx <= p.x1) return p.y0 + (p.y1 - p.y0) * (wx - p.x0) / Math.max(1, p.x1 - p.x0); return null; }
  function support(wx) { let best = null; for (const d of [-16, 0, 16]) { const y = groundY(wx + d); if (y != null && (best == null || y < best)) best = y; } return best; }
  // ---------------- groups (bubbles) ----------------
  function clueRound(r) { const show = String((r && r.show) || ''); return !!(r && r.type === 'geo' && (show.indexOf('world_') === 0 || show.indexOf('lakes_') === 0 || show === 'pacific' || show === 'atlantic' || show === 'indian' || show === 'southern' || show === 'arctic')); }
  function highLane() { return clueRound(cur()) ? GROUND - 286 : LANE.high; }
  function lanesFor(n) { const high = highLane(); return n <= 2 ? [LANE.low, LANE.mid] : [LANE.low, LANE.mid, high]; }
  function lanes(n) { return lanesFor(n); }
  function spawnGroup(slot) {
    const r = cur(); if (!r) return;
    const target = r.seq[r.step], n = Math.min(3, G.choices), ds = distractors(r, target, n - 1), vals = shuffle([target].concat(ds)), ys = lanesFor(vals.length), id = ++G.grpId;
    const isWord = r.type === 'sentence' || r.type === 'sight' || r.type === 'shape';
    const isGeo = r.type === 'geo';
    slot.used = true; G.grp = { id, wx: slot.wx, resolved: false, step: r.step, round: G.round };
    vals.forEach((v, i) => {
      const label = isGeo ? '' : stepLabel(r, v), w = isGeo ? 78 : isWord ? Math.max(84, label.length * 25 + 40) : 0;
      G.ents.push({ k: 'bub', grp: id, wx: slot.wx, y: ys[i], r: isGeo ? 40 : isWord ? 32 : 38, w, v, label, geo: isGeo ? v : null, ok: String(v) === String(target), col: COLORS[(id + i) % COLORS.length], dots: (r.type === 'number' && G.lv.dots) ? v : 0, ph: Math.random() * 6 });
    });
    G.spawnLog.push({ t: G.t, id, slot: slot.idx, sx: slot.wx - G.dist });
    const ty = ys[vals.indexOf(target)]; if (ty === LANE.mid) hint(slot.wx - G.speed * .36); else if (ty === highLane()) hint(slot.wx - G.speed * .72, 'TAP TAP');
    sayPrompt(r, id);
  }
  // Speak the prompt as the group appears (about 3.5 s before it arrives). Math/number lines start immediately; reading waits at most ~1.6 s for the previous line. Never blocks spawning.
  function sayPrompt(r, id) {
    const first = G.firstPrompt, again = G.missed; G.firstPrompt = false; G.missed = false; const my = G;
    let items;
    const mathish = r.type === 'math' || r.type === 'number';
    const geoish = r.type === 'geo';
    const tip = first && G.lvIdx === 0 && (G.world.id === 'r1' || G.world.id === 'm1' || G.world.id === 'g1') && !G.opts.tipSeen;
    if (mathish || geoish) {
      // Lead with the question so it finishes before the bubble arrives (~3 s). A late "Ready?" / "What is" used to eat that window.
      items = promptItems(r);
      if (tip) items = items.concat([['p', 'jump_tip']]);
    } else if (first) items = [['p', 'ready']].concat(tip ? [['p', 'jump_tip']] : [], promptItems(r));
    else if (again) items = [['p', 'again']].concat(catchItems(r, r.seq[r.step]));
    else items = r.step === 0 ? promptItems(r) : catchItems(r, r.seq[r.step]);
    const go = () => { if (G === my && !G.ended && G.grp && G.grp.id === id && !G.grp.resolved) G.voiceP = AU.say(items, mathish ? { gap: 40 } : undefined); };
    // Math/number prompts start as soon as the group appears. Waiting on the previous line made "What is" play and then get cancelled before the numbers.
    if (first || mathish || geoish) go(); else Promise.race([G.voiceP, new Promise(res => setTimeout(res, T.fast ? 30 : 1600))]).then(go, go);
  }
  function resolveGroup(e) {
    const g = G.grp; if (!g || g.resolved) return; g.resolved = true;
    G.ents.forEach(o => { if (o.k === 'bub' && o.grp === g.id && o !== e) o.gone = true; });
    if (e) onCatch(e); else { G.combo = 0; G.missed = true; }
  }
  // ---------------- player ----------------
  const PUPX = () => Math.max(120, Math.min(W * .22, 240));
  function jump() {
    if (!G || G.ended || G.paused) return; const P = G.pup; P.held = true;
    if (P.ground || P.coyote > 0) { P.vy = -JUMP; P.ground = false; P.coyote = 0; P.jumps = 1; P.plat = null; AU.sfx('pop', 0, .5); }
    else if (P.jumps < 2) { P.vy = -JUMP2; P.jumps = 2; AU.sfx('pop', 0, .6); sparkle(PUPX(), P.feet, '#fff', 6); }
  }
  function release() { if (G) G.pup.held = false; }
  function drop() { if (!G || G.ended) return; const P = G.pup; if (P.ground && P.plat) { P.dropT = .25; P.ground = false; P.plat = null; P.feet += 2; } else if (!P.ground) P.vy = Math.max(P.vy, 900); }
  function physics(dt) {
    const P = G.pup, wx = G.dist + PUPX(), prev = P.feet, was = P.ground;
    P.dropT = Math.max(0, P.dropT - dt); P.coyote = Math.max(0, (P.coyote || 0) - dt);
    P.vy += GRAV * dt; if (P.held && P.jumps > 0 && P.vy > FLOAT) P.vy = FLOAT;
    P.feet += P.vy * dt; P.ground = false;
    if (P.vy >= 0 && !P.dropT) for (const p of G.plats) if (wx >= p.x0 - 14 && wx <= p.x1 + 14 && prev <= p.y + 3 && P.feet >= p.y) { P.feet = p.y; P.vy = 0; P.ground = true; P.plat = p; break; }
    if (!P.ground) {
      const gy = support(wx);
      if (gy != null) {
        if (P.feet >= gy && prev <= gy + 26) { P.feet = gy; P.vy = 0; P.ground = true; P.plat = null; }
        else if (was && !P.plat && P.vy >= 0 && P.feet < gy && gy - P.feet < 20) { P.feet = gy; P.vy = 0; P.ground = true; }
        else if (P.feet > gy + 26) { P.feet = gy; P.vy = -520; P.jumps = 1; bump(); }
      } else if (P.feet > GROUND + 60) { P.vy = -1250; G.slowT = .3; P.hurt = Math.max(P.hurt, .6); P.jumps = 1; P.springs = (P.springs || 0) + 1; AU.sfx('boing'); pop('Boing!', PUPX(), GROUND - 120, '#4ab8ff'); sparkle(PUPX(), GROUND + 40, '#ffd23a', 10); }
    }
    if (was && !P.ground && P.vy >= 0) P.coyote = .1;
    if (P.ground) P.jumps = 0;
    if (P.feet < 130) { P.feet = 130; P.vy = Math.max(P.vy, 0); }
    if (P.hurt <= 0) for (const sp of G.spikes) if (wx + 16 > sp.x0 && wx - 16 < sp.x1 && P.feet > GROUND - 22) { P.vy = -680; P.ground = false; P.jumps = 1; bump(); break; }
  }
  // no lives: a spike or a wall just bumps the pup up and slows him for a blink, then he keeps running
  function bump() { if (G.power === 'shield') { G.power = null; G.powerT = 0; pop('Shield!', PUPX(), G.pup.feet - 120, '#7b3fe4'); return; } const P = G.pup; G.bumps++; G.slowT = .35; P.hurt = .8; G.combo = 0; AU.sfx('boing'); pop('Boing!', PUPX(), P.feet - 120, '#4ab8ff'); sparkle(PUPX(), P.feet - 30, '#fff', 8);
  }
  // Autopilot (tests/demo only): tries "run", "jump", "jump+hold", "double jump" with a tiny physics preview and
  // picks the first plan that reaches the target without touching a hazard.
  function simulate(plan, tgt, others) {
    const P = G.pup, v = G.v || G.speed, px = PUPX(), h = 1 / 60, tc = (tgt.wx - G.dist - px) / v, T = Math.min(1.4, tc + .2);
    const S = { feet: P.feet, vy: P.vy, ground: P.ground, jumps: P.jumps, plat: P.plat };
    let wx = G.dist + px, hit = false, bad = false, did2 = false;
    const jmp = () => { if (S.ground) { S.vy = -JUMP; S.ground = false; S.jumps = 1; } else if (S.jumps < 2) { S.vy = -JUMP2; S.jumps = 2; } };
    if (plan.jump && P.ground) jmp(); if (plan.now2) jmp(); if (plan.drop) S.vy = Math.max(S.vy, 900);
    const touch = (e, hx, hy) => { const dx = Math.max(0, Math.abs(e.wx - hx) - (e.w ? e.w / 2 - e.r : 0)), dy = e.y - hy, R = e.k === 'red' ? e.r + 40 : e.r + 34; return dx * dx + dy * dy < R * R; };
    for (let t = 0; t < T; t += h) {
      wx += v * h; const prev = S.feet, was = S.ground;
      if (plan.dbl && !did2 && !S.ground && S.jumps === 1 && S.vy >= -40) { did2 = true; jmp(); }
      S.vy += GRAV * h; if (plan.hold && S.jumps > 0 && S.vy > FLOAT) S.vy = FLOAT;
      S.feet += S.vy * h; S.ground = false;
      if (S.vy >= 0) for (const p of G.plats) if (wx >= p.x0 - 14 && wx <= p.x1 + 14 && prev <= p.y + 3 && S.feet >= p.y) { S.feet = p.y; S.vy = 0; S.ground = true; S.plat = p; break; }
      if (!S.ground) { const gy = support(wx); if (gy != null) { if (S.feet >= gy && prev <= gy + 26) { S.feet = gy; S.vy = 0; S.ground = true; S.plat = null; } else if (was && !S.plat && S.vy >= 0 && S.feet < gy && gy - S.feet < 20) { S.feet = gy; S.vy = 0; S.ground = true; } else if (S.feet > gy + 26) bad = true; } else if (S.feet > GROUND + 30) bad = true; }
      if (S.ground) S.jumps = 0;
      for (const sp of G.spikes) if (wx + 16 > sp.x0 && wx - 16 < sp.x1 && S.feet > GROUND - 22) bad = true;
      const hx = wx + 10, hy = S.feet - 50;
      if (tgt.k === 'bub') { if (wx > tgt.wx + 8) { const dT = Math.abs(hy - tgt.y); hit = dT < 130 && others.every(o => Math.abs(hy - o.y) > dT); break; } }
      else { if (!hit && touch(tgt, hx, hy)) hit = true; if (hit && t > tc + .05) break; }
    }
    return { hit, bad };
  }
  const PLANS = [{}, { jump: 1 }, { jump: 1, hold: 1 }, { jump: 1, dbl: 1 }, { jump: 1, dbl: 1, hold: 1 }];
  function autopilot() {
    const P = G.pup, px = PUPX(), v = G.v || G.speed;
    const grpOK = e => e.k === 'bub' && G.grp && e.grp === G.grp.id && !G.grp.resolved;
    const ahead = G.ents.filter(e => !e.gone && ((grpOK(e) && e.ok) || e.k === 'red') && e.wx - G.dist > px - 10).sort((a, b) => a.wx - b.wx)[0];
    const tc = ahead ? (ahead.wx - G.dist - px) / v : 9;
    if (ahead && tc < 1.15) {
      const others = G.ents.filter(e => !e.gone && grpOK(e) && !e.ok);
      if (P.ground) {
        P.plan = null; P.planT = ahead;
        for (const pl of PLANS) { const r = simulate(pl, ahead, others); if (r.hit && !r.bad) { if (pl.jump) { jump(); P.plan = pl; } break; } }
      } else if (P.plan && P.planT === ahead) {
        if (P.plan.dbl && P.jumps === 1 && P.vy >= -40) jump();
        P.held = !!P.plan.hold; return;
      } else {
        P.planT = ahead; P.plan = null;
        for (const pl of [{}, { hold: 1 }, { now2: 1 }, { now2: 1, hold: 1 }, { drop: 1 }]) { if (pl.now2 && P.jumps !== 1) continue; const r = simulate(pl, ahead, others); if (r.hit && !r.bad) { if (pl.now2) jump(); if (pl.drop) P.vy = Math.max(P.vy, 900); P.plan = pl; break; } }
        P.held = !!(P.plan && P.plan.hold); return;
      }
      if (P.plan) { P.held = !!P.plan.hold; return; }
    }
    let wantHold = false;
    if (P.ground) { const wx = G.dist + px;
      if (!P.plat) for (const g of G.gaps) if (g.x0 - wx > 0 && g.x0 - wx < 34) { jump(); wantHold = true; }
      for (const sp of G.spikes) if (sp.x0 - wx > 0 && sp.x0 - wx < 48) { jump(); wantHold = sp.n > 1; }
      const ah = groundY(wx + 40); if (ah != null && ah < P.feet - 20) jump(); }
    else wantHold = P.held;
    P.held = wantHold;
  }
  // ---------------- update ----------------
  function update(dt) {
    G.t += dt; G.slowT = Math.max(0, G.slowT - dt); G.powerT = Math.max(0, (G.powerT || 0) - dt); if (G.powerT <= 0) G.power = null; const v = G.speed * (G.slowT > 0 ? .45 : 1), P = G.pup, px = PUPX(); G.v = v;
    if (keys.up && !P.keyHeld) { jump(); P.keyHeld = true; } if (!keys.up && P.keyHeld) { P.keyHeld = false; release(); }
    if (T.auto) autopilot();
    G.dist += v * dt; genTerrain(); physics(dt);
    P.woof = Math.max(0, P.woof - dt); P.hurt = Math.max(0, P.hurt - dt); P.shake = Math.max(0, P.shake - dt);
    const hy = P.feet - 50, hx = px + 10, hr = 40, pwx = G.dist + px;
    P.hist.unshift(hy); if (P.hist.length > 40) P.hist.pop();
    // spawn the next group into the next free slot (distance only — independent of audio)
    const r = cur();
    for (const s of G.slots) if (!s.used && s.wx - G.dist < W * .5) s.used = s.skipped = true;
    if (r && (!G.grp || G.grp.resolved)) { const s = G.slots.find(s => !s.used); if (s && s.wx - G.dist < W + 520) spawnGroup(s); }
    G.trailT -= dt; if (G.trailT <= 0) { G.trailT = .06; trailParticle(px - 40, hy + 10); }
    for (const e of G.ents) {
      if (e.k === 'obs') { if (e.roll) e.wx -= 70 * dt; if (e.kind === 'bee') e.y = e.base + Math.sin(G.t * 3 + e.wx * .01) * 26; if (e.kick) { e.y += e.vy * dt; e.vy += 1400 * dt; e.wx += 260 * dt; } }
      if (e.gone) { e.fade = (e.fade || 0) + dt; continue; }
      const sx = e.wx - G.dist;
      if (e.k === 'flag' && !e.passed && sx < px) { e.passed = true; AU.sfx('checkpoint'); pop('Checkpoint!', px + 60, TOP + 90, '#5be37a'); }
      if (e.k === 'star' && Math.hypot(sx - hx, e.y - hy) < e.r + hr) { e.gone = true; G.stars++; AU.sfx('star'); sparkle(sx, e.y, '#ffd23a', 6); hudStars(); }
      if (e.k === 'pow' && !e.gone && Math.hypot(sx - hx, e.y - hy) < e.r + hr) { e.gone = true; G.power = e.kind; G.powerT = 6; AU.sfx('unlock'); pop(e.kind === 'shield' ? 'Shield!' : 'Magnet!', px + 40, hy - 80, '#7b3fe4'); AU.say([['p', 'power_bone']]); }
      if (e.k === 'red' && Math.hypot(sx - hx, e.y - hy) < e.r + hr + 4) { e.gone = true; G.red++; AU.sfx('unlock'); AU.sfx('star', .08); sparkle(sx, e.y, '#ff3355', 20); confetti(18); pop('Red star!', px + 40, hy - 90, '#ff3355'); hudRed(); }
      if (e.k === 'obs' && !e.kick && P.hurt <= 0 && Math.hypot(sx - hx, e.y - hy) < e.r + hr - 10) {
        if (e.bonk) bonk(); else { P.vy = -700; P.ground = false; P.jumps = 1; e.kick = true; e.vy = -500; P.hurt = .4; AU.sfx('boing'); pop('Boing!', px, hy - 70, '#4ab8ff'); }
      }
    }
    // Catch rule: when the bubble column reaches the pup, the bubble nearest his height (within 130 px) is caught —
    // ground height = low lane, one jump = middle, double jump = top. Otherwise the same target comes round again.
    if (G.grp && !G.grp.resolved && G.grp.wx < pwx - 8) {
      const bs = G.ents.filter(e => e.k === 'bub' && e.grp === G.grp.id && !e.gone).sort((a, b) => Math.abs(a.y - hy) - Math.abs(b.y - hy));
      let hit = bs[0] && Math.abs(bs[0].y - hy) < 130 ? bs[0] : null;
      if (!hit && G.power === 'magnet') hit = bs.find(b => b.ok) || null;
      resolveGroup(hit);
    }
    G.ents = G.ents.filter(e => e.wx - G.dist > -300 && !(e.gone && e.fade > .5));
    for (const p of G.parts) { p.x += (p.vx - (p.fixed ? v : 0)) * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.life -= dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt; }
    G.parts = G.parts.filter(p => p.life > 0);
    for (const p of G.pops) { p.y -= 40 * dt; p.life -= dt; }
    G.pops = G.pops.filter(p => p.life > 0);
    if (G.cameo) { G.cameo.t += dt; if (G.cameo.t > 2.2) G.cameo = null; }
    // failsafe: nothing left to catch but the level isn't finished -> finish it (never an endless empty run)
    if (!cur() && !G.finishWx) setupFinish();
    if (G.finishWx && !G.crossedAt && (pwx >= G.finishWx || G.t - G.finishT0 > 9)) { G.crossedAt = G.t; AU.sfx('win'); confetti(70); pop('FINISH!', W / 2, TOP + 20, '#ffb800'); G.finishAt = G.t + (T.fast ? .25 : 1.1); hud(); }
    for (const e of G.ents) if (e.k === 'treat' && !e.gone && Math.abs(e.wx - pwx) < 30) { e.gone = true; G.stars++; AU.sfx('star'); sparkle(e.wx - G.dist, e.y, '#ffd23a', 6); hudStars(); }
    G.pbT = (G.pbT || 0) - dt; if (G.pbT <= 0) { G.pbT = .25; progBar(); }
    if (G.finishAt && G.t >= G.finishAt && !G.ended) finish();
  }
  function onCatch(e) {
    const r = cur(), P = G.pup, px = PUPX(), sx = e.wx - G.dist;
    e.gone = true;
    if (!r) return;
    if (!e.ok) {
      G.mistakes++; G.combo = 0; G.missed = true; P.shake = .35; AU.sfx('oops'); G.voiceP = AU.say([['p', 'oops_' + rnd(3)]]);
      sparkle(sx, e.y, '#bbb', 8); pop('Oops!', sx, e.y - 50, '#ff7a9a'); return;
    }
    r.step++; G.combo++; G.groupsDone++; P.woof = .7; G.stars++;
    bark(); AU.sfx('catch'); sparkle(sx, e.y, e.col, 14); notes(px + 40, P.feet - 110);
    pop('WOOF!', px + 60, P.feet - 130, '#ff8a3a');
    if (G.combo > 0 && G.combo % 3 === 0) { G.stars += 2; AU.sfx('combo', .15); pop('Combo x' + G.combo + '! +2⭐', W / 2, TOP - 10, '#ffb800'); }
    if (r.step >= r.seq.length) roundDone(r); else G.voiceP = AU.say(catchItems(r, e.v));
    hud(); hudStars();
  }
  function roundDone(r) {
    const bonus = r.type === 'sentence' ? 5 : r.type === 'letter' || r.type === 'number' || r.type === 'sight' ? 2 : 3;
    G.stars += bonus; pop('+' + bonus + '⭐', PUPX() + 40, G.pup.feet - 160, '#ffb800');
    confetti(40); AU.sfx('win', .1);
    const pool = (G.cameoPool && G.cameoPool.length) ? G.cameoPool : D.SQUISHIES.map(q => q.id);
    G.cameo = { id: pick(pool), t: 0, side: Math.random() < .5 ? 0 : 1 }; const q = D.SQUISHIES.find(q => q.id === G.cameo.id); if (q) AU.sfx(q.sound, .5);
    const items = r.type === 'word' || r.type === 'letter' || r.type === 'sight' || r.type === 'number' ? catchItems(r, r.seq[r.seq.length - 1]).concat(doneItems(r)) : doneItems(r);
    G.voiceP = AU.say(items, { gap: r.type === 'math' ? 40 : 90 });
    G.round++; G.checkpoint = G.round;
    const fx = G.dist + W + 60; G.ents.push({ k: 'flag', wx: fx, y: (groundY(fx) || GROUND) + 6 });
    // only save a checkpoint that still has work left; finishing clears the resume
    if (hooks.onCheckpoint) hooks.onCheckpoint(G.round < G.rounds.length ? G.round : null, G.red);
    hudStars();
    if (G.round >= G.rounds.length) setupFinish();
  }
  function bonk() {
    const P = G.pup; G.bonks++; G.respawns++;
    const r = cur(); if (r) r.step = 0;
    G.ents = G.ents.filter(e => e.k !== 'bub' && e.k !== 'obs'); if (G.grp) G.grp.resolved = true; G.missed = false;
    P.hurt = 1.5; P.vy = -600; P.ground = false; P.jumps = 1; G.combo = 0;
    AU.sfx('boing'); sparkle(PUPX(), P.feet - 50, '#fff', 16); pop('Back to checkpoint!', W / 2, TOP, '#9b6bff');
    G.voiceP = AU.say([['p', 'bonk']]);
    hud();
  }
  function finish() {
    G.ended = true; cancelAnimationFrame(raf); raf = 0;
    if (hooks.onComplete) hooks.onComplete({ stars: G.stars, red: G.red, rating: G.red, mistakes: G.mistakes, perfect: G.mistakes <= 1, world: G.world, lvIdx: G.lvIdx });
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
    if (tr === 'paws') { if (G.pup.ground) G.parts.push({ t: 'paw', x, y: G.pup.feet - 6 + (G.pawFlip = !G.pawFlip) * 6, vx: 0, vy: 0, life: 1, fixed: 1 }); }
    else if (tr === 'notes') G.parts.push({ t: 'note', x, y: y - 10, vx: -20, vy: -30, life: 1, txt: Math.random() < .5 ? '♪' : '♫', col: pick(['#ff6fa8', '#9b6bff', '#4ab8ff', '#ffb800']) });
    else if (tr === 'stars') G.parts.push({ t: 'star', x, y: y + (Math.random() - .5) * 30, vx: -40, vy: (Math.random() - .5) * 30, life: .8, sz: 7 + Math.random() * 5 });
    else if (tr === 'bones') G.parts.push({ t: 'note', x, y: y - 6, vx: -16, vy: -20, life: 1, txt: '🦴', col: '#fff' });
    else if (tr === 'hearts') G.parts.push({ t: 'note', x, y: y - 8, vx: -18, vy: -24, life: 1, txt: '💖', col: '#ff6fa8' });
    else if (tr === 'bubbles') G.parts.push({ t: 'spark', x, y: y + (Math.random() - .5) * 20, vx: -30, vy: -40, life: .8, col: '#9be7ff', sz: 5 + Math.random() * 4 });
    else if (tr === 'confetti') G.parts.push({ t: 'conf', x, y, vx: -40, vy: -20, life: .9, col: pick(['#ff6fa8', '#ffd23a', '#4ab8ff', '#5be37a']), vr: 8, sz: 7 });
    else if (tr === 'firefly') G.parts.push({ t: 'spark', x, y: y + (Math.random() - .5) * 24, vx: -20, vy: (Math.random() - .5) * 20, life: 1, col: Math.random() < .5 ? '#fff38a' : '#b8ff6a', sz: 3 + Math.random() * 3 });
    else G.parts.push({ t: 'spark', x, y: y + (Math.random() - .5) * 26, vx: -60, vy: (Math.random() - .5) * 20, life: .5, col: Math.random() < .5 ? '#fff' : '#fff2a0', sz: 2 + Math.random() * 3 });
  }
  // ---------------- render ----------------
  function drawTerrain() {
    const th = A.THEMES[G.world.theme] || A.THEMES.backyard, d = G.dist, OL = A.OL;
    // pits
    for (const g of G.gaps) { const x0 = g.x0 - d, x1 = g.x1 - d; if (x1 < -20 || x0 > W + 20) continue;
      c.fillStyle = A.shade ? A.shade(th.ground2 || th.ground, -.45) : '#2a1a33'; c.fillRect(x0, GROUND + 8, x1 - x0, H - GROUND);
      if (g.spikes) { const n = Math.max(1, Math.floor((x1 - x0 - 8) / 26)); spikeRow(x0 + (x1 - x0 - n * 26) / 2, H - 4, n, 26, 24); }
      else { const cx = (x0 + x1) / 2; c.beginPath(); for (let k = 0; k <= 6; k++) c.lineTo(cx - 18 + (k % 2) * 36, H - 6 - k * 5); c.lineWidth = 4; c.strokeStyle = '#c9c9d6'; c.stroke(); A.rr(c, cx - 26, H - 42, 52, 10, 5); A.P(c, '#ff5b6e', 3); } }
    for (const p of G.pieces) { const x0 = p.x0 - d, x1 = p.x1 - d; if (x1 < -20 || x0 > W + 20) continue;
      c.beginPath(); c.moveTo(x0, p.y0); c.lineTo(x1, p.y1); c.lineTo(x1, H + 10); c.lineTo(x0, H + 10); c.closePath(); c.fillStyle = th.ground; c.fill();
      c.beginPath(); c.moveTo(x0, p.y0 + 18); c.lineTo(x1, p.y1 + 18); c.lineTo(x1, H + 10); c.lineTo(x0, H + 10); c.closePath(); c.fillStyle = th.ground2 || th.ground; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
      c.beginPath(); c.moveTo(x0, p.y0); c.lineTo(x1, p.y1); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }
    // pit walls
    for (const g of G.gaps) { [g.x0, g.x1].forEach(x => { const sx = x - d; if (sx < -20 || sx > W + 20) return; c.beginPath(); c.moveTo(sx, GROUND); c.lineTo(sx, H + 4); c.lineWidth = 4; c.strokeStyle = OL; c.stroke(); }); }
    for (const sp of G.spikes) { const x0 = sp.x0 - d; if (x0 > W + 40 || x0 + sp.n * 28 < -40) continue; spikeRow(x0, GROUND + 2, sp.n, 28, 26); }
    for (const p of G.plats) { const x0 = p.x0 - d, x1 = p.x1 - d; if (x1 < -20 || x0 > W + 20) continue;
      if (p.thin) { A.rr(c, x0, p.y, x1 - x0, 14, 7); A.P(c, '#ffe08a', 4); continue; }
      A.rr(c, x0, p.y, x1 - x0, 24, 11); A.P(c, th.ground2 || '#c98a52', 4); A.rr(c, x0 + 3, p.y + 2, x1 - x0 - 6, 9, 5); c.fillStyle = th.ground; c.fill(); }
  }
  function spikeRow(x, base, n, w, h) { for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(x + i * w, base); c.lineTo(x + i * w + w / 2, base - h); c.lineTo(x + (i + 1) * w, base); c.closePath(); A.P(c, '#ff8a2a', 3.5); c.beginPath(); c.moveTo(x + i * w + w / 2, base - h + 5); c.lineTo(x + i * w + w / 2 + 4, base - 8); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.5; c.stroke(); } }
  function drawHints() {
    for (const h of G.hints) { const x = h.wx - G.dist; if (x < -60 || x > W + 60) continue; const y = GROUND - 46 + Math.sin(G.t * 6) * 4, w = h.txt.length > 3 ? 104 : 64;
      c.globalAlpha = x < PUPX() - 20 ? .35 : 1; A.rr(c, x - w / 2, y - 18, w, 34, 17); A.P(c, '#ffffff', 3.5); c.beginPath(); c.moveTo(x - 8, y + 16); c.lineTo(x, y + 28); c.lineTo(x + 8, y + 16); A.P(c, '#ffffff', 3.5); A.rr(c, x - w / 2 + 2, y - 16, w - 4, 30, 15); c.fillStyle = '#fff'; c.fill();
      c.font = '900 22px ' + A.FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ff4f8b'; c.fillText(h.txt, x, y + 1); c.textBaseline = 'alphabetic'; c.globalAlpha = 1; }
  }
  function drawFinish() {
    if (!G.finishWx) return; const x = G.finishWx - G.dist; if (x < -200 || x > W + 300) return;
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { c.fillStyle = (r + k) % 2 ? '#222' : '#fff'; c.fillRect(x - 20 + k * 20, GROUND + r * 20, 20, 20); }
    c.strokeStyle = A.OL; c.lineWidth = 3; c.strokeRect(x - 20, GROUND, 40, 60);
    [-70, 70].forEach(dx => { A.rr(c, x + dx - 6, GROUND - 250, 12, 250, 5); A.P(c, '#ffffff', 4); });
    A.rr(c, x - 92, GROUND - 300, 184, 70, 14); A.P(c, '#ffffff', 5);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 9; k++) { c.fillStyle = (r + k) % 2 ? '#222' : '#fff'; c.fillRect(x - 86 + k * 19.1, GROUND - 294 + r * 10, 19.1, 10); }
    c.font = '900 30px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = A.OL; c.fillStyle = '#ffcf3a'; c.strokeText('FINISH', x, GROUND - 244); c.fillText('FINISH', x, GROUND - 244);
    c.save(); c.beginPath(); c.rect(x - 64, GROUND - 228, 128, 150); c.clip(); for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) { c.fillStyle = (r + k) % 2 ? 'rgba(30,30,30,.18)' : 'rgba(255,255,255,.25)'; c.fillRect(x - 64 + k * 22, GROUND - 228 + r * 22 + Math.sin(G.t * 4 + k) * 3, 22, 22); } c.restore();
  }
  function draw() {
    c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    A.drawScene(c, G.world.theme, W, H, G.dist, G.t, null, true);
    drawTerrain(); drawHints(); drawFinish();
    const P = G.pup, px = PUPX(), d = G.dist;
    for (const e of G.ents) if (e.k === 'flag') A.drawFlag(c, e.wx - d, e.y, 150, G.t, e.passed);
    if (G.trail === 'rainbow') { const cols = ['#ff6b6b', '#ffb84a', '#ffe14a', '#6be36b', '#4ab8ff', '#a77bff']; cols.forEach((col, k) => { c.beginPath(); P.hist.forEach((y, i) => { const x = px - 36 - i * 7, yy = y + 12 + (k - 2.5) * 5; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.lineWidth = 5.5; c.strokeStyle = col; c.globalAlpha = .9; c.stroke(); c.globalAlpha = 1; }); }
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
      const sx = e.wx - d; if (sx < -200 || sx > W + 200) continue;
      const a = e.gone ? Math.max(0, 1 - (e.fade || 0) * 2) : 1; if (a <= 0) continue; c.globalAlpha = a;
      if (e.k === 'star') A.drawStar(c, sx, e.y, e.r, G.t);
      if (e.k === 'red') { const s = 1 + Math.sin(G.t * 5 + e.ph) * .08; A.drawStar(c, sx, e.y + Math.sin(G.t * 3 + e.ph) * 4, e.r * s * (e.gone ? 1 + (e.fade || 0) * 2 : 1), G.t, false, true); }
      if (e.k === 'bub') A.drawBubble(c, sx, e.y + Math.sin(G.t * 3 + e.ph) * 4, e.r, e.label, e.col, G.t, { w: e.w, dots: e.dots, geo: e.geo, geoScale: e.geo && String(e.geo).indexOf('flag_') === 0 ? .92 : 1.02, scale: e.gone ? 1 + (e.fade || 0) : 1 });
      if (e.k === 'obs') A.drawObstacle(c, { x: sx, y: e.y, r: e.r, kind: e.kind }, G.t);
      if (e.k === 'treat') { c.font = '34px system-ui'; c.textAlign = 'center'; c.fillText(e.kind, sx, e.y + Math.sin(G.t * 5 + sx * .05) * 3); }
      if (e.k === 'pow') { c.font = '32px system-ui'; c.textAlign = 'center'; c.fillText(e.kind === 'shield' ? '🛡️' : '🧲', sx, e.y); }
      c.globalAlpha = 1;
    }
    // pup (feet at P.feet)
    c.save(); c.translate(px + (P.shake ? Math.sin(G.t * 60) * 5 : 0), P.feet - 37); c.rotate(Math.max(-.25, Math.min(.25, P.vy * .00025)));
    if (P.hurt > 0 && Math.floor(G.t * 12) % 2) c.globalAlpha = .45;
    c.scale(.82, .82);
    A.drawChar(c, G.char, G.t, { state: P.woof > 0 ? 'woof' : P.ground ? 'run' : 'idle', hat: G.hat });
    c.restore(); c.globalAlpha = 1;
    for (const p of G.pops) { c.globalAlpha = Math.min(1, p.life * 2); c.font = '800 30px ' + A.FONT; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#3b2346'; c.lineJoin = 'round'; c.strokeText(p.txt, p.x, p.y); c.fillStyle = p.col; c.fillText(p.txt, p.x, p.y); c.globalAlpha = 1; }
    if (G.cameo) { const k = G.cameo, u = Math.min(1, k.t * 4) * Math.min(1, (2.2 - k.t) * 4), x = k.side ? W - 80 : W * .55, y = H + 60 - u * 140; c.save(); c.translate(x, y); c.rotate(Math.sin(k.t * 10) * .08); A.drawSquishy(c, k.id, G.t, { state: 'woof' }); c.restore(); c.font = '800 24px ' + A.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.lineWidth = 6; c.strokeStyle = '#3b2346'; const q = D.SQUISHIES.find(q => q.id === k.id), nm = 'Yay! - ' + (q ? q.name : ''); c.globalAlpha = u; c.strokeText(nm, x, y - 70); c.fillText(nm, x, y - 70); c.globalAlpha = 1; }
  }
  function loop(now) {
    if (!G || G.ended) return;
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!G.paused) { const k = Math.max(1, Math.round(T.timeScale)), sub = Math.max(1, Math.ceil(dt / .017)), h = dt / sub; for (let i = 0; i < k * sub; i++) { update(h); if (G.ended) return; } } // fixed small steps: same physics at 30 or 120 fps
    draw();
    raf = requestAnimationFrame(loop);
  }
  // ---------------- HUD ----------------
  function esc(s) { return String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch])); }
  function hud() {
    const r = cur(), el = $('#hudTarget'); if (!el) return;
    el.classList.remove('clueHud');
    let h = '';
    if (!r) h = '<div class="tgDone">🎉</div>';
    else if (r.type === 'letter') { const L = r.l; h = `<span class="tgEmoji">${D.LETTER_EMOJI[L] || ''}</span><span class="tgBig">${L.toUpperCase()}${L}</span><span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`; }
    else if (r.type === 'word') h = `<span class="tgEmoji">${D.EMOJI[r.word] || '⭐'}</span><span class="tgWord">${r.seq.map((l, i) => `<b class="${i < r.step ? 'on' : i === r.step ? 'next' : ''}">${l.toUpperCase()}</b>`).join('')}</span>`;
    else if (r.type === 'sentence') h = `<span class="tgSent">${r.seq.map((w, i) => `<b class="${i < r.step ? 'on' : i === r.step ? 'next' : ''}">${esc(w)}</b>`).join(' ')}</span>`;
    else if (r.type === 'sight') h = `<span class="tgLabel">Find</span><span class="tgWord sight"><b class="next">${esc(r.word)}</b></span><span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`;
    else if (r.type === 'number') h = `<span class="tgBig num">${r.n}</span>${G.lv.dots ? `<span class="tgFrame">${Array.from({ length: 10 }, (_, i) => `<i class="${i < r.n ? 'on' : ''}"></i>`).join('')}</span>` : ''}<span class="tgDots">${r.seq.map((_, i) => `<i class="${i < r.step ? 'on' : ''}"></i>`).join('')}</span>`;
    else if (r.type === 'math') { const solved = r.step >= 1; h = r.miss ? `<span class="tgEq">${r.a} + <b class="${solved ? 'on' : 'q'}">${solved ? r.ans : '?'}</b> = ${r.b}</span>` : `<span class="tgEq">${r.a} ${r.op === '+' ? '+' : '−'} ${r.b} = <b class="${solved ? 'on' : 'q'}">${solved ? r.ans : '?'}</b></span>`; if (G.lv.helper && !r.miss) h += `<span class="tgBones">${'<i>🦴</i>'.repeat(r.a)}<em>${r.op === '+' ? '+' : '−'}</em>${(r.op === '+' ? '<i class="b2">🦴</i>' : '<i class="x">🦴</i>').repeat(r.b)}</span>`; else if (G.lv.helper && r.miss) h += `<span class="tgBones">${'<i>🦴</i>'.repeat(Math.min(10, r.a))}<em>+</em>${'<i class="b2">❓</i>'.repeat(Math.min(10, r.ans))}<em>=</em>${'<i>🦴</i>'.repeat(Math.min(10, r.b))}</span>`; }
    else if (r.type === 'shape') h = `<span class="tgLabel">Shape</span><span class="tgWord sight"><b class="next">${esc(r.shape)}</b></span>`;
    else if (r.type === 'clock') h = `<span class="tgLabel">Hour</span><span class="tgBig num">${r.hour}</span><span class="tgLabel">:00</span>`;
    else if (r.type === 'coin') h = `<span class="tgLabel">${esc(r.coin)}</span><span class="tgBig num">?</span>`;
    else if (r.type === 'story' || r.type === 'place' || r.type === 'compare') h = `<span class="tgSent"><b class="next">${esc(r.prompt)}</b></span>`;
    else if (r.type === 'geo') { const show = String(r.show || ''), recall = r.ask === 'recall' || show === 'listen'; const pic = recall ? 'speaker' : show; const clue = pic.indexOf('world_') === 0 || pic.indexOf('lakes_') === 0 || pic === 'pacific' || pic === 'atlantic' || pic === 'indian' || pic === 'southern' || pic === 'arctic'; const it = (D.geoItem && D.geoItem(r.ans)) || { name: r.ans }; h = `<canvas class="tgGeo${clue ? ' clue' : ''}${recall ? ' speak' : ''}" width="${clue ? 640 : 180}" height="${clue ? 360 : 140}" data-geo="${esc(pic)}"></canvas><span class="tgGeoName">${esc(it.name)}</span>`; el.classList.toggle('clueHud', clue); }
    if (G.boss) h = '<span class="tgLabel">👑 Boss</span>' + h;
    if (G.freeplay) h = '<span class="tgLabel">🧺 Free play</span>' + h;
    el.innerHTML = h; el.dataset.type = r ? r.type : 'done';
    if (r && r.type === 'geo' && window.DDGeoArt) DDGeoArt.paintHud(el);
    progBar();
  }
  function hudStars() { const s = $('#hudStars'); if (s) s.textContent = G.stars; }
  // Top-centre progress bar (like Cat Dash): fills as the level goes by, with the 3 red-star slots along it.
  function progress() { if (!G) return 0; if (G.crossedAt) return 1; if (G.finishWx) return .93 + .07 * Math.max(0, Math.min(1, 1 - (G.finishWx - G.dist - PUPX()) / (W + 340))); return Math.min(.93, (G.gBase + G.groupsDone) / Math.max(1, G.gTotal) * .93); }
  function progBar() {
    const pr = $('#hudProg'); if (!pr || !G) return; const f = progress(), key = G.grpId0 + ':' + G.red;
    if (pr._g !== G || pr._key !== key) {
      pr.innerHTML = `<div class="pbFill"></div>` + [0, 1, 2].map(i => `<span class="pbRed ${i < G.red ? 'on' : ''}" style="left:${[.3, .62, .9][i] * 100}%"><i></i></span>`).join('') + `<span class="pbFin">🏁</span><span class="pbPup">🐾</span>`;
      pr._g = G; pr._key = key;
    }
    pr.querySelector('.pbFill').style.width = (f * 100) + '%'; pr.querySelector('.pbPup').style.left = (f * 100) + '%';
    pr.dataset.red = G.red; pr.dataset.p = f.toFixed(3);
  }
  function hudRed() { progBar(); }
  // ---------------- input: tap/space = jump (again = higher), hold = float, swipe down = drop ----------------
  function bindInput() {
    const gc = $('#gameCanvas'); let y0 = null;
    gc.addEventListener('pointerdown', ev => { y0 = ev.clientY; try { gc.setPointerCapture(ev.pointerId); } catch (e) {} jump(); ev.preventDefault(); });
    gc.addEventListener('pointermove', ev => { if (y0 != null && ev.clientY - y0 > 60) { drop(); y0 = null; release(); } });
    ['pointerup', 'pointercancel'].forEach(n => gc.addEventListener(n, () => { y0 = null; release(); }));
    gc.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    const isUp = e => e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ';
    window.addEventListener('keydown', e => { if (!G || G.ended) return; if (isUp(e)) { if (!e.repeat) keys.up = 1; e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { drop(); e.preventDefault(); } });
    window.addEventListener('keyup', e => { if (isUp(e)) keys.up = 0; });
    window.addEventListener('resize', resize);
  }
  function replayPrompt() { const r = cur(); if (r) G.voiceP = AU.say(r.type === 'geo' || r.step === 0 ? promptItems(r) : promptItems(r)); }
  function pause(p) { if (G) { G.paused = p; if (!p) last = performance.now(); } }
  window.DDGame = { start, stop, bindInput, hooks, T, state: () => G, resize, replayPrompt, pause, jump, release, drop, bonk: () => G && bonk(), PUPX, lanes, groundY: wx => G && groundY(wx), consts: { H, TOP, BOT, GROUND, BASEV, LANE }, W: () => W };
})();
