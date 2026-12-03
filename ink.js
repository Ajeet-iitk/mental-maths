/* Mental Maths — pencil: scribble on the paper (easter egg) and do rough work while playing.
   Tools: pencil, rubber (small), and a blackboard duster you hold and rub over the marks yourself. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cv = document.createElement('canvas'); cv.id = 'ink'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  /* controls that must keep working normally: never start a stroke on them */
  const EXCL = 'a,button,input,select,textarea,label,summary,details,.bd,.kc,.tz,.chip,.sw,header,.panel,.overlay,.sheet,#pencilDock,.pdbar,.ibtn,.keys,.opb,.choices,.chipsN,.disp,#nav,.swt,.opslot,.ntrack,.gcell,.hcell,.balctl,.kt-field,.sumoWrap';
  const WID = { e: 20, d: 52 };   /* rubber and duster widths */
  let W, H, dpr, strokes = [], cur = null, drawMode = false, tool = 'p', view = 'home', raf = 0, lastDust = 0, lastSwish = 0;
  const night = () => document.documentElement.hasAttribute('data-night');

  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw(); }
  const PEN = { auto: ['#34343a', '#efe6d0'], red: ['#b5412d', '#ff8a6e'], indigo: ['#2b3a7a', '#8fa6ff'], green: ['#2f6b3a', '#7ed08a'], pink: ['#d0577a', '#ff9ab8'], orange: ['#d9782b', '#ffb066'], purple: ['#6b3f8f', '#c79bf0'], gold: ['#b8902a', '#ffd466'] };
  const cfg = () => { try { return window.__mm.D().settings; } catch (e) { return {}; } };
  const penColor = () => (PEN[cfg().penColor] || PEN.auto)[night() ? 1 : 0];
  function style(s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (s.t === 'e' || s.t === 'd') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.globalAlpha = 1; ctx.lineWidth = WID[s.t]; }
    else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = s.c; ctx.globalAlpha = .9; ctx.lineWidth = s.w; }
  }
  function seg(s, i) {
    const a = s.p[i - 1], b = s.p[i], ox = -scrollX, oy = -scrollY;
    if (s.k === 'c' && s.t === 'p') {
      /* broad-nib calligraphy: width follows the stroke angle against a 45-degree nib */
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), wd = s.w * (.28 + 1.0 * Math.abs(Math.sin(ang - .78)));
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = s.c; ctx.globalAlpha = .93; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = wd;
      ctx.beginPath(); ctx.moveTo(a[0] + ox, a[1] + oy); ctx.lineTo(b[0] + ox, b[1] + oy); ctx.stroke(); return;
    }
    style(s); ctx.beginPath(); ctx.moveTo(a[0] + ox, a[1] + oy); ctx.lineTo(b[0] + ox, b[1] + oy); ctx.stroke();
    if (s.t === 'p') { ctx.globalAlpha = .28; ctx.lineWidth = s.w * .55; ctx.beginPath(); ctx.moveTo(a[0] + ox + .6, a[1] + oy + .5); ctx.lineTo(b[0] + ox + .6, b[1] + oy + .5); ctx.stroke(); }
  }
  function redraw() { ctx.clearRect(0, 0, W, H); strokes.forEach(s => { for (let i = 1; i < s.p.length; i++) seg(s, i); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; redraw(); }); };
  const hasInk = () => strokes.some(s => s.t === 'p');

  /* ---- UI state ---- */
  function ui() {
    const dusterOn = drawMode && tool === 'd';
    document.body.classList.toggle('drawmode', drawMode); document.body.classList.toggle('tool-d', dusterOn); document.body.classList.toggle('tool-e', drawMode && tool === 'e');
    document.body.classList.toggle('view-play', view === 'play'); fab.classList.toggle('on', drawMode);
    $$('#penTools [data-a="p"],#penTools [data-a="d"]').forEach(b => b.classList.toggle('ghost', b.dataset.a !== tool));
    $$('.inkdot').forEach(d => d.classList.toggle('on', (cfg().penColor || 'auto') === d.dataset.ink)); $$('[data-pk]').forEach(d => d.classList.toggle('on', cfg().penKind === 'calligraphy'));
    const pb = $('#pdBtn'); if (pb) { pb.classList.toggle('on', drawMode); pb.setAttribute('aria-pressed', drawMode); }
    const bar = $('#pdBar'); if (bar) bar.hidden = !(view === 'play' && drawMode);
    $$('#pdBar [data-a="p"],#pdBar [data-a="e"],#pdBar [data-a="d"]').forEach(b => b.classList.toggle('ghost', b.dataset.a !== tool));
    const dock = $('#pencilDock'); if (dock) { dock.hidden = view === 'play' || (!hasInk() && !dusterOn); const b = dock.querySelector('button'); if (b) { b.classList.toggle('on', dusterOn); b.title = dusterOn ? 'Put the duster down' : 'Pick up the duster'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', dusterOn); } }
  }
  function setMode(on) { drawMode = on; if (!on) tool = 'p'; ui(); }
  function clear() { strokes = []; cur = null; redraw(); ui(); }
  function undo() { strokes.pop(); redraw(); ui(); }

  /* floating duster holder (outside the games) */
  const DUSTER = '<svg viewBox="0 0 76 54" class="dic" aria-hidden="true"><rect x="3" y="3" width="70" height="30" rx="8" fill="#c99d63" stroke="#4a3220" stroke-width="3"/><path d="M12 11h52M12 18h52" stroke="#a97c45" stroke-width="2" stroke-linecap="round"/><path d="M10 9h56" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><rect x="7" y="33" width="62" height="17" rx="4" fill="#3d4250" stroke="#1f1c19" stroke-width="2.5"/><path d="M12 38v8M20 38v8M28 38v8M36 38v8M44 38v8M52 38v8M60 38v8" stroke="#2b2f3a" stroke-width="2"/></svg>';
  const fab = document.createElement('button'); fab.id = 'penFab'; fab.type = 'button'; fab.setAttribute('aria-label', 'Pencil and duster for rough work'); fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>'; document.body.appendChild(fab);
  const tools = document.createElement('div'); tools.id = 'penTools'; tools.className = 'pdbar'; tools.innerHTML = '<button class="btn small" data-a="p">Pencil</button><button class="btn small ghost dstbtn" data-a="d">' + DUSTER + '<span>Duster</span></button><button class="btn small ghost" data-a="undo">Undo</button><button class="btn small ghost" data-a="clear">Clear</button><button class="btn small ghost" data-a="done">Done</button>'; document.body.appendChild(tools);
  const inkRow = () => '<span class="inkrow">' + Object.keys(PEN).map(k => `<button type="button" class="inkdot" data-ink="${k}" style="--c:${PEN[k][0]}" aria-label="Ink colour ${k}"></button>`).join('') + '<button type="button" class="btn small ghost" data-pk="1" aria-label="Calligraphy brush">Brush</button></span>';
  tools.insertAdjacentHTML('beforeend', inkRow()); const pdb = $('#pdBar'); if (pdb) pdb.querySelector('.hint').insertAdjacentHTML('beforebegin', inkRow());
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-ink],[data-pk]'); if (!c) return; const s = cfg();
    if (c.dataset.ink) s.penColor = c.dataset.ink; else s.penKind = s.penKind === 'calligraphy' ? 'pencil' : 'calligraphy';
    try { window.__mm.save(); } catch (er) { } if (window.MMApp) MMApp.sfx('click'); ui();
  });
  fab.addEventListener('click', () => { setMode(!drawMode); if (window.MMApp) MMApp.sfx('click'); });
  const dock = document.createElement('div'); dock.id = 'pencilDock'; dock.hidden = true;
  dock.innerHTML = '<button class="dockIc" data-a="dock" aria-label="Pick up the duster to rub out pencil marks" title="Duster">' + DUSTER + '</button>'; document.body.appendChild(dock);

  /* ---- drawing & dusting ---- */
  const pt = e => [e.pageX, e.pageY];
  function dust(e) {
    const t = performance.now(); if (t - lastDust < 38) return; lastDust = t;
    for (let k = 0; k < 2; k++) { const d = document.createElement('i'); d.className = 'dust'; d.style.left = (e.clientX + (Math.random() - .5) * 40) + 'px'; d.style.top = (e.clientY + (Math.random() - .5) * 20) + 'px'; d.style.setProperty('--dx', (Math.random() * 44 - 22) + 'px'); d.style.setProperty('--dy', (Math.random() * 34 - 6) + 'px'); document.body.appendChild(d); setTimeout(() => d.remove(), 800); }
  }
  /* felt-tip pen sound: plays only while the pencil is actually moving across the paper, stops when it pauses or lifts */
  let penEl = null, penIdle = 0, penOn = false;
  function penVol() { try { const s = window.__mm.D().settings; return s.sound === false ? 0 : Math.min(1, (s.sfx === undefined ? .7 : s.sfx) * .9); } catch (e) { return .6; } }
  function penMove() {
    if (!penEl) { penEl = new Audio('audio/pen.mp3'); penEl.loop = true; penEl.preload = 'auto'; }
    const v = penVol(); if (!v) return; penEl.volume = v;
    if (!penOn) { penOn = true; try { if (penEl.duration > 1) penEl.currentTime = Math.random() * (penEl.duration - .6); } catch (e) { } const r = penEl.play(); if (r && r.catch) r.catch(() => { penOn = false; }); }
    clearTimeout(penIdle); penIdle = setTimeout(penStop, 110);
  }
  function penStop() { clearTimeout(penIdle); if (penEl && penOn) { penOn = false; const e = penEl; let k = 5; const f = setInterval(() => { e.volume = Math.max(0, e.volume * .55); if (--k <= 0 || penOn) { clearInterval(f); if (!penOn) e.pause(); } }, 25); } }
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && !drawMode) return;
    if (e.target.closest && e.target.closest(EXCL)) return;
    const t = drawMode ? tool : 'p';
    const cf = cfg(), kind = cf.penKind === 'calligraphy' ? 'c' : 'p', sz = +cf.penSize || 1;
    cur = { t, k: kind, w: (kind === 'c' ? 7 : 2.4) * sz + (e.pressure && e.pointerType === 'pen' ? e.pressure * 1.6 : 0), c: penColor(), p: [pt(e), pt(e)] };
    strokes.push(cur); seg(cur, 1); document.body.classList.add('drawing'); e.preventDefault();
    if (t === 'd') { dust(e); const n = performance.now(); if (window.MMApp && n - lastSwish > 700) { lastSwish = n; MMApp.sfx('wipe'); } }
  }, { passive: false });
  addEventListener('pointermove', e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(ev => { cur.p.push(pt(ev)); seg(cur, cur.p.length - 1); });
    if (cur.t === 'p') penMove();
    if (cur.t === 'd') { dust(e); const n = performance.now(); if (window.MMApp && n - lastSwish > 520) { lastSwish = n; MMApp.sfx('wipe'); } }
  }, { passive: true });
  const stop = () => { if (!cur) return; penStop(); cur = null; document.body.classList.remove('drawing'); ui(); };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  addEventListener('scroll', sched, { passive: true }); addEventListener('resize', size);
  document.addEventListener('selectstart', e => { if (cur) e.preventDefault(); });

  /* ---- wiring ---- */
  document.addEventListener('click', e => {
    const b = e.target.closest('#pdBtn,[data-a]'); if (!b) return;
    if (b.id === 'pdBtn') { setMode(!drawMode); if (window.MMApp) MMApp.sfx('click'); return; }
    const a = b.dataset.a;
    if (a === 'dock') { if (drawMode && tool === 'd') setMode(false); else { drawMode = true; tool = 'd'; ui(); } if (window.MMApp) MMApp.sfx('click'); }
    else if (a === 'p' || a === 'e' || a === 'd') { tool = a; ui(); }
    else if (a === 'done') setMode(false); else if (a === 'undo') undo(); else if (a === 'clear') clear();
  });
  document.addEventListener('keydown', e => {
    if (view !== 'play' || e.ctrlKey || e.metaKey || e.altKey || (e.target.matches && e.target.matches('input,textarea,select'))) return;
    if (e.key === 'p' || e.key === 'P') setMode(!drawMode);
  });
  document.addEventListener('mm:view', e => {
    view = e.detail; clear(); setMode(false);
    if (view === 'play') { let seen = 0; try { seen = localStorage.getItem('mm_inktip'); localStorage.setItem('mm_inktip', '1'); } catch (x) { } if (!seen && window.MMApp) MMApp.toast('Tip: the pencil button (or the P key) lets you do rough work. Pick up the duster to rub it out'); }
    ui();
  });
  document.addEventListener('mm:q', () => { clear(); });
  size(); ui();
})();
