/* Sổ Mây · công cụ cột trái đợt 3: Bảng kẻ · Sơ đồ tư duy · Trình chiếu · Khoá sổ */
import { $, $$, h, esc, uid, clamp, toast, menu, sheet, isPhone, confirmBox } from './ui.js';
import { labelW, ST } from './deco.js';
import * as S from './store.js';

/* ===================================================================== */
/*                                 BẢNG KẺ                                */
/* ===================================================================== */
const LINE = '#3A4A6B';
const seg = (x1, y1, x2, y2, c = LINE, w = 1.6) => ({ id: uid(), t: 's', k: 'ball', c, w, sh: 1, sp: 1, v: 4, P: [+x1.toFixed(1), +y1.toFixed(1), 0.5, +x2.toFixed(1), +y2.toFixed(1), 0.5] });
export function tableItems(p, cx, cy, rows, cols, head) {
  const W = Math.min(p.w - 70, cols * 96), rh = 36, H = rows * rh;
  const x = clamp(cx - W / 2, 30, p.w - W - 30), y = clamp(cy - H / 2, 30, Math.max(30, p.h - H - 30)), cw = W / cols, out = [];
  if (head) { const r = seg(x, y, x + W, y); r.P = [x, y, .5, x + W, y, .5, x + W, y + rh, .5, x, y + rh, .5, x, y, .5].map(v => +(+v).toFixed(1)); r.fl = '#E6EDFF'; out.push(r); }
  for (let i = 0; i <= rows; i++) out.push(seg(x, y + i * rh, x + W, y + i * rh, LINE, i === 0 || i === rows ? 2 : 1.4));
  for (let j = 0; j <= cols; j++) out.push(seg(x + j * cw, y, x + j * cw, y + H, LINE, j === 0 || j === cols ? 2 : 1.4));
  const gp = uid(); out.forEach(it => { it.gp = gp; }); out[0].tbm = { r: rows, c: cols, h: head ? 1 : 0 };
  return out;
}
/** góc trên trái của một nhóm đồ vật */
function topLeft(its) { let x = Infinity, y = Infinity; its.forEach(it => { if (it.t === 's') for (let i = 0; i < it.P.length; i += 3) { x = Math.min(x, it.P[i]); y = Math.min(y, it.P[i + 1]); } else { x = Math.min(x, it.x); y = Math.min(y, it.y); } }); return [x, y]; }
function shift(its, dx, dy) { its.forEach(it => { if (it.t === 's') { for (let i = 0; i < it.P.length; i += 3) { it.P[i] = +(it.P[i] + dx).toFixed(1); it.P[i + 1] = +(it.P[i + 1] + dy).toFixed(1); } } else { it.x += dx; it.y += dy; } }); return its; }
export function table(api, btn, ed) {
  const E = api.E; if (!E) return;
  const R = 8, C = 6, tb = ed && (ed.its.find(x => x.tbm) || {}).tbm; let head = tb ? !!tb.h : true;
  menu(btn, [{ html: `<div class="tb-pick"><div class="tb-h">Chèn bảng kẻ <b class="tb-n">3 × 3</b></div>
    <div class="tb-g">${Array.from({ length: R * C }, (_, k) => `<i data-r="${Math.floor(k / C) + 1}" data-c="${k % C + 1}"></i>`).join('')}</div>
    <label class="tb-hd"><input type="checkbox"${head ? ' checked' : ''}> Tô màu hàng đầu</label></div>`, mount: (x, close) => {
      const g = $('.tb-g', x), n = $('.tb-n', x);
      const hi = (r, c) => { $$('i', g).forEach(i => i.classList.toggle('on', +i.dataset.r <= r && +i.dataset.c <= c)); n.textContent = r + ' hàng × ' + c + ' cột'; };
      hi(tb ? Math.min(R, tb.r) : 3, tb ? Math.min(C, tb.c) : 3); if (tb) $('.tb-h', x).firstChild.textContent = 'Sửa bảng ';
      g.addEventListener('pointermove', e => { const i = e.target.closest('i'); if (i) hi(+i.dataset.r, +i.dataset.c); });
      g.addEventListener('click', e => {
        const i = e.target.closest('i'); if (!i) return; close();
        if (ed) { // đổi số hàng / cột, giữ nguyên chỗ
          const p = E.pages[ed.pi], news = tableItems(p, p.w / 2, p.h / 2, +i.dataset.r, +i.dataset.c, head), [x0, y0] = topLeft(ed.its), [x1, y1] = topLeft(news);
          shift(news, x0 - x1, y0 - y1); api.replaceItems(ed.pi, ed.its, news); api.setSel(ed.pi, news.map(x => x.id));
          toast('▦ Đã đổi thành ' + i.dataset.r + ' × ' + i.dataset.c); return;
        }
        const k = api.curPage(), p = E.pages[k], [cx, cy] = api.viewCenter(k), news = tableItems(p, cx, cy, +i.dataset.r, +i.dataset.c, head);
        api.addItems(news); api.setSel(k, news.map(x => x.id));
        toast('▦ Đã chèn bảng · kéo để dời, chạm ra ngoài để viết vào ô');
      });
      $('.tb-hd input', x).onchange = e => { head = e.target.checked; };
    } }], { align: 'left' });
}

/* ===================================================================== */
/*                              SƠ ĐỒ TƯ DUY                              */
/* ===================================================================== */
const BR = ['#FF6B81', '#4F7BEA', '#2EB67D', '#F59E0B', '#9333EA', '#14B8A6', '#E5484D', '#0EA5E9'];
const SAMPLE = 'Bổ ngữ kết quả\n  Cấu trúc\n    V + 完 / 好 / 到 / 懂\n    Phủ định: 没 + V + KQ\n  Ví dụ\n    我看完了。\n    你听懂了吗？\n  Hay sai\n    Không dùng 不 cho việc đã xong';
/** dàn ý (thụt đầu dòng) → cây */
export function parseOutline(txt) {
  const lines = String(txt).split('\n').map(l => l.replace(/\t/g, '  ')).filter(l => l.trim());
  if (!lines.length) return null;
  const ind = l => { const m = l.match(/^(\s*)([-•*+]\s+)?/); return m[1].length + (m[2] ? 1 : 0); };
  const root = { t: lines[0].trim().replace(/^[-•*+]\s+/, ''), k: [], d: 0 }, stack = [{ n: root, i: -1 }];
  lines.slice(1).forEach(l => {
    const i = ind(l), t = l.trim().replace(/^[-•*+]\s+/, ''); if (!t) return;
    while (stack.length > 1 && stack[stack.length - 1].i >= i) stack.pop();
    const par = stack[stack.length - 1].n, n = { t, k: [], d: Math.min(3, par.d + 1) };
    if (par.d >= 3) { par.k.push(n); return; } // tối đa 4 tầng
    par.k.push(n); stack.push({ n, i });
  });
  return root;
}
/** cây → đồ vật trên trang (nhãn + nét nối), toạ độ gốc (0,0) */
export function mindItems(root, maxW) {
  const LH = [42, 32, 28, 26], STY = ['cloud', 'pill', 'bracket', 'note'], GX = 34, ROW = 40, items = [];
  const wOf = n => Math.min(n.d === 0 ? 220 : 200, labelW(STY[n.d], n.t, LH[n.d]));
  // đo cột mỗi tầng
  const colW = [0, 0, 0, 0]; const walk = n => { colW[n.d] = Math.max(colW[n.d], wOf(n)); n.k.forEach(walk); }; walk(root);
  const colX = [0]; for (let d = 1; d < 4; d++) colX[d] = colX[d - 1] + colW[d - 1] + GX + (d === 1 ? 18 : 0);
  let y = 0;
  const place = (n, col) => {
    if (!n.k.length) { n.cy = y + ROW / 2; y += ROW; }
    else { n.k.forEach((c, i) => place(c, n.d === 0 ? BR[i % BR.length] : col)); n.cy = (n.k[0].cy + n.k[n.k.length - 1].cy) / 2; }
    n.col = col;
  };
  place(root, BR[0]); root.col = '#6C8CFF';
  const curve = (x1, y1, x2, y2, c, w) => { const P = [], mx = (x1 + x2) / 2; for (let t = 0; t <= 1.0001; t += 1 / 14) { const u = 1 - t; P.push(+(u * u * u * x1 + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * x2).toFixed(1), +(u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2).toFixed(1), 0.5); } return { id: uid(), t: 's', k: 'ball', c, w, sh: 1, sp: 1, v: 4, P }; };
  const emit = n => {
    const hh = LH[n.d], w = wOf(n), x = colX[n.d] + (n.d === 0 ? 0 : 0), st = STY[n.d];
    n.box = [x, n.cy - hh / 2, w, hh];
    items.push({ id: uid(), t: 'k', st, lb: n.t, c: n.d === 0 ? '#6C8CFF' : n.col, x, y: n.cy - hh / 2, w, h: hh });
    n.k.forEach(c => { emit(c); items.unshift(curve(x + w, n.cy, colX[c.d], c.cy, c.col, n.d === 0 ? 3 : 2.2)); });
  };
  emit(root);
  // co lại cho vừa trang
  const W = Math.max(...items.filter(i => i.t === 'k').map(i => i.x + i.w)), H = y, k = Math.min(1, maxW / W);
  if (k < 1) items.forEach(it => { if (it.t === 'k') { it.x *= k; it.y *= k; it.w *= k; it.h *= k; } else { for (let i = 0; i < it.P.length; i += 3) { it.P[i] = +(it.P[i] * k).toFixed(1); it.P[i + 1] = +(it.P[i + 1] * k).toFixed(1); } it.w = Math.max(1.4, it.w * k); } });
  return { items, w: W * k, h: H * k };
}
export function mindmap(api, btn, ed) {
  const E = api.E; if (!E) return;
  const src = ed && (ed.its.find(x => x.mms != null) || {}).mms;
  const body = h(`<div class="mm"><p class="mm-tip">Mỗi dòng là một ý. Dòng đầu là ý chính, <b>thụt vào</b> (2 dấu cách) là ý nhỏ hơn.</p>
    <div class="mm-row"><textarea class="mm-in" spellcheck="false"></textarea><div class="mm-pv"><canvas></canvas></div></div></div>`);
  const ta = $('.mm-in', body), cv = $('canvas', body);
  ta.value = src || SAMPLE;
  ta.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText('  ', s, s, 'end'); paint(); } });
  let pt = 0; ta.addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(paint, 250); });
  async function paint() {
    const root = parseOutline(ta.value), box = cv.parentElement, W = box.clientWidth || 300, Hh = box.clientHeight || 300, d = devicePixelRatio || 1;
    cv.width = W * d; cv.height = Hh * d; cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); if (!root) return;
    const m = mindItems(root, 520), sc = Math.min((W - 20) / m.w, (Hh - 20) / m.h, 1.4);
    const pg = { id: 'mmpv', w: m.w, h: m.h, tpl: 'blank', paper: 'white', opt: {}, items: m.items };
    const r = await api.renderPageCanvas(pg, sc * d);
    c.drawImage(r, (cv.width - r.width) / 2, (cv.height - r.height) / 2);
  }
  sheet({ title: src ? '🧠 Sửa sơ đồ tư duy' : '🧠 Sơ đồ tư duy', body, wide: true, cls: 'mm-sheet', actions: [
    ...(src ? [] : [{ label: 'Ví dụ', fn: () => { ta.value = SAMPLE; paint(); } }]),
    { label: src ? '✓ Cập nhật' : '＋ Chèn vào trang', primary: true, fn: close => {
      const root = parseOutline(ta.value); if (!root) { toast('Viết ít nhất 1 dòng nha'); return; }
      const tag = m => { const gp = uid(); m.items.forEach(it => { it.gp = gp; }); m.items.find(it => it.t === 'k').mms = ta.value.replace(/\s+$/, ''); return m.items; };
      if (ed) {
        const p = E.pages[ed.pi], m = mindItems(root, p.w - 80), news = tag(m), [x0, y0] = topLeft(ed.its), [x1, y1] = topLeft(news);
        shift(news, x0 - x1, y0 - y1); api.replaceItems(ed.pi, ed.its, news); close(); api.setSel(ed.pi, news.map(x => x.id)); toast('🧠 Đã cập nhật sơ đồ'); return;
      }
      const k = api.curPage(), p = E.pages[k], m = mindItems(root, p.w - 80), [cx, cy] = api.viewCenter(k);
      const ox = clamp(cx - m.w / 2, 30, Math.max(30, p.w - m.w - 30)), oy = clamp(cy - m.h / 2, 30, Math.max(30, p.h - m.h - 30));
      m.items.forEach(it => { if (it.t === 'k') { it.x += ox; it.y += oy; } else for (let i = 0; i < it.P.length; i += 3) { it.P[i] = +(it.P[i] + ox).toFixed(1); it.P[i + 1] = +(it.P[i + 1] + oy).toFixed(1); } });
      tag(m); const kk = api.addItems(m.items); close(); api.setSel(kk, m.items.map(x => x.id)); toast('🧠 Đã chèn sơ đồ · kéo để dời, bấm ✏️ Sửa sơ đồ để đổi chữ');
    } }] });
  setTimeout(paint, 60);
}

/* ===================================================================== */
/*                                TRÌNH CHIẾU                             */
/* ===================================================================== */
let P = null;
export function present(api) {
  const E = api.E; if (!E) return;
  api.save();
  const el = h(`<div class="pres" role="dialog" aria-label="Trình chiếu"><canvas class="pr-pg"></canvas><canvas class="pr-lz"></canvas>
    <div class="pr-bar"><button data-p="prev" aria-label="Trang trước">‹</button><span class="pr-n"></span><button data-p="next" aria-label="Trang sau">›</button><button data-p="lz" class="pr-lzb" aria-label="Bút laser">🔴 Laser</button><button data-p="x" aria-label="Thoát">✕</button></div></div>`);
  document.body.appendChild(el);
  P = { api, el, i: api.curPage(), cache: new Map(), lz: false, trail: [], raf: 0, hideT: 0 };
  const cv = $('.pr-pg', el), lz = $('.pr-lz', el);
  const size = () => { const d = devicePixelRatio || 1; [cv, lz].forEach(c => { c.width = innerWidth * d; c.height = innerHeight * d; }); show(); };
  async function show() {
    if (!P) return; const p = E.pages[P.i], d = devicePixelRatio || 1;
    const sc = Math.min(innerWidth / p.w, innerHeight / p.h) * 0.98 * d, key = P.i + '|' + sc.toFixed(3);
    $('.pr-n', el).textContent = (P.i + 1) + ' / ' + E.pages.length;
    let r = P.cache.get(key); if (!r) { r = await api.renderPageCanvas(p, sc); P.cache.set(key, r); }
    if (!P) return; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(r, (cv.width - r.width) / 2, (cv.height - r.height) / 2);
  }
  const go = k => { const n = clamp(P.i + k, 0, E.pages.length - 1); if (n === P.i) return; P.i = n; P.trail = []; show(); };
  const bars = () => { el.classList.add('ui'); clearTimeout(P.hideT); P.hideT = setTimeout(() => P && el.classList.remove('ui'), 2600); };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); bars(); if (!b) return;
    const a = b.dataset.p;
    if (a === 'x') closePres(); else if (a === 'prev') go(-1); else if (a === 'next') go(1);
    else if (a === 'lz') { P.lz = !P.lz; b.classList.toggle('on', P.lz); toast(P.lz ? 'Rê ngón tay hoặc bút để chỉ trên trang' : 'Tắt laser'); }
  });
  // chạm: laser thì vẽ vệt đỏ mờ dần; không thì chạm nửa trái/phải để lật, vuốt ngang cũng lật
  let sx = null, sy = 0, st = 0;
  lz.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = performance.now(); bars(); if (P.lz) { P.trail.push({ x: e.clientX, y: e.clientY, t: performance.now(), s: 1 }); loop(); } });
  lz.addEventListener('pointermove', e => { if (sx == null || !P.lz) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; evs.forEach(v => P.trail.push({ x: v.clientX, y: v.clientY, t: performance.now() })); loop(); });
  lz.addEventListener('pointerup', e => {
    if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy, dt = performance.now() - st; const x0 = sx; sx = null;
    if (P.lz) return;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && dt < 500) { if (x0 > innerWidth * 0.62) go(1); else if (x0 < innerWidth * 0.38) go(-1); }
  });
  function loop() {
    if (!P || P.raf) return;
    const f = () => {
      if (!P) return; P.raf = 0; const c = lz.getContext('2d'), d = devicePixelRatio || 1, now = performance.now();
      P.trail = P.trail.filter(q => now - q.t < 700); c.clearRect(0, 0, lz.width, lz.height);
      if (P.trail.length) {
        c.save(); c.scale(d, d); c.lineCap = c.lineJoin = 'round';
        for (let i = 1; i < P.trail.length; i++) { const a = P.trail[i - 1], b = P.trail[i]; if (b.s) continue; const k = 1 - (now - b.t) / 700; c.strokeStyle = `rgba(255,40,60,${(k * 0.9).toFixed(3)})`; c.lineWidth = 6 * k + 2; c.shadowColor = 'rgba(255,40,60,.8)'; c.shadowBlur = 10; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        c.restore(); P.raf = requestAnimationFrame(f);
      }
    };
    P.raf = requestAnimationFrame(f);
  }
  P.key = e => { if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') go(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1); else if (e.key === 'Escape') closePres(); };
  P.size = size;
  addEventListener('keydown', P.key); addEventListener('resize', size);
  try { if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (e) {}
  requestAnimationFrame(() => el.classList.add('on'));
  size(); bars();
}
export function closePres() {
  if (!P) return; const p = P; P = null;
  removeEventListener('keydown', p.key); removeEventListener('resize', p.size);
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  if (p.api.E) p.api.scrollToPage(p.i);
  p.el.remove();
}
export function _pres() { return P && { i: P.i, lz: P.lz }; } // kiểm thử

/* ===================================================================== */
/*                                 KHOÁ SỔ                                */
/* ===================================================================== */
async function hashPin(nbId, pin) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('somay|' + nbId + '|' + pin));
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
}
/** bàn phím số 4 chữ số → mã (hoặc null nếu đóng) */
export function pinPad(title, sub, check) {
  return new Promise(ok => {
    let v = '', done = false;
    const body = h(`<div class="pin"><p class="pin-s">${esc(sub || '')}</p><div class="pin-d">${'<i></i>'.repeat(4)}</div><p class="pin-e"></p>
      <div class="pin-k">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button type="button" data-k="${k}">${k}</button>`).join('')}</div></div>`);
    const sh = sheet({ title, body, cls: 'small pin-sheet', onClose: () => { if (!done) { done = true; ok(null); } } });
    const dots = () => $$('.pin-d i', body).forEach((d, i) => d.classList.toggle('on', i < v.length));
    const err = m => { const e = $('.pin-e', body); e.textContent = m; body.classList.remove('shake'); void body.offsetWidth; body.classList.add('shake'); };
    const press = async k => {
      if (k === '⌫') { v = v.slice(0, -1); dots(); return; }
      if (v.length >= 4) return; v += k; dots();
      if (v.length === 4) {
        const pin = v;
        if (check && !(await check(pin))) { err('Sai mã rồi, thử lại nha'); v = ''; setTimeout(dots, 250); return; }
        done = true; setTimeout(() => { sh.close(); ok(pin); }, 150);
      }
    };
    body.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    const kd = e => { if (!body.isConnected) { removeEventListener('keydown', kd); return; } if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); };
    addEventListener('keydown', kd);
  });
}
/** hỏi mã để mở sổ đã khoá; đúng → true */
export async function unlockNb(nb) {
  if (!nb || !nb.lock) return true;
  const pin = await pinPad('🔒 ' + (nb.title || 'Sổ đã khoá'), 'Nhập mã 4 số để mở sổ', async p => (await hashPin(nb.id, p)) === nb.lock.h);
  return pin != null;
}
export async function lock(api, btn) {
  const E = api.E; if (!E) return; const nb = E.nb;
  const setPin = async () => {
    const a = await pinPad('🔒 Đặt mã khoá sổ', 'Chọn mã 4 số. Nhớ kỹ nha: quên mã là không mở được sổ.'); if (a == null) return;
    const b = await pinPad('🔒 Nhập lại mã', 'Nhập lại mã vừa chọn', async p => p === a); if (b == null) return;
    nb.lock = { h: await hashPin(nb.id, a), at: Date.now() }; nb.at = Date.now(); await S.put('nb', nb);
    paintLock(api); toast('🔒 Đã khoá sổ · lần sau mở sổ sẽ hỏi mã');
  };
  if (!nb.lock) { await setPin(); return; }
  menu(btn, [
    { emoji: '🔑', label: 'Đổi mã', fn: async () => { if (await unlockNb(nb)) setPin(); } },
    { emoji: '🔓', label: 'Bỏ khoá sổ', fn: async () => { if (!(await unlockNb(nb))) return; delete nb.lock; nb.at = Date.now(); await S.put('nb', nb); paintLock(api); toast('🔓 Đã bỏ khoá sổ'); } }
  ], { align: 'left' });
}
export function paintLock(api) { const E = api.E, b = E && $('.lr[data-a="lock"]', E.el); if (b) b.classList.toggle('on', !!E.nb.lock); }
