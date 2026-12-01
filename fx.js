/* Mental Maths — interaction FX: custom cursor, magnetic buttons, ripples, spotlight, text decode, scroll reveal */
(function () {
  'use strict';
  const fine = matchMedia('(pointer:fine)').matches, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mk = c => { const d = document.createElement('div'); d.className = c; return d; };
  const closest = (e, s) => (e.target && e.target.closest ? e.target.closest(s) : null);

  /* ---- custom cursor: dot + trailing ring + symbol sparks + click shockwave ---- */
  if (fine) {
    const dot = mk('cur-dot'), ring = mk('cur-ring'); document.body.append(dot, ring);
    document.documentElement.classList.add('has-cursor');
    let x = -100, y = -100, rx = -100, ry = -100, shown = false, last = 0;
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; dot.style.opacity = ring.style.opacity = 1; }
      const t = performance.now(); if (t - last > 60 && window.BG) { last = t; BG.spark(x, y, 1); }
      ring.classList.toggle('txt', !!closest(e, 'input,textarea'));
      ring.classList.toggle('hot', !!closest(e, 'a,button,select,label,.mode,.ex,[data-k]') && !closest(e, 'input'));
    }, { passive: true });
    document.addEventListener('pointerdown', e => {
      ring.classList.add('down'); const w = mk('cur-wave'); w.style.left = e.clientX + 'px'; w.style.top = e.clientY + 'px';
      document.body.appendChild(w); setTimeout(() => w.remove(), 750); if (window.BG) BG.spark(e.clientX, e.clientY, 8, true);
    });
    addEventListener('pointerup', () => ring.classList.remove('down'));
    document.documentElement.addEventListener('pointerleave', () => { dot.style.opacity = ring.style.opacity = 0; shown = false; });
    (function loop() {
      requestAnimationFrame(loop); rx += (x - rx) * .2; ry += (y - ry) * .2;
      dot.style.transform = `translate3d(${x}px,${y}px,0)`; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    })();
  }

  /* ---- spotlight on cards, magnetic buttons, hero tilt ---- */
  let mag = null;
  document.addEventListener('pointermove', e => {
    const card = closest(e, '.card');
    if (card) { const r = card.getBoundingClientRect(); card.style.setProperty('--sx', (e.clientX - r.left) + 'px'); card.style.setProperty('--sy', (e.clientY - r.top) + 'px'); }
    if (!fine || reduce) return;
    const m = closest(e, '.btn,.ibtn');
    if (mag && mag !== m) { mag.style.removeProperty('--tx'); mag.style.removeProperty('--ty'); }
    mag = m;
    if (m) { const r = m.getBoundingClientRect(); m.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px'); m.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px'); }
    const d = document.querySelector('.demoCard');
    if (d) { d.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 2).toFixed(3)); d.style.setProperty('--rx', ((e.clientY / innerHeight - .5) * 2).toFixed(3)); }
  }, { passive: true });

  /* ---- ripple on every key/button ---- */
  document.addEventListener('pointerdown', e => {
    const b = closest(e, '.btn,.keys button,.choices button,.opb button,.chipsN button,.ibtn,.fmt,.chip'); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2;
    s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 700);
  });

  /* ---- headings "decode" from maths symbols ---- */
  const G = '01+−×÷=π√∑%#<>';
  function decode(el) {
    if (reduce) return; const nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) nodes.push([n, n.nodeValue]);
    const total = nodes.reduce((a, [, t]) => a + t.length, 0), t0 = performance.now(), dur = Math.min(900, 320 + total * 16);
    (function f() {
      const p = Math.min(1, (performance.now() - t0) / dur), k = Math.floor(p * total); let i = 0;
      nodes.forEach(([nd, t]) => { nd.nodeValue = p >= 1 ? t : [...t].map(ch => { const j = i++; return j < k || ch === ' ' ? ch : G[(Math.random() * G.length) | 0]; }).join(''); });
      if (p < 1) requestAnimationFrame(f);
    })();
  }

  /* ---- scroll reveal ---- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .08 }) : null;
  const REV = '#v-home .card,#v-home .cat,#v-explore .ex,#v-stats .card,#v-stats .badge,#v-learn .card,#v-settings .card,#v-result .card,#v-result .resHero';
  let q = 0;
  function scan() {
    q = 0;
    $$('#app h1,#app h2,#app .tile b').forEach(el => { if (el.dataset.d || !el.offsetParent || el.closest('#v-play')) return; el.dataset.d = 1; decode(el); });
    $$(REV).forEach(el => {
      if (el.dataset.r) return; el.dataset.r = 1; if (!io || reduce) return;
      const i = [...el.parentNode.children].indexOf(el); el.style.setProperty('--d', Math.min(i, 8) * .05 + 's'); el.classList.add('rv'); io.observe(el);
    });
  }
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(scan); }).observe(document.getElementById('app'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  scan();

  /* ---- maths ticker ---- */
  const tk = document.getElementById('tk');
  if (tk) {
    const F = ['7 × 8 = <em>56</em>', '12² = <em>144</em>', '√169 = <em>13</em>', '15% of 80 = <em>12</em>', '25 × 16 = <em>400</em>', '99 × 99 = <em>9801</em>', '1/8 = <em>0.125</em>', '17 × 6 = <em>102</em>', '2¹⁰ = <em>1024</em>', '45² = <em>2025</em>', '13 × 13 = <em>169</em>', '∛512 = <em>8</em>', '11 × 11 = <em>121</em>', '3/8 = <em>37.5%</em>'];
    const row = F.map(f => f + '<b>◆</b>').join('');
    tk.innerHTML = row + row;
  }
})();
