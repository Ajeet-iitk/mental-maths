/* Mental Maths — living sakura scenery: swaying blossom trees on the desk (with sun / moon), a swaying sumi-e branch on the page,
   and petals that shed from the canopies on a shared wind. */
(function () {
  'use strict';
  let reduce = window.MMMotion ? MMMotion() : matchMedia('(prefers-reduced-motion:reduce)').matches; document.addEventListener('mm:prefs', () => { reduce = window.MMMotion ? MMMotion() : reduce; });
  const night = () => document.documentElement.hasAttribute('data-night');
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const season = () => document.documentElement.dataset.season || 'spring';
  const PAL = {
    spring: [{ trunk: '#3a2820', blos: ['#f6cdd5', '#fbe3e6', '#efb0bf', '#fdf0f0', '#e892a8'], a: .92, heart: 'rgba(190,70,100,.8)' }, { trunk: '#1b1412', blos: ['#c9a2b8', '#dcbfcf', '#b98aa6', '#e6d3dc', '#a8809a'], a: .85, heart: 'rgba(150,60,90,.7)' }],
    summer: [{ trunk: '#3a2d22', blos: ['#6fae52', '#86c264', '#58993f', '#9ad276', '#468a38'], a: .93, heart: 'rgba(40,90,40,.7)' }, { trunk: '#1b1612', blos: ['#46703f', '#58854a', '#3a6034', '#6a9a58', '#2f5230'], a: .9, heart: 'rgba(20,50,25,.7)' }],
    autumn: [{ trunk: '#3a2820', blos: ['#d9482c', '#e8872b', '#c5352a', '#f0b23a', '#b8451f'], a: .94, heart: 'rgba(120,30,20,.7)' }, { trunk: '#1b1412', blos: ['#a3472f', '#b8702c', '#8e3427', '#c0902f', '#7d3a20'], a: .88, heart: 'rgba(80,20,15,.7)' }],
    winter: [{ trunk: '#3b2f2a', blos: ['#ffffff', '#eef4fa', '#dbe6f1', '#f7fbff'], a: .62, heart: 'rgba(200,215,235,.0)' }, { trunk: '#1d1816', blos: ['#cfd9e8', '#b8c6da', '#dfe7f2'], a: .5, heart: 'rgba(160,180,210,.0)' }]
  };
  const palette = () => PAL[season()][night() ? 1 : 0];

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
  const wmPts = { a: [], b: [] };
  function drawWM() {
    wmPts.a = []; wmPts.b = [];
    const pal = palette(); pal.trunk = night() ? '#8c7e72' : '#4a382e';
    let c = fitCss(wA, 580, 430); branch({ b: c, f: c, pts: wmPts.a, off: [0, 0] }, rng(31), 596, -14, Math.PI * .86, 150, 8, 8, pal, true);
    c = fitCss(wB, 470, 350); branch({ b: c, f: c, pts: wmPts.b, off: [0, 0] }, rng(43), -12, 362, -Math.PI * .16, 118, 7, 7, pal, true);
  }
  function fitCss(cv, w, h) { const d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * d); cv.height = Math.round(h * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; }

  /* ---- home-screen scene for phones (the desk trees are hidden behind the page there) ---- */
  const homeEl = document.getElementById('v-home'), ht = document.createElement('div'); ht.className = 'homeTree'; ht.setAttribute('aria-hidden', 'true');
  ht.innerHTML = '<canvas class="hs"></canvas><canvas class="hb"></canvas><canvas class="hf"></canvas>'; homeEl.insertBefore(ht, homeEl.firstChild);
  const hS = ht.querySelector('.hs'), hB = ht.querySelector('.hb'), hF = ht.querySelector('.hf'), homePts = [];
  function drawHomeTree() {
    const W = ht.clientWidth, H = ht.clientHeight; if (!W || !H) return;
    const N = night(), pal = palette(); homePts.length = 0;
    let c = place(hS, 0, 0, W, H, 1.5);
    const sx = W * .8, sy = H * .3, r = W * .085;
    if (N) { const g = c.createRadialGradient(sx, sy, r * .5, sx, sy, r * 3); g.addColorStop(0, 'rgba(233,226,201,.4)'); g.addColorStop(1, 'rgba(233,226,201,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 3, 0, 6.283); c.fill(); c.fillStyle = 'rgba(238,232,210,.95)'; c.beginPath(); c.arc(sx, sy, r * .8, 0, 6.283); c.fill(); }
    else { const g = c.createRadialGradient(sx, sy, r * .6, sx, sy, r * 2.6); g.addColorStop(0, 'rgba(224,85,60,.28)'); g.addColorStop(1, 'rgba(224,85,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 2.6, 0, 6.283); c.fill(); c.fillStyle = 'rgba(214,72,48,.78)'; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); }
    /* Mount Fuji with a snow cap and mist, behind the hills */
    const fj = N ? ['rgba(40,52,92,.7)', 'rgba(210,220,240,.75)'] : ['rgba(88,106,150,.55)', 'rgba(255,255,255,.85)'];
    c.fillStyle = fj[0]; c.beginPath(); c.moveTo(W * .28, H * .84); c.quadraticCurveTo(W * .5, H * .72, W * .6, H * .4); c.lineTo(W * .64, H * .4); c.quadraticCurveTo(W * .76, H * .72, W * 1.02, H * .84); c.fill();
    c.fillStyle = fj[1]; c.beginPath(); c.moveTo(W * .6, H * .4); c.lineTo(W * .64, H * .4); c.lineTo(W * .685, H * .53); c.lineTo(W * .655, H * .5); c.lineTo(W * .63, H * .56); c.lineTo(W * .6, H * .5); c.lineTo(W * .57, H * .55); c.lineTo(W * .575, H * .52); c.closePath(); c.fill();
    const mg = c.createLinearGradient(0, H * .66, 0, H * .86); mg.addColorStop(0, 'rgba(255,255,255,0)'); mg.addColorStop(1, N ? 'rgba(120,140,190,.25)' : 'rgba(255,255,255,.6)'); c.fillStyle = mg; c.fillRect(0, H * .66, W, H * .2);
    const hg = c.createLinearGradient(0, H * .65, 0, H); hg.addColorStop(0, N ? 'rgba(20,28,52,.6)' : 'rgba(90,105,150,.26)'); hg.addColorStop(1, N ? 'rgba(20,28,52,0)' : 'rgba(90,105,150,0)'); c.fillStyle = hg; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .78); c.quadraticCurveTo(W * .25, H * .66, W * .5, H * .82); c.quadraticCurveTo(W * .78, H * .68, W, H * .8); c.lineTo(W, H); c.fill();
    const tx = W * .14, ty = H * .94, th = H * .2; c.strokeStyle = N ? 'rgba(190,80,64,.7)' : 'rgba(181,65,45,.85)'; c.fillStyle = c.strokeStyle; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - th * .5, ty); c.lineTo(tx - th * .5, ty - th); c.moveTo(tx + th * .5, ty); c.lineTo(tx + th * .5, ty - th); c.stroke(); c.fillRect(tx - th * .72, ty - th * 1.08, th * 1.44, th * .12); c.fillRect(tx - th * .6, ty - th * .82, th * 1.2, th * .08);
    const L = { b: place(hB, 0, 0, W, H, 1.5), f: place(hF, 0, 0, W, H, 1.5), pts: homePts, off: [0, 0] };
    branch(L, rng(23), W * .3, H * 1.04, -Math.PI / 2 + .26, H * .21, Math.max(8, W * .024), 9, pal, false);
    branch(L, rng(37), W * .92, H * 1.04, -Math.PI / 2 - .34, H * .15, Math.max(6, W * .016), 8, pal, false);
    branch(L, rng(51), W * .74, -H * .03, Math.PI / 2 + .35, H * .12, Math.max(4, W * .011), 6, pal, false);
    hB.style.transformOrigin = hF.style.transformOrigin = `${W * .3}px ${H * 1.04}px`;
  }
  function all() { drawDesk(); drawWM(); drawHomeTree(); }
  let lastSeason = season(); document.addEventListener('mm:prefs', () => { if (season() !== lastSeason) { lastSeason = season(); all(); } });
  let tmo; addEventListener('resize', () => { clearTimeout(tmo); tmo = setTimeout(all, 160); });
  new MutationObserver(() => all()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-night', 'data-theme'] });
  all();

  /* ---- wind + disturbance: trees are springs; fast cursor / finger sweeps, clicks and phone shakes set them swinging ---- */
  let w = .12; const sp = { x: 0, v: 0 };
  const wind = t => Math.sin(t * .33) * .55 + Math.sin(t * .91 + 1.3) * .28 + Math.sin(t * .12) * .22 + .12;
  const gust = s => { sp.v = Math.max(-40, Math.min(40, sp.v + s * 5)); };
  const bgBurst = (x, y, n) => { if (window.BG && BG.burstAt) BG.burstAt(x, y, n); };
  /* canopy spots that are actually visible (not hidden behind the notebook page) */
  function visiblePoints() {
    const out = [], mr = main.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    for (const p of canopy) { if (p[0] > mr.left && p[0] < mr.right && p[1] > mr.top && p[1] < mr.bottom) continue; if (p[0] < -20 || p[0] > W + 20 || p[1] < -20 || p[1] > H + 20) continue; out.push(p); }
    if (ht.clientWidth && getComputedStyle(ht).display !== 'none') { const r = hB.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H) homePts.forEach(p => { const x = r.left + p[0] * r.width / ht.clientWidth, y = r.top + p[1] * r.height / ht.clientHeight; if (x > 0 && x < W && y > 0 && y < H) out.push([x, y]); }); }
    [[wA, wmPts.a, 580, 430], [wB, wmPts.b, 470, 350]].forEach(([cv, pts, cw, ch]) => {
      const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
      pts.forEach(p => { const x = r.left + p[0] * r.width / cw, y = r.top + p[1] * r.height / ch; if (x > 0 && x < W && y > 0 && y < H) out.push([x, y]); });
    });
    return out;
  }
  function storm(n) {
    const pts = visiblePoints();
    for (let i = 0; i < n; i++) { if (pts.length && Math.random() < .85) { const p = pts[(Math.random() * pts.length) | 0]; bgBurst(p[0] + (Math.random() - .5) * 24, p[1] + (Math.random() - .5) * 24, 1); } else bgBurst(Math.random() * innerWidth, -10, 1); }
  }
  function shake(s) {
    gust((Math.random() < .5 ? -1 : 1) * s * 1.5); storm(Math.round(28 + s * 24));
    try { if (navigator.vibrate && (!window.MMApp || MMApp.D().settings.haptic)) navigator.vibrate([30, 40, 30]); } catch (e) { }
  }
  let lx = 0, ly = 0, lt = 0, lastBurst = 0;
  addEventListener('pointermove', e => {
    const dt = e.timeStamp - lt; if (dt < 12) return;
    const dx = e.clientX - lx, dy = e.clientY - ly, spd = Math.hypot(dx, dy) / dt; lx = e.clientX; ly = e.clientY; lt = e.timeStamp;
    if (spd < .8 || e.timeStamp - lastBurst < 45) return;
    const near = visiblePoints().filter(p => Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 85); if (!near.length) return;
    lastBurst = e.timeStamp; gust(Math.sign(dx || 1) * Math.min(.9, spd * .25));
    for (let i = 0; i < Math.min(3, near.length); i++) { const p = near[(Math.random() * near.length) | 0]; bgBurst(p[0], p[1], spd > 2 ? 2 : 1); }
  }, { passive: true });
  addEventListener('pointerdown', e => {
    const near = visiblePoints().filter(p => Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 65); if (!near.length) return;
    gust(Math.random() < .5 ? -2.4 : 2.4); for (let i = 0; i < 9; i++) { const p = near[(Math.random() * near.length) | 0]; bgBurst(p[0], p[1], 1); }
  });
  /* phone shake (accelerometer). iOS asks permission, which must come from a tap. */
  let lastShake = 0, ax = 0, ay = 0, az = 0, have = false;
  function onMotion(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    if (have) { const d = Math.abs(a.x - ax) + Math.abs(a.y - ay) + Math.abs(a.z - az); if (d > 30 && performance.now() - lastShake > 1100) { lastShake = performance.now(); shake(Math.min(3, d / 25)); } }
    ax = a.x; ay = a.y; az = a.z; have = true;
  }
  if (typeof DeviceMotionEvent !== 'undefined') {
    addEventListener('devicemotion', onMotion);
    if (typeof DeviceMotionEvent.requestPermission === 'function') document.addEventListener('pointerup', function ask() { document.removeEventListener('pointerup', ask); try { DeviceMotionEvent.requestPermission().then(r => { if (r === 'granted') addEventListener('devicemotion', onMotion); }).catch(() => { }); } catch (e) { } });
  }
  try { if (matchMedia('(pointer:coarse)').matches && !localStorage.getItem('mm_shake')) { localStorage.setItem('mm_shake', '1'); setTimeout(() => { if (window.MMApp) MMApp.toast('Tip: shake your phone to shake the cherry blossoms'); }, 5000); } } catch (e) { }

  window.SakuraWind = {
    get: () => w + sp.x * .12,
    energy: () => Math.min(3, Math.abs(sp.x) * .5 + Math.abs(sp.v) * .1),
    emit: () => { if (!canopy.length) return null; const p = canopy[(Math.random() * canopy.length) | 0]; return { x: p[0] + (Math.random() - .5) * 14, y: p[1] + (Math.random() - .5) * 14 }; },
    gust, shake, storm
  };
  let last = 0;
  (function loop(ts) {
    requestAnimationFrame(loop); if (document.hidden || document.documentElement.dataset.trees === 'off') { last = ts; return; }
    if (reduce) { [rB, rF, lB, lF, wA, wB, hB, hF].forEach(e => { if (e.style.transform) e.style.transform = ''; }); last = ts; return; }
    const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
    sp.v += (-16 * sp.x - 2.2 * sp.v) * dt; sp.x += sp.v * dt;
    const t = ts / 1000; w = wind(t); const a = w * .95 + sp.x, f = (n, d) => n.toFixed(d);
    rB.style.transform = `rotate(${f(a * .8, 3)}deg)`;
    rF.style.transform = `translateX(${f(w * 2.6 + Math.sin(t * 2.3) * 1.3 + sp.x * 2.4, 2)}px) rotate(${f(a * 1.05 + Math.sin(t * 1.9) * .35, 3)}deg)`;
    lB.style.transform = `rotate(${f(-w * .95 * .9 + sp.x * .9, 3)}deg)`;
    lF.style.transform = `translateX(${f(w * 2 + Math.sin(t * 2.1 + 1) * 1.1 + sp.x * 2, 2)}px) rotate(${f(-w * .95 * .9 + sp.x * 1.15 + Math.sin(t * 1.7 + 2) * .35, 3)}deg)`;
    hB.style.transform = `rotate(${f(a * .85, 3)}deg)`;
    hF.style.transform = `translateX(${f(w * 2.2 + Math.sin(t * 2.2 + .5) * 1.1 + sp.x * 2, 2)}px) rotate(${f(a * 1.1 + Math.sin(t * 1.8) * .4, 3)}deg)`;
    wA.style.transform = `rotate(${f(w * .7 + Math.sin(t * 1.4) * .25 + sp.x * 1.1, 3)}deg)`;
    wB.style.transform = `rotate(${f(-w * .7 + Math.sin(t * 1.2 + 1) * .25 + sp.x * 1.1, 3)}deg)`;
  })(0);
})();
