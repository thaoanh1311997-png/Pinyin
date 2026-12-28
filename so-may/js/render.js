/* Sổ Mây · vẽ 1 trang: giấy, PDF, ảnh, nét, chữ, sticker, băng dính, ghi âm */
import { drawPaper, PAPERS, FONT } from './tpl.js';
import { drawStroke, bboxP } from './ink.js';
import * as S from './store.js';
import { drawLabel, doodleUrl, setFontReady, fontsFor, HAND, want, FFAM } from './deco.js';

/* ---------- ảnh / file ---------- */
const IMG = new Map(); // id → {img, p}
let onReady = () => {};
export function setOnReady(f) { onReady = f; }
setFontReady(() => { TL = new WeakMap(); BB = new WeakMap(); onReady(); }); // phông vừa tải xong: đo lại chữ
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
let BB = new WeakMap();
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
let TL = new WeakMap(); let mctx = null;
export const TFONT = '"Be Vietnam Pro", "Noto Sans SC", "PingFang SC", system-ui, sans-serif';
export const SERIF = '"Playfair Display", "Noto Serif SC", "Songti SC", serif';
/* kiểu chữ cho chữ gõ: mỗi kiểu ghép 1 phông Việt + 1 phông chữ Hán (chữ Việt luôn đủ dấu) */
export const FONTS = [
  { k: '', n: 'Mặc định', f: TFONT },
  { k: 'round', n: 'Tròn dễ thương', f: '"Nunito", "ZCOOL KuaiLe", "Noto Sans SC", "PingFang SC", sans-serif' },
  { k: 'hand', n: 'Viết tay', f: HAND },
  { k: 'kai', n: 'Chữ Khải 楷体', f: '"SM Kai", "LXGW WenKai Screen", "Kaiti SC", "STKaiti", serif' },
  { k: 'serif', n: 'Có chân', f: SERIF },
  { k: 'script', n: 'Uốn lượn', f: '"Dancing Script", "Ma Shan Zheng", cursive' },
  { k: 'brush', n: 'Thư pháp 书法', f: '"Pangolin", "Ma Shan Zheng", cursive' }
];
const FMAP = Object.fromEntries(FONTS.map(x => [x.k, x.f]));
Object.assign(FFAM, FMAP);
export function tfont(it) { return FMAP[it.ff || ''] || TFONT; }
function measure() { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); return mctx; }
export function textLines(it) {
  let L = TL.get(it); if (L) return L;
  const c = measure(); c.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it);
  L = [];
  String(it.v || '').split('\n').forEach(par => {
    if (!par) { L.push(''); return; }
    // dấu câu không được đứng đầu dòng: để nó lố nhẹ cuối dòng trước
    const toks = par.match(/[　-鿿豈-﫿＀-￯]|[^\s　-鿿豈-﫿＀-￯]+\s*|\s+/g) || [par];
    let line = '';
    toks.forEach(t => {
      if (c.measureText(line + t).width > it.w && line && !/^[。，、；：？！）」』”’》…,.;:!?)]/.test(t)) { L.push(line.replace(/\s+$/, '')); line = t.replace(/^\s+/, ''); }
      else line += t;
      while (c.measureText(line).width > it.w && line.length > 1) { // từ quá dài → cắt
        let k = line.length - 1; while (k > 1 && c.measureText(line.slice(0, k)).width > it.w) k--;
        if (/^[。，、；：？！）」』”’》…,.;:!?)]+$/.test(line.slice(k))) break;
        L.push(line.slice(0, k)); line = line.slice(k);
      }
    });
    L.push(line);
  });
  TL.set(it, L); return L;
}
// chữ có đoạn tô màu (vd cấu trúc ngữ pháp tô đỏ): it.hr = [[đầu, cuối], …] tính theo ký tự của it.v, it.hc = màu (mặc định đỏ)
function drawRich(c, it, ax) {
  const v = String(it.v || ''), M = new Uint8Array(v.length), base = c.fillStyle, hc = it.hc || '#C8102E';
  it.hr.forEach(([a, b]) => { for (let k = Math.max(0, a); k < Math.min(v.length, b); k++) M[k] = 1; });
  let cur = 0; c.textAlign = 'left';
  textLines(it).forEach((l, i) => {
    const yy = it.y + i * it.s * 1.35 + it.s * 0.12; if (!l) return;
    let p = v.indexOf(l, cur); if (p < 0) p = cur; cur = p + l.length;
    const W = c.measureText(l).width; let x = it.al === 'c' ? ax - W / 2 : it.al === 'r' ? ax - W : ax;
    for (let k = 0; k < l.length;) {
      const on = M[p + k]; let e = k + 1; while (e < l.length && M[p + e] === on) e++;
      const seg = l.slice(k, e); c.fillStyle = on ? hc : base; c.fillText(seg, x, yy); x += c.measureText(seg).width; k = e;
    }
  });
  c.fillStyle = base;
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
  c.globalAlpha = it.o ? 0.22 : (it.so ? 1 : 0.96); c.fillStyle = tapePattern(c, it); c.fill();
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

/* ---------- hình nền dựng sẵn (CV): khối màu, đường, icon — nằm trong pg.opt.sh ---------- */
const ICONS = {
  phone: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  mail: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
  link: 'M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z',
  person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  work: 'M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z',
  school: 'M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z',
  star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  lang: 'M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z',
  heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  award: 'M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z'
};
const P2D = new Map();
const path2d = d => { let p = P2D.get(d); if (!p) { p = new Path2D(d); P2D.set(d, p); } return p; };
function paint(c, f, x, y, w, h) {
  if (!Array.isArray(f)) return f;
  const g = f[2] === 'h' ? c.createLinearGradient(x, 0, x + w, 0) : f[2] === 'd' ? c.createLinearGradient(x, y, x + w, y + h) : c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, f[0]); g.addColorStop(1, f[1]); return g;
}
export function drawShapes(c, list) {
  c.save();
  for (const s of list) {
    c.globalAlpha = s.a == null ? 1 : s.a;
    if (s.k === 'r') {
      c.beginPath(); c.roundRect(s.x, s.y, s.w, s.h, s.r || 0); c.fillStyle = paint(c, s.f, s.x, s.y, s.w, s.h);
      if (s.sd) { const m = c.getTransform(), z = Math.hypot(m.a, m.b) || 1; c.shadowColor = s.sd; c.shadowBlur = (s.sb || 14) * z; c.shadowOffsetY = (s.so || 4) * z; }
      c.fill(); if (s.sd) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; }
    }
    else if (s.k === 'rs') { c.beginPath(); c.roundRect(s.x, s.y, s.w, s.h, s.r || 0); c.setLineDash(s.d || []); c.strokeStyle = s.s; c.lineWidth = s.lw || 1; c.stroke(); c.setLineDash([]); }
    else if (s.k === 'o') { c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fillStyle = paint(c, s.f, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2); c.fill(); }
    else if (s.k === 'os') { c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.setLineDash(s.d || []); c.strokeStyle = s.s; c.lineWidth = s.lw || 1; c.stroke(); c.setLineDash([]); }
    else if (s.k === 'l') { c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.setLineDash(s.d || []); c.strokeStyle = s.s; c.lineWidth = s.lw || 1; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); }
    else if (s.k === 'p') { const p = path2d(s.d); if (s.f) { c.fillStyle = paint(c, s.f, s.bx || 0, s.by || 0, s.bw || 595, s.bh || 842); c.fill(p); } if (s.s) { c.strokeStyle = s.s; c.lineWidth = s.lw || 1; c.stroke(p); } }
    else if (s.k === 'ic' && ICONS[s.n]) { c.save(); c.translate(s.x, s.y); c.scale(s.z / 24, s.z / 24); c.fillStyle = s.f; c.fill(path2d(ICONS[s.n])); c.restore(); }
  }
  c.restore();
}

/** vẽ nội dung trang lên ctx đã đặt sẵn toạ độ trang. o: {sc: px mỗi pt, hide: Set id, view: [x1,y1,x2,y2], playing, noPdf} */
export function drawPage(c, pg, o = {}) {
  drawPaper(c, pg);
  if (pg.opt && pg.opt.art) { const im = builtin(pg.opt.art); if (im) c.drawImage(im, 0, 0, pg.w, pg.h); }
  if (pg.opt && pg.opt.sh) drawShapes(c, pg.opt.sh);
  const dark = pg.paper === 'dark';
  if (pg.bg) {
    const want = o.sc || 1, { e, b } = bestBmp(pg.bg, want);
    if (e) c.drawImage(e.c, 0, 0, pg.w, pg.h);
    if ((!e || b < want * 0.95) && !o.noPdf) renderPdfPage(pg.bg, pg, want).catch(() => {});
    if (!e) { c.fillStyle = PAPERS.white.line; c.font = '700 14px ' + FONT; c.textAlign = 'center'; c.fillText('Đang mở trang PDF…', pg.w / 2, pg.h / 2); }
  }
  const v = o.view;
  // chữ in sẵn của giấy từ vựng (g) luôn nằm dưới cùng: băng che (keo) không bao giờ bị chữ vẽ đè lên, dù thứ tự trong trang bị xáo
  for (const pass of [1, 0]) for (const it of pg.items) {
    if (((it.g && it.t === 'x') ? 1 : 0) !== pass) continue;
    if (o.hide && o.hide.has(it.id)) continue;
    if (v) { const b = bbox(it); if (b[2] < v[0] || b[0] > v[2] || b[3] < v[1] || b[1] > v[3]) continue; }
    drawItem(c, it, dark, o);
  }
}
export function drawItem(c, it, dark, o = {}) {
  if (it.t === 's') drawStroke(c, it, dark);
  else if (it.t === 'x') {
    if (it.ff) want((it.b ? '700 ' : '500 ') + '20px ' + tfont(it), it.v || 'Aa');
    c.fillStyle = it.c || '#1F2A44'; c.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it); c.textAlign = it.al === 'c' ? 'center' : it.al === 'r' ? 'right' : 'left'; c.textBaseline = 'top';
    const ax = it.al === 'c' ? it.x + it.w / 2 : it.al === 'r' ? it.x + it.w : it.x;
    if (it.hr && it.hr.length) drawRich(c, it, ax);
    else textLines(it).forEach((l, i) => c.fillText(l, ax, it.y + i * it.s * 1.35 + it.s * 0.12));
  } else if (it.t === 'i') {
    const im = imageOf(it.f);
    if (it.rd) { c.save(); c.beginPath(); c.roundRect(it.x, it.y, it.w, it.h, Math.min(it.rd, it.w / 2, it.h / 2)); c.clip(); }
    if (im) c.drawImage(im, it.x, it.y, it.w, it.h);
    else { c.fillStyle = 'rgba(120,140,180,.12)'; c.fillRect(it.x, it.y, it.w, it.h); }
    if (it.rd) c.restore();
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
