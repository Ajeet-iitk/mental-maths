/* Mental Maths — traditional Japanese decorations in motion: paper lanterns, wind chime, koi, origami cranes, hanabi */
(function () {
  'use strict';
  const D = document, root = D.documentElement;
  const el = (h, c) => { const d = D.createElement('div'); d.className = c; d.setAttribute('aria-hidden', 'true'); d.innerHTML = h; D.body.appendChild(d); return d; };
  const lantern = (txt) => `<svg viewBox="0 0 60 120" class="ln"><path d="M30 0v14" stroke="#3a2a1c" stroke-width="2"/><rect x="18" y="12" width="24" height="7" rx="2" fill="#2d2118"/><path d="M18 19C2 36 2 78 18 96h24c16-18 16-60 0-77z" fill="#c9402c" stroke="#7a2418" stroke-width="2"/><path d="M14 40q16 6 32 0M12 58q18 7 36 0M14 76q16 6 32 0" fill="none" stroke="#7a2418" stroke-width="1.4" opacity=".6"/><rect x="18" y="96" width="24" height="7" rx="2" fill="#2d2118"/><path d="M30 103v14M25 103l-2 12M35 103l2 12" stroke="#d9b45a" stroke-width="2" stroke-linecap="round"/><text x="30" y="64" text-anchor="middle" font-size="20" font-family="serif" fill="#f6e7c4" font-weight="700">${txt}</text></svg>`;
  el(lantern('Ma'), 'dc-l dc-l1'); el(lantern('Th'), 'dc-l dc-l2');
  el(`<svg viewBox="0 0 70 130" class="fu"><path d="M35 0v18" stroke="#3a2a1c" stroke-width="2"/><path d="M8 18h54l-6 14H14z" fill="#3d4a6a" stroke="#1d2540" stroke-width="2"/><path d="M12 34c2 10 0 18 0 24h46c0-6-2-14 0-24z" fill="#8fb4c4" opacity=".75" stroke="#4a7385" stroke-width="2"/><path d="M35 58v22" stroke="#6b5a45"/><g class="cl"><path d="M35 80v18" stroke="#6b5a45"/><rect x="21" y="98" width="28" height="30" rx="2" fill="#f1e3c1" stroke="#b9a070" opacity=".95"/><text x="35" y="118" text-anchor="middle" font-size="13" font-family="serif" fill="#a63a28">Ma</text></g></svg>`, 'dc-fu');
  /* summer festival: a string of chochin lanterns across the top */
  el('<svg viewBox="0 0 600 60" preserveAspectRatio="none"><path d="M0 6Q150 34 300 14T600 6" fill="none" stroke="#3a2a1c" stroke-width="2"/>' + Array.from({ length: 9 }, (_, i) => { const x = 30 + i * 67, y = 14 + 14 * Math.sin(i * .8 + .5); return `<g class="fl" style="animation-delay:${-i * .4}s"><rect x="${x - 4}" y="${y}" width="8" height="3" fill="#2d2118"/><ellipse cx="${x}" cy="${y + 13}" rx="9" ry="11" fill="${i % 2 ? '#e8a23a' : '#c9402c'}" stroke="#6e2418"/><path d="M${x - 8} ${y + 10}q8 3 16 0M${x - 8} ${y + 16}q8 3 16 0" stroke="#6e2418" stroke-width=".7" fill="none"/></g>`; }).join('') + '</svg>', 'dc-fest');
  /* winter: a stone garden lantern (ishidoro) with a snow cap and a warm glow */
  el('<svg viewBox="0 0 90 130"><path d="M43 126h4M30 126h30l-4-22H34z" fill="#8a8d92" stroke="#4d5056" stroke-width="2"/><rect x="38" y="70" width="14" height="36" fill="#9a9da2" stroke="#4d5056" stroke-width="2"/><path d="M22 70h46l-4-10H26z" fill="#8a8d92" stroke="#4d5056" stroke-width="2"/><rect x="30" y="38" width="30" height="22" fill="#ffd77a" stroke="#4d5056" stroke-width="3" class="gl"/><path d="M45 38v22M30 49h30" stroke="#4d5056" stroke-width="2"/><path d="M12 38Q45 6 78 38z" fill="#8a8d92" stroke="#4d5056" stroke-width="2"/><path d="M16 36Q45 10 74 36Q60 28 45 27Q30 28 16 36z" fill="#fff"/><circle cx="45" cy="10" r="4" fill="#9a9da2" stroke="#4d5056"/><path d="M40 8Q45 -2 50 8z" fill="#fff"/></svg>', 'dc-ishi');
  const fills = [['#e8643a', '#f2ede0', '#e8643a'], ['#f2ede0', '#e8643a', '#2c2c34'], ['#d9a441', '#f2ede0', '#e8643a']];
  el(fills.map((f, i) => `<svg viewBox="0 0 120 50" class="ki k${i}"><path class="tl" d="M18 25C6 14 0 12 0 6c8 2 14 6 22 16 0 4 0 4 0 6C14 36 6 40 0 46c0-6 6-8 18-21z" fill="${f[0]}"/><path d="M14 25C34 6 76 4 104 22c6 3 6 3 0 6C76 46 34 44 14 25z" fill="${f[1]}" stroke="rgba(0,0,0,.18)"/><path d="M40 14c10-2 18 4 20 10-8 6-18 6-26 2 0-5 2-9 6-12z" fill="${f[2]}" opacity=".85"/><circle cx="100" cy="21" r="2" fill="#222"/></svg>`).join(''), 'dc-koi');
  const crane = '<svg viewBox="0 0 60 40"><path d="M2 20L30 4l8 14 20-6-18 20-10-6-6 12-4-12z" fill="#f6efe0" stroke="#b7a98a" stroke-width="1.5"/><path d="M30 4l8 14-18 4z" fill="#e8c9b0"/></svg>';
  function flyCrane() {
    if (root.dataset.deco === 'off' || root.dataset.motion === 'reduce' || D.hidden) return;
    const c = D.createElement('div'); c.className = 'dc-crane'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = crane;
    c.style.top = (8 + Math.random() * 40) + 'vh'; c.style.animationDuration = (16 + Math.random() * 8) + 's'; D.body.appendChild(c); setTimeout(() => c.remove(), 26000);
  }
  setInterval(() => { if (root.dataset.season === 'summer' && !D.hidden) window.Hanabi.show(3); }, 45000); setTimeout(() => { if (root.dataset.season === 'summer') window.Hanabi.show(3); }, 4000);
  setTimeout(flyCrane, 6000); setInterval(flyCrane, 32000);
  /* hanabi: fireworks for good rounds */
  const cv = D.createElement('canvas'); cv.id = 'hanabi'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv); const g = cv.getContext('2d'); let ps = [], raf = 0;
  function size() { cv.width = innerWidth; cv.height = innerHeight; } size(); addEventListener('resize', size);
  function loop() {
    g.clearRect(0, 0, cv.width, cv.height); ps = ps.filter(p => p.l > 0);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .985; p.l -= 1; g.globalAlpha = Math.max(0, p.l / p.m); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); });
    g.globalAlpha = 1; raf = ps.length ? requestAnimationFrame(loop) : 0;
  }
  function burst(x, y) { const col = ['#ff6a4a', '#ffd25a', '#ff9ac0', '#9be0ff', '#ffffff'][Math.floor(Math.random() * 5)]; for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, s = 2 + Math.random() * 2.6, m = 55 + Math.random() * 25; ps.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: m, m, r: 1.6 + Math.random() * 1.4, c: col }); } if (!raf) raf = requestAnimationFrame(loop); }
  window.Hanabi = { show(n) { if (root.dataset.deco === 'off' || root.dataset.motion === 'reduce') return; n = n || 4; for (let i = 0; i < n; i++) setTimeout(() => burst(innerWidth * (.15 + Math.random() * .7), innerHeight * (.12 + Math.random() * .35)), i * 330); } };
  D.addEventListener('mm:win', () => window.Hanabi.show(5));
})();
