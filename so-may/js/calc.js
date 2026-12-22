/* Sổ Mây · máy tính nổi kiểu CollaNote: Viết tay · Khoa học · Giả lập (máy tính bỏ túi) */
import { $, $$, h, esc, clamp, toast, isPhone } from './ui.js';
import { calc, fmtNum, solve, MathErr, Q } from './math.js';
import { MField } from './mfield.js';

const dev = (k, d) => { try { const v = localStorage.getItem('sm.dev.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const setDev = (k, v) => { try { localStorage.setItem('sm.dev.' + k, JSON.stringify(v)); } catch (e) {} };
const isQ = v => v instanceof Q;
const num = v => isQ(v) ? v.v : +v;

let C = null;
export const calcOpen = () => !!C;
export function _calc() { return C; } // kiểm thử

export function openCalc(opt = {}) {
  if (C) { if (opt.tab) tab(opt.tab); return C; }
  const el = h(`<div class="calc" role="dialog" aria-label="Máy tính">
    <div class="cc-head"><div class="cc-tabs"><button data-t="hw">Viết tay</button><button data-t="sci">Khoa học</button><button data-t="emu">Giả lập</button></div><button class="cc-x" aria-label="Đóng">✕</button></div>
    <div class="cc-body">
      <section class="cc-pane" data-p="hw"></section>
      <section class="cc-pane" data-p="sci"></section>
      <section class="cc-pane" data-p="emu"></section>
    </div>
    <div class="cc-steps" hidden><div class="cst-head"><b>Cách làm</b><span class="cst-act"><button data-s="put">✍️ Ghi lên trang</button><button data-s="close" aria-label="Đóng">✕</button></span></div><div class="cst-body"></div></div>
    <span class="cc-rs" aria-hidden="true"></span></div>`);
  document.body.appendChild(el);
  C = { el, opt, deg: dev('calcDeg', true), dec: false }; window.__smCalcClose = closeCalc;
  buildHw(); buildSci(); buildEmu();
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-t]'); if (t) return tab(t.dataset.t);
    if (e.target.closest('.cc-x')) return closeCalc();
    const s = e.target.closest('[data-s]'); if (s) { if (s.dataset.s === 'close') hideSteps(); else if (s.dataset.s === 'put') put(C.stepsText); }
  });
  el.addEventListener('pointerdown', e => { if (!e.target.closest('input, textarea, .cst-body, .cc-hist')) e.preventDefault(); e.stopPropagation(); });
  el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  el.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
  document.addEventListener('keydown', onKey, true);
  moveResize();
  tab(opt.tab || dev('calcTab', 'sci'));
  requestAnimationFrame(() => el.classList.add('on'));
  return C;
}
export function closeCalc() {
  if (!C) return; const el = C.el; C = null; window.__smCalcClose = null;
  document.removeEventListener('keydown', onKey, true);
  el.classList.remove('on'); setTimeout(() => el.remove(), 200);
}
function tab(t) {
  C.tab = t; setDev('calcTab', t);
  $$('.cc-tabs button', C.el).forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $$('.cc-pane', C.el).forEach(p => p.hidden = p.dataset.p !== t);
  C.el.dataset.tab = t; hideSteps(); place();
  if (t === 'hw') requestAnimationFrame(hwResize);
}

/* ---------- kết quả + cách làm ---------- */
const fmtR = (v, dec) => isQ(v) && !v.int && !dec ? (v.n < 0 ? '−' : '') + Math.abs(v.n) + '/' + v.d : fmtNum(isQ(v) ? v.v : v);
const fracH = v => isQ(v) && !v.int ? (v.n < 0 ? '−' : '') + '<span class="fr"><span>' + Math.abs(v.n) + '</span><span>' + v.d + '</span></span>' : esc(fmtNum(isQ(v) ? v.v : v));
function showSteps(q, r) {
  const b = $('.cst-body', C.el);
  b.innerHTML = `<div class="cs-kind">${esc(r.kind)}</div><ol class="cs-steps">${r.steps.map(s => `<li>${s.note ? `<div class="cs-note">${esc(s.note)}</div>` : ''}<div class="cs-m">${s.h}</div></li>`).join('')}</ol>
    <div class="cs-ans"><span>Đáp số</span><b>${r.ans.h}</b></div>${r.check ? `<div class="cs-chk">${esc(r.check)}</div>` : ''}`;
  C.stepsText = [q, ...r.steps.slice(1).map(x => '→ ' + (x.note ? x.note + ': ' : '') + x.s), 'Đáp số: ' + r.ans.s].join('\n');
  $('.cc-steps', C.el).hidden = false; b.scrollTop = 0;
}
function hideSteps() { const s = $('.cc-steps', C.el); if (s) s.hidden = true; }
function aiSteps(q, text) {
  const lines = text.split(/\n+/).map(s => s.trim()).filter(Boolean), ai = lines.findIndex(l => /^đáp số/i.test(l));
  const b = $('.cst-body', C.el);
  b.innerHTML = `<div class="cs-kind ai">🤖 AI giải · nên xem lại</div><ol class="cs-steps">${lines.filter((l, k) => k !== ai).map(l => `<li><div class="cs-m sm">${esc(l.replace(/^Bước \d+:\s*/i, ''))}</div></li>`).join('')}</ol>${ai >= 0 ? `<div class="cs-ans"><span>Đáp số</span><b>${esc(lines[ai].replace(/^đáp số:?\s*/i, ''))}</b></div>` : ''}`;
  C.stepsText = q + '\n' + text; $('.cc-steps', C.el).hidden = false;
}
function put(t) { if (!t) return; if (C.opt.insert) { C.opt.insert(t); toast('Đã ghi lên trang'); } }

/* ===================== KHOA HỌC ===================== */
const K123 = [
  ['(', '('], [')', ')'], ['<i>x</i>', 'x', 'v'], ['<i>y</i>', 'y', 'v'], ['7', '7', 'n'], ['8', '8', 'n'], ['9', '9', 'n'], ['÷', '÷', 'o'], ['AC', 'ac', 'ac'],
  ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['π', 'π'], ['4', '4', 'n'], ['5', '5', 'n'], ['6', '6', 'n'], ['×', '×', 'o'], ['⌫', 'del', 'o'],
  ['▢<sup>°</sup>', '°'], ['<i>e</i>', 'e'], ['▢<sup>2</sup>', 'sq'], ['√▢', 'sqrt'], ['1', '1', 'n'], ['2', '2', 'n'], ['3', '3', 'n'], ['−', '−', 'o'], ['EXEC', 'exec', 'ex'],
  ['<span class="kf"><b>▢</b><b>▢</b></span>', 'frac'], ['▢<span class="kf"><b>▢</b><b>▢</b></span>', 'mixed'], ['▢<sup>▢</sup>', 'pow'], ['<sup>▢</sup>√▢', 'root'], [',', '.', 'n'], ['0', '0', 'n'], ['=', '=', 'o'], ['+', '+', 'o']
];
const KFX = [
  ['ln', 'ln('], ['log', 'log('], ['log<sub>▢</sub>', 'log'], ['|▢|', 'abs'],
  ['sin⁻¹', 'asin('], ['cos⁻¹', 'acos('], ['tan⁻¹', 'atan('], ['n!', '!'],
  ['▢<sup>−1</sup>', 'inv'], ['∛▢', 'cbrt'], ['×10<sup>▢</sup>', 'ten'], ['%', '%'],
  ['Ans', 'Ans'], [';', ';'], ['<i>e</i><sup>▢</sup>', 'epow'], ['10<sup>▢</sup>', 'tpow']
];
const SCI_EMPTY = '<div class="sc-res-empty">Bấm EXEC để tính · có <i>x</i> hoặc dấu = thì giải phương trình</div>';
function buildSci() {
  const p = $('[data-p="sci"]', C.el);
  p.innerHTML = `<div class="sc-disp"><div class="sc-in mf"></div><div class="sc-out"></div></div>
    <div class="sc-res">${SCI_EMPTY}</div>
    <div class="sc-bar"><div class="sc-pg"><button data-pg="123" class="on">123</button><button data-pg="fx"><i>f</i>(<i>x</i>)</button></div><button class="sc-set" aria-label="Cài đặt">⚙︎</button><span class="sp"></span><button class="sc-mv" data-mv="l">◀</button><button class="sc-mv" data-mv="r">▶</button></div>
    <div class="sc-keys"></div>`;
  C.sf = new MField();
  const keys = $('.sc-keys', p);
  const draw = pg => {
    const L = K123.slice();
    if (pg === 'fx') [0, 9, 18, 27].forEach((r, ri) => { for (let c = 0; c < 4; c++) L[r + c] = KFX[ri * 4 + c]; });
    keys.innerHTML = L.map(([l, v, k]) => `<button class="sk ${k || 'f'}" data-v="${esc(v)}">${l}</button>`).join('');
  };
  draw('123');
  p.addEventListener('click', e => {
    const k = e.target.closest('.sk'); if (k) return sciKey(k.dataset.v);
    const g = e.target.closest('[data-pg]'); if (g) { $$('.sc-pg button', p).forEach(b => b.classList.toggle('on', b === g)); draw(g.dataset.pg); return; }
    const m = e.target.closest('[data-mv]'); if (m) { if (C.sciDone) C.sciDone = false; m.dataset.mv === 'l' ? C.sf.left() : C.sf.right(); return sciPaint(); }
    if (e.target.closest('.sc-set')) return setMenu(e.target.closest('.sc-set'));
    const a = e.target.closest('[data-ra]'); if (a) { if (a.dataset.ra === 'steps' && C.sciSolved) showSteps(C.sciSolved.q, C.sciSolved.r); if (a.dataset.ra === 'put' && C.sciLine) put(C.sciLine); if (a.dataset.ra === 'sd') { C.dec = !C.dec; sciExec(); } }
  });
  sciPaint();
}
function setMenu(btn) {
  const m = h(`<div class="cc-menu"><button data-m="deg">${C.deg ? '✓ ' : ''}Độ (DEG)</button><button data-m="rad">${!C.deg ? '✓ ' : ''}Radian (RAD)</button><hr><button data-m="dec">${C.dec ? '✓ ' : ''}Kết quả số thập phân</button></div>`);
  C.el.appendChild(m); const r = btn.getBoundingClientRect(), R = C.el.getBoundingClientRect();
  m.style.left = (r.left - R.left) + 'px'; m.style.top = (r.bottom - R.top + 4) + 'px';
  const off = e => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('pointerdown', off, true); } };
  setTimeout(() => document.addEventListener('pointerdown', off, true));
  m.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const v = b.dataset.m; if (v === 'deg' || v === 'rad') { C.deg = v === 'deg'; setDev('calcDeg', C.deg); } else C.dec = !C.dec; m.remove(); document.removeEventListener('pointerdown', off, true); sciPaint(); emuPaint(); };
}
function sciKey(v) {
  const f = C.sf;
  if (C.sciDone && v !== 'exec') { C.sciDone = false; if (/^[0-9.(πexy]|sin|cos|tan|ln|log|sqrt|frac|root|abs|cbrt|mixed/.test(v)) f.clear(); else if (v !== 'del' && v !== 'ac') { f.clear(); f.key('Ans'); } }
  if (v === 'ac') { f.clear(); C.sciSolved = null; $('.sc-res', C.el).innerHTML = SCI_EMPTY; }
  else if (v === 'del') f.del();
  else if (v === 'exec') return sciExec();
  else if (v === 'epow') { f.key('e'); f.key('pow'); }
  else if (v === 'tpow') { f.key('1'); f.key('0'); f.key('pow'); }
  else f.key(v);
  sciPaint();
}
function sciPaint() {
  const p = $('[data-p="sci"]', C.el); $('.sc-in', p).innerHTML = C.sf.html(!C.sciDone) || '<span class="mf-cur"></span>';
  let pv = '';
  try { const s = C.sf.text({ rad: !C.deg }); if (s && !/[xy=;]/.test(s) && !/^[0-9.]+$/.test(s)) pv = '= ' + fmtR(calc(s, { deg: C.deg, ans: C.ans }), C.dec); } catch (e) {}
  $('.sc-out', p).textContent = C.sciDone ? '' : pv;
}
function sciExec() {
  const f = C.sf, s = f.text({ rad: !C.deg }), box = $('.sc-res', C.el); if (!s) return;
  const q = f.plain();
  try {
    if (/[xy=;]/.test(s)) {
      const r = solve(s, { deg: C.deg, ans: C.ans }); C.sciSolved = { q, r };
      box.innerHTML = `<div class="sr-k">${esc(r.kind)}</div><div class="sr-a">${r.ans.h}</div><div class="sr-b"><button data-ra="steps">📖 Xem cách làm</button><button data-ra="put">✍️ Ghi lên trang</button></div>`;
      C.sciLine = q + '\n→ ' + r.ans.s;
    } else {
      const v = calc(s, { deg: C.deg, ans: C.ans }); C.ans = v; C.sciDone = true;
      let r = null; try { r = solve(s, { deg: C.deg, ans: C.ans }); } catch (e) {}
      C.sciSolved = r && r.steps.length > 2 ? { q, r } : null;
      box.innerHTML = `<div class="sr-a big">${C.dec ? esc(fmtNum(num(v))) : fracH(v)}${isQ(v) && !v.int && !C.dec ? '<small> ≈ ' + esc(fmtNum(v.v)) + '</small>' : ''}</div><div class="sr-b">${isQ(v) && !v.int ? '<button data-ra="sd">S⇔D</button>' : ''}${C.sciSolved ? '<button data-ra="steps">📖 Xem cách làm</button>' : ''}<button data-ra="put">✍️ Ghi lên trang</button></div>`;
      C.sciLine = q + ' = ' + fmtR(v, C.dec);
    }
  } catch (e) { box.innerHTML = `<div class="sr-err">${esc(e instanceof MathErr ? e.message : 'Biểu thức chưa đúng')}</div>`; }
  sciPaint();
}

/* ===================== VIẾT TAY ===================== */
function buildHw() {
  const p = $('[data-p="hw"]', C.el);
  p.innerHTML = `<div class="hw-pad"><canvas class="hw-cv"></canvas><div class="hw-hint">✍️ Viết phép tính hoặc phương trình vào đây</div>
    <div class="hw-side"><button class="hw-b" data-h="er" aria-label="Tẩy"><svg viewBox="0 0 24 24"><path d="M15.5 4.5l4 4-9.5 9.5H6l-2-2 11.5-11.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 18h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><button class="hw-b" data-h="clr">C</button><button class="hw-b ai" data-h="ai" aria-label="AI giải">AI</button></div></div>
    <div class="hw-res"><div class="hw-q"></div><div class="hw-a"></div><div class="sr-b" hidden><button data-hr="steps">📖 Xem cách làm</button><button data-hr="put">✍️ Ghi lên trang</button></div></div>`;
  C.hw = { strokes: [], er: false, t: 0, job: 0 };
  const cv = $('.hw-cv', p);
  let cur = null, pid = null, ptype = '';
  C.hw.pen = !!dev('penSeen', false); // máy đã dùng bút → ngón tay / lòng bàn tay không viết
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pressure || .5]; };
  cv.addEventListener('pointerdown', e => {
    const pen = e.pointerType === 'pen';
    if (pen) C.hw.pen = true; else if (C.hw.pen && e.pointerType === 'touch') return; // tì tay khi viết bút
    if (pid != null) {
      if (!pen && ptype === 'pen') return;
      // bút chạm khi đang có một chạm khác (lòng bàn tay đặt trước, hoặc iOS làm rơi pointerup) → bỏ nét kia, viết bằng bút
      if (Array.isArray(cur) && ptype !== 'pen') { const k = C.hw.strokes.indexOf(cur); if (k >= 0) C.hw.strokes.splice(k, 1); }
      pid = null; cur = null;
    }
    pid = e.pointerId; ptype = e.pointerType; try { cv.setPointerCapture(e.pointerId); } catch (x) {} clearTimeout(C.hw.t); C.hw.job++;
    const q = pt(e);
    if (C.hw.er) { cur = 'er'; eraseAt(q); return; }
    cur = [q[0], q[1], q[2]]; C.hw.strokes.push(cur); $('.hw-hint', p).hidden = true; hwDraw();
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== pid || !cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) { const q = pt(ev); if (cur === 'er') eraseAt(q); else { const n = cur.length; if (n >= 3 && Math.hypot(cur[n - 3] - q[0], cur[n - 2] - q[1]) < 0.6) continue; cur.push(q[0], q[1], q[2]); } }
    if (cur !== 'er') hwDrawLast(); // chỉ vẽ thêm đoạn mới, không vẽ lại cả bảng mỗi lần di bút
  });
  const up = e => { if (e.pointerId !== pid) return; pid = null; const was = cur; cur = null; if (was && was !== 'er') { hwDraw(); clearTimeout(C.hw.t); C.hw.t = setTimeout(hwRead, 900); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  p.addEventListener('click', e => {
    const b = e.target.closest('[data-h]');
    if (b) {
      const k = b.dataset.h;
      if (k === 'er') { C.hw.er = !C.hw.er; b.classList.toggle('on', C.hw.er); }
      if (k === 'clr') { C.hw.strokes = []; C.hw.er = false; $('[data-h="er"]', p).classList.remove('on'); hwDraw(); $('.hw-hint', p).hidden = false; hwShow(null); hideSteps(); }
      if (k === 'ai') hwAI();
      return;
    }
    const r = e.target.closest('[data-hr]'); if (r) { if (r.dataset.hr === 'steps' && C.hwSolved) showSteps(C.hwSolved.q, C.hwSolved.r); if (r.dataset.hr === 'put' && C.hwLine) put(C.hwLine); }
  });
}
function eraseAt(q) {
  const S = C.hw.strokes, n = S.length;
  C.hw.strokes = S.filter(P => { for (let i = 0; i < P.length; i += 3) if (Math.hypot(P[i] - q[0], P[i + 1] - q[1]) < 14) return false; return true; });
  if (C.hw.strokes.length !== n) { hwDraw(); clearTimeout(C.hw.t); C.hw.t = setTimeout(hwRead, 600); if (!C.hw.strokes.length) $('.hw-hint', C.el).hidden = false; }
}
function hwResize() { if (!C || !C.hw) return; const cv = $('.hw-cv', C.el), r = cv.getBoundingClientRect(); if (!r.width) return; const d = devicePixelRatio || 1; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); hwDraw(); }
function hwDrawLast() { // nối tiếp nét đang viết (đoạn cong mượt giữa các điểm giữa)
  const S = C.hw.strokes, P = S[S.length - 1]; if (!P || P.length < 9) { hwDraw(); return; }
  const cv = $('.hw-cv', C.el), c = cv.getContext('2d'), d = devicePixelRatio || 1, n = P.length;
  c.setTransform(d, 0, 0, d, 0, 0); c.strokeStyle = '#F4F7FF'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3.2;
  if (P._d == null || P._d < 3) P._d = 3; // điểm đã vẽ tới
  c.beginPath(); c.moveTo((P[P._d - 3] + P[P._d]) / 2, (P[P._d - 2] + P[P._d + 1]) / 2);
  for (let i = P._d; i < n - 3; i += 3) c.quadraticCurveTo(P[i], P[i + 1], (P[i] + P[i + 3]) / 2, (P[i + 1] + P[i + 4]) / 2);
  c.stroke(); P._d = n - 3;
}
function hwDraw() {
  const cv = $('.hw-cv', C.el), c = cv.getContext('2d'), d = devicePixelRatio || 1;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.strokeStyle = c.fillStyle = '#F4F7FF'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3.2;
  for (const P of C.hw.strokes) {
    if (P.length < 6) { c.beginPath(); c.arc(P[0], P[1], 2.2, 0, 7); c.fill(); continue; }
    c.beginPath(); c.moveTo(P[0], P[1]);
    for (let i = 3; i < P.length - 3; i += 3) c.quadraticCurveTo(P[i], P[i + 1], (P[i] + P[i + 3]) / 2, (P[i + 1] + P[i + 4]) / 2);
    c.lineTo(P[P.length - 3], P[P.length - 2]); c.stroke();
  }
}
/* chữ nhận được → biểu thức cho bộ giải */
export function mathFromInk(s) {
  let t = String(s).replace(/\s+/g, ' ').trim().replace(/[÷]/g, ':').replace(/[–—−]/g, '-').replace(/[‘’`']/g, '').replace(/[“”"]/g, '');
  const eq = /=/.test(t) || /y/i.test(t);
  if (!eq) t = t.replace(/(\d|\))\s*[xX×]\s*(?=\d|\()/g, '$1×'); // 3x4 → 3×4 khi không phải phương trình
  return t.replace(/X/g, 'x').replace(/\*\*/g, '^');
}
const VISION_P = 'Read the handwritten math in this image. Reply with ONLY the expression or equation in plain text: digits, + - × : / ^ ( ) = , letters x y, √ for square root, ; between equations of a system. Use / for fractions (a/b) and ^ for powers: a small raised number after a letter, number or bracket is a power (x^2). Several lines that continue one equation (a line starting with = or an operator) belong together on one line. If it is a word problem in Vietnamese, copy the text exactly.';
async function hwRead() {
  if (!C) return; if (!C.hw.strokes.length) { hwShow(null); return; }
  const my = ++C.hw.job, M = await import('./more.js'), live = () => C && my === C.hw.job;
  hwShow('', null, 'Đang đọc…');
  // có key AI: đọc bằng AI nhìn ảnh (hiểu số mũ, phân số, nhiều dòng) — Google chỉ đọc được chữ thường một dòng
  if (M.hasAIKey() && navigator.onLine) {
    try {
      const q = mathFromInk(firstLine(await M.aiVision(VISION_P, hwImage())));
      if (!live()) return;
      try { hwShow(q, solve(q, { deg: C.deg })); return; } catch (e) {}
    } catch (e) { if (!live()) return; if (e.message === 'KEY') keyAsk(true); }
  }
  let cands = []; try { cands = await inkCands(C.hw.strokes, M.recognize); } catch (e) {}
  if (!live()) return;
  for (const c of cands) { const q = mathFromInk(c); if (!/\d/.test(q)) continue; try { const r = solve(q, { deg: C.deg }); hwShow(q, r); return; } catch (e) {} }
  hwShow(cands[0] ? mathFromInk(cands[0]) : '', null, navigator.onLine ? 'Chưa đọc rõ · bấm AI để đọc kỹ hơn' : 'Cần có mạng để đọc chữ viết tay');
}
const firstLine = raw => (String(raw).split('\n').map(x => x.trim()).filter(Boolean)[0] || '').replace(/^`+|`+$/g, '').replace(/^\$+|\$+$/g, '');
const sbox = (P, k) => { let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; for (let i = 0; i < P.length; i += 3) { x1 = Math.min(x1, P[i]); x2 = Math.max(x2, P[i]); y1 = Math.min(y1, P[i + 1]); y2 = Math.max(y2, P[i + 1]); } return { P, k, x1, y1, x2, y2 }; };
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
/** chữ viết tay → các cách đọc: tách dòng, nhận ra số mũ (nét nhỏ nằm cao bên phải), rồi mới đến cách đọc nguyên khối của Google */
export async function inkCands(S, rec) {
  const bs = S.map(sbox), sorted = [...bs].sort((a, b) => a.y1 - b.y1), tol = 0.25 * (med(bs.map(o => o.y2 - o.y1)) || 20), lines = [];
  sorted.forEach(o => { const L = lines[lines.length - 1]; if (L && o.y1 <= L.y2 + tol) { L.s.push(o); L.y2 = Math.max(L.y2, o.y2); } else lines.push({ s: [o], y2: o.y2 }); });
  const [parts, whole] = await Promise.all([Promise.all(lines.map(L => lineText(L.s, rec))), rec(S, 'en').catch(() => [])]);
  let t = '';
  parts.filter(Boolean).forEach(n => { t = !t ? n : (/^[=+\-×*:/^]/.test(n) || /[=+\-×*:/^(]$/.test(t)) ? t + n : t + ';' + n; });
  return [t, ...whole].filter(Boolean);
}
async function lineText(ss, rec) {
  ss = [...ss].sort((a, b) => a.x1 - b.x1);
  const bot = med(ss.map(o => o.y2).concat(ss.map(o => o.y2))), H = Math.max(...ss.map(o => o.y2)) - Math.min(...ss.map(o => o.y1));
  const Hc = med(ss.filter(o => o.y2 - o.y1 > 0.3 * H).map(o => o.y2 - o.y1)) || H;
  const ov = (a, b) => Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  ss.forEach(o => { o.sup = (o.y1 + o.y2) / 2 < bot - 0.8 * Hc && o.y2 - o.y1 < 0.75 * Hc; });
  ss.forEach((o, i) => { if (!o.sup) return; const w = Math.max(1, o.x2 - o.x1); if (i === 0 || ss.some(m => !m.sup && ov(o, m) > 0.3 * w)) o.sup = false; }); // gạch ngang trên đầu số 5, 7… không phải số mũ
  if (!ss.some(o => o.sup)) { const r = await rec(ss.sort((a, b) => a.k - b.k).map(o => o.P), 'en').catch(() => []); return r[0] || ''; }
  const runs = []; ss.forEach(o => { const R = runs[runs.length - 1]; if (R && R.sup === o.sup) R.s.push(o); else runs.push({ sup: o.sup, s: [o] }); });
  const txt = await Promise.all(runs.map(R => rec(R.s.sort((a, b) => a.k - b.k).map(o => o.P), 'en').then(c => R.sup ? (c.find(x => /^[0-9a-z]+$/i.test(x)) || c[0] || '') : (c[0] || '')).catch(() => '')));
  return runs.map((R, i) => R.sup ? '^' + (txt[i].length > 1 ? '(' + txt[i] + ')' : txt[i]) : txt[i]).join('');
}
function hwShow(q, r, err) {
  const box = $('.hw-res', C.el), b = $('.sr-b', box);
  if (q == null) { $('.hw-q', box).textContent = ''; $('.hw-a', box).innerHTML = ''; b.hidden = true; C.hwSolved = null; return; }
  $('.hw-q', box).textContent = q;
  if (!r) { $('.hw-a', box).innerHTML = err ? '<span class="sr-err">' + esc(err) + '</span>' : ''; b.hidden = true; C.hwSolved = null; return; }
  C.hwSolved = { q, r }; C.hwLine = q + '\n→ ' + r.ans.s;
  $('.hw-a', box).innerHTML = '<span class="hw-eq">⇒</span> ' + r.ans.h; b.hidden = false;
}
async function hwAI() {
  if (!C.hw.strokes.length) { toast('Viết phép tính trước đã'); return; }
  const btn = $('[data-h="ai"]', C.el); btn.classList.add('busy');
  try {
    const img = hwImage();
    const { aiVision, aiChat } = await import('./more.js');
    const raw = await aiVision(VISION_P, img);
    if (!C) return;
    const q = mathFromInk(firstLine(raw));
    try { const r = solve(q, { deg: C.deg }); hwShow(q, r); showSteps(q, r); }
    catch (e) {
      hwShow(q, null, 'AI đang giải…');
      const v = await aiChat(AI_SYS, q, { models: AI_MODELS, max: 2500, temp: 0.1 });
      if (!C) return; hwShow(q, null, ''); aiSteps(q, cleanAI(v));
    }
  } catch (e) {
    if (!C) return;
    if (e.message === 'NOKEY' || e.message === 'KEY') keyAsk(e.message === 'KEY'); else toast(e.message);
  } finally { btn.classList.remove('busy'); }
}
function hwImage() { // nét trắng → ảnh nền trắng chữ đen, cắt sát
  const S = C.hw.strokes; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  S.forEach(P => { for (let i = 0; i < P.length; i += 3) { x1 = Math.min(x1, P[i]); x2 = Math.max(x2, P[i]); y1 = Math.min(y1, P[i + 1]); y2 = Math.max(y2, P[i + 1]); } });
  const pad = 24, k = Math.min(3, 900 / Math.max(1, x2 - x1 + pad * 2)), cv = document.createElement('canvas');
  cv.width = Math.round((x2 - x1 + pad * 2) * k); cv.height = Math.round((y2 - y1 + pad * 2) * k);
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#000'; c.lineWidth = 3.4 * k; c.lineCap = c.lineJoin = 'round';
  S.forEach(P => { c.beginPath(); c.moveTo((P[0] - x1 + pad) * k, (P[1] - y1 + pad) * k); for (let i = 3; i < P.length; i += 3) c.lineTo((P[i] - x1 + pad) * k, (P[i + 1] - y1 + pad) * k); if (P.length < 6) c.lineTo((P[0] - x1 + pad) * k + 1, (P[1] - y1 + pad) * k); c.stroke(); });
  return cv.toDataURL('image/png');
}
const AI_SYS = 'Bạn là giáo viên toán giỏi, giảng cho học sinh Việt Nam. Giải bài toán người dùng gửi, trình bày từng bước ngắn gọn, đúng chương trình phổ thông Việt Nam, kiểm tra lại phép tính thật kỹ. Viết thuần chữ (không LaTeX, không markdown, không dấu *), mỗi bước một dòng bắt đầu bằng "Bước 1:", "Bước 2:"... Dùng ký hiệu ×, :, ², √. Dòng cuối: "Đáp số: ...".';
const AI_MODELS = [{ id: 'openai/gpt-oss-120b', x: { reasoning_effort: 'medium' } }, { id: 'qwen/qwen3.8-27b' }, { id: 'openai/gpt-oss-20b', x: { reasoning_effort: 'medium' } }];
const cleanAI = v => v.replace(/\\\(|\\\)|\\\[|\\\]|\$/g, '').replace(/\*\*/g, '').replace(/\\times/g, '×').replace(/\\cdot/g, '×').replace(/\\div/g, ':').replace(/\\sqrt\{([^}]*)\}/g, '√($1)').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2');
function keyAsk(bad) {
  const b = $('.cst-body', C.el);
  b.innerHTML = `<p class="cs-tip">${bad ? 'Key AI sai hoặc hết hạn.' : 'Cần key AI miễn phí (dùng chung với phần Dịch)'} · <a href="https://console.groq.com/keys" target="_blank" rel="noopener">lấy ở đây</a></p><div style="display:flex;gap:8px"><input class="cs-key" placeholder="gsk_…" style="flex:1;min-width:0"><button class="cs-kok">Lưu</button></div>`;
  $('.cc-steps', C.el).hidden = false;
  $('.cs-kok', b).onclick = () => { const v = $('.cs-key', b).value.trim(); if (!v) return; try { localStorage.setItem('bb.groq', v); } catch (x) {} hideSteps(); hwAI(); };
}

/* ===================== GIẢ LẬP (máy tính bỏ túi) ===================== */
// [nhãn, mã, nhãn SHIFT, mã SHIFT, nhãn ALPHA, mã ALPHA, lớp]
const EK = [
  [['<span class="kf"><b>▢</b><b>▢</b></span>', 'frac', '▢<span class="kf"><b>▢</b><b>▢</b></span>', 'mixed'], ['√▢', 'sqrt', '∛▢', 'cbrt'], ['<i>x</i><sup>2</sup>', 'sq', '<i>x</i><sup>3</sup>', 'cube'], ['<i>x</i><sup>▢</sup>', 'pow', '<sup>▢</sup>√▢', 'root'], ['log<sub>▢</sub>▢', 'log', '10<sup>▢</sup>', 'tpow'], ['ln', 'ln(', '<i>e</i><sup>▢</sup>', 'epow']],
  [['(−)', 'neg', '', '', 'A', 'A'], ['° ′ ″', '°', '', '', 'B', 'B'], ['<i>x</i><sup>−1</sup>', 'inv', '<i>x</i>!', '!', 'C', 'C'], ['sin', 'sin(', 'sin⁻¹', 'asin(', 'D', 'D'], ['cos', 'cos(', 'cos⁻¹', 'acos(', 'E', 'E'], ['tan', 'tan(', 'tan⁻¹', 'atan(', 'F', 'F']],
  [['STO', 'sto', 'RECALL', 'rcl'], ['ENG', 'eng'], ['(', '(', 'Abs', 'abs'], [')', ')', ',', ';', '<i>x</i>', 'x'], ['S⇔D', 'sd', '', '', '<i>y</i>', 'y'], ['M+', 'm+', 'M−', 'm-', 'M', 'M']]
];
const EN = [
  [['7', '7'], ['8', '8'], ['9', '9'], ['DEL', 'del', '', '', '', '', 'bl'], ['AC', 'ac', 'OFF', 'off', '', '', 'bl']],
  [['4', '4'], ['5', '5'], ['6', '6'], ['×', '×', '', '', '', '', 'g'], ['÷', '÷', '', '', '', '', 'g']],
  [['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', '', '', '', '', 'g'], ['−', '−', '', '', '', '', 'g']],
  [['0', '0'], [',', '.', 'Ran#', 'ran'], ['×10<sup><i>x</i></sup>', 'ten', 'π', 'π', 'e', 'e'], ['Ans', 'Ans', 'PreAns', 'pans', '', '', 'g'], ['=', 'eq', '', '', '', '', 'g']]
];
const MODES = [['1', 'Tính toán', 'calc'], ['2', 'PT bậc 2: ax²+bx+c=0', 'q2'], ['3', 'PT bậc 3: ax³+bx²+cx+d=0', 'q3'], ['4', 'Hệ 2 ẩn: ax+by=c', 's2'], ['5', 'Hệ 3 ẩn: ax+by+cz=d', 's3']];
function buildEmu() {
  const p = $('[data-p="emu"]', C.el);
  const key = ([l, v, sl, sv, al, av, cl], big) => `<div class="ek ${big ? 'big' : ''} ${cl || ''}"><span class="ek-lb">${sl ? `<em class="s">${sl}</em>` : ''}${al ? `<em class="a">${al}</em>` : ''}</span><button data-e="${esc(v)}" data-es="${esc(sv || '')}" data-ea="${esc(av || '')}">${l}</button></div>`;
  p.innerHTML = `<div class="emu">
    <div class="em-top"><span class="em-model">SM-580</span><button class="em-hist">🕘 Lịch sử <b>0</b></button></div>
    <div class="em-lcd"><div class="em-ind"><span data-i="S">S</span><span data-i="A">A</span><span data-i="M">M</span><span class="r"><span data-i="D">D</span> Math</span></div><div class="em-in"></div><div class="em-out"></div></div>
    <div class="em-ctl">
      <div class="ek sh"><span class="ek-lb"></span><button data-e="shift">SHIFT</button></div><div class="ek al"><span class="ek-lb"></span><button data-e="alpha">ALPHA</button></div>
      <div class="em-pad"><button data-e="up" class="u">▲</button><button data-e="left" class="l">◀</button><button data-e="right" class="r">▶</button><button data-e="down" class="d">▼</button></div>
      <div class="ek"><span class="ek-lb"><em class="s">SETUP</em></span><button data-e="menu" data-es="setup">MENU</button></div><div class="ek"><span class="ek-lb"></span><button data-e="on">ON</button></div>
      <div class="ek"><span class="ek-lb"></span><button data-e="optn">OPTN</button></div><div class="ek"><span class="ek-lb"><em class="s">SOLVE</em><em class="a">=</em></span><button data-e="calc" data-es="solve" data-ea="=">CALC</button></div>
    </div>
    <div class="em-fn">${EK.map(r => r.map(k => key(k)).join('')).join('')}</div>
    <div class="em-num">${EN.map(r => r.map(k => key(k, true)).join('')).join('')}</div>
  </div><div class="cc-hist" hidden></div>`;
  C.emu = { f: new MField(), shift: false, alpha: false, mode: 'calc', res: null, done: false, vars: {}, hist: dev('calcHist', []), ask: null };
  p.addEventListener('click', e => {
    const b = e.target.closest('[data-e]');
    if (b) { const E = C.emu; let v = b.dataset.e; if (E.shift && b.dataset.es) v = b.dataset.es; else if (E.alpha && b.dataset.ea) v = b.dataset.ea; else if ((E.shift || E.alpha) && v !== 'shift' && v !== 'alpha') { /* phím không có chức năng phụ: dùng chức năng chính */ } emuKey(v); return; }
    if (e.target.closest('.em-hist')) return histToggle();
    const hi = e.target.closest('[data-hi]'); if (hi) { const it = C.emu.hist[+hi.dataset.hi]; if (it) { C.emu.f.setChars(it.src); C.emu.done = false; histToggle(false); emuPaint(); } }
  });
  emuPaint();
}
function histToggle(force) {
  const box = $('.cc-hist', C.el), on = force == null ? box.hidden : force;
  box.hidden = !on; if (!on) return;
  const H = C.emu.hist;
  box.innerHTML = `<div class="ch-head"><b>Lịch sử</b>${H.length ? '<button data-hc="1">Xoá hết</button>' : ''}<button data-hx="1">✕</button></div>` + (H.length ? H.map((x, i) => `<button class="ch-it" data-hi="${i}"><span>${esc(x.q)}</span><b>= ${esc(x.r)}</b></button>`).join('') : '<p class="cs-tip">Chưa có phép tính nào</p>');
  const c = $('[data-hc]', box); if (c) c.onclick = () => { C.emu.hist = []; setDev('calcHist', []); histToggle(true); emuPaint(); };
  $('[data-hx]', box).onclick = () => histToggle(false);
}
function emuKey(v) {
  const E = C.emu, f = E.f;
  if (v === 'shift') { E.shift = !E.shift; E.alpha = false; return emuPaint(); }
  if (v === 'alpha') { E.alpha = !E.alpha; E.shift = false; return emuPaint(); }
  E.shift = false; E.alpha = false; E.err = null;
  if (v === 'on' || v === 'off') { f.clear(); E.res = null; E.done = false; E.ask = null; E.mode = 'calc'; E.menu = null; E.solveOut = null; return emuPaint(); }
  if (E.menu) return menuKey(v);
  if (E.ask) return askKey(v);
  if (v === 'menu') { E.menu = 'mode'; return emuPaint(); }
  if (v === 'setup') { E.menu = 'setup'; return emuPaint(); }
  if (E.solveOut) return solveOutKey(v);
  if (v === 'ac') { f.clear(); E.res = null; E.done = false; return emuPaint(); }
  if (v === 'eq') return emuEq();
  if (v === 'sd') { if (E.done && E.res != null) E.sdDec = !E.sdDec; return emuPaint(); }
  if (v === 'calc' || v === 'solve') return emuCalcSolve(v);
  if (v === 'sto') { E.sto = true; toast('STO: bấm ALPHA rồi A–F, x, y hoặc M để lưu'); return; }
  if (v === 'optn' || v === 'eng' || v === 'rcl') { toast(v === 'rcl' ? 'Bấm ALPHA rồi chữ biến để dùng giá trị đã lưu' : v.toUpperCase() + ': chưa có trong bản này'); return; }
  if (v === 'm+' || v === 'm-') { const val = E.done && E.res != null ? E.res : safeCalc(); if (val != null) { const a = num(E.vars.M || 0), b = num(val); E.vars.M = v === 'm+' ? a + b : a - b; E.done = true; E.res = val; toast('M = ' + fmtNum(E.vars.M)); } return emuPaint(); }
  if (E.sto && /^[A-FxyM]$/.test(v)) { const val = E.done && E.res != null ? E.res : safeCalc(); E.sto = false; if (val != null) { E.vars[v] = val; toast(v + ' = ' + fmtR(val, true)); } return emuPaint(); }
  E.sto = false;
  if (v === 'up' || v === 'down') { if (v === 'up' && E.hist[0] && (E.done || f.empty())) { f.setChars(E.hist[0].src); E.done = false; } return emuPaint(); }
  if (v === 'left' || v === 'right') { if (E.done) E.done = false; v === 'left' ? f.left() : f.right(); return emuPaint(); }
  if (v === 'pans') v = 'Ans';
  if (E.done) { E.done = false; if (/^[0-9.(πe]|sin|cos|tan|ln|log|sqrt|frac|root|abs|cbrt|neg|mixed|ran|^[A-FxyM]$/.test(v)) f.clear(); else if (v !== 'del') { f.clear(); f.key('Ans'); } }
  if (v === 'del') f.del();
  else if (v === 'neg') f.key('-');
  else if (v === 'epow') { f.key('e'); f.key('pow'); }
  else if (v === 'tpow') { f.key('1'); f.key('0'); f.key('pow'); }
  else if (v === 'ran') { f.key('0'); f.key('.'); String(Math.floor(Math.random() * 1000)).padStart(3, '0').split('').forEach(d => f.key(d)); }
  else f.key(v);
  emuPaint();
}
/* thay biến A–F, M (và x, y khi tính) bằng giá trị đã lưu */
function emuSrc(keepXY) {
  const E = C.emu; let s = E.f.text({ rad: !C.deg });
  s = s.replace(/[A-FM]/g, ch => '(' + valStr(E.vars[ch] || 0) + ')');
  if (!keepXY) s = s.replace(/[xy]/g, ch => '(' + valStr(E.vars[ch] || 0) + ')');
  return s;
}
const valStr = v => isQ(v) ? '(' + v.n + '/' + v.d + ')' : String(+v);
function safeCalc() { try { return calc(emuSrc(), { deg: C.deg, ans: C.ans }); } catch (e) { return null; } }
function emuEq() {
  const E = C.emu; if (E.f.empty()) return;
  try {
    if (/=/.test(E.f.text())) { E.err = 'Có dấu = : bấm SHIFT CALC (SOLVE) để giải'; return emuPaint(); }
    const v = calc(emuSrc(), { deg: C.deg, ans: C.ans }); if (C.emu.prevAns !== undefined) C.preAns = C.ans; C.ans = v; E.res = v; E.done = true; E.sdDec = !!C.dec;
    E.hist.unshift({ q: E.f.plain(), src: E.f.plain().replace(/\s/g, ''), r: fmtR(v, false) }); E.hist = E.hist.slice(0, 30); setDev('calcHist', E.hist);
  } catch (e) { E.err = e instanceof MathErr ? e.message : 'Syntax ERROR'; }
  emuPaint();
}
/* CALC: hỏi giá trị biến rồi tính · SOLVE: giải phương trình theo x */
function emuCalcSolve(v) {
  const E = C.emu, raw = E.f.text({ rad: !C.deg }); if (!raw) return;
  if (v === 'calc') {
    const vs = [...new Set((raw.match(/[A-FMxy]/g) || []))]; if (!vs.length) return emuEq();
    E.ask = { kind: 'calc', vs, k: 0, f2: new MField() }; return emuPaint();
  }
  const s = emuSrc(true), src = /=/.test(s) ? s : s + '=0';
  try { const r = solve(src, { deg: C.deg }); E.solveOut = { lines: r.ans.s.replace(/^Nghiệm kép /, '').split(/,\s*(?=[xy])/), k: 0 }; }
  catch (e) {
    try { const x = newton(src); E.solveOut = { lines: ['x = ' + fmtNum(x)], k: 0 }; }
    catch (e2) { E.err = e.message || 'Không giải được'; }
  }
  emuPaint();
}
function newton(s) {
  const [L, R] = s.split('=');
  const F = x => num(calc('(' + L.replace(/x/g, '(' + x + ')') + ')-(' + R.replace(/x/g, '(' + x + ')') + ')', { deg: C.deg }));
  for (const x0 of [0, 1, -1, 5, -5, 20, -20, 100]) {
    let x = x0;
    try { for (let i = 0; i < 100; i++) { const y = F(x), d = (F(x + 1e-7) - y) / 1e-7; if (!isFinite(d) || d === 0) break; const nx = x - y / d; if (Math.abs(nx - x) < 1e-13) { x = nx; break; } x = nx; } } catch (e) { continue; }
    try { if (isFinite(x) && Math.abs(F(x)) < 1e-9) return Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x; } catch (e) {}
  }
  throw new MathErr('Không tìm được nghiệm');
}
function askKey(v) {
  const E = C.emu, A = E.ask, f2 = A.f2;
  if (v === 'ac') { if (A.kind === 'calc') E.ask = null; else A.f2 = new MField(); return emuPaint(); }
  if (v === 'eq' || v === 'calc') {
    let val = A.kind === 'eq' ? (A.vals[A.k] != null ? A.vals[A.k] : new Q(0)) : (E.vars[A.vs[A.k]] || new Q(0));
    if (!f2.empty()) { try { val = calc(f2.text({ rad: !C.deg }), { deg: C.deg, ans: C.ans }); } catch (e) { E.err = 'Syntax ERROR'; return emuPaint(); } }
    if (A.kind === 'calc') { E.vars[A.vs[A.k]] = val; A.k++; A.f2 = new MField(); if (A.k >= A.vs.length) { E.ask = null; emuEq(); return; } return emuPaint(); }
    A.vals[A.k] = val; A.k++; A.f2 = new MField();
    if (A.k >= A.names.length) { E.ask = null; return eqModeSolve(A.vals); }
    return emuPaint();
  }
  if (v === 'up' && A.k > 0) { A.k--; A.f2 = new MField(); return emuPaint(); }
  if (v === 'down' && A.kind === 'eq' && A.k < A.names.length - 1) { if (A.vals[A.k] == null) A.vals[A.k] = new Q(0); A.k++; A.f2 = new MField(); return emuPaint(); }
  if (v === 'del') f2.del(); else if (v === 'neg') f2.key('-'); else if (/^[0-9.]$|^(frac|sqrt|sq|pow|−|\+|×|÷|\(|\)|π|e)$/.test(v)) f2.key(v);
  emuPaint();
}
function menuKey(v) {
  const E = C.emu;
  if (v === 'ac' || v === 'menu') { E.menu = null; return emuPaint(); }
  if (E.menu === 'mode') {
    const m = MODES.find(x => x[0] === v); if (!m) return emuPaint();
    E.menu = null; E.mode = m[2]; E.f.clear(); E.res = null; E.solveOut = null; E.done = false;
    if (m[2] !== 'calc') startEqMode();
    return emuPaint();
  }
  if (v === '1') { C.deg = true; setDev('calcDeg', true); } else if (v === '2') { C.deg = false; setDev('calcDeg', false); } else if (v === '3') C.dec = !C.dec; else return emuPaint();
  E.menu = null; sciPaint(); emuPaint();
}
function startEqMode() {
  const E = C.emu, m = E.mode;
  const names = m === 'q2' ? ['a', 'b', 'c'] : m === 'q3' ? ['a', 'b', 'c', 'd'] : m === 's2' ? ['a₁', 'b₁', 'c₁', 'a₂', 'b₂', 'c₂'] : ['a₁', 'b₁', 'c₁', 'd₁', 'a₂', 'b₂', 'c₂', 'd₂', 'a₃', 'b₃', 'c₃', 'd₃'];
  E.ask = { kind: 'eq', names, vals: (E.lastVals && E.lastVals.m === m ? E.lastVals.v.slice() : []), k: 0, f2: new MField() };
}
const qs = v => { if (isQ(v)) return v.int ? '(' + v.n + ')' : '(' + v.n + '/' + v.d + ')'; return '(' + (+v) + ')'; };
function eqModeSolve(V) {
  const E = C.emu, m = E.mode; E.lastVals = { m, v: V.slice() };
  try {
    let lines;
    if (m === 'q2' || m === 's2') {
      if (m === 'q2' && num(V[0]) === 0) throw new MathErr('a phải khác 0');
      const src = m === 'q2' ? `${qs(V[0])}x^2 + ${qs(V[1])}x + ${qs(V[2])} = 0` : `${qs(V[0])}x + ${qs(V[1])}y = ${qs(V[2])}; ${qs(V[3])}x + ${qs(V[4])}y = ${qs(V[5])}`;
      const r = solve(src, { deg: C.deg });
      lines = /Vô nghiệm|Vô số/.test(r.ans.s) ? [r.ans.s] : r.ans.s.replace(/^Nghiệm kép /, '').split(/,\s*(?=[xy])/);
    } else if (m === 'q3') {
      if (num(V[0]) === 0) throw new MathErr('a phải khác 0');
      lines = cubic(V.map(num)).map((x, i, a) => (a.length > 1 ? 'x' + (i + 1) : 'x') + ' = ' + x);
    } else lines = sys3(V);
    E.solveOut = { lines, k: 0 };
  } catch (e) { E.err = e.message || 'Math ERROR'; startEqMode(); }
  emuPaint();
}
function solveOutKey(v) {
  const E = C.emu, S = E.solveOut;
  if (v === 'eq' || v === 'down') { if (S.k < S.lines.length - 1) S.k++; else { E.solveOut = null; if (E.mode !== 'calc') startEqMode(); } return emuPaint(); }
  if (v === 'up') { if (S.k > 0) S.k--; return emuPaint(); }
  E.solveOut = null; if (E.mode !== 'calc') { startEqMode(); return emuPaint(); }
  if (v !== 'ac') emuKey(v); else emuPaint();
}
/* bậc 3: nghiệm thực */
export function cubic([a, b, c, d]) {
  const p = (3 * a * c - b * b) / (3 * a * a), q = (2 * b ** 3 - 9 * a * b * c + 27 * a * a * d) / (27 * a ** 3), sh = -b / (3 * a);
  const D = q * q / 4 + p ** 3 / 27, R = [];
  if (Math.abs(D) < 1e-12) { if (Math.abs(p) < 1e-12) R.push(sh); else R.push(3 * q / p + sh, -3 * q / (2 * p) + sh); }
  else if (D > 0) { const u = Math.cbrt(-q / 2 + Math.sqrt(D)), v = Math.cbrt(-q / 2 - Math.sqrt(D)); R.push(u + v + sh); }
  else { const r = 2 * Math.sqrt(-p / 3), t = Math.acos(clamp(3 * q / (p * r), -1, 1)) / 3; for (let k = 0; k < 3; k++) R.push(r * Math.cos(t - 2 * Math.PI * k / 3) + sh); }
  // làm tròn bằng 1 bước Newton
  const f = x => ((a * x + b) * x + c) * x + d, df = x => (3 * a * x + 2 * b) * x + c;
  const nice = x => { for (let i = 0; i < 3; i++) { const g = df(x); if (g) x -= f(x) / g; } const n = Math.round(x); return Math.abs(x - n) < 1e-9 ? n : x; };
  return [...new Set(R.map(nice).sort((x, y) => y - x).map(x => fmtNum(x)))];
}
function sys3(V) {
  const q = V.map(v => isQ(v) ? v : null);
  if (q.some(x => !x)) throw new MathErr('Hệ số phải là số hữu tỉ');
  const M = [[q[0], q[1], q[2]], [q[4], q[5], q[6]], [q[8], q[9], q[10]]], B = [q[3], q[7], q[11]];
  const det = m => m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1]))).sub(m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])))).add(m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0]))));
  const D = det(M); if (!isQ(D)) throw new MathErr('Số quá lớn'); if (D.zero) return ['Vô nghiệm hoặc vô số nghiệm'];
  return ['x', 'y', 'z'].map((n, j) => { const Mj = M.map((r, i) => r.map((c, k) => k === j ? B[i] : c)); return n + ' = ' + fmtR(det(Mj).div(D), C.dec); });
}
function emuPaint() {
  if (!C || !C.emu) return;
  const E = C.emu, p = $('[data-p="emu"]', C.el);
  $$('[data-i]', p).forEach(s => s.classList.toggle('on', (s.dataset.i === 'S' && E.shift) || (s.dataset.i === 'A' && E.alpha) || (s.dataset.i === 'M' && num(E.vars.M || 0) !== 0) || s.dataset.i === 'D'));
  $('[data-i="D"]', p).textContent = C.deg ? 'D' : 'R';
  p.classList.toggle('shift', E.shift); p.classList.toggle('alpha', E.alpha);
  $('.em-hist b', p).textContent = E.hist.length;
  const inn = $('.em-in', p), out = $('.em-out', p);
  const modeName = (MODES.find(m => m[2] === E.mode) || [])[1];
  const err = E.err ? '<span class="em-err">' + esc(E.err) + '</span>' : '';
  if (E.menu === 'mode') { inn.innerHTML = '<div class="em-menu">' + MODES.map(m => `<div><b>${m[0]}</b>:${esc(m[1].split(':')[0])}</div>`).join('') + '</div>'; out.textContent = ''; return; }
  if (E.menu === 'setup') { inn.innerHTML = `<div class="em-menu"><div><b>1</b>:Độ (D)${C.deg ? ' ◀' : ''}</div><div><b>2</b>:Radian (R)${!C.deg ? ' ◀' : ''}</div><div><b>3</b>:Kết quả thập phân: ${C.dec ? 'Bật' : 'Tắt'}</div></div>`; out.textContent = ''; return; }
  if (E.ask) {
    const A = E.ask, nm = A.kind === 'calc' ? A.vs[A.k] : A.names[A.k];
    inn.innerHTML = (A.kind === 'eq' ? `<div class="em-mode">${esc(modeName)}</div>` : '') + `<div class="em-ask">${esc(nm)} = ${A.f2.html(true) || '<span class="mf-cur"></span>'}</div>`;
    const old = A.kind === 'eq' ? A.vals[A.k] : E.vars[A.vs[A.k]];
    out.innerHTML = err || (old != null && A.f2.empty() ? esc(fmtR(old, C.dec)) : ''); return;
  }
  if (E.solveOut) { const S = E.solveOut; inn.innerHTML = `<div class="em-mode">${esc(E.mode === 'calc' ? 'SOLVE' : modeName)}</div>`; out.innerHTML = esc(S.lines[S.k] || '') + (S.lines.length > 1 ? `<small> ${S.k + 1}/${S.lines.length}</small>` : ''); return; }
  inn.innerHTML = '<div class="mf">' + (E.f.html(!E.done) || (E.done ? '' : '<span class="mf-cur"></span>')) + '</div>';
  out.innerHTML = err || (E.done && E.res != null ? (E.sdDec ? esc(fmtNum(num(E.res))) : fracH(E.res)) : '');
}

/* ---------- phím bàn phím máy ---------- */
function onKey(e) {
  if (!C || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
  const m = { Enter: 'enter', '=': '=', Backspace: 'del', Escape: 'ac', '*': '×', '/': 'frac', ':': '÷', ',': '.', '.': '.', '+': '+', '-': '−', '(': '(', ')': ')', '^': 'pow', '!': '!', x: 'x', y: 'y', ArrowLeft: 'left', ArrowRight: 'right' }[e.key] || (/^[0-9]$/.test(e.key) ? e.key : null);
  if (!m || C.tab === 'hw') return; e.preventDefault(); e.stopPropagation();
  if (C.tab === 'sci') { if (m === 'enter') return sciExec(); if (m === 'left' || m === 'right') { m === 'left' ? C.sf.left() : C.sf.right(); return sciPaint(); } sciKey(m); }
  else emuKey(m === 'enter' ? 'eq' : m);
}

/* ---------- vị trí, kéo, đổi cỡ ---------- */
function place() {
  const el = C.el;
  if (isPhone()) { el.classList.add('ph'); el.style.left = el.style.top = el.style.width = el.style.height = ''; return; }
  el.classList.remove('ph');
  const sz = dev('calcSize', null); if (sz) { el.style.width = sz[0] + 'px'; el.style.height = sz[1] + 'px'; }
  const p = dev('calcPos', null), W = el.offsetWidth, H = el.offsetHeight;
  const x = p ? p[0] : innerWidth - W - 20, y = p ? p[1] : 96;
  el.style.left = clamp(x, 6, Math.max(6, innerWidth - W - 6)) + 'px'; el.style.top = clamp(y, 6, Math.max(6, innerHeight - H - 6)) + 'px';
}
function moveResize() {
  const el = C.el, hd = $('.cc-head', el), rs = $('.cc-rs', el); let s = null;
  hd.addEventListener('pointerdown', e => { if (isPhone() || e.target.closest('button')) return; const r = el.getBoundingClientRect(); s = { m: 1, x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId }; hd.setPointerCapture(e.pointerId); });
  rs.addEventListener('pointerdown', e => { if (isPhone()) return; const r = el.getBoundingClientRect(); s = { m: 2, x: e.clientX, y: e.clientY, w: r.width, h: r.height, id: e.pointerId }; rs.setPointerCapture(e.pointerId); });
  const mv = e => {
    if (!s || e.pointerId !== s.id) return;
    if (s.m === 1) { el.style.left = clamp(e.clientX - s.x, 6, innerWidth - el.offsetWidth - 6) + 'px'; el.style.top = clamp(e.clientY - s.y, 6, innerHeight - 60) + 'px'; }
    else { el.style.width = clamp(s.w + e.clientX - s.x, 330, innerWidth - 12) + 'px'; el.style.height = clamp(s.h + e.clientY - s.y, 480, innerHeight - 12) + 'px'; if (C.tab === 'hw') hwResize(); }
  };
  const end = () => { if (!s) return; const m = s.m; s = null; if (m === 1) setDev('calcPos', [parseFloat(el.style.left), parseFloat(el.style.top)]); else { setDev('calcSize', [el.offsetWidth, el.offsetHeight]); hwResize(); } };
  hd.addEventListener('pointermove', mv); rs.addEventListener('pointermove', mv);
  hd.addEventListener('pointerup', end); rs.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end); rs.addEventListener('pointercancel', end);
  addEventListener('resize', () => { if (C && C.el === el) { place(); hwResize(); } });
}
