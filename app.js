/* Mental Maths — app logic */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plain = h => String(h).replace(/<[^>]*>/g, '');
  const fmt = n => String(+Number(n).toFixed(3));
  const today = () => new Date().toLocaleDateString('en-CA');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

  /* ================= data ================= */
  const DEF = () => ({
    settings: { count: 10, perQ: 0, sprint: 60, adapt: true, autoSubmit: true, flash: 1, input: 'auto', theme: 'auto', sound: true, haptic: true, music: .5, sfx: .7, track: 'calm' },
    levels: {}, stats: {}, history: [], days: {}, xp: 0, weak: {}, badges: {}, bestStreak: 0
  });
  let D;
  try { const r = JSON.parse(localStorage.getItem('mm_v1')); const d = DEF(); D = Object.assign(d, r || {}); D.settings = Object.assign(d.settings, (r && r.settings) || {}); } catch (e) { D = DEF(); }
  let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('mm_v1', JSON.stringify(D)); } catch (e) { } }, 150); };
  addEventListener('pagehide', () => { try { localStorage.setItem('mm_v1', JSON.stringify(D)); } catch (e) { } });
  const lvl = m => D.levels[m] || 1;

  /* ================= content ================= */
  const CATS = ['Core calculation', 'Speed tricks & number sense', 'Memory & reasoning'];
  const MODES = [
    { id: 'add', n: 'Add & Subtract', i: '足', c: 0, d: 'Sums and differences growing from 1-digit to 4-digit, multi-term.', s: 'Fluent arithmetic frees working memory for harder problems.' },
    { id: 'mul', n: 'Multiply', i: '掛', c: 0, d: 'Times tables to 20×20, then 2- and 3-digit products.', s: 'Retrieval practice (testing effect) cements facts far better than re-reading.' },
    { id: 'div', n: 'Divide', i: '割', c: 0, d: 'Exact division, then long quotients and half-remainders.', s: 'Inverse practice links multiplication facts both ways.' },
    { id: 'mix', n: 'Order of Operations', i: '順', c: 0, d: 'Brackets, mixed operations — hold partial results in your head.', s: 'Trains planning and working-memory updating.' },
    { id: 'sq', n: 'Squares, Cubes & Roots', i: '乗', c: 0, d: 'Squares to 120, cubes, square and cube roots.', s: 'Memorised anchors make estimation and tricks possible.' },
    { id: 'frac', n: 'Fractions & Percent', i: '分', c: 0, d: 'Fraction ↔ decimal ↔ percent, discounts, reverse percentages.', s: 'Rational-number fluency strongly predicts later maths success.' },
    { id: 'trick', n: 'Trick Trainer', i: '術', c: 1, d: 'Learn and drill 11 shortcuts (×11, near-100, difference of squares…).', s: 'Strategy instruction beats brute force; worked examples speed up learning.' },
    { id: 'est', n: 'Estimation', i: '概', c: 1, d: 'Get within 25% → 4% of big calculations, fast.', s: 'Approximate number sense is trainable and links to maths ability.' },
    { id: 'cmp', n: 'Quick Compare', i: '比', c: 1, d: 'Which is bigger? Gaps shrink from 70% to under 2%.', s: 'Numerical comparison sharpens the "approximate number system".' },
    { id: 'alg', n: 'Solve for X', i: '解', c: 2, d: 'From x + 7 = 12 up to equations with brackets on both sides.', s: 'Mental algebra builds abstract reasoning.' },
    { id: 'flash', n: 'Flash Total', i: '閃', c: 2, d: 'Numbers flash one by one — keep the running total (anzan style).', s: 'Mimics abacus / anzan mental calculation; loads working memory.' },
    { id: 'nback', n: 'Math N-Back', i: '憶', c: 2, d: 'Does this result match the one N steps ago? 1-back → 3-back.', s: 'N-back loads working-memory updating (transfer to IQ is debated).' },
    { id: 'seq', n: 'Number Patterns', i: '列', c: 2, d: 'Find the rule, give the next number — 10 levels of logic.', s: 'Inductive reasoning is a core component of fluid intelligence tests.' },
    { id: 'g24', n: 'Make the Target', i: '的', c: 2, d: 'Combine numbers with + − × ÷ to hit the target (the "24 game").', s: 'Flexible problem solving and mental search.' }
  ];
  const BY = Object.fromEntries(MODES.map(m => [m.id, m]));
  const FORMATS = [
    { id: 'classic', n: 'Classic', d: 'Your round length & timer from Settings' },
    { id: 'sprint', n: 'Sprint', d: 'Beat the clock — as many as you can' },
    { id: 'survival', n: 'Survival', d: '3 lives, rising difficulty, countdown' },
    { id: 'zen', n: 'Zen', d: 'No timers, no pressure' }
  ];
  const RANKS = [[0, 'Rookie'], [300, 'Apprentice'], [1000, 'Calculator'], [2500, 'Adept'], [6000, 'Prodigy'], [12000, 'Savant'], [25000, 'Grandmaster'], [50000, 'Human Calculator']];
  const RANKK = ['初', '習', '算', '達', '秀', '智', '師', '極'];
  const rankOf = xp => { let i = 0; RANKS.forEach((r, k) => { if (xp >= r[0]) i = k; }); const nx = RANKS[i + 1]; return { name: RANKS[i][1], i, pct: nx ? (xp - RANKS[i][0]) / (nx[0] - RANKS[i][0]) : 1, next: nx }; };
  const BADGES = [
    ['first', '初', 'First steps', 'Finish a session', d => d.history.length >= 1],
    ['q100', '百', 'Century', '100 correct answers', d => tot(d).c >= 100],
    ['q1000', '千', 'Thousand club', '1,000 correct answers', d => tot(d).c >= 1000],
    ['s3', '三', 'On fire', '3-day streak', () => streak() >= 3],
    ['s7', '七', 'Week warrior', '7-day streak', () => streak() >= 7],
    ['s30', '継', 'Unstoppable', '30-day streak', () => streak() >= 30],
    ['l5', '昇', 'Rising', 'Reach level 5 in any exercise', d => Object.values(d.levels).some(v => v >= 5)],
    ['l10', '極', 'Max level', 'Reach level 10 in any exercise', d => Object.values(d.levels).some(v => v >= 10)],
    ['run20', '連', 'Streak master', '20 correct in a row', d => d.bestStreak >= 20],
    ['perf', '完', 'Flawless', '100% on a 10+ question round', d => d.history.some(h => h.n >= 10 && h.c === h.n)],
    ['all', '巡', 'Explorer', 'Try all 14 exercises', d => Object.keys(d.stats).length >= 14],
    ['fast', '速', 'Speed demon', 'Average under 2.5 s over 10+ questions', d => d.history.some(h => h.n >= 10 && h.a < 2.5 && h.c / h.n > .8)]
  ];
  const tot = d => Object.values(d.stats).reduce((a, s) => ({ n: a.n + s.n, c: a.c + s.c, t: a.t + s.t }), { n: 0, c: 0, t: 0 });
  function streak() {
    let n = 0; const d = new Date(); if (!D.days[d.toLocaleDateString('en-CA')]) d.setDate(d.getDate() - 1);
    while (D.days[d.toLocaleDateString('en-CA')]) { n++; d.setDate(d.getDate() - 1); } return n;
  }

  /* ================= toast / sound / haptics ================= */
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = t; $('#toasts').appendChild(e); setTimeout(() => e.remove(), 3300); }
  const sfx = k => { if (D.settings.sound) Snd.sfx(k); };
  const buzz = p => { if (D.settings.haptic && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } };

  /* ================= theme ================= */
  const mq = matchMedia('(prefers-color-scheme:dark)');
  function isNight() { const t = D.settings.theme; return t === 'dark' || (t === 'auto' && mq.matches); }
  function applyTheme() {
    const h = document.documentElement; h.dataset.theme = D.settings.theme; const n = isNight();
    if (n) h.setAttribute('data-night', ''); else h.removeAttribute('data-night');
    BG.setNight(n); $('meta[name=theme-color]').content = n ? '#0b1020' : '#f3f5ff';
  }
  mq.addEventListener('change', applyTheme);
  $('#themeBtn').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect(), s = document.documentElement.style;
    s.setProperty('--tx0', (r.left + r.width / 2) + 'px'); s.setProperty('--ty0', (r.top + r.height / 2) + 'px');
    const flip = () => { D.settings.theme = isNight() ? 'light' : 'dark'; applyTheme(); save(); if (view === 'settings') renderSettings(); };
    sfx('click'); document.startViewTransition ? document.startViewTransition(flip) : flip();
  });
  applyTheme();

  /* ================= router ================= */
  let view = 'home';
  const VIEWS = ['home', 'explore', 'stats', 'learn', 'settings', 'play', 'result'];
  function show(v) {
    view = v; VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    document.body.classList.toggle('playing', v === 'play');
    BG.dim(v === 'play'); glow(); scrollTo(0, 0);
    if (v === 'home') renderHome(); if (v === 'explore') renderExplore(); if (v === 'stats') renderStats(); if (v === 'learn') renderLearn(); if (v === 'settings') renderSettings();
  }
  function route() { const h = location.hash.slice(1); if (S && !S.over) { if (S.log.length) end(true); else endSilent(); W = null; } show(VIEWS.slice(0, 5).includes(h) ? h : 'home'); }
  addEventListener('hashchange', route);
  function go(v) { if (location.hash.slice(1) === v) show(v); else location.hash = v; }
  function glow() { }
  addEventListener('resize', glow);
  $('#nav').addEventListener('click', () => sfx('click'));

  /* ================= music panel ================= */
  const mp = $('#music');
  function renderMusic() {
    $('#mPlay').textContent = Snd.playing ? 'Pause' : 'Play'; document.body.classList.toggle('music-on', Snd.playing);
    $('#mTracks').innerHTML = Object.entries(Snd.tracks).map(([k, t]) => `<button class="chip${Snd.track === k ? ' on' : ''}" data-t="${k}">${t.name}</button>`).join('');
    $('#csLabel').textContent = Snd.tracks[Snd.track].name; $('#mVol').value = D.settings.music * 100; $('#sVol').value = D.settings.sfx * 100;
  }
  $('#musicBtn').addEventListener('click', () => { mp.hidden = !mp.hidden; $('#musicBtn').setAttribute('aria-expanded', !mp.hidden); renderMusic(); });
  mp.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { mp.hidden = true; return; }
    const t = e.target.closest('[data-t]'); if (t) { Snd.setTrack(t.dataset.t); D.settings.track = t.dataset.t; save(); if (!Snd.playing) Snd.play(); renderMusic(); }
  });
  $('#mPlay').onclick = () => { Snd.setTrack(D.settings.track); Snd.setVol(D.settings.music, D.settings.sfx); Snd.toggle(); renderMusic(); };
  $('#mNext').onclick = () => { D.settings.track = Snd.next(); save(); if (!Snd.playing) Snd.play(); renderMusic(); };
  $('#mVol').oninput = e => { D.settings.music = e.target.value / 100; Snd.setVol(D.settings.music, null); save(); };
  $('#sVol').oninput = e => { D.settings.sfx = e.target.value / 100; D.settings.sound = D.settings.sfx > 0; Snd.setVol(null, D.settings.sfx); save(); sfx('ok'); };
  Snd.setTrack(D.settings.track); Snd.setVol(D.settings.music, D.settings.sfx);
  document.addEventListener('visibilitychange', () => document.hidden ? Snd.suspend() : Snd.resume());
  const viz = $('#viz'), vc = viz.getContext('2d');
  (function drawViz() {
    requestAnimationFrame(drawViz); if (mp.hidden) return;
    const an = Snd.analyser(); vc.clearRect(0, 0, 240, 44); if (!an) return;
    const a = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(a);
    const g = vc.createLinearGradient(0, 0, 240, 0); g.addColorStop(0, '#8d74ff'); g.addColorStop(1, '#22d3ee'); vc.fillStyle = g;
    for (let i = 0; i < 24; i++) { const h = Math.max(2, a[i] / 255 * 44); vc.fillRect(i * 10 + 1, 44 - h, 7, h); }
  })();

  /* ================= home ================= */
  const dayNum = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const POOLS = [['add', 'mul', 'div'], ['mix', 'sq', 'frac'], ['trick', 'alg'], ['flash', 'cmp'], ['est', 'seq', 'g24']];
  const wkSegs = () => POOLS.map(p => p[dayNum() % p.length]);
  function renderHome() {
    const h = new Date().getHours(), g = h < 5 ? 'Late-night study session' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    $('#greet').textContent = g;
    const rk = rankOf(D.xp), st = streak(), sum = MODES.reduce((a, m) => a + lvl(m.id), 0);
    $('#heroChips').innerHTML = `<div class="stat"><b>${st}</b><small>day streak</small></div><div class="stat"><span class="hk">${RANKK[rk.i]}</span><b>${rk.name}</b><div class="xpbar"><i style="width:${Math.round(rk.pct * 100)}%"></i></div></div><div class="stat"><b>${sum}</b><small>/ 140 total level</small></div>`;
    const done = (D.days[today()] || {}).wk;
    const w = $('#wkCard'); w.classList.toggle('done', !!done);
    w.innerHTML = `<div><h2 class="wkTitle" style="margin:0">${done ? 'Workout complete' : 'Today\'s workout'}</h2><div class="muted sm">5 exercises × 5 questions · about 5 minutes · tuned to your levels</div><div class="wkSteps">${wkSegs().map(m => `<span>${BY[m].i} ${BY[m].n}</span>`).join('')}</div></div><button class="btn" id="wkGo">${done ? 'Do it again' : 'Start'}</button>`;
    $('#wkGo').onclick = startWorkout;
    $('#modeGrid').innerHTML = CATS.map((c, ci) => `<div class="cat"><h2>${c}</h2></div><div class="grid">${MODES.filter(m => m.c === ci).map(m => {
      const L = lvl(m.id); return `<button class="card mode" data-m="${m.id}"><span class="ico">${m.i}</span><b>${m.n}</b><p>${m.d}</p><div class="pips">${Array.from({ length: 10 }, (_, k) => `<i class="${k < L ? 'f' : ''}"></i>`).join('')}</div><span class="lv">Level ${L}${D.stats[m.id] ? ' · ' + Math.round(D.stats[m.id].c / D.stats[m.id].n * 100) + '% acc' : ' · new'}</span></button>`;
    }).join('')}</div>`).join('');
  }
  $('#modeGrid').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { sfx('click'); openSheet(b.dataset.m); } });
  $('#modeGrid').addEventListener('pointermove', e => { const b = e.target.closest('.mode'); if (b) { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px'); } });
  $('#startWk').onclick = startWorkout;

  /* hero live demo */
  (function demo() {
    const q = $('#demoQ'), a = $('#demoA'), t = $('#demoT');
    function cycle() {
      if (view === 'home' && !document.hidden) {
        const p = MM.gen(['mul', 'trick', 'sq', 'add'][Math.floor(Math.random() * 4)], 3 + Math.floor(Math.random() * 5));
        q.innerHTML = p.prompt; a.textContent = '= ' + fmt(p.answer); a.classList.remove('show'); t.firstChild.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 2200, fill: 'forwards' });
        setTimeout(() => a.classList.add('show'), 2300);
      }
    }
    cycle(); setInterval(cycle, 4200);
  })();

  /* ================= start sheet ================= */
  let sheetMode = null, sheetFmt = 'classic', sheetLvl = 1;
  function openSheet(id) {
    sheetMode = id; sheetFmt = 'classic'; sheetLvl = lvl(id); drawSheet(); $('#sheet').hidden = false;
  }
  function drawSheet() {
    const m = BY[sheetMode], nb = sheetMode === 'nback', st = D.stats[sheetMode];
    $('#sheetBody').innerHTML = `<h2><span class="ico">${m.i}</span>${m.n}</h2><p class="muted">${m.d}</p><p class="sm"><b>Why it helps:</b> ${m.s}</p>
      <div class="sec"><b>Start level</b><div class="stepper"><button data-l="-1" aria-label="Easier">−</button><b style="font-size:1.6rem;min-width:2ch;text-align:center">${sheetLvl}</b><button data-l="1" aria-label="Harder">+</button><span class="muted sm">${D.settings.adapt ? 'Adapts as you play' : 'Fixed level'}${st ? ' · your best: ' + st.best + ' pts' : ''}</span></div></div>
      ${nb ? '<p class="muted sm">Press <b>Match</b> when the value equals the one N trials ago. 1-back → 3-back as levels rise.</p>' : `<div class="sec"><b>Format</b><div class="fmts">${FORMATS.map(f => `<button class="fmt${f.id === sheetFmt ? ' on' : ''}" data-f="${f.id}"><b>${f.n}</b><small>${f.d}</small></button>`).join('')}</div></div>`}
      <div class="row" style="margin-top:14px"><button class="btn big" id="shGo" style="flex:1">Start</button><button class="btn ghost big" data-x>Cancel</button></div>`;
  }
  $('#sheet').addEventListener('click', e => {
    if (e.target.id === 'sheet' || e.target.closest('[data-x]')) { $('#sheet').hidden = true; return; }
    const l = e.target.closest('[data-l]'); if (l) { sheetLvl = clamp(sheetLvl + +l.dataset.l, 1, 10); sfx('key'); drawSheet(); return; }
    const f = e.target.closest('[data-f]'); if (f) { sheetFmt = f.dataset.f; sfx('click'); drawSheet(); return; }
    if (e.target.closest('#shGo')) { $('#sheet').hidden = true; begin({ mode: sheetMode, fmt: sheetFmt, level: sheetLvl }); }
  });

  /* ================= session engine ================= */
  let S = null, W = null;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); S.tms.push(t); return t; };
  function startWorkout() { W = { segs: wkSegs(), idx: 0, res: [], t0: Date.now() }; sfx('click'); begin({ mode: W.segs[0], fmt: 'workout', level: lvl(W.segs[0]), wk: true }); }
  function begin(o) {
    if (S) { clearInterval(S.iv); S.tms.forEach(clearTimeout); }
    const st = D.settings, f = o.fmt;
    S = { mode: o.mode, fmt: f, wk: !!o.wk, level: o.level, startLevel: o.level, i: 0, ok: 0, score: 0, streak: 0, best: 0, lives: f === 'survival' ? 3 : 0, log: [], recent: [], tms: [], t0: performance.now(), over: false,
      total: f === 'sprint' ? st.sprint : 0, count: f === 'sprint' || f === 'survival' ? Infinity : f === 'workout' ? 5 : (st.count || Infinity),
      perQ: f === 'classic' || f === 'workout' ? st.perQ : 0, ups: 0, cfg: o };
    if (!D.settings.adapt) S.fixed = true;
    show('play'); history.replaceState(null, '', location.pathname + location.search);
    $('#pTitle').textContent = BY[o.mode].n + (f === 'workout' ? ` · ${W.idx + 1}/5` : '');
    S.iv = setInterval(tick, 100); $('#tbar').classList.remove('nb');
    if (o.mode === 'nback') return nbStart();
    nextQ();
  }
  function setBar(p, low) { const b = $('#tfill'); b.style.transform = `scaleX(${clamp(p, 0, 1)})`; $('#tbar').style.setProperty('--p', clamp(p, 0, 1)); b.classList.toggle('low', !!low); }
  function hud() {
    $('#pScore').textContent = S.score; $('#pLives').textContent = S.fmt === 'survival' ? '●'.repeat(Math.max(0, S.lives)) : '';
    $('#pStreak').textContent = S.streak >= 3 ? '連 ' + S.streak : '';
    if (!S.total) $('#pProg').textContent = (S.mode === 'nback' ? 'Trial ' : 'Question ') + (S.i + 1) + (S.count !== Infinity ? ' / ' + S.count : '') + ' · Lv ' + S.level;
  }
  function tick() {
    if (!S || S.over || view !== 'play') return;
    const now = performance.now();
    if (S.total) { const rem = S.total - (now - S.t0) / 1000; setBar(rem / S.total, rem < 10); $('#pProg').textContent = `${Math.max(0, Math.ceil(rem))}s · Lv ${S.level}`; if (rem <= 0) return end(); }
    else if (S.inputting && !S.locked && S.qLimit) {
      const rem = S.qLimit - (now - S.qStart) / 1000; setBar(rem / S.qLimit, rem < S.qLimit * .3);
      if (rem < 3 && Math.ceil(rem) !== S.lastTick) { S.lastTick = Math.ceil(rem); sfx('tick'); }
      if (rem <= 0) resolve(false, 'time up');
    } else if (!S.qLimit && S.mode !== 'nback' && S.count !== Infinity) setBar(1 - S.i / S.count, false);
  }
  function nextQ() {
    if (S.over) return;
    if (S.count !== Infinity && S.i >= S.count) return end();
    const wk = D.weak[S.mode] || []; let q;
    if (wk.length && S.i > 1 && Math.random() < .2) { const w = wk[Math.floor(Math.random() * wk.length)]; q = JSON.parse(JSON.stringify(w.q)); q.review = true; q._w = w; }
    else q = MM.gen(S.mode, S.level);
    S.q = q; S.locked = false; S.inputting = false; S.buf = ''; S.tok = []; S.lastTick = 0;
    S.qLimit = S.fmt === 'survival' ? Math.max(5, Math.round(q.par * 2)) : S.perQ;
    hud(); setBar(1, false);
    const tipOn = q.tip && S.mode === 'trick';
    $('#pArea').innerHTML = `<div class="card qcard" id="qc">${q.review ? '<span class="tag">review of a past mistake</span>' : ''}${tipOn ? `<div class="tip">${q.tip}</div>` : ''}<div class="prompt${q.long ? ' long' : ''}" id="qp">${q.prompt}</div>${q.sub ? `<div class="sub">${q.sub}</div>` : ''}<div id="qx"></div></div><div id="inp"></div>`;
    if (q.flash) runFlash(); else showInput();
  }
  function runFlash() {
    const q = S.q, it = q.flash.items, ms = q.flash.ms * D.settings.flash, qp = $('#qp'); let i = 0;
    qp.textContent = 'Get ready…'; qp.className = 'prompt';
    const step = () => {
      if (i >= it.length) { qp.className = 'prompt'; qp.textContent = q.prompt; return showInput(); }
      const x = it[i], n = qp.cloneNode(false); n.className = 'flashNum'; n.textContent = i ? (x < 0 ? '− ' : '+ ') + Math.abs(x) : x; qp.replaceWith(n); n.id = 'qp'; sfx('flash'); i++;
      later(() => { $('#qp').textContent = ''; later(step, 140); }, ms);
    };
    later(step, 700);
  }
  function showInput() {
    const q = S.q, A = $('#inp'); if (!A) return;
    if (q.kind === 'choice') {
      A.innerHTML = `<div class="choices">${q.choices.map(c => `<button data-c="${c.value}">${c.label}</button>`).join('')}</div>`;
    } else if (q.kind === 'expr') {
      A.innerHTML = `<div class="chipsN" id="chips">${q.nums.map((n, i) => `<button data-n="${i}">${n}</button>`).join('')}</div><div class="disp empty expr" id="disp">tap numbers & operators</div>
      <div class="opb">${['+', '−', '×', '÷', '(', ')'].map(o => `<button data-o="${o}">${o}</button>`).join('')}<button class="half" data-k="bk">⌫ Undo</button><button class="wide" data-k="ok">Check ✓</button><button class="half" data-k="skip" style="grid-column:1/-1;min-height:40px">Show solution ↷</button></div>`;
    } else {
      const ex = (q.neg || q.dec) ? `${q.neg ? '<button data-k="-" class="fn">−</button>' : '<span></span>'}<span></span>${q.dec ? '<button data-k="." class="fn">.</button>' : '<span></span>'}` : '';
      const im = D.settings.input, touch = matchMedia('(pointer:coarse)').matches, native = im === 'native' || im === 'both' || (im === 'auto' && !touch), pad = im !== 'native';
      const field = native ? `<input class="disp" id="ans" type="text" inputmode="${q.neg ? 'text' : q.dec ? 'decimal' : 'numeric'}" enterkeyhint="done" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="type your answer" aria-label="Your answer">` : `<div class="disp empty" id="disp">your answer</div>`;
      A.innerHTML = `${field}${pad ? `<div class="keys">${ex}${[7, 8, 9, 4, 5, 6, 1, 2, 3].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="fn" data-k="bk">⌫</button><button data-k="0">0</button><button class="fn" data-k="clr">C</button><button class="wide" data-k="ok">Submit ↵</button></div>` : '<button class="btn big nextb" data-k="ok">Submit ↵</button>'}`;
      const a = $('#ans'); if (a) { if (im !== 'both' || !touch) a.focus({ preventScroll: true }); a.addEventListener('input', onNative); }
    }
    S.qStart = performance.now(); S.inputting = true;
  }
  function onNative(e) {
    if (!S || S.locked || !S.inputting) return; const q = S.q; let v = e.target.value.replace(/[−–]/g, '-').replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
    v = v.replace(/(?!^)-/g, ''); if (!q.neg) v = v.replace('-', ''); if (!q.dec) v = v.replace(/\./g, ''); else v = v.replace(/(\..*)\./g, '$1');
    e.target.value = v.slice(0, 13); S.buf = e.target.value; sfx('key');
    if (D.settings.autoSubmit && !q.dec && !q.tol && q.answer >= 0 && /^\d+$/.test(S.buf) && S.buf.length === String(q.answer).length) submitNum();
  }
  function setDisp() {
    const a = $('#ans'); if (a && S.q.kind !== 'expr') { a.value = S.buf; return; }
    const d = $('#disp'); if (!d) return; const q = S.q;
    if (q.kind === 'expr') { d.textContent = S.tok.map(t => t.v).join(' ') || 'tap numbers & operators'; d.classList.toggle('empty', !S.tok.length); $$('#chips button').forEach((b, i) => b.disabled = S.tok.some(t => t.i === i)); }
    else { d.textContent = S.buf || 'your answer'; d.classList.toggle('empty', !S.buf); }
  }
  function press(k) {
    if (!S || S.over) return;
    if (S.locked) { if (k === 'ok') cont(); return; }
    if (!S.inputting) return; const q = S.q;
    if (q.kind === 'expr') {
      if (k === 'bk') S.tok.pop(); else if (k === 'ok') return submitExpr(); else if (k === 'skip') return resolve(false, '— skipped');
      setDisp(); sfx('key'); return;
    }
    if (k === 'ok') return submitNum();
    if (k === 'bk') S.buf = S.buf.slice(0, -1); else if (k === 'clr') S.buf = '';
    else if (k === '-') { if (q.neg) S.buf = S.buf[0] === '-' ? S.buf.slice(1) : '-' + S.buf; }
    else if (k === '.') { if (q.dec && !S.buf.includes('.')) S.buf += S.buf === '' || S.buf === '-' ? '0.' : '.'; }
    else if (/^\d$/.test(k) && S.buf.replace('-', '').length < 12) S.buf += k;
    setDisp(); sfx('key');
    if (D.settings.autoSubmit && !q.dec && !q.tol && q.answer >= 0 && /^\d+$/.test(S.buf) && S.buf.length === String(q.answer).length) submitNum();
  }
  function submitNum() {
    if (S.buf === '' || S.buf === '-' || S.buf === '.') return; const q = S.q, v = parseFloat(S.buf);
    resolve(Math.abs(v - q.answer) <= (q.tol || 0) + 1e-9, S.buf);
  }
  function submitExpr() { if (!S.tok.length) return; const q = S.q, s = S.tok.map(t => t.v); resolve(MM.checkExpr(s, q.nums, q.target), s.join(' ')); }
  const ansText = q => (q.show != null ? String(q.show) : fmt(q.answer));
  function resolve(ok, you) {
    if (!S || S.locked || S.over) return; S.locked = true; S.inputting = false;
    const q = S.q, t = (performance.now() - S.qStart) / 1000; let pts = 0;
    if (ok) { S.streak++; S.best = Math.max(S.best, S.streak); const sp = t < q.par ? 1 + (1 - t / q.par) : 1; pts = Math.round((10 + 2 * S.level) * sp * (1 + Math.min(S.streak, 10) * .1)); S.score += pts; S.ok++; }
    else { S.streak = 0; if (S.fmt === 'survival') S.lives--; }
    const lbl = q.kind === 'choice' ? q.choices.map(c => c.label).join('  vs  ') : q.kind === 'expr' ? `Make ${q.target} from ${q.nums.join(', ')}` : plain(q.prompt);
    S.log.push({ p: lbl, you: q.kind === 'choice' && you ? (q.choices.find(c => c.value === you) || {}).label || you : you, ans: ansText(q), ok, t, lvl: S.level });
    /* review queue (spaced re-asking of mistakes) */
    const wk = D.weak[S.mode] = D.weak[S.mode] || [];
    if (!ok && !q.review && q.kind !== 'expr') { const c = JSON.parse(JSON.stringify(q)); delete c._w; delete c.review; wk.push({ q: c, got: 0 }); if (wk.length > 15) wk.shift(); }
    if (q.review && q._w) { if (ok) { q._w.got++; if (q._w.got >= 2) { const i = wk.indexOf(q._w); if (i >= 0) wk.splice(i, 1); } } else q._w.got = 0; }
    /* adaptive level */
    S.recent.push({ ok, t, par: q.par });
    if (D.settings.adapt && !q.review) adapt();
    const qc = $('#qc'); qc.classList.add(ok ? 'ok' : 'bad'); qc.insertAdjacentHTML('beforeend', `<div class="hanko slam${ok ? ' ok' : ''}">${ok ? '正' : '惜'}</div>`);
    if (q.kind === 'choice') $$('#inp .choices button').forEach(b => { if (b.dataset.c === q.answer) b.classList.add('right'); else if (b.dataset.c === you) b.classList.add('wrong'); });
    if (ok) { sfx('ok'); buzz(12); $('#qx').innerHTML = `<span class="tag">+${pts}</span>`; }
    else {
      sfx('bad'); buzz([40, 30, 40]);
      $('#qx').innerHTML = `<div class="reveal">${you === 'time up' ? 'Time up · ' : ''}Answer: ${ansText(q)}${q.explain ? `<small>${q.explain}</small>` : ''}</div>`;
    }
    hud();
    if (ok) later(cont, q.kind === 'choice' ? 450 : 380);
    else if (S.fmt === 'sprint') later(cont, 800);
    else $('#inp').innerHTML = `<button class="btn big nextb" data-k="ok">Next ▶</button>`;
  }
  function cont() { if (!S || S.over || S.contFor === S.i) return; S.contFor = S.i; S.i++; if (S.fmt === 'survival' && S.lives <= 0) return end(); if (S.mode === 'nback') return nbTrial(); nextQ(); }
  function adapt() {
    const w = S.fmt === 'survival' ? 4 : 5; if (S.recent.length < w) return;
    const last = S.recent.slice(-w), c = last.filter(x => x.ok).length, par = last.reduce((a, x) => a + x.par, 0) / w, med = median(last.map(x => x.t));
    const up = S.fmt === 'survival' ? c === w : (c >= w - 1 && med <= par * 1.1) || (c === w && med <= par * 1.7);
    if (up && S.level < 10) { S.level++; S.ups++; S.recent = []; sfx('up'); toast(`▲ Level up! Now level ${S.level}`); }
    else if (!up && c <= Math.floor(w * .4) && S.level > 1 && S.fmt !== 'survival') { S.level--; S.recent = []; sfx('down'); toast(`▽ Easing to level ${S.level}`); }
  }

  /* ---- N-back runner ---- */
  function nbStart() { $('#tbar').classList.add('nb'); S.dots = []; S.nb = MM.nbackStream(S.level); S.count = S.nb.trials.length; S.i = 0; nbTrial(); }
  function nbTrial() {
    if (S.i >= S.count) return end();
    const t = S.nb.trials[S.i], warm = S.i < S.nb.n; S.nbAns = null; S.locked = false; S.inputting = false; S.cur = t;
    $('#pProg').textContent = `${S.nb.n}-back · Trial ${S.i + 1}/${S.count}`; $('#pScore').textContent = S.score; $('#pStreak').textContent = S.streak >= 3 ? '連 ' + S.streak : '';
    const dots = S.nb.trials.map((_, k) => `<i class="${k < S.i ? (S.dots[k] || '') : ''}"></i>`).join('');
    $('#pArea').innerHTML = `<div class="card qcard" id="qc"><span class="tag">${S.nb.n}-back</span><div class="prompt" id="qp">${t.expr}</div><div class="sub">${warm ? `Remember this result — responses start after ${S.nb.n} trial${S.nb.n > 1 ? 's' : ''}` : `Is the result the same as ${S.nb.n} trial${S.nb.n > 1 ? 's' : ''} ago?`}</div><div id="qx"></div></div>
      <div id="inp">${warm ? '' : '<div class="choices nbtn"><button data-nb="1">Match</button><button data-nb="0">No match</button></div>'}</div><div class="dots" id="dots">${dots}</div>`;
    S.qStart = performance.now(); S.inputting = !warm; setBar(1, false); sfx('flash');
    const tb = $('#tfill'); tb.style.transition = 'none'; tb.style.transform = 'scaleX(1)'; void tb.offsetWidth; tb.style.transition = `transform ${S.nb.ms}ms linear`; tb.style.transform = 'scaleX(0)';
    later(() => nbEnd(warm), S.nb.ms);
  }
  function nbEnd(warm) {
    if (S.over || S.locked) return; S.locked = true; S.inputting = false; const t = S.cur;
    $('#tfill').style.transition = 'none';
    if (!warm) {
      const said = S.nbAns === true, ok = said === t.match; (S.dots = S.dots || [])[S.i] = ok ? 'ok' : 'bad';
      if (ok) { S.streak++; S.best = Math.max(S.best, S.streak); S.ok++; S.score += 10 + 2 * S.level + Math.min(S.streak, 10); sfx('ok'); } else { S.streak = 0; sfx('bad'); buzz([40, 30, 40]); }
      S.log.push({ p: `Trial ${S.i + 1}: ${t.expr} (= ${t.val})`, you: S.nbAns == null ? 'no answer' : said ? 'Match' : 'No match', ans: t.match ? 'Match' : 'No match', ok, t: (performance.now() - S.qStart) / 1000, lvl: S.level });
      $('#qc').classList.add(ok ? 'ok' : 'bad'); $('#qx').innerHTML = `<span class="tag">= ${t.val}</span>`;
    } else $('#qx').innerHTML = `<span class="tag">= ${t.val}</span>`;
    later(() => { S.i++; nbTrial(); }, 420);
  }
  function nbRespond(v) { if (!S || S.over || !S.inputting || S.locked || S.nbAns != null) return; S.nbAns = v; sfx('click'); $$('#inp [data-nb]').forEach(b => b.disabled = true); }

  /* ---- input wiring ---- */
  $('#pArea').addEventListener('click', e => {
    if (!S) return; const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nb != null) return nbRespond(b.dataset.nb === '1');
    if (b.dataset.k) return press(b.dataset.k);
    if (b.dataset.c != null && S.inputting) { const q = S.q; resolve(b.dataset.c === q.answer, b.dataset.c); return; }
    if (b.dataset.n != null && S.inputting) { if (S.tok.length && S.tok[S.tok.length - 1].i != null) return; S.tok.push({ v: S.q.nums[+b.dataset.n], i: +b.dataset.n }); setDisp(); sfx('key'); return; }
    if (b.dataset.o && S.inputting) { S.tok.push({ v: b.dataset.o }); setDisp(); sfx('key'); }
  });
  document.addEventListener('keydown', e => {
    if (view !== 'play' || !S || S.over || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (e.target.id === 'ans' && k !== 'Enter') return;
    if (S.mode === 'nback') { if (k === ' ' || k === 'm' || k === 'ArrowRight') { e.preventDefault(); nbRespond(true); } else if (k === 'n' || k === 'ArrowLeft') nbRespond(false); return; }
    if (k === 'Enter' || (S.locked && k === ' ')) { e.preventDefault(); return press('ok'); }
    if (k === 'Escape') return;
    const q = S.q; if (!q) return;
    if (q.kind === 'choice') { if (S.inputting && (k === '1' || k === 'a' || k === 'ArrowLeft')) resolve(q.answer === 'A', 'A'); else if (S.inputting && (k === '2' || k === 'b' || k === 'ArrowRight')) resolve(q.answer === 'B', 'B'); return; }
    if (q.kind === 'expr') {
      if (S.inputting && /^\d$/.test(k)) {
        const last = S.tok[S.tok.length - 1], comb = last && last.kb ? String(last.v) + k : null;
        if (comb) { const i = q.nums.findIndex((n, j) => String(n) === comb && !S.tok.some(t => t.i === j && t !== last)); if (i >= 0) { S.tok.pop(); S.tok.push({ v: q.nums[i], i, kb: 1 }); setDisp(); return; } }
        const i = q.nums.findIndex((n, j) => String(n) === k && !S.tok.some(t => t.i === j));
        if (i >= 0 && !(last && last.i != null)) { S.tok.push({ v: q.nums[i], i, kb: 1 }); setDisp(); sfx('key'); }
        return;
      }
      if (k === 'Backspace') press('bk'); else if (S.inputting && '+-*/()'.includes(k) && k.length === 1) { S.tok.push({ v: { '-': '−', '*': '×', '/': '÷' }[k] || k }); setDisp(); } return; }
    if (/^\d$/.test(k)) press(k); else if (k === 'Backspace') press('bk'); else if (k === '-') press('-'); else if (k === '.' || k === ',') press('.'); else if (k === 'Delete') press('clr');
  });
  $('#quit').onclick = () => { if (!S) return go('home'); if (S.log.length) end(); else { endSilent(); W = null; go('home'); } };
  function endSilent() { if (S) { S.over = true; clearInterval(S.iv); S.tms.forEach(clearTimeout); } BG.dim(false); }

  /* ================= finishing ================= */
  function end(noView) {
    if (!S || S.over) return; endSilent();
    const n = S.log.length; if (!n) { W = null; return go('home'); }
    const c = S.log.filter(x => x.ok).length, avg = S.log.reduce((a, x) => a + x.t, 0) / n, acc = c / n;
    let newLevel = S.level;
    if (S.mode === 'nback' && D.settings.adapt) newLevel = acc >= .85 ? Math.min(10, S.startLevel + 1) : acc <= .6 ? Math.max(1, S.startLevel - 1) : S.startLevel;
    if (D.settings.adapt) D.levels[S.mode] = newLevel; else D.levels[S.mode] = S.startLevel;
    const st = D.stats[S.mode] = D.stats[S.mode] || { n: 0, c: 0, t: 0, best: 0, s: 0 };
    st.n += n; st.c += c; st.t += S.log.reduce((a, x) => a + x.t, 0); st.best = Math.max(st.best, S.score); st.s++;
    D.xp += S.score; D.bestStreak = Math.max(D.bestStreak, S.best);
    const day = D.days[today()] = D.days[today()] || { n: 0, c: 0, s: 0 }; day.n += n; day.c += c; day.s++;
    D.history.push({ d: Date.now(), m: S.mode, n, c, s: S.score, a: +avg.toFixed(2), l: newLevel }); if (D.history.length > 400) D.history.shift();
    const before = rankOf(D.xp - S.score).i, after = rankOf(D.xp).i; const newBadges = [];
    BADGES.forEach(b => { if (!D.badges[b[0]] && b[4](D)) { D.badges[b[0]] = Date.now(); newBadges.push(b); } });
    save();
    const r = { mode: S.mode, n, c, acc, avg, score: S.score, best: S.best, from: S.startLevel, to: newLevel, log: S.log, fmt: S.fmt, cfg: S.cfg, rankUp: after > before ? RANKS[after][1] : null, newBadges };
    if (W) W.res.push(r);
    if (!noView) renderResult(r);
  }
  function renderResult(r) {
    const m = BY[r.mode], pct = Math.round(r.acc * 100), wkMode = !!W;
    const last = wkMode && W.idx >= W.segs.length - 1;
    let title = pct === 100 ? 'Flawless' : pct >= 85 ? 'Excellent' : pct >= 65 ? 'Nice work' : pct >= 40 ? 'Keep going' : 'Every miss is practice';
    const grade = pct === 100 ? '満' : pct >= 85 ? '優' : pct >= 65 ? '良' : pct >= 40 ? '努' : '習';
    if (last) { const d = D.days[today()]; if (!d.wk) { D.xp += 50; d.wk = true; save(); } title = 'Workout complete'; }
    const mistakes = r.log.filter(x => !x.ok);
    const lvTxt = r.to > r.from ? `▲ ${r.from} → ${r.to}` : r.to < r.from ? `▼ ${r.from} → ${r.to}` : `Lv ${r.to}`;
    $('#v-result').innerHTML = `<div class="card resHero"><div class="hanko big slam">${grade}</div><h1 style="font-size:2rem">${title}</h1><p class="muted">${m.n}${wkMode ? ` · exercise ${W.idx + 1} of ${W.segs.length}` : ''}${r.rankUp ? `<br><b>New rank: ${r.rankUp}</b>` : ''}</p>
      <div class="tiles"><div class="card tile"><b>${r.score}</b><small>score</small></div><div class="card tile"><b>${pct}%</b><small>${r.c}/${r.n} correct</small></div><div class="card tile"><b>${r.avg.toFixed(1)}s</b><small>avg time</small></div><div class="card tile"><b>${r.best}</b><small>best streak</small></div><div class="card tile"><b>${lvTxt}</b><small>level</small></div></div>
      ${r.newBadges.map(b => `<p class="pill">${b[1]} Badge unlocked: ${b[2]}</p>`).join(' ')}
      ${last ? `<p class="lead" style="margin:8px auto">All 5 exercises done — total ${W.res.reduce((a, x) => a + x.score, 0) + 50} points (+50 bonus). See you tomorrow! ${streak()}-day streak.</p>` : ''}
      <div class="row" style="justify-content:center;margin-top:10px">
        ${wkMode && !last ? `<button class="btn big" id="rNext">Next: ${BY[W.segs[W.idx + 1]].n} →</button>` : `<button class="btn big" id="rAgain">Play again</button>`}
        <button class="btn ghost big" id="rHome">Home</button></div></div>
      ${mistakes.length ? `<div class="card sec"><h3>Review your mistakes</h3><div class="tblw"><table><tr><th>Question</th><th>You</th><th>Answer</th></tr>${mistakes.map(x => `<tr><td>${x.p}</td><td style="color:var(--bad)">${x.you}</td><td style="color:var(--ok);font-weight:700">${x.ans}</td></tr>`).join('')}</table></div><p class="muted sm">These will come back as spaced "review" questions so they stick.</p></div>` : ''}`;
    show('result'); sfx(pct >= 65 ? 'win' : 'click'); if (pct >= 85 || last) BG.confetti(last ? 140 : 80);
    $('#rHome').onclick = () => { W = null; go('home'); };
    const nx = $('#rNext'); if (nx) nx.onclick = () => { W.idx++; const m2 = W.segs[W.idx]; begin({ mode: m2, fmt: 'workout', level: lvl(m2), wk: true }); };
    const ag = $('#rAgain'); if (ag) ag.onclick = () => { W = null; const c = r.cfg; begin({ mode: c.mode, fmt: c.fmt === 'workout' ? 'classic' : c.fmt, level: lvl(c.mode) }); };
  }

  /* ================= stats ================= */
  function renderStats() {
    const T = tot(D), rk = rankOf(D.xp), el = $('#v-stats');
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = d.toLocaleDateString('en-CA'); return { k, d: d.getDate(), n: (D.days[k] || {}).n || 0 }; });
    const mx = Math.max(10, ...days.map(d => d.n));
    const rows = MODES.map(m => { const s = D.stats[m.id]; return { m, s, L: lvl(m.id), acc: s ? s.c / s.n : null }; });
    const weak = rows.filter(r => r.s && r.s.n >= 10).sort((a, b) => a.acc - b.acc)[0];
    el.innerHTML = `<h2>Your progress</h2>
    <div class="tiles"><div class="card tile"><b>${rk.name}</b><small>${D.xp} XP${rk.next ? ' · next at ' + rk.next[0] : ''}</small></div><div class="card tile"><b>${streak()}</b><small>day streak</small></div><div class="card tile"><b>${T.n}</b><small>questions</small></div><div class="card tile"><b>${T.n ? Math.round(T.c / T.n * 100) : 0}%</b><small>accuracy</small></div><div class="card tile"><b>${T.n ? (T.t / T.n).toFixed(1) : 0}s</b><small>avg / question</small></div></div>
    ${weak && weak.acc < .85 ? `<div class="callout"><b>Focus suggestion:</b> ${weak.m.i} ${weak.m.n} is your weakest area (${Math.round(weak.acc * 100)}% accuracy). A short Zen round there will pay off most.</div>` : ''}
    <div class="card sec"><h3>Last 14 days</h3><div class="bars">${days.map(d => `<div title="${d.k}: ${d.n} questions"><i style="height:${d.n / mx * 100}%"></i>${d.d}</div>`).join('')}</div></div>
    <div class="card sec"><h3>Exercises</h3><div class="tblw"><table><tr><th>Exercise</th><th>Level</th><th>Accuracy</th><th>Avg</th><th>Best</th></tr>${rows.map(r => `<tr><td>${r.m.i} ${r.m.n}</td><td><div class="pips" style="min-width:90px">${Array.from({ length: 10 }, (_, k) => `<i class="${k < r.L ? 'f' : ''}"></i>`).join('')}</div></td><td>${r.s ? Math.round(r.acc * 100) + '%' : '–'}</td><td>${r.s ? (r.s.t / r.s.n).toFixed(1) + 's' : '–'}</td><td>${r.s ? r.s.best : '–'}</td></tr>`).join('')}</table></div></div>
    <div class="card sec"><h3>Badges (${Object.keys(D.badges).length}/${BADGES.length})</h3><div class="badges">${BADGES.map(b => `<div class="badge${D.badges[b[0]] ? '' : ' lock'}"><span>${b[1]}</span><div><b>${b[2]}</b><br><small class="muted">${b[3]}</small></div></div>`).join('')}</div></div>`;
  }

  /* ================= learn ================= */
  const SCI = [
    ['壱', 'Retrieval practice', 's', 'Actively recalling answers strengthens memory far more than re-reading. Every question here is a retrieval attempt; mistakes are re-asked later as "review" questions.', 'Roediger & Karpicke (2006), Psychological Science'],
    ['弐', 'Spaced repetition', 's', 'Practising little and often beats cramming. The daily workout and streaks nudge you toward short daily sessions, and missed items return after a delay.', 'Cepeda et al. (2006), Psychological Bulletin'],
    ['参', 'Adaptive difficulty', 's', 'Learning is fastest at the edge of your ability (the "zone of proximal development", deliberate practice). Levels rise when you are accurate and fast, and ease when you struggle.', 'Ericsson et al. (1993); Vygotsky'],
    ['四', 'Number sense (ANS)', 'm', 'Comparing and estimating quantities trains the "approximate number system". Early studies linked ANS training to better arithmetic; replication is mixed, but estimation is a useful skill in itself.', 'Halberda et al. (2008), Nature; Park & Brannon (2013), Psych. Science'],
    ['五', 'Abacus / anzan mental calculation', 'm', 'Experts visualise a soroban and calculate with it. Flash Total borrows the running-sum idea. It improves calculation and visuospatial working memory in trained users.', 'Hanakawa et al. (2003), NeuroImage'],
    ['六', 'Working memory & n-back', 'x', 'N-back loads working-memory updating. Early work suggested IQ gains; later meta-analyses find gains mostly on the trained tasks, with little evidence of broad "far transfer". We include it as a challenging mental workout, not a promise.', 'Jaeggi et al. (2008), PNAS; Melby-Lervåg et al. (2016), Perspectives on Psych. Science'],
    ['七', 'Strategies beat brute force', 's', 'Learning named shortcuts (×11, near-100, difference of squares) via worked examples reduces cognitive load and makes calculation faster and more flexible.', 'Sweller — Cognitive Load Theory'],
    ['八', 'Fluid reasoning', 'm', 'Pattern, algebra and target puzzles exercise rule-finding and flexible search, the same skills measured by many reasoning tests. Gains are domain-specific, but strong reasoning habits transfer to maths problem solving.', 'Cattell (1963) fluid intelligence']
  ];
  function renderLearn() {
    const ev = { s: ['Strong evidence', 's'], m: ['Moderate / mixed', 'm'], x: ['Debated transfer', 'm'] };
    $('#v-learn').innerHTML = `<h2>The science behind the training</h2>
    <div class="callout"><b>Honest note:</b> no game has been proven to raise IQ itself. What the evidence <i>does</i> support is faster, more accurate calculation, stronger number sense and better strategy use, plus real benefits of practising a little every day. Sleep, exercise and varied learning also matter for brain health.</div>
    <div class="sci sec">${SCI.map(s => `<div class="card"><h3><span class="num">${s[0]}</span>${s[1]} <span class="ev ${ev[s[2]][1]}">${ev[s[2]][0]}</span></h3><p style="margin:0 0 8px">${s[3]}</p><small class="muted">${s[4]}</small></div>`).join('')}</div>
    <div class="card sec"><h3>Suggested routine</h3><ul><li><b>10–15 minutes daily</b> beats one long weekly session. Do the Daily Workout first.</li><li>Stay around <b>80–90% accuracy</b>: if it feels easy, let the level rise; if frustrating, use Zen mode.</li><li>Do 1 round of <b>Trick Trainer</b> 3× a week, and re-do your <b>mistake reviews</b>.</li><li>Use <b>Sprint</b> to build speed and <b>Survival</b> to build focus under pressure.</li></ul></div>
    <div class="card sec"><h3>Trick library</h3><div class="tblw"><table><tr><th>Trick</th><th>How it works</th></tr>${MM.TRICKS.map(t => `<tr><td><b>${t.name}</b><br><small class="muted">unlocks at level ${t.min}</small></td><td>${t.tip}</td></tr>`).join('')}</table></div></div>
    <p class="muted sm">Inspired by public projects such as Khan Academy-style mastery learning, the "24 game", Peak/Lumosity-style cognitive games and open-source mental-math trainers; all code and sounds here are original.</p>`;
  }

  /* ================= settings ================= */
  function renderSettings() {
    const s = D.settings, sel = (k, opts) => `<select data-s="${k}">${opts.map(o => `<option value="${o[0]}"${String(s[k]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    const sw = (k, label, d) => `<div class="fld"><div><b>${label}</b><small>${d}</small></div><label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><i></i></label></div>`;
    $('#v-settings').innerHTML = `<h2>Settings</h2><div class="card form">
      <div class="fld"><div><b>Questions per round</b><small>Classic format</small></div>${sel('count', [[5, '5'], [10, '10'], [15, '15'], [20, '20'], [30, '30'], [50, '50'], [0, 'Endless']])}</div>
      <div class="fld"><div><b>Timer per question</b><small>Classic format · countdown bar &amp; ticking</small></div>${sel('perQ', [[0, 'Off'], [5, '5 s'], [8, '8 s'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s']])}</div>
      <div class="fld"><div><b>Sprint length</b><small>Total countdown</small></div>${sel('sprint', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min'], [300, '5 min']])}</div>
      <div class="fld"><div><b>Flash speed</b><small>Flash Total exercise</small></div>${sel('flash', [[1.5, 'Slower'], [1, 'Normal'], [.75, 'Faster'], [.5, 'Insane']])}</div>
      <div class="fld"><div><b>Answer input</b><small>Auto = on-screen keypad on phones, keyboard on laptops</small></div>${sel('input', [['auto', 'Auto'], ['keypad', 'On-screen keypad'], ['native', 'Device keyboard'], ['both', 'Both']])}</div>
      ${sw('adapt', 'Adaptive difficulty', 'Auto-raise / lower the level as you play')}
      ${sw('autoSubmit', 'Auto-submit answers', 'Submit as soon as you type enough digits (faster)')}
      ${sw('sound', 'Sound effects', 'Clicks, chimes and level-up jingles')}
      ${sw('haptic', 'Vibration', 'Haptic feedback on phones')}
      <div class="fld"><div><b>Theme</b><small>Day / night, with a smooth transition</small></div>${sel('theme', [['auto', 'Auto (device)'], ['light', 'Day'], ['dark', 'Night']])}</div></div>
    <div class="card sec"><h3>Keyboard shortcuts</h3><p class="muted sm" style="margin:0">Type with your laptop or phone keyboard · Digits / Backspace / <b>Enter</b> to submit · <b>− .</b> for sign & decimal · <b>1 / 2</b> or <b>← →</b> for Compare · <b>Space / M</b> = Match, <b>N</b> = No match (N-Back) · <b>Enter</b> to continue after a mistake</p></div>
    <div class="card sec"><h3>Your data</h3><p class="muted sm">Everything is stored only in this browser. Export a backup or move it to another device.</p><div class="row"><button class="btn ghost small" id="exp">Export</button><button class="btn ghost small" id="imp">Import</button><button class="btn ghost small" id="rst" style="color:var(--bad)">Reset all</button><input type="file" id="impF" accept=".json" hidden></div></div>`;
    $('#v-settings').onchange = e => {
      const k = e.target.dataset.s; if (!k) return; const el = e.target; s[k] = el.type === 'checkbox' ? el.checked : (isNaN(el.value) ? el.value : +el.value);
      if (k === 'theme') document.startViewTransition ? document.startViewTransition(applyTheme) : applyTheme(); if (k === 'sound') Snd.setVol(null, s.sound ? s.sfx || .7 : 0); save(); sfx('click');
    };
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = 'mental-maths-backup.json'; a.click(); };
    $('#imp').onclick = () => $('#impF').click();
    $('#impF').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (!o.settings || !o.levels) throw 0; D = Object.assign(DEF(), o); save(); applyTheme(); toast('Progress imported'); renderSettings(); } catch (x) { toast('Not a valid backup file'); } }); };
    $('#rst').onclick = () => { if (confirm('Delete ALL progress on this device? This cannot be undone.')) { D = DEF(); save(); applyTheme(); toast('Progress reset'); renderSettings(); } };
  }

  /* ================= explore ================= */
  const FEAT = [
    ['稽', 'Daily workout', 'Tools', 'A rotating 5-exercise, 5-minute routine built for habit.', startWorkout],
    ['的', 'Surprise me', 'Tools', 'Launch a random exercise at your current level.', () => openSheet(MODES[Math.floor(Math.random() * MODES.length)].id)],
    ['昇', 'Adaptive difficulty', 'Progress', 'Levels 1–10 rise with accuracy + speed and ease when you struggle.', () => go('learn')],
    ['習', 'Smart mistake review', 'Progress', 'Wrong answers return later as spaced-repetition review questions.', () => go('learn')],
    ['速', 'Timers & formats', 'Tools', 'Per-question countdown, Sprint, Survival (3 lives) and Zen modes.', () => go('settings')],
    ['連', 'Streaks & ranks', 'Progress', 'Eight ranks from Rookie to Human Calculator, plus daily streaks.', () => go('stats')],
    ['印', '12 badges', 'Progress', 'Unlock achievements — from "First steps" to "Max level".', () => go('stats')],
    ['進', 'Progress dashboard', 'Progress', '14-day activity chart, per-exercise accuracy and focus suggestions.', () => go('stats')],
    ['音', 'Music studio', 'Atmosphere', 'A cassette player with three tracks in Japanese scales, generated live.', () => { mp.hidden = false; renderMusic(); }],
    ['昼', 'Day / night mode', 'Atmosphere', 'A circular-reveal theme switch that follows your device by default.', () => $('#themeBtn').click()],
    ['桜', 'Living background', 'Atmosphere', 'Sakura petals by day, fireflies by night. Tap anywhere for an ink splash.', () => toast('Tap anywhere on the page')],
    ['祝', 'Celebrations', 'Atmosphere', 'A shower of petals and gold flecks when you ace a round.', () => { BG.confetti(120); sfx('win'); }],
    ['響', 'Sound effects', 'Atmosphere', 'Synthesised chimes, buzzes, ticks and level-up fanfares.', () => { sfx('up'); }],
    ['術', 'Trick library', 'Tools', '11 mental shortcuts with worked examples.', () => go('learn')],
    ['字', 'Keyboard & touch', 'Tools', 'Full keyboard shortcuts on desktop, big on-screen keypad on phones.', () => go('settings')],
    ['帳', 'Install & offline', 'Tools', 'Add to home screen and train without internet (PWA).', () => toast('Use your browser menu: Install / Add to Home screen')],
    ['保', 'Backup progress', 'Tools', 'Export / import your data as a JSON file.', () => go('settings')]
  ];
  let exCat = 'All';
  function renderExplore() {
    const items = MODES.map(m => [m.i, m.n, 'Exercises', m.d, () => openSheet(m.id)]).concat(FEAT), cats = ['All', 'Exercises', 'Progress', 'Atmosphere', 'Tools'];
    $('#exFilters').innerHTML = cats.map(c => `<button class="chip${c === exCat ? ' on' : ''}" data-c="${c}">${c}</button>`).join('');
    $('#exGrid').innerHTML = items.map((it, i) => `<button class="card ex" data-i="${i}" data-cat="${it[2]}" data-q="${(it[1] + ' ' + it[3]).toLowerCase()}"><span class="tag">${it[2]}</span><span class="big">${it[0]}</span><b>${it[1]}</b><p>${it[3]}</p><span class="go">${it[2] === 'Exercises' ? 'Play →' : 'Try it →'}</span></button>`).join('');
    renderExplore.items = items; filterEx();
  }
  function filterEx() { const q = $('#exSearch').value.trim().toLowerCase(); $$('#exGrid .ex').forEach(e => e.classList.toggle('hide', (exCat !== 'All' && e.dataset.cat !== exCat) || (q && !e.dataset.q.includes(q)))); }
  $('#exSearch').oninput = filterEx;
  $('#exFilters').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { exCat = b.dataset.c; sfx('click'); $$('#exFilters .chip').forEach(c => c.classList.toggle('on', c === b)); filterEx(); } };
  $('#exGrid').addEventListener('click', e => { const b = e.target.closest('.ex'); if (b) { sfx('click'); renderExplore.items[+b.dataset.i][4](); } });
  $('#exGrid').addEventListener('pointermove', e => { const b = e.target.closest('.ex'); if (!b || e.pointerType === 'touch') return; const r = b.getBoundingClientRect(); b.style.transform = `perspective(600px) rotateX(${((e.clientY - r.top) / r.height - .5) * -9}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) translateY(-3px)`; });
  $('#exGrid').addEventListener('pointerout', e => { const b = e.target.closest('.ex'); if (b) b.style.transform = ''; });

  /* ================= boot ================= */
  addEventListener('load', glow);
  addEventListener('keydown', e => { if (e.key === 'Escape') { $('#sheet').hidden = true; mp.hidden = true; } });
  document.addEventListener('click', e => { if (!mp.hidden && !e.target.closest('#music,#musicBtn')) mp.hidden = true; });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  route();
  window.__mm = { D: () => D, begin };
})();
