/* Mental Maths — ambient layer: petals shed from the sakura trees on the shared wind (moonlit at night), fireflies, petal-storm celebration */
(function () {
  'use strict';
  const cv = document.getElementById('bg'), c = cv.getContext('2d');
  window.MMMotion = () => { const m = document.documentElement.dataset.motion; return m === 'reduce' || (m === 'device' && matchMedia('(prefers-reduced-motion:reduce)').matches); };
  const amtF = () => Math.max(.05, (+document.documentElement.dataset.petalamt || 100) / 100); let amt = amtF();
  let reduce = MMMotion(); document.addEventListener('mm:prefs', () => { reduce = MMMotion(); if (amtF() !== amt) { amt = amtF(); size(); } });
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W, H, dpr, petals = [], flies = [], burst = [], night = true, calm = 1, mx = -999, my = -999, last = 0, wind = 0, tw = 0;
  const PINK = ['#efc6cc', '#f3d6d9', '#e8b3bb', '#f6e1e1'];
  const FALL = { spring: [PINK, '#ead7e0'], summer: [['#7fb85a', '#98cb70', '#6aa84c'], '#4f7a47'], autumn: [['#d9482c', '#e8872b', '#c5352a', '#f0b23a'], '#a85a34'], winter: [['#ffffff', '#f2f7fc', '#e3ecf6'], '#dfe8f4'] };
  const sea = () => document.documentElement.dataset.season || 'spring';

  function petal(any, x, y) {
    return { x: x ?? rnd(0, W), y: y ?? (any ? rnd(-20, H) : rnd(-60, -10)), s: rnd(6, 12), vy: rnd(.22, .55), ph: rnd(0, 6.28), sp: rnd(.7, 1.5), r: rnd(0, 6.28), vr: rnd(-.015, .015), a: rnd(.55, .9), c: (cols => cols[(Math.random() * cols.length) | 0])(FALL[sea()][0]) };
  }
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    petals = Array.from({ length: Math.round(Math.max(8, Math.min(22, Math.round(W * H / 65000))) * amt) }, () => petal(true));
    flies = Array.from({ length: Math.max(10, Math.min(26, Math.round(W * H / 55000))) }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.15, .15), vy: rnd(-.1, .1), ph: rnd(0, 6.28), sp: rnd(.5, 1.4), r: rnd(1.6, 3) }));
  }
  function drawPetal(p, alpha) {
    const s = p.s; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, .55 + .45 * Math.abs(Math.sin(p.ph))); c.globalAlpha = alpha;
    c.fillStyle = night ? FALL[sea()][1] : p.c;
    const se = sea(); if (se === 'winter') { c.beginPath(); c.arc(0, 0, s * .32, 0, 6.283); c.fill(); c.restore(); return; }
    if (se === 'autumn') { c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.5708, rr = k % 2 ? s * .45 : s * 1.05; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); return; }
    if (se === 'summer') { c.beginPath(); c.ellipse(0, 0, s * .45, s, 0, 0, 6.283); c.fill(); c.restore(); return; }
    c.beginPath(); c.moveTo(0, -s * .75);
    c.bezierCurveTo(s * .25, -s * 1.1, s, -s * .6, s * .7, s * .25); c.bezierCurveTo(s * .5, s * .85, 0, s, 0, s);
    c.bezierCurveTo(0, s, -s * .5, s * .85, -s * .7, s * .25); c.bezierCurveTo(-s, -s * .6, -s * .25, -s * 1.1, 0, -s * .75); c.fill(); c.restore();
  }
  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden || document.documentElement.dataset.petals === 'off') return;
    const dt = Math.min(40, ts - last || 16); last = ts; tw += dt * .001;
    wind = window.SakuraWind ? SakuraWind.get() : Math.sin(tw * .25) * .35 + .12;
    c.clearRect(0, 0, W, H);
    /* petals shed from the canopies; stronger wind shakes more loose */
    const energy = window.SakuraWind && SakuraWind.energy ? SakuraWind.energy() : 0;
    if (!reduce && window.SakuraWind && petals.length < (72 + Math.min(130, energy * 70)) * amt && Math.random() < (night ? .028 : .07) * amt * (1 + Math.abs(wind) * 2.6 + energy * 3) * calm * dt / 16) {
      const e = SakuraWind.emit(); if (e) { const p = petal(false, e.x, e.y); p.e = 1; p.vy = rnd(.12, .38); petals.push(p); }
    }
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      if (!reduce) {
        if (p.up) { p.y -= p.up * dt * .06; p.up *= .955; if (p.up < .02) p.up = 0; } if (p.vx) { p.x += p.vx * dt * .06; p.vx *= .965; }
        p.ph += dt * .0025 * p.sp; p.y += p.vy * dt * .06 * (calm > .5 ? 1 : .5); p.x += (Math.sin(p.ph * .8) * .5 + wind * 1.1) * dt * .05; p.r += p.vr * dt * .06;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 15000) { const f = (1 - d2 / 15000) * 3; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
        if (p.y > H + 20 || p.x > W + 40 || p.x < -60) { if (p.e) { petals.splice(i, 1); i--; continue; } petals[i] = petal(false, p.x > W + 40 || p.x < -60 ? (wind >= 0 ? -20 : W + 20) : rnd(0, W)); continue; }
      }
      drawPetal(p, p.a * (night ? .5 : .75) * calm);
    }
    if (night || sea() === 'summer') {
      for (const f of flies) {
        if (!reduce) { f.ph += dt * .002 * f.sp; f.x += f.vx * dt * .06 + Math.sin(f.ph) * .25 + wind * .15; f.y += f.vy * dt * .06 + Math.cos(f.ph * .7) * .2; if (f.x < -10) f.x = W + 10; if (f.x > W + 10) f.x = -10; if (f.y < -10) f.y = H + 10; if (f.y > H + 10) f.y = -10; }
        const a = (.25 + .75 * Math.max(0, Math.sin(f.ph * 1.7))) * calm, g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 6);
        g.addColorStop(0, `rgba(238,222,130,${a})`); g.addColorStop(.25, `rgba(220,200,100,${a * .35})`); g.addColorStop(1, 'rgba(220,200,100,0)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r * 6, 0, 6.283); c.fill();
      }
    }
    for (let i = burst.length - 1; i >= 0; i--) {
      const p = burst[i]; p.vy += .00035 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.ph += dt * .006; p.life -= dt;
      if (p.life <= 0 || p.y > H + 30) { burst.splice(i, 1); continue; }
      if (p.gold) { c.globalAlpha = Math.min(1, p.life / 400); c.fillStyle = p.c; c.fillRect(p.x, p.y, 3, 3); } else drawPetal(p, Math.min(1, p.life / 500) * .95);
    }
    c.globalAlpha = 1;
  }
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener('resize', size);
  window.BG = {
    setNight(n) { night = n; }, dim(v) { calm = v ? .35 : 1; },
    ink() { }, spark() { },
    /* petals flicked loose from a branch at (x, y) */
    burstAt(x, y, n = 1) { if (reduce) return; for (let i = 0; i < n && petals.length < 230; i++) { const p = petal(false, x + rnd(-8, 8), y + rnd(-8, 8)); p.e = 1; p.up = rnd(.3, 1.6); p.vx = rnd(-1.6, 1.6); p.vy = rnd(.12, .4); p.a = rnd(.7, .95); petals.push(p); } },
    confetti(n = 70) {
      if (reduce) return;
      for (let i = 0; i < n; i++) {
        const p = petal(false, rnd(0, W), rnd(-40, H * .3)); p.s = rnd(7, 13); p.vx = rnd(-.12, .12) + wind * .05; p.vy = rnd(.03, .2); p.life = rnd(2200, 3800); p.vr = rnd(-.006, .006); burst.push(p);
        if (i % 3 === 0) burst.push({ x: rnd(0, W), y: rnd(-20, H * .3), vx: rnd(-.05, .05), vy: rnd(.05, .18), r: 0, vr: 0, ph: 0, life: rnd(1800, 3000), gold: true, c: Math.random() < .5 ? '#d2ac5c' : '#b08d3c' });
      }
    }
  };
  size(); requestAnimationFrame(frame);
})();
