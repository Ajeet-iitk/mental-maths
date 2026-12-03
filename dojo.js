/* Mental Maths — Dojo (omikuji, daruma goal, zen garden, habits) and Guide pages */
(function () {
  'use strict';
  const A = window.MMApp, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = () => A.D();

  /* ================= Omikuji (daily fortune) ================= */
  const FORTUNES = [
    ['Great blessing', 'A strong day for a hard exercise. Try raising your level one step.'],
    ['Middle blessing', 'Steady focus today. Finish your daily kata and let the rest follow.'],
    ['Small blessing', 'Small wins add up. Even one short round keeps your streak alive.'],
    ['Blessing', 'A good day to revisit old mistakes and turn them into strengths.'],
    ['Future blessing', 'Patience now, progress soon. Choose something you find a little difficult.']
  ];
  const TIPS = [
    'Test yourself rather than re-reading. Recalling an answer builds memory more than looking at it.',
    'Short daily sessions beat one long one. Ten focused minutes is plenty.',
    'Sleep is when practice becomes memory. Protect tonight\'s sleep.',
    'A brisk 20-minute walk before studying can sharpen attention.',
    'Mistakes are useful. The surprise of being wrong helps the right answer stick.',
    'Group long numbers into chunks of two or three digits to hold more in mind.',
    'Estimate first, then calculate. It catches silly errors.',
    'Explain your method out loud. Teaching yourself reveals the gaps.',
    'Mix exercises instead of repeating one. Variety improves long-term retention.',
    'Take one slow breath before a hard problem. A calm start beats a rushed one.',
    'Aim for about 80 to 90 percent accuracy. That is the sweet spot for learning.',
    'Look away from the screen for 20 seconds every 20 minutes.',
    'Picture the soroban beads moving. Imagery is how abacus experts calculate.',
    'Spread practice across days. The gaps between sessions help memory.',
    'Frustration is a sign you are at the edge of your ability. That is where growth happens.',
    'Drink some water. Even mild dehydration can dull attention.'
  ];
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function drawOmikuji() {
    const h = hashStr(A.today() + 'omikuji'), modes = A.MODES;
    const o = { date: A.today(), f: h % FORTUNES.length, t: (h >>> 3) % TIPS.length, num: (h >>> 5) % 98 + 1, m: modes[(h >>> 7) % modes.length].id };
    D().omi = o; A.save(); return o;
  }
  function omikujiHTML() {
    const o = D().omi && D().omi.date === A.today() ? D().omi : null;
    if (!o) return `<div class="omi-box"><div class="omi-can" id="omiCan"><i></i><i></i><i></i><span>Omikuji</span></div><p class="muted">At Japanese shrines you shake a box until a numbered stick falls out, then read your fortune slip. Draw today's slip. You get one per day.</p><button class="btn" id="omiDraw">Shake the box</button></div>`;
    const f = FORTUNES[o.f], m = A.BY[o.m];
    return `<div class="omi-slip"><div class="omi-head">Today's fortune</div><div class="omi-lv">${f[0]}</div><p>${f[1]}</p><div class="omi-line"><b>Brain tip</b>${TIPS[o.t]}</div><div class="omi-line"><b>Lucky number</b>${o.num}</div><div class="omi-line"><b>Lucky exercise</b>${m.n}</div></div><button class="btn small" data-omi-play="${o.m}">Try ${m.n}</button>`;
  }

  /* ================= Daruma weekly goal ================= */
  function darumaSVG(left, right) {
    const eye = (x, on) => `<circle cx="${x}" cy="56" r="10" fill="#f8f3e3" stroke="#1f1c19" stroke-width="2"/>${on ? `<circle cx="${x}" cy="56" r="5.5" fill="#1f1c19"/><circle cx="${x + 2}" cy="54" r="1.6" fill="#fff"/>` : ''}`;
    return `<svg class="daruma" viewBox="0 0 120 132" aria-hidden="true"><ellipse cx="60" cy="74" rx="53" ry="55" fill="#b5412d"/><ellipse cx="60" cy="74" rx="53" ry="55" fill="none" stroke="#8c2f20" stroke-width="3"/><path d="M14 98c14 22 78 22 92 0" fill="none" stroke="#b08d3c" stroke-width="3.5" stroke-linecap="round"/><path d="M30 112c18 12 42 12 60 0" fill="none" stroke="#b08d3c" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="60" cy="60" rx="38" ry="31" fill="#f2ead8" stroke="#1f1c19" stroke-width="2"/>${eye(44, left)}${eye(76, right)}<path d="M30 42c8-9 20-8 26-2M90 42c-8-9-20-8-26-2" fill="none" stroke="#1f1c19" stroke-width="3.5" stroke-linecap="round"/><path d="M42 80c10-7 26-7 36 0c-8 5-28 5-36 0z" fill="#1f1c19" opacity=".85"/></svg>`;
  }
  function darumaHTML() {
    const g = D().goal, ws = A.weekStart(), cur = g && g.week === ws;
    if (!cur) return `<div class="daruma-wrap">${darumaSVG(false, false)}<div><p class="muted" style="margin-top:0">A <i>Daruma</i> doll is bought with both eyes blank. You paint one eye when you set a goal and the other when you achieve it. Set this week's goal:</p><div class="chips" id="goalPick">${[[100, 'Easy · 100 questions'], [250, 'Steady · 250'], [500, 'Keen · 500'], [1000, 'Intense · 1000']].map(x => `<button class="chip" data-goal="${x[0]}">${x[1]}</button>`).join('')}</div></div></div>`;
    const done = Math.max(0, A.weekQuestions() - (g.base || 0)), pct = Math.min(100, Math.round(done / g.target * 100));
    return `<div class="daruma-wrap">${darumaSVG(true, !!g.done)}<div><p style="margin:0 0 4px"><b>${g.done ? 'Both eyes painted! Goal reached.' : 'One eye painted. Reach the goal to paint the other.'}</b></p><div class="gbar"><i style="width:${pct}%"></i></div><p class="muted sm" style="margin:6px 0 0">${Math.min(done, g.target)} of ${g.target} questions this week${g.done ? '' : ' · ' + Math.max(0, g.target - done) + ' to go'}</p><p class="muted sm">Fall seven times, get up eight.</p></div></div>`;
  }

  /* ================= Zen garden breathing ================= */
  const PATTERNS = { box: ['Box breathing (focus)', [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]]], calm: ['4-7-8 (calm)', [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]]], slow: ['Slow breathing (reset)', [['Breathe in', 5], ['Breathe out', 5]]] };
  let zen = { pat: 'box', min: 1, run: null };
  function zenHTML() {
    return `<div class="zen" id="zenBox"><div class="sand"></div><div class="stone s1"></div><div class="stone s2"></div><div class="breath" id="zenCircle"><span id="zenWord">Ready</span><b id="zenCount"></b></div></div>
    <div class="row" style="margin-top:12px"><select id="zenPat" aria-label="Pattern">${Object.entries(PATTERNS).map(([k, v]) => `<option value="${k}"${zen.pat === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select><select id="zenMin" aria-label="Duration">${[1, 2, 3, 5].map(m => `<option value="${m}"${zen.min === m ? ' selected' : ''}>${m} min</option>`).join('')}</select><button class="btn small" id="zenGo">Begin</button></div>
    <p class="muted sm" style="margin:8px 0 0">${D().zenN ? `You have completed ${D().zenN} session${D().zenN > 1 ? 's' : ''}.` : 'A calm start helps focus. Try one minute before your kata.'}</p>`;
  }
  function zenStop(done) {
    const z = zen.run; if (!z) return; zen.run = null; clearTimeout(z.t); clearInterval(z.iv);
    const c = $('#zenCircle'), w = $('#zenWord'), n = $('#zenCount'), b = $('#zenGo'); if (b) b.textContent = 'Begin';
    if (c) { c.style.transition = 'transform .8s ease'; c.style.transform = 'scale(1)'; }
    if (w) w.textContent = done ? 'Well done' : 'Ready'; if (n) n.textContent = '';
    if (done) {
      A.sfx('bell'); const d = D(), day = d.days[A.today()] = d.days[A.today()] || { n: 0, c: 0, s: 0 }; day.z = (day.z || 0) + zen.min; d.zenN = (d.zenN || 0) + 1;
      const nb = A.checkBadges(); A.save(); A.toast('Session complete. ' + zen.min + ' minute' + (zen.min > 1 ? 's' : '') + ' of stillness'); nb.forEach(x => A.toast('Badge unlocked: ' + x[2]));
    }
  }
  function zenStart() {
    const pat = PATTERNS[zen.pat][1], end = Date.now() + zen.min * 60000; let i = 0;
    zen.run = { t: 0, iv: 0 }; $('#zenGo').textContent = 'Stop'; A.sfx('bell');
    const c = $('#zenCircle'), w = $('#zenWord'), n = $('#zenCount');
    const phase = () => {
      if (!zen.run) return; if (!c.isConnected || $('#v-dojo').hidden) return zenStop(false);
      if (Date.now() >= end) return zenStop(true);
      const [label, secs] = pat[i % pat.length], grow = label === 'Breathe in', shrink = label === 'Breathe out'; i++;
      w.textContent = label; c.style.transition = `transform ${secs}s ease-in-out`; if (grow) c.style.transform = 'scale(1.55)'; else if (shrink) c.style.transform = 'scale(1)';
      let left = secs; n.textContent = left; clearInterval(zen.run.iv); zen.run.iv = setInterval(() => { left--; n.textContent = left > 0 ? left : ''; if (left <= 0) clearInterval(zen.run.iv); }, 1000);
      zen.run.t = setTimeout(phase, secs * 1000);
    };
    phase();
  }

  /* ================= Habits (tanzaku strips) ================= */
  const HABITS = [
    ['Slept 7+ hours', 'Sleep turns practice into lasting memory.'],
    ['Moved for 20 minutes', 'Exercise supports attention and memory.'],
    ['Drank enough water', 'Even mild dehydration dulls focus.'],
    ['Took a screen break', 'Rest your eyes: look far away for 20 seconds.'],
    ['Learned something new', 'Novelty keeps the mind flexible.']
  ];
  function habitsHTML() {
    const d = D(), t = d.well[A.today()] || [0, 0, 0, 0, 0], n = t.filter(Boolean).length;
    const week = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); const k = A.dkey(x), a = d.well[k] || []; return { k, n: a.filter(Boolean).length, l: x.toLocaleDateString('en', { weekday: 'narrow' }) }; });
    return `<div class="tanz">${HABITS.map((h, i) => `<button class="tz${t[i] ? ' on' : ''}" data-hab="${i}" aria-pressed="${!!t[i]}"><span class="tzt">${h[0]}</span><small>${h[1]}</small><i class="tzk"></i></button>`).join('')}</div><p class="muted sm" style="margin:10px 0 6px"><b>${n} of 5</b> today${n === 5 ? ' · beautiful day' : ''}</p><div class="wkdots">${week.map(w => `<div title="${w.k}: ${w.n}/5"><i style="--n:${w.n}"></i>${w.l}</div>`).join('')}</div>`;
  }

  /* ================= Dojo view ================= */
  function renderDojo() {
    if (zen.run) zenStop(false);
    $('#v-dojo').innerHTML = `<h2>The Dojo</h2><p class="muted" style="max-width:40em">A <i>dojo</i> is a hall for practice. Train your mind in the exercises, and look after the body that carries it here.</p>
    <div class="dgrid">
      <div class="card dc"><h3>Omikuji · daily fortune</h3><div id="omiArea">${omikujiHTML()}</div></div>
      <div class="card dc"><h3>Daruma · weekly goal</h3><div id="darumaArea">${darumaHTML()}</div></div>
      <div class="card dc wide"><h3>Zen garden · focus reset</h3><div id="zenArea">${zenHTML()}</div></div>
      <div class="card dc wide"><h3>Habit strips · look after the brain</h3><div id="habArea">${habitsHTML()}</div></div>
    </div>`;
  }
  A.registerView('dojo', renderDojo);
  const dojo = $('#v-dojo');
  dojo.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'omiDraw') {
      const can = $('#omiCan'); can.classList.add('shake'); A.sfx('flash'); setTimeout(() => { A.sfx('bell'); drawOmikuji(); $('#omiArea').innerHTML = omikujiHTML(); }, 1100); t.disabled = true; return;
    }
    if (t.dataset.omiPlay) return A.openSheet(t.dataset.omiPlay);
    if (t.dataset.goal) { D().goal = { week: A.weekStart(), target: +t.dataset.goal, base: A.weekQuestions(), done: false }; A.checkGoal(); A.save(); A.sfx('ok'); $('#darumaArea').innerHTML = darumaHTML(); A.toast('First eye painted. Good luck!'); return; }
    if (t.id === 'zenGo') { if (zen.run) zenStop(false); else zenStart(); return; }
    if (t.dataset.hab != null) {
      const d = D(), k = A.today(), a = d.well[k] = d.well[k] || [0, 0, 0, 0, 0], i = +t.dataset.hab; a[i] = a[i] ? 0 : 1; A.sfx(a[i] ? 'ok' : 'click');
      const nb = A.checkBadges(); A.save(); $('#habArea').innerHTML = habitsHTML(); nb.forEach(x => A.toast('Badge unlocked: ' + x[2]));
    }
  });
  dojo.addEventListener('change', e => { if (e.target.id === 'zenPat') zen.pat = e.target.value; if (e.target.id === 'zenMin') zen.min = +e.target.value; });

  /* ================= Guide view ================= */
  const GOALS = [
    ['Faster calculation', ['mul', 'add', 'sq', 'trick', 'sumo', 'dash', 'tenbin', 'kaiju'], 'Speed comes from instant recall of facts and shortcuts. Start with Multiply and the Trick Trainer.'],
    ['Better memory', ['span', 'karuta', 'flash', 'nback'], 'These load your working memory. Chunk digits into groups and picture them.'],
    ['Sharper focus', ['focus', 'katana', 'nback'], 'Focus Dojo trains stopping automatic responses and switching rules.'],
    ['Logic & reasoning', ['seq', 'g24', 'alg'], 'Pattern, puzzle and algebra work builds flexible problem solving.'],
    ['Number sense & estimating', ['est', 'cmp', 'frac'], 'Learn to feel how big numbers are, and approximate fast.'],
    ['Mental abacus (anzan)', ['sor', 'flash', 'add'], 'Visualise the soroban, then calculate by moving imaginary beads.']
  ];
  const GLOSS = [['Dojo', 'A hall for practice. Here it is the page for habits and calm.'], ['Kata', 'A practised form. The daily kata is your 5-exercise routine.'], ['Kaizen', 'Continuous improvement through small steps. See it on the Progress page.'], ['Shu-Ha-Ri', 'Three stages of mastery: learn the forms (Shu), adapt them (Ha), make them your own (Ri).'], ['Soroban', 'The Japanese abacus. Mental calculation on it is called anzan.'], ['Hanko', 'A personal stamp. The red seal on each answer is a hanko.'], ['Karuta', 'A Japanese card game of fast matching and memory.'], ['Omikuji', 'A paper fortune from a shrine. Yours comes with a brain tip.'], ['Daruma', 'A goal-setting doll. Paint one eye when you set a goal, the other when you achieve it.'], ['Tanzaku', 'A narrow paper strip for poems or wishes. Here, your daily habits.'], ['Senko', 'A stick of incense. The timer bar burns down like one.'], ['Seigaiha', 'The wave pattern on the desk behind your notebook.'], ['Washi', 'Traditional Japanese paper, the texture of your notebook page.'], ['Katana', 'The curved single-edged sword of the samurai. Cutting bamboo (takegiri) was a classic test of sword skill.'], ['Iaido', 'The art of drawing the sword and cutting in one fluid motion, calm and exact. Kiai is the focused shout behind it.'], ['Tsuba', 'The round sword guard. Your lives in Katana Bamboo Cut are tsuba.'], ['Sumo / dohyō', 'Japanese wrestling. The dohyō is the clay ring with a straw-rope edge; a wrestler is a rikishi and the referee is a gyoji.'], ['Banzuke', 'The ranking list of sumo wrestlers. Your levels climb it from Jonokuchi (1) to Yokozuna (10).'], ['Kimarite', 'The winning technique of a bout, such as oshidashi (push-out) or yorikiri (force-out).']];
  const FAQ = [
    ['Why did my level go down?', 'When you miss most of the last five answers, the game eases one level so you stay in the sweet spot. Your best score and stats are never lost.'],
    ['What is a "review" question?', 'A question you got wrong earlier, returning after a gap. Answer it correctly twice and it graduates.'],
    ['Does this raise IQ?', 'No game has been shown to raise IQ itself. What it does build is calculation speed, number sense, strategies and working-memory skills for these tasks. See the Science page.'],
    ['Is my data private?', 'Yes. Everything stays in your own browser. Nothing is sent anywhere. Export a backup from Settings.'],
    ['Does it work offline?', 'Yes. After your first visit the whole notebook is cached. Add it to your home screen from your browser menu.'],
    ['How do I move to another phone?', 'Settings → Your data → Export, then Import on the other device.']
  ];
  function renderGuide() {
    const A_ = A, tab = (v, n, d) => `<tr><td><a class="lnk" href="#${v}"><b>${n}</b></a></td><td>${d}</td></tr>`;
    $('#v-guide').innerHTML = `<h2>How to use this notebook</h2>
    <p class="muted" style="max-width:42em">Everything you need to know in a few minutes. Tap any underlined name to jump straight there.</p>

    <div class="card sec"><h3>Quick start</h3><ol class="steps">
      <li><b>Open <a class="lnk" href="#home">Train</a> and press "Start today's kata".</b> It plays 5 short exercises, about 5 minutes, chosen to match your levels.</li>
      <li><b>Answer with the wooden keypad, your keyboard or your phone's keyboard.</b> A green tick seal means correct. A red × shows the answer and why.</li>
      <li><b>Come back tomorrow.</b> Short daily sessions work better than long ones. Your streak and belt grow as you go.</li></ol>
      <div class="row"><button class="btn" id="gStart">Start the kata now</button></div></div>

    <div class="card sec"><h3>Where is everything?</h3><div class="tblw"><table>${tab('home', 'Train', 'All 20 exercises, today\'s kata, and your levels. This is where you practise.')}${tab('dojo', 'Dojo', 'Daily fortune, weekly goal, breathing garden and habit strips. Use it to prepare and to recover.')}${tab('explore', 'Explore', 'A searchable list of every exercise and feature, with a try-it button.')}${tab('stats', 'Progress', 'Belts, streaks, this-week-versus-last-week (Kaizen), per-exercise stats and badges.')}${tab('guide', 'Guide', 'This page.')}${tab('learn', 'Science', 'The research behind each exercise, and an honest note about what training can and cannot do.')}${tab('settings', 'Settings', 'Timers, answer input, theme, sound and backup.')}</table></div>
      <p class="muted sm" style="margin-bottom:0">On a phone the bottom bar shows the main tabs; tap <b>More</b> for Explore, Science and Settings. The cassette button (top right) opens the music; the sun/moon switches day and night.</p></div>

    <div class="card sec"><h3>Which exercise should I use?</h3><p class="muted sm" style="margin-top:0">Pick your goal:</p><div class="chips" id="goalChips">${GOALS.map((g, i) => `<button class="chip${i === 0 ? ' on' : ''}" data-gi="${i}">${g[0]}</button>`).join('')}</div><div id="goalOut" class="goalout"></div></div>

    <div class="card sec"><h3>Formats: how to play each exercise</h3><div class="tblw"><table>
      <tr><td><b>Classic</b></td><td>Your chosen number of questions (Settings), with an optional countdown per question. Best for steady learning.</td></tr>
      <tr><td><b>Sprint</b></td><td>One countdown for the whole round; answer as many as you can. Builds speed.</td></tr>
      <tr><td><b>Survival</b></td><td>Three lives, a timer on each question, and difficulty that rises as you go. Builds composure under pressure.</td></tr>
      <tr><td><b>Zen</b></td><td>No timers, no pressure. Best for learning a new trick or recovering confidence.</td></tr>
      <tr><td><b>Stream games</b></td><td>N-Back, Focus Dojo and Karuta Match have their own rhythm, so they ignore the format choice.</td></tr></table></div></div>

    <div class="card sec"><h3>Reading the screen</h3><div class="legend">
      <div><span class="hanko round">✓</span><p><b>Seal.</b> A green tick means correct; a red × means a miss, with the answer shown.</p></div>
      <div><span class="lgd inc"></span><p><b>Incense timer.</b> The bar burns down like a stick of senko. It turns red when time is short.</p></div>
      <div><span class="lgd pdots"><i class="ok"></i><i class="ok"></i><i class="bad"></i><i class="cur"></i><i></i></span><p><b>Progress dots.</b> One per question: green correct, red missed, ringed is the current one.</p></div>
      <div><span class="lgd st">Ha</span><p><b>Stage.</b> Shu (levels 1-3) learn the forms, Ha (4-7) adapt, Ri (8-10) master.</p></div>
      <div><span class="belt" style="--c:#6a8f4a;scale:1.5"></span><p><b>Belt.</b> Earned from XP: White, Yellow, Green, Blue, Brown, Black, Master, Grandmaster.</p></div>
      <div><span class="lgd cmb">Combo ×5</span><p><b>Combo.</b> Consecutive correct answers raise your points multiplier.</p></div></div></div>

    <div class="card sec"><h3>Controls</h3><div class="tblw"><table>
      <tr><td><b>Number answers</b></td><td>Wooden keypad, laptop keyboard or phone keyboard (Settings → Answer input). Enter submits. Answers submit automatically when you type enough digits.</td></tr>
      <tr><td><b>Compare</b></td><td>Tap a card, or press 1 / 2 (or ← →).</td></tr>
      <tr><td><b>N-Back</b></td><td>Match: Space or M. No match: N.</td></tr>
      <tr><td><b>Focus Dojo</b></td><td>Tap the button or press Space only when the number fits the rule.</td></tr>
      <tr><td><b>Make the Target</b></td><td>Tap tiles and operators, or type digits and + − × ÷ ( ) on a keyboard.</td></tr>
      <tr><td><b>Soroban</b></td><td>Tap a bead to move it toward the centre bar. Top bead = 5, bottom beads = 1 each.</td></tr>
      <tr><td><b>Karuta Match</b></td><td>Tap two cards to pair a sum with its answer.</td></tr>
      <tr><td><b>Katana Bamboo Cut</b></td><td>Press and drag (or swipe) across a stalk to slice it. Only cut the ones equal to the number on the scroll. Wrong cuts cost a life; five hits in a row slow time for a moment.</td></tr>
      <tr><td><b>Sumo Dohyō Duel</b></td><td>Answer with the keypad or keyboard. Correct answers push the rival back (fast ones push harder); stalling or a wrong answer lets him push you. Push him out twice to win the match.</td></tr>
      <tr><td><b>Cherry blossoms</b></td><td>Sweep the cursor or a finger quickly through the swaying trees (or the blossom branch on your page) to rock them and shake petals loose. Click a tree for a bigger shake. On a phone, physically shake the device for a petal storm.</td></tr>
      <tr><td><b>Pencil</b></td><td>In any game, tap the pencil button (or press P) to do rough work on the paper with your finger, stylus or mouse. It clears with every new question. On a laptop you can also just drag the mouse on the blank paper, on any page.</td></tr></table></div></div>

    <div class="card sec"><h3>A weekly rhythm that works</h3><div class="week">${[['Mon', 'Kata + Multiply'], ['Tue', 'Kata + Digit Span'], ['Wed', 'Trick Trainer + Zen breathing'], ['Thu', 'Kata + Soroban'], ['Fri', 'Sprint round of your weakest exercise'], ['Sat', 'Make the Target + Number Patterns'], ['Sun', 'Rest, walk, review your Progress page']].map(d => `<div><b>${d[0]}</b><span>${d[1]}</span></div>`).join('')}</div><p class="muted sm" style="margin-bottom:0">Aim for 10-15 focused minutes a day and about 80-90% accuracy. Sleep and movement count as training too.</p></div>

    <div class="card sec"><h3>Common questions</h3>${FAQ.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>

    <div class="card sec"><h3>Glossary of Japanese words used here</h3><dl class="gloss">${GLOSS.map(g => `<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>`;
    showGoal(0);
  }
  function showGoal(i) {
    const g = GOALS[i], out = $('#goalOut'); if (!out) return;
    out.innerHTML = `<p style="margin:12px 0 8px">${g[2]}</p><div class="row">${g[1].map(id => `<button class="btn ghost small" data-play="${id}">${A.BY[id].n}</button>`).join('')}</div>`;
  }
  A.registerView('guide', renderGuide);
  $('#v-guide').addEventListener('click', e => {
    const c = e.target.closest('[data-gi]'); if (c) { $$('#goalChips .chip').forEach(x => x.classList.toggle('on', x === c)); showGoal(+c.dataset.gi); A.sfx('click'); return; }
    const p = e.target.closest('[data-play]'); if (p) { A.sfx('click'); return A.openSheet(p.dataset.play); }
    if (e.target.closest('#gStart')) return A.startWorkout();
  });
  A.rerender();
})();
