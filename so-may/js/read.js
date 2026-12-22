/* Chế độ đọc sách: mỗi lần một trang, kéo góc trang để lật cong như sách thật */
import { renderPageCanvas } from './render.js';

let R = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function readerOpen() { return !!R; }
export function closeReader() { if (R) R.close(); }

export function openReader({ pages, start = 0, title = '', onClose }) {
  if (R) R.close();
  const el = document.createElement('div');
  el.className = 'rd';
  el.innerHTML = `<canvas class="rd-cv"></canvas>
    <div class="rd-top"><button class="rd-x" aria-label="Đóng">✕</button><b class="rd-t"></b><span class="rd-n"></span></div>
    <div class="rd-bot"><input class="rd-sl" type="range" min="1" step="1" aria-label="Chọn trang"></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('.rd-cv'), ctx = cv.getContext('2d');
  el.querySelector('.rd-t').textContent = title;
  const sl = el.querySelector('.rd-sl'); sl.max = pages.length;
  const S = R = { el, i: clamp(start, 0, pages.length - 1), cache: new Map(), drag: null, anim: 0, vw: 0, vh: 0, dpr: 1 };

  /* ---------- kích thước ---------- */
  function resize() {
    S.vw = innerWidth; S.vh = innerHeight; S.dpr = Math.min(devicePixelRatio || 1, 3);
    cv.width = Math.round(S.vw * S.dpr); cv.height = Math.round(S.vh * S.dpr);
    cv.style.width = S.vw + 'px'; cv.style.height = S.vh + 'px';
    S.cache.clear(); load(); paint();
  }
  function rectOf(pg) { // khung trang vừa màn hình, chừa thanh trên/dưới
    const top = 64, bot = 64, side = S.vw < 600 ? 14 : 40;
    const aw = S.vw - side * 2, ah = S.vh - top - bot, k = Math.min(aw / pg.w, ah / pg.h);
    const w = pg.w * k, h = pg.h * k;
    return { x: (S.vw - w) / 2, y: top + (ah - h) / 2, w, h, k };
  }
  /* ---------- ảnh trang (vẽ sẵn trước/sau 2 trang) ---------- */
  function img(i) {
    if (i < 0 || i >= pages.length) return null;
    const c = S.cache.get(i); return c && c.cv ? c.cv : null;
  }
  function load() {
    [S.i, S.i + 1, S.i - 1, S.i + 2].forEach(i => {
      if (i < 0 || i >= pages.length || S.cache.has(i)) return;
      const pg = pages[i], r = rectOf(pg), ent = {}; S.cache.set(i, ent);
      renderPageCanvas(pg, r.k * S.dpr, true).then(c => { if (R !== S) return; ent.cv = c; paint(); }).catch(() => {});
    });
    for (const k of [...S.cache.keys()]) if (Math.abs(k - S.i) > 3) S.cache.delete(k);
  }
  /* ---------- vẽ ---------- */
  function pageFlat(i, r) {
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.fillRect(r.x, r.y, r.w, r.h);
    const im = img(i); if (im) ctx.drawImage(im, r.x, r.y, r.w, r.h);
    // gáy sách bên trái
    const g = ctx.createLinearGradient(r.x, 0, r.x + Math.min(34, r.w * 0.06), 0);
    g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(0.35, 'rgba(0,0,0,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
  }
  function book(r) { // bóng + mép giấy xếp chồng bên phải
    const left = pages.length - 1 - S.i, n = Math.min(5, Math.max(0, left));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#fff'; ctx.fillRect(r.x, r.y, r.w + n * 2, r.h);
    ctx.restore();
    for (let k = n; k >= 1; k--) { ctx.fillStyle = k % 2 ? '#e9e4d8' : '#f6f2e8'; ctx.fillRect(r.x + r.w, r.y + k, k * 2, r.h - k * 2); }
  }
  function paint() {
    if (R !== S) return;
    const d = S.dpr; ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, S.vw, S.vh);
    const f = S.drag;
    if (!f) { const r = rectOf(pages[S.i]); book(r); pageFlat(S.i, r); }
    else curl(f);
    el.querySelector('.rd-n').textContent = (S.i + 1) + ' / ' + pages.length;
    sl.value = S.i + 1;
  }
  /* lật cong: góc C của trang trên bị kéo tới F, nếp gấp là trung trực của CF */
  function curl(f) {
    const top = f.dir > 0 ? f.from : f.from - 1, under = top + 1; // trang đang lật và trang lộ ra dưới
    const r = rectOf(pages[top]);
    const C = { x: r.x + r.w, y: f.cy ? r.y + r.h : r.y };
    let F = { x: f.fx, y: f.fy };
    // giữ trang dính gáy: F cách điểm gáy cùng phía ≤ rộng trang, cách góc gáy đối diện ≤ đường chéo
    const S1 = { x: r.x, y: C.y }, S2 = { x: r.x, y: f.cy ? r.y : r.y + r.h };
    const lim = (P, c, R0) => { const dx = P.x - c.x, dy = P.y - c.y, l = Math.hypot(dx, dy); return l > R0 ? { x: c.x + dx / l * R0, y: c.y + dy / l * R0 } : P; };
    F = lim(F, S1, r.w - 0.5); F = lim(F, S2, Math.hypot(r.w, r.h) - 0.5);
    book(r);
    // trang bên dưới
    if (under < pages.length) pageFlat(under, r); else { ctx.fillStyle = '#f3efe6'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    const dx = C.x - F.x, dy = C.y - F.y, L = Math.hypot(dx, dy);
    if (L < 0.5) { pageFlat(top, r); return; }
    const n = { x: dx / L, y: dy / L }, M = { x: (C.x + F.x) / 2, y: (C.y + F.y) / 2 }, t = { x: -n.y, y: n.x }, B = 4 * (r.w + r.h);
    const half = s => { ctx.beginPath(); ctx.moveTo(M.x + t.x * B, M.y + t.y * B); ctx.lineTo(M.x - t.x * B, M.y - t.y * B); ctx.lineTo(M.x - t.x * B + s * n.x * B, M.y - t.y * B + s * n.y * B); ctx.lineTo(M.x + t.x * B + s * n.x * B, M.y + t.y * B + s * n.y * B); ctx.closePath(); };
    // bóng của tờ đang lật đổ lên trang dưới
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); half(1); ctx.clip();
    const sw = Math.min(60, L * 0.5), gs = ctx.createLinearGradient(M.x, M.y, M.x + n.x * sw, M.y + n.y * sw);
    gs.addColorStop(0, 'rgba(0,0,0,.30)'); gs.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gs; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore();
    // phần trang còn nằm phẳng (phía gáy)
    ctx.save(); half(-1); ctx.clip(); pageFlat(top, r); ctx.restore();
    // vạt giấy bị gấp: phản chiếu qua nếp gấp, thấy mặt sau tờ giấy
    const md = M.x * n.x + M.y * n.y;
    ctx.save();
    ctx.transform(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.y, 1 - 2 * n.y * n.y, 2 * md * n.x, 2 * md * n.y);
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); half(1); ctx.clip();
    ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#f7f4ee'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.shadowColor = 'transparent';
    const im = img(top); if (im) { ctx.globalAlpha = 0.07; ctx.drawImage(im, r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; } // chữ mặt trước in mờ qua giấy
    const fw = Math.min(L * 0.5, 120), gf = ctx.createLinearGradient(M.x, M.y, M.x + n.x * fw, M.y + n.y * fw);
    gf.addColorStop(0, 'rgba(0,0,0,.16)'); gf.addColorStop(0.25, 'rgba(255,255,255,.35)'); gf.addColorStop(1, 'rgba(0,0,0,.05)');
    ctx.fillStyle = gf; ctx.fillRect(r.x - B, r.y - B, r.w + 2 * B, r.h + 2 * B);
    ctx.restore();
    // bóng mỏng dọc nếp gấp trên phần trang phẳng
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); half(-1); ctx.clip();
    const gl = ctx.createLinearGradient(M.x, M.y, M.x - n.x * 18, M.y - n.y * 18);
    gl.addColorStop(0, 'rgba(0,0,0,.18)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore();
  }
  /* ---------- lật ---------- */
  function startDrag(dir, cy, x, y) {
    const top = dir > 0 ? S.i : S.i - 1; if (top < 0 || top >= pages.length - (dir > 0 ? 1 : 0)) return false;
    const r = rectOf(pages[top]), C = { x: r.x + r.w, y: cy ? r.y + r.h : r.y };
    // lật tới: góc bắt đầu ở mép phải; lật lui: tờ trước bắt đầu đã lật hẳn sang trái
    const F0 = dir > 0 ? { x: C.x, y: C.y } : { x: r.x - r.w, y: C.y };
    S.drag = { dir, cy, from: S.i, fx: F0.x, fy: F0.y, r, C, F0 }; void x; void y;
    return true;
  }
  function animTo(tx, ty, ms, done) {
    cancelAnimationFrame(S.anim);
    const f = S.drag, x0 = f.fx, y0 = f.fy, t0 = performance.now();
    const step = now => {
      if (R !== S) return;
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      f.fx = x0 + (tx - x0) * e; f.fy = y0 + (ty - y0) * e; paint();
      if (k < 1) S.anim = requestAnimationFrame(step); else done();
    };
    S.anim = requestAnimationFrame(step);
  }
  function finish(turn) {
    const f = S.drag; if (!f) return;
    const r = f.r, left = { x: r.x - r.w, y: f.C.y };
    const goLeft = f.dir > 0 ? turn : !turn; // tờ giấy nằm sang trái = đã lật
    const T = goLeft ? left : f.C;
    animTo(T.x, T.y, 340, () => {
      if (f.dir > 0 && turn) S.i++;
      if (f.dir < 0 && turn) S.i--;
      S.drag = null; load(); paint();
    });
  }
  function flip(dir) {
    if (S.drag) return;
    const r = rectOf(pages[S.i]);
    if (!startDrag(dir, 1, 0, 0)) { nudge(); return; }
    const f = S.drag;
    if (dir > 0) { f.fx = r.x + r.w - 2; f.fy = r.y + r.h - 2; animTo(r.x + r.w * 0.45, r.y + r.h * 0.82, 160, () => finish(true)); }
    else { animTo(r.x + r.w * 0.2, r.y + r.h * 0.85, 160, () => finish(true)); }
  }
  function nudge() { el.classList.remove('nd'); void el.offsetWidth; el.classList.add('nd'); }
  function go(i) { i = clamp(i, 0, pages.length - 1); if (i === S.i) return; S.i = i; S.drag = null; load(); paint(); }

  /* ---------- chạm ---------- */
  let ptr = null;
  cv.addEventListener('pointerdown', e => {
    if (ptr || S.drag) return;
    const r = rectOf(pages[S.i]);
    ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), r, mode: null };
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', e => {
    if (!ptr || ptr.id !== e.pointerId) return;
    const dx = e.clientX - ptr.x0, dy = e.clientY - ptr.y0;
    if (!ptr.mode && Math.hypot(dx, dy) > 8) {
      if (Math.abs(dx) < Math.abs(dy) * 0.8) { ptr.mode = 'none'; return; }
      const dir = dx < 0 ? 1 : -1, cy = ptr.y0 > ptr.r.y + ptr.r.h * 0.5 ? 1 : 0;
      ptr.mode = startDrag(dir, cy, ptr.x0, ptr.y0) ? 'flip' : 'none';
      if (ptr.mode === 'none') nudge();
      ptr.hx = []; // vận tốc
    }
    if (ptr.mode === 'flip') {
      const f = S.drag;
      const lift = (f.cy ? -1 : 1) * Math.min(46, Math.abs(dx) * 0.16); // góc giấy hơi nhấc lên khi kéo
      if (f.dir > 0) { f.fx = f.C.x + dx; f.fy = f.C.y + dy + lift; }
      else { f.fx = f.F0.x + dx * 2; f.fy = f.C.y + dy + lift; }
      ptr.hx.push([performance.now(), e.clientX]); if (ptr.hx.length > 6) ptr.hx.shift();
      paint();
    }
  });
  const up = e => {
    if (!ptr || ptr.id !== e.pointerId) return;
    const p = ptr; ptr = null;
    if (p.mode === 'flip') {
      const f = S.drag, h = p.hx || [], v = h.length > 1 ? (h[h.length - 1][1] - h[0][1]) / Math.max(1, h[h.length - 1][0] - h[0][0]) : 0;
      const mid = f.r.x + f.r.w / 2;
      const turn = f.dir > 0 ? (v < -0.35 || (v < 0.35 && f.fx < mid)) : (v > 0.35 || (v > -0.35 && f.fx > f.r.x));
      finish(turn); return;
    }
    if (!p.mode && performance.now() - p.t0 < 350) { // chạm: mép phải lật tới, mép trái lật lui, giữa ẩn/hiện thanh
      const x = p.x0;
      if (x > S.vw * 0.66) flip(1); else if (x < S.vw * 0.34) flip(-1); else el.classList.toggle('bare');
    }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const key = e => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); flip(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); flip(-1); }
    else if (e.key === 'Escape') S.close();
  };
  addEventListener('keydown', key);
  addEventListener('resize', resize);
  sl.addEventListener('input', () => go(+sl.value - 1));
  el.querySelector('.rd-x').onclick = () => S.close();
  S.close = () => {
    if (R !== S) return; R = null; cancelAnimationFrame(S.anim);
    removeEventListener('keydown', key); removeEventListener('resize', resize);
    el.classList.add('out'); setTimeout(() => el.remove(), 200);
    if (onClose) onClose(S.i);
  };
  S.flip = flip; S.go = go; window.__smReadClose = () => { if (R === S) { R = null; el.remove(); removeEventListener('keydown', key); removeEventListener('resize', resize); } };
  requestAnimationFrame(() => el.classList.add('on'));
  resize();
  return S;
}
export function _rd() { return R; }
