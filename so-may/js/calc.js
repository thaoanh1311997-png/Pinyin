/* Sổ Mây · máy tính cầm tay nổi: Cơ bản · Khoa học · Giải toán (chỉ cách làm từng bước) */
import { $, $$, h, esc, clamp, toast, isPhone } from './ui.js';
import { calc, fmtNum, solve, approx, MathErr, Q } from './math.js';

const dev = (k, d) => { try { const v = localStorage.getItem('sm.dev.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const setDev = (k, v) => { try { localStorage.setItem('sm.dev.' + k, JSON.stringify(v)); } catch (e) {} };

const BASIC = [
  ['C', 'clr', 'fn'], ['⌫', 'del', 'fn'], ['%', '%', 'op'], ['÷', ':', 'op'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×', 'op'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['−', '-', 'op'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'op'],
  ['±', 'neg', 'fn'], ['0', '0'], [',', '.'], ['=', 'eq', 'eq']
];
const SCI = [
  ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['π', 'π'], ['e', 'e'],
  ['ln', 'ln('], ['log', 'log('], ['√', '√('], ['x²', '^2'], ['xʸ', '^'],
  ['(', '('], [')', ')'], ['n!', '!'], ['1/x', 'inv'], ['Ans', 'Ans']
];
const EX = ['(3 + 5) × 2 − 12 : 4', '1/2 + 2/3', '2x + 5 = 17', 'x² − 5x + 6 = 0', '2x + y = 7; x − y = 2'];
const SKEYS = [['x', 'x'], ['y', 'y'], ['²', '²'], ['√', '√('], ['(', '('], [')', ')'], ['=', ' = '], [';', '; '], ['×', ' × '], [':', ' : '], ['/', '/']];

let C = null; // panel đang mở

export function openCalc(opt = {}) {
  if (C) { C.el.classList.add('pulse'); setTimeout(() => C && C.el.classList.remove('pulse'), 400); if (opt.tab) tab(opt.tab); return C; }
  const el = h(`<div class="calc" role="dialog" aria-label="Máy tính">
    <div class="cc-head"><span class="cc-grip" aria-hidden="true"></span>
      <div class="cc-tabs"><button data-t="basic">🧮 Cơ bản</button><button data-t="sci">🔬 Khoa học</button><button data-t="solve">✏️ Giải toán</button></div>
      <button class="cc-x" aria-label="Đóng">✕</button></div>
    <div class="cc-pane" data-p="calc">
      <div class="cc-disp"><div class="cc-top"><button class="cc-deg" hidden>DEG</button><div class="cc-ex"></div></div><div class="cc-res">0</div></div>
      <div class="cc-acts"><button data-a="put">✍️ Ghi lên trang</button><button data-a="copy">📋 Chép</button></div>
      <div class="cc-sci"></div><div class="cc-keys"></div>
    </div>
    <div class="cc-pane" data-p="solve" hidden>
      <div class="cs-box"><textarea class="cs-in" rows="2" placeholder="Nhập phép tính hoặc phương trình…" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
        <div class="cs-keys">${SKEYS.map(([l, v]) => `<button data-k="${esc(v)}">${esc(l)}</button>`).join('')}<button data-k="del" aria-label="Xoá">⌫</button></div>
        <button class="cs-go">Giải và chỉ cách làm</button></div>
      <div class="cs-out"><div class="cs-ex"><div class="cs-lbl">Thử ví dụ</div>${EX.map(x => `<button class="cs-eg">${esc(x)}</button>`).join('')}
        <p class="cs-tip">Tính biểu thức, phân số · phương trình bậc 1, bậc 2 · hệ 2 ẩn (cách nhau bằng dấu <b>;</b>)</p></div></div>
    </div></div>`);
  document.body.appendChild(el);
  const st = { ex: [], done: false, ans: null, deg: dev('calcDeg', true), last: null, solved: null };
  C = { el, st, opt }; window.__smCalcClose = closeCalc;
  // bàn phím
  const keyBtn = ([l, v, k]) => `<button class="ck ${k || 'num'}" data-v="${esc(v)}">${esc(l)}</button>`;
  $('.cc-keys', el).innerHTML = BASIC.map(keyBtn).join('');
  $('.cc-sci', el).innerHTML = SCI.map(([l, v]) => `<button class="ck sf" data-v="${esc(v)}">${l === 'xʸ' ? 'x<sup>y</sup>' : l === 'x²' ? 'x<sup>2</sup>' : esc(l)}</button>`).join('');
  el.addEventListener('click', e => {
    const k = e.target.closest('.ck'); if (k) { press(k.dataset.v); return; }
    const t = e.target.closest('[data-t]'); if (t) { tab(t.dataset.t); return; }
    const a = e.target.closest('[data-a]'); if (a) { act(a.dataset.a); return; }
    if (e.target.closest('.cc-x')) { closeCalc(); return; }
    if (e.target.closest('.cc-deg')) { st.deg = !st.deg; setDev('calcDeg', st.deg); paint(); return; }
    const sk = e.target.closest('.cs-keys [data-k]'); if (sk) { sKey(sk.dataset.k); return; }
    const eg = e.target.closest('.cs-eg'); if (eg) { $('.cs-in', el).value = eg.textContent; fitIn(); runSolve(); return; }
    if (e.target.closest('.cs-go')) { runSolve(); return; }
    const sa = e.target.closest('[data-s]'); if (sa) { sAct(sa.dataset.s); return; }
  });
  // giữ bàn phím ảo không bật khi bấm phím của máy tính
  el.addEventListener('pointerdown', e => { if (e.target.closest('.ck, .cs-keys button, .cc-tabs button')) e.preventDefault(); e.stopPropagation(); });
  el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  const inp = $('.cs-in', el);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runSolve(); } e.stopPropagation(); });
  inp.addEventListener('input', fitIn);
  document.addEventListener('keydown', onKey, true);
  drag();
  tab(opt.tab || dev('calcTab', 'basic'));
  paint();
  requestAnimationFrame(() => el.classList.add('on'));
  return C;
}
export function closeCalc() {
  if (!C) return; const el = C.el; C = null; window.__smCalcClose = null; document.removeEventListener('keydown', onKey, true);
  el.classList.remove('on'); setTimeout(() => el.remove(), 200);
}
export const calcOpen = () => !!C;

function tab(t) {
  const el = C.el; setDev('calcTab', t); C.tab = t;
  $$('.cc-tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('[data-p="calc"]', el).hidden = t === 'solve'; $('[data-p="solve"]', el).hidden = t !== 'solve';
  $('.cc-sci', el).hidden = t !== 'sci'; $('.cc-deg', el).hidden = t !== 'sci';
  el.classList.toggle('sci', t === 'sci'); el.classList.toggle('solve', t === 'solve');
  place();
}

/* ---------- máy tính thường / khoa học ---------- */
const isDigit = v => /^[0-9.]$/.test(v);
function press(v) {
  const st = C.st;
  if (v === 'clr') { st.ex = []; st.done = false; st.err = null; return paint(); }
  if (v === 'del') { if (st.done) { st.done = false; } else st.ex.pop(); st.err = null; return paint(); }
  if (v === 'eq') {
    if (!st.ex.length) return;
    try { const r = calc(src(), opts()); st.ans = r; st.last = { ex: show(st.ex) + closers(), r }; st.done = true; st.err = null; }
    catch (e) { st.err = e instanceof MathErr ? e.message : 'Phép tính chưa đúng'; }
    return paint();
  }
  if (st.done) { // bấm tiếp sau dấu =
    st.done = false;
    if (isDigit(v) || /^(sin|cos|tan|ln|log|√)\(|^[πe(]$|^Ans$/.test(v)) st.ex = [];
    else st.ex = ['Ans'];
  }
  st.err = null;
  if (v === 'neg') {
    let i = st.ex.length; while (i > 0 && isDigit(st.ex[i - 1])) i--;
    if (i < st.ex.length) { if (st.ex[i - 1] === '(−') st.ex.splice(i - 1, 1); else st.ex.splice(i, 0, '(−'); }
    else st.ex.push('(−');
    return paint();
  }
  if (v === 'inv') { st.ex = st.ex.length ? ['1/(', ...st.ex, ')'] : ['1/(']; return paint(); }
  if (v === '.') { let i = st.ex.length; while (i > 0 && /^[0-9]$/.test(st.ex[i - 1])) i--; if (st.ex[i - 1] === '.') return; if (i === st.ex.length) st.ex.push('0'); }
  // hai phép tính liền nhau → thay phép trước
  if (/^[+\-×:]$/.test(v) && /^[+\-×:]$/.test(st.ex[st.ex.length - 1] || '') ) st.ex.pop();
  if (/^[+×:%]$/.test(v) && !st.ex.length) st.ex.push('0');
  st.ex.push(v);
  paint();
}
const opts = () => ({ deg: C.st.deg, ans: C.st.ans });
const mathOf = t => ({ '×': '*', ':': '÷', '(−': '(-', 'Ans': 'ans', '1/(': '1/(' })[t] || t;
function src() { return C.st.ex.map(mathOf).join('') + closers(); }
function closers() { let n = 0; C.st.ex.forEach(t => { n += (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length; }); return ')'.repeat(Math.max(0, n)); }
function show(ex) { return ex.map(t => ({ '.': ',', '-': '−', '(−': '(−', '^2': '²' })[t] || t).join('').replace(/\^(\d+)/g, (m, d) => [...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')).replace(/([+−×:])/g, ' $1 ').replace(/\(\s−\s/g, '(−').replace(/^\s−\s/, '−').replace(/\s+/g, ' ').trim(); }
function paint() {
  const st = C.st, el = C.el;
  const exEl = $('.cc-ex', el), res = $('.cc-res', el);
  $('.cc-deg', el).textContent = st.deg ? 'DEG' : 'RAD';
  if (st.done && st.last) { exEl.innerHTML = esc(st.last.ex) + ' ='; res.textContent = fmtV(st.last.r); res.className = 'cc-res big'; }
  else {
    const cl = closers();
    exEl.innerHTML = st.ex.length ? esc(show(st.ex)) + (cl ? '<span class="gh">' + cl + '</span>' : '') : '';
    let pv = '';
    if (st.err) { res.textContent = st.err; res.className = 'cc-res err'; }
    else {
      try { if (st.ex.length && !/^[0-9.]+$/.test(st.ex.join(''))) pv = fmtV(calc(src(), opts())); } catch (e) {}
      if (!st.ex.length) { res.textContent = '0'; res.className = 'cc-res'; }
      else if (pv) { res.textContent = pv; res.className = 'cc-res pv'; }
      else { res.textContent = /^[0-9.]+$/.test(st.ex.join('')) ? fmtNum(+st.ex.join('') || 0) + (st.ex[st.ex.length - 1] === '.' ? ',' : '') : ' '; res.className = 'cc-res pv'; }
    }
    exEl.scrollLeft = exEl.scrollWidth;
  }
  const r = res.textContent.length; res.style.fontSize = r > 16 ? '22px' : r > 11 ? '28px' : '';
}
function fmtV(v) { if (v instanceof Q && !v.int) return fmtNum(v.v); return fmtNum(v); }
function act(a) {
  const st = C.st; if (!st.last && !st.ex.length) return;
  let line;
  if (st.done && st.last) line = st.last.ex + ' = ' + fmtV(st.last.r);
  else { try { line = show(st.ex) + closers() + ' = ' + fmtV(calc(src(), opts())); } catch (e) { line = show(st.ex); } }
  if (a === 'copy') copy(line);
  if (a === 'put') put(line);
}
function onKey(e) {
  if (!C || C.tab === 'solve' || e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const m = { Enter: 'eq', '=': 'eq', Backspace: 'del', Escape: 'clr', '*': '×', x: '×', '/': ':', ':': ':', ',': '.', '.': '.', '+': '+', '-': '-', '%': '%', '(': '(', ')': ')', '^': '^', '!': '!' }[e.key] || (/^[0-9]$/.test(e.key) ? e.key : null);
  if (!m) return; e.preventDefault(); e.stopPropagation(); press(m);
  const b = $$('.ck', C.el).find(x => x.dataset.v === m); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); }
}

/* ---------- giải toán ---------- */
function fitIn() { const i = $('.cs-in', C.el); i.style.height = 'auto'; i.style.height = Math.min(120, i.scrollHeight + 2) + 'px'; }
function sKey(k) {
  const i = $('.cs-in', C.el);
  if (k === 'del') { const a = i.selectionStart, b = i.selectionEnd; if (a !== b) i.setRangeText('', a, b, 'end'); else if (a > 0) i.setRangeText('', a - 1, a, 'end'); }
  else { const a = i.selectionStart == null ? i.value.length : i.selectionStart; i.setRangeText(k, a, i.selectionEnd == null ? a : i.selectionEnd, 'end'); }
  fitIn();
}
function runSolve() {
  const i = $('.cs-in', C.el), out = $('.cs-out', C.el), q = i.value.trim();
  if (!q) { i.focus(); return; }
  i.blur();
  let r;
  try { r = solve(q, { deg: C.st.deg }); }
  catch (e) {
    const words = /[a-zA-ZÀ-ỹ]{3,}/.test(q.replace(/sin|cos|tan|log|ln|sqrt|pi/gi, ''));
    const msg = words ? 'Đây là bài toán có lời: phần giải từng bước chỉ đọc được phép tính và phương trình' : e instanceof MathErr ? e.message : 'Chưa hiểu đề này';
    out.innerHTML = `<div class="cs-err">😅 ${esc(msg)}</div>${words ? `<button class="cs-ai" data-s="ai">🤖 Nhờ AI giải bài toán có lời</button><p class="cs-tip">AI giải có thể sai, nhớ xem lại từng bước nha.</p>` : `<p class="cs-tip">Ví dụ cách nhập: <b>2x + 5 = 17</b>, <b>x² − 4 = 0</b>, <b>x + y = 10; x − y = 4</b></p>`}`;
    C.st.solved = null; C.st.q = q; return;
  }
  C.st.solved = { q, r };
  out.innerHTML = `<div class="cs-kind">${esc(r.kind)}</div>
    <ol class="cs-steps">${r.steps.map((s, k) => `<li>${s.note ? `<div class="cs-note">${esc(s.note)}</div>` : ''}<div class="cs-m">${s.h}</div></li>`).join('')}</ol>
    <div class="cs-ans"><span>Đáp số</span><b>${r.ans.h}</b></div>
    ${r.check ? `<div class="cs-chk">${esc(r.check)}</div>` : ''}
    <div class="cc-acts"><button data-s="put">✍️ Ghi lên trang</button><button data-s="copy">📋 Chép</button></div>`;
  out.scrollTop = 0;
}
function solvedText() {
  const s = C.st.solved; if (!s) return '';
  const L = s.r.steps.map((x, k) => (x.note ? x.note + ':\n   ' : '') + x.s.replace(/; /g, '\n   '));
  return [s.q, ...L.slice(1).map(l => '→ ' + l), 'Đáp số: ' + s.r.ans.s].join('\n');
}
async function sAct(a) {
  if (a === 'copy') return copy(C.st.solved ? solvedText() : C.st.ai || '');
  if (a === 'put') return put(C.st.solved ? solvedText() : C.st.ai || '');
  if (a === 'ai') {
    const out = $('.cs-out', C.el), q = C.st.q; out.innerHTML = '<div class="cs-tip">🤖 AI đang giải…</div>';
    try {
      const { aiChat } = await import('./more.js');
      const sys = 'Bạn là giáo viên toán giỏi, giảng cho học sinh Việt Nam. Giải bài toán người dùng gửi, trình bày từng bước ngắn gọn, đúng chương trình phổ thông Việt Nam, kiểm tra lại phép tính thật kỹ. Viết thuần chữ (không LaTeX, không markdown, không dấu *), mỗi bước một dòng bắt đầu bằng "Bước 1:", "Bước 2:"... Dùng ký hiệu ×, :, ², √. Dòng cuối: "Đáp số: ...".';
      const v = (await aiChat(sys, q, { models: [{ id: 'openai/gpt-oss-120b', x: { reasoning_effort: 'medium' } }, { id: 'moonshotai/kimi-k2-instruct-0905' }, { id: 'llama-3.3-70b-versatile' }], max: 2500, temp: 0.1 }))
        .replace(/\\\(|\\\)|\\\[|\\\]|\$/g, '').replace(/\*\*/g, '').replace(/\\times/g, '×').replace(/\\cdot/g, '×').replace(/\\div/g, ':').replace(/\\sqrt\{([^}]*)\}/g, '√($1)').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2');
      if (!C) return;
      C.st.ai = q + '\n' + v;
      const lines = v.split(/\n+/).map(s => s.trim()).filter(Boolean);
      const ans = lines.findIndex(l => /^đáp số/i.test(l));
      out.innerHTML = `<div class="cs-kind">🤖 AI giải · nên xem lại</div><ol class="cs-steps ai">${lines.filter((l, k) => k !== ans).map(l => `<li><div class="cs-m">${esc(l.replace(/^Bước \d+:\s*/i, ''))}</div></li>`).join('')}</ol>${ans >= 0 ? `<div class="cs-ans"><span>Đáp số</span><b>${esc(lines[ans].replace(/^đáp số:?\s*/i, ''))}</b></div>` : ''}<div class="cc-acts"><button data-s="put">✍️ Ghi lên trang</button><button data-s="copy">📋 Chép</button></div>`;
    } catch (e) {
      if (!C) return;
      if (e.message === 'NOKEY' || e.message === 'KEY') {
        out.innerHTML = `<div class="cs-tip">${e.message === 'KEY' ? 'Key AI sai hoặc hết hạn.' : 'Cần key AI miễn phí'} (<a href="https://console.groq.com/keys" target="_blank" rel="noopener">lấy ở đây</a>):</div><div style="display:flex;gap:8px;margin-top:8px"><input class="cs-key" placeholder="gsk_…" style="flex:1;min-width:0"><button class="cs-ai cs-kok">Lưu</button></div>`;
        $('.cs-kok', out).onclick = () => { const v = $('.cs-key', out).value.trim(); if (!v) return; try { localStorage.setItem('bb.groq', v); } catch (x) {} sAct('ai'); };
      } else out.innerHTML = `<div class="cs-err">${esc(e.message)}</div>`;
    }
  }
}

/* ---------- chung ---------- */
function copy(t) { if (!t) return; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Đã chép'), () => toast('Không chép được')); }
function put(t) { if (!t) return; if (C.opt.insert) { C.opt.insert(t); toast('Đã ghi lên trang'); } }
function place() {
  const el = C.el; if (isPhone()) { el.style.left = el.style.top = ''; el.classList.add('ph'); return; }
  el.classList.remove('ph');
  const p = dev('calcPos', null), W = el.offsetWidth || 340, H = el.offsetHeight || 520;
  let x = p ? p[0] : innerWidth - W - 16, y = p ? p[1] : 110;
  x = clamp(x, 6, innerWidth - W - 6); y = clamp(y, 6, Math.max(6, innerHeight - Math.min(H, innerHeight - 12) - 6));
  el.style.left = x + 'px'; el.style.top = y + 'px';
}
function drag() {
  const el = C.el, hd = $('.cc-head', el); let s = null;
  hd.addEventListener('pointerdown', e => { if (isPhone() || e.target.closest('button')) return; const r = el.getBoundingClientRect(); s = { x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId }; hd.setPointerCapture(e.pointerId); });
  hd.addEventListener('pointermove', e => { if (!s || e.pointerId !== s.id) return; el.style.left = clamp(e.clientX - s.x, 6, innerWidth - el.offsetWidth - 6) + 'px'; el.style.top = clamp(e.clientY - s.y, 6, innerHeight - 60) + 'px'; });
  const end = () => { if (!s) return; s = null; setDev('calcPos', [parseFloat(el.style.left), parseFloat(el.style.top)]); };
  hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
  addEventListener('resize', () => C && C.el === el && place());
}
