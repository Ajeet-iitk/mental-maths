/* Mental Maths — hand-built SVG artwork for the Katana and Sumo games (no image files) */
(function () {
  'use strict';
  const seeded = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  /* ---------- katana ---------- */
  function katana(w) {
    let wrap = ''; for (let i = 0; i < 10; i++) wrap += `<path d="M${-58 + i * 7.4} 17 l3.7 -6 l3.7 6 l-3.7 6z" fill="none" stroke="#b5412d" stroke-width="1.6"/>`;
    return `<svg class="katana" viewBox="-84 0 296 36" width="${w || 220}" aria-hidden="true">
      <defs><linearGradient id="kbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9ff"/><stop offset=".55" stop-color="#b6c1d1"/><stop offset="1" stop-color="#7a8496"/></linearGradient></defs>
      <path d="M-66 24 q-10 9 -16 5" stroke="#b5412d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <rect x="-62" y="11" width="76" height="12" rx="5" fill="#1d1a22"/>${wrap}
      <ellipse cx="-28" cy="17" rx="3.6" ry="2.5" fill="#d6ad4f"/>
      <rect x="-68" y="10" width="9" height="14" rx="3" fill="#d6ad4f" stroke="#8a6a22" stroke-width=".7"/>
      <path d="M30 14 L188 9 Q200 11 208 15 L190 17 L30 21Z" fill="url(#kbl)" stroke="#5a616e" stroke-width=".6"/>
      <path d="M34 19.2 Q68 15.6 106 18.2 T188 16.2" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>
      <path d="M30 15.4 L194 11.2" stroke="#8a93a2" stroke-width=".5"/>
      <rect x="22" y="11" width="9" height="12" rx="2" fill="#d6ad4f" stroke="#8a6a22" stroke-width=".7"/>
      <ellipse cx="17" cy="17" rx="5.5" ry="13.5" fill="#2a2420" stroke="#d6ad4f" stroke-width="1.7"/><circle cx="17" cy="17" r="2.2" fill="#d6ad4f"/>
      <path class="glint" d="M60 13.6 L96 12.6 L92 15 L58 15.6Z" fill="#fff" opacity=".0"/>
    </svg>`;
  }
  function bamboo() {
    return `<svg class="bam" viewBox="0 0 64 150" width="64" height="150" aria-hidden="true">
      <defs><linearGradient id="bgr" x1="0" x2="1"><stop offset="0" stop-color="#27602f"/><stop offset=".42" stop-color="#86c96e"/><stop offset=".7" stop-color="#4c9a4f"/><stop offset="1" stop-color="#1f5129"/></linearGradient></defs>
      <rect x="23" y="0" width="18" height="150" rx="3" fill="url(#bgr)"/>
      <rect x="20" y="34" width="24" height="7" rx="3.5" fill="#2a6234"/><rect x="20" y="76" width="24" height="7" rx="3.5" fill="#2a6234"/><rect x="20" y="118" width="24" height="7" rx="3.5" fill="#2a6234"/>
      <path d="M26 3 V147" stroke="#d6f0c0" stroke-opacity=".35" stroke-width="2"/>
      <path d="M41 38 q16 -8 22 -24 q-16 2 -22 24z" fill="#6fb25f"/><path d="M23 80 q-16 -8 -22 -24 q16 2 22 24z" fill="#5da24f"/><path d="M41 122 q14 -6 20 -20 q-14 2 -20 20z" fill="#79bd68"/>
    </svg>`;
  }
  /* dusk garden behind the katana game */
  function ktScene() {
    const R = seeded(7); let stalks = '';
    for (let i = 0; i < 16; i++) {
      const left = i < 8, x = left ? 6 + i * 22 + R() * 10 : 600 - (6 + (i - 8) * 22 + R() * 10), w = 9 + R() * 7, op = .28 + R() * .3;
      stalks += `<g opacity="${op.toFixed(2)}"><rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="320" fill="#102a2a"/>` + [60, 130, 200, 270].map(y => `<rect x="${(x - 1.5).toFixed(1)}" y="${y + R() * 16}" width="${(w + 3).toFixed(1)}" height="4" fill="#0a1d1e"/>`).join('') + '</g>';
    }
    let rake = ''; for (let i = 0; i < 9; i++) rake += `<path d="M0 ${330 + i * 9} Q150 ${322 + i * 9} 300 ${330 + i * 9} T600 ${330 + i * 9}" fill="none" stroke="#6f6d7a" stroke-opacity=".35" stroke-width="1"/>`;
    return `<svg class="kt-bg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2646"/><stop offset=".45" stop-color="#6b3b5c"/><stop offset=".72" stop-color="#e08a5a"/><stop offset="1" stop-color="#f1b97a"/></linearGradient>
        <radialGradient id="sunG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7a52" stop-opacity=".95"/><stop offset=".6" stop-color="#e0553c" stop-opacity=".5"/><stop offset="1" stop-color="#e0553c" stop-opacity="0"/></radialGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#ffd9b0" stop-opacity=".45"/></linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#dusk)"/>
      <circle cx="430" cy="236" r="120" fill="url(#sunG)"/><circle cx="430" cy="236" r="46" fill="#e5533a"/>
      <path d="M-20 300 L120 240 L200 270 L260 215 L330 285 L420 250 L520 285 L640 232 L640 330 L-20 330Z" fill="#3a2f55" opacity=".8"/>
      <path d="M40 330 L235 168 Q268 138 301 168 L520 330Z" fill="#2b2a55"/><path d="M235 168 Q268 138 301 168 L286 178 L268 168 L252 182 L243 172Z" fill="#f4eef2"/>
      <rect y="250" width="600" height="90" fill="url(#mist)"/>
      ${stalks}
      <rect y="322" width="600" height="80" fill="#3a3744"/>${rake}
      <g transform="translate(60 322)"><rect x="-16" y="-12" width="32" height="10" fill="#5b5b66"/><rect x="-8" y="-44" width="16" height="32" fill="#6a6a76"/><rect x="-22" y="-58" width="44" height="14" rx="2" fill="#5b5b66"/><path d="M-26 -58 L0 -76 L26 -58Z" fill="#4a4a55"/><rect x="-4" y="-40" width="8" height="12" fill="#ffd27a"/><circle cx="0" cy="-34" r="16" fill="#ffd27a" opacity=".18"/></g>
      <g transform="translate(540 322)" opacity=".75"><rect x="-22" y="-52" width="6" height="52" fill="#a8362a"/><rect x="16" y="-52" width="6" height="52" fill="#a8362a"/><rect x="-30" y="-58" width="60" height="7" rx="2" fill="#a8362a"/><rect x="-24" y="-44" width="48" height="5" fill="#a8362a"/></g>
    </svg>`;
  }

  /* ---------- sumo ---------- */
  function rikishi(mawashi, skin, shade) {
    let strings = ''; for (let i = 0; i < 6; i++) strings += `<path d="M${-2 + i * 5} -46 L${-2 + i * 5 + (i - 2.5)} -20" stroke="${mawashi}" stroke-width="2.4" stroke-linecap="round"/>`;
    return `<g class="lean">
      <path d="M-42 0 Q-40 -26 -24 -58 L0 -58 Q2 -28 -6 0Z" fill="${skin}"/><path d="M6 0 Q8 -26 4 -58 L30 -58 Q42 -26 48 0Z" fill="${skin}"/>
      <path d="M-40 0 Q-38 -22 -26 -50" stroke="${shade}" stroke-width="2" fill="none" opacity=".5"/>
      <ellipse cx="-24" cy="1" rx="18" ry="5.5" fill="${shade}"/><ellipse cx="36" cy="1" rx="18" ry="5.5" fill="${shade}"/>
      <path d="M-10 -114 Q22 -108 54 -88" stroke="${skin}" stroke-width="17" stroke-linecap="round" fill="none"/>
      <ellipse cx="4" cy="-86" rx="44" ry="42" fill="${skin}"/><ellipse cx="-8" cy="-102" rx="22" ry="15" fill="#fff" opacity=".16"/>
      <path d="M-32 -68 Q4 -54 42 -68" fill="none" stroke="${shade}" stroke-width="2" opacity=".7"/>
      <path d="M-40 -62 Q4 -44 48 -62 L46 -46 Q4 -28 -38 -46Z" fill="${mawashi}"/>
      <path d="M-4 -46 L26 -46 L28 -20 L-2 -20Z" fill="${mawashi}" opacity=".95"/>${strings}
      <path d="M26 -116 Q52 -110 68 -94" stroke="${skin}" stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="72" cy="-92" r="10.5" fill="${skin}"/>
      <circle cx="16" cy="-140" r="20" fill="${skin}"/><circle cx="-3" cy="-139" r="4.5" fill="${shade}"/>
      <path d="M-4 -144 Q16 -170 38 -144 Q32 -156 16 -156 Q2 -156 -4 -144Z" fill="#1d1a22"/>
      <ellipse cx="25" cy="-169" rx="11" ry="5" fill="#1d1a22" transform="rotate(-20 25 -169)"/><path d="M12 -158 Q18 -166 22 -168" stroke="#1d1a22" stroke-width="5" fill="none"/>
      <path d="M22 -146 l13 -3" stroke="#3a2418" stroke-width="2.6" stroke-linecap="round"/><path d="M22 -140 q6 -3.5 12 0" stroke="#3a2418" stroke-width="2.2" fill="none"/>
      <path d="M26 -129 q5 2.4 10 0" stroke="#8a4a3a" stroke-width="2.2" fill="none"/><circle cx="31" cy="-135" r="1.6" fill="${shade}"/>
    </g>`;
  }
  function gyoji() {
    return `<g class="gyoji"><path d="M-17 0 L-12 -56 L12 -56 L17 0Z" fill="#3f5f95"/><path d="M-14 -56 L-19 -94 L19 -94 L14 -56Z" fill="#ece3cc" stroke="#9c8a6a"/><rect x="-14" y="-62" width="28" height="6" fill="#b5412d"/>
      <circle cx="0" cy="-104" r="10.5" fill="#e7b184"/><path d="M-13 -108 L0 -128 L13 -108Z" fill="#1d1a22"/><path d="M13 -88 L38 -112" stroke="#ece3cc" stroke-width="7" stroke-linecap="round"/>
      <path d="M38 -112 L44 -122" stroke="#4a3220" stroke-width="3"/><ellipse cx="46" cy="-132" rx="12" ry="15" fill="#e6d3a0" stroke="#4a3220" stroke-width="2"/><path d="M40 -138 h12 M39 -131 h14 M40 -124 h12" stroke="#4a3220" stroke-width="1.2" opacity=".5"/></g>`;
  }
  function sumoScene() {
    const R = seeded(11), cols = ['#3c2a3f', '#2a3f4f', '#4f3a2a', '#3a4a2f', '#4a2f3a']; let crowd = '';
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) { const x = 10 + i * 23 + (row % 2) * 11 + R() * 6, y = 132 + row * 15; crowd += `<g opacity="${(.5 - row * .08).toFixed(2)}"><circle cx="${x.toFixed(1)}" cy="${y}" r="7" fill="#d9a77a"/><path d="M${(x - 11).toFixed(1)} ${y + 22} Q${x.toFixed(1)} ${y + 3} ${(x + 11).toFixed(1)} ${y + 22}Z" fill="${cols[(R() * 5) | 0]}"/></g>`; }
    const tassel = (x, c) => `<line x1="${x}" y1="64" x2="${x}" y2="92" stroke="#c9a15a" stroke-width="2"/><ellipse cx="${x}" cy="102" rx="9" ry="14" fill="${c}"/><path d="M${x - 7} 112 l-3 12 M${x} 114 l0 14 M${x + 7} 112 l3 12" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
    let hatch = ''; for (let i = 0; i < 26; i++) hatch += `<ellipse cx="${(300 + 196 * Math.cos(i * .2415 + 1.2)).toFixed(1)}" cy="${(232 + 22 * Math.sin(i * .2415 + 1.2)).toFixed(1)}" rx="5" ry="5.5" fill="#e0c07a" stroke="#8a6a35" stroke-width="1.2" opacity=".0"/>`;
    return `<svg class="sumoSvg" viewBox="0 0 600 300" aria-hidden="true">
      <defs>
        <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a22"/><stop offset=".6" stop-color="#2a1d1a"/><stop offset="1" stop-color="#201512"/></linearGradient>
        <radialGradient id="clay" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#d8b988"/><stop offset="1" stop-color="#b8935e"/></radialGradient>
        <linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a7a4e"/><stop offset="1" stop-color="#6d5230"/></linearGradient>
      </defs>
      <rect width="600" height="300" fill="url(#hall)"/>
      <g opacity=".5">${[40, 120, 200, 280, 360, 440, 520].map(x => `<rect x="${x}" y="40" width="3" height="120" fill="#6b4a3a"/>`).join('')}</g>
      ${crowd}
      <path d="M0 0H600V40 L572 68 H28 L0 40Z" fill="#1d1411"/><rect x="26" y="62" width="548" height="9" fill="#5a2a46"/><path d="M26 71 H574" stroke="#c9a15a" stroke-width="2.4"/>
      ${[84, 128, 172, 216, 260, 304, 348, 392, 436, 480, 516].map(x => `<circle cx="${x}" cy="66" r="3.2" fill="#ece3cc" opacity=".8"/>`).join('')}
      ${tassel(70, '#3f8a55')}${tassel(204, '#c8402f')}${tassel(396, '#f2eee4')}${tassel(530, '#262626')}
      <path d="M62 262 L538 262 L556 280 L44 280Z" fill="url(#side)"/><path d="M44 280 H556" stroke="#4a3520" stroke-width="3"/>
      <ellipse cx="300" cy="238" rx="256" ry="36" fill="url(#side)"/><ellipse cx="300" cy="231" rx="256" ry="34" fill="url(#clay)"/>
      <ellipse cx="300" cy="232" rx="196" ry="22" fill="none" stroke="#a87d3c" stroke-width="9"/><ellipse cx="300" cy="231" rx="196" ry="22" fill="none" stroke="#e8cd8c" stroke-width="5" stroke-dasharray="3 4"/>
      <path d="M286 236h10M304 236h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(300 214) scale(.62)">${gyoji()}</g>
      <g id="rkL" class="rk" style="transform:translate(258px,236px)"><g class="fall"><g class="face">${rikishi('#2f6bb5', '#e7b184', '#c98f63')}</g></g></g>
      <g id="rkR" class="rk" style="transform:translate(342px,236px)"><g class="fall"><g transform="scale(-1,1)"><g class="face">${rikishi('#c8402f', '#dfa77c', '#bf8459')}</g></g></g></g>
      <g id="sumoFx"></g>
    </svg>`;
  }
  window.Art = { katana, bamboo, ktScene, sumoScene };
})();
