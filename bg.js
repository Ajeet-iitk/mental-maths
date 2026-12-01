/* Mental Maths — living background: floating symbols, stars (night), pointer interaction, confetti */
(function () {
  'use strict';
  const cv = document.getElementById('bg'), c = cv.getContext('2d');
  const SYM = ['+', '−', '×', '÷', '=', 'π', '√', '∑', '%', '7', '3', '9', '12', '∞', 'x²', '24'];
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, dpr, items = [], stars = [], shoot = null, conf = [], mx = -999, my = -999, night = true, last = 0, run = true, calm = 1;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(46, Math.round(W * H / 26000));
    items = Array.from({ length: n }, () => mk(true));
    stars = Array.from({ length: Math.min(110, Math.round(W * H / 14000)) }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(.4, 1.5), p: rnd(0, 6.28), s: rnd(.5, 2) }));
  }
  function mk(any, x, y) { return { x: x ?? rnd(0, W), y: y ?? (any ? rnd(0, H) : H + 30), s: rnd(16, 46), vy: rnd(.12, .5), vx: rnd(-.1, .1), r: rnd(-.5, .5), vr: rnd(-.004, .004), t: SYM[Math.floor(Math.random() * SYM.length)], a: rnd(.06, .2), z: rnd(.3, 1) }; }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!run || document.hidden) return;
    const dt = Math.min(40, ts - last || 16); last = ts;
    c.clearRect(0, 0, W, H);
    if (night) {
      for (const s of stars) { s.p += dt * .002 * s.s; c.globalAlpha = (.35 + .65 * Math.abs(Math.sin(s.p))) * calm; c.fillStyle = '#cfd8ff'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.28); c.fill(); }
      if (!shoot && Math.random() < .002 && !reduce) shoot = { x: rnd(W * .3, W), y: rnd(0, H * .4), l: 0 };
      if (shoot) { shoot.x -= dt * .9; shoot.y += dt * .5; shoot.l += dt; const g = c.createLinearGradient(shoot.x, shoot.y, shoot.x + 90, shoot.y - 50); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'transparent'); c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(shoot.x, shoot.y); c.lineTo(shoot.x + 90, shoot.y - 50); c.stroke(); if (shoot.l > 900) shoot = null; }
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < items.length; i++) {
      const o = items[i];
      if (!reduce) {
        o.y -= o.vy * o.z * dt * .06 * calm; o.x += o.vx * dt * .06; o.r += o.vr * dt;
        const dx = o.x - mx, dy = o.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { const f = (1 - d2 / 22000) * 2.4; o.x += dx / Math.sqrt(d2 + 1) * f; o.y += dy / Math.sqrt(d2 + 1) * f; }
        if (o.y < -40) items[i] = mk(false);
      }
      c.save(); c.translate(o.x, o.y); c.rotate(o.r); c.globalAlpha = o.a * calm * (night ? 1.1 : 1.3);
      c.fillStyle = night ? '#a9b8ff' : '#5b49d6'; c.font = `700 ${o.s * o.z + 8}px "Segoe UI",sans-serif`; c.fillText(o.t, 0, 0); c.restore();
    }
    for (let i = conf.length - 1; i >= 0; i--) {
      const p = conf[i]; p.vy += .00045 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt;
      if (p.life <= 0 || p.y > H + 20) { conf.splice(i, 1); continue; }
      c.save(); c.globalAlpha = Math.min(1, p.life / 400) * (p.a || 1); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c;
      if (p.t) { c.font = `700 ${p.sz || 22}px sans-serif`; c.fillText(p.t, 0, 0); } else c.fillRect(-4, -2, 8, 4); c.restore();
    }
    c.globalAlpha = 1;
  }
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { mx = my = -999; });
  addEventListener('pointerdown', e => {
    if (e.target.closest('button,a,input,select,label,.card')) return;
    for (let i = 0; i < 5; i++) { const o = mk(false, e.clientX, e.clientY); o.vy = rnd(.5, 1.4); o.vx = rnd(-.6, .6); o.a = .35; items.push(o); }
    if (items.length > 90) items.splice(0, items.length - 90);
  });
  addEventListener('resize', size);
  window.BG = {
    setNight(n) { night = n; },
    spark(x, y, n = 1, burst) {
      if (reduce || conf.length > 260) return; const cols = ['#ff4fa3', '#22e4ff', '#ffb347', '#8d74ff'];
      for (let i = 0; i < n; i++) conf.push({ x, y, vx: rnd(-.1, .1) * (burst ? 6 : 1), vy: rnd(-.22, .03) * (burst ? 6 : 1) - (burst ? .12 : 0), r: 0, vr: rnd(-.01, .01), c: cols[(Math.random() * 4) | 0], life: burst ? rnd(500, 900) : rnd(450, 700), t: SYM[(Math.random() * SYM.length) | 0], sz: burst ? 18 : 13, a: burst ? 1 : .6 });
    },
    dim(v) { calm = v ? .45 : 1; },
    confetti(n = 70) {
      if (reduce) return;
      const cols = ['#7c5cff', '#00d4ff', '#14b86a', '#f5a524', '#ff5d8f'];
      for (let i = 0; i < n; i++) conf.push({ x: W / 2 + rnd(-60, 60), y: H * .35, vx: rnd(-.5, .5), vy: rnd(-.7, -.2), r: 0, vr: rnd(-.01, .01), c: cols[i % 5], life: rnd(1200, 2400), t: Math.random() < .25 ? SYM[Math.floor(Math.random() * 6)] : null });
    }
  };
  size(); requestAnimationFrame(frame);
})();
