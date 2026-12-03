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
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
  }
  function speakFallback(text) {
    return new Promise(res => {
      AU.fallbacks++;
      if (!window.speechSynthesis || !text) return res();
      try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .85; u.onend = u.onerror = () => res(); speechSynthesis.speak(u); setTimeout(res, 700 + text.length * 90); } catch (e) { res(); }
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
    if (ctx && ctx.state === 'running') {
      const bufs = await Promise.race([Promise.all(list.map(it => { const c = clip(it.k, it.id); return c.src ? loadBuf(c.src) : null; })), wait(4000).then(() => null)]);
      if (my !== seq) return false;
      if (bufs && bufs.every(Boolean)) return (await playBuffers(list, bufs, gap)) && my === seq;
    }
    for (const it of list) {
      if (my !== seq) return false;
      if (it.on) try { it.on(); } catch (e) {}
      const c = clip(it.k, it.id); let ok = false;
      if (c.src) ok = await playSrc(c.src);
      if (!ok && my === seq) await speakFallback(c.text);
    }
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
  // ---------------- music ----------------
  const SONGS = {
    happy: { bpm: 118, root: 60, prog: [0, 5, 7, 5], mel: [0, 2, 4, 7, 4, 2, 4, 9, 7, 4, 2, 0, 2, 4, 2, -1] },
    bounce: { bpm: 126, root: 62, prog: [0, 7, 9, 5], mel: [4, -1, 4, 7, 9, 7, 4, -1, 2, 4, 2, 0, 2, -1, 7, -1] },
    dreamy: { bpm: 104, root: 57, prog: [0, 3, 5, 7], mel: [7, 9, 12, 9, 7, 4, 2, -1, 4, 7, 9, 7, 4, 2, 0, -1] },
    march: { bpm: 122, root: 65, prog: [0, 5, 0, 7], mel: [0, 0, 4, 7, 12, -1, 9, 7, 5, 5, 4, 2, 0, -1, 7, -1] }
  };
  let music = { on: false, song: null, step: 0, next: 0, timer: 0 };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function note(type, m, t, dur, peak) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = mtof(m); o.connect(g); g.connect(musicGain); env(g, t, .01, peak, dur); o.start(t); o.stop(t + dur + .05); }
  function tick() {
    if (!music.on || !ctx) return;
    const s = SONGS[music.song] || SONGS.happy, sp = 60 / s.bpm / 2;
    while (music.next < ctx.currentTime + .25) {
      const t = music.next, st = music.step, bar = Math.floor(st / 8) % 4, ch = s.root + s.prog[bar];
      if (st % 2 === 0) note('triangle', ch - 12 + (st % 4 === 2 ? 7 : 0), t, sp * 1.6, .32);
      if (st % 4 === 2) { [0, 4, 7].forEach(iv => note('sine', ch + iv, t, sp * .9, .06)); }
      const m = s.mel[(st + bar * 3) % 16]; if (m >= 0 && st % 1 === 0) note('square', s.root + 12 + m, t, sp * .8, .05);
      if (st % 4 === 0) { try { noise(t, .03, .08, 6000); } catch (e) {} }
      music.next += sp; music.step++;
    }
  }
  function playMusic(song) {
    if (!audioCtx()) return;
    if (music.on && music.song === song) return;
    music.song = song; music.on = true; music.step = 0; music.next = ctx.currentTime + .1;
    clearInterval(music.timer); music.timer = setInterval(tick, 90);
    musicGain.gain.cancelScheduledValues(ctx.currentTime); musicGain.gain.setTargetAtTime(opts.music ? .5 : 0, ctx.currentTime, .3);
  }
  function stopMusic() { music.on = false; clearInterval(music.timer); if (musicGain) musicGain.gain.setTargetAtTime(0, ctx.currentTime, .1); }
  function setOpts(o) {
    Object.assign(opts, o);
    if (ctx) { musicGain.gain.setTargetAtTime(opts.music && music.on ? .5 : 0, ctx.currentTime, .1); voiceGain.gain.value = opts.voice ? 1 : 0; }
    if (!opts.voice) stopVoice();
  }
  window.DDAudio = { say, sfx, preload, unlock, playMusic, stopMusic, setOpts, stopVoice, clip, AU, ctx: () => ctx, opts };
})();
