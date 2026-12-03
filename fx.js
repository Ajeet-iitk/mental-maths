/* Mental Maths — small interaction touches: ink splash on click, papers dropping onto the desk, maths-fact ticker */
(function () {
  'use strict';
  const reduce = window.MMMotion ? MMMotion() : false;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* header gets a solid desk background only once you scroll (so the scenery shows at the top) */
  const sc = () => document.body.classList.toggle('scrolled', scrollY > 8); addEventListener('scroll', sc, { passive: true }); sc();

  /* papers drop onto the desk as they scroll into view */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .06 }) : null;
  const REV = '#v-home .card,#v-home .cat,#v-explore .ex,#v-stats .card,#v-stats .badge,#v-learn .card,#v-settings .card,#v-result .card,#v-result .resHero';
  let q = 0;
  function scan() {
    q = 0; fold();
    $$(REV).forEach(el => {
      if (el.dataset.r) return; el.dataset.r = 1; if (!io || reduce) return;
      const i = [...el.parentNode.children].indexOf(el); el.style.setProperty('--d', Math.min(i, 8) * .06 + 's'); el.classList.add('rv'); io.observe(el);
    });
  }
  /* phones: long pages fold into tappable sections so they stay short */
  const small = matchMedia('(max-width:600px)');
  function fold() {
    if (!small.matches) return;
    ['v-guide', 'v-learn', 'v-settings', 'v-stats'].forEach(id => {
      const v = document.getElementById(id); if (!v || v.hidden) return;
      [...v.querySelectorAll('.card.sec')].forEach((c, i) => {
        if (c.dataset.fold) return; const h = c.firstElementChild; if (!h || !/^H[23]$/.test(h.tagName) || c.children.length < 2) return;
        c.dataset.fold = 1; c.classList.add('foldable'); if (i > 0) c.classList.add('folded'); h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', i === 0);
        const t = () => { const on = c.classList.toggle('folded'); h.setAttribute('aria-expanded', !on); };
        h.addEventListener('click', t); h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
      });
    });
  }
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(scan); }).observe(document.getElementById('app'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  scan();

  /* ticker of facts, set in handwriting */
  const tk = document.getElementById('tk');
  if (tk) {
    const F = ['7 × 8 = <em>56</em>', '12² = <em>144</em>', '√169 = <em>13</em>', '15% of 80 = <em>12</em>', '25 × 16 = <em>400</em>', '99 × 99 = <em>9801</em>', '1/8 = <em>0.125</em>', '17 × 6 = <em>102</em>', '2¹⁰ = <em>1024</em>', '45² = <em>2025</em>', '13 × 13 = <em>169</em>', '∛512 = <em>8</em>', '11 × 11 = <em>121</em>', '3/8 = <em>37.5%</em>'];
    const row = F.map(f => f + '<b>✿</b>').join('');
    tk.innerHTML = row + row;
  }
})();
