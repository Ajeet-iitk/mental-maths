/* Mental Maths — question generators (pure logic, no DOM). Works in browser and Node. */
(function (root) {
  'use strict';
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dig = d => R(d === 1 ? 1 : Math.pow(10, d - 1), Math.pow(10, d) - 1);
  const sg = n => (n < 0 ? '−' + (-n) : String(n));
  const term = n => (n < 0 ? '− ' + (-n) : '+ ' + n);
  const ev = s => Function('"use strict";return (' + s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-') + ')')();

  /* ---------- Add & subtract ---------- */
  function add(L) {
    const D = [null, [1, 1], [2, 1], [2, 2], [2, 2, 2], [3, 2], [3, 3], [3, 3, 2], [4, 3], [3, 3, 3], [4, 4, 3]][L];
    for (;;) {
      const ds = shuffle(D), t = ds.map(dig);
      const s = ds.map((_, i) => (i ? (Math.random() < .5 ? -1 : 1) : 1));
      let v = 0; t.forEach((x, i) => (v += s[i] * x));
      if (L < 8 && v < 0) continue;
      const prompt = t.map((x, i) => (i ? (s[i] < 0 ? '− ' : '+ ') + x : x)).join(' ');
      return { prompt, answer: v, neg: L >= 8 };
    }
  }
  /* ---------- Multiplication ---------- */
  function mul(L) {
    const G = [null, [[2, 5], [2, 9]], [[2, 9], [2, 9]], [[2, 12], [2, 12]], [[11, 20], [2, 9]], [[11, 19], [11, 19]],
      [[12, 99], [3, 9]], [[12, 60], [12, 99]], [[100, 999], [3, 9]], [[100, 999], [11, 99]], [[100, 400], [100, 300]]][L];
    let a = R(...G[0]), b = R(...G[1]);
    if (Math.random() < .5) [a, b] = [b, a];
    return { prompt: `${a} × ${b}`, answer: a * b };
  }
  /* ---------- Division ---------- */
  function div(L) {
    const G = [null, [[2, 5], [2, 9]], [[2, 9], [2, 9]], [[2, 12], [2, 12]], [[2, 9], [11, 30]], [[2, 9], [30, 150]],
      [[11, 25], [5, 20]], [[3, 9], [100, 999]], [[12, 40], [12, 60]], [[12, 99], [20, 99]]][L];
    if (L === 10) {
      const b = 2 * R(2, 15), k = R(5, 60), a = b * k + b / 2;
      return { prompt: `${a} ÷ ${b}`, answer: k + .5, dec: true, tol: .01 };
    }
    const b = R(...G[0]), q = R(...G[1]);
    return { prompt: `${b * q} ÷ ${b}`, answer: q };
  }
  /* ---------- Order of operations ---------- */
  function mix(L) {
    const r = (a, b) => R(a, b);
    let s;
    switch (L) {
      case 1: s = `${r(1, 9)} + ${r(2, 9)} × ${r(2, 9)}`; break;
      case 2: s = `${r(30, 90)} − ${r(2, 9)} × ${r(2, 9)}`; break;
      case 3: s = `${r(2, 9)} × ${r(2, 9)} + ${r(2, 9)} × ${r(2, 9)}`; break;
      case 4: s = `${r(3, 12)} × ${r(3, 12)} − ${r(5, 40)} + ${r(5, 40)}`; break;
      case 5: s = `(${r(2, 20)} + ${r(2, 20)}) × ${r(2, 9)}`; break;
      case 6: s = `(${r(20, 60)} − ${r(2, 19)}) × ${r(2, 9)} + ${r(2, 30)}`; break;
      case 7: { const d = r(2, 15); s = `(${r(5, 30)} + ${r(2, 30)}) × (${d + r(1, 15)} − ${d})`; break; }
      case 8: s = `${r(5, 15)} × ${r(5, 15)} + ${r(5, 15)} × ${r(5, 15)} − ${r(10, 99)}`; break;
      case 9: s = `(${r(5, 25)} + ${r(5, 25)}) × (${r(5, 25)} + ${r(5, 25)}) − ${r(10, 200)}`; break;
      default: s = `${r(5, 20)} × (${r(5, 20)} + ${r(5, 20)}) − ${r(3, 15)} × (${r(10, 30)} − ${r(2, 9)})`;
    }
    const v = ev(s);
    return { prompt: s, answer: v, neg: v < 0 };
  }
  /* ---------- Squares, cubes, roots ---------- */
  function sq(L) {
    const T = [null, [['sq', 2, 12]], [['sq', 13, 20]], [['sq', 21, 30], ['cube', 2, 5]], [['sqrt', 2, 20], ['sq', 2, 20]],
      [['sq5']], [['cube', 2, 10], ['sqrt', 11, 30]], [['sq', 31, 50], ['cbrt', 2, 10]], [['sq', 51, 99]],
      [['sqrt', 21, 50], ['cbrt', 2, 12], ['sq', 31, 60]], [['sq', 2, 120], ['cube', 6, 15], ['sqrt', 2, 60], ['cbrt', 2, 15]]][L];
    const [t, lo, hi] = pick(T);
    if (t === 'sq5') { const n = 5 + 10 * R(1, 9); return { prompt: `${n}²`, answer: n * n }; }
    const n = R(lo, hi);
    if (t === 'sq') return { prompt: `${n}²`, answer: n * n };
    if (t === 'cube') return { prompt: `${n}³`, answer: n ** 3 };
    if (t === 'sqrt') return { prompt: `√${n * n}`, answer: n };
    return { prompt: `∛${n ** 3}`, answer: n };
  }
  /* ---------- Fractions, decimals, percentages ---------- */
  function frac(L) {
    const r = R;
    switch (L) {
      case 1: { const p = pick([50, 10]), n = r(1, 50) * 20; return { prompt: `${p}% of ${n}`, answer: p * n / 100 }; }
      case 2: { const p = pick([25, 20, 10, 5, 75]), n = r(1, 30) * 20; return { prompt: `${p}% of ${n}`, answer: p * n / 100 }; }
      case 3: { const [n, d] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [1, 10], [3, 10]]); return { prompt: `${n}/${d} as a decimal`, answer: n / d, dec: true, tol: .001 }; }
      case 4: { if (Math.random() < .5) { const x = r(1, 99); return { prompt: `${x / 100} as a percentage`, answer: x, dec: true, tol: .01 }; } const [n, d] = pick([[7, 20], [3, 25], [9, 20], [11, 25], [13, 50], [3, 8], [5, 8], [7, 10]]); return { prompt: `${n}/${d} as a percentage`, answer: n / d * 100, dec: true, tol: .01 }; }
      case 5: { const p = 5 * r(1, 19), n = r(1, 40) * 20; return { prompt: `${p}% of ${n}`, answer: p * n / 100 }; }
      case 6: { let p; do p = r(1, 99); while (p % 5 === 0); const n = r(1, 20) * 100; return { prompt: `${p}% of ${n}`, answer: p * n / 100 }; }
      case 7: { const ds = [2, 4, 5, 8, 10]; const b = pick(ds), d = pick(ds), a = r(1, b - 1), c = r(1, d - 1); return { prompt: `${a}/${b} + ${c}/${d} (as a decimal)`, answer: a / b + c / d, dec: true, tol: .001 }; }
      case 8: { const p = pick([5, 10, 15, 20, 25, 30, 40, 50]), x = r(2, 30) * 20, up = Math.random() < .5, y = x * (up ? 1 + p / 100 : 1 - p / 100); return { prompt: `A price goes from ${x} to ${y}. What is the % ${up ? 'increase' : 'decrease'}?`, answer: p, dec: true, tol: .01, long: true }; }
      case 9: { const p = pick([12.5, 37.5, 62.5, 87.5, 2.5]), n = r(1, 25) * 80; return { prompt: `${p}% of ${n}`, answer: p * n / 100 }; }
      default: { const p = pick([10, 20, 25, 30, 40, 50]), x = r(2, 30) * 20, y = x * (1 - p / 100); return { prompt: `After a ${p}% discount the price is ${y}. What was the original price?`, answer: x, long: true }; }
    }
  }
  /* ---------- Trick trainer ---------- */
  const TRICKS = [
    { min: 1, name: '× 11', tip: 'Two-digit × 11: add the two digits and put the sum in the middle (carry if it reaches 10). 54 × 11 → 5 · (5+4) · 4 = 594.', gen() { const n = R(12, 99); return { prompt: `${n} × 11`, answer: n * 11 }; } },
    { min: 1, name: '× 5', tip: 'Halve the number, then × 10. 68 × 5 → 34 → 340.', gen() { const n = R(12, 198); return { prompt: `${n} × 5`, answer: n * 5 }; } },
    { min: 2, name: '× 9', tip: '× 10 minus the number. 47 × 9 → 470 − 47 = 423.', gen() { const n = R(12, 99); return { prompt: `${n} × 9`, answer: n * 9 }; } },
    { min: 3, name: '× 25', tip: 'Divide by 4, then × 100. 36 × 25 → 9 → 900.', gen() { const n = 4 * R(3, 60); return { prompt: `${n} × 25`, answer: n * 25 }; } },
    { min: 4, name: 'Squares ending in 5', tip: 'For n5²: n × (n+1), then write 25. 35² → 3×4 = 12 → 1225.', gen() { const n = 5 + 10 * R(1, 19); return { prompt: `${n}²`, answer: n * n }; } },
    { min: 5, name: 'Near 100', tip: 'Both below 100: find the gaps (96→4, 97→3). Cross-subtract 96−3 = 93, then multiply gaps 4×3 = 12 → 9312.', gen() { const a = R(88, 99), b = R(88, 99); return { prompt: `${a} × ${b}`, answer: a * b }; } },
    { min: 6, name: 'Difference of squares', tip: '(m−k)(m+k) = m² − k². 47 × 53 = 50² − 3² = 2500 − 9 = 2491.', gen() { const m = 10 * R(2, 9), k = R(1, 6); return { prompt: `${m - k} × ${m + k}`, answer: m * m - k * k }; } },
    { min: 7, name: '× 99 and × 101', tip: '× 99 = × 100 − the number; × 101 = × 100 + the number. 37 × 99 = 3700 − 37 = 3663.', gen() { const n = R(12, 99), k = pick([99, 101]); return { prompt: `${n} × ${k}`, answer: n * k }; } },
    { min: 8, name: 'Squares near 50', tip: '(50+d)² = 2500 + 100d + d². 53² = 2500 + 300 + 9 = 2809. Works for negative d too.', gen() { const n = R(41, 59); return { prompt: `${n}²`, answer: n * n }; } },
    { min: 9, name: 'Split & square', tip: '(a+b)² = a² + 2ab + b². 67² = 3600 + 840 + 49 = 4489.', gen() { let n; do n = R(61, 99); while (n % 10 === 5 || n % 10 === 0); return { prompt: `${n}²`, answer: n * n }; } },
    { min: 10, name: '× 15', tip: '× 10, plus half of that. 46 × 15 → 460 + 230 = 690.', gen() { const n = R(24, 398); return { prompt: `${n} × 15`, answer: n * 15 }; } }
  ];
  function trick(L) {
    const av = TRICKS.filter(t => t.min <= L);
    const t = Math.random() < .6 ? av[av.length - 1 - (Math.random() < .5 && av.length > 1 ? 1 : 0)] : pick(av);
    const q = t.gen(); q.tip = `<b>${t.name}.</b> ${t.tip}`; q.explain = t.tip; return q;
  }
  /* ---------- Estimation ---------- */
  function est(L) {
    const pct = [null, 25, 20, 15, 12, 10, 8, 7, 6, 5, 4][L];
    let a, b, op;
    if (L <= 3) { a = R(12, 99); b = R(12, 99); op = '×'; }
    else if (L <= 5) { a = R(110, 999); b = R(12, 99); op = '×'; }
    else if (L <= 7) { a = R(110, 999); b = R(110, 999); op = '×'; }
    else if (L <= 9) { a = R(1000, 9999); b = R(12, 99); op = '÷'; }
    else { op = pick(['×', '÷', '+']); if (op === '+') { a = R(10000, 99999); b = R(10000, 99999); } else if (op === '×') { a = R(110, 999); b = R(110, 999); } else { a = R(10000, 99999); b = R(12, 99); } }
    const v = op === '×' ? a * b : op === '+' ? a + b : a / b;
    return { prompt: `≈ ${a} ${op} ${b}`, sub: `Within ±${pct}% counts as correct`, answer: v, tol: v * pct / 100, show: Math.round(v * 10) / 10 };
  }
  /* ---------- Compare ---------- */
  const GAP = [null, [.3, .7], [.2, .5], [.15, .35], [.1, .25], [.07, .18], [.05, .12], [.03, .08], [.02, .05], [.01, .03], [.005, .02]];
  function cmpExpr(type, L) {
    switch (type) {
      case 'prod': { const a = R(3, 9 + L * 3), b = R(3, 9 + L * 3); return { l: `${a} × ${b}`, v: a * b }; }
      case 'frac': { const d = R(3, 9 + L), n = R(1, d - 1); return { l: `${n}/${d}`, v: n / d }; }
      case 'pow': { const a = R(4, 12 + L * 2); return { l: `${a}²`, v: a * a }; }
      default: { const p = R(5, 95), n = R(2, 40) * 10; return { l: `${p}% of ${n}`, v: p * n / 100 }; }
    }
  }
  function cmp(L) {
    const types = L <= 2 ? ['prod', 'pct'] : L <= 4 ? ['prod', 'frac', 'pct'] : ['prod', 'frac', 'pow', 'pct'];
    const [lo, hi] = GAP[L];
    let A, B;
    for (let k = 0; k < 400; k++) {
      const t1 = pick(types), t2 = L >= 7 && Math.random() < .5 ? pick(types) : t1;
      A = cmpExpr(t1, L); B = cmpExpr(t2, L);
      const g = Math.abs(A.v - B.v) / Math.max(A.v, B.v);
      if (g >= lo && g <= hi && A.v !== B.v) break;
    }
    if (A.v === B.v) B.v += 1;
    return { prompt: 'Which is larger?', long: true, kind: 'choice', choices: [{ label: A.l, value: 'A' }, { label: B.l, value: 'B' }], answer: A.v > B.v ? 'A' : 'B', show: A.v > B.v ? A.l : B.l, explain: `${A.l} = ${+A.v.toFixed(3)}, ${B.l} = ${+B.v.toFixed(3)}` };
  }
  /* ---------- Running total (flash) ---------- */
  function flash(L) {
    const cnt = [null, 3, 4, 4, 5, 5, 6, 6, 7, 8, 9][L];
    const rng = [null, [1, 9], [1, 9], [1, 20], [1, 30], [1, 50], [10, 99], [10, 99], [10, 99], [10, 99], [10, 300]][L];
    const ms = [null, 1500, 1300, 1300, 1200, 1100, 1100, 1000, 900, 800, 700][L];
    for (;;) {
      const items = []; let tot = 0, ok = true;
      for (let i = 0; i < cnt; i++) {
        let x = R(...rng); if (L >= 3 && i > 0 && Math.random() < .4) x = -x;
        tot += x; if (tot < 0 && L < 8) ok = false; items.push(x);
      }
      if (!ok) continue;
      return { prompt: 'What is the total?', answer: tot, neg: tot < 0, flash: { items, ms }, explain: items.map((x, i) => i ? term(x) : x).join(' ') + ' = ' + tot };
    }
  }
  /* ---------- Number sequences ---------- */
  const build = (s, f) => { const t = [s]; for (let i = 1; i < 7; i++) t.push(f(t[i - 1], i)); return t; };
  const lin = (s, d) => ({ t: build(s, p => p + d), rule: `${d > 0 ? '+' : '−'}${Math.abs(d)} each step` });
  const geo = (s, k) => ({ t: build(s, p => p * k), rule: `× ${k} each step` });
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41];
  const SEQ = [null,
    [() => lin(R(1, 20), R(2, 9))],
    [() => lin(R(40, 120), -R(3, 12)), () => lin(R(10, 60), R(11, 25))],
    [() => geo(R(1, 5), pick([2, 3]))],
    [() => { const a = R(1, 10), b = R(2, 9), s = R(1, 20); return { t: build(s, (p, i) => p + (i % 2 ? a : b)), rule: `+${a}, +${b} alternating` }; }],
    [() => { const k = R(1, 8); return { t: [0, 1, 2, 3, 4, 5, 6].map(i => (k + i) ** 2), rule: 'square numbers' }; },
      () => { const k = R(1, 8); return { t: [0, 1, 2, 3, 4, 5, 6].map(i => (k + i) * (k + i + 1) / 2), rule: 'triangular numbers (+2, +3, +4 …)' }; }],
    [() => { const s = R(1, 10), d = R(1, 3); return { t: build(s, (p, i) => p + d + i - 1), rule: `differences grow: +${d}, +${d + 1}, +${d + 2} …` }; },
      () => { const t = [R(1, 4), R(2, 6)]; while (t.length < 7) t.push(t[t.length - 1] + t[t.length - 2]); return { t, rule: 'each term = sum of the previous two' }; }],
    [() => { const k = pick([2, 3]), c = pick([-2, -1, 1, 2, 3]); return { t: build(R(1, 5), p => p * k + c), rule: `× ${k} then ${c < 0 ? '−' : '+'} ${Math.abs(c)}` }; },
      () => { const s = R(0, 5); return { t: primes.slice(s, s + 7), rule: 'prime numbers' }; }],
    [() => { const k = R(1, 4); return { t: [0, 1, 2, 3, 4, 5, 6].map(i => (k + i) ** 3), rule: 'cube numbers' }; },
      () => { const k = R(1, 8); return { t: [0, 1, 2, 3, 4, 5, 6].map(i => (k + i) * (k + i + 1)), rule: 'n × (n+1)' }; }],
    [() => { const a = R(1, 20), b = R(1, 20), d1 = R(2, 9), d2 = R(2, 9); return { t: [0, 1, 2, 3, 4, 5, 6].map(i => i % 2 ? b + d2 * (i - 1) / 2 : a + d1 * i / 2), rule: `two interleaved sequences: +${d1} and +${d2}` }; }],
    [() => { const m = pick([2, 3]), c = R(2, 5); return { t: build(R(3, 9), (p, i) => i % 2 ? p * m : p - c), rule: `alternately × ${m} and − ${c}` }; }]
  ];
  function seq(L) {
    const g = pick(SEQ[L])();
    const k = L <= 3 ? 4 : L <= 6 ? 5 : 6;
    const shown = g.t.slice(0, k);
    return { prompt: shown.map(n => `<span class="st">${n}</span>`).join('') + '<span class="st q">?</span>', label: shown.join(', ') + ', ?', tiles: true, answer: g.t[k], neg: g.t.some(x => x < 0), explain: 'Rule: ' + g.rule };
  }
  /* ---------- Solve for x ---------- */
  function lt(a, b) { return `${a === 1 ? '' : a === -1 ? '−' : a}x` + (b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : ''); }
  function alg(L) {
    let x, p;
    switch (L) {
      case 1: { x = R(1, 30); const a = R(2, 30); p = `x + ${a} = ${x + a}`; break; }
      case 2: { x = R(2, 12); const a = R(2, 9); p = `${a}x = ${a * x}`; break; }
      case 3: { x = R(1, 15); const a = R(2, 9), b = R(1, 30); p = `${a}x + ${b} = ${a * x + b}`; break; }
      case 4: { x = R(2, 15); const a = R(2, 9), b = R(1, 20); p = `${a}x − ${b} = ${a * x - b}`; break; }
      case 5: { x = R(1, 15); const a = R(2, 9), b = R(1, 9); p = `${a}(x + ${b}) = ${a * (x + b)}`; break; }
      case 6: { x = R(2, 15); const c = R(2, 5), a = c + R(1, 5), b = R(1, 20); p = `${a}x + ${b} = ${c}x + ${b + (a - c) * x}`; break; }
      case 7: { const a = R(2, 9), k = R(2, 15), b = R(1, 20); x = a * k; p = `x ÷ ${a} + ${b} = ${k + b}`; break; }
      case 8: { const b = R(2, 9), c = R(3, 15), a = R(1, b * c - 1); x = b * c - a; p = `(x + ${a}) ÷ ${b} = ${c}`; break; }
      case 9: { x = R(-12, 12); const c = R(2, 7), a = c + R(1, 6), b = R(-20, 20); p = `${lt(a, b)} = ${lt(c, b + (a - c) * x)}`; break; }
      default: { x = R(-10, 20); const a = R(2, 6), c = R(2, 6), b = R(1, 9), d = R(1, 9), e = a * (x + b) - c * (x - d); p = `${a}(x + ${b}) − ${c}(x − ${d}) = ${sg(e)}`; }
    }
    return { prompt: p + ',  x = ?', answer: x, neg: L >= 9 };
  }
  /* ---------- Make-the-target (24 game) ---------- */
  function stripOuter(s) {
    if (s[0] !== '(' || s[s.length - 1] !== ')') return s;
    let d = 0; for (let i = 0; i < s.length - 1; i++) { if (s[i] === '(') d++; else if (s[i] === ')') d--; if (d === 0) return s; }
    return s.slice(1, -1);
  }
  function solve(nums, target) {
    const rec = a => {
      if (a.length === 1) return Math.abs(a[0].v - target) < 1e-9 ? a[0].e : null;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
        const x = a[i], y = a[j], rest = a.filter((_, k) => k !== i && k !== j);
        const c = [{ v: x.v + y.v, e: `(${x.e}+${y.e})` }, { v: x.v * y.v, e: `(${x.e}×${y.e})` }, { v: x.v - y.v, e: `(${x.e}−${y.e})` }, { v: y.v - x.v, e: `(${y.e}−${x.e})` }];
        if (y.v) c.push({ v: x.v / y.v, e: `(${x.e}÷${y.e})` });
        if (x.v) c.push({ v: y.v / x.v, e: `(${y.e}÷${x.e})` });
        for (const z of c) { const r = rec(rest.concat(z)); if (r) return r; }
      }
      return null;
    };
    const r = rec(nums.map(n => ({ v: n, e: String(n) })));
    return r && stripOuter(r);
  }
  function checkExpr(tokens, nums, target) {
    const s = tokens.join('');
    if (!/^[0-9+\-−×÷()]+$/.test(s)) return false;
    const used = (s.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
    const need = nums.slice().sort((a, b) => a - b);
    if (used.length !== need.length || used.some((u, i) => u !== need[i])) return false;
    try { const v = ev(s); return Math.abs(v - target) < 1e-9; } catch (e) { return false; }
  }
  function g24(L) {
    const n = L <= 3 ? 3 : 4, mx = L <= 2 ? 6 : L <= 5 ? 9 : 13;
    for (;;) {
      const nums = Array.from({ length: n }, () => R(1, mx));
      const target = L <= 3 ? R(10, 30) : L <= 5 ? 24 : R(12, 48);
      const sol = solve(nums, target);
      if (!sol) continue;
      return { kind: 'expr', nums, target, answer: target, show: sol, prompt: `Make <b>${target}</b>`, sub: `Use every number exactly once with + − × ÷ and brackets`, explain: 'One solution: ' + sol };
    }
  }
  /* ---------- Math N-Back ---------- */
  function exprFor(v) {
    const t = R(0, 2);
    if (t === 0 && v > 2) { const a = R(1, v - 1); return `${a} + ${v - a}`; }
    if (t === 1) { const b = R(1, 9); return `${v + b} − ${b}`; }
    for (const d of shuffle([2, 3, 4, 5, 6, 7, 8, 9])) if (v % d === 0 && v / d > 1) return `${d} × ${v / d}`;
    return `${v + 3} − 3`;
  }
  function nbackStream(L) {
    const n = L <= 3 ? 1 : L <= 7 ? 2 : 3;
    const mx = [null, 12, 15, 20, 20, 25, 30, 30, 40, 50, 60][L];
    const ms = [null, 3500, 3300, 3100, 3000, 2800, 2600, 2400, 2200, 2000, 1800][L];
    const total = 18 + n * 2, vals = [], trials = [];
    for (let i = 0; i < total; i++) {
      let v, match = false;
      if (i >= n && Math.random() < .3) { v = vals[i - n]; match = true; }
      else { do v = R(4, mx); while (i >= n && v === vals[i - n]); }
      vals.push(v);
      let e = exprFor(v), tries = 0; while (i > 0 && trials[i - 1].expr === e && tries++ < 5) e = exprFor(v);
      trials.push({ expr: e, val: v, match });
    }
    return { n, ms, trials };
  }


  /* ---------- Digit span (working memory) ---------- */
  function span(L) {
    const n = Math.min(11, 3 + Math.floor(L * .8)), back = L >= 6, it = [];
    while (it.length < n) { const d = R(0, 9); if (it.length && it[it.length - 1] === d) continue; it.push(d); }
    const str = (back ? it.slice().reverse() : it).join('');
    return { prompt: back ? 'Type the digits in <b>reverse</b> order' : 'Type the digits you saw', sub: back ? 'Last digit first' : '', long: true, str: true, ansStr: str, answer: Number(str), show: str,
      flash: { items: it, ms: [null, 900, 880, 860, 840, 820, 800, 780, 760, 740, 720][L], plain: true }, explain: 'Sequence was ' + it.join(' ') };
  }
  /* ---------- Soroban visualiser ---------- */
  function sor(L) {
    const d = [1, 2, 2, 3, 3, 4, 4, 5, 5, 6][L - 1], n = R(d === 1 ? 1 : Math.pow(10, d - 1), Math.pow(10, d) - 1);
    const mode = L <= 2 ? 'read' : (Math.random() < .5 ? 'set' : 'read');
    const explain = 'On each rod the top bead is worth 5 and every bottom bead is worth 1. Only beads pushed toward the centre bar count.';
    if (mode === 'read') return { prompt: 'What number is on the soroban?', soroban: n, rods: d, answer: n, show: String(n), long: true, explain };
    return { kind: 'soroban', prompt: `Set <b>${n}</b> on the soroban`, number: n, rods: d, answer: n, show: String(n), long: true, explain };
  }
  /* ---------- Karuta match (memory) ---------- */
  function fmtNum(a) { return String(+Number(a).toFixed(3)); }
  function karutaDeck(L) {
    const pairs = [3, 4, 5, 6, 6, 8, 8, 10, 10, 12][L - 1], pool = L <= 3 ? [['mul', L + 1]] : L <= 6 ? [['mul', L], ['sq', 2], ['add', 3]] : [['mul', 6], ['sq', 5], ['trick', 4]];
    const seen = new Set(), items = [];
    for (let guard = 0; items.length < pairs && guard < 500; guard++) {
      const [m, lv] = pick(pool), q = GEN[m](lv), a = fmtNum(q.answer);
      if (q.tol || !Number.isFinite(q.answer) || seen.has(a) || a.length > 6 || plainLen(q.prompt) > 11) continue;
      seen.add(a); items.push({ q: String(q.prompt).replace(/<[^>]*>/g, ''), a });
    }
    const cards = []; items.forEach((it, i) => { cards.push({ id: i, t: it.q, k: 'q' }, { id: i, t: it.a, k: 'a' }); });
    return { cols: cards.length <= 6 ? 3 : 4, preview: Math.max(1.5, 4.2 - L * .28), cards: shuffle(cards), pairs: items.length };
  }
  const plainLen = s => String(s).replace(/<[^>]*>/g, '').length;
  /* ---------- Focus dojo (go / no-go with rule switching) ---------- */
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const RULES = {
    even: ['even', n => n % 2 === 0], odd: ['odd', n => n % 2 === 1], m3: ['a multiple of 3', n => n % 3 === 0], m5: ['a multiple of 5', n => n % 5 === 0],
    gt50: ['greater than 50', n => n > 50], lt30: ['less than 30', n => n < 30], sqr: ['a square number', n => Number.isInteger(Math.sqrt(n))], prime: ['a prime number', isPrime],
    evenBig: ['even AND over 40', n => n % 2 === 0 && n > 40], m4or7: ['a multiple of 4 OR 7', n => n % 4 === 0 || n % 7 === 0], oddSmall: ['odd AND under 50', n => n % 2 === 1 && n < 50]
  };
  function focusStream(L) {
    const sets = L <= 3 ? [['even'], ['m5'], ['gt50']] : L <= 6 ? [['even', 'm3'], ['odd', 'gt50'], ['m5', 'lt30']] : [['evenBig', 'prime'], ['m4or7', 'oddSmall'], ['sqr', 'evenBig']];
    const keys = pick(sets), rules = keys.map(k => ({ t: RULES[k][0], f: RULES[k][1] }));
    const total = 30, every = L <= 3 ? 0 : L <= 6 ? 10 : 7, ms = [null, 1900, 1800, 1700, 1600, 1500, 1400, 1300, 1200, 1100, 1000][L], mx = 99;
    const trials = []; let ri = 0;
    for (let i = 0; i < total; i++) {
      let sw = false; if (every && i > 0 && i % every === 0) { ri = (ri + 1) % rules.length; sw = true; }
      const wantGo = Math.random() < .42; let n, g = 0;
      do n = R(1, mx); while (rules[ri].f(n) !== wantGo && ++g < 200);
      trials.push({ n, ri, go: rules[ri].f(n), sw });
    }
    return { ms, rules, trials };
  }

  /* ---------- Katana: bamboo cutting stream ---------- */
  function katanaStream(L) {
    const total = 24, seg = 8, gap = [null, 1500, 1400, 1300, 1200, 1100, 1000, 920, 850, 780, 700][L], air = [null, 3200, 3050, 2900, 2750, 2600, 2450, 2300, 2150, 2000, 1850][L], pause = Math.round(air * .9);
    const items = []; let T = 0;
    for (let i = 0; i < total; i++) {
      const sg = Math.floor(i / seg);
      if (i % seg === 0) T = L < 4 ? R(8, 30) : L < 8 ? R(12, 60) : R(20, 120);
      const match = i % seg === 2 || (i % seg !== seg - 1 && Math.random() < .4);
      let val = T, expr;
      if (match) expr = exprFor(T);
      else { const d = L < 6 ? [-1, 1, -2, 2, -3, 3, -5, 5, -10, 10] : [-1, 1, -2, 2, -3, 3]; do val = T + pick(d); while (val === T || val < 2); expr = exprFor(val); }
      items.push({ expr, val, match, target: T, at: i * gap + sg * pause, air, x: .12 + Math.random() * .76, seg: sg });
    }
    return { items, total, gap, air, seg };
  }
  const PAR = { span: [6, 1.5], sor: [5, 2.5], add: [2.5, 1.3], mul: [2.5, 1.6], div: [3, 1.6], mix: [5, 1.6], sq: [2.5, 1], frac: [4, 1.5], trick: [5, 1.5], est: [6, 1], cmp: [3, .4], flash: [4, .8], seq: [8, 2], alg: [6, 2.5], g24: [30, 6] };
  const GEN = { span, sor, add, mul, div, mix, sq, frac, trick, est, cmp, flash, seq, alg, g24 };
  function gen(mode, L) {
    L = Math.max(1, Math.min(10, L | 0));
    const q = GEN[mode](L);
    q.mode = mode; q.level = L; q.kind = q.kind || 'num';
    q.par = q.par || PAR[mode][0] + PAR[mode][1] * L;
    return q;
  }
  const api = { gen, nbackStream, katanaStream, exprFor, karutaDeck, focusStream, solve, checkExpr, TRICKS, ev, MODE_IDS: Object.keys(GEN).concat(['nback', 'karuta', 'focus']) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MM = api;
})(typeof window !== 'undefined' ? window : globalThis);
