/* Sổ Mây · bộ giải toán: tính biểu thức từng bước, phương trình bậc 1, bậc 2, hệ 2 ẩn.
   Thuần JS (không DOM), số hữu tỉ chính xác khi được, số thực khi có hàm/căn lẻ. */

/* ---------- số hữu tỉ ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const SAFE = 9e15;
export class Q {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); this.n = n / g; this.d = d / g; }
  static of(x) { if (x instanceof Q) return x; if (Number.isInteger(x)) return new Q(x, 1); return null; }
  get v() { return this.n / this.d; }
  get int() { return this.d === 1; }
  get zero() { return this.n === 0; }
  add(o) { return mk(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return mk(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return mk(this.n * o.n, this.d * o.d); }
  div(o) { if (o.zero) throw new MathErr('Không chia được cho 0'); return mk(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  eq(o) { return this.n === o.n && this.d === o.d; }
}
function mk(n, d) { if (Math.abs(n) > SAFE || Math.abs(d) > SAFE) return n / d; return new Q(n, d); }
export class MathErr extends Error {}
const isQ = x => x instanceof Q;
const num = x => isQ(x) ? x.v : x;

/* các phép trên giá trị (Q hoặc số thực) */
function op(o, a, b, deg) {
  if (isQ(a) && isQ(b)) {
    if (o === '+') return a.add(b); if (o === '-') return a.sub(b); if (o === '*') return a.mul(b);
    if (o === '/' || o === '÷') return a.div(b);
    if (o === '^') {
      if (b.int && Math.abs(b.n) <= 64) { let r = new Q(1); const k = Math.abs(b.n); for (let i = 0; i < k; i++) { r = isQ(r) ? r.mul(a) : r * a.v; if (!isQ(r)) break; } if (isQ(r) && b.n < 0) r = new Q(1).div(r); if (isQ(r)) return r; }
      return Math.pow(a.v, b.v);
    }
  }
  const x = num(a), y = num(b);
  if (o === '+') return x + y; if (o === '-') return x - y; if (o === '*') return x * y;
  if (o === '/' || o === '÷') { if (y === 0) throw new MathErr('Không chia được cho 0'); return x / y; }
  if (o === '^') return Math.pow(x, y);
  throw new MathErr('Phép tính lạ');
}
function fn(f, a, deg) {
  const k = deg ? Math.PI / 180 : 1;
  if (f === 'sqrt') {
    if (num(a) < 0) throw new MathErr('Không lấy căn số âm');
    if (isQ(a)) { const r = Math.round(Math.sqrt(a.n)), s = Math.round(Math.sqrt(a.d)); if (r * r === a.n && s * s === a.d) return new Q(r, s); }
    return Math.sqrt(num(a));
  }
  if (f === 'fact') { const x = num(a); if (!Number.isInteger(x) || x < 0 || x > 170) throw new MathErr('Giai thừa chỉ dùng cho số tự nhiên'); let r = 1; for (let i = 2; i <= x; i++) r *= i; return r <= SAFE ? new Q(r) : r; }
  if (f === 'abs') return isQ(a) ? new Q(Math.abs(a.n), a.d) : Math.abs(a);
  const x = num(a);
  const round = v => Math.abs(v) < 1e-12 ? 0 : v;
  switch (f) {
    case 'sin': return trig(Math.sin(x * k), x, deg, 'sin');
    case 'cos': return trig(Math.cos(x * k), x, deg, 'cos');
    case 'tan': { if (deg && isQ(a) && a.int && ((a.n % 180) + 180) % 180 === 90) throw new MathErr('tan không xác định ở góc này'); return trig(Math.tan(x * k), x, deg, 'tan'); }
    case 'asin': return round(Math.asin(x) / k); case 'acos': return round(Math.acos(x) / k); case 'atan': return round(Math.atan(x) / k);
    case 'ln': if (x <= 0) throw new MathErr('ln chỉ dùng cho số dương'); return round(Math.log(x));
    case 'log': if (x <= 0) throw new MathErr('log chỉ dùng cho số dương'); { const r = Math.log10(x); return Math.abs(r - Math.round(r)) < 1e-12 ? new Q(Math.round(r)) : r; }
    case 'cbrt': { const r = Math.cbrt(x); return Math.abs(r - Math.round(r)) < 1e-12 ? new Q(Math.round(r)) : r; }
  }
  throw new MathErr('Hàm lạ: ' + f);
}
/* góc đặc biệt (độ) cho kết quả gọn: sin 30 = 1/2 */
function trig(v, x, deg, f) {
  if (Math.abs(v) < 1e-12) return new Q(0);
  for (const q of [new Q(1), new Q(1, 2), new Q(-1), new Q(-1, 2)]) if (Math.abs(v - q.v) < 1e-12) return q;
  return v;
}

/* ---------- đọc biểu thức ---------- */
const FN = ['sqrt', 'cbrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'abs'];
export function norm(s) {
  return String(s).replace(/[\u00a0\s]+/g, ' ')
    .replace(/[×✕✖·∙⋅]/g, '*').replace(/[÷]/g, '÷').replace(/(\d)\s*:\s*(\d|\()/g, '$1÷$2').replace(/:/g, '÷')
    .replace(/[−–—]/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')).replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/π/g, 'pi')
    .replace(/[＝]/g, '=').replace(/[（]/g, '(').replace(/[）]/g, ')').replace(/(\d),(\d)/g, '$1.$2')
    .replace(/sin⁻¹/g, 'asin').replace(/cos⁻¹/g, 'acos').replace(/tan⁻¹/g, 'atan');
}
function lex(s) {
  const T = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; const t = s.slice(i, j); if ((t.match(/\./g) || []).length > 1 || t === '.') throw new MathErr('Số viết sai: ' + t); T.push({ k: 'n', v: t }); i = j; continue; }
    if (/[a-zA-Z]/.test(c)) {
      let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++; let w = s.slice(i, j).toLowerCase();
      // tách "2xy", "sinx", "pix"
      while (w) {
        const f = FN.concat(['pi', 'ans']).sort((a, b) => b.length - a.length).find(f => w.startsWith(f));
        if (f) { T.push(f === 'pi' ? { k: 'c', v: 'pi' } : f === 'ans' ? { k: 'c', v: 'ans' } : { k: 'f', v: f }); w = w.slice(f.length); continue; }
        if (w[0] === 'e') { T.push({ k: 'c', v: 'e' }); w = w.slice(1); continue; }
        T.push({ k: 'x', v: w[0] }); w = w.slice(1);
      }
      i = j; continue;
    }
    if ('+-*/÷^()%!='.includes(c)) { T.push({ k: 'o', v: c }); i++; continue; }
    throw new MathErr('Không hiểu ký tự “' + c + '”');
  }
  return T;
}
/* cây: {t:'n',v,raw} {t:'x',n} {t:'b',o,a,b} {t:'u',a} {t:'f',f,a} {t:'c',v} */
export function parse(src, vars) {
  const T = lex(src); let p = 0;
  const peek = () => T[p], take = () => T[p++];
  const isO = (t, v) => t && t.k === 'o' && t.v === v;
  const startsAtom = t => t && (t.k === 'n' || t.k === 'x' || t.k === 'f' || t.k === 'c' || isO(t, '('));
  function expr() { let a = term(); while (isO(peek(), '+') || isO(peek(), '-')) { const o = take().v; a = { t: 'b', o, a, b: term() }; } return a; }
  function term() {
    let a = fbar();
    for (;;) {
      const t = peek();
      if (isO(t, '*') || isO(t, '÷')) { take(); a = { t: 'b', o: t.v, a, b: fbar() }; continue; }
      if (startsAtom(t)) { a = { t: 'b', o: '*', a, b: fbar(1), im: 1 }; continue; } // nhân ngầm: 2x, 2(…)
      return a;
    }
  }
  // gạch phân số “/” chặt hơn × và : (6 : 2/3 = 6 : (2/3))
  function fbar(noUnary) { let a = noUnary ? power() : unary(); while (isO(peek(), '/')) { take(); a = { t: 'b', o: '/', a, b: unary() }; } return a; }
  function unary() { if (isO(peek(), '-')) { take(); return { t: 'u', a: unary() }; } if (isO(peek(), '+')) { take(); return unary(); } return power(); }
  function power() { const a = post(); if (isO(peek(), '^')) { take(); return { t: 'b', o: '^', a, b: unary() }; } return a; }
  function post() {
    let a = atom();
    for (;;) {
      if (isO(peek(), '!')) { take(); a = { t: 'f', f: 'fact', a }; continue; }
      if (isO(peek(), '%')) { take(); a = { t: 'b', o: '/', a, b: { t: 'n', v: new Q(100), raw: '100' }, pct: 1 }; continue; }
      return a;
    }
  }
  function atom() {
    const t = take();
    if (!t) throw new MathErr('Biểu thức chưa xong');
    if (t.k === 'n') { const v = toQ(t.v); return { t: 'n', v, raw: t.v, dec: t.v.includes('.') ? 1 : 0 }; }
    if (t.k === 'c') { if (t.v === 'ans') { if (!vars || vars.ans == null) throw new MathErr('Chưa có Ans'); return { t: 'n', v: vars.ans, raw: 'Ans' }; } return { t: 'c', v: t.v }; }
    if (t.k === 'x') return { t: 'x', n: t.v };
    if (t.k === 'f') { let a; if (isO(peek(), '(')) { take(); a = expr(); if (!isO(take(), ')')) throw new MathErr('Thiếu dấu “)”'); } else a = power(); return { t: 'f', f: t.v, a }; }
    if (isO(t, '(')) { const a = expr(); if (!isO(peek(), ')')) { if (!peek()) return a; throw new MathErr('Thiếu dấu “)”'); } take(); return a; }
    throw new MathErr('Thừa dấu “' + t.v + '”');
  }
  if (!T.length) throw new MathErr('Chưa nhập gì');
  const r = expr();
  if (p < T.length) throw new MathErr('Thừa “' + T[p].v + '”');
  return r;
}
function toQ(s) {
  if (!s.includes('.')) return new Q(+s);
  const [a, b] = s.split('.'); const d = Math.pow(10, b.length); return mk(+(a || 0) * d + +(b || 0), d);
}

/* ---------- tính giá trị ---------- */
export function evalTree(t, o = {}) {
  switch (t.t) {
    case 'n': return t.v;
    case 'c': return t.v === 'pi' ? Math.PI : Math.E;
    case 'x': throw new MathErr('Có ẩn ' + t.n + ': chuyển qua “Giải toán” nha');
    case 'u': { const v = evalTree(t.a, o); return isQ(v) ? v.neg() : -v; }
    case 'f': return fn(t.f, evalTree(t.a, o), o.deg);
    case 'b': return op(t.o, evalTree(t.a, o), evalTree(t.b, o), o.deg);
  }
}
export function calc(src, o = {}) { const v = evalTree(parse(norm(src), o), o); if (!isQ(v) && !isFinite(v)) throw new MathErr('Kết quả quá lớn'); return v; }

/* ---------- hiển thị số ---------- */
export function fmtNum(v, o = {}) {
  if (isQ(v)) { if (v.int) return grp(v.n); if (o.dec) return fmtNum(v.v, o); return (v.n < 0 ? '−' : '') + grp(Math.abs(v.n)) + '/' + grp(v.d); }
  if (!isFinite(v)) return 'Lỗi';
  if (Math.abs(v) < 1e-12) return '0';
  const a = Math.abs(v);
  if (a >= 1e15 || a < 1e-6) { const [m, e] = v.toExponential(9).split('e'); return m.replace(/\.?0+$/, '').replace('.', ',').replace('-', '−') + ' × 10^' + (+e); }
  let s = (+v.toPrecision(12)).toString(); if (s.includes("e")) { const [m, e] = (+s).toExponential(9).split("e"); return m.replace(/\.?0+$/, "").replace(".", ",").replace("-", "−") + " × 10^" + (+e); }
  const [i, f] = s.replace('-', '').split('.');
  return (v < 0 ? '−' : '') + grp(+i) + (f ? ',' + f : '');
}
function grp(n) { const s = String(Math.abs(n)); return (n < 0 ? '−' : '') + (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : s); }
export const approx = v => isQ(v) && !v.int ? fmtNum(v.v) : null;

/* ---------- in cây ra chữ (txt) hoặc html (có phân số đứng) ---------- */
const PR = { '+': 1, '-': 1, '*': 2, '/': 3, '÷': 2, '^': 4 };
function prec(t) { if (t.t === 'b') return t.pct ? 9 : PR[t.o]; if (t.t === 'u') return 1.5; if (t.t === 'n' && (num(t.v) < 0 || t.fr && t.fr[0] < 0)) return 1.5; if (t.t === 'n' && (t.fr || isQ(t.v) && !t.v.int && !t.dec)) return 3; return 9; }
const isFrac = t => t.t === 'b' && t.o === '/' && !t.pct;
export function show(t, html) {
  const H = html ? (s => s) : null;
  function go(t) {
    switch (t.t) {
      case 'n': if (t.fr) return frac(String(t.fr[0]).replace('-', '−'), String(t.fr[1])); if (isQ(t.v) && !t.v.int && !t.dec) return frac(fmtNum(new Q(t.v.n)), fmtNum(new Q(t.v.d))); return fmtNum(t.v, { dec: t.dec });
      case 'c': return t.v === 'pi' ? 'π' : 'e';
      case 'x': return html ? '<i>' + t.n + '</i>' : t.n;
      case 'u': return '−' + wrap(t.a, 1.6);
      case 'f': {
        if (t.f === 'fact') return wrap(t.a, 9) + '!';
        if (t.f === 'sqrt') return html ? '√<span class="ov">' + go(t.a) + '</span>' : '√(' + go(t.a) + ')';
        if (t.f === 'abs') return '|' + go(t.a) + '|';
        const nm = { asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹', cbrt: '∛' }[t.f] || t.f;
        return nm + '(' + go(t.a) + ')';
      }
      case 'b': {
        if (t.pct) return wrap(t.a, 9) + '%';
        if (t.o === '^') { const b = go(t.b); return wrap(t.a, 5) + (html ? '<sup>' + b + '</sup>' : (b.length === 1 && /\d/.test(b) ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[+b] : '^' + (t.b.t === 'n' || t.b.t === 'x' ? b : '(' + b + ')'))); }
        if (isFrac(t) && html) return frac(go(t.a), go(t.b));
        const p = PR[t.o];
        if (t.o === '*' && t.im && (t.a.t === 'n' || t.a.t === 'x' || prec(t.a) < p) && t.b.t === 'b' && prec(t.b) < p) return wrap(t.a, p) + '(' + go(t.b) + ')';
        if (t.o === '*' && t.im && (t.b.t === 'x' || t.b.t === 'c' || (t.b.t === 'b' && t.b.o === '^' && t.b.a.t === 'x')) && (t.a.t === 'n' || t.a.t === 'x')) return wrap(t.a, p) + wrap(t.b, p);
        const sym = { '+': ' + ', '-': ' − ', '*': ' × ', '/': html ? ' : ' : '/', '÷': ' : ' }[t.o];
        return wrap(t.a, t.o === '/' ? p + .1 : p) + sym + wrap(t.b, t.o === '-' || t.o === '/' || t.o === '÷' ? p + .5 : p + (t.o === '*' ? .1 : 0));
      }
    }
  }
  function wrap(t, p) { const s = go(t); return prec(t) < p ? '(' + s + ')' : s; }
  function frac(a, b) { return html ? '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>' : a + '/' + b; }
  return go(t);
}

/* ---------- tính từng bước ---------- */
const N = (v, o) => Object.assign({ t: 'n', v }, o || {});
const isNum = t => t.t === 'n' || t.t === 'c';
function lit(t, o) { return t.t === 'c' ? (t.v === 'pi' ? Math.PI : Math.E) : t.v; }
/* một lượt: tính mọi phép “sẵn sàng” (hai vế đều là số) */
function stepOnce(t, o, st) {
  if (t.t === 'n' && t.fr) { const v = t.v; if (isQ(v) && (v.n !== t.fr[0] || v.d !== t.fr[1])) { st.did = 1; st.note = st.note || (v.int ? 'Chia tử cho mẫu' : 'Rút gọn phân số'); return N(v); } return t; }
  if (t.t === 'n' || t.t === 'c' || t.t === 'x') return t;
  if (t.t === 'u') { const a = stepOnce(t.a, o, st); if (a.t === 'n' && a === t.a) { const v = isQ(a.v) ? a.v.neg() : -a.v; return N(v, { dec: a.dec }); } return Object.assign({}, t, { a }); }
  if (t.t === 'f') {
    if (isNum(t.a) && !(t.a.t === 'n' && t.a.fr)) { st.did = 1; const v = fn(t.f, lit(t.a), o.deg); return N(v, { dec: !isQ(v) }); }
    return Object.assign({}, t, { a: stepOnce(t.a, o, st) });
  }
  // phân số viết a/b với a, b nguyên → giữ là phân số (không coi là 1 bước)
  if (t.t === 'b' && isNum(t.a) && isNum(t.b)) {
    const a = lit(t.a), b = lit(t.b);
    // cộng trừ hai phân số khác mẫu: quy đồng trước
    const fa = t.a.fr || (isQ(a) && [a.n, a.d]), fb = t.b.fr || (isQ(b) && [b.n, b.d]);
    if ((t.o === '+' || t.o === '-') && fa && fb && (fa[1] > 1 || fb[1] > 1) && !t.a.dec && !t.b.dec) {
      if (fa[1] !== fb[1]) {
        const m = fa[1] / gcd(fa[1], fb[1]) * fb[1]; st.did = 1; st.note = st.note || 'Quy đồng mẫu số (mẫu chung ' + m + ')';
        return Object.assign({}, t, { a: N(a, { fr: [fa[0] * (m / fa[1]), m] }), b: N(b, { fr: [fb[0] * (m / fb[1]), m] }) });
      }
      st.did = 1; st.note = st.note || 'Cộng/trừ tử số, giữ mẫu số'; const m = fa[1]; const top = t.o === '+' ? fa[0] + fb[0] : fa[0] - fb[0];
      return N(new Q(top, m), { fr: [top, m] });
    }
    if (t.o === '*' && fa && fb && (t.a.fr || t.b.fr) && !t.a.dec && !t.b.dec) { st.did = 1; st.note = st.note || 'Nhân tử với tử, mẫu với mẫu'; const n = fa[0] * fb[0], d = fa[1] * fb[1]; return N(new Q(n, d), { fr: [n, d] }); }
    if ((t.o === '÷' || t.o === '/') && fa && fb && (t.b.fr || (t.o === '÷' && isQ(b) && !b.int)) && !t.a.dec && !t.b.dec && fb[0] !== 0) { st.did = 1; st.note = st.note || 'Chia cho phân số = nhân với phân số đảo ngược'; let n = fb[1], d = fb[0]; if (d < 0) { n = -n; d = -d; } return Object.assign({}, t, { o: '*', im: 0, b: N(new Q(n, d), { fr: [n, d] }) }); }
    st.did = 1;
    const v = op(t.o, a, b, o.deg);
    return N(v, { dec: !isQ(v) || t.a.dec || t.b.dec || t.pct });
  }
  return Object.assign({}, t, { a: stepOnce(t.a, o, st), b: stepOnce(t.b, o, st) });
}
/* a/b với a, b nguyên viết trong đề → giữ nguyên là phân số */
function fracLit(t) {
  if (!t || typeof t !== 'object') return t;
  if (isFrac(t) && t.a.t === 'n' && t.b.t === 'n' && isQ(t.a.v) && isQ(t.b.v) && t.a.v.int && t.b.v.int && !t.a.dec && !t.b.dec && !t.b.v.zero) {
    let n = t.a.v.n, d = t.b.v.n; if (d < 0) { n = -n; d = -d; } return N(new Q(n, d), { fr: [n, d] });
  }
  const r = Object.assign({}, t); if (t.a) r.a = fracLit(t.a); if (t.b) r.b = fracLit(t.b); return r;
}
/** các dòng = … cho biểu thức không ẩn */
export function arithSteps(src, o = {}) {
  let t = fracLit(parse(norm(src), o)); const out = [{ h: show(t, 1), s: show(t) }];
  for (let k = 0; k < 40; k++) {
    if (t.t === 'n' && (!t.fr || (t.v.n === t.fr[0] && t.v.d === t.fr[1]))) break;
    const st = {}; const nt = stepOnce(t, o, st);
    if (!st.did) break;
    t = nt; const h = show(t, 1);
    if (h !== out[out.length - 1].h) out.push({ h, s: show(t), note: st.note });
  }
  const v = evalTree(parse(norm(src), o), o);
  return { lines: out, v, dec: t.dec || /\d\.\d/.test(norm(src)) };
}

/* ---------- đa thức nhiều biến (để giải phương trình) ---------- */
// P = Map khoá đơn thức ('' | 'x' | 'x^2' | 'xy' …) → Q
const mkey = m => Object.keys(m).sort().map(k => k + (m[k] > 1 ? '^' + m[k] : '')).join('');
function pkeyParse(k) { const m = {}; (k.match(/[a-z](\^\d+)?/g) || []).forEach(s => { m[s[0]] = +(s.slice(2) || 1); }); return m; }
const pc = (v) => new Map([['', v]]);
function padd(A, B, s = 1) { const R = new Map(A); B.forEach((v, k) => { const c = R.has(k) ? R.get(k) : new Q(0); const r = s > 0 ? c.add(v) : c.sub(v); if (!isQ(r)) throw new MathErr('Số quá lớn'); if (r.zero) R.delete(k); else R.set(k, r); }); return R; }
function pmul(A, B) { let R = new Map(); A.forEach((a, ka) => B.forEach((b, kb) => { const m = pkeyParse(ka); Object.entries(pkeyParse(kb)).forEach(([x, e]) => m[x] = (m[x] || 0) + e); const r = a.mul(b); if (!isQ(r)) throw new MathErr('Số quá lớn'); R = padd(R, new Map([[mkey(m), r]])); })); return R; }
export function toPoly(t) {
  switch (t.t) {
    case 'n': if (!isQ(t.v)) throw new MathErr('nonrational'); return t.v.zero ? new Map() : pc(t.v);
    case 'x': return new Map([[t.n, new Q(1)]]);
    case 'c': throw new MathErr('nonrational');
    case 'u': return padd(new Map(), toPoly(t.a), -1);
    case 'f': { const a = toPoly(t.a); if ([...a.keys()].some(k => k)) throw new MathErr('Ẩn nằm trong hàm/căn: chưa giải được dạng này'); const v = fn(t.f, a.get('') || new Q(0)); if (!isQ(v)) throw new MathErr('nonrational'); return v.zero ? new Map() : pc(v); }
    case 'b': {
      const A = toPoly(t.a), B = toPoly(t.b);
      if (t.o === '+') return padd(A, B); if (t.o === '-') return padd(A, B, -1); if (t.o === '*') return pmul(A, B);
      if (t.o === '/' || t.o === '÷') { if ([...B.keys()].some(k => k)) throw new MathErr('Ẩn ở mẫu: chưa giải được dạng này'); const d = B.get('') || new Q(0); if (d.zero) throw new MathErr('Không chia được cho 0'); const R = new Map(); A.forEach((v, k) => R.set(k, v.div(d))); return R; }
      if (t.o === '^') { if ([...B.keys()].some(k => k)) throw new MathErr('Ẩn ở số mũ: chưa giải được dạng này'); const e = B.get('') || new Q(0); if (!e.int || e.n < 0 || e.n > 6) throw new MathErr('Số mũ phải là số tự nhiên nhỏ'); let R = pc(new Q(1)); for (let i = 0; i < e.n; i++) R = pmul(R, A); return R; }
    }
  }
}
const vars = P => [...new Set([...P.keys()].join('').replace(/[\^\d]/g, '').split('').filter(Boolean))].sort();
const deg = P => Math.max(0, ...[...P.keys()].map(k => Object.values(pkeyParse(k)).reduce((a, b) => a + b, 0)));
const co = (P, k) => P.get(k) || new Q(0);
/* đa thức ra chữ: 2x² − 3x + 1 */
export function polyStr(P, html, order) {
  const ks = [...P.keys()].sort((a, b) => { const da = deg(new Map([[a, 1]])), db = deg(new Map([[b, 1]])); if (da !== db) return db - da; if (order) return order.indexOf(a) - order.indexOf(b); return a < b ? -1 : 1; });
  if (!ks.length) return '0';
  return ks.map((k, i) => {
    const v = P.get(k), neg = v.n < 0, a = neg ? v.neg() : v;
    let c = k && a.n === 1 && a.d === 1 ? '' : (a.int ? fmtNum(a) : (html ? '<span class="fr"><span>' + a.n + '</span><span>' + a.d + '</span></span>' : (k ? '(' + a.n + '/' + a.d + ')' : a.n + '/' + a.d)));
    const m = pkeyParse(k); const vs = Object.keys(m).sort().map(x => (html ? '<i>' + x + '</i>' : x) + (m[x] > 1 ? (html ? '<sup>' + m[x] + '</sup>' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[m[x]]) : '')).join('');
    const term = c + vs;
    return (i ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + term;
  }).join('');
}
const fq = (q, html) => isQ(q) ? (q.int ? fmtNum(q) : (html ? '<span class="fr"><span>' + (q.n < 0 ? '−' : '') + Math.abs(q.n) + '</span><span>' + q.d + '</span></span>' : (q.n < 0 ? '−' : '') + Math.abs(q.n) + '/' + q.d)) : fmtNum(q);
const par = (q, html) => (num(q) < 0 ? '(' + fq(q, html) + ')' : fq(q, html));

/* ---------- giải ---------- */
// trả { kind, steps:[{note, h, s}], ans:{h,s}, check? }
export function solve(input, o = {}) {
  const src = norm(input).trim();
  if (!src) throw new MathErr('Chưa nhập gì');
  const parts = src.split(/[;\n]|(?<=\=[^=,]*),(?=[^=]*=)/).map(s => s.trim()).filter(Boolean);
  if (parts.length === 2 && parts.every(p => p.includes('='))) return system(parts, o);
  if (parts.length > 2) throw new MathErr('Hệ tối đa 2 phương trình');
  if (!src.includes('=')) {
    const t = parse(src, o);
    if (hasVar(t)) { const P = toPoly(t); return { kind: 'Rút gọn biểu thức', steps: [{ h: show(t, 1), s: show(t) }, { note: 'Nhân phá ngoặc, gom các hạng tử giống nhau', h: polyStr(P, 1), s: polyStr(P) }], ans: { h: polyStr(P, 1), s: polyStr(P) } }; }
    const r = arithSteps(src, o);
    const steps = r.lines.map((l, i) => ({ note: l.note, h: (i ? '= ' : '') + l.h, s: (i ? '= ' : '') + l.s }));
    const ap = approx(r.v);
    if (r.dec) return { kind: 'Tính giá trị biểu thức', steps, ans: { h: fmtNum(r.v, { dec: 1 }), s: fmtNum(r.v, { dec: 1 }) } };
    return { kind: 'Tính giá trị biểu thức', steps, ans: { h: fq(r.v, 1) + (ap ? ' ≈ ' + ap : ''), s: fq(r.v) + (ap ? ' ≈ ' + ap : '') } };
  }
  const sides = src.split('=');
  if (sides.length !== 2 || !sides[0].trim() || !sides[1].trim()) throw new MathErr('Phương trình chỉ có một dấu “=”, hai vế đều phải có');
  const L = parse(sides[0], o), R = parse(sides[1], o);
  let P; try { P = padd(toPoly(L), toPoly(R), -1); } catch (e) { if (e.message === 'nonrational') throw new MathErr('Phương trình có số vô tỉ (π, căn lẻ…): chưa giải được dạng này'); throw e; }
  const vs = vars(P);
  const head = { h: show(L, 1) + ' = ' + show(R, 1), s: show(L) + ' = ' + show(R) };
  if (!vs.length) {
    const ok = P.size === 0;
    return { kind: 'Kiểm tra đẳng thức', steps: [head, { note: 'Tính hai vế', h: fq(toPolyV(L), 1) + ' = ' + fq(toPolyV(R), 1), s: fq(toPolyV(L)) + ' = ' + fq(toPolyV(R)) }], ans: { h: ok ? 'Đúng ✓' : 'Sai ✗ (hai vế không bằng nhau)', s: ok ? 'Đúng' : 'Sai' } };
  }
  if (vs.length > 1) throw new MathErr('Có ' + vs.length + ' ẩn (' + vs.join(', ') + '): cần 2 phương trình, cách nhau bằng dấu “;”');
  const x = vs[0], d = deg(P);
  if (d === 1) return linear(L, R, P, x, head);
  if (d === 2) return quad(L, R, P, x, head);
  throw new MathErr('Phương trình bậc ' + d + ': hiện chỉ giải bậc 1, bậc 2 và hệ 2 ẩn');
}
function toPolyV(t) { const P = toPoly(t); return co(P, ''); }
function hasVar(t) { return t.t === 'x' || (t.a && hasVar(t.a)) || (t.b && hasVar(t.b)); }
const simpleSide = t => { try { const P = toPoly(t); return show(t) === polyStr(P); } catch (e) { return false; } };
function expandStep(L, R, x) {
  const PL = toPoly(L), PR2 = toPoly(R);
  if (simpleSide(L) && simpleSide(R)) return null;
  return { note: /\(/.test(show(L) + show(R)) ? 'Phá ngoặc, thu gọn từng vế' : 'Thu gọn từng vế', h: polyStr(PL, 1) + ' = ' + polyStr(PR2, 1), s: polyStr(PL) + ' = ' + polyStr(PR2), PL, PR: PR2 };
}
function linear(L, R, P, x, head) {
  const steps = [head]; const ex = expandStep(L, R, x); if (ex) steps.push(ex);
  const PL = ex ? ex.PL : toPoly(L), PRr = ex ? ex.PR : toPoly(R);
  const a = co(P, x), b = co(P, '').neg(); // a·x = b
  // chuyển vế: hạng tử có x sang trái, số sang phải
  const lx = co(PL, x), rx = co(PRr, x), lc = co(PL, ''), rc = co(PRr, '');
  const needMove = !rx.zero || !lc.zero;
  if (needMove) {
    const leftT = [lx.zero ? null : term(lx, x), rx.zero ? null : term(rx.neg(), x)].filter(Boolean);
    const rightT = [rc.zero ? null : rc, lc.zero ? null : lc.neg()].filter(Boolean);
    steps.push({ note: 'Chuyển vế: hạng tử có ' + x + ' sang trái, số sang phải (đổi dấu)', h: joinT(leftT, 1) + ' = ' + (rightT.length ? joinT(rightT, 1) : '0'), s: joinT(leftT) + ' = ' + (rightT.length ? joinT(rightT) : '0') });
    if (leftT.length > 1 || rightT.length > 1) steps.push({ note: 'Thu gọn', h: termS(a, x, 1) + ' = ' + fq(b, 1), s: termS(a, x) + ' = ' + fq(b) });
  }
  const v = b.div(a);
  if (!(a.n === 1 && a.d === 1)) steps.push({ note: 'Chia hai vế cho ' + fq(a), h: '<i>' + x + '</i> = ' + fq(b, 1) + ' : ' + par(a, 1), s: x + ' = ' + fq(b) + ' : ' + par(a) });
  if (steps[steps.length - 1].s !== x + ' = ' + fq(v)) steps.push({ note: 'Tính', h: '<i>' + x + '</i> = ' + fq(v, 1), s: x + ' = ' + fq(v) });
  const ap = approx(v);
  const chk = check(L, R, { [x]: v });
  return { kind: 'Phương trình bậc nhất', steps, ans: { h: '<i>' + x + '</i> = ' + fq(v, 1) + (ap ? ' ≈ ' + ap : ''), s: x + ' = ' + fq(v) + (ap ? ' ≈ ' + ap : '') }, check: chk };
}
const term = (c, x) => ({ c, x });
function termS(c, x, html) { const xv = html ? '<i>' + x + '</i>' : x; if (c.n === 1 && c.d === 1) return xv; if (c.n === -1 && c.d === 1) return '−' + xv; return (!html && !c.int ? '(' + fq(c) + ')' : fq(c, html)) + xv; }
function joinT(T, html) { return T.map((t, i) => { const c = isQ(t) ? t : t.c, neg = c.n < 0, a = neg ? c.neg() : c; const s = isQ(t) ? fq(a, html) : termS(a, t.x, html); return (i ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + s; }).join(''); }
function sqrtSimp(n) { // √n = k√m
  let k = 1, m = n; for (let f = 2; f * f <= m; f++) while (m % (f * f) === 0) { m /= f * f; k *= f; } return [k, m];
}
function quad(L, R, P, x, head) {
  const steps = [head]; const ex = expandStep(L, R, x); if (ex) steps.push(ex);
  let a = co(P, x + '^2'), b = co(P, x), c = co(P, '');
  if (a.n < 0) { a = a.neg(); b = b.neg(); c = c.neg(); }
  let std = new Map(); if (!a.zero) std.set(x + '^2', a); if (!b.zero) std.set(x, b); if (!c.zero) std.set('', c);
  if (polyStr(std) + ' = 0' !== steps[steps.length - 1].s) steps.push({ note: 'Chuyển hết sang vế trái, đưa về dạng a' + x + '² + b' + x + ' + c = 0', h: polyStr(std, 1) + ' = 0', s: polyStr(std) + ' = 0' });
  // hệ số phân số → nhân cho mẫu chung
  const L2 = [a, b, c].reduce((m, q) => m / gcd(m, q.d) * q.d, 1);
  if (L2 > 1) { a = a.mul(new Q(L2)); b = b.mul(new Q(L2)); c = c.mul(new Q(L2)); std = new Map(); if (!a.zero) std.set(x + '^2', a); if (!b.zero) std.set(x, b); if (!c.zero) std.set('', c); steps.push({ note: 'Nhân hai vế với ' + L2 + ' cho hết phân số', h: polyStr(std, 1) + ' = 0', s: polyStr(std) + ' = 0' }); }
  const g = gcd(gcd(a.n, b.n), c.n); if (g > 1) { a = new Q(a.n / g); b = new Q(b.n / g); c = new Q(c.n / g); std = new Map(); if (!a.zero) std.set(x + '^2', a); if (!b.zero) std.set(x, b); if (!c.zero) std.set('', c); steps.push({ note: 'Chia hai vế cho ' + g, h: polyStr(std, 1) + ' = 0', s: polyStr(std) + ' = 0' }); }
  const A = a.n, B = b.n, C = c.n; // nguyên
  steps.push({ note: 'Hệ số', h: 'a = ' + fq(a, 1) + ', b = ' + fq(b, 1) + ', c = ' + fq(c, 1), s: 'a = ' + fq(a) + ', b = ' + fq(b) + ', c = ' + fq(c) });
  const D = B * B - 4 * A * C;
  steps.push({ note: 'Tính biệt thức Δ = b² − 4ac', h: 'Δ = ' + par(b, 1) + '<sup>2</sup> − 4 × ' + par(a, 1) + ' × ' + par(c, 1) + ' = ' + fmtNum(D), s: 'Δ = ' + par(b) + '² − 4 × ' + par(a) + ' × ' + par(c) + ' = ' + fmtNum(D) });
  const X = '<i>' + x + '</i>';
  if (D < 0) {
    steps.push({ note: 'Δ < 0', h: 'Phương trình vô nghiệm', s: 'Phương trình vô nghiệm' });
    return { kind: 'Phương trình bậc hai', steps, ans: { h: 'Vô nghiệm (Δ < 0)', s: 'Vô nghiệm' } };
  }
  if (D === 0) {
    const v = new Q(-B, 2 * A);
    steps.push({ note: 'Δ = 0 → nghiệm kép ' + x + ' = −b / 2a', h: X + '<sub>1</sub> = ' + X + '<sub>2</sub> = ' + fq(new Q(-B), 1) + ' : ' + (2 * A) + ' = ' + fq(v, 1), s: x + '1 = ' + x + '2 = ' + (-B) + ' : ' + (2 * A) + ' = ' + fq(v) });
    return { kind: 'Phương trình bậc hai', steps, ans: { h: 'Nghiệm kép ' + X + ' = ' + fq(v, 1), s: 'Nghiệm kép ' + x + ' = ' + fq(v) }, check: check(L, R, { [x]: v }) };
  }
  const [k, m] = sqrtSimp(D);
  const sq = m === 1 ? String(k) : (k > 1 ? k : '') + '√' + m;
  steps.push({ note: 'Δ > 0 → hai nghiệm phân biệt ' + x + ' = (−b ± √Δ) / 2a', h: '√Δ = √' + fmtNum(D) + (m === 1 || k > 1 ? ' = ' + sq : ''), s: '√Δ = √' + D + (m === 1 || k > 1 ? ' = ' + sq : '') });
  const res = [];
  if (m === 1) {
    const v1 = new Q(-B + k, 2 * A), v2 = new Q(-B - k, 2 * A);
    steps.push({ h: X + '<sub>1</sub> = (' + fmtNum(new Q(-B)) + ' + ' + k + ') : ' + (2 * A) + ' = ' + fq(v1, 1), s: x + '1 = (' + fmtNum(new Q(-B)) + ' + ' + k + ') : ' + (2 * A) + ' = ' + fq(v1) });
    steps.push({ h: X + '<sub>2</sub> = (' + fmtNum(new Q(-B)) + ' − ' + k + ') : ' + (2 * A) + ' = ' + fq(v2, 1), s: x + '2 = (' + fmtNum(new Q(-B)) + ' − ' + k + ') : ' + (2 * A) + ' = ' + fq(v2) });
    const ap1 = approx(v1), ap2 = approx(v2);
    return { kind: 'Phương trình bậc hai', steps, ans: { h: X + '<sub>1</sub> = ' + fq(v1, 1) + ', ' + X + '<sub>2</sub> = ' + fq(v2, 1), s: x + '1 = ' + fq(v1) + (ap1 ? ' ≈ ' + ap1 : '') + ', ' + x + '2 = ' + fq(v2) + (ap2 ? ' ≈ ' + ap2 : '') }, check: [check(L, R, { [x]: v1 }), check(L, R, { [x]: v2 })].join(' · ') };
  }
  // nghiệm vô tỉ: (−B ± k√m) / 2A, rút gọn ước chung
  const g2 = gcd(gcd(B, k), 2 * A); let p = -B / g2, kk = k / g2, q = 2 * A / g2; if (q < 0) { p = -p; kk = -kk; q = -q; }
  const r = (sgn) => (p ? fmtNum(new Q(p)) + (sgn > 0 ? ' + ' : ' − ') : (sgn > 0 ? '' : '−')) + (Math.abs(kk) > 1 ? Math.abs(kk) : '') + '√' + m;
  const vv = s => (-B + s * Math.sqrt(D)) / (2 * A);
  const f1 = q === 1 ? r(1) : '(' + r(1) + ') / ' + q, f2 = q === 1 ? r(-1) : '(' + r(-1) + ') / ' + q;
  steps.push({ h: X + '<sub>1</sub> = ' + f1 + ' ≈ ' + fmtNum(vv(1)), s: x + '1 = ' + f1 + ' ≈ ' + fmtNum(vv(1)) });
  steps.push({ h: X + '<sub>2</sub> = ' + f2 + ' ≈ ' + fmtNum(vv(-1)), s: x + '2 = ' + f2 + ' ≈ ' + fmtNum(vv(-1)) });
  return { kind: 'Phương trình bậc hai', steps, ans: { h: X + '<sub>1</sub> = ' + f1 + ', ' + X + '<sub>2</sub> = ' + f2, s: x + '1 = ' + f1 + ', ' + x + '2 = ' + f2 } };
}
/* thử lại: thay nghiệm vào hai vế */
function sub(t, env) { if (t.t === 'x') { if (!(t.n in env)) throw new MathErr('?'); return N(env[t.n]); } const r = Object.assign({}, t); if (t.a) r.a = sub(t.a, env); if (t.b) r.b = sub(t.b, env); if (r.t === 'b' && r.im) r.im = 0; return r; }
function check(L, R, env) {
  try { const a = evalTree(sub(L, env)), b = evalTree(sub(R, env)); const ok = isQ(a) && isQ(b) ? a.eq(b) : Math.abs(num(a) - num(b)) < 1e-9 * Math.max(1, Math.abs(num(a))); return 'Thử lại ' + Object.entries(env).map(([k, v]) => k + ' = ' + fq(v)).join(', ') + ': vế trái = ' + fq(a) + ', vế phải = ' + fq(b) + (ok ? ' ✓' : ' ✗'); } catch (e) { return ''; }
}
/* hệ 2 phương trình bậc nhất 2 ẩn: phương pháp thế */
function system(parts, o) {
  const eqs = parts.map(p => { const [l, r] = p.split('='); if (!l.trim() || !r.trim() || p.split('=').length !== 2) throw new MathErr('Mỗi phương trình cần đúng một dấu “=”'); const L = parse(l, o), R = parse(r, o); return { L, R, P: padd(toPoly(L), toPoly(R), -1) }; });
  const vs = vars(new Map([...eqs[0].P, ...eqs[1].P]));
  if (vs.length !== 2) throw new MathErr('Hệ cần đúng 2 ẩn (ví dụ x và y)');
  if (eqs.some(e => deg(e.P) > 1)) throw new MathErr('Hiện chỉ giải hệ bậc nhất 2 ẩn');
  const [u, w] = vs;
  // dạng chuẩn a·u + b·w = c
  const F = eqs.map(e => ({ a: co(e.P, u), b: co(e.P, w), c: co(e.P, '').neg() }));
  const std = f => { const T = [f.a.zero ? null : term(f.a, u), f.b.zero ? null : term(f.b, w)].filter(Boolean); return { h: (T.length ? joinT(T, 1) : '0') + ' = ' + fq(f.c, 1), s: (T.length ? joinT(T) : '0') + ' = ' + fq(f.c) }; };
  const steps = [{ note: 'Hệ phương trình', h: eqs.map(e => show(e.L, 1) + ' = ' + show(e.R, 1)).join('<br>'), s: eqs.map(e => show(e.L) + ' = ' + show(e.R)).join('; ') }];
  const s0 = std(F[0]), s1 = std(F[1]);
  if (s0.s !== show(eqs[0].L) + ' = ' + show(eqs[0].R) || s1.s !== show(eqs[1].L) + ' = ' + show(eqs[1].R)) steps.push({ note: 'Đưa về dạng a' + u + ' + b' + w + ' = c', h: s0.h + '<br>' + s1.h, s: s0.s + '; ' + s1.s });
  const D = F[0].a.mul(F[1].b).sub(F[0].b.mul(F[1].a));
  if (!isQ(D)) throw new MathErr('Số quá lớn');
  if (D.zero) {
    const Dx = F[0].c.mul(F[1].b).sub(F[0].b.mul(F[1].c)), Dy = F[0].a.mul(F[1].c).sub(F[0].c.mul(F[1].a));
    const inf = Dx.zero && Dy.zero;
    steps.push({ note: 'Hai phương trình có hệ số tỉ lệ', h: inf ? 'Hai phương trình là một → vô số nghiệm' : 'Hai phương trình mâu thuẫn → vô nghiệm', s: inf ? 'Vô số nghiệm' : 'Vô nghiệm' });
    return { kind: 'Hệ phương trình', steps, ans: { h: inf ? 'Vô số nghiệm' : 'Vô nghiệm', s: inf ? 'Vô số nghiệm' : 'Vô nghiệm' } };
  }
  // chọn phương trình + ẩn có hệ số gọn nhất để rút
  const cand = [];
  F.forEach((f, i) => [[u, f.a, w, f.b], [w, f.b, u, f.a]].forEach(([v, cv, z, cz]) => { if (!cv.zero) cand.push({ i, v, cv, z, cz, sc: (Math.abs(cv.n) === 1 && cv.d === 1 ? 0 : cv.int ? 1 : 2) + i * .1 + (v === u ? 0 : .05) }); }));
  cand.sort((a, b) => a.sc - b.sc); const pk = cand[0], f = F[pk.i], g = F[1 - pk.i];
  const zv = pk.z === u ? 'a' : 'b';
  // v = (c − cz·z) / cv
  const k0 = f.c.div(pk.cv), k1 = pk.cz.neg().div(pk.cv); // v = k0 + k1·z
  const vExpr = (html) => { const T = [k1.zero ? null : term(k1, pk.z), k0.zero ? null : k0].filter(Boolean); return T.length ? joinT(T, html) : '0'; };
  const V = html => html ? '<i>' + pk.v + '</i>' : pk.v;
  steps.push({ note: 'Từ phương trình (' + (pk.i + 1) + '), rút ' + pk.v + ' theo ' + pk.z, h: V(1) + ' = ' + vExpr(1), s: pk.v + ' = ' + vExpr() });
  // thế vào pt còn lại: gv·(k0 + k1 z) + gz·z = gc
  const gv = pk.v === u ? g.a : g.b, gz = pk.z === u ? g.a : g.b;
  const show2 = html => {
    const inner = vExpr(html), P = [];
    if (!gv.zero) { const a = gv.n < 0 ? gv.neg() : gv; P.push({ neg: gv.n < 0, s: (a.n === 1 && a.d === 1 ? '' : fq(a, html)) + '(' + inner + ')', k: pk.v }); }
    if (!gz.zero) P.push({ neg: gz.n < 0, s: termS(gz.n < 0 ? gz.neg() : gz, pk.z, html), k: pk.z });
    P.sort((a, b) => a.k === u ? -1 : b.k === u ? 1 : 0);
    return (P.length ? P.map((t, i) => (i ? (t.neg ? ' − ' : ' + ') : (t.neg ? '−' : '')) + t.s).join('') : '0') + ' = ' + fq(g.c, html);
  };
  steps.push({ note: 'Thế vào phương trình (' + (2 - pk.i) + ')', h: show2(1), s: show2() });
  const A1 = gv.mul(k1).add(gz), B1 = g.c.sub(gv.mul(k0)); // A1·z = B1
  const ex1 = new Map(); const t1 = gv.mul(k1), t0 = gv.mul(k0); if (!t1.zero) ex1.set(pk.z, t1); if (!t0.zero) ex1.set('', t0); let ex2 = padd(ex1, gz.zero ? new Map() : new Map([[pk.z, gz]]));
  steps.push({ note: 'Phá ngoặc, thu gọn', h: polyStr(padd(ex1, gz.zero ? new Map() : new Map([[pk.z, gz]])), 1) + ' = ' + fq(g.c, 1), s: polyStr(ex2) + ' = ' + fq(g.c) });
  steps.push({ note: 'Chuyển vế', h: termS(A1, pk.z, 1) + ' = ' + fq(B1, 1), s: termS(A1, pk.z) + ' = ' + fq(B1) });
  const zVal = B1.div(A1);
  steps.push({ note: A1.n === 1 && A1.d === 1 ? '' : 'Chia hai vế cho ' + fq(A1), h: '<i>' + pk.z + '</i> = ' + fq(zVal, 1), s: pk.z + ' = ' + fq(zVal) });
  const vVal = k0.add(k1.mul(zVal));
  steps.push({ note: 'Thay ' + pk.z + ' = ' + fq(zVal) + ' vào ' + pk.v + ' = ' + vExpr(), h: V(1) + ' = ' + fq(vVal, 1), s: pk.v + ' = ' + fq(vVal) });
  const env = { [pk.v]: vVal, [pk.z]: zVal };
  const chk = eqs.map((e, i) => '(' + (i + 1) + ') ' + check(e.L, e.R, env).replace(/^Thử lại [^:]*: /, '')).join(' · ');
  const av = [u, w].map(k => (k) + ' = ' + fq(env[k]));
  return { kind: 'Hệ phương trình bậc nhất 2 ẩn', steps, ans: { h: [u, w].map(k => '<i>' + k + '</i> = ' + fq(env[k], 1)).join(', '), s: av.join(', ') }, check: 'Thử lại ' + av.join(', ') + ': ' + chk };
}
