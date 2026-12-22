/* Sổ Mây · ô nhập toán có cấu trúc (phân số, mũ, căn…) như máy tính Math */
export const ATOM = { ans: 'Ans', pi: 'π', e: 'e' };
const STRUCT = { frac: ['a', 'b'], pow: ['a'], sqrt: ['a'], root: ['n', 'a'], log: ['n', 'a'], abs: ['a'], mixed: ['w', 'a', 'b'], sub: ['a'] };
const OPS = { '×': '*', '÷': '÷', '−': '-', '-': '-', '+': '+', '=': '=', ',': '.', '.': '.' };

export class MField {
  constructor() { this.root = []; this.cur = { L: this.root, i: 0 }; }
  clear() { this.root.length = 0; this.cur = { L: this.root, i: 0 }; }
  empty() { return !this.root.length; }
  /* mọi vị trí con trỏ theo thứ tự đọc */
  positions() {
    const out = [];
    const walk = L => { for (let i = 0; i <= L.length; i++) { out.push({ L, i }); const it = L[i]; if (it && STRUCT[it.t]) STRUCT[it.t].forEach(k => walk(it[k])); } };
    walk(this.root); return out;
  }
  idx() { const P = this.positions(); return P.findIndex(p => p.L === this.cur.L && p.i === this.cur.i); }
  left() { const P = this.positions(), k = this.idx(); if (k > 0) this.cur = P[k - 1]; }
  right() { const P = this.positions(), k = this.idx(); if (k < P.length - 1) this.cur = P[k + 1]; }
  parentOf(L) { // [item, key, list chứa item, index]
    let res = null;
    const walk = (A) => A.forEach((it, i) => { if (STRUCT[it.t]) STRUCT[it.t].forEach(k => { if (it[k] === L) res = [it, k, A, i]; else walk(it[k]); }); });
    walk(this.root); return res;
  }
  put(it) { this.cur.L.splice(this.cur.i, 0, it); this.cur.i++; }
  /* chèn ký tự / cấu trúc */
  key(k) {
    const c = this.cur;
    if (k === 'frac') {
      // gom số/biến ngay trước con trỏ làm tử số
      let j = c.i; while (j > 0 && c.L[j - 1].t === 'c' && /^[0-9.,a-zπ]$/.test(c.L[j - 1].v)) j--;
      const a = c.L.splice(j, c.i - j); const it = { t: 'frac', a, b: [] }; c.L.splice(j, 0, it);
      this.cur = a.length ? { L: it.b, i: 0 } : { L: it.a, i: 0 }; return;
    }
    if (k === 'sq') { this.put({ t: 'pow', a: [{ t: 'c', v: '2' }] }); return; }
    if (k === 'cube') { this.put({ t: 'pow', a: [{ t: 'c', v: '3' }] }); return; }
    if (k === 'inv') { this.put({ t: 'pow', a: [{ t: 'c', v: '-' }, { t: 'c', v: '1' }] }); return; }
    if (k === 'pow' || k === 'ten') { if (k === 'ten') { this.put({ t: 'c', v: '×' }); this.put({ t: 'c', v: '1' }); this.put({ t: 'c', v: '0' }); } const it = { t: 'pow', a: [] }; this.put(it); this.cur = { L: it.a, i: 0 }; return; }
    if (k === 'sqrt' || k === 'abs') { const it = { t: k, a: [] }; this.put(it); this.cur = { L: it.a, i: 0 }; return; }
    if (k === 'cbrt') { const it = { t: 'root', n: [{ t: 'c', v: '3' }], a: [] }; this.put(it); this.cur = { L: it.a, i: 0 }; return; }
    if (k === 'root' || k === 'log' || k === 'mixed') { const it = k === 'mixed' ? { t: 'mixed', w: [], a: [], b: [] } : { t: k, n: [], a: [] }; this.put(it); this.cur = { L: it[k === 'mixed' ? 'w' : 'n'], i: 0 }; return; }
    this.put({ t: 'c', v: k });
  }
  del() {
    const c = this.cur;
    if (c.i > 0) {
      const it = c.L[c.i - 1];
      if (STRUCT[it.t]) { // vào trong cấu trúc, xoá từ cuối
        const ks = STRUCT[it.t], last = it[ks[ks.length - 1]];
        if (ks.every(k => !it[k].length)) { c.L.splice(c.i - 1, 1); c.i--; } else this.cur = { L: last, i: last.length };
        return;
      }
      c.L.splice(c.i - 1, 1); c.i--; return;
    }
    // đầu một ô con: nếu cấu trúc rỗng thì bỏ nó, không thì ra trước nó
    const p = this.parentOf(c.L); if (!p) return;
    const [it, , A, i] = p;
    if (STRUCT[it.t].every(k => !it[k].length)) { A.splice(i, 1); this.cur = { L: A, i }; }
    else this.cur = { L: A, i };
  }
  /* chuỗi cho bộ giải (math.js) */
  text(o = {}) {
    const S = L => L.map((it, i) => {
      if (it.t === 'c') {
        if (it.v === '°') return o.rad ? '*(pi/180)' : '';
        if (it.v === 'Ans') return 'ans';
        return OPS[it.v] != null ? OPS[it.v] : it.v;
      }
      const g = k => '(' + (S(it[k]) || '0') + ')';
      switch (it.t) {
        case 'frac': return '(' + g('a') + '/' + g('b') + ')';
        case 'pow': return '^' + g('a');
        case 'sqrt': return 'sqrt' + g('a');
        case 'abs': return 'abs' + g('a');
        case 'root': return '(' + g('a') + '^(1/' + g('n') + '))';
        case 'log': return it.n.length ? '(ln' + g('a') + '/ln' + g('n') + ')' : 'log' + g('a');
        case 'mixed': return '(' + g('w') + '+' + g('a') + '/' + g('b') + ')';
      }
      return '';
    }).join('');
    return S(this.root);
  }
  /* chuỗi dễ đọc để ghi lên trang */
  plain() {
    const sup = s => /^[0-9-]+$/.test(s) ? [...s].map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('') : '^(' + s + ')';
    const S = L => L.map(it => {
      if (it.t === 'c') return it.v === '.' ? ',' : it.v;
      const g = k => S(it[k]);
      switch (it.t) {
        case 'frac': return (it.a.length > 1 ? '(' + g('a') + ')' : g('a')) + '/' + (it.b.length > 1 ? '(' + g('b') + ')' : g('b'));
        case 'pow': return sup(g('a'));
        case 'sqrt': return '√(' + g('a') + ')';
        case 'abs': return '|' + g('a') + '|';
        case 'root': return (g('n') === '3' ? '∛' : g('n') + '√') + '(' + g('a') + ')';
        case 'log': return 'log' + (it.n.length ? '_' + g('n') : '') + '(' + g('a') + ')';
        case 'mixed': return g('w') + ' ' + g('a') + '/' + g('b');
      }
    }).join('');
    return S(this.root).replace(/([+−×÷=])/g, ' $1 ').replace(/\s+/g, ' ').trim();
  }
  /* html có con trỏ */
  html(showCur = true) {
    const cur = this.cur;
    const S = (L, top) => {
      let h = '';
      for (let i = 0; i <= L.length; i++) {
        if (showCur && cur.L === L && cur.i === i) h += '<span class="mf-cur"></span>';
        const it = L[i]; if (!it) break;
        if (it.t === 'c') { h += '<span class="mf-c' + (/^[a-z]$/.test(it.v) ? ' v' : /^[+−×÷=-]$/.test(it.v) ? ' o' : '') + '">' + esc(it.v === '.' ? ',' : it.v === '-' ? '−' : it.v) + '</span>'; continue; }
        const g = k => '<span class="mf-s' + (it[k].length || (showCur && cur.L === it[k]) ? '' : ' e') + '">' + S(it[k]) + '</span>';
        switch (it.t) {
          case 'frac': h += '<span class="mf-fr">' + g('a') + g('b') + '</span>'; break;
          case 'pow': h += '<sup class="mf-pw">' + g('a') + '</sup>'; break;
          case 'sqrt': h += '<span class="mf-rt"><span class="mf-rs">√</span><span class="mf-ri">' + g('a') + '</span></span>'; break;
          case 'root': h += '<span class="mf-rt"><sup class="mf-rn">' + g('n') + '</sup><span class="mf-rs">√</span><span class="mf-ri">' + g('a') + '</span></span>'; break;
          case 'abs': h += '<span class="mf-ab">|' + g('a') + '|</span>'; break;
          case 'log': h += '<span class="mf-c">log</span><sub class="mf-lb">' + g('n') + '</sub><span class="mf-p">(</span>' + g('a') + '<span class="mf-p">)</span>'; break;
          case 'mixed': h += g('w') + '<span class="mf-fr">' + g('a') + g('b') + '</span>'; break;
        }
      }
      return h;
    };
    return S(this.root, 1) || '';
  }
  /* nạp lại từ chuỗi đơn giản (chỉ ký tự) */
  setChars(s) { this.clear(); [...s].forEach(ch => ch !== ' ' && this.put({ t: 'c', v: ch })); }
  clone() { const m = new MField(); m.root = JSON.parse(JSON.stringify(this.root)); m.cur = { L: m.root, i: m.root.length }; return m; }
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
