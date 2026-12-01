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
  function redraw() { ctx.clearRect(0, 0, W, H); strokes.forEach(s => { for (let i = 1; i < s.p.length; i++) seg(s, i); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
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
  const dock = document.createElement('div'); dock.id = 'pencilDock'; dock.hidden = true; dock.innerHTML = '<button class="btn ghost small" data-a="clear" aria-label="Clear pencil marks">Clear pencil marks</button>'; document.body.appendChild(dock);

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
    if (a === 'p' || a === 'e') { tool = a; ui(); } else if (a === 'undo') undo(); else if (a === 'clear') clear();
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
