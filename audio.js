/* Mental Maths — procedural music + sound effects (WebAudio, no audio files) */
(function () {
  'use strict';
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const TRACKS = {
    sakura: { name: 'Cherry Blossoms · Tomomi Kato', file: 'audio/cherry-blossoms.mp3' },
    calm:  { name: 'Shizuka · Calm Focus',  bpm: 60,  root: 57, wave: 'triangle', prog: [[0, 7, 12], [0, 7, 12], [-5, 2, 7], [-5, 2, 7]], scale: [0, 2, 3, 7, 8], drums: 0, density: .5, lp: 2600 },   /* hirajoshi */
    flow:  { name: 'Kissaten · Lo-fi Flow', bpm: 76,  root: 55, wave: 'triangle', prog: [[0, 7, 12], [5, 12, 17], [0, 7, 12], [-2, 5, 10]], scale: [0, 2, 5, 7, 9], drums: 1, density: .7, lp: 2000 },   /* yo */
    drive: { name: 'Hayate · Energy Drive', bpm: 108, root: 52, wave: 'square',   prog: [[0, 7, 12], [0, 7, 12], [1, 8, 13], [0, 7, 12]], scale: [0, 1, 5, 7, 8], drums: 2, density: .8, lp: 2800 }    /* in */
  };
  let ctx, master, music, sfx, delay, analyser, filt;
  let fileEl = null, fileGain = null;
  function startFile() {
    if (!fileEl) { fileEl = new Audio(); fileEl.loop = true; fileEl.preload = 'none'; fileEl.crossOrigin = 'anonymous'; try { const src = ctx.createMediaElementSource(fileEl); fileGain = ctx.createGain(); src.connect(fileGain); fileGain.connect(master); } catch (e) { } }
    const url = TRACKS[track].file; if (fileEl.getAttribute('data-src') !== url) { fileEl.src = url; fileEl.setAttribute('data-src', url); }
    if (fileGain) fileGain.gain.value = vol.m; else fileEl.volume = vol.m;
    const p = fileEl.play(); if (p && p.catch) p.catch(() => { });
  }
  function stopFile() { if (fileEl) fileEl.pause(); }
  function startGen() { clearInterval(timer); nextT = ctx.currentTime + .1; step = 0; timer = setInterval(schedule, 80); }
  function route() { if (TRACKS[track].file) { clearInterval(timer); startFile(); } else { stopFile(); startGen(); } }
  let playing = false, track = 'sakura', step = 0, nextT = 0, timer = 0;
  let vol = { m: .5, s: .7 };

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .9;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    analyser = ctx.createAnalyser(); analyser.fftSize = 64; master.connect(analyser);
    music = ctx.createGain(); music.gain.value = vol.m * .5;
    filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 2400; filt.Q.value = .5;
    music.connect(filt); filt.connect(master);
    delay = ctx.createDelay(1); delay.delayTime.value = .375;
    const fb = ctx.createGain(); fb.gain.value = .34; delay.connect(fb); fb.connect(delay);
    const dg = ctx.createGain(); dg.gain.value = .4; delay.connect(dg); dg.connect(filt);
    sfx = ctx.createGain(); sfx.gain.value = vol.s * .5; sfx.connect(master);
    return true;
  }
  function note(f, t, dur, type, g, dest, send) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.value = f;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + Math.min(.04, dur / 3));
    e.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(e); e.connect(dest || music); if (send) e.connect(delay);
    o.start(t); o.stop(t + dur + .05);
  }
  function pad(f, t, dur, g) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 8;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + dur * .35); e.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(e); e.connect(music); o.start(t); o.stop(t + dur + .05);
  }
  let noiseBuf;
  function noise(t, dur, g, hp) {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), e = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(e); e.connect(music); s.start(t); s.stop(t + dur);
  }
  function kick(t, g) {
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
    e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.0001, t + .25);
    o.connect(e); e.connect(music); o.start(t); o.stop(t + .3);
  }
  function schedule() {
    const T = TRACKS[track], sd = 60 / T.bpm / 2;
    while (nextT < ctx.currentTime + .25) {
      const s = step % 8, bar = Math.floor(step / 8) % 4, ch = T.prog[bar], t = nextT;
      if (s === 0) { ch.forEach(n => pad(mtof(T.root + n), t, sd * 8, .07)); note(mtof(T.root + ch[0] - 24), t, sd * 6, 'sine', .22); }
      if (s === 4 && T.drums) note(mtof(T.root + ch[0] - 24), t, sd * 3, 'sine', .16);
      if (Math.random() < T.density && (s % 2 === 0 || T.drums === 2 || Math.random() < .35)) {
        const pool = T.scale || ch, n = pool[Math.floor(Math.random() * pool.length)] + (Math.random() < .35 ? 12 : 0) + 12;
        note(mtof(T.root + n), t, sd * (T.drums === 2 ? 1.2 : 2.6), T.wave, T.drums === 2 ? .06 : .09, music, true);
      }
      if (T.drums) {
        if (s === 0 || s === 4 || (T.drums === 2 && s % 2 === 0)) kick(t, T.drums === 2 ? .5 : .32);
        if (s % 2 === 1) noise(t, .05, .08, 7000);
        if (s === 2 || s === 6) noise(t, .12, .1, 1800);
      }
      nextT += sd; step++;
    }
  }
  function apply() { if (!ctx) return; music.gain.value = vol.m * .5; sfx.gain.value = vol.s * .5; filt.frequency.value = TRACKS[track].lp || 2400; if (fileGain) fileGain.gain.value = vol.m; else if (fileEl) fileEl.volume = vol.m; }
  const A = {
    tracks: TRACKS, get playing() { return playing; }, get track() { return track; },
    setVol(m, s) { if (m != null) vol.m = m; if (s != null) vol.s = s; apply(); },
    setTrack(k) { if (TRACKS[k]) { track = k; step = 0; apply(); if (playing && ctx) route(); } },
    play() { if (!init()) return false; if (ctx.state === 'suspended') ctx.resume(); if (playing) return true; playing = true; apply(); route(); return true; },
    pause() { playing = false; clearInterval(timer); stopFile(); },
    toggle() { A.playing ? A.pause() : A.play(); return playing; },
    next() { const k = Object.keys(TRACKS); A.setTrack(k[(k.indexOf(track) + 1) % k.length]); return track; },
    analyser() { return analyser; },
    suspend() { if (ctx && playing) ctx.suspend(); }, resume() { if (ctx && playing) ctx.resume(); },
    /* sound effects — each safe to call before the user has enabled audio */
    sfx(kind) {
      if (vol.s <= 0 || !init()) return; if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime;
      switch (kind) {
        case 'ok': note(660, t, .14, 'triangle', .5, sfx); note(990, t + .07, .2, 'triangle', .45, sfx); break;
        case 'bad': note(150, t, .28, 'sawtooth', .3, sfx); note(110, t + .08, .3, 'sawtooth', .25, sfx); break;
        case 'key': note(520, t, .04, 'sine', .25, sfx); break;
        case 'tick': note(900, t, .03, 'square', .12, sfx); break;
        case 'up': [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * .08, .25, 'triangle', .4, sfx)); break;
        case 'down': [523, 392, 330].forEach((f, i) => note(f, t + i * .1, .2, 'triangle', .3, sfx)); break;
        case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * .09, .4, 'triangle', .4, sfx)); break;
        case 'flash': note(780, t, .08, 'sine', .3, sfx); break;
        case 'click': note(380, t, .05, 'triangle', .25, sfx); break;
        case 'wipe': { const b = ctx.createBuffer(1, ctx.sampleRate * .6, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(sfx); s.start(t); break; }
        case 'slash': { const b = ctx.createBuffer(1, ctx.sampleRate * .22, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(900, t + .2); g.gain.value = .9; s.connect(f); f.connect(g); g.connect(sfx); s.start(t); note(1760, t, .12, 'triangle', .18, sfx); break; }
        case 'thud': { note(70, t, .28, 'sine', .8, sfx); note(48, t + .02, .3, 'sine', .6, sfx); break; }
        case 'taiko': { note(95, t, .45, 'sine', .9, sfx); note(60, t + .03, .5, 'sine', .7, sfx); const b = ctx.createBuffer(1, ctx.sampleRate * .15, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = .3; s.connect(g); g.connect(sfx); s.start(t); break; }
        case 'bell': [528, 1056, 1584].forEach((f, i) => note(f, t, 3.2 - i * .7, 'sine', .32 / (i + 1), sfx)); break;
      }
    }
  };
  window.Snd = A;
})();
