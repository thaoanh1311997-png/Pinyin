/* Sổ Mây · vẽ 1 trang: giấy, PDF, ảnh, nét, chữ, sticker, băng dính, ghi âm */
import { drawPaper, PAPERS, FONT } from './tpl.js';
import { drawStroke, bboxP } from './ink.js';
import * as S from './store.js';
import { drawLabel, doodleUrl, setFontReady, fontsFor, HAND } from './deco.js';

/* ---------- ảnh / file ---------- */
const IMG = new Map(); // id → {img, p}
let onReady = () => {};
export function setOnReady(f) { onReady = f; }
setFontReady(() => onReady());
export function imageOf(fileId) {
  let e = IMG.get(fileId);
  if (e) return e.img;
  e = { img: null }; IMG.set(fileId, e);
  S.get('file', fileId).then(async f => {
    if (!f && window.BM_SYNC && window.BM_SYNC.fetchRec) { await window.BM_SYNC.fetchRec('somay', 'file', fileId); f = await S.get('file', fileId); }
    if (!f) { IMG.delete(fileId); return; }
    const blob = f.blob instanceof Blob ? f.blob : new Blob([f.buf || f.blob], { type: f.type || 'image/jpeg' });
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { e.img = im; onReady(); };
    im.src = URL.createObjectURL(blob);
  }).catch(() => IMG.delete(fileId));
  return null;
}
const BUILTIN = new Map();
export function builtin(src) {
  let e = BUILTIN.get(src);
  if (e) return e.ok ? e.img : null;
  e = { img: new Image(), ok: false }; BUILTIN.set(src, e);
  e.img.onload = () => { e.ok = true; onReady(); }; e.img.src = src.startsWith('deco:') ? doodleUrl(src.slice(5)) : src;
  return null;
}

/* ---------- PDF ---------- */
let pdfjsP = null;
export function pdfjs() {
  if (!pdfjsP) pdfjsP = new Promise((ok, no) => {
    if (window.pdfjsLib) return ok(window.pdfjsLib);
    const s = document.createElement('script'); s.src = 'lib/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; ok(window.pdfjsLib); };
    s.onerror = () => { pdfjsP = null; no(new Error('Không tải được bộ đọc PDF')); };
    document.head.appendChild(s);
  });
  return pdfjsP;
}
const DOCS = new Map(); // fileId → Promise<pdfDoc>
export function pdfDoc(fileId) {
  let p = DOCS.get(fileId);
  if (!p) {
    p = (async () => {
      let f = await S.get('file', fileId);
      if (!f && window.BM_SYNC && window.BM_SYNC.fetchRec) { await window.BM_SYNC.fetchRec('somay', 'file', fileId); f = await S.get('file', fileId); }
      if (!f) throw new Error('Chưa có file PDF trên máy này');
      const lib = await pdfjs();
      const buf = f.blob instanceof Blob ? await f.blob.arrayBuffer() : (f.buf || f.blob);
      return lib.getDocument({ data: new Uint8Array(buf), cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/', cMapPacked: true }).promise;
    })();
    p.catch(() => DOCS.delete(fileId));
    DOCS.set(fileId, p);
  }
  return p;
}
// bộ nhớ đệm ảnh trang PDF theo độ nét
const BMP = new Map(); let bmpPx = 0; const MAXPX = 36e6;
const pending = new Set();
function bucket(sc) { const b = [0.5, 1, 1.5, 2, 3, 4, 6]; for (const x of b) if (x >= sc * 0.95) return x; return 6; }
function bmpKey(bg, b) { return bg.f + '|' + bg.i + '|' + b; }
function bestBmp(bg, want) {
  let best = null, bb = 0;
  for (const b of [0.5, 1, 1.5, 2, 3, 4, 6]) { const e = BMP.get(bmpKey(bg, b)); if (e && (!best || (bb < want ? b > bb : b >= want && b < bb))) { best = e; bb = b; } }
  if (best) best.t = performance.now();
  return { e: best, b: bb };
}
export function renderPdfPage(bg, pg, sc) {
  let b = bucket(sc);
  while (b > 0.5 && pg.w * b * pg.h * b > 14e6) b = b === 1 ? 0.5 : [0.5, 1, 1.5, 2, 3, 4, 6][[0.5, 1, 1.5, 2, 3, 4, 6].indexOf(b) - 1];
  const k = bmpKey(bg, b);
  if (BMP.has(k)) return Promise.resolve(BMP.get(k));
  if (pending.has(k)) return new Promise(r => setTimeout(() => r(renderPdfPage(bg, pg, sc)), 120));
  pending.add(k);
  return pdfDoc(bg.f).then(doc => doc.getPage(bg.i + 1)).then(page => {
    const vp = page.getViewport({ scale: b * (pg.w / page.getViewport({ scale: 1 }).width) });
    const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    return page.render({ canvasContext: ctx, viewport: vp }).promise.then(() => {
      const e = { c, t: performance.now(), px: c.width * c.height };
      BMP.set(k, e); bmpPx += e.px; pending.delete(k);
      while (bmpPx > MAXPX && BMP.size > 2) { // bỏ ảnh lâu không dùng
        let ok = null, ot = Infinity; BMP.forEach((v, kk) => { if (v.t < ot && kk !== k) { ot = v.t; ok = kk; } });
        if (!ok) break; bmpPx -= BMP.get(ok).px; BMP.get(ok).c.width = 0; BMP.delete(ok);
      }
      onReady(); return e;
    });
  }).catch(e => { pending.delete(k); throw e; });
}

/* ---------- khung bao từng đồ vật (toạ độ trang) ---------- */
const BB = new WeakMap();
export function bbox(it) {
  let b = BB.get(it); if (b) return b;
  if (it.t === 's') b = bboxP(it.P, it.w * (it.k === 'brush' ? 1.2 : 0.8) + 1);
  else if (it.t === 'tp') { const p = it.w / 2 + 2; b = [Math.min(it.x1, it.x2) - p, Math.min(it.y1, it.y2) - p, Math.max(it.x1, it.x2) + p, Math.max(it.y1, it.y2) + p]; }
  else if (it.t === 'au') b = [it.x, it.y, it.x + AU_W, it.y + AU_H];
  else if (it.t === 'x') b = [it.x, it.y, it.x + it.w, it.y + textH(it)];
  else b = [it.x, it.y, it.x + it.w, it.y + it.h];
  BB.set(it, b); return b;
}
export const AU_W = 92, AU_H = 30;

/* ---------- chữ đánh máy ---------- */
const TL = new WeakMap(); let mctx = null;
export const TFONT = '"Be Vietnam Pro", "Noto Sans SC", "PingFang SC", system-ui, sans-serif';
export function tfont(it) { return it.ff === 'hand' ? HAND : TFONT; }
function measure() { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); return mctx; }
export function textLines(it) {
  let L = TL.get(it); if (L) return L;
  const c = measure(); c.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it);
  L = [];
  String(it.v || '').split('\n').forEach(par => {
    if (!par) { L.push(''); return; }
    const toks = par.match(/[　-鿿豈-﫿＀-￯]|[^\s　-鿿豈-﫿＀-￯]+\s*|\s+/g) || [par];
    let line = '';
    toks.forEach(t => {
      if (c.measureText(line + t).width > it.w && line) { L.push(line.replace(/\s+$/, '')); line = t.replace(/^\s+/, ''); }
      else line += t;
      while (c.measureText(line).width > it.w && line.length > 1) { // từ quá dài → cắt
        let k = line.length - 1; while (k > 1 && c.measureText(line.slice(0, k)).width > it.w) k--;
        L.push(line.slice(0, k)); line = line.slice(k);
      }
    });
    L.push(line);
  });
  TL.set(it, L); return L;
}
export function textH(it) { return Math.max(1, textLines(it).length) * it.s * 1.35; }

/* ---------- vẽ từng loại ---------- */
const TAPE_PAT = new Map();
function tapePattern(c, it) {
  const key = it.c + '|' + (it.pat || 0);
  let p = TAPE_PAT.get(key);
  if (!p) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 16; const x = cv.getContext('2d');
    x.fillStyle = it.c; x.fillRect(0, 0, 16, 16);
    x.fillStyle = 'rgba(255,255,255,.45)';
    if (it.pat === 1) { for (let i = -16; i < 32; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 4, 0); x.lineTo(i + 20, 16); x.lineTo(i + 16, 16); x.fill(); } }
    else if (it.pat === 2) { x.beginPath(); x.arc(4, 4, 2, 0, 7); x.arc(12, 12, 2, 0, 7); x.fill(); }
    else if (it.pat === 3) { x.fillRect(0, 7, 16, 2); x.fillRect(7, 0, 2, 16); }
    p = c.createPattern(cv, 'repeat'); TAPE_PAT.set(key, p);
  }
  return p;
}
function drawTape(c, it) {
  const dx = it.x2 - it.x1, dy = it.y2 - it.y1, L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
  c.save(); c.translate(it.x1, it.y1); c.rotate(a);
  const w = it.w, z = 3; // mép răng cưa
  c.beginPath(); c.moveTo(0, -w / 2);
  for (let x = 0; x < L; x += z * 2) c.lineTo(Math.min(L, x + z), -w / 2 - (x / z % 2 ? 0 : 0));
  c.lineTo(L, -w / 2);
  for (let y = -w / 2, i = 0; y < w / 2; y += z, i++) c.lineTo(L + (i % 2 ? 1.6 : 0), y);
  c.lineTo(L, w / 2); c.lineTo(0, w / 2);
  for (let y = w / 2, i = 0; y > -w / 2; y -= z, i++) c.lineTo(i % 2 ? -1.6 : 0, y);
  c.closePath();
  c.globalAlpha = it.o ? 0.22 : 0.96; c.fillStyle = tapePattern(c, it); c.fill();
  if (it.o) { c.globalAlpha = 0.5; c.strokeStyle = it.c; c.lineWidth = 0.8; c.setLineDash([3, 3]); c.stroke(); }
  c.restore();
}
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
function drawAudio(c, it, playing) {
  rr(c, it.x, it.y, AU_W, AU_H, AU_H / 2);
  c.fillStyle = playing ? '#FF6B81' : '#FFE3EA'; c.fill();
  c.strokeStyle = '#FF6B81'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = playing ? '#fff' : '#E0405E';
  c.beginPath();
  if (playing) { c.rect(it.x + 11, it.y + 9, 3.5, 12); c.rect(it.x + 17, it.y + 9, 3.5, 12); }
  else { c.moveTo(it.x + 11, it.y + 8); c.lineTo(it.x + 22, it.y + 15); c.lineTo(it.x + 11, it.y + 22); }
  c.fill();
  // sóng âm nhỏ
  for (let i = 0; i < 6; i++) { const hh = [6, 11, 8, 13, 7, 10][i]; c.fillRect(it.x + 30 + i * 4, it.y + 15 - hh / 2, 2, hh); }
  c.font = '800 10px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle';
  const d = Math.round(it.d || 0); c.fillText(Math.floor(d / 60) + ':' + String(d % 60).padStart(2, '0'), it.x + 58, it.y + 15.5);
}
/* ---------- liên kết trang (mục lục) ---------- */
let LINKN = null; // id trang → số trang (trình viết đặt)
export function setLinkResolver(f) { LINKN = f; }
function linkNo(it) { const n = LINKN ? LINKN(it.to) : 0; return n || it.n || ''; }
function drawLink(c, it) {
  const { x, y, w, h } = it, n = linkNo(it);
  c.save(); c.textBaseline = 'middle';
  if (it.r) { // dòng mục lục
    const fs = h * 0.5; c.font = '700 ' + fs + 'px ' + FONT;
    c.fillStyle = '#4F7BEA'; c.beginPath(); c.arc(x + h * 0.32, y + h / 2, h * 0.13, 0, 7); c.fill();
    const tx = fit(c, it.tx || ('Trang ' + n), w * 0.78);
    c.fillStyle = '#1F2A44'; c.textAlign = 'left'; c.fillText(tx, x + h * 0.7, y + h / 2);
    const tw = c.measureText(tx).width, ns = String(n);
    c.font = '900 ' + fs + 'px ' + FONT; const nw = c.measureText(ns).width;
    c.fillStyle = '#4F7BEA'; c.textAlign = 'right'; c.fillText(ns, x + w - 2, y + h / 2);
    c.fillStyle = 'rgba(79,123,234,.45)';
    for (let dx = x + h * 0.7 + tw + fs * 0.5; dx < x + w - nw - fs * 0.5; dx += fs * 0.42) c.fillRect(dx, y + h * 0.62, fs * 0.1, fs * 0.1);
  } else { // nút liên kết
    rr(c, x, y, w, h, h / 2); c.fillStyle = '#E8EFFF'; c.fill(); c.strokeStyle = '#4F7BEA'; c.lineWidth = Math.max(0.8, h * 0.04); c.stroke();
    const r = h * 0.3, cx = x + h * 0.5, cy = y + h / 2;
    c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = '#4F7BEA'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = r * 0.28; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    c.moveTo(cx - r * 0.45, cy); c.lineTo(cx + r * 0.42, cy); c.moveTo(cx + r * 0.05, cy - r * 0.42); c.lineTo(cx + r * 0.45, cy); c.lineTo(cx + r * 0.05, cy + r * 0.42); c.stroke();
    c.font = '800 ' + (h * 0.44) + 'px ' + FONT; c.fillStyle = '#2F5BD3'; c.textAlign = 'left';
    c.fillText(fit(c, (it.tx || 'Trang') + (n && !it.tx ? ' ' + n : ''), w - h * 1.15), x + h * 0.95, y + h / 2 + 0.5);
  }
  c.restore();
}
function fit(c, s, mw) { if (c.measureText(s).width <= mw) return s; while (s.length > 1 && c.measureText(s + '…').width > mw) s = s.slice(0, -1); return s + '…'; }
function drawSticker(c, it) {
  if (it.e) {
    c.font = (it.h * 0.86) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.e, it.x + it.w / 2, it.y + it.h / 2 + it.h * 0.04); return;
  }
  if (it.lb) { drawLabel(c, it); return; }
  if (it.src) { const im = builtin(it.src); if (im) c.drawImage(im, it.x, it.y, it.w, it.h); }
}

/** vẽ nội dung trang lên ctx đã đặt sẵn toạ độ trang. o: {sc: px mỗi pt, hide: Set id, view: [x1,y1,x2,y2], playing, noPdf} */
export function drawPage(c, pg, o = {}) {
  drawPaper(c, pg);
  if (pg.opt && pg.opt.art) { const im = builtin(pg.opt.art); if (im) c.drawImage(im, 0, 0, pg.w, pg.h); }
  const dark = pg.paper === 'dark';
  if (pg.bg) {
    const want = o.sc || 1, { e, b } = bestBmp(pg.bg, want);
    if (e) c.drawImage(e.c, 0, 0, pg.w, pg.h);
    if ((!e || b < want * 0.95) && !o.noPdf) renderPdfPage(pg.bg, pg, want).catch(() => {});
    if (!e) { c.fillStyle = PAPERS.white.line; c.font = '700 14px ' + FONT; c.textAlign = 'center'; c.fillText('Đang mở trang PDF…', pg.w / 2, pg.h / 2); }
  }
  const v = o.view;
  for (const it of pg.items) {
    if (o.hide && o.hide.has(it.id)) continue;
    if (v) { const b = bbox(it); if (b[2] < v[0] || b[0] > v[2] || b[3] < v[1] || b[1] > v[3]) continue; }
    drawItem(c, it, dark, o);
  }
}
export function drawItem(c, it, dark, o = {}) {
  if (it.t === 's') drawStroke(c, it, dark);
  else if (it.t === 'x') {
    c.fillStyle = it.c || '#1F2A44'; c.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it); c.textAlign = it.al === 'c' ? 'center' : it.al === 'r' ? 'right' : 'left'; c.textBaseline = 'top';
    const ax = it.al === 'c' ? it.x + it.w / 2 : it.al === 'r' ? it.x + it.w : it.x;
    textLines(it).forEach((l, i) => c.fillText(l, ax, it.y + i * it.s * 1.35 + it.s * 0.12));
  } else if (it.t === 'i') {
    const im = imageOf(it.f);
    if (im) c.drawImage(im, it.x, it.y, it.w, it.h);
    else { c.fillStyle = 'rgba(120,140,180,.12)'; c.fillRect(it.x, it.y, it.w, it.h); }
  } else if (it.t === 'k') drawSticker(c, it);
  else if (it.t === 'tp') drawTape(c, it);
  else if (it.t === 'au') drawAudio(c, it, o.playing === it.id);
  else if (it.t === 'ln') drawLink(c, it);
}

/** vẽ trang ra canvas riêng (ảnh thu nhỏ, xuất PDF). Chờ PDF nếu cần. */
export async function renderPageCanvas(pg, sc, wait) {
  if (wait && pg.bg) { try { await renderPdfPage(pg.bg, pg, sc); } catch (e) { /* PDF lỗi vẫn vẽ phần còn lại */ } }
  if (wait) await waitImages(pg);
  if (wait) { try { await fontsFor(pg.items); } catch (e) {} }
  const cv = document.createElement('canvas'); cv.width = Math.round(pg.w * sc); cv.height = Math.round(pg.h * sc);
  const c = cv.getContext('2d'); c.scale(sc, sc);
  drawPage(c, pg, { sc, noPdf: !wait });
  return cv;
}
function waitImages(pg) {
  const ps = [];
  const art = pg.opt && pg.opt.art; if (art && !builtin(art)) ps.push(new Promise(r => { let n = 0; const t = setInterval(() => { if (builtin(art) || ++n > 40) { clearInterval(t); r(); } }, 100); }));
  pg.items.forEach(it => {
    if (it.t === 'i' && !imageOf(it.f)) ps.push(new Promise(r => { let n = 0; const t = setInterval(() => { if (imageOf(it.f) || ++n > 40) { clearInterval(t); r(); } }, 100); }));
    if (it.t === 'k' && it.src && !builtin(it.src)) ps.push(new Promise(r => { let n = 0; const t = setInterval(() => { if (builtin(it.src) || ++n > 30) { clearInterval(t); r(); } }, 100); }));
  });
  return Promise.all(ps);
}
