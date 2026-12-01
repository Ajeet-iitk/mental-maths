/* Mental Maths — pencil: scribble on the paper (easter egg) and do rough work while playing */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const cv = document.createElement('canvas'); cv.id = 'ink'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  /* controls that must keep working normally: never start a stroke on them */
  const EXCL = 'a,button,input,select,textarea,label,summary,details,.bd,.kc,.tz,.chip,.sw,header,.panel,.overlay,.sheet,#pencilDock,.pdbar,.ibtn,.keys,.opb,.choices,.chipsN,.disp,#nav';
  let W, H, dpr, strokes = [], cur = null, drawMode = false, tool = 'p', view = 'home', raf = 0;
  const night = () => document.documentElement.hasAttribute('data-night');

  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); redraw(); }
  function style(s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (s.t === 'e') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.globalAlpha = 1; ctx.lineWidth = 22; }
    else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = s.c; ctx.globalAlpha = .9; ctx.lineWidth = s.w; }
  }
  function seg(s, i) {
    const a = s.p[i - 1], b = s.p[i], ox = -scrollX, oy = -scrollY;
    style(s); ctx.beginPath(); ctx.moveTo(a[0] + ox, a[1] + oy); ctx.lineTo(b[0] + ox, b[1] + oy); ctx.stroke();
    if (s.t === 'p') { ctx.globalAlpha = .28; ctx.lineWidth = s.w * .55; ctx.beginPath(); ctx.moveTo(a[0] + ox + .6, a[1] + oy + .5); ctx.lineTo(b[0] + ox + .6, b[1] + oy + .5); ctx.stroke(); }
  }
  function paint() { strokes.forEach(s => { for (let i = 1; i < s.p.length; i++) seg(s, i); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  function redraw() { ctx.clearRect(0, 0, W, H); paint(); }
  /* blackboard duster: sweeps across the paper, wiping the pencil marks and kicking up chalk dust */
  let wiping = false;
  function wipe() {
    if (wiping || !strokes.length) return; wiping = true; cur = null; if (window.MMApp) MMApp.sfx('wipe');
    let y0 = 1e9, y1 = -1e9; strokes.forEach(s => s.p.forEach(p => { const y = p[1] - scrollY; if (y < y0) y0 = y; if (y > y1) y1 = y; }));
    y0 = Math.max(70, Math.min(y0, H - 90)); y1 = Math.max(y0 + 20, Math.min(y1, H - 60));
    const el = document.createElement('div'); el.className = 'duster'; el.innerHTML = '<svg viewBox="0 0 76 54" aria-hidden="true"><rect x="3" y="3" width="70" height="30" rx="8" fill="#c99d63" stroke="#4a3220" stroke-width="3"/><path d="M12 11h52M12 18h52" stroke="#a97c45" stroke-width="2" stroke-linecap="round"/><path d="M10 9h56" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><rect x="7" y="33" width="62" height="17" rx="4" fill="#3d4250" stroke="#1f1c19" stroke-width="2.5"/><path d="M12 38v8M20 38v8M28 38v8M36 38v8M44 38v8M52 38v8M60 38v8" stroke="#2b2f3a" stroke-width="2"/><circle cx="16" cy="51" r="2" fill="#f1e8d3" opacity=".8"/><circle cx="44" cy="52" r="1.6" fill="#f1e8d3" opacity=".7"/></svg>'; document.body.appendChild(el);
    const t0 = performance.now(), dur = Math.min(1300, 600 + W * .4), amp = (y1 - y0) / 2, mid = (y0 + y1) / 2;
    (function step(now) {
      const t = Math.min(1, (now - t0) / dur), x = t * (W + 160) - 80, y = mid + Math.sin(t * 16) * amp;
      el.style.transform = `translate(${x - 38}px,${y - 27}px) rotate(${Math.sin(t * 16 + 1.2) * 9}deg)`;
      ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(x + 30, 0, W, H); ctx.clip(); paint(); ctx.restore();
      for (let k = 0; k < 2 && t < 1; k++) { const d = document.createElement('i'); d.className = 'dust'; d.style.left = (x + (Math.random() - .5) * 30) + 'px'; d.style.top = (y + 18 + Math.random() * 18) + 'px'; d.style.setProperty('--dx', (Math.random() * 40 - 8) + 'px'); d.style.setProperty('--dy', (Math.random() * 36 - 6) + 'px'); document.body.appendChild(d); setTimeout(() => d.remove(), 800); }
      if (t < 1) requestAnimationFrame(step); else { el.remove(); wiping = false; strokes = []; redraw(); ui(); }
    })(t0);
  }
  const sched = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; redraw(); }); };

  /* ---- UI state ---- */
  function ui() {
    document.body.classList.toggle('drawmode', drawMode);
    const pb = $('#pdBtn'); if (pb) { pb.classList.toggle('on', drawMode); pb.setAttribute('aria-pressed', drawMode); }
    const bar = $('#pdBar'); if (bar) bar.hidden = !(view === 'play' && drawMode);
    $$('#pdBar [data-a="p"],#pdBar [data-a="e"]').forEach(b => b.classList.toggle('ghost', b.dataset.a !== tool));
    const dock = $('#pencilDock'); if (dock) dock.hidden = view === 'play' || !strokes.length;
  }
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function setMode(on) { drawMode = on; if (!on) tool = 'p'; ui(); }
  function clear() { strokes = []; cur = null; redraw(); ui(); }
  function undo() { strokes.pop(); redraw(); ui(); }

  /* floating "clear scribbles" chip (outside the games) */
  const dock = document.createElement('div'); dock.id = 'pencilDock'; dock.hidden = true; dock.innerHTML = '<button class="btn ghost small dstbtn" data-a="duster" aria-label="Wipe the pencil marks with the duster"><svg viewBox="0 0 76 54" class="dic" aria-hidden="true"><rect x="3" y="3" width="70" height="30" rx="8" fill="#c99d63" stroke="#4a3220" stroke-width="3"/><path d="M12 11h52M12 18h52" stroke="#a97c45" stroke-width="2" stroke-linecap="round"/><path d="M10 9h56" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><rect x="7" y="33" width="62" height="17" rx="4" fill="#3d4250" stroke="#1f1c19" stroke-width="2.5"/><path d="M12 38v8M20 38v8M28 38v8M36 38v8M44 38v8M52 38v8M60 38v8" stroke="#2b2f3a" stroke-width="2"/><circle cx="16" cy="51" r="2" fill="#f1e8d3" opacity=".8"/><circle cx="44" cy="52" r="1.6" fill="#f1e8d3" opacity=".7"/></svg><span>Duster</span></button>'; document.body.appendChild(dock);

  /* ---- drawing ---- */
  function pt(e) { return [e.pageX, e.pageY]; }
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'touch' && !drawMode) return;
    if (e.target.closest && e.target.closest(EXCL)) return;
    cur = { t: drawMode && tool === 'e' ? 'e' : 'p', w: 2.4 + (e.pressure && e.pointerType === 'pen' ? e.pressure * 1.6 : 0), c: night() ? '#efe6d0' : '#34343a', p: [pt(e), pt(e)] };
    strokes.push(cur); seg(cur, 1); document.body.classList.add('drawing'); e.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(ev => { cur.p.push(pt(ev)); seg(cur, cur.p.length - 1); });
  }, { passive: true });
  const stop = () => { if (!cur) return; cur = null; document.body.classList.remove('drawing'); ui(); };
  addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  addEventListener('scroll', sched, { passive: true }); addEventListener('resize', size);
  document.addEventListener('selectstart', e => { if (cur) e.preventDefault(); });

  /* ---- wiring ---- */
  document.addEventListener('click', e => {
    const b = e.target.closest('#pdBtn,[data-a]'); if (!b) return;
    if (b.id === 'pdBtn') { setMode(!drawMode); if (window.MMApp) MMApp.sfx('click'); return; }
    const a = b.dataset.a;
    if (a === 'p' || a === 'e') { tool = a; ui(); } else if (a === 'undo') undo(); else if (a === 'duster') wipe(); else if (a === 'clear') clear();
  });
  document.addEventListener('keydown', e => {
    if (view !== 'play' || e.ctrlKey || e.metaKey || e.altKey || (e.target.matches && e.target.matches('input,textarea,select'))) return;
    if (e.key === 'p' || e.key === 'P') { setMode(!drawMode); }
  });
  document.addEventListener('mm:view', e => {
    view = e.detail; clear(); setMode(false);
    if (view === 'play') { let seen = 0; try { seen = localStorage.getItem('mm_inktip'); localStorage.setItem('mm_inktip', '1'); } catch (x) { } if (!seen && window.MMApp) MMApp.toast('Tip: the pencil button (or the P key) lets you do rough work on the paper'); }
    ui();
  });
  document.addEventListener('mm:q', () => { clear(); });
  size(); ui();
})();
