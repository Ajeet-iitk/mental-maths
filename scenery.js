/* Mental Maths — living sakura scenery: swaying blossom trees on the desk (with sun / moon), a swaying sumi-e branch on the page,
   and petals that shed from the canopies on a shared wind. */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const night = () => document.documentElement.hasAttribute('data-night');
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const palette = () => night()
    ? { trunk: '#1b1412', blos: ['#c9a2b8', '#dcbfcf', '#b98aa6', '#e6d3dc', '#a8809a'], a: .85, heart: 'rgba(150,60,90,.7)' }
    : { trunk: '#3a2820', blos: ['#f6cdd5', '#fbe3e6', '#efb0bf', '#fdf0f0', '#e892a8'], a: .92, heart: 'rgba(190,70,100,.8)' };

  /* L = { b: branch ctx, f: blossom ctx, pts?: canopy sample list, off?: [x,y] } */
  function flower(c, R, x, y, r, col, pal) {
    const rot = R() * 6.28; c.fillStyle = col;
    for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68, r * .6, 0, 6.283); c.fill(); }
    c.fillStyle = pal.heart; c.beginPath(); c.arc(x, y, r * .2, 0, 6.283); c.fill();
  }
  function cluster(L, R, x, y, r, pal, big) {
    const c = L.f, n = big ? 10 : 5 + (R() * 7 | 0);
    if (L.pts && R() < .35) L.pts.push([x + L.off[0], y + L.off[1]]);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283, d = Math.sqrt(R()) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, s = (big ? 3.2 : 1.8) + R() * (big ? 4.5 : 3.2), col = pal.blos[(R() * pal.blos.length) | 0];
      c.globalAlpha = pal.a * (.55 + R() * .45);
      if (big && R() < .5) flower(c, R, px, py, s * 1.25, col, pal); else { c.fillStyle = col; c.beginPath(); c.arc(px, py, s, 0, 6.283); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  function branch(L, R, x, y, ang, len, w, depth, pal, big) {
    if (depth <= 0 || len < 4) { cluster(L, R, x, y, len * 1.5 + 8, pal, big); return; }
    const c = L.b, x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, mx = (x + x2) / 2 + (R() - .5) * len * .35, my = (y + y2) / 2 + (R() - .5) * len * .35;
    c.strokeStyle = pal.trunk; c.lineWidth = Math.max(1, w); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
    if (depth <= 3 && R() < .75) cluster(L, R, mx, my, len * .5 + 6, pal, big);
    const n = R() < .3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const da = (i - (n - 1) / 2) * .72 + (R() - .5) * .5;
      branch(L, R, x2, y2, ang + da, len * (.67 + R() * .15), w * .68, depth - 1, pal, big);
    }
  }
  function place(cv, x, y, w, h, cap) {
    const d = Math.min(devicePixelRatio || 1, cap);
    cv.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c;
  }

  /* ---- desk scenery: sky + two trees, each split into a branch layer and a blossom layer so they can sway differently ---- */
  const root = document.createElement('div'); root.id = 'scenery'; root.setAttribute('aria-hidden', 'true'); document.body.insertBefore(root, document.getElementById('bg'));
  const mkc = cls => { const c = document.createElement('canvas'); c.className = cls; root.appendChild(c); return c; };
  const sky = mkc('sky'), rB = mkc('rb'), rF = mkc('rf'), lB = mkc('lb'), lF = mkc('lf');
  let canopy = [];
  function drawDesk() {
    const W = innerWidth, H = innerHeight, N = night(), pal = palette(); canopy = [];
    /* sun disc (day) or moon (night) + mist */
    let c = place(sky, 0, 0, W, H, 1.25);
    const r = Math.min(W, H) * .11, sx = W * .2, sy = H * .3;
    if (N) { const g = c.createRadialGradient(sx, sy, r * .6, sx, sy, r * 3); g.addColorStop(0, 'rgba(233,226,201,.35)'); g.addColorStop(1, 'rgba(233,226,201,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 3, 0, 6.283); c.fill(); c.fillStyle = 'rgba(236,230,208,.92)'; c.beginPath(); c.arc(sx, sy, r * .8, 0, 6.283); c.fill(); c.fillStyle = 'rgba(190,184,160,.5)'; [[-.25, -.1, .18], [.22, .2, .12], [.05, -.3, .1]].forEach(m => { c.beginPath(); c.arc(sx + m[0] * r, sy + m[1] * r, m[2] * r, 0, 6.283); c.fill(); }); }
    else { c.fillStyle = 'rgba(181,65,45,.55)'; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); }
    const mg = c.createLinearGradient(0, H * .6, 0, H); mg.addColorStop(0, 'rgba(255,255,255,0)'); mg.addColorStop(1, N ? 'rgba(120,140,190,.12)' : 'rgba(255,255,255,.1)'); c.fillStyle = mg; c.fillRect(0, H * .6, W, H * .4);
    /* right tree (big) */
    const rx = Math.round(W * .5), rw = W - rx, bx = W * .93 - rx, by = H * 1.03;
    branch({ b: place(rB, rx, 0, rw, H, 1), f: place(rF, rx, 0, rw, H, 1), pts: canopy, off: [rx, 0] }, rng(7), bx, by, -Math.PI / 2 - .3, H * .2, Math.max(9, W * .011), 9, pal, false);
    rB.style.transformOrigin = rF.style.transformOrigin = `${bx}px ${by}px`;
    /* left tree (small) */
    const lw = Math.round(W * .42), lx = W * .035, ly = H * 1.03;
    branch({ b: place(lB, 0, 0, lw, H, 1), f: place(lF, 0, 0, lw, H, 1), pts: canopy, off: [0, 0] }, rng(19), lx, ly, -Math.PI / 2 + .22, H * .14, Math.max(7, W * .008), 8, pal, false);
    lB.style.transformOrigin = lF.style.transformOrigin = `${lx}px ${ly}px`;
  }

  /* ---- sumi-e watermark branches printed on the notebook page ---- */
  const main = document.getElementById('app'), wm = document.createElement('div'); wm.id = 'wm'; wm.setAttribute('aria-hidden', 'true'); wm.innerHTML = '<canvas class="a"></canvas><canvas class="b"></canvas>'; main.insertBefore(wm, main.firstChild);
  const wA = wm.querySelector('.a'), wB = wm.querySelector('.b');
  function drawWM() {
    const pal = palette(); pal.trunk = night() ? '#8c7e72' : '#4a382e';
    let c = fitCss(wA, 580, 430); branch({ b: c, f: c }, rng(31), 596, -14, Math.PI * .86, 150, 8, 8, pal, true);
    c = fitCss(wB, 470, 350); branch({ b: c, f: c }, rng(43), -12, 362, -Math.PI * .16, 118, 7, 7, pal, true);
  }
  function fitCss(cv, w, h) { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * d); cv.height = Math.round(h * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; }

  function all() { drawDesk(); drawWM(); }
  let tmo; addEventListener('resize', () => { clearTimeout(tmo); tmo = setTimeout(all, 160); });
  new MutationObserver(() => all()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-night', 'data-theme'] });
  all();

  /* ---- wind: shared by trees, page branches and falling petals ---- */
  let w = .12;
  const wind = t => Math.sin(t * .33) * .55 + Math.sin(t * .91 + 1.3) * .28 + Math.sin(t * .12) * .22 + .12;
  window.SakuraWind = {
    get: () => w,
    emit: () => { if (!canopy.length) return null; const p = canopy[(Math.random() * canopy.length) | 0]; return { x: p[0] + (Math.random() - .5) * 14, y: p[1] + (Math.random() - .5) * 14 }; }
  };
  if (!reduce) (function loop(ts) {
    requestAnimationFrame(loop); if (document.hidden) return;
    const t = ts / 1000; w = wind(t); const a = w * .95;
    rB.style.transform = `rotate(${a * .8}deg)`;
    rF.style.transform = `translateX(${(w * 2.6 + Math.sin(t * 2.3) * 1.3).toFixed(2)}px) rotate(${(a * .8 + Math.sin(t * 1.9) * .35).toFixed(3)}deg)`;
    lB.style.transform = `rotate(${(-a * .9).toFixed(3)}deg)`;
    lF.style.transform = `translateX(${(w * 2 + Math.sin(t * 2.1 + 1) * 1.1).toFixed(2)}px) rotate(${(-a * .9 + Math.sin(t * 1.7 + 2) * .35).toFixed(3)}deg)`;
    wA.style.transform = `rotate(${(w * .7 + Math.sin(t * 1.4) * .25).toFixed(3)}deg)`;
    wB.style.transform = `rotate(${(-w * .7 + Math.sin(t * 1.2 + 1) * .25).toFixed(3)}deg)`;
  })(0);
})();
