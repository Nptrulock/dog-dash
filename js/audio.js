/* Dog Dash audio: pre-recorded AvaNeural voice clips (Web Audio, HTML <audio> fallback, then speechSynthesis),
   synthesized barks / squishy sounds / chimes, and a cheerful Web Audio music loop. */
(function () {
  const M = window.AUDIO_MANIFEST || { ln: [], ls: [], w: [], s: [], n: [], p: [] };
  const D = window.DD_DATA;
  const SET = {}; ['ln', 'ls', 'w', 's', 'n', 'p'].forEach(k => SET[k] = new Set(M[k] || []));
  const SOUND_TEXT = { a: 'ah', b: 'buh', c: 'kuh', d: 'duh', e: 'eh', f: 'fff', g: 'guh', h: 'huh', i: 'ih', j: 'juh', k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', o: 'aw', p: 'puh', q: 'kwuh', r: 'rrr', s: 'sss', t: 'tuh', u: 'uh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz' };
  const AU = window.__AU = { log: [], errors: [], fallbacks: 0, unlocked: false };
  const opts = { music: 1, sfx: 1, voice: 1 };
  let ctx = null, master = null, voiceGain = null, sfxGain = null, musicGain = null, voiceEl = null, seq = 0, active = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function clip(k, id) {
    id = String(id);
    if (k === 'w') { const key = D.wordKey(id); return { src: SET.w.has(key) ? 'audio/w/' + key + '.mp3' : null, text: id.toLowerCase() }; }
    if (k === 's') { const key = D.wordKey(id); return { src: SET.s.has(key) ? 'audio/s/' + key + '.mp3' : null, text: id.toLowerCase() }; }
    if (k === 'p') return { src: SET.p.has(id) ? 'audio/p/' + id + '.mp3' : null, text: D.PHRASES[id] || id };
    if (k === 'ln') return { src: SET.ln.has(id) ? 'audio/ln/' + id + '.mp3' : null, text: id.toUpperCase() };
    if (k === 'ls') return { src: SET.ls.has(id) ? 'audio/ls/' + id + '.mp3' : null, text: SOUND_TEXT[id] || id };
    if (k === 'n') return { src: SET.n.has(id) ? 'audio/n/' + id + '.mp3' : null, text: D.NUM_WORDS[+id] || id };
    return { src: null, text: id };
  }
  function audioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
        voiceGain = ctx.createGain(); voiceGain.connect(master);
        sfxGain = ctx.createGain(); sfxGain.gain.value = .55; sfxGain.connect(master);
        musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
      } catch (e) { return null; }
    }
    if (ctx.state !== 'running') { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
    return ctx;
  }
  function ensureVoice() { if (!voiceEl) { voiceEl = new Audio(); voiceEl.preload = 'auto'; voiceEl.setAttribute('playsinline', ''); voiceEl.playsInline = true; } return voiceEl; }
  const SILENT = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
  function unlock() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    audioCtx();
    try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) {}
    try { const a = ensureVoice(); a.src = SILENT; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    AU.unlocked = true;
  }
  ['pointerdown', 'touchend'].forEach(ev => document.addEventListener(ev, () => { if (AU.unlocked) audioCtx(); }, { passive: true, capture: true }));
  const BUF = new Map();
  function decode(ab) { return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  function loadBuf(src) {
    if (!BUF.has(src)) {
      const c = audioCtx();
      BUF.set(src, !c ? Promise.resolve(null) : fetch(src).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then(decode)
        .catch(e => { AU.errors.push('decode ' + src + ' ' + e); BUF.delete(src); return null; }));
    }
    return BUF.get(src);
  }
  function norm(items) { if (!Array.isArray(items[0]) && !(items[0] && items[0].k)) items = [items]; return items.map(it => Array.isArray(it) ? { k: it[0], id: it[1], on: it[2] } : it); }
  function preload(items) { if (!audioCtx()) return; norm(items).forEach(it => { const c = clip(it.k, it.id); if (c.src) loadBuf(c.src); }); }
  function stopVoice() {
    if (active) { const a = active; active = null; a.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); a.timers.forEach(clearTimeout); a.resolve(false); }
    if (voiceEl) try { voiceEl.pause(); } catch (e) {}
    if (window.speechSynthesis) try { speechSynthesis.cancel(); speechSynthesis.resume(); } catch (e) {}
  }
  function speakFallback(text) {
    return new Promise(res => {
      AU.fallbacks++;
      if (!window.speechSynthesis || !text) return res();
      try {
        try { speechSynthesis.cancel(); speechSynthesis.resume(); } catch (e) {}
        const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .95; u.onend = u.onerror = () => res();
        // iPad Safari often drops speak() if it follows cancel() in the same turn.
        setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) { res(); } }, 40);
        setTimeout(res, 780 + text.length * 90);
      } catch (e) { res(); }
    });
  }
  function playSrc(src) {
    return new Promise(res => {
      const a = ensureVoice(); let done = false;
      const fin = ok => { if (done) return; done = true; a.onended = a.onerror = null; res(ok); };
      a.onended = () => fin(true); a.onerror = () => { AU.errors.push(src); fin(false); };
      try {
        a.src = src; a.volume = opts.voice ? 1 : 0;
        const rec = { src, t: Date.now(), ok: null, html: true }; AU.log.push(rec); if (AU.log.length > 400) AU.log.shift();
        const p = a.play(); if (p && p.then) p.then(() => rec.ok = true).catch(err => { rec.ok = false; AU.errors.push(src + ' ' + (err && err.name)); fin(false); }); else rec.ok = true;
        setTimeout(() => { if (!a.currentTime) fin(false); }, 2500); setTimeout(() => fin(true), 12000);
      } catch (e) { fin(false); }
    });
  }
  function playBuffers(list, bufs, gap) {
    return new Promise(resolve => {
      const c = ctx; let t = c.currentTime + .02; const A = { nodes: [], timers: [], resolve }; active = A;
      bufs.forEach((b, i) => {
        const it = list[i], s = c.createBufferSource(); s.buffer = b; s.connect(voiceGain); s.start(t); A.nodes.push(s);
        const at = t, src = clip(it.k, it.id).src;
        A.timers.push(setTimeout(() => { if (active !== A) return; AU.log.push({ src, t: Date.now(), ok: true, wa: true }); if (AU.log.length > 400) AU.log.shift(); if (it.on) try { it.on(); } catch (e) {} }, Math.max(0, (at - c.currentTime) * 1000)));
        t += b.duration + (i < bufs.length - 1 ? gap : 0);
      });
      A.timers.push(setTimeout(() => { if (active === A) { active = null; resolve(true); } }, (t - c.currentTime) * 1000 + 30));
    });
  }
  // say([['p','welcome'],['w','cat']], {gap}) -> Promise<bool>
  async function say(items, o) {
    o = o || {}; const my = ++seq; stopVoice();
    if (!opts.voice) return false;
    const list = norm(items); const gap = (o.gap == null ? 60 : o.gap) / 1000;
    AU.lastSay = list.map(it => { const c = clip(it.k, it.id); return { k: it.k, id: String(it.id), src: c.src, text: c.text }; });
    if (ctx && ctx.state === 'running') {
      const bufs = await Promise.race([Promise.all(list.map(it => { const c = clip(it.k, it.id); return c.src ? loadBuf(c.src) : null; })), wait(4000).then(() => null)]);
      if (my !== seq) return false;
      if (bufs && bufs.every(Boolean)) return (await playBuffers(list, bufs, gap)) && my === seq;
    }
    // HTML-audio / speechSynthesis path: play clips in order, and join any failed clips into one utterance
    // so iPad TTS says "five plus three" instead of restarting on "What is" / each word.
    let pending = [];
    const flushSpeak = async () => { if (!pending.length || my !== seq) { pending = []; return; } const text = pending.join(' '); pending = []; await speakFallback(text); };
    for (const it of list) {
      if (my !== seq) return false;
      if (it.on) try { it.on(); } catch (e) {}
      const c = clip(it.k, it.id); let ok = false;
      if (c.src) ok = await playSrc(c.src);
      if (ok) await flushSpeak();
      else if (my === seq) pending.push(c.text);
    }
    await flushSpeak();
    return my === seq;
  }
  // ---------------- synth sfx ----------------
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function osc(type, f0, f1, t, dur, peak, dest, filt) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    let n = o; if (filt) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filt; f.Q.value = 4; o.connect(f); n = f; }
    n.connect(g); g.connect(dest || sfxGain); env(g, t, .01, peak, dur); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, peak, freq) {
    const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = 1.2;
    s.connect(f); f.connect(g); g.connect(sfxGain); env(g, t, .005, peak, dur); s.start(t);
  }
  const SFX = {
    woof(t) { osc('sawtooth', 420, 170, t, .2, .5, null, 1100); osc('square', 210, 95, t, .2, .25, null, 700); noise(t, .08, .3, 900); osc('sawtooth', 380, 160, t + .22, .18, .4, null, 1000); },
    arf(t) { osc('sawtooth', 620, 300, t, .14, .45, null, 1600); noise(t, .05, .25, 1500); osc('sawtooth', 560, 260, t + .16, .12, .35, null, 1500); },
    yip(t) { osc('square', 900, 1300, t, .07, .3, null, 2500); osc('sawtooth', 1200, 700, t + .07, .1, .3, null, 2600); },
    squeak(t) { osc('sine', 900, 1800, t, .12, .45); osc('sine', 1400, 2200, t + .14, .1, .35); },
    boing(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(600, t + .1); o.frequency.exponentialRampToValueAtTime(300, t + .35); o.connect(g); g.connect(sfxGain); env(g, t, .01, .5, .4); o.start(t); o.stop(t + .5); },
    gobble(t) { for (let i = 0; i < 5; i++) osc('square', 520 - i * 20, 380, t + i * .07, .06, .25, null, 1400); },
    meow(t) { const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3; o.frequency.setValueAtTime(500, t); o.frequency.linearRampToValueAtTime(800, t + .15); o.frequency.linearRampToValueAtTime(450, t + .45); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2000, t + .15); f.frequency.linearRampToValueAtTime(700, t + .45); o.connect(f); f.connect(g); g.connect(sfxGain); env(g, t, .03, .45, .45); o.start(t); o.stop(t + .55); },
    blip(t) { [392, 523, 659, 784].forEach((f, i) => osc('square', f, 0, t + i * .06, .06, .18)); },
    chirp(t) { [0, .09, .18].forEach((d, i) => osc('sine', 2200 + i * 300, 3400, t + d, .06, .3)); },
    jingle(t) { [1568, 2093, 1760, 2349, 1976].forEach((f, i) => { osc('triangle', f, 0, t + i * .05, .25, .18); osc('sine', f * 2.01, 0, t + i * .05, .15, .06); }); },
    screech(t) { osc('sawtooth', 1800, 2600, t, .08, .2, null, 4000); osc('square', 2600, 1700, t + .09, .12, .16, null, 4200); },
    warble(t) { const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = 700; l.frequency.value = 14; lg.gain.value = 180; l.connect(lg); lg.connect(o.frequency); o.frequency.linearRampToValueAtTime(1100, t + .5); o.connect(g); g.connect(sfxGain); env(g, t, .02, .35, .5); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); },
    hum(t) { osc('triangle', 220, 260, t, .45, .35, null, 900); osc('sine', 330, 390, t, .45, .2); },
    spooky(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.linearRampToValueAtTime(520, t + .3); o.frequency.linearRampToValueAtTime(260, t + .7); o.connect(g); g.connect(sfxGain); env(g, t, .08, .35, .7); o.start(t); o.stop(t + .85); },
    rattle(t) { for (let i = 0; i < 7; i++) { noise(t + i * .045, .03, .25, 2500 + (i % 2) * 1200); osc('square', 900 + (i % 2) * 300, 0, t + i * .045, .02, .08); } },
    purr(t) { for (let i = 0; i < 9; i++) osc('sawtooth', 70, 60, t + i * .05, .04, .25, null, 400); },
    roar(t) { osc('sawtooth', 260, 140, t, .45, .4, null, 900); noise(t, .4, .25, 600); },
    whistle(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(2600, t + .15); o.frequency.exponentialRampToValueAtTime(1800, t + .35); o.connect(g); g.connect(sfxGain); env(g, t, .02, .3, .35); o.start(t); o.stop(t + .45); },
    bloop(t) { osc('sine', 300, 900, t, .12, .45); osc('sine', 250, 700, t + .15, .12, .35); },
    sparkle(t) { [1319, 1568, 1976, 2637, 3136].forEach((f, i) => osc('sine', f, 0, t + i * .045, .2, .16)); },
    quack(t) { osc('sawtooth', 520, 380, t, .14, .4, null, 1300); osc('sawtooth', 500, 360, t + .17, .14, .35, null, 1200); },
    catch(t) { [784, 1047, 1319].forEach((f, i) => osc('triangle', f, 0, t + i * .05, .14, .3)); },
    star(t) { osc('triangle', 1568, 2093, t, .1, .2); },
    combo(t) { [523, 659, 784, 1047, 1319].forEach((f, i) => osc('triangle', f, 0, t + i * .05, .16, .25)); },
    oops(t) { osc('sine', 330, 220, t, .25, .3); },
    pop(t) { osc('sine', 600, 1200, t, .05, .3); noise(t, .04, .15, 3000); },
    checkpoint(t) { [523, 784, 1047].forEach((f, i) => osc('square', f, 0, t + i * .09, .12, .14)); },
    bump(t) { this.boing(t); },
    win(t) { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => osc('triangle', f, 0, t + i * .11, .2, .3)); },
    tap(t) { osc('sine', 700, 900, t, .05, .15); },
    unlock(t) { [659, 784, 988, 1319, 1568].forEach((f, i) => osc('triangle', f, 0, t + i * .07, .2, .3)); }
  };
  function sfx(name, delay) {
    if (!opts.sfx || !audioCtx() || ctx.state !== 'running' || !SFX[name]) return;
    try { SFX[name].call(SFX, ctx.currentTime + .01 + (delay || 0)); } catch (e) {}
  }
  // ---------------- music: public-domain tunes "sung" by a synthesized dog choir ----------------
  // Melodies are written in C (or G) as "Note:beats"; R = rest. Chords are auto-picked per 2 beats.
  const SONGS = {
    twinkle: { name: 'Twinkle, Twinkle, Little Star', bpm: 140, key: 0, mel: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2' },
    bingo: { name: 'B-I-N-G-O', bpm: 146, key: 0, mel: 'G4 C5 C5 G4 G4 A4 A4 G4 G4 C5 C5 D5 D5 E5:3 R E5 E5 F5 F5 F5 D5 D5 E5 E5 E5 C5 C5 D5 D5 D5 C5 B4 G4 A4 B4 C5:2 C5:2' },
    macdonald: { name: 'Old MacDonald Had a Farm', bpm: 148, key: 7, mel: 'G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3 D4 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3 D4:.5 D4:.5 G4 G4 G4 D4:.5 D4:.5 G4 G4 G4:2 G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 G4:.5 G4:.5 G4 G4 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:4' },
    wheels: { name: 'The Wheels on the Bus', bpm: 144, key: 0, mel: 'G3 C4:.5 C4:.5 C4 E4 G4 E4 C4:2 D4 B3 G3:2 G4 E4 C4:2 G3 C4:.5 C4:.5 C4 E4 G4 E4 C4:2 D4:2 G3:2 C4:3 R' },
    happy: { name: "If You're Happy and You Know It", bpm: 140, key: 0, mel: 'G4:.5 G4:.5 C5 C5 C5 C5 B4:.5 C5:.5 D5:2 R G4:.5 G4:.5 D5 D5 D5 D5 C5:.5 D5:.5 E5:2 R E5:.5 E5:.5 F5 F5 F5 D5 D5 E5 E5 E5 C5 C5:.5 B4:.5 A4 A4 B4 C5:2 R:2' },
    rowboat: { name: 'Row, Row, Row Your Boat', bpm: 138, key: 0, mel: 'C4:1.5 C4:1.5 C4 D4:.5 E4:1.5 E4 D4:.5 E4 F4:.5 G4:3 C5:.5 C5:.5 C5:.5 G4:.5 G4:.5 G4:.5 E4:.5 E4:.5 E4:.5 C4:.5 C4:.5 C4:.5 G4 F4:.5 E4 D4:.5 C4:3' },
    yankee: { name: 'Yankee Doodle', bpm: 136, key: 0, mel: 'C4:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 D4 C4:.5 C4:.5 D4:.5 E4:.5 C4 B3 C4:.5 C4:.5 D4:.5 E4:.5 F4:.5 E4:.5 D4:.5 C4:.5 B3:.5 G3:.5 A3:.5 B3:.5 C4 C4 A3:.75 B3:.25 A3:.5 G3:.5 A3:.5 B3:.5 C4 G3:.75 A3:.25 G3:.5 F3:.5 E3 G3 A3:.75 B3:.25 A3:.5 G3:.5 A3:.5 B3:.5 C4:.5 A3:.5 G3:.5 C4:.5 B3:.5 D4:.5 C4 C4' },
    jingle: { name: 'Jingle Bells', bpm: 150, key: 0, mel: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2 E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 G4 G4 F4 D4 C4:4' },
    tell: { name: 'William Tell Overture (gallop)', bpm: 132, key: 0, mel: 'G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 D5:.5 E5:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 G4:.5 C5:.25 C5:.25 E5:.5 D5:.5 B4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 G4:.5 G4:.25 G4:.25 C5:.5 D5:.5 E5:.5 C5:.25 E5:.25 G5 F5:.5 E5:.5 D5:.5 C5:1.5 R:.5' },
    spider: { name: 'The Itsy Bitsy Spider', bpm: 138, key: 0, mel: 'G3:.5 C4 C4:.5 C4 D4:.5 E4:1.5 E4 E4:.5 D4 C4:.5 D4 E4:.5 C4:3 E4:1.5 E4 F4:.5 G4:1.5 G4:1.5 F4 E4:.5 F4 G4:.5 E4:3 C4:1.5 C4 D4:.5 E4:1.5 E4:1.5 D4 C4:.5 D4 E4:.5 C4:1.5 G3 G3:.5 C4 C4:.5 C4 D4:.5 E4:1.5 E4 E4:.5 D4 C4:.5 D4 E4:.5 C4:2.5' },
    camptown: { name: 'Camptown Races', bpm: 144, key: 0, mel: 'G4:.5 G4:.5 E4:.5 G4:.5 A4:.5 G4:.5 E4 E4:.5 D4:1.5 E4:.5 D4:1.5 G4:.5 G4:.5 E4:.5 G4:.5 A4:.5 G4:.5 E4 D4:.5 D4:.5 E4:.5 D4:.5 C4:2 C4:.75 C4:.25 E4:.5 G4:.5 C5:2 A4:.75 A4:.25 C5:.5 A4:.5 G4:2 E4:.5 G4:.5 G4:.5 E4:.5 G4:.5 A4:.5 G4:.5 E4 D4:.5 D4:.5 E4:.5 D4:.5 C4:2' },
    entertainer: { name: 'The Entertainer', bpm: 112, key: 0, mel: 'D4:.25 D#4:.25 E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 C5:.25 D5:.25 D#5:.25 E5:.25 C5:.25 D5:.25 E5:.5 B4:.25 D5:.5 C5:1.5 D4:.25 D#4:.25 E4:.25 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 A4:.25 G4:.25 F#4:.25 A4:.25 C5:.25 E5:.5 D5:.25 C5:.25 A4:.25 D5:1.5' },
    cancan: { name: 'Can-Can (Galop Infernal)', bpm: 120, key: 0, mel: 'C4:.5 C4:.5 D4:.25 F4:.25 E4:.25 D4:.25 G4:.5 G4:.5 G4:.25 A4:.25 E4:.25 F4:.25 D4:.5 D4:.5 D4:.25 F4:.25 E4:.25 D4:.25 C4:.25 C5:.25 B4:.25 A4:.25 G4:.25 F4:.25 E4:.25 D4:.25 C4:.5 C4:.5 D4:.25 F4:.25 E4:.25 D4:.25 G4:.5 G4:.5 G4:.25 A4:.25 E4:.25 F4:.25 D4:.25 G4:.25 D4:.25 E4:.25 C4 R' },
    weasel: { name: 'Pop Goes the Weasel', bpm: 120, key: 0, mel: 'C4 C4:.5 D4 D4:.5 E4:.5 G4:.5 E4:.5 C4 G3:.5 C4 C4:.5 D4 D4:.5 E4:1.5 C4 G3:.5 C4 C4:.5 D4 D4:.5 E4:.5 G4:.5 E4:.5 C4 R:.5 A4:1.5 D4 F4:.5 E4:1.5 C4:1.5' },
    mary: { name: 'Mary Had a Little Lamb', bpm: 132, key: 0, mel: 'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:2' },
    london: { name: 'London Bridge', bpm: 128, key: 0, mel: 'G4 A4 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4 A4 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4:2 C4:2' },
    frere: { name: 'Frere Jacques', bpm: 120, key: 0, mel: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2' },
    susanna: { name: 'Oh Susanna', bpm: 132, key: 0, mel: 'C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 C4 D4:2 C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 D4 C4:2' },
    mountain: { name: "She'll Be Coming Round the Mountain", bpm: 136, key: 0, mel: 'C4 F4 F4 F4 F4 F4 F4 A4 C5 A4 F4:2 F4 A4 A4 A4 A4 A4 C5 C5 A4 F4:2 C5 C5 C5 A4 C5 A4 F4 D4 C4 F4 F4 F4 E4 D4 C4:2' },
    oldman: { name: 'This Old Man', bpm: 130, key: 0, mel: 'G4 E4 G4:2 G4 E4 G4:2 A4 G4 F4 E4 D4 E4 F4:2 G4 E4 G4:2 G4 E4 G4:2 A4 G4 F4 E4 D4:2 C4:2' },
    skip: { name: 'Skip to My Lou', bpm: 134, key: 0, mel: 'C4 C4 C4 E4 G4 G4 G4:2 A4 A4 A4 C5 G4:2 G4 E4 E4 E4 G4 C4 C4 C4:2 D4 D4 D4 F4 E4 D4 C4:2' },
    saints: { name: 'When the Saints Go Marching In', bpm: 126, key: 0, mel: 'C4 E4 F4 G4:3 C4 E4 F4 G4:3 C4 E4 F4 G4 E4 C4 E4 D4:3 E4 E4 D4 C4 C4 E4 G4 G4 G4 F4:2 E4 F4 G4 E4 C4 D4 C4:3' },
    clementine: { name: 'Oh My Darling Clementine', bpm: 120, key: 0, mel: 'C4 C4 C4 G3 A3 A3 A3 E4 G4 G4 E4 C4 D4 D4 D4:2 D4 E4 D4 C4 C4 B3 A3 G3:2 C4 C4 C4 G3 A3 A3 A3 E4 G4 G4 E4 C4 D4 D4 G4 E4 C4:2' },
    railroad: { name: "I've Been Working on the Railroad", bpm: 128, key: 0, mel: 'C4 C4 C4 E4 G4:2 E4 G4:2 A4:2 G4:3 E4 E4 E4 G4 C5:2 G4 C5:2 D5 C5:3 G4 A4 G4 E4 C4 D4 E4 D4 C4:3' },
    lou: { name: 'Skip to My Lou (reprise)', bpm: 140, key: 5, mel: 'F4 F4 F4 A4 C5 C5 C5:2 D5 D5 D5 F5 C5:2 C5 A4 A4 A4 C5 F4 F4 F4:2 G4 G4 G4 Bb4 A4 G4 F4:2' },
    polly: { name: 'Polly Wolly Doodle', bpm: 138, key: 0, mel: 'C4 F4 F4 F4 F4 A4 C5:2 A4 F4 A4 C5 A4 F4:2 C4 F4 F4 F4 F4 A4 C5 A4 G4 F4 E4 D4 C4:2' },
    home: { name: 'Home on the Range', bpm: 112, key: 0, mel: 'C4 F4 F4 A4 C5 C5 D5 C5 A4 F4 G4 A4 G4 F4:2 C4 F4 F4 A4 C5 C5 D5 C5 A4 G4 F4 E4 D4 C4:2' },
    buffalo: { name: 'Buffalo Gals', bpm: 130, key: 0, mel: 'C4 C4 E4 G4 G4 E4 C4 D4 E4 D4 C4:2 C4 C4 E4 G4 G4 A4 G4 E4 D4 E4 D4 C4:2' },
    turkey: { name: 'Turkey in the Straw', bpm: 140, key: 0, mel: 'G4 G4 A4 G4 E4 G4 C5:2 G4 G4 A4 G4 E4 D4 C4:2 C4 E4 G4 G4 A4 G4 E4 C4 D4 E4 D4 C4:2' },
    shortnin: { name: "Shortnin' Bread", bpm: 134, key: 0, mel: 'C4 C4 C4 E4 G4 G4 E4 C4 D4 D4 D4 F4 E4 D4 C4:2 C4 C4 C4 E4 G4 A4 G4 E4 D4 E4 D4 C4:2' },
    grace: { name: 'Amazing Grace', bpm: 100, key: 0, mel: 'C4 F4:2 A4 F4 A4:2 G4 F4:2 D4 C4:2 C4 F4:2 A4 F4 A4:2 C5:2 A4 C5 A4 F4:2 C4 D4 F4:3' },
    muffin: { name: 'Do You Know the Muffin Man', bpm: 126, key: 0, mel: 'C4 C4 C4 D4 E4 E4 D4 C4 E4 F4 G4:2 C4 C4 C4 D4 E4 E4 D4 C4 G4 F4 E4 D4 C4:2' }
  };
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function parseMel(s) { const out = []; let b = 0; s.trim().split(/\s+/).forEach(tok => { const [n, d] = tok.split(':'), dur = d ? +d : 1; if (n !== 'R') { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (m) out.push({ b, d: dur, m: 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) }); } b += dur; }); return { notes: out, len: Math.ceil(b / 2) * 2 }; }
  const CHORDS = [[0, 0], [5, 0], [7, 0], [9, 1], [2, 1]]; // I IV V vi ii  (root offset, minor?)
  function compile(id) {
    const s = SONGS[id]; if (!s) return null; if (s.c) return s.c;
    const { notes, len } = parseMel(s.mel), mean = notes.reduce((a, n) => a + n.m, 0) / notes.length, tr = Math.round(64 - mean);
    notes.forEach(n => n.m += tr); const key = 60 + s.key + tr - 12 * Math.round((s.key + tr) / 12), chords = []; let prev = 0;
    for (let w = 0; w < len; w += 2) {
      const pcs = {}; notes.forEach(n => { const o = Math.min(n.b + n.d, w + 2) - Math.max(n.b, w); if (o > 0) { const pc = ((n.m - key) % 12 + 12) % 12; pcs[pc] = (pcs[pc] || 0) + o * (n.b >= w && n.b < w + .01 ? 1.5 : 1); } });
      let best = 0, bs = -1; CHORDS.forEach(([r, mi], i) => { const tones = [r, (r + (mi ? 3 : 4)) % 12, (r + 7) % 12]; let sc = tones.reduce((a, t) => a + (pcs[t] || 0), 0) + (i === prev ? .3 : 0) + (i === 0 ? .2 : i === 2 ? .15 : i === 1 ? .1 : 0); if (w + 2 >= len) sc += i === 0 ? 2 : 0; if (sc > bs) { bs = sc; best = i; } });
      prev = best; const [r, mi] = CHORDS[best]; chords.push({ root: key + r, tri: [0, mi ? 3 : 4, 7] });
    }
    return (s.c = { notes, len, chords, bpm: s.bpm, key });
  }
  let music = { on: false, song: null, beat: 0, t0: 0, timer: 0, notes: 0, events: 0, loops: 0 };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(type, m, t, dur, peak, filt) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = mtof(m); let n = o; if (filt) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filt; o.connect(f); n = f; } n.connect(g); g.connect(musicGain); env(g, t, .008, peak, dur); o.start(t); o.stop(t + dur + .05); }
  function mnoise(t, dur, peak, freq, type) { const len = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = 1; s.connect(f); f.connect(g); g.connect(musicGain); env(g, t, .003, peak, dur); s.start(t); }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); o.connect(g); g.connect(musicGain); env(g, t, .004, .55, .16); o.start(t); o.stop(t + .2); }
  // One sung dog note: woof (low), arf (middle), yip (high), howl (long notes, with vibrato).
  function dogNote(m, t, beats, spb) {
    const f = mtof(m), long = beats >= 1.2, kind = long ? 'howl' : m < 64 ? 'woof' : m <= 72 ? 'arf' : 'yip';
    const dur = long ? Math.min(beats * spb * .92, 1.6) : Math.min(beats * spb * .85, kind === 'yip' ? .13 : kind === 'arf' ? .18 : .22);
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), mix = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 7;
    o.frequency.setValueAtTime(f * (long ? .94 : 1.22), t); o.frequency.exponentialRampToValueAtTime(f, t + (long ? .09 : .045));
    o2.frequency.setValueAtTime(f * (long ? .94 : 1.22) / 2, t); o2.frequency.exponentialRampToValueAtTime(f / 2, t + (long ? .09 : .045));
    if (!long) { o.frequency.exponentialRampToValueAtTime(f * .82, t + dur); o2.frequency.exponentialRampToValueAtTime(f * .41, t + dur); }
    const F = { woof: [520, 1100], arf: [850, 1600], yip: [1500, 2600], howl: [700, 1250] }[kind];
    f1.type = 'bandpass'; f1.Q.value = 4; f2.type = 'bandpass'; f2.Q.value = 6;
    f1.frequency.setValueAtTime(F[0], t); f2.frequency.setValueAtTime(F[1], t);
    if (long) { f1.frequency.linearRampToValueAtTime(F[0] * 1.5, t + dur * .5); f2.frequency.linearRampToValueAtTime(F[1] * 1.2, t + dur * .5); const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * .018; l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); l.start(t); l.stop(t + dur + .05); }
    o.connect(mix); o2.connect(mix); mix.gain.value = .6; mix.connect(f1); mix.connect(f2); f1.connect(g); f2.connect(g); g.connect(musicGain);
    const pk = kind === 'woof' ? 1.5 : kind === 'yip' ? 1.0 : 1.25;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + .012); if (long) g.gain.setTargetAtTime(pk * .65, t + .08, .08); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
    mnoise(t, .035, kind === 'yip' ? .08 : .14, kind === 'woof' ? 700 : 1500);
    music.notes++; music.lastKind = kind;
  }
  function scheduleBeatSlice(c, b0, b1, tAt) {
    // melody notes starting in [b0,b1)
    const spb = 60 / c.bpm;
    for (const n of c.notes) if (n.b >= b0 && n.b < b1) dogNote(n.m, tAt(n.b), n.d, spb);
    // backing per half-beat
    for (let h = Math.ceil(b0 * 2 - 1e-6) / 2; h < b1 - 1e-6; h += .5) {
      const t = tAt(h), ch = c.chords[Math.floor(h / 2) % c.chords.length], beat = h % 4, sub = h % 1, r = ch.root;
      if (sub === 0) { if (beat === 0 || beat === 2) kick(t); if (beat === 1 || beat === 3) { mnoise(t, .12, .28, 1800); tone('triangle', 50 + (r % 12), t, .05, .12); } }
      mnoise(t, .03, sub ? .07 : .05, 8000, 'highpass');
      if (sub === 0) tone('triangle', r - 24 + (h % 2 ? 7 : 0), t, spb * .8, .42, 900);
      else { ch.tri.forEach(iv => tone('square', r + iv, t, spb * .22, .035, 2200)); tone('triangle', r - 24 + (h % 2 >= 1 ? 7 : 12), t, spb * .3, .22, 900); }
      const arp = [0, 1, 2, 1][Math.round(h * 2) % 4]; tone('sine', r + 12 + ch.tri[arp], t, spb * .4, .07);
      music.events++;
    }
  }
  function tick() {
    if (!music.on || !ctx) return; const c = compile(music.song); if (!c) return;
    const spb = 60 / c.bpm, now = ctx.currentTime, ahead = now + .3;
    if (music.next < now - .5) { music.next = now + .05; }
    while (music.next < ahead) {
      const b0 = music.beat % c.len, b1 = b0 + .5, base = music.next - b0 * spb;
      scheduleBeatSlice(c, b0, Math.min(b1, c.len), b => base + b * spb);
      music.beat += .5; music.next += spb * .5; if (music.beat % c.len === 0) music.loops++;
    }
  }
  function vol() { return opts.music ? .5 * (opts.musicVol == null ? .7 : opts.musicVol) : 0; }
  function playMusic(song) {
    if (!SONGS[song]) song = 'bingo';
    if (!audioCtx()) return;
    if (music.on && music.song === song) return;
    music.song = song; music.on = true; music.beat = 0; music.next = ctx.currentTime + .12;
    clearInterval(music.timer); music.timer = setInterval(tick, 60); tick();
    musicGain.gain.cancelScheduledValues(ctx.currentTime); musicGain.gain.setValueAtTime(0, ctx.currentTime); musicGain.gain.setTargetAtTime(vol(), ctx.currentTime + .05, .2);
  }
  function stopMusic() { music.on = false; clearInterval(music.timer); if (musicGain) musicGain.gain.setTargetAtTime(0, ctx.currentTime, .1); }
  function setOpts(o) {
    Object.assign(opts, o);
    if (ctx) { musicGain.gain.setTargetAtTime(music.on ? vol() : 0, ctx.currentTime, .1); voiceGain.gain.value = opts.voice ? 1 : 0; }
    if (!opts.voice) stopVoice();
  }
  const musicState = () => ({ on: music.on, song: music.song, name: SONGS[music.song] && SONGS[music.song].name, notes: music.notes, events: music.events, loops: music.loops, bpm: SONGS[music.song] && SONGS[music.song].bpm, gain: musicGain ? musicGain.gain.value : 0, ctx: ctx && ctx.state });
  window.DDAudio = { say, sfx, preload, unlock, playMusic, stopMusic, setOpts, stopVoice, clip, AU, ctx: () => ctx, opts, SONGS, compile, musicState, SFX_NAMES: Object.keys(SFX) };
})();
