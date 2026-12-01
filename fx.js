/* Mental Maths — small interaction touches: ink splash on click, papers dropping onto the desk, maths-fact ticker */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* header gets a solid desk background only once you scroll (so the scenery shows at the top) */
  const sc = () => document.body.classList.toggle('scrolled', scrollY > 8); addEventListener('scroll', sc, { passive: true }); sc();

  /* papers drop onto the desk as they scroll into view */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .06 }) : null;
  const REV = '#v-home .card,#v-home .cat,#v-explore .ex,#v-stats .card,#v-stats .badge,#v-learn .card,#v-settings .card,#v-result .card,#v-result .resHero';
  let q = 0;
  function scan() {
    q = 0;
    $$(REV).forEach(el => {
      if (el.dataset.r) return; el.dataset.r = 1; if (!io || reduce) return;
      const i = [...el.parentNode.children].indexOf(el); el.style.setProperty('--d', Math.min(i, 8) * .06 + 's'); el.classList.add('rv'); io.observe(el);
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
