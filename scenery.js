/* Mental Maths — sakura scenery: blossom trees on the desk (with sun / moon) and a sumi-e branch printed on the notebook page */
(function () {
  'use strict';
  const night = () => document.documentElement.hasAttribute('data-night');
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const palette = () => night()
    ? { trunk: '#1b1412', blos: ['#c9a2b8', '#dcbfcf', '#b98aa6', '#e6d3dc', '#a8809a'], a: .85, heart: 'rgba(150,60,90,.7)' }
    : { trunk: '#3a2820', blos: ['#f6cdd5', '#fbe3e6', '#efb0bf', '#fdf0f0', '#e892a8'], a: .92, heart: 'rgba(190,70,100,.8)' };

  function flower(c, R, x, y, r, col, pal) {
    const rot = R() * 6.28; c.fillStyle = col;
    for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * r * .68, y + Math.sin(a) * r * .68, r * .6, 0, 6.283); c.fill(); }
    c.fillStyle = pal.heart; c.beginPath(); c.arc(x, y, r * .2, 0, 6.283); c.fill();
  }
  function cluster(c, R, x, y, r, pal, big) {
    const n = big ? 10 : 5 + (R() * 7 | 0);
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283, d = Math.sqrt(R()) * r, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, s = (big ? 3.2 : 1.8) + R() * (big ? 4.5 : 3.2), col = pal.blos[(R() * pal.blos.length) | 0];
      c.globalAlpha = pal.a * (.55 + R() * .45);
      if (big && R() < .5) flower(c, R, px, py, s * 1.25, col, pal); else { c.fillStyle = col; c.beginPath(); c.arc(px, py, s, 0, 6.283); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  function branch(c, R, x, y, ang, len, w, depth, pal, big) {
    if (depth <= 0 || len < 4) { cluster(c, R, x, y, len * 1.5 + 8, pal, big); return; }
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len, mx = (x + x2) / 2 + (R() - .5) * len * .35, my = (y + y2) / 2 + (R() - .5) * len * .35;
    c.strokeStyle = pal.trunk; c.lineWidth = Math.max(1, w); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
    if (depth <= 3 && R() < .75) cluster(c, R, mx, my, len * .5 + 6, pal, big);
    const n = R() < .3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const da = (i - (n - 1) / 2) * .72 + (R() - .5) * .5;
      branch(c, R, x2, y2, ang + da, len * (.67 + R() * .15), w * .68, depth - 1, pal, big);
    }
  }
  function fit(cv, w, h, cap) { const d = Math.min(devicePixelRatio || 1, cap); cv.width = Math.round(w * d); cv.height = Math.round(h * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; }

  /* ---- desk scenery ---- */
  const scene = document.createElement('canvas'); scene.id = 'scene'; scene.setAttribute('aria-hidden', 'true'); document.body.insertBefore(scene, document.getElementById('bg'));
  function drawDesk() {
    const W = innerWidth, H = innerHeight, c = fit(scene, W, H, 1.25), pal = palette(), N = night();
    /* sun disc (day) or moon (night) */
    const r = Math.min(W, H) * .11, sx = W * .2, sy = H * .3;
    if (N) { const g = c.createRadialGradient(sx, sy, r * .6, sx, sy, r * 3); g.addColorStop(0, 'rgba(233,226,201,.35)'); g.addColorStop(1, 'rgba(233,226,201,0)'); c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 3, 0, 6.283); c.fill(); c.fillStyle = 'rgba(236,230,208,.92)'; c.beginPath(); c.arc(sx, sy, r * .8, 0, 6.283); c.fill(); c.fillStyle = 'rgba(190,184,160,.5)'; [[-.25, -.1, .18], [.22, .2, .12], [.05, -.3, .1]].forEach(m => { c.beginPath(); c.arc(sx + m[0] * r, sy + m[1] * r, m[2] * r, 0, 6.283); c.fill(); }); }
    else { c.fillStyle = 'rgba(181,65,45,.55)'; c.beginPath(); c.arc(sx, sy, r, 0, 6.283); c.fill(); }
    /* mist band */
    const mg = c.createLinearGradient(0, H * .6, 0, H); mg.addColorStop(0, 'rgba(255,255,255,0)'); mg.addColorStop(1, N ? 'rgba(120,140,190,.12)' : 'rgba(255,255,255,.1)'); c.fillStyle = mg; c.fillRect(0, H * .6, W, H * .4);
    /* big tree (right) and small tree (left) */
    c.save(); branch(c, rng(7), W * .93, H * 1.03, -Math.PI / 2 - .3, H * .2, Math.max(9, W * .011), 9, pal, false); c.restore();
    c.save(); branch(c, rng(19), W * .035, H * 1.03, -Math.PI / 2 + .22, H * .14, Math.max(7, W * .008), 8, pal, false); c.restore();
  }

  /* ---- sumi-e watermark branches printed on the notebook page ---- */
  const main = document.getElementById('app'), wm = document.createElement('div'); wm.id = 'wm'; wm.setAttribute('aria-hidden', 'true'); wm.innerHTML = '<canvas class="a"></canvas><canvas class="b"></canvas>'; main.insertBefore(wm, main.firstChild);
  function drawWM() {
    const pal = palette(); pal.trunk = night() ? '#8c7e72' : '#4a382e';
    const a = wm.querySelector('.a'), b = wm.querySelector('.b');
    let c = fit(a, 580, 430, 2); branch(c, rng(31), 596, -14, Math.PI * .86, 150, 8, 8, pal, true);
    c = fit(b, 470, 350, 2); branch(c, rng(43), -12, 362, -Math.PI * .16, 118, 7, 7, pal, true);
  }

  function all() { drawDesk(); drawWM(); }
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(all, 160); });
  new MutationObserver(() => all()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-night', 'data-theme'] });
  all();
})();
