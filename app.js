/* Mental Maths — app logic */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const plain = h => String(h).replace(/<[^>]*>/g, '');
  const fmt = n => String(+Number(n).toFixed(3));
  const dkey = d => d.toLocaleDateString('en-CA');
  const today = () => dkey(new Date());
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];

  /* ================= data ================= */
  const DEF = () => ({
    settings: { v: 3, count: 10, perQ: 30, sprint: 60, adapt: true, autoSubmit: true, flash: 1, input: 'auto', theme: 'auto', paper: 'washi', lines: 'ruled', desk: 'waves', spine: 'indigo', grain: 'normal', sound: true, haptic: true, music: .5, sfx: .7, track: 'sakura', autoMusic: true, size: 'n', motion: 'full', contrast: false, cb: false, plain: false, keys: 'n', petals: true, trees: true, deco: true, autoNext: true, season: 'auto', pops: true, dots: true, maxLevel: 10, review: 'normal', pause: 'normal', lives: 3, tips: true, countIn: true, tickSnd: true },
    levels: {}, stats: {}, history: [], days: {}, xp: 0, weak: {}, badges: {}, bestStreak: 0, goal: null, goalDone: 0, omi: null, well: {}, zenN: 0
  });
  let D;
  try { const r = JSON.parse(localStorage.getItem('mm_v1')); const d = DEF(); D = Object.assign(d, r || {}); D.settings = Object.assign(d.settings, (r && r.settings) || {}); } catch (e) { D = DEF(); }
  /* settings v2: the per-question incense timer is on by default (one-time migration for existing users) */
  if ((D.settings.v || 0) < 2) { if (!D.settings.perQ) D.settings.perQ = 30; D.settings.v = 2; }
  /* settings v3: full animation by default (even if the device asks for reduced motion) and the scenery / helpful options switched on once */
  if ((D.settings.v || 0) < 3) { const s = D.settings; s.motion = s.reduce ? 'reduced' : 'full'; delete s.reduce; ['petals', 'trees', 'pops', 'dots', 'tips', 'tickSnd', 'haptic', 'sound', 'autoMusic', 'autoSubmit', 'adapt', 'countIn'].forEach(k => { s[k] = true; }); s.v = 3; }
  let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('mm_v1', JSON.stringify(D)); } catch (e) { } }, 150); };
  addEventListener('pagehide', () => { try { localStorage.setItem('mm_v1', JSON.stringify(D)); } catch (e) { } });
  const lvl = m => D.levels[m] || 1;
  const maxLv = () => Math.min(10, D.settings.maxLevel || 10);
  const advMs = (q, est) => { const b = { fast: 200, normal: 380, relaxed: 900 }[D.settings.pause] || 380; return est ? Math.max(b, 1100) : q.kind === 'choice' ? b + 70 : b; };
  const stageOf = L => (L <= 3 ? 'Shu' : L <= 7 ? 'Ha' : 'Ri');

  /* ================= content ================= */
  const WIP = '<i class="wipTape" aria-hidden="true"><b>WORK IN PROGRESS</b><b>WORK IN PROGRESS</b><b>WORK IN PROGRESS</b></i>';
  const CATS = ['Core calculation', 'Speed tricks & number sense', 'Reasoning & logic', 'Memory, focus & visualisation', 'Samurai & sumo games', 'Exam arena: fast and tough'];
  const MODES = [
    { id: 'add', n: 'Add & Subtract', i: '+', c: 0, d: 'Sums and differences growing from 1-digit to 4-digit, multi-term.', s: 'Fluent arithmetic frees working memory for harder problems.', how: 'Work the sum in your head, type the answer. Negative answers appear at higher levels (use the minus key).' },
    { id: 'mul', n: 'Multiply', i: '×', c: 0, d: 'Times tables to 20×20, then 2- and 3-digit products.', s: 'Retrieval practice (the testing effect) cements facts far better than re-reading.', how: 'Recall the product. Beyond the tables, split the number: 47 × 6 = 40×6 + 7×6.' },
    { id: 'div', n: 'Divide', i: '÷', c: 0, d: 'Exact division, then long quotients and half-remainders.', s: 'Inverse practice links multiplication facts both ways.', how: 'Ask "what times the divisor gives this?" At level 10 answers end in .5, so use the dot key.' },
    { id: 'mix', n: 'Order of Operations', i: '( )', c: 0, d: 'Brackets and mixed operations. Hold partial results in your head.', s: 'Trains planning and working-memory updating.', how: 'Brackets first, then × and ÷, then + and −. Say each partial result to yourself.' },
    { id: 'sq', n: 'Squares, Cubes & Roots', i: 'x²', c: 0, d: 'Squares to 120, cubes, square and cube roots.', s: 'Memorised anchors make estimation and tricks possible.', how: 'Recall the value. Roots are the reverse: √144 asks "what times itself is 144?"' },
    { id: 'frac', n: 'Fractions & Percent', i: '%', c: 0, d: 'Fraction ↔ decimal ↔ percent, discounts, reverse percentages.', s: 'Rational-number fluency strongly predicts later maths success.', how: 'Convert or compute. Tip: 10% is a tenth, 5% is half of that, 25% is a quarter.' },
    { id: 'trick', n: 'Trick Trainer', i: '★', c: 1, d: 'Learn and drill 11 shortcuts (×11, near-100, difference of squares…).', s: 'Strategy instruction beats brute force; worked examples speed up learning.', how: 'A tip card shows the shortcut for the current question. Try to use it instead of long multiplication.' },
    { id: 'est', n: 'Estimation', i: '≈', c: 1, d: 'Get within 25% → 4% of big calculations, fast.', s: 'Approximate number sense is trainable and links to maths ability.', how: 'Round the numbers, calculate roughly, type your estimate. A number line afterwards shows how close you were.' },
    { id: 'cmp', n: 'Quick Compare', i: '<>', c: 1, d: 'Which is bigger? Gaps shrink from 70% to under 2%.', s: 'Numerical comparison sharpens the "approximate number system".', how: 'Tap the larger card (or press 1 / 2). Speed matters, so trust your number sense.' },
    { id: 'alg', n: 'Solve for X', i: 'x=', c: 2, d: 'From x + 7 = 12 up to equations with brackets on both sides.', s: 'Mental algebra builds abstract reasoning.', how: 'Undo the operations in reverse order. Level 9+ has negative answers.' },
    { id: 'seq', n: 'Number Patterns', i: '…', c: 2, d: 'Find the rule, give the next number. 10 levels of logic.', s: 'Inductive reasoning is a core component of fluid intelligence tests.', how: 'Look at the gaps and ratios between tiles. The explanation shows the rule after each miss.' },
    { id: 'g24', n: 'Make the Target', i: '24', c: 2, d: 'Combine numbers with + − × ÷ to hit the target (the "24 game").', s: 'Flexible problem solving and mental search.', how: 'Tap the number tiles and operators to build an expression that equals the target. Use every number once.' },
    { id: 'flash', n: 'Flash Total', i: 'Σ', c: 3, d: 'Numbers flash one by one. Keep the running total (anzan style).', s: 'Mimics abacus / anzan mental calculation; loads working memory.', how: 'Watch the numbers appear, add or subtract as you go, then type the final total. Slow the flashes in Settings.' },
    { id: 'nback', n: 'Math N-Back', i: 'N', c: 3, d: 'Does this result match the one N steps ago? 1-back → 3-back.', s: 'N-back loads working-memory updating (transfer to IQ is debated).', how: 'Each trial shows a sum. Press Match if its value equals the one from N trials ago (Space or M), otherwise No match (N).' },
    { id: 'span', n: 'Digit Span', i: '#', c: 3, d: 'Watch digits flash, then type them back, later in reverse.', s: 'Digit span is a classic working-memory measure; reverse span loads mental manipulation.', how: 'Digits flash one at a time. Chunk them into pairs or triples. From level 6 you must type them in reverse.' },
    { id: 'karuta', n: 'Karuta Match', i: 'A?', c: 3, d: 'Memorise the cards, then pair each sum with its answer.', s: 'Combines retrieval practice with spatial memory.', how: 'All cards show briefly. Then they flip face down. Tap two cards to pair a sum with its answer, using as few moves as you can.' },
    { id: 'focus', n: 'Focus Dojo', i: '◎', c: 3, d: 'Tap only for numbers that fit the rule. The rule changes.', s: 'Go/No-Go with rule switching trains inhibition and cognitive flexibility.', how: 'Tap (or press Space) only when the number fits the rule shown. When the banner says "Rule change", the old rule no longer applies.' },
    { id: 'sor', n: 'Soroban Visualiser', i: '≡', c: 3, d: 'Read numbers off a soroban, or set them with the beads.', s: 'Soroban visualisation is the core of Japanese mental calculation (anzan).', how: 'Each rod is a digit: the top bead is 5, each bottom bead is 1. Only beads pushed toward the centre bar count. Tap beads to move them.' }
  ];
  MODES.push(
    { id: 'katana', n: 'Katana Bamboo Cut', i: 'Kat', c: 4, d: 'Slash only the bamboo that equals the target. Spare the decoys.', s: 'Rapid mental evaluation with inhibition: act on matches and hold back on near-misses, like a swordsman judging a cut.', how: 'Bamboo stalks fly up with a sum on a paper tag. Swipe your blade across the ones that equal the number on the scroll. Cutting a wrong one costs a life. Five hits in a row trigger slow-motion Kiai focus.' },
    { id: 'sumo', n: 'Sumo Dohyō Duel', i: 'Sum', c: 4, d: 'Out-calculate a wrestler and push him out of the ring. Climb from Jonokuchi to Yokozuna.', s: 'Speed and accuracy under a live opponent. Quick, correct answers build momentum; slow or wrong ones let him push you back.', how: 'Each correct answer drives your wrestler forward and quick ones push harder. Every few seconds the rival pushes back, and a wrong answer lets him in. Push him past the straw rope to win the bout. First to two bouts wins the match, and a win moves you up a rank.' },
    { id: 'dash', n: 'Torii Gate Dash', i: 'Gat', c: 5, d: 'Torii gates rush at you down a three-lane road. Run through the one with the right answer before they pass.', s: 'Speed calculation under time pressure, like the quick-fire sections of competitive exams. Gaps between answers shrink as levels rise.', how: 'Read the sum at the top. Three gates rush toward you, each with a number. Tap the matching lane (or press 1, 2 or 3) before they reach you.' },
    { id: 'tower', n: 'Daruma Tower Drop', i: 'Twr', c: 5, d: 'Knock out the bottom block of a growing tower by solving it. Every mistake lets the tower grow taller.', s: 'Sustained accuracy under rising pressure. Planning ahead from the preview of upcoming blocks trains multitasking.', how: 'Solve the bottom (red) block and pick its answer: it breaks and the tower drops. A new block is added every turn. If the tower passes 8 blocks it collapses.' },
    { id: 'kaiju', n: 'Kaiju Siege', i: 'Kai', c: 5, wip: true, d: 'A giant monster storms toward the city. Answer fast to fire your missiles. Every miss lets it blast a building.', s: 'Fast, accurate calculation under real consequences. Streaks power up your attacks, so consistency beats panic, as in timed exams.', how: 'Solve the sum and tap the right answer (or press 1 to 4) to fire a missile. Four correct in a row makes a double hit. A wrong or late answer lets the kaiju breathe atomic fire and flatten the nearest building. Defeat it before the city falls, then a bigger one arrives.' },
    { id: 'tenbin', n: 'Tenbin Balance', i: 'Ten', c: 5, d: 'Two calculations sit on a balance. Which side is heavier, or are they equal?', s: 'Quantity comparison is a staple of aptitude exams. It trains estimation first and exact checking second.', how: 'Work out both sides. Tap Left, Equal or Right (or press 1, 2, 3). The balance tips to show the truth.' }
  );
  const BY = Object.fromEntries(MODES.map(m => [m.id, m]));
  const CUSTOM = new Set(['nback', 'focus', 'karuta', 'katana', 'dash', 'tower', 'tenbin', 'kaiju']);
  const FORMATS = [
    { id: 'classic', n: 'Classic', d: 'Your round length & timer from Settings' },
    { id: 'sprint', n: 'Sprint', d: 'Beat the clock, as many as you can' },
    { id: 'survival', n: 'Survival', d: '3 lives, rising difficulty, countdown' },
    { id: 'zen', n: 'Zen', d: 'No timers, no pressure' }
  ];
  const RANKS = [[0, 'White Belt', '#e9e4d6'], [300, 'Yellow Belt', '#e0b93a'], [1000, 'Green Belt', '#6a8f4a'], [2500, 'Blue Belt', '#3f5f95'], [6000, 'Brown Belt', '#7a5232'], [12000, 'Black Belt', '#1f1c19'], [25000, 'Master', '#b5412d'], [50000, 'Grandmaster', '#b08d3c']];
  const rankOf = xp => { let i = 0; RANKS.forEach((r, k) => { if (xp >= r[0]) i = k; }); const nx = RANKS[i + 1]; return { name: RANKS[i][1], col: RANKS[i][2], i, pct: nx ? (xp - RANKS[i][0]) / (nx[0] - RANKS[i][0]) : 1, next: nx }; };
  const belt = rk => `<span class="belt" style="--c:${rk.col}"></span>`;
  const BADGES = [
    ['first', '1st', 'First steps', 'Finish a session', d => d.history.length >= 1],
    ['q100', '100', 'Century', '100 correct answers', d => tot(d).c >= 100],
    ['q1000', '1K', 'Thousand club', '1,000 correct answers', d => tot(d).c >= 1000],
    ['s3', '3d', 'On fire', '3-day streak', () => streak() >= 3],
    ['s7', '7d', 'Week warrior', '7-day streak', () => streak() >= 7],
    ['s30', '30d', 'Unstoppable', '30-day streak', () => streak() >= 30],
    ['l5', 'Lv5', 'Rising', 'Reach level 5 in any exercise', d => Object.values(d.levels).some(v => v >= 5)],
    ['l10', 'Lv10', 'Max level', 'Reach level 10 in any exercise', d => Object.values(d.levels).some(v => v >= 10)],
    ['run20', '×20', 'Streak master', '20 correct in a row', d => d.bestStreak >= 20],
    ['perf', '100%', 'Flawless', '100% on a 10+ question round', d => d.history.some(h => h.n >= 10 && h.c === h.n)],
    ['all', '20', 'Explorer', 'Try all 20 exercises', d => Object.keys(d.stats).length >= 20],
    ['fast', '2s', 'Speed demon', 'Average under 2.5 s over 10+ questions', d => d.history.some(h => h.n >= 10 && h.a < 2.5 && h.c / h.n > .8)],
    ['zen', 'Zen', 'Still water', 'Finish a breathing session in the Dojo', d => d.zenN >= 1],
    ['goal', 'Eyes', 'Daruma complete', 'Reach a weekly Daruma goal', d => d.goalDone >= 1],
    ['whole', '5/5', 'Whole day', 'Tick all 5 daily habits in one day', d => Object.values(d.well).some(a => a.filter(Boolean).length >= 5)]
  ];
  const tot = d => Object.values(d.stats).reduce((a, s) => ({ n: a.n + s.n, c: a.c + s.c, t: a.t + s.t }), { n: 0, c: 0, t: 0 });
  function streak() {
    let n = 0; const d = new Date(); if (!D.days[dkey(d)]) d.setDate(d.getDate() - 1);
    while (D.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n;
  }
  const weekStart = (d = new Date()) => { const x = new Date(d); const dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow); return dkey(x); };
  const HAIKU = [
    'Small steps every day<br>the mountain bows to patience<br>numbers, one by one',
    'A slip of the brush<br>ink spreads, then dries into art<br>mistakes teach the hand',
    'Quiet mind, sharp eyes<br>the sum arrives like first snow<br>softly, then at once',
    'Breathe in, count again<br>the abacus of the mind<br>clicks without a sound',
    'Rain on the paper<br>each wrong answer a raindrop<br>the garden grows green',
    'Fall seven times, rise<br>eight, the beads slide back to the bar<br>then forward again',
    'Slow is smooth, smooth fast<br>the carpenter measures twice<br>numbers fall in line',
    'Tea cools, focus warms<br>one more round before the dusk<br>progress, bowl by bowl',
    'Falling petals count<br>themselves, and still the tree blooms<br>patience adds the rest'
  ];

  /* ================= toast / sound / haptics ================= */
  function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = t; $('#toasts').appendChild(e); setTimeout(() => e.remove(), 3300); }
  const sfx = k => { if (D.settings.sound) Snd.sfx(k); };
  const buzz = p => { if (D.settings.haptic && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } };

  /* ================= theme ================= */
  const mq = matchMedia('(prefers-color-scheme:dark)');
  function isNight() { const t = D.settings.theme; return t === 'dark' || (t === 'auto' && mq.matches); }
  function applyTheme() {
    const h = document.documentElement, st = D.settings; h.dataset.season = (st.season && st.season !== 'auto') ? st.season : (m => m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter')(new Date().getMonth()); h.dataset.petalamt = st.petalAmt || 100; h.dataset.theme = st.theme; ['paper', 'lines', 'desk', 'spine', 'grain', 'size', 'keys'].forEach(k => { h.dataset[k] = st[k]; }); h.dataset.motion = st.motion === 'reduced' ? 'reduce' : st.motion === 'device' ? 'device' : 'full'; ['contrast', 'cb', 'plain', 'petals', 'trees', 'deco', 'pops', 'dots'].forEach(k => { h.dataset[k] = st[k] ? 'on' : 'off'; }); const n = isNight(); document.dispatchEvent(new Event('mm:prefs'));
    if (n) h.setAttribute('data-night', ''); else h.removeAttribute('data-night');
    BG.setNight(n); $('meta[name=theme-color]').content = n ? '#0e1523' : '#1c273f';
  }
  mq.addEventListener('change', applyTheme);
  $('#themeBtn').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect(), s = document.documentElement.style;
    s.setProperty('--tx0', (r.left + r.width / 2) + 'px'); s.setProperty('--ty0', (r.top + r.height / 2) + 'px');
    const flip = () => { D.settings.theme = isNight() ? 'light' : 'dark'; applyTheme(); save(); if (view === 'settings') renderSettings(); };
    sfx('click'); document.startViewTransition && !window.MMMotion() ? document.startViewTransition(flip) : flip();
  });
  applyTheme();

  /* ================= router ================= */
  let view = 'home';
  const VIEWS = ['home', 'dojo', 'explore', 'stats', 'guide', 'learn', 'settings', 'play', 'result'];
  const NAVV = VIEWS.slice(0, 7), MOREV = ['explore', 'learn', 'settings'];
  const RENDER = {};
  function show(v) {
    view = v; VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    $('#moreBtn').classList.toggle('on', MOREV.includes(v));
    document.body.classList.toggle('playing', v === 'play');
    BG.dim(v === 'play'); scrollTo(0, 0); document.dispatchEvent(new CustomEvent('mm:view', { detail: v }));
    if (RENDER[v]) RENDER[v]();
  }
  function route() { const h = location.hash.slice(1); if (S && !S.over) { if (S.log.length) end(true); else endSilent(); W = null; } show(NAVV.includes(h) ? h : 'home'); }
  addEventListener('hashchange', route);
  function go(v) { if (location.hash.slice(1) === v) show(v); else location.hash = v; }
  $('#nav').addEventListener('click', () => sfx('click'));
  $('#moreBtn').addEventListener('click', () => {
    sfx('click'); $('#sheetBody').innerHTML = `<h2>More pages</h2><div class="morelist">${[['explore', 'Explore', 'Every exercise and feature, searchable'], ['learn', 'Science', 'The research behind the training'], ['settings', 'Settings', 'Timers, input, theme and your data']].map(m => `<a class="btn ghost big" href="#${m[0]}" data-x><span>${m[1]}<small>${m[2]}</small></span></a>`).join('')}</div><button class="btn ghost" data-x style="margin-top:12px;width:100%">Close</button>`;
    $('#sheet').hidden = false;
  });

  /* ================= music panel ================= */
  const mp = $('#music');
  function renderMusic() {
    $('#mPlay').textContent = Snd.playing ? 'Pause' : 'Play'; document.body.classList.toggle('music-on', Snd.playing);
    $('#mTracks').innerHTML = Object.entries(Snd.tracks).map(([k, t]) => `<button class="chip${Snd.track === k ? ' on' : ''}" data-t="${k}">${t.name}</button>`).join('');
    $('#csLabel').textContent = Snd.tracks[Snd.track].name; $('#csSub').textContent = Snd.tracks[Snd.track].file ? 'Side A · recorded' : 'Side A · generated live'; $('#mVol').value = D.settings.music * 100; $('#sVol').value = D.settings.sfx * 100;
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
    vc.fillStyle = isNight() ? '#e0644c' : '#b5412d';
    for (let i = 0; i < 24; i++) { const h = Math.max(2, a[i] / 255 * 44); vc.fillRect(i * 10 + 1, 44 - h, 7, h); }
  })();

  /* ================= home ================= */
  const dayNum = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const POOLS = [['add', 'mul', 'div'], ['mix', 'sq', 'frac'], ['trick', 'alg', 'sor'], ['flash', 'cmp', 'span'], ['est', 'seq', 'g24']];
  const wkSegs = () => POOLS.map(p => p[dayNum() % p.length]);
  function renderHome() {
    const h = new Date().getHours(), g = h < 5 ? 'Late-night study session' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    $('#greet').textContent = g;
    const rk = rankOf(D.xp), st = streak(), sum = MODES.reduce((a, m) => a + lvl(m.id), 0);
    $('#heroChips').innerHTML = `<div class="stat"><b>${st}</b><small>day streak</small></div><div class="stat">${belt(rk)}<b>${rk.name}</b><div class="xpbar"><i style="width:${Math.round(rk.pct * 100)}%"></i></div></div><div class="stat"><b>${sum}</b><small>/ ${MODES.length * 10} total level</small></div>`;
    const done = (D.days[today()] || {}).wk;
    const w = $('#wkCard'); w.classList.toggle('done', !!done);
    w.innerHTML = `<div><h2 class="wkTitle" style="margin:0">${done ? 'Kata complete' : 'Today\'s kata'}</h2><div class="muted sm">A <i>kata</i> is a practised form: 5 exercises × 5 questions, about 5 minutes, tuned to your levels</div><div class="wkSteps">${wkSegs().map(m => `<span>${BY[m].n}</span>`).join('')}</div></div><button class="btn" id="wkGo">${done ? 'Do it again' : 'Start'}</button>`;
    $('#wkGo').onclick = startWorkout;
    $('#modeGrid').innerHTML = CATS.map((c, ci) => `<div class="cat"><h2>${c}</h2></div><div class="grid">${MODES.filter(m => m.c === ci).map(m => {
      const L = lvl(m.id); return `<button class="card mode${m.wip ? ' wip' : ''}" data-m="${m.id}">${m.wip ? WIP : ''}<span class="ico">${m.i}</span><b>${m.n}</b><p>${m.d}</p><div class="pips">${Array.from({ length: 10 }, (_, k) => `<i class="${k < L ? 'f' : ''}"></i>`).join('')}</div><span class="lv">Level ${L} · ${stageOf(L)}${D.stats[m.id] ? ' · ' + Math.round(D.stats[m.id].c / D.stats[m.id].n * 100) + '% accuracy' : ' · new'}</span></button>`;
    }).join('')}</div>`).join('');
  }
  RENDER.home = renderHome;
  $('#modeGrid').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { sfx('click'); openSheet(b.dataset.m); } });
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
  let sheetMode = null, sheetFmt = 'classic', sheetLvl = 1, sheetT = { r: 0, q: -1, p: 1 };
  const ROUND_OPTS = [[0, 'None'], [60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [600, '10 min']];
  const Q_OPTS = [[-1, 'Default'], [0, 'Off'], [5, '5s'], [10, '10s'], [15, '15s'], [20, '20s'], [30, '30s'], [45, '45s'], [60, '60s']];
  const SPR_OPTS = [[30, '30s'], [60, '60s'], [90, '90s'], [120, '2 min'], [180, '3 min'], [300, '5 min']];
  const PACE_OPTS = [[1.5, 'Relaxed'], [1, 'Normal'], [.7, 'Fast'], [.5, 'Blitz']];
  function openSheet(id) { sheetMode = id; sheetFmt = 'classic'; sheetLvl = lvl(id); const sv = (D.timers || {})[id]; sheetT = Object.assign({ r: 0, q: -1, p: 1, s: D.settings.sprint || 60 }, sv || {}); drawSheet(); $('#sheet').hidden = false; }
  function drawSheet() {
    const m = BY[sheetMode], cu = CUSTOM.has(sheetMode) || sheetMode === 'sumo', st = D.stats[sheetMode];
    $('#sheetBody').innerHTML = `<h2><span class="ico">${m.i}</span>${m.n}</h2>${m.wip ? WIP : ''}<p class="muted">${m.d}</p>
      <div class="howto"><b>How to play</b>${m.how}</div><p class="sm"><b>Why it helps:</b> ${m.s}</p>
      <div class="sec" style="margin:16px 0"><b>Start level</b><div class="stepper"><button data-l="-1" aria-label="Easier">−</button><b class="lvnum">${sheetLvl}</b><button data-l="1" aria-label="Harder">+</button><span class="muted sm">Stage: <b>${stageOf(sheetLvl)}</b> · ${D.settings.adapt ? 'adapts as you play' : 'fixed level'}${st ? ' · best: ' + st.best + ' pts' : ''}</span></div></div>
      ${timerSec()}
      ${cu ? '' : `<div class="sec" style="margin:16px 0"><b>Format</b><div class="fmts">${FORMATS.map(f => `<button class="fmt${f.id === sheetFmt ? ' on' : ''}" data-f="${f.id}"><b>${f.n}</b><small>${f.d}</small></button>`).join('')}</div></div>`}
      <div class="row" style="margin-top:14px"><button class="btn big" id="shGo" style="flex:1">Start</button><button class="btn ghost big" data-x>Cancel</button></div>`;
  }
  function timerSec() {
    const chip = (k, arr, cur) => `<div class="tchips">${arr.map(([v, n]) => `<button class="tchip${v === cur ? ' on' : ''}" data-t="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
    const sm = sheetMode, std = !CUSTOM.has(sm) && sm !== 'sumo';
    let h = `<div class="sec" style="margin:16px 0"><b>Timer</b> <span class="muted sm">choose your own clock</span>`;
    if (sm === 'sumo') h += `<div class="tsub">Bout pace (time to answer)</div>${chip('p', PACE_OPTS, sheetT.p)}`;
    else {
      if (std && sheetFmt === 'sprint') h += `<div class="tsub">Sprint length</div>${chip('s', SPR_OPTS, sheetT.s)}`;
      else h += `<div class="tsub">Round timer (whole session)</div>${chip('r', ROUND_OPTS, sheetT.r)}`;
      if (std && sheetFmt !== 'sprint') h += `<div class="tsub">Time per question</div>${chip('q', Q_OPTS, sheetT.q)}`;
    }
    return h + '</div>';
  }
  $('#sheet').addEventListener('click', e => {
    const tc = e.target.closest('[data-t]'); if (tc) { sheetT[tc.dataset.t] = +tc.dataset.v; sfx('key'); drawSheet(); return; }
    if (e.target.id === 'sheet' || e.target.closest('[data-x]')) { $('#sheet').hidden = true; return; }
    const l = e.target.closest('[data-l]'); if (l) { sheetLvl = clamp(sheetLvl + +l.dataset.l, 1, 10); sfx('key'); drawSheet(); return; }
    const f = e.target.closest('[data-f]'); if (f) { sheetFmt = f.dataset.f; sfx('click'); drawSheet(); return; }
    if (e.target.closest('#shGo')) { $('#sheet').hidden = true; D.timers = D.timers || {}; D.timers[sheetMode] = Object.assign({}, sheetT); save(); begin({ mode: sheetMode, fmt: sheetFmt, level: sheetLvl, t: Object.assign({}, sheetT) }); }
  });

  /* ================= soroban ================= */
  const bead = (cls, attrs = '') => `<i class="bd ${cls}" ${attrs}></i>`;
  function rodHTML(idx, h, e, live) {
    const a = k => (live ? `data-b="${k}" data-r="${idx}"` : '');
    let earth = ''; for (let p = 1; p <= 4; p++) { if (p === e + 1) earth += '<span class="gap"></span>'; earth += bead('er', a(p)); } if (e === 4) earth += '<span class="gap"></span>';
    return `<div class="rod"><div class="heav ${h ? 'dn' : 'up'}">${bead('hv', a('h'))}</div><div class="beam"></div><div class="earth e${e}">${earth}</div></div>`;
  }
  function sorHTML(digits, live) { return `<div class="sor${live ? ' live' : ''}">${digits.map((d, i) => rodHTML(i, d >= 5 ? 1 : 0, d % 5, live)).join('')}</div>`; }
  const sorDigits = (n, rods) => String(n).padStart(rods, '0').split('').map(Number);
  function drawSor() { const w = $('#sorWrap'); if (w) w.innerHTML = sorHTML(S.sor.map(r => r.h * 5 + r.e), true); }
  function sorClick(b) {
    if (!S.inputting) return; const r = S.sor[+b.dataset.r], k = b.dataset.b;
    if (k === 'h') r.h = r.h ? 0 : 1;
    else { const p = +k; r.e = p <= r.e ? p - 1 : p; }
    sfx('key'); drawSor();
  }
  const sorValue = () => S.sor.reduce((a, r) => a * 10 + r.h * 5 + r.e, 0);

  /* ================= session engine ================= */
  let S = null, W = null;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); S.tms.push(t); return t; };
  function startWorkout() { W = { segs: wkSegs(), idx: 0, res: [], t0: Date.now() }; sfx('click'); begin({ mode: W.segs[0], fmt: 'workout', level: lvl(W.segs[0]), wk: true }); }
  function countIn(done) {
    const el = document.createElement('div'); el.className = 'countin'; document.body.appendChild(el); let n = 3;
    (function step() { if (n === 0) { el.remove(); return done(); } el.innerHTML = '<b>' + n + '</b>'; sfx('tick'); n--; setTimeout(step, 700); })();
  }
  function begin(o) {
    if (D.settings.countIn && !o._go && !o.wk) return countIn(() => begin(Object.assign({}, o, { _go: true })));
    if (S) { clearInterval(S.iv); S.tms.forEach(clearTimeout); }
    const st = D.settings, f = o.fmt;
    S = { mode: o.mode, fmt: f, wk: !!o.wk, level: o.level, startLevel: o.level, i: 0, ok: 0, score: 0, streak: 0, best: 0, lives: f === 'survival' ? (D.settings.lives || 3) : 0, log: [], recent: [], tms: [], t0: performance.now(), over: false, pd: [],
      total: f === 'sprint' ? ((o.t && o.t.s) || st.sprint) : (o.t && o.t.r) || 0, count: f === 'sprint' || f === 'survival' ? Infinity : f === 'workout' ? 5 : (st.count || Infinity),
      perQ: f === 'classic' || f === 'workout' ? (o.t && o.t.q >= 0 ? o.t.q : st.perQ) : 0, ups: 0, cfg: o };
    if (f === 'survival' && o.t && o.t.q > 0) S.survQ = o.t.q;
    show('play'); history.replaceState(null, '', location.pathname + location.search);
    $('#pTitle').textContent = BY[o.mode].n + (f === 'workout' ? ` · ${W.idx + 1}/5` : '');
    S.iv = setInterval(tick, 100); $('#tbar').classList.toggle('nb', CUSTOM.has(o.mode) && !S.total); $('#pDots').innerHTML = '';
    $('#sumoWrap').hidden = true; $('#sumoWrap').innerHTML = ''; document.body.classList.toggle('sumo-on', o.mode === 'sumo');
    if (o.mode === 'katana') return katanaStart();
    if (o.mode === 'dash' || o.mode === 'tower' || o.mode === 'tenbin' || o.mode === 'kaiju') return arStart();
    if (o.mode === 'sumo') { S.count = Infinity; S.perQ = 0; S.total = 0; S.pace = (o.t && o.t.p) || 1; return sumoStart(); }
    if (o.mode === 'nback') return nbStart();
    if (o.mode === 'focus') return focusStart();
    if (o.mode === 'karuta') return karutaStart();
    nextQ();
  }
  function setBar(p, low) { const b = $('#tfill'); b.style.transform = `scaleX(${clamp(p, 0, 1)})`; $('#tbar').style.setProperty('--p', clamp(p, 0, 1)); b.classList.toggle('low', !!low); }
  function renderDots() {
    const el = $('#pDots'); if (CUSTOM.has(S.mode) || S.count === Infinity || S.count > 30) { el.innerHTML = ''; return; }
    el.innerHTML = Array.from({ length: S.count }, (_, k) => `<i class="${S.pd[k] || (k === S.i ? 'cur' : '')}"></i>`).join('');
  }
  function hud() {
    $('#pScore').textContent = S.score; $('#pLives').textContent = S.fmt === 'survival' ? '●'.repeat(Math.max(0, S.lives)) : '';
    $('#pStreak').textContent = S.streak >= 3 ? 'Combo ×' + S.streak : '';
    if (!S.total) $('#pProg').textContent = (S.i + 1) + (S.count !== Infinity ? ' of ' + S.count : '') + ' · Lv ' + S.level + ' ' + stageOf(S.level);
    renderDots(); if (S.sumo) sumoHud();
  }
  function popScore(txt) { if (D.settings.pops === false) return; const r = $('#pScore').getBoundingClientRect(), e = document.createElement('div'); e.className = 'pop'; e.textContent = txt; e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = (r.bottom + 4) + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 950); }
  function clk(t, mode, low) { const e = $('#tclk'); if (!e) return; const n = Math.max(0, Math.ceil(t)), txt = n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : n + 's'; if (e.textContent !== txt) e.textContent = txt; const w = $('#tclkw'); w.classList.toggle('low', !!low); w.classList.toggle('up', mode === 'up'); w.title = mode === 'up' ? 'Time elapsed' : 'Time left'; }
  function clkQ(txt) { const q = $('#tclq'); if (q && q.textContent !== txt) q.textContent = txt; }
  function tick() {
    if (!S || S.over || view !== 'play') return;
    const now = performance.now();
    if (S.sumo) return sumoTick(now);
    if (S.total) { const r = S.total - (now - S.t0) / 1000; clk(r, 'down', r < 10); } else if (S.inputting && !S.locked && S.qLimit) { const r = S.qLimit - (now - S.qStart) / 1000; clk(r, 'down', r < S.qLimit * .3); } else if (!S.qLimit || S.locked) clk((now - S.t0) / 1000, 'up');
    clkQ(S.total && S.qLimit && S.inputting && !S.locked ? 'Q ' + Math.max(0, Math.ceil(S.qLimit - (now - S.qStart) / 1000)) + 's' : '');
    if (S.total) { const rem = S.total - (now - S.t0) / 1000; setBar(rem / S.total, rem < 10); $('#pProg').textContent = `${Math.max(0, Math.ceil(rem))}s left · Lv ${S.level} ${stageOf(S.level)}`; if (rem <= 0) return end(); }
    if (S.inputting && !S.locked && S.qLimit && S.mode !== 'sumo') {
      const rem = S.qLimit - (now - S.qStart) / 1000; if (!S.total) setBar(rem / S.qLimit, rem < S.qLimit * .3);
      if (rem < 3 && Math.ceil(rem) !== S.lastTick) { S.lastTick = Math.ceil(rem); if (D.settings.tickSnd !== false) sfx('tick'); }
      if (rem <= 0) resolve(false, 'time up');
    } else if (!S.total && !S.qLimit && !CUSTOM.has(S.mode) && S.count !== Infinity) setBar(1 - S.i / S.count, false);
  }
  function nextQ() {
    if (S.over) return;
    if (S.count !== Infinity && S.i >= S.count) return end();
    const wk = D.weak[S.mode] || []; let q;
    if (wk.length && S.i > 1 && Math.random() < ({ off: 0, rare: .1, normal: .2, often: .4 }[D.settings.review] ?? .2)) { const w = wk[Math.floor(Math.random() * wk.length)]; q = JSON.parse(JSON.stringify(w.q)); q.review = true; q._w = w; }
    else q = MM.gen(S.sumo ? sumoPick() : S.mode, S.level);
    S.q = q; S.qid = (S.qid || 0) + 1; S.locked = false; S.inputting = false; S.buf = ''; S.tok = []; S.lastTick = 0; document.dispatchEvent(new Event('mm:q'));
    if (q.kind === 'soroban') S.sor = Array.from({ length: q.rods }, () => ({ h: 0, e: 0 }));
    S.qLimit = S.fmt === 'survival' ? (S.survQ || Math.max(5, Math.round(q.par * 2))) : S.perQ;
    hud(); setBar(1, false);
    const tipOn = q.tip && S.mode === 'trick' && D.settings.tips !== false;
    $('#pArea').innerHTML = `<div class="card qcard" id="qc">${q.review ? '<span class="tag">review of a past mistake</span>' : ''}${tipOn ? `<div class="tip">${q.tip}</div>` : ''}<div class="prompt${q.long ? ' long' : ''}${q.tiles ? ' tiles' : ''}" id="qp">${q.prompt}</div>${q.sub ? `<div class="sub">${q.sub}</div>` : ''}${q.soroban ? sorHTML(sorDigits(q.soroban, q.rods), false) : ''}<div id="qx"></div></div><div id="inp"></div>`;
    if (q.flash) runFlash(); else showInput();
  }
  function runFlash() {
    const q = S.q, it = q.flash.items, ms = q.flash.ms * D.settings.flash, qp = $('#qp'); let i = 0;
    qp.textContent = 'Get ready…'; qp.className = 'prompt';
    const step = () => {
      if (i >= it.length) { qp.className = 'prompt' + (q.long ? ' long' : ''); qp.innerHTML = q.prompt; return showInput(); }
      const x = it[i], n = qp.cloneNode(false); n.className = 'flashNum'; n.textContent = q.flash.plain ? x : (i ? (x < 0 ? '− ' : '+ ') + Math.abs(x) : x); qp.replaceWith(n); n.id = 'qp'; sfx('flash'); i++;
      later(() => { $('#qp').textContent = ''; later(step, 140); }, ms);
    };
    later(step, 700);
  }
  function showInput() {
    const q = S.q, A = $('#inp'); if (!A) return;
    if (q.kind === 'choice') {
      A.innerHTML = `<div class="choices${q.mode === 'cmp' ? ' vs' : ''}">${q.choices.map(c => `<button data-c="${c.value}">${c.label}</button>`).join('')}</div>`;
    } else if (q.kind === 'soroban') {
      A.innerHTML = `<div id="sorWrap">${sorHTML(S.sor.map(r => r.h * 5 + r.e), true)}</div><p class="sub" style="text-align:center;margin:8px 0">Tap beads toward the centre bar to count them</p><div class="row" style="justify-content:center"><button class="btn big" data-k="ok">Check</button><button class="btn ghost" data-k="clr">Clear</button></div>`;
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
  const canAuto = q => D.settings.autoSubmit && !q.dec && !q.tol && (q.str || q.answer >= 0) && /^\d+$/.test(S.buf) && S.buf.length === (q.str ? q.ansStr.length : String(q.answer).length);
  function onNative(e) {
    if (!S || S.locked || !S.inputting) return; const q = S.q; let v = e.target.value.replace(/[−–]/g, '-').replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
    v = v.replace(/(?!^)-/g, ''); if (!q.neg) v = v.replace('-', ''); if (!q.dec) v = v.replace(/\./g, ''); else v = v.replace(/(\..*)\./g, '$1');
    e.target.value = v.slice(0, 13); S.buf = e.target.value; sfx('key');
    if (canAuto(q)) submitNum();
  }
  function setDisp() {
    const a = $('#ans'); if (a && S.q.kind !== 'expr') { a.value = S.buf; return; }
    const d = $('#disp'); if (!d) return; const q = S.q;
    if (q.kind === 'expr') { d.textContent = S.tok.map(t => t.v).join(' ') || 'tap numbers & operators'; d.classList.toggle('empty', !S.tok.length); $$('#chips button').forEach((b, i) => b.disabled = S.tok.some(t => t.i === i)); }
    else { d.textContent = S.buf || 'your answer'; d.classList.toggle('empty', !S.buf); }
  }
  function press(k) {
    if (!S || S.over) return;
    if (S.locked) { if (k === 'ok' && performance.now() - (S.lockT || 0) > 450) cont(); return; }
    if (!S.inputting) return; const q = S.q;
    if (q.kind === 'soroban') { if (k === 'ok') return resolve(sorValue() === q.number, String(sorValue())); if (k === 'clr') { S.sor.forEach(r => { r.h = 0; r.e = 0; }); drawSor(); } return; }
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
    if (canAuto(q)) submitNum();
  }
  function submitNum() {
    if (S.buf === '' || S.buf === '-' || S.buf === '.') return; const q = S.q;
    if (q.str) return resolve(S.buf === q.ansStr, S.buf);
    resolve(Math.abs(parseFloat(S.buf) - q.answer) <= (q.tol || 0) + 1e-9, S.buf);
  }
  function submitExpr() { if (!S.tok.length) return; const q = S.q, s = S.tok.map(t => t.v); resolve(MM.checkExpr(s, q.nums, q.target), s.join(' ')); }
  const ansText = q => (q.show != null ? String(q.show) : fmt(q.answer));
  function estLine(q, g) {
    const ex = q.answer, tol = q.tol; let lo = ex - tol * 2.6, hi = ex + tol * 2.6; if (Number.isFinite(g)) { lo = Math.min(lo, g - tol * .4); hi = Math.max(hi, g + tol * .4); }
    const p = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
    return `<div class="nline"><i class="band" style="left:${p(ex - tol)}%;width:${(2 * tol / (hi - lo) * 100).toFixed(1)}%"></i><i class="mk ex" style="left:${p(ex)}%"><em>exact ${Math.round(ex)}</em></i>${Number.isFinite(g) ? `<i class="mk you" style="left:${p(g)}%"><em>you ${g}</em></i>` : ''}</div><div class="sub">Green band = accepted range</div>`;
  }
  function resolve(ok, you) {
    if (!S || S.locked || S.over) return; S.locked = true; S.inputting = false; S.lockT = performance.now();
    const q = S.q, t = (performance.now() - S.qStart) / 1000; let pts = 0;
    if (ok) { S.streak++; S.best = Math.max(S.best, S.streak); const sp = t < q.par ? 1 + (1 - t / q.par) : 1; pts = Math.round((10 + 2 * S.level) * sp * (1 + Math.min(S.streak, 10) * .1)); S.score += pts; S.ok++; }
    else { S.streak = 0; if (S.fmt === 'survival') S.lives--; }
    S.pd[S.i] = ok ? 'ok' : 'bad';
    const lbl = q.kind === 'choice' ? q.choices.map(c => c.label).join('  vs  ') : q.kind === 'expr' ? `Make ${q.target} from ${q.nums.join(', ')}` : q.kind === 'soroban' ? `Set ${q.number} on the soroban` : q.soroban ? `Read the soroban (${q.rods} rods)` : (q.label || plain(q.prompt));
    S.log.push({ p: lbl, you: q.kind === 'choice' && you ? (q.choices.find(c => c.value === you) || {}).label || you : you, ans: ansText(q), ok, t, lvl: S.level });
    /* review queue (spaced re-asking of mistakes) */
    const wk = D.weak[S.mode] = D.weak[S.mode] || [];
    if (!ok && !q.review && q.kind !== 'expr') { const c = JSON.parse(JSON.stringify(q)); delete c._w; delete c.review; wk.push({ q: c, got: 0 }); if (wk.length > 15) wk.shift(); }
    if (q.review && q._w) { if (ok) { q._w.got++; if (q._w.got >= 2) { const i = wk.indexOf(q._w); if (i >= 0) wk.splice(i, 1); } } else q._w.got = 0; }
    /* adaptive level */
    S.recent.push({ ok, t, par: q.par });
    if (D.settings.adapt && !q.review && !S.sumo) adapt();
    const qc = $('#qc'); qc.classList.add(ok ? 'ok' : 'bad'); qc.insertAdjacentHTML('beforeend', `<div class="hanko slam${ok ? ' ok' : ''}">${ok ? '✓' : '×'}</div>`);
    if (q.kind === 'choice') $$('#inp .choices button').forEach(b => { if (b.dataset.c === q.answer) b.classList.add('right'); else if (b.dataset.c === you) b.classList.add('wrong'); });
    const est = q.mode === 'est' ? estLine(q, parseFloat(you)) : '';
    if (ok) { sfx('ok'); buzz(12); $('#qx').innerHTML = `<span class="tag">+${pts}</span>${est}`; popScore('+' + pts); }
    else {
      sfx('bad'); buzz([40, 30, 40]);
      $('#qx').innerHTML = `<div class="reveal">${you === 'time up' ? 'Time up · ' : ''}Answer: ${ansText(q)}${q.explain ? `<small>${q.explain}</small>` : ''}</div>${est}`;
    }
    hud(); if (S.sumo) { sumoApply(ok, t, q); if (S.sumo.decided) return; }
    if (ok) later(cont, advMs(q, !!est));
    else if (S.fmt === 'sprint' || S.sumo) later(cont, 950);
    else { $('#inp').innerHTML = `<button class="btn big nextb" data-k="ok">Next →</button>`; if (D.settings.autoNext !== false) autoNext(S.qid); }
  }
  /* after a miss, move on by itself after 5 seconds (can be turned off in Settings) */
  function autoNext(id) { let n = 5; const t = () => { if (!S || S.over || S.qid !== id || S.adv === id) return; const b = $('.nextb'); if (b) b.textContent = `Next → (${n})`; if (n <= 0) return cont(); n--; later(t, 1000); }; t(); }
  function cont() { if (!S || S.over || (S.sumo && S.sumo.decided) || S.adv === S.qid) return; S.adv = S.qid; S.i++; if (S.fmt === 'survival' && S.lives <= 0) return end(); nextQ(); }
  function adapt() {
    const w = S.fmt === 'survival' ? 4 : 5; if (S.recent.length < w) return;
    const last = S.recent.slice(-w), c = last.filter(x => x.ok).length, par = last.reduce((a, x) => a + x.par, 0) / w, med = median(last.map(x => x.t));
    const up = S.fmt === 'survival' ? c === w : (c >= w - 1 && med <= par * 1.1) || (c === w && med <= par * 1.7);
    if (up && S.level < maxLv()) { S.level++; S.ups++; S.recent = []; sfx('up'); toast(`▲ Level up! Now level ${S.level} (${stageOf(S.level)})`); }
    else if (!up && c <= Math.floor(w * .4) && S.level > 1 && S.fmt !== 'survival') { S.level--; S.recent = []; sfx('down'); toast(`▽ Easing to level ${S.level}`); }
  }

  /* ---- shared helpers for stream-style (custom) runners ---- */
  function customHud(prog) { $('#pProg').textContent = prog; $('#pScore').textContent = S.score; $('#pStreak').textContent = S.streak >= 3 ? 'Combo ×' + S.streak : ''; $('#pLives').textContent = ''; }
  function barSweep(ms) { const tb = $('#tfill'); tb.style.transition = 'none'; tb.style.transform = 'scaleX(1)'; void tb.offsetWidth; tb.style.transition = `transform ${ms}ms linear`; tb.style.transform = 'scaleX(0)'; }
  const dotsHTML = (n, done) => `<div class="dots" id="dots">${Array.from({ length: n }, (_, k) => `<i class="${k < S.i ? (done[k] || '') : ''}"></i>`).join('')}</div>`;
  function credit(ok, qcEl, extra) {
    if (ok) { S.streak++; S.best = Math.max(S.best, S.streak); S.ok++; const p = 10 + 2 * S.level + Math.min(S.streak, 10); S.score += p; sfx('ok'); popScore('+' + p); } else { S.streak = 0; sfx('bad'); buzz([40, 30, 40]); }
    if (qcEl) qcEl.classList.add(ok ? 'ok' : 'bad');
  }

  /* ---- N-back runner ---- */
  function nbStart() { S.dots = []; S.nb = MM.nbackStream(S.level); S.count = S.nb.trials.length; S.i = 0; nbTrial(); }
  function nbTrial() {
    if (S.i >= S.count) return end();
    const t = S.nb.trials[S.i], warm = S.i < S.nb.n; S.nbAns = null; S.locked = false; S.inputting = false; S.cur = t;
    customHud(`${S.nb.n}-back · Trial ${S.i + 1} of ${S.count}`);
    $('#pArea').innerHTML = `<div class="card qcard" id="qc"><span class="tag">${S.nb.n}-back</span><div class="prompt" id="qp">${t.expr}</div><div class="sub">${warm ? `Remember this result. Responses start after ${S.nb.n} trial${S.nb.n > 1 ? 's' : ''}` : `Is the result the same as ${S.nb.n} trial${S.nb.n > 1 ? 's' : ''} ago?`}</div><div id="qx"></div></div>
      <div id="inp">${warm ? '' : '<div class="choices nbtn"><button data-nb="1">Match</button><button data-nb="0">No match</button></div>'}</div>${dotsHTML(S.count, S.dots)}`;
    S.qStart = performance.now(); S.inputting = !warm; sfx('flash'); barSweep(S.nb.ms);
    later(() => nbEnd(warm), S.nb.ms);
  }
  function nbEnd(warm) {
    if (S.over || S.locked) return; S.locked = true; S.inputting = false; const t = S.cur;
    $('#tfill').style.transition = 'none';
    if (!warm) {
      const said = S.nbAns === true, ok = said === t.match; S.dots[S.i] = ok ? 'ok' : 'bad'; credit(ok, $('#qc'));
      S.log.push({ p: `Trial ${S.i + 1}: ${t.expr} (= ${t.val})`, you: S.nbAns == null ? 'no answer' : said ? 'Match' : 'No match', ans: t.match ? 'Match' : 'No match', ok, t: (performance.now() - S.qStart) / 1000, lvl: S.level });
    }
    $('#qx').innerHTML = `<span class="tag">= ${t.val}</span>`;
    later(() => { S.i++; nbTrial(); }, 420);
  }
  function nbRespond(v) { if (!S || S.over || !S.inputting || S.locked || S.nbAns != null) return; S.nbAns = v; sfx('click'); $$('#inp [data-nb]').forEach(b => b.disabled = true); }

  /* ---- Focus Dojo runner (go / no-go with rule switching) ---- */
  function focusStart() { S.fs = MM.focusStream(S.level); S.count = S.fs.trials.length; S.i = 0; S.dots = []; focusTrial(); }
  function focusTrial() {
    if (S.i >= S.count) return end();
    const t = S.fs.trials[S.i], rule = S.fs.rules[t.ri]; S.locked = false; S.inputting = false; S.fgAns = null; S.cur = t;
    customHud(`Trial ${S.i + 1} of ${S.count}`);
    if ((t.sw || S.i === 0) && S.annDone !== S.i) {
      $('#pArea').innerHTML = `<div class="card qcard" id="qc"><span class="tag">${S.i === 0 ? 'Your rule' : 'Rule change!'}</span><div class="prompt long">Tap only if the number is <b>${rule.t}</b></div><div class="sub">${S.i === 0 ? 'Get ready…' : 'The old rule no longer applies'}</div></div>${dotsHTML(S.count, S.dots)}`;
      sfx(S.i === 0 ? 'flash' : 'up'); $('#tfill').style.transition = 'none'; setBar(1, false);
      later(() => { S.annDone = S.i; focusTrial(); }, 1500); return;
    }
    $('#pArea').innerHTML = `<div class="card qcard" id="qc"><span class="tag">Tap if ${rule.t}</span><div class="flashNum" id="qp">${t.n}</div><div id="qx"></div></div><div id="inp"><button class="btn big nextb" data-fg="1">TAP</button></div>${dotsHTML(S.count, S.dots)}`;
    S.qStart = performance.now(); S.inputting = true; sfx('flash'); barSweep(S.fs.ms);
    later(fgEnd, S.fs.ms);
  }
  function fgEnd() {
    if (S.over || S.locked) return; S.locked = true; S.inputting = false; const t = S.cur, tapped = S.fgAns != null, ok = tapped === t.go; S.dots[S.i] = ok ? 'ok' : 'bad';
    $('#tfill').style.transition = 'none'; credit(ok, $('#qc'));
    S.log.push({ p: `${t.n}: tap if ${S.fs.rules[t.ri].t}`, you: tapped ? 'Tapped' : 'No tap', ans: t.go ? 'Tap' : 'No tap', ok, t: tapped ? S.fgAns : S.fs.ms / 1000, lvl: S.level });
    $('#qx').innerHTML = `<span class="tag">${t.go ? 'should tap' : 'should not tap'}</span>`;
    $$('#inp button').forEach(b => b.disabled = true);
    later(() => { S.i++; focusTrial(); }, 380);
  }
  function fgTap() { if (!S || S.over || !S.inputting || S.locked || S.fgAns != null) return; S.fgAns = (performance.now() - S.qStart) / 1000; sfx('click'); $$('#inp button').forEach(b => b.classList.add('hit')); }

  /* ---- Karuta match runner ---- */
  function karutaStart() {
    S.deck = MM.karutaDeck(S.level); S.count = S.deck.pairs; S.i = 0; S.moves = 0; S.sel = []; S.matched = new Set(); S.up = new Set(S.deck.cards.map((_, i) => i));
    customHud(`Memorise the cards…`); S.inputting = false; renderKaruta(); setBar(1, false); barSweep(S.deck.preview * 1000);
    later(() => { S.up = new Set(); S.inputting = true; S.qStart = performance.now(); S.mt = performance.now(); customHud(`Pairs 0 of ${S.count} · Moves 0`); setBar(1, false); $('#tfill').style.transition = 'none'; renderKaruta(); }, S.deck.preview * 1000);
  }
  function renderKaruta() {
    const d = S.deck;
    $('#pArea').innerHTML = `<div class="card qcard kcw" id="qc"><span class="tag">${S.inputting ? 'Pair each sum with its answer' : 'Memorise the cards'}</span><div class="kgrid" style="--cols:${d.cols}">${d.cards.map((c, i) => `<button class="kc${S.up.has(i) ? ' up' : ''}${S.matched.has(i) ? ' ok' : ''}" data-kc="${i}" ${S.matched.has(i) ? 'disabled' : ''} aria-label="Card ${i + 1}"><span class="kf"><span class="kb"></span><span class="kv ${c.k}">${c.t}</span></span></button>`).join('')}</div></div>`;
  }
  function kcTap(b) {
    if (!S.inputting) return; const i = +b.dataset.kc; if (S.up.has(i) || S.matched.has(i)) return;
    S.up.add(i); S.sel.push(i); sfx('flash'); b.classList.add('up');
    if (S.sel.length < 2) return;
    S.inputting = false; S.moves++; const [a, c] = S.sel, d = S.deck.cards, ok = d[a].id === d[c].id; S.sel = [];
    const t = (performance.now() - S.mt) / 1000; S.mt = performance.now();
    S.log.push({ p: `${d[a].t}  ↔  ${d[c].t}`, you: 'Paired', ans: ok ? 'Correct pair' : 'Not a pair', ok, t, lvl: S.level });
    if (ok) { S.matched.add(a); S.matched.add(c); S.i++; credit(true, null); later(() => { $$('.kc').forEach((e, k) => e.classList.toggle('ok', S.matched.has(k))); S.inputting = true; if (S.i >= S.count) { S.score += Math.max(0, (S.count * 2 - S.moves)) * 5; later(end, 500); } }, 350); }
    else { credit(false, null); later(() => { S.up.delete(a); S.up.delete(c); $$('.kc').forEach((e, k) => e.classList.toggle('up', S.up.has(k))); S.inputting = true; }, 900); }
    customHud(`Pairs ${S.i} of ${S.count} · Moves ${S.moves}`);
  }

  /* ======================== Katana: bamboo cutting (takegiri) ======================== */
  function ptSeg(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1; let t = ((px - ax) * vx + (py - ay) * vy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (ax + t * vx), py - (ay + t * vy)); }
  function segsCross(ax, ay, bx, by, cx, cy, dx, dy) { const o = (px, py, qx, qy, rx, ry) => (qy - py) * (rx - qx) - (qx - px) * (ry - qy); const d1 = o(ax, ay, bx, by, cx, cy), d2 = o(ax, ay, bx, by, dx, dy), d3 = o(cx, cy, dx, dy, ax, ay), d4 = o(cx, cy, dx, dy, bx, by); return d1 * d2 < 0 && d3 * d4 < 0; }
  const segDist = (ax, ay, bx, by, cx, cy, dx, dy) => segsCross(ax, ay, bx, by, cx, cy, dx, dy) ? 0 : Math.min(ptSeg(ax, ay, cx, cy, dx, dy), ptSeg(bx, by, cx, cy, dx, dy), ptSeg(cx, cy, ax, ay, bx, by), ptSeg(dx, dy, ax, ay, bx, by));
  function ktBanner(text, ms) { const b = $('#ktBanner'); if (!b || !text) return; b.innerHTML = '<span>' + text + '</span>'; setTimeout(() => { if (b.firstChild && b.textContent === text) b.innerHTML = ''; }, ms); }
  function ktHud() { const k = S.kt; customHud(`Cut ${k.hit} · missed ${k.miss}`); $('#pLives').textContent = '●'.repeat(Math.max(0, k.lives)); }
  function katanaStart() {
    const st = MM.katanaStream(S.level), k = S.kt = { st, items: [], debris: [], lives: Math.max(1, D.settings.lives || 3), hit: 0, miss: 0, wrong: 0, el: 0, next: 0, seg: -1, scale: 1, slowUntil: 0, last: 0, pts: [], down: false, raf: 0, done: false };
    S.count = st.items.length; S.i = 0;
    $('#pArea').innerHTML = `<div class="kt-field" id="ktField">${Art.ktScene()}<div class="kt-scroll" id="ktScroll"><i></i><div><small>Cut every stalk that equals</small><b id="ktT">?</b></div><i></i></div><div class="kt-items" id="ktItems"></div><canvas id="ktTrail"></canvas><div class="kt-banner" id="ktBanner"></div><div class="kt-sword">${Art.katana(230)}</div></div>`;
    const f = $('#ktField'), cv = $('#ktTrail'); k.W = f.clientWidth; k.H = f.clientHeight; cv.width = k.W; cv.height = k.H; k.cx = cv.getContext('2d');
    const pos = e => { const r = f.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    f.addEventListener('pointerdown', e => { if (!S || S.over || S.kt !== k) return; k.down = true; try { f.setPointerCapture(e.pointerId); } catch (x) { } const p = pos(e); k.pts = [{ x: p[0], y: p[1], t: performance.now() }]; e.preventDefault(); });
    f.addEventListener('pointermove', e => { if (!k.down) return; const p = pos(e), l = k.pts[k.pts.length - 1] || { x: p[0], y: p[1] }; k.pts.push({ x: p[0], y: p[1], t: performance.now() }); if (k.pts.length > 40) k.pts.shift(); ktSlash(l.x, l.y, p[0], p[1]); });
    const up = () => { k.down = false; }; f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
    ktHud(); ktBanner('Draw your blade!', 1100); sfx('taiko');
    later(() => { k.last = performance.now(); k.raf = requestAnimationFrame(ktLoop); }, 1200);
  }
  function ktPlace(o) { o.el.style.transform = `translate(${(o.x - 32).toFixed(1)}px,${(o.y - 75).toFixed(1)}px) rotate(${o.r.toFixed(1)}deg)`; }
  function ktSpawn(it) {
    const k = S.kt;
    if (it.seg !== k.seg) { k.items.slice().forEach(x => { x.el.remove(); if (x.match && !x.cut) ktMiss(x); }); k.items = []; k.seg = it.seg; $('#ktT').textContent = it.target; const sc = $('#ktScroll'); sc.classList.remove('roll'); void sc.offsetWidth; sc.classList.add('roll'); sfx('flash'); if (it.seg) ktBanner('New target!', 900); }
    const H = k.H, W = k.W, h = H * (.5 + Math.random() * .26), air = it.air, g = 8 * h / (air * air);
    const el = document.createElement('div'); el.className = 'kt-item'; el.innerHTML = Art.bamboo() + `<div class="kt-tag"><i></i><b>${it.expr}</b></div>`; $('#ktItems').appendChild(el);
    const o = { el, it, x: W * it.x, y: H + 70, vx: ((Math.random() - .5) * .32 * W) / air, vy: -(g * air / 2), g, r: (Math.random() - .5) * 24, vr: (Math.random() - .5) * .03, match: it.match, cut: false };
    k.items.push(o); ktPlace(o);
  }
  function ktLoop(ts) {
    const k = S && S.kt; if (!k || S.over || k.done) return; k.raf = requestAnimationFrame(ktLoop);
    const raw = Math.min(40, ts - k.last); k.last = ts; k.scale = performance.now() < k.slowUntil ? .5 : 1; const dt = raw * k.scale; k.el += dt;
    while (k.next < k.st.items.length && k.st.items[k.next].at <= k.el) { ktSpawn(k.st.items[k.next]); k.next++; }
    for (let i = k.items.length - 1; i >= 0; i--) { const o = k.items[i]; o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt * 60; ktPlace(o); if (o.vy > 0 && o.y > k.H + 90) { o.el.remove(); k.items.splice(i, 1); if (o.match && !o.cut) ktMiss(o); } }
    for (let i = k.debris.length - 1; i >= 0; i--) { const d = k.debris[i]; d.vy += d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; d.life -= raw; d.el.style.transform = `translate(${(d.x - 32).toFixed(1)}px,${(d.y - 75).toFixed(1)}px) rotate(${d.r.toFixed(1)}deg)`; d.el.style.opacity = Math.max(0, Math.min(1, d.life / 350)); if (d.life <= 0) { d.el.remove(); k.debris.splice(i, 1); } }
    const c = k.cx, now = performance.now(); c.clearRect(0, 0, k.W, k.H); k.pts = k.pts.filter(p => now - p.t < 260);
    for (let i = 1; i < k.pts.length; i++) { const a = k.pts[i - 1], b = k.pts[i], life = 1 - (now - b.t) / 260; c.strokeStyle = `rgba(215,238,255,${life.toFixed(2)})`; c.lineWidth = 2 + 9 * life * (i / k.pts.length); c.lineCap = 'round'; c.shadowColor = '#7fc8ff'; c.shadowBlur = 14; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } c.shadowBlur = 0;
    if (k.next >= k.st.items.length && !k.items.length && !k.debris.length && !k.done) { k.done = true; later(() => end(), 700); }
  }
  function ktSlash(ax, ay, bx, by) {
    const k = S && S.kt; if (!k || k.done || !k.last || Math.hypot(bx - ax, by - ay) < 3) return;
    for (const o of k.items.slice()) { if (o.cut) continue; const a = o.r * Math.PI / 180, hx = Math.sin(a) * 68, hy = -Math.cos(a) * 68; if (segDist(ax, ay, bx, by, o.x - hx, o.y - hy, o.x + hx, o.y + hy) < 22) ktCut(o, Math.atan2(by - ay, bx - ax)); }
  }
  function ktFx(x, y, ang, good) {
    const f = $('#ktField'); if (!f) return; const fl = document.createElement('i'); fl.className = 'kt-flash'; fl.style.left = x + 'px'; fl.style.top = y + 'px'; fl.style.rotate = ang + 'rad'; if (!good) fl.style.filter = 'hue-rotate(150deg) saturate(3)'; f.appendChild(fl); setTimeout(() => fl.remove(), 380);
    for (let i = 0; i < 9; i++) { const s = document.createElement('i'); s.className = 'kt-spark'; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', (Math.cos(ang + (Math.random() - .5) * 1.8) * (30 + Math.random() * 70)) + 'px'); s.style.setProperty('--dy', (Math.sin(ang + (Math.random() - .5) * 1.8) * (30 + Math.random() * 70) - 10) + 'px'); if (!good) s.style.background = '#ff6a5a'; f.appendChild(s); setTimeout(() => s.remove(), 650); }
    if (good) { const r = f.getBoundingClientRect(); BG.burstAt(r.left + x, r.top + y, 3); }
  }
  function ktCut(o, ang) {
    const k = S.kt; o.cut = true; const i = k.items.indexOf(o); if (i >= 0) k.items.splice(i, 1);
    [0, 1].forEach(side => { const h = o.el.cloneNode(true); h.classList.add('kt-half'); h.style.clipPath = side ? 'inset(50% 0 0 0)' : 'inset(0 0 50% 0)'; $('#ktItems').appendChild(h); k.debris.push({ el: h, x: o.x, y: o.y, vx: o.vx + (side ? -.06 : .06), vy: o.vy + (side ? .06 : -.12), g: .0016, r: o.r, vr: side ? -.18 : .22, life: 950 }); });
    o.el.remove(); ktFx(o.x, o.y, ang, o.match); sfx('slash');
    if (o.match) {
      credit(true, null); k.hit++; S.log.push({ p: `Cut ${o.it.expr} = ${o.it.val}`, you: 'cut', ans: 'cut it', ok: true, t: 0, lvl: S.level });
      if (S.streak && S.streak % 5 === 0) { k.slowUntil = performance.now() + 3200; ktBanner('Kiai! Slow-motion focus', 1300); }
    } else {
      credit(false, null); k.wrong++; k.lives--; S.log.push({ p: `Cut ${o.it.expr} = ${o.it.val} (target ${o.it.target})`, you: 'cut', ans: 'spare it', ok: false, t: 0, lvl: S.level }); ktBanner('Wrong stalk!', 800);
      const f = $('#ktField'); f.classList.remove('hurt'); void f.offsetWidth; f.classList.add('hurt');
      if (k.lives <= 0) { k.done = true; ktBanner('Blade chipped. Round over', 1300); later(() => end(), 1200); }
    }
    ktHud();
  }
  function ktMiss(o) { const k = S.kt; if (!k) return; k.miss++; S.streak = 0; S.log.push({ p: `Missed ${o.it.expr} = ${o.it.val}`, you: 'not cut', ans: 'cut it', ok: false, t: 0, lvl: S.level }); ktBanner('Missed one', 600); ktHud(); }

  /* ======================== Sumo: dohyō duel ======================== */
  const SUMO_RANKS = ['Jonokuchi', 'Jonidan', 'Sandanme', 'Makushita', 'Juryo', 'Maegashira', 'Komusubi', 'Sekiwake', 'Ozeki', 'Yokozuna'];
  const KIMARITE = [['Oshidashi', 'frontal push-out'], ['Yorikiri', 'frontal force-out'], ['Tsukidashi', 'thrust-out'], ['Hatakikomi', 'slap-down'], ['Uwatenage', 'overarm throw'], ['Tsuridashi', 'lift-out'], ['Yoritaoshi', 'frontal crush-down']];
  const SUMO_INT = [null, 10, 9, 8, 7, 6.2, 5.5, 4.8, 4.2, 3.6, 3.0];
  function sumoPick() { const L = S.level, pool = ['add', 'mul', 'div']; if (L >= 3) pool.push('mix', 'sq'); if (L >= 5) pool.push('frac', 'alg'); if (L >= 7) pool.push('trick', 'seq'); return pickOne(pool); }
  function sumoBan(html) { const b = $('#sumoBanner'); if (b) b.innerHTML = html ? `<div>${html}</div>` : ''; }
  function sumoStart() {
    S.sumo = { pos: 0, wins: 0, losses: 0, bout: 1, decided: false, intro: true, last: performance.now(), interval: SUMO_INT[S.level] * 1000 * (S.pace || 1) };
    $('#pArea').innerHTML = ''; hud();
    const w = $('#sumoWrap'); w.hidden = false;
    w.innerHTML = `${Art.sumoScene()}<div class="sumo-name l">You</div><div class="sumo-name r">${SUMO_RANKS[S.level - 1]}</div><div class="sumo-score" id="sumoScore"></div><div class="sumo-banner" id="sumoBanner"></div>`;
    sumoBoutIntro();
  }
  function sumoRender() {
    const s = S.sumo, c = 300 + s.pos * 36; $('#rkL').style.transform = `translate(${c - 42}px,236px)`; $('#rkR').style.transform = `translate(${c + 42}px,236px)`;
    $('#sumoScore').innerHTML = `<b>You</b> <span class="pips">${'<i class="w"></i>'.repeat(s.wins)}${'<i></i>'.repeat(Math.max(0, 2 - s.wins))}</span><em>first to 2</em><span class="pips">${'<i class="w"></i>'.repeat(s.losses)}${'<i></i>'.repeat(Math.max(0, 2 - s.losses))}</span><b>Rival</b>`;
  }
  function sumoHud() { const s = S.sumo; $('#pProg').textContent = `Bout ${s.bout} · vs ${SUMO_RANKS[S.level - 1]} (Lv ${S.level})`; $('#pLives').textContent = ''; }
  function sumoBoutIntro() {
    const s = S.sumo; s.decided = false; s.intro = true; s.pos = 0; S.locked = true; S.inputting = false; ['#rkL', '#rkR'].forEach(x => $(x).classList.remove('out', 'push')); sumoRender(); setBar(1, false);
    sumoBan(`<small>Bout ${s.bout}</small>Hakkeyoi!`); sfx('taiko');
    const w = $('#sumoWrap'); for (let i = 0; i < 14; i++) { const e = document.createElement('i'); e.className = 'salt'; e.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); e.style.setProperty('--dy', (Math.random() * -50 - 10) + 'px'); e.style.left = (46 + Math.random() * 8) + '%'; w.appendChild(e); setTimeout(() => e.remove(), 1100); }
    later(() => { sumoBan(''); s.intro = false; s.last = performance.now(); nextQ(); }, 1500);
  }
  function sumoAnim(side, power) {
    const el = $(side === 'L' ? '#rkL' : '#rkR'); if (!el) return; el.classList.add('push'); setTimeout(() => el.classList.remove('push'), 380);
    const fx = $('#sumoFx'), c = 300 + S.sumo.pos * 36; if (fx) { fx.insertAdjacentHTML('beforeend', `<circle class="puff" cx="${c}" cy="234" r="7"/><circle class="puff" cx="${c - 18}" cy="236" r="5"/><circle class="puff" cx="${c + 18}" cy="236" r="5"/>`); setTimeout(() => { while (fx.firstChild && fx.children.length > 9) fx.removeChild(fx.firstChild); }, 800); }
    if (power >= 2) { const w = $('#sumoWrap'); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
  }
  function sumoCheck() { const s = S.sumo; if (s.pos >= 5) sumoBout(true); else if (s.pos <= -5) sumoBout(false); }
  function sumoApply(ok, t, q) {
    const s = S.sumo; if (s.decided) return;
    if (ok) { const d = 1 + (t < q.par * .6 ? 1 : 0) + (S.streak >= 3 ? 1 : 0); s.pos += d; sumoAnim('L', d); sfx('thud'); }
    else { s.pos -= 1; sumoAnim('R', 1); }
    s.last = performance.now(); sumoRender(); sumoCheck();
  }
  function sumoTick(now) {
    const s = S.sumo; if (s.decided || s.intro) return; const frac = (now - s.last) / s.interval; setBar(1 - frac, frac > .7); clk((1 - frac) * s.interval / 1000, 'down', frac > .7); clkQ('');
    if (frac >= 1) { s.last = now; S.streak = 0; s.pos -= 1; sumoAnim('R', 1); sfx('thud'); sumoRender(); hud(); sumoCheck(); }
  }
  function sumoBout(win) {
    const s = S.sumo; s.decided = true; S.locked = true; S.inputting = false; if (win) s.wins++; else s.losses++;
    const k = pickOne(KIMARITE); (win ? $('#rkR') : $('#rkL')).classList.add('out'); sumoRender();
    sumoBan(`<small>${win ? 'You win the bout' : 'You lose the bout'}</small>${k[0]}!<em>${k[1]}</em>`); sfx(win ? 'win' : 'down');
    if (win) { S.score += 40 + S.level * 4; BG.confetti(40); } hud();
    later(() => { if (s.wins >= 2 || s.losses >= 2) return end(); s.bout++; sumoBoutIntro(); }, 2700);
  }

  /* ---- Exam Arena: Gate Dash (lanes), Daruma Tower (stack), Tenbin Scale (balance) ---- */
  const arShuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  function arQ(L, pool) {
    pool = pool || ['add', 'mul', 'sq', 'div', 'frac', 'mix'];
    for (let k = 0; k < 80; k++) {
      const q = MM.gen(pool[Math.floor(Math.random() * pool.length)], Math.min(10, L + (Math.random() < .3 ? 1 : 0))), a = Number(q.answer);
      if (q.kind === 'num' && Number.isInteger(a) && String(q.prompt).length <= 24 && !/[<>=?]/.test(q.prompt)) return { p: String(q.prompt), a };
    }
    return { p: '12 × 12', a: 144 };
  }
  function arDecoys(a, n) {
    const r = Math.max(1, Math.round(Math.abs(a) * .1)), t = String(Math.abs(a)), c = [1, -1, 2, -2, 10, -10, r, -r, 100, -100, 5, -5];
    if (t.length > 1) { const sw = +(t.slice(0, -2) + t[t.length - 1] + t[t.length - 2]); c.push((a < 0 ? -sw : sw) - a); }
    const s = new Set(); arShuf(c).forEach(d => { const v = a + d; if (d && v !== a && s.size < n && !(a >= 0 && v < 0)) s.add(v); });
    for (let k = 3; s.size < n; k++) if (a + k !== a) s.add(a + k); return [...s];
  }
  const AR_MS = { dash: [7500, 550], tower: [10000, 750], tenbin: [7000, 500], kaiju: [8500, 620] }, AR_N = { dash: 12, tower: 16, tenbin: 14, kaiju: 16 };
  const GATE = n => `<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M2 10q38 8 76 0v7q-38 8-76 0z" fill="#b5412d" stroke="#6e2418" stroke-width="2"/><path d="M12 24h56" stroke="#2d2118" stroke-width="5"/><rect x="14" y="24" width="8" height="40" fill="#c9402c"/><rect x="58" y="24" width="8" height="40" fill="#c9402c"/><text x="40" y="45" text-anchor="middle" font-size="17" font-weight="800" font-family="serif" fill="#2d2118">${n}</text></svg>`;
  function arStart() {
    S.dots = []; S.i = 0; S.count = AR_N[S.mode]; const m = AR_MS[S.mode]; S.ms = Math.round(m[0] - m[1] * (S.level - 1)) * (S.pace || 1);
    if (S.mode === 'tower') S.tw = Array.from({ length: 4 }, () => arQ(S.level));
    if (S.mode === 'kaiju') S.kj = { max: 3 + Math.floor(S.level / 3), hp: 3 + Math.floor(S.level / 3), city: [true, true, true, true, true, true, true], kills: 0 };
    arTrial();
  }
  function arTrial() {
    if (S.i >= S.count) return end();
    S.locked = false; S.inputting = true; if (S.mode === 'kaiju') return kjTrial(); let c, body;
    if (S.mode === 'dash') {
      const q = arQ(S.level), opts = arShuf([q.a, ...arDecoys(q.a, 2)]); c = { opts, show: opts.map(String), ans: opts.indexOf(q.a), log: q.p };
      customHud(`Gate ${S.i + 1} of ${S.count}`);
      body = `<div class="ar-field ar-dash" id="qc"><div class="ar-q">${q.p}</div><div class="ar-road" style="--ms:${S.ms}ms"><i class="ar-fuji"></i>${opts.map((o, i) => `<div class="ar-gate" style="--d:${i - 1}">${GATE(o)}</div>`).join('')}<i class="ar-lane l0"></i><i class="ar-lane l2"></i></div></div>`;
    } else if (S.mode === 'tower') {
      const b = S.tw[0], opts = arShuf([b.a, ...arDecoys(b.a, 3)]); c = { opts, show: opts.map(String), ans: opts.indexOf(b.a), log: b.p };
      customHud(`Block ${S.i + 1} of ${S.count} · tower ${S.tw.length}/8`);
      body = `<div class="ar-field ar-tower ${S.tw.length >= 7 ? 'danger' : ''}" id="qc"><div class="ar-dead"></div><div class="ar-stack">${S.tw.map((x, i) => `<div class="ar-blk${i === 0 ? ' base' : ''}" style="--h:${(i * 47 + 8) % 360}"><b>${x.p}</b></div>`).join('')}</div><div class="ar-ground"></div></div>`;
    } else {
      const q1 = arQ(S.level), want = Math.random(), tol = Math.max(.04, .32 - .028 * S.level); let q2 = null, lit = false;
      for (let k = 0; k < 70 && !q2; k++) { const t = arQ(S.level); if (want < .2 ? (t.a === q1.a && t.p !== q1.p) : (t.a !== q1.a && Math.abs(t.a - q1.a) <= Math.max(2, Math.abs(q1.a) * tol))) q2 = t; }
      if (!q2) { q2 = want < .2 ? { p: String(q1.a), a: q1.a } : arQ(S.level); }
      const d = q1.a === q2.a ? 1 : q1.a > q2.a ? 0 : 2; c = { opts: [0, 1, 2], show: ['Left is bigger', 'They are equal', 'Right is bigger'], ans: d, log: `${q1.p}  vs  ${q2.p}`, tilt: [-11, 0, 11][d] };
      customHud(`Weigh ${S.i + 1} of ${S.count}`);
      body = `<div class="ar-field ar-tenbin" id="qc"><svg viewBox="0 0 300 190" aria-hidden="true"><path d="M150 36v132M110 170h80" stroke="#4a3220" stroke-width="7" stroke-linecap="round"/><g class="ar-beam" id="tnBeam"><rect x="22" y="30" width="256" height="8" rx="4" fill="#8b6a45" stroke="#4a3220" stroke-width="2"/><g class="ar-pan"><path d="M40 38l-24 62h48z" fill="none" stroke="#6b5a45"/><rect x="2" y="98" width="76" height="12" rx="6" fill="#c99d63" stroke="#4a3220" stroke-width="2"/></g><g class="ar-pan"><path d="M260 38l-24 62h48z" fill="none" stroke="#6b5a45"/><rect x="222" y="98" width="76" height="12" rx="6" fill="#c99d63" stroke="#4a3220" stroke-width="2"/></g></g><circle cx="150" cy="34" r="8" fill="#b5412d" stroke="#6e2418" stroke-width="2"/></svg><div class="ar-side l"><b>${q1.p}</b></div><div class="ar-side r"><b>${q2.p}</b></div></div>`;
    }
    S.cur = c; const tok = S.qid = (S.qid || 0) + 1;
    const lab = S.mode === 'tenbin' ? ['◀ Left', '＝ Equal', 'Right ▶'] : null;
    $('#pArea').innerHTML = `${body}<div class="choices ar-opts n${c.opts.length}">${c.opts.map((o, i) => `<button data-ar="${i}"><small>${i + 1}</small>${lab ? lab[i] : o}</button>`).join('')}</div>${dotsHTML(S.count, S.dots)}`;
    S.qStart = performance.now(); sfx('flash'); barSweep(S.ms); later(() => { if (S.qid === tok) arPick(-1); }, S.ms);
  }
  function arPick(i) {
    if (!S || S.over || !S.inputting || S.locked) return; const c = S.cur; S.locked = true; S.inputting = false;
    const ok = i === c.ans, t = (performance.now() - S.qStart) / 1000; S.dots[S.i] = ok ? 'ok' : 'bad';
    $('#tfill').style.transition = 'none'; credit(ok, $('#qc'));
    S.log.push({ p: c.log, you: i < 0 ? '(time up)' : c.show[i], ans: c.show[c.ans], ok, t, lvl: S.level });
    $$('#pArea [data-ar]').forEach(b => { b.disabled = true; if (+b.dataset.ar === c.ans) b.classList.add('right'); else if (+b.dataset.ar === i) b.classList.add('wrong'); });
    if (S.mode === 'kaiju') return kjResolve(ok);
    const f = $('#qc'); if (S.mode === 'tenbin') { const bm = $('#tnBeam'); if (bm) bm.style.transform = `rotate(${c.tilt}deg)`; }
    if (S.mode === 'dash' && f) f.classList.add('stop');
    if (S.mode === 'tower') { if (ok) { const bs = $('.ar-blk.base'); if (bs) bs.classList.add('brk'); S.tw.shift(); } S.tw.push(arQ(S.level)); if (S.tw.length > 8) { if (f) f.classList.add('fall'); toast('The tower collapsed!'); later(() => end(), 900); return; } }
    later(() => { S.i++; arTrial(); }, ok ? 560 : 950);
  }

  /* ---- Kaiju Siege: shoot down a giant monster before it levels the city ---- */
  const KJ_H = [.46, .62, .8, .52, .68, .9, .56];
  const KAIJU = `<svg viewBox="0 0 230 262" aria-hidden="true"><defs>
    <radialGradient id="kjb" cx=".28" cy=".2" r="1.05"><stop offset="0" stop-color="#93b39c"/><stop offset=".4" stop-color="#4c6755"/><stop offset="1" stop-color="#101913"/></radialGradient>
    <linearGradient id="kjl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#628170"/><stop offset=".55" stop-color="#2f4639"/><stop offset="1" stop-color="#121c17"/></linearGradient>
    <linearGradient id="kjf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3beb6"/><stop offset=".45" stop-color="#55635b"/><stop offset="1" stop-color="#151d19"/></linearGradient>
    <linearGradient id="kjbel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd5b9"/><stop offset=".6" stop-color="#8da187"/><stop offset="1" stop-color="#4f6650"/></linearGradient>
    <pattern id="kjs" width="12" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(10)"><path d="M0 5Q3 0 6 5T12 5" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1.3"/><path d="M-6 10Q-3 5 0 10T6 10" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.2"/><circle cx="3" cy="3" r="1.1" fill="rgba(255,255,255,.12)"/></pattern>
    <pattern id="kjr" width="10" height="7" patternUnits="userSpaceOnUse"><path d="M0 6.4H10" stroke="rgba(0,0,0,.34)" stroke-width="1.5"/><path d="M0 5.2H10" stroke="rgba(255,255,255,.1)" stroke-width="1"/></pattern>
    <filter id="kjsk" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="7" result="n"/><feDiffuseLighting in="n" lighting-color="#e6f2e8" surfaceScale="3.2" result="l"><feDistantLight azimuth="232" elevation="48"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="lit"/><feBlend in="SourceGraphic" in2="lit" mode="multiply"/></filter>
    <filter id="kjbl"><feGaussianBlur stdDeviation="5"/></filter></defs>
    <ellipse cx="128" cy="254" rx="96" ry="9" fill="rgba(0,0,0,.55)" filter="url(#kjbl)"/>
    <g filter="url(#kjsk)" stroke="#0b120e" stroke-width="1.8" stroke-linejoin="round">
      <path class="kj-tail" d="M138 158C182 166 208 200 226 250C196 228 168 216 128 208Z" fill="url(#kjl)"/>
      <path d="M96 188L84 252L124 252L128 214Z" fill="url(#kjl)"/><path d="M78 252l4-9 6 6 6-6 6 9z M104 252l4-9 6 6 6-6 6 9z" fill="#d8d0b4" stroke-width="1.2"/>
      <path d="M70 80C58 122 68 172 100 202L162 196C178 160 172 112 142 80C120 58 86 60 70 80Z" fill="url(#kjb)"/>
      <path d="M70 80C58 122 68 172 100 202L162 196C178 160 172 112 142 80C120 58 86 60 70 80Z" fill="url(#kjs)" stroke="none"/>
      <path d="M82 94C75 130 84 170 108 188L132 186C126 152 124 120 112 96Z" fill="url(#kjbel)" stroke-width="1"/><path d="M82 94C75 130 84 170 108 188L132 186C126 152 124 120 112 96Z" fill="url(#kjr)" stroke="none"/>
      <path d="M132 192L132 252L174 252L166 208Z" fill="url(#kjl)"/><path d="M128 252l4-9 6 6 6-6 6 9z M154 252l4-9 6 6 6-6 6 9z" fill="#d8d0b4" stroke-width="1.2"/>
      <g class="kj-arm"><path d="M82 118Q50 120 44 146Q60 142 82 140Z" fill="url(#kjl)"/><path d="M44 146l-7 7 M49 144l-5 9 M55 142l-2 10" stroke="#e0d8bc" stroke-width="2.6" stroke-linecap="round"/></g>
      <path d="M13 76L68 88L66 97L30 93Z" fill="#2a0e0c" stroke="none"/>
      <path d="M58 38C36 38 14 54 10 72L40 77L38 88L72 84C88 70 82 42 58 38Z" fill="url(#kjb)"/><path d="M58 38C36 38 14 54 10 72L40 77L38 88L72 84C88 70 82 42 58 38Z" fill="url(#kjs)" stroke="none"/>
      <path d="M14 71l3 8 4-7 4 8 4-7 4 7 4-6 4 6" fill="#f0ead2" stroke-width=".8"/>
      <g class="kj-jaw" style="transform-origin:68px 84px"><path d="M12 79L42 84L72 90L64 102L28 98Z" fill="url(#kjl)"/><path d="M16 79l3-8 4 8 4-8 4 8 4-7 4 7" fill="#f0ead2" stroke-width=".8"/><path d="M28 93Q44 98 62 95" stroke="#8c2a1e" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>
    </g>
    <path d="M10 72C14 54 36 38 58 38C70 38 80 46 82 58 M74 82C68 120 60 150 76 190" fill="none" stroke="#a6d4ff" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
    <g class="kj-fins" stroke="#0b120e" stroke-width="1.6" stroke-linejoin="round"><path class="kj-fin" d="M88 52L95 26L108 58Z"/><path class="kj-fin" d="M104 64L115 36L124 74Z"/><path class="kj-fin" d="M118 86L134 58L139 98Z"/><path class="kj-fin" d="M128 112L146 86L151 126Z"/><path class="kj-fin" d="M135 138L156 114L159 154Z"/><path class="kj-fin" d="M142 162L164 140L164 180Z"/></g>
    <path d="M96 30L101 56M115 40L119 70M134 62L136 94M146 90L148 122M156 118L157 150M164 144L164 176" stroke="rgba(255,255,255,.28)" stroke-width="1.2" fill="none"/>
    <path d="M44 62Q52 48 62 52" fill="none" stroke="#0b120e" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse class="kj-eye" cx="51" cy="57" rx="6.2" ry="4.4" fill="#ffd54a" stroke="#4a1208" stroke-width="1.6"/><ellipse cx="51.6" cy="57" rx="1.5" ry="3.8" fill="#2a0904"/><circle cx="48.6" cy="55.2" r="1.1" fill="#fff"/></svg>`;
  function kjScene() {
    const b = KJ_H.map((h, i) => `<i class="kj-b b${i % 4}" style="--h:${Math.round(h * 100)}%;left:${2 + i * 9}%"></i>`).join('');
    return `<div class="kj-field" id="qc"><div class="kj-sky"></div><i class="kj-moon"></i><div class="kj-mount"></div><div class="kj-far"></div><i class="kj-sl a"></i><i class="kj-sl b"></i><div class="kj-hud"><span>KAIJU</span><b class="kj-bar"><i id="kjHp"></i></b><span>CITY</span><b class="kj-bar city"><i id="kjCity"></i></b></div><div class="kj-q" id="kjQ"></div><div class="kj-city">${b}</div><div class="kj-fog"></div><div class="kj-kaiju" id="kjKaiju">${KAIJU}<i class="kj-beam"></i></div><div class="kj-ground"></div><svg class="kj-fore" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M3 60V6M0 14H9M0 22H9" stroke="#07060c" stroke-width="1.4"/><path d="M3 8Q30 22 55 10T100 18" fill="none" stroke="#07060c" stroke-width=".5"/><path d="M96 60V20M92 28H100" stroke="#07060c" stroke-width="1.2"/></svg><i class="kj-vig"></i><i class="kj-grain"></i><i class="kj-flash"></i><div class="kj-banner" id="kjBanner"></div></div>`;
  }
  function kjHud() {
    const kj = S.kj, alive = kj.city.filter(Boolean).length, last = kj.city.lastIndexOf(true);
    $('#kjHp').style.width = (kj.hp / kj.max * 100) + '%'; $('#kjCity').style.width = (alive / 7 * 100) + '%';
    $$('.kj-b').forEach((b, i) => b.classList.toggle('dead', !kj.city[i]));
    const k = $('#kjKaiju'); if (k) k.style.setProperty('--kx', Math.min(66, (last + 1) * 9 + 5) + '%');
    customHud(`Kaiju ${kj.hp}/${kj.max} · City ${alive}/7 · Slain ${kj.kills}`);
  }
  function kjTrial() {
    const q = arQ(S.level), opts = arShuf([q.a, ...arDecoys(q.a, 3)]), c = { opts, show: opts.map(String), ans: opts.indexOf(q.a), log: q.p };
    S.cur = c; S.locked = false; S.inputting = true;
    if (!$('#kjQ')) $('#pArea').innerHTML = `${kjScene()}<div class="choices ar-opts n4" id="kjOpts"></div><div id="kjDots"></div>`;
    const f = $('#qc'); f.classList.remove('ok', 'bad');
    $('#kjQ').textContent = q.p; $('#kjOpts').innerHTML = opts.map((o, i) => `<button data-ar="${i}"><small>${i + 1}</small>${o}</button>`).join(''); $('#kjDots').innerHTML = dotsHTML(S.count, S.dots);
    kjHud(); const tok = S.qid = (S.qid || 0) + 1; S.qStart = performance.now(); sfx('flash'); barSweep(S.ms); later(() => { if (S.qid === tok) arPick(-1); }, S.ms);
  }
  function kjMissile(cb) {
    const f = $('#qc'), k = $('#kjKaiju').getBoundingClientRect(), fr = f.getBoundingClientRect(), m = document.createElement('i'); m.className = 'kj-missile'; f.appendChild(m);
    const sx = fr.width * .12, sy = fr.height - 24, tx = k.left - fr.left + k.width * .38, ty = k.top - fr.top + k.height * .42; m.style.left = sx + 'px'; m.style.top = sy + 'px'; sfx('slash');
    const a = m.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${(tx - sx) * .5}px,${(ty - sy) * .5 - fr.height * .25}px)`, offset: .5 }, { transform: `translate(${tx - sx}px,${ty - sy}px)` }], { duration: 430, easing: 'ease-in' });
    a.onfinish = () => { m.remove(); cb(); };
  }
  function kjBoom(x, y, cls) { const f = $('#qc'), e = document.createElement('i'); e.className = 'kj-boom ' + (cls || ''); e.style.left = x + 'px'; e.style.top = y + 'px'; f.appendChild(e); setTimeout(() => e.remove(), 700); }
  function kjBanner(t) { const b = $('#kjBanner'); if (!b) return; b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  function kjResolve(ok) {
    const kj = S.kj, k = $('#kjKaiju'), f = $('#qc'), go = () => { if (S.over) return; S.i++; arTrial(); };
    if (ok) {
      const dmg = S.streak >= 4 ? 2 : 1;
      kjMissile(() => {
        const kr = k.getBoundingClientRect(), fr = f.getBoundingClientRect(); kjBoom(kr.left - fr.left + kr.width * .4, kr.top - fr.top + kr.height * .42);
        kj.hp = Math.max(0, kj.hp - dmg); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 380); f.classList.add('shake'); setTimeout(() => f.classList.remove('shake'), 300); kjHud();
        if (dmg > 1) kjBanner('DOUBLE HIT!');
        if (kj.hp <= 0) {
          kj.kills++; S.score += 40 + 5 * S.level; kjBanner('KAIJU DOWN!'); k.classList.add('down'); sfx('win'); document.dispatchEvent(new Event('mm:win')); hud();
          later(() => { kj.max = Math.min(9, kj.max + 1); kj.hp = kj.max; k.classList.remove('down'); k.classList.add('enter'); setTimeout(() => k.classList.remove('enter'), 1300); kjHud(); }, 1500);
        }
      });
      later(() => { if (kj.hp <= 0) later(go, 1700); else go(); }, 880);
    } else {
      const idx = kj.city.lastIndexOf(true);
      if (idx >= 0) {
        const bs = $$('.kj-b')[idx].getBoundingClientRect(), kr = k.getBoundingClientRect(), fr = f.getBoundingClientRect(), beam = k.querySelector('.kj-beam');
        beam.style.setProperty('--bw', Math.max(60, (kr.left + kr.width * .1) - (bs.left + bs.width / 2)) + 'px');
        k.classList.add('kj-roar'); sfx('thud'); kjBanner('ATOMIC BREATH!');
        later(() => { k.classList.add('kj-breath'); sfx('taiko'); }, 380);
        later(() => { kj.city[idx] = false; kjBoom(bs.left - fr.left + bs.width / 2, bs.top - fr.top + bs.height * .5, 'big'); f.classList.add('shake', 'lit'); setTimeout(() => f.classList.remove('lit'), 600); sfx('thud'); kjHud(); }, 780);
        later(() => { k.classList.remove('kj-roar', 'kj-breath'); f.classList.remove('shake'); }, 1450);
      }
      later(() => { if (!kj.city.some(Boolean)) { toast('The city has fallen!'); return end(); } go(); }, 1850);
    }
  }

  /* ---- input wiring ---- */
  $('#pArea').addEventListener('click', e => {
    if (!S) return; const b = e.target.closest('button,.bd'); if (!b) return;
    if (b.dataset.b) return sorClick(b);
    if (b.dataset.nb != null) return nbRespond(b.dataset.nb === '1');
    if (b.dataset.fg) return fgTap();
    if (b.dataset.ar != null) return arPick(+b.dataset.ar);
    if (b.dataset.kc != null) return kcTap(b);
    if (b.dataset.k) return press(b.dataset.k);
    if (b.dataset.c != null && S.inputting) { const q = S.q; resolve(b.dataset.c === q.answer, b.dataset.c); return; }
    if (b.dataset.n != null && S.inputting) { if (S.tok.length && S.tok[S.tok.length - 1].i != null) return; S.tok.push({ v: S.q.nums[+b.dataset.n], i: +b.dataset.n }); setDisp(); sfx('key'); return; }
    if (b.dataset.o && S.inputting) { S.tok.push({ v: b.dataset.o }); setDisp(); sfx('key'); }
  });
  document.addEventListener('keydown', e => {
    if (view !== 'play' || !S || S.over || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (e.target.id === 'ans' && k !== 'Enter') return;
    if (S.mode === 'nback') { if (k === ' ' || k === 'm' || k === 'ArrowRight') { e.preventDefault(); nbRespond(true); } else if (k === 'n' || k === 'ArrowLeft') nbRespond(false); return; }
    if (S.mode === 'focus') { if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { e.preventDefault(); fgTap(); } return; }
    if (S.mode === 'dash' || S.mode === 'tower' || S.mode === 'tenbin' || S.mode === 'kaiju') { const c = S.cur; if (!c) return; let i = /^[1-9]$/.test(k) ? +k - 1 : -1; if (S.mode !== 'tower' && S.mode !== 'kaiju') { if (k === 'ArrowLeft') i = 0; else if (k === 'ArrowRight') i = c.opts.length - 1; else if (k === 'ArrowDown' || k === '=') i = 1; } if (i >= 0 && i < c.opts.length) { e.preventDefault(); arPick(i); } return; }
    if (S.mode === 'karuta' || S.mode === 'katana') return;
    if (k === 'Enter' || (S.locked && k === ' ')) { e.preventDefault(); return press('ok'); }
    if (k === 'Escape') return;
    const q = S.q; if (!q) return;
    if (q.kind === 'soroban') return;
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
  function endSilent() { if (S) { S.over = true; clearInterval(S.iv); S.tms.forEach(clearTimeout); if (S.kt) cancelAnimationFrame(S.kt.raf); } $('#sumoWrap').hidden = true; document.body.classList.remove('sumo-on'); BG.dim(false); }

  /* ================= finishing ================= */
  const THRESH = { nback: [.85, .6], focus: [.85, .65], karuta: [.7, .45], katana: [.8, .55], dash: [.8, .5], tower: [.8, .55], tenbin: [.8, .55], kaiju: [.8, .5] };
  function end(noView) {
    if (!S || S.over) return; endSilent();
    const n = S.log.length; if (!n) { W = null; return go('home'); }
    const c = S.log.filter(x => x.ok).length, avg = S.log.reduce((a, x) => a + x.t, 0) / n, acc = c / n;
    let newLevel = S.level;
    if (S.sumo && D.settings.adapt) { const w = S.sumo.wins, l = S.sumo.losses; newLevel = w >= 2 ? Math.min(maxLv(), S.startLevel + 1) : (l >= 2 && w === 0) ? Math.max(1, S.startLevel - 1) : S.startLevel; }
    else if (CUSTOM.has(S.mode) && D.settings.adapt) { const [up, dn] = THRESH[S.mode]; newLevel = acc >= up ? Math.min(maxLv(), S.startLevel + 1) : acc <= dn ? Math.max(1, S.startLevel - 1) : S.startLevel; }
    if (D.settings.adapt) D.levels[S.mode] = newLevel; else D.levels[S.mode] = S.startLevel;
    const st = D.stats[S.mode] = D.stats[S.mode] || { n: 0, c: 0, t: 0, best: 0, s: 0 };
    st.n += n; st.c += c; st.t += S.log.reduce((a, x) => a + x.t, 0); st.best = Math.max(st.best, S.score); st.s++;
    D.xp += S.score; D.bestStreak = Math.max(D.bestStreak, S.best);
    const day = D.days[today()] = D.days[today()] || { n: 0, c: 0, s: 0 }; day.n += n; day.c += c; day.s++;
    D.history.push({ d: Date.now(), m: S.mode, n, c, s: S.score, a: +avg.toFixed(2), l: newLevel }); if (D.history.length > 400) D.history.shift();
    const before = rankOf(D.xp - S.score).i, after = rankOf(D.xp).i; const newBadges = checkBadges();
    const gd = checkGoal();
    save();
    const r = { mode: S.mode, n, c, acc, avg, score: S.score, best: S.best, from: S.startLevel, to: newLevel, log: S.log, fmt: S.fmt, cfg: S.cfg, rankUp: after > before ? RANKS[after][1] : null, newBadges, goalDone: gd, extra: S.sumo ? { wins: S.sumo.wins, losses: S.sumo.losses, rank: SUMO_RANKS[S.startLevel - 1], newRank: SUMO_RANKS[newLevel - 1] } : null };
    if (W) W.res.push(r);
    if (!noView) renderResult(r);
  }
  function checkBadges() { const nb = []; BADGES.forEach(b => { if (!D.badges[b[0]] && b[4](D)) { D.badges[b[0]] = Date.now(); nb.push(b); } }); return nb; }
  function weekQuestions() { const ws = weekStart(); let n = 0; for (let i = 0; i < 7; i++) { const d = new Date(ws + 'T00:00:00'); d.setDate(d.getDate() + i); n += (D.days[dkey(d)] || {}).n || 0; } return n; }
  function checkGoal() {
    const g = D.goal; if (!g || g.done || g.week !== weekStart()) return false;
    if (weekQuestions() - (g.base || 0) >= g.target) { g.done = true; D.goalDone = (D.goalDone || 0) + 1; return true; } return false;
  }
  function renderResult(r) {
    const m = BY[r.mode], pct = Math.round(r.acc * 100), wkMode = !!W;
    const last = wkMode && W.idx >= W.segs.length - 1;
    let title = pct === 100 ? 'Flawless' : pct >= 85 ? 'Excellent' : pct >= 65 ? 'Nice work' : pct >= 40 ? 'Keep going' : 'Every miss is practice';
    const grade = pct === 100 ? 'PERFECT' : pct >= 85 ? 'GREAT' : pct >= 65 ? 'GOOD' : pct >= 40 ? 'STEADY' : 'GROWING';
    let grade2 = grade; if (r.extra) { const e = r.extra; title = e.wins >= 2 ? 'Match won!' : e.losses >= 2 ? 'Match lost' : 'Match paused'; grade2 = e.wins >= 2 ? 'VICTORY' : e.losses >= 2 ? 'DEFEAT' : 'BREAK'; }
    if (last) { const d = D.days[today()]; if (!d.wk) { D.xp += 50; d.wk = true; save(); } title = 'Kata complete'; }
    const mistakes = r.log.filter(x => !x.ok);
    const lvTxt = r.to > r.from ? `▲ ${r.from} → ${r.to}` : r.to < r.from ? `▼ ${r.from} → ${r.to}` : `Lv ${r.to}`;
    const maxT = Math.max(1, ...r.log.map(x => x.t));
    const tl = r.log.length > 1 ? `<div class="card sec"><h3>Your round, question by question</h3><div class="tl">${r.log.map((x, i) => `<i class="${x.ok ? 'ok' : 'bad'}" style="height:${clamp(x.t / maxT * 100, 8, 100)}%" title="#${i + 1}: ${x.t.toFixed(1)}s"></i>`).join('')}</div><p class="muted sm" style="margin:6px 0 0">Green = correct, red = missed. Taller bars took longer.</p></div>` : '';
    $('#v-result').innerHTML = `<div class="card resHero"><div class="hanko big word slam">${grade2}</div><h1 style="font-size:2rem">${title}</h1><p class="muted">${m.n}${wkMode ? ` · exercise ${W.idx + 1} of ${W.segs.length}` : ''}${r.extra ? `<br><b>${r.extra.wins}–${r.extra.losses} against a ${r.extra.rank}${r.to > r.from ? ' · promoted to ' + r.extra.newRank + '!' : ''}</b>` : ''}${r.rankUp ? `<br><b>New belt: ${r.rankUp}</b>` : ''}</p>
      <div class="tiles"><div class="card tile"><b>${r.score}</b><small>score</small></div><div class="card tile"><b>${pct}%</b><small>${r.c}/${r.n} correct</small></div><div class="card tile"><b>${r.avg.toFixed(1)}s</b><small>avg time</small></div><div class="card tile"><b>${r.best}</b><small>best streak</small></div><div class="card tile"><b>${lvTxt}</b><small>level · ${stageOf(r.to)}</small></div></div>
      ${r.newBadges.map(b => `<p class="pill">Badge unlocked: ${b[2]}</p>`).join(' ')}${r.goalDone ? '<p class="pill">Your Daruma has both eyes! Weekly goal reached</p>' : ''}
      ${last ? `<p class="lead" style="margin:8px auto">All 5 exercises done: ${W.res.reduce((a, x) => a + x.score, 0) + 50} points (+50 bonus). See you tomorrow! ${streak()}-day streak.</p>` : ''}
      <p class="haiku">${pickOne(HAIKU)}</p>
      <div class="row" style="justify-content:center;margin-top:10px">
        ${wkMode && !last ? `<button class="btn big" id="rNext">Next: ${BY[W.segs[W.idx + 1]].n} →</button>` : `<button class="btn big" id="rAgain">Play again</button>`}
        <button class="btn ghost big" id="rHome">Home</button></div></div>
      ${tl}${mistakes.length && !CUSTOM.has(r.mode) ? `<div class="card sec"><h3>Review your mistakes</h3><div class="tblw"><table><tr><th>Question</th><th>You</th><th>Answer</th></tr>${mistakes.map(x => `<tr><td>${x.p}</td><td style="color:var(--bad)">${x.you}</td><td style="color:var(--ok);font-weight:700">${x.ans}</td></tr>`).join('')}</table></div><p class="muted sm">These will come back as spaced "review" questions so they stick.</p></div>` : ''}`;
    show('result'); sfx(pct >= 65 ? 'win' : 'click'); if (pct >= 85 || last || r.goalDone) BG.confetti(last ? 140 : 80); document.dispatchEvent(new Event('mm:win'));
    $('#rHome').onclick = () => { W = null; go('home'); };
    const nx = $('#rNext'); if (nx) nx.onclick = () => { W.idx++; const m2 = W.segs[W.idx]; begin({ mode: m2, fmt: 'workout', level: lvl(m2), wk: true }); };
    const ag = $('#rAgain'); if (ag) ag.onclick = () => { W = null; const c = r.cfg; begin({ mode: c.mode, fmt: c.fmt === 'workout' ? 'classic' : c.fmt, level: lvl(c.mode) }); };
  }

  /* ================= stats ================= */
  function windowStats(from, to) {
    const h = D.history.filter(x => x.d >= from && x.d < to), n = h.reduce((a, x) => a + x.n, 0);
    return n ? { n, acc: h.reduce((a, x) => a + x.c, 0) / n, t: h.reduce((a, x) => a + x.a * x.n, 0) / n } : null;
  }
  function renderStats() {
    const T = tot(D), rk = rankOf(D.xp), el = $('#v-stats');
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = dkey(d); return { k, d: d.getDate(), n: (D.days[k] || {}).n || 0 }; });
    const mx = Math.max(10, ...days.map(d => d.n));
    const rows = MODES.map(m => { const s = D.stats[m.id]; return { m, s, L: lvl(m.id), acc: s ? s.c / s.n : null }; });
    const weak = rows.filter(r => r.s && r.s.n >= 10).sort((a, b) => a.acc - b.acc)[0];
    const now = Date.now(), wk = 6048e5, a = windowStats(now - wk, now + 1), b = windowStats(now - 2 * wk, now - wk);
    const delta = (x, y, inv) => { if (x == null || y == null) return '<small class="muted">need two weeks of data</small>'; const d = x - y, good = inv ? d < 0 : d > 0; return `<small class="${good ? 'up' : 'dn'}">${d === 0 ? 'no change' : (d > 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(inv ? 1 : 0) + (inv ? 's' : ' pts')}</small>`; };
    el.innerHTML = `<h2>Your progress</h2>
    <div class="tiles"><div class="card tile"><b>${belt(rk)}${rk.name}</b><small>${D.xp} XP${rk.next ? ' · next belt at ' + rk.next[0] : ''}</small></div><div class="card tile"><b>${streak()}</b><small>day streak</small></div><div class="card tile"><b>${T.n}</b><small>questions</small></div><div class="card tile"><b>${T.n ? Math.round(T.c / T.n * 100) : 0}%</b><small>accuracy</small></div><div class="card tile"><b>${T.n ? (T.t / T.n).toFixed(1) : 0}s</b><small>avg / question</small></div></div>
    <div class="card sec kaizen"><h3>Kaizen: this week vs last week</h3><p class="muted sm" style="margin-top:0"><i>Kaizen</i> means continuous improvement through small steps. Here is how the last 7 days compare with the 7 before.</p><div class="tiles" style="margin:8px 0 0"><div class="tile"><b>${a ? Math.round(a.acc * 100) + '%' : '–'}</b><small>accuracy</small><br>${a && b ? delta(a.acc * 100, b.acc * 100) : delta(null, null)}</div><div class="tile"><b>${a ? a.t.toFixed(1) + 's' : '–'}</b><small>avg time</small><br>${a && b ? delta(a.t, b.t, true) : delta(null, null)}</div><div class="tile"><b>${a ? a.n : 0}</b><small>questions this week</small></div></div></div>
    ${weak && weak.acc < .85 ? `<div class="callout"><b>Focus suggestion:</b> ${weak.m.n} is your weakest area (${Math.round(weak.acc * 100)}% accuracy). A short Zen round there will pay off most.</div>` : ''}
    <div class="card sec"><h3>Last 14 days</h3><div class="bars">${days.map(d => `<div title="${d.k}: ${d.n} questions"><i style="height:${d.n / mx * 100}%"></i>${d.d}</div>`).join('')}</div></div>
    <div class="card sec"><h3>Exercises</h3><div class="tblw"><table><tr><th>Exercise</th><th>Level</th><th>Accuracy</th><th>Avg</th><th>Best</th></tr>${rows.map(r => `<tr><td>${r.m.n}</td><td><div class="pips" style="min-width:90px">${Array.from({ length: 10 }, (_, k) => `<i class="${k < r.L ? 'f' : ''}"></i>`).join('')}</div></td><td>${r.s ? Math.round(r.acc * 100) + '%' : '–'}</td><td>${r.s ? (r.s.t / r.s.n).toFixed(1) + 's' : '–'}</td><td>${r.s ? r.s.best : '–'}</td></tr>`).join('')}</table></div></div>
    <div class="card sec"><h3>Badges (${Object.keys(D.badges).length}/${BADGES.length})</h3><div class="badges">${BADGES.map(b => `<div class="badge${D.badges[b[0]] ? '' : ' lock'}"><span>${b[1]}</span><div><b>${b[2]}</b><br><small class="muted">${b[3]}</small></div></div>`).join('')}</div></div>`;
  }
  RENDER.stats = renderStats;

  /* ================= learn ================= */
  const SCI = [
    ['Retrieval practice', 's', 'Actively recalling answers strengthens memory far more than re-reading. Every question here is a retrieval attempt; mistakes are re-asked later as "review" questions.', 'Roediger & Karpicke (2006), Psychological Science'],
    ['Spaced repetition', 's', 'Practising little and often beats cramming. The daily kata and streaks nudge you toward short daily sessions, and missed items return after a delay.', 'Cepeda et al. (2006), Psychological Bulletin'],
    ['Adaptive difficulty (Shu-Ha-Ri)', 's', 'Learning is fastest at the edge of your ability (the "zone of proximal development", deliberate practice). Levels rise when you are accurate and fast and ease when you struggle. Shu-Ha-Ri, the Japanese model of mastery, maps onto levels 1-3 (learn the forms), 4-7 (adapt them) and 8-10 (make them your own).', 'Ericsson et al. (1993); Vygotsky'],
    ['Number sense (ANS)', 'm', 'Comparing and estimating quantities trains the "approximate number system". Early studies linked ANS training to better arithmetic; replication is mixed, but estimation is a useful skill in itself.', 'Halberda et al. (2008), Nature; Park & Brannon (2013), Psych. Science'],
    ['Abacus and anzan (soroban)', 'm', 'Experts visualise a soroban and calculate with it. Flash Total and the Soroban Visualiser borrow this idea. It improves calculation and visuospatial working memory in trained users.', 'Hanakawa et al. (2003), NeuroImage'],
    ['Working memory and n-back', 'x', 'N-back loads working-memory updating. Early work suggested IQ gains; later meta-analyses find gains mostly on the trained tasks, with little evidence of broad "far transfer". We include it as a challenging mental workout, not a promise.', 'Jaeggi et al. (2008), PNAS; Melby-Lervåg et al. (2016), Perspectives on Psych. Science'],
    ['Digit span', 'x', 'Digit span is one of the oldest working-memory measures: most adults hold about 5-9 digits forward, fewer backward. Chunking (grouping digits) is the main strategy. Training improves span on the task itself; broad transfer is not established.', 'Miller (1956); Baddeley & Hitch (1974)'],
    ['Inhibition and flexibility (Focus Dojo)', 'm', 'Go/No-Go and rule-switching tasks exercise executive functions: stopping an automatic response and shifting between rules. Practice improves performance on similar tasks; benefits beyond them are modest.', 'Diamond (2013), Annual Review of Psychology'],
    ['Strategies beat brute force', 's', 'Learning named shortcuts (×11, near-100, difference of squares) via worked examples reduces cognitive load and makes calculation faster and more flexible.', 'Sweller, Cognitive Load Theory'],
    ['Fluid reasoning', 'm', 'Pattern, algebra and target puzzles exercise rule-finding and flexible search, the same skills measured by many reasoning tests. Gains are domain-specific, but strong reasoning habits transfer to maths problem solving.', 'Cattell (1963), fluid intelligence'],
    ['Sleep and exercise', 's', 'Sleep consolidates what you practised, and regular aerobic exercise is linked to better memory and attention. These are among the best-supported ways to look after your brain, which is why the Dojo has a habits checklist.', 'Walker & Stickgold (2006); Erickson et al. (2011), PNAS'],
    ['Slow breathing', 'm', 'Breathing at about 5-6 breaths a minute raises heart-rate variability and lowers arousal, which can help you settle before focused work. Effects on cognition are modest and short-lived, so treat it as a calm-down, not a boost.', 'Zaccaro et al. (2018), Frontiers in Human Neuroscience']
  ];
  function renderLearn() {
    const ev = { s: ['Strong evidence', 's'], m: ['Moderate / mixed', 'm'], x: ['Debated transfer', 'm'] };
    $('#v-learn').innerHTML = `<h2>The science behind the training</h2>
    <div class="callout"><b>Honest note:</b> no game has been proven to raise IQ itself. What the evidence <i>does</i> support is faster, more accurate calculation, stronger number sense and better strategy use, plus real benefits of practising a little every day. Sleep, exercise and varied learning also matter for brain health.</div>
    <div class="sci sec">${SCI.map((s, i) => `<div class="card"><h3><span class="num">${i + 1}</span>${s[0]} <span class="ev ${ev[s[1]][1]}">${ev[s[1]][0]}</span></h3><p style="margin:0 0 8px">${s[2]}</p><small class="muted">${s[3]}</small></div>`).join('')}</div>
    <div class="card sec"><h3>Trick library</h3><div class="tblw"><table><tr><th>Trick</th><th>How it works</th></tr>${MM.TRICKS.map(t => `<tr><td><b>${t.name}</b><br><small class="muted">unlocks at level ${t.min}</small></td><td>${t.tip}</td></tr>`).join('')}</table></div></div>
    <p class="muted sm">Inspired by public projects such as Khan Academy-style mastery learning, the "24 game", brain-training apps and open-source mental-math trainers. All code and sounds here are original.</p>`;
  }
  RENDER.learn = renderLearn;

  /* ================= settings ================= */
  const TEX = [
    ['paper', 'Page paper', 'pprev', 'p', [['washi', 'Washi'], ['rice', 'Rice paper'], ['kraft', 'Kraft'], ['parchment', 'Parchment'], ['linen', 'Linen']]],
    ['lines', 'Page lines', 'lprev', 'l', [['ruled', 'Ruled'], ['grid', 'Graph'], ['dotted', 'Dotted'], ['blank', 'Blank']]],
    ['desk', 'Desk surface', 'dprev', 'd', [['waves', 'Waves'], ['hemp', 'Hemp leaf'], ['rings', 'Rings'], ['tatami', 'Tatami'], ['wood', 'Wooden floor'], ['cloth', 'Indigo cloth']]],
    ['spine', 'Notebook cover', 'cprev', 'c', [['indigo', 'Indigo'], ['matcha', 'Matcha'], ['vermilion', 'Vermilion'], ['charcoal', 'Charcoal']]]
  ];
  const texPicker = () => TEX.map(g => `<div class="tgroup"><b>${g[1]}</b><div class="swgrid">${g[4].map(o => `<button class="swt${D.settings[g[0]] === o[0] ? ' on' : ''}" data-tex="${g[0]}" data-v="${o[0]}" aria-pressed="${D.settings[g[0]] === o[0]}"><i class="${g[2]}" data-${g[3]}="${o[0]}"></i>${o[1]}</button>`).join('')}</div></div>`).join('') + `<div class="tgroup"><b>Paper grain</b><div class="swgrid">${[['off', 'Off'], ['light', 'Light'], ['normal', 'Normal'], ['rich', 'Rich']].map(o => `<button class="swt${D.settings.grain === o[0] ? ' on' : ''}" data-tex="grain" data-v="${o[0]}"><i style="background:var(--t-grain),var(--paper);opacity:${{ off: .25, light: .55, normal: .8, rich: 1 }[o[0]]}"></i>${o[1]}</button>`).join('')}</div></div>`;
  const DISPLAY = ['size', 'motion', 'contrast', 'cb', 'plain', 'keys', 'petals', 'trees', 'deco', 'season', 'petalAmt', 'pops', 'dots'];
  function renderSettings() {
    const s = D.settings;
    const sel = (k, opts) => `<select data-s="${k}">${opts.map(o => `<option value="${o[0]}"${String(s[k]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>`;
    const fld = (label, d, ctl) => `<div class="fld"><div><b>${label}</b><small>${d}</small></div>${ctl}</div>`;
    const dd = (k, label, d, opts) => fld(label, d, sel(k, opts));
    const sw = (k, label, d) => fld(label, d, `<label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><i></i></label>`);
    const rg = (k, label, d) => fld(label, d, `<input class="rng" type="range" min="0" max="100" data-vol="${k}" value="${Math.round((s[k] || 0) * 100)}" aria-label="${label}">`);
    $('#v-settings').innerHTML = `<h2>Settings</h2>
    <div class="card form"><h3>Gameplay</h3>
      ${dd('count', 'Questions per round', 'Classic format', [[5, '5'], [10, '10'], [15, '15'], [20, '20'], [30, '30'], [50, '50'], [0, 'Endless']])}
      ${dd('perQ', 'Timer per question', 'Classic format · burning-incense bar &amp; ticking', [[0, 'Off'], [5, '5 s'], [8, '8 s'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s']])}
      ${dd('sprint', 'Sprint length', 'Total countdown', [[30, '30 s'], [60, '60 s'], [90, '90 s'], [120, '2 min'], [180, '3 min'], [300, '5 min']])}
      ${dd('lives', 'Survival lives', 'How many misses end a Survival round', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']])}
      ${dd('flash', 'Flash speed', 'Flash Total and Digit Span', [[1.5, 'Slower'], [1, 'Normal'], [.75, 'Faster'], [.5, 'Insane']])}
      ${sw('adapt', 'Adaptive difficulty', 'Auto-raise / lower the level as you play')}
      ${dd('maxLevel', 'Highest level it may reach', 'Caps auto-promotion, handy for school-level practice', [[3, 'Level 3 (primary)'], [4, 'Level 4'], [5, 'Level 5'], [6, 'Level 6 (secondary)'], [7, 'Level 7'], [8, 'Level 8 (exam)'], [10, 'Level 10 (no cap)']])}
      ${dd('review', 'Review of past mistakes', 'How often old mistakes come back as review questions', [['off', 'Never'], ['rare', 'Rarely'], ['normal', 'Normal'], ['often', 'Often']])}
      ${dd('pause', 'Pause after a correct answer', 'How long the tick stays before the next question', [['fast', 'Quick'], ['normal', 'Normal'], ['relaxed', 'Relaxed']])}
      ${sw('autoSubmit', 'Auto-submit answers', 'Submit as soon as you type enough digits (faster)')}
      ${sw('tips', 'Show trick tips', 'The shortcut card in the Trick Trainer')}
      ${sw('countIn', '3-2-1 count-in', 'A short countdown before each round starts')}
      ${sw('autoNext', 'Auto-continue after a miss', 'After a wrong or timed-out answer, move on by itself after 5 seconds. Turn off to read the answer at your own pace')}
      ${sw('tickSnd', 'Low-time ticking', 'Tick sound in the last 3 seconds of a timed question')}
      ${dd('input', 'Answer input', 'Auto = on-screen keypad on phones, keyboard on laptops', [['auto', 'Auto'], ['keypad', 'On-screen keypad'], ['native', 'Device keyboard'], ['both', 'Both']])}
    </div>
    <div class="card sec form"><h3>Display &amp; accessibility</h3>
      ${dd('theme', 'Theme', 'Day / night, with a smooth transition', [['auto', 'Auto (device)'], ['light', 'Day'], ['dark', 'Night']])}
      ${dd('size', 'Text size', 'Makes everything larger or smaller', [['s', 'Small'], ['n', 'Normal'], ['l', 'Large'], ['xl', 'Extra large']])}
      ${dd('penColor', 'Pencil colour', 'Ink colour for rough work with the pencil', [['auto', 'Graphite (default)'], ['red', 'Vermilion red'], ['indigo', 'Indigo'], ['green', 'Matcha green'], ['pink', 'Sakura pink'], ['orange', 'Persimmon orange'], ['purple', 'Wisteria purple'], ['gold', 'Gold']])}
      ${dd('penKind', 'Pen style', 'Calligraphy is a broad-nib brush: thick on downstrokes, thin on cross-strokes', [['pencil', 'Pencil'], ['calligraphy', 'Calligraphy brush']])}
      ${dd('penSize', 'Pen thickness', 'How bold your writing is', [[.7, 'Fine'], [1, 'Normal'], [1.5, 'Bold'], [2.2, 'Extra bold']])}
      ${dd('keys', 'Keypad key size', 'Bigger keys are easier on small screens', [['s', 'Compact'], ['n', 'Normal'], ['l', 'Large']])}
      ${dd('motion', 'Animations', 'Full keeps the swaying cherry blossoms and petals moving', [['full', 'Full (default)'], ['device', 'Follow my device setting'], ['reduced', 'Reduced']])}
      ${sw('contrast', 'High contrast', 'Stronger text and borders, no paper grain')}
      ${sw('cb', 'Colour-blind friendly feedback', 'Blue and orange instead of green and red')}
      ${sw('plain', 'Plain, readable font', 'Uses your system font instead of the calligraphy fonts')}
    </div>
    <div class="card sec form"><h3>Atmosphere</h3>
      ${sw('petals', 'Falling petals &amp; fireflies', 'Turn off on slower devices to save battery')}
      <div id="petalAmtRow" ${s.petals === false ? 'hidden' : ''}>${fld('Amount of falling petals', 'Fewer is calmer and lighter on battery; more makes a petal storm. Also sets leaves in summer and autumn, and snow in winter', `<input class="rng" type="range" min="10" max="300" step="10" data-s="petalAmt" value="${s.petalAmt || 100}" aria-label="Amount of falling petals">`)}</div>
      ${dd('season', 'Season', 'Auto follows the calendar: blossoms in spring, fireflies and a festival in summer, maple leaves in autumn, snow in winter', [['auto', 'Follow the calendar (default)'], ['spring', 'Spring · sakura'], ['summer', 'Summer · festival'], ['autumn', 'Autumn · maple'], ['winter', 'Winter · snow']])}
      ${sw('deco', 'Japanese decorations', 'Paper lanterns, wind chime, koi and fireworks')}
      ${sw('trees', 'Sakura trees &amp; page branch', 'The scenery beside and behind the notebook')}
      ${sw('pops', 'Score pop-ups', 'The floating +points after a correct answer')}
      ${sw('dots', 'Progress dots', 'The row of dots showing your place in a round')}
      ${sw('haptic', 'Vibration', 'Haptic feedback on phones')}
    </div>
    <div class="card sec form"><h3>Sound</h3>
      ${sw('autoMusic', 'Play background music', 'Starts the cassette (Cherry Blossoms) on your first tap')}
      ${rg('music', 'Music volume', 'Cassette player')}
      ${sw('sound', 'Sound effects', 'Clicks, chimes and level-up jingles')}
      ${rg('sfx', 'Effects volume', 'Clicks, chimes and stamps')}
    </div>
    <div class="card sec"><h3>Notebook &amp; desk textures</h3><p class="muted sm" style="margin-top:0">Make the notebook yours. Changes apply instantly and are remembered.</p>${texPicker()}</div>
    <div class="card sec"><h3>Keyboard shortcuts</h3><p class="muted sm" style="margin:0">Digits / Backspace / <b>Enter</b> to submit · <b>− .</b> for sign and decimal · <b>1 / 2</b> or <b>← →</b> for Compare · <b>Space / M</b> = Match, <b>N</b> = No match (N-Back) · <b>Space</b> = Tap (Focus Dojo) · <b>P</b> = pencil for rough work · <b>Enter</b> to continue after a mistake</p></div>
    <div class="card sec"><h3>Your data</h3><p class="muted sm">Everything is stored only in this browser. Export a backup, download your history as a spreadsheet, or move it to another device.</p><div class="row"><button class="btn ghost small" id="exp">Export backup</button><button class="btn ghost small" id="csv">History (CSV)</button><button class="btn ghost small" id="imp">Import</button><button class="btn ghost small" id="tips">Show tips again</button><button class="btn ghost small" id="rst" style="color:var(--bad)">Reset all</button><input type="file" id="impF" accept=".json" hidden></div></div>`;
    $('#v-settings').onchange = e => {
      const k = e.target.dataset.s; if (!k) return; const el = e.target; s[k] = el.type === 'checkbox' ? el.checked : (isNaN(el.value) ? el.value : +el.value);
      if (k === 'theme') document.startViewTransition && !window.MMMotion() ? document.startViewTransition(applyTheme) : applyTheme(); else if (DISPLAY.includes(k)) applyTheme();
      if (k === 'petals') { const r = $('#petalAmtRow'); if (r) r.hidden = !s.petals; }
      if (k === 'sound') Snd.setVol(null, s.sound ? s.sfx || .7 : 0); save(); sfx('click');
    };
    $('#v-settings').addEventListener('input', e => { if (e.target.dataset.s === 'petalAmt') { s.petalAmt = +e.target.value; applyTheme(); save(); } });
    $('#v-settings').addEventListener('click', e => { const b = e.target.closest('[data-tex]'); if (!b) return; s[b.dataset.tex] = b.dataset.v; applyTheme(); save(); sfx('click'); $$('[data-tex="' + b.dataset.tex + '"]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); });
    $('#v-settings').oninput = e => {
      const k = e.target.dataset.vol; if (!k) return; s[k] = e.target.value / 100;
      if (k === 'music') Snd.setVol(s.music, null); else { s.sound = s.sfx > 0; Snd.setVol(null, s.sfx); }
      save();
    };
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D)], { type: 'application/json' })); a.download = 'mental-maths-backup.json'; a.click(); };
    $('#csv').onclick = () => {
      const rows = [['date', 'exercise', 'questions', 'correct', 'accuracy_pct', 'score', 'avg_seconds', 'level']].concat(D.history.map(h => [new Date(h.d).toISOString(), (BY[h.m] || { n: h.m }).n, h.n, h.c, Math.round(h.c / h.n * 100), h.s, h.a, h.l]));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })); a.download = 'mental-maths-history.csv'; a.click(); toast(D.history.length ? 'History downloaded' : 'No history yet, so the file only has headings');
    };
    $('#tips').onclick = () => { try { ['mm_inktip', 'mm_shake'].forEach(k => localStorage.removeItem(k)); } catch (x) { } toast('Tips will appear again'); };
    $('#imp').onclick = () => $('#impF').click();
    $('#impF').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (!o.settings || !o.levels) throw 0; D = Object.assign(DEF(), o); D.settings = Object.assign(DEF().settings, o.settings); save(); applyTheme(); toast('Progress imported'); renderSettings(); } catch (x) { toast('Not a valid backup file'); } }); };
    $('#rst').onclick = () => { if (confirm('Delete ALL progress on this device? This cannot be undone.')) { D = DEF(); save(); applyTheme(); toast('Progress reset'); renderSettings(); } };
  }
  RENDER.settings = renderSettings;

  /* ================= explore ================= */
  const FEAT = [
    ['K', 'Daily kata', 'Tools', 'A rotating 5-exercise, 5-minute routine built for habit.', startWorkout],
    ['?', 'Surprise me', 'Tools', 'Launch a random exercise at your current level.', () => openSheet(MODES[Math.floor(Math.random() * MODES.length)].id)],
    ['Lv', 'Adaptive difficulty', 'Progress', 'Levels 1–10 rise with accuracy + speed and ease when you struggle.', () => go('guide')],
    ['SHR', 'Shu-Ha-Ri stages', 'Progress', 'Levels map to Learn (Shu), Adapt (Ha) and Master (Ri), the Japanese model of mastery.', () => go('guide')],
    ['↻', 'Smart mistake review', 'Progress', 'Wrong answers return later as spaced-repetition review questions.', () => go('learn')],
    ['Tm', 'Timers & formats', 'Tools', 'Per-question countdown, Sprint, Survival (3 lives) and Zen modes.', () => go('settings')],
    ['Bk', 'Dojo belts', 'Progress', 'Eight belts from White Belt to Grandmaster, plus daily streaks.', () => go('stats')],
    ['15', '15 badges', 'Progress', 'Unlock achievements, from "First steps" to "Daruma complete".', () => go('stats')],
    ['Kz', 'Kaizen report', 'Progress', 'This week versus last week: accuracy and speed, step by step.', () => go('stats')],
    ['Om', 'Omikuji fortune', 'Dojo', 'Draw a daily fortune slip with a brain tip and a lucky exercise.', () => go('dojo')],
    ['Da', 'Daruma weekly goal', 'Dojo', 'Paint one eye when you set a goal and the other when you reach it.', () => go('dojo')],
    ['Zn', 'Zen garden breathing', 'Dojo', 'Guided breathing with a raked sand garden to settle before you train.', () => go('dojo')],
    ['5', 'Habit tanzaku', 'Dojo', 'Five daily habits (sleep, movement, water, breaks, learning) on paper strips.', () => go('dojo')],
    ['Gd', 'Guide', 'Dojo', 'What to use for which goal, how each format works, and a glossary.', () => go('guide')],
    ['Pn', 'Pencil rough work', 'Tools', 'Drag on the paper to write or draw. In games, tap the pencil (or press P) for scratch work that clears each question.', () => go('guide')],
    ['Sk', 'Sakura scenery', 'Atmosphere', 'Swaying blossom trees on the desk. Sweep the cursor or your finger through them, click them, or shake your phone to shed more petals.', () => { if (window.SakuraWind) { SakuraWind.storm(60); SakuraWind.gust(2); } toast('Try sweeping the cursor through the trees, or shake your phone'); }],
    ['♪', 'Cassette player', 'Atmosphere', 'Three tracks in Japanese scales, generated live in your browser.', () => { mp.hidden = false; renderMusic(); }],
    ['D/N', 'Day / night mode', 'Atmosphere', 'A circular-reveal theme switch that follows your device by default.', () => $('#themeBtn').click()],
    ['✿', 'Sakura & fireflies', 'Atmosphere', 'Petals by day, fireflies by night. Tap anywhere for an ink splash.', () => toast('Tap anywhere on the page')],
    ['✓', 'Hanko seals', 'Atmosphere', 'A vermilion stamp lands on every answer.', () => { BG.confetti(120); sfx('win'); }],
    ['Fn', 'Keyboard & touch', 'Tools', 'Full keyboard shortcuts on desktop, big wooden keypad on phones.', () => go('settings')],
    ['PWA', 'Install & offline', 'Tools', 'Add to home screen and train without internet.', () => toast('Use your browser menu: Install / Add to Home screen')],
    ['Ex', 'Backup progress', 'Tools', 'Export / import your data as a JSON file.', () => go('settings')]
  ];
  let exCat = 'All';
  function renderExplore() {
    const items = MODES.map(m => [m.i, m.n, 'Exercises', m.d, () => openSheet(m.id)]).concat(FEAT), cats = ['All', 'Exercises', 'Dojo', 'Progress', 'Atmosphere', 'Tools'];
    $('#exFilters').innerHTML = cats.map(c => `<button class="chip${c === exCat ? ' on' : ''}" data-c="${c}">${c}</button>`).join('');
    $('#exGrid').innerHTML = items.map((it, i) => `<button class="card ex" data-i="${i}" data-cat="${it[2]}" data-q="${(it[1] + ' ' + it[3]).toLowerCase()}"><span class="tag">${it[2]}</span><span class="big">${it[0]}</span><b>${it[1]}</b><p>${it[3]}</p><span class="go">${it[2] === 'Exercises' ? 'Play →' : 'Try it →'}</span></button>`).join('');
    renderExplore.items = items; filterEx();
  }
  RENDER.explore = renderExplore;
  function filterEx() { const q = $('#exSearch').value.trim().toLowerCase(); $$('#exGrid .ex').forEach(e => e.classList.toggle('hide', (exCat !== 'All' && e.dataset.cat !== exCat) || (q && !e.dataset.q.includes(q)))); }
  $('#exSearch').oninput = filterEx;
  $('#exFilters').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { exCat = b.dataset.c; sfx('click'); $$('#exFilters .chip').forEach(c => c.classList.toggle('on', c === b)); filterEx(); } };
  $('#exGrid').addEventListener('click', e => { const b = e.target.closest('.ex'); if (b) { sfx('click'); renderExplore.items[+b.dataset.i][4](); } });

  /* ================= boot ================= */
  addEventListener('keydown', e => { if (e.key === 'Escape') { $('#sheet').hidden = true; mp.hidden = true; } });
  document.addEventListener('click', e => { if (!mp.hidden && !e.composedPath().some(n => n === mp || (n.id === 'musicBtn'))) mp.hidden = true; });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  /* browsers only allow audio after a gesture: start the background music on the first tap */
  document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); if (D.settings.autoMusic && !Snd.playing) { Snd.setTrack(D.settings.track); Snd.setVol(D.settings.music, D.settings.sfx); Snd.play(); renderMusic(); } }, { once: true });
  window.MMApp = {
    D: () => D, save, toast, sfx, go, openSheet, begin, startWorkout, BY, MODES, today, dkey, streak, weekStart, weekQuestions, checkBadges, checkGoal, lvl, stageOf, fmt, clamp, pickOne, belt, rankOf, SCI,
    registerView: (n, f) => { RENDER[n] = f; }, rerender: () => { if (RENDER[view]) RENDER[view](); }
  };
  window.__mm = { D: () => D, save, begin, S: () => S, openSheet, MODES: typeof MODES !== "undefined" ? MODES : null };
  route();
})();
