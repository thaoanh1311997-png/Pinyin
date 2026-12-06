/* Sổ Mây · nhãn dán nhiều kiểu, hình vẽ trang trí, trang mẫu trang trí học ngoại ngữ (kiểu bullet journal) */
import { DRAW as D } from './covers.js';

/* ---------- phông chữ ---------- */
const NU = '"Nunito","Noto Sans SC","PingFang SC",sans-serif';
export const SCRIPT = '"Dancing Script","Ma Shan Zheng","Noto Sans SC",cursive';
const BRUSH = '"Pacifico","Ma Shan Zheng","Noto Sans SC",cursive';
export const HAND = '"Patrick Hand","Noto Sans SC","PingFang SC",cursive';
const ZH = '"Ma Shan Zheng","Dancing Script","Noto Sans SC",serif';
const PLAYN = '"Playfair Display","Noto Serif SC",serif';
const VIBES = '"Great Vibes","Long Cang",cursive', LOB = '"Lobster","ZCOOL KuaiLe",cursive', PLAY = '"Playfair Display","Noto Serif SC",serif';
const BAL = '"Baloo 2","ZCOOL KuaiLe","Noto Sans SC",sans-serif', PANG = '"Pangolin","ZCOOL KuaiLe",cursive', KUAI = '"ZCOOL KuaiLe","Baloo 2",sans-serif', LONG = '"Long Cang","Great Vibes",cursive';
const PAL = ['#FF8FB1', '#FFB13B', '#7FD1AE', '#8FC3FF', '#C3A6FF', '#FF8A65'];
let onFont = null;
export function setFontReady(f) { onFont = f; }
const FL = new Map();
/** nạp phông (theo đúng chữ cần vẽ) rồi báo vẽ lại */
export function want(font, text) {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const k = font + '|' + text; let pr = FL.get(k); if (pr) return pr;
  pr = document.fonts.load(font, text).then(fs => { if (fs && fs.length && onFont) onFont(); }).catch(() => {});
  FL.set(k, pr); return pr;
}
/** chờ đủ phông cho các đồ vật trên trang (dùng khi in / xuất PDF) */
export function fontsFor(items) {
  const ps = [];
  items.forEach(it => {
    if (it.t === 'k' && it.lb) ps.push(want(fontFor(it.st || 'pill', 20, it.lb), it.lb));
    if (it.t === 'x' && it.ff === 'hand') ps.push(want('20px ' + HAND, it.v || ''));
    if (it.t === 'x' && it.ff === 'serif') ps.push(want('700 20px "Playfair Display"', it.v || ''));
  });
  return Promise.all(ps).then(() => document.fonts && document.fonts.ready);
}

/* ---------- màu ---------- */
function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
function mix(c, d, t) { const a = hex(c), b = hex(d); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const lite = (c, t = 0.82) => mix(c, '#ffffff', t), dark = (c, t = 0.38) => mix(c, '#000000', t);
function luma(c) { const [r, g, b] = hex(c); return (r * 299 + g * 587 + b * 114) / 1000; }
const ink = c => luma(c) > 170 ? dark(c, 0.62) : '#fff';

/* ---------- các kiểu nhãn ---------- */
// f: phông theo chiều cao h · pad: lề ngang (× h) · ex: phần thêm (× h)
export const ST = {
  pill: { n: 'Viên', tx: 'Quan trọng', c: '#FF6B81', f: h => `900 ${h * 0.48}px ${NU}`, pad: 0.55 },
  ribbon: { n: 'Ruy băng', tx: '生词 · Từ mới', c: '#FF7AA2', f: h => `800 ${h * 0.4}px ${NU}`, pad: 0.95 },
  marker: { n: 'Bút dạ', tx: 'NGỮ PHÁP', c: '#FFD23F', f: h => `900 ${h * 0.56}px ${NU}`, pad: 0.3 },
  script: { n: 'Chữ uốn', tx: 'Từ vựng', c: '#E5484D', f: h => `700 ${h * 0.7}px ${SCRIPT}`, pad: 0.3 },
  brush: { n: 'Chữ tròn', tx: 'Câu hay', c: '#FF8A65', f: h => `${h * 0.52}px ${BRUSH}`, pad: 0.75 },
  frame: { n: 'Khung', tx: 'Bài 15', c: '#9333EA', f: h => `700 ${h * 0.56}px ${SCRIPT}`, pad: 0.6 },
  tag: { n: 'Thẻ treo', tx: 'Ôn lại', c: '#4F7BEA', f: h => `800 ${h * 0.44}px ${NU}`, pad: 0.45, ex: 0.55 },
  bubble: { n: 'Lời thoại', tx: '你好！Xin chào', c: '#14B8A6', f: h => `${h * 0.44}px ${HAND}`, pad: 0.5 },
  washi: { n: 'Băng washi', tx: 'Ghi nhớ', c: '#FF9EB8', f: h => `${h * 0.52}px ${HAND}`, pad: 0.75 },
  cloud: { n: 'Mây', tx: 'Đọc hiểu', c: '#7C9CFF', f: h => `800 ${h * 0.36}px ${NU}`, pad: 0.75 },
  scroll: { n: 'Cuộn giấy', tx: '学而时习之', c: '#B07A3E', f: h => `${h * 0.46}px ${ZH}`, pad: 0.85 },
  arrow: { n: 'Mũi tên', tx: 'Ví dụ', c: '#F59E0B', f: h => `800 ${h * 0.44}px ${NU}`, pad: 0.45, ex: 0.45 },
  ticket: { n: 'Vé', tx: 'Thi HSK', c: '#2EB67D', f: h => `800 ${h * 0.42}px ${NU}`, pad: 0.7 },
  bracket: { n: 'Ngoặc', tx: 'Lưu ý', c: '#0EA5E9', f: h => `900 ${h * 0.48}px ${NU}`, pad: 0.6 },
  note: { n: 'Giấy nhớ', tx: 'Hay sai', c: '#FFE066', f: h => `${h * 0.5}px ${HAND}`, pad: 0.55 },
  line: { n: 'Gạch hoa', tx: 'Chủ đề', c: '#2EB67D', f: h => `700 ${h * 0.6}px ${SCRIPT}`, pad: 0.3, ex: 2.6 },
  stamp: { n: 'Con dấu', tx: '重点', c: '#E5484D', f: h => `900 ${h * 0.34}px ${NU}`, pad: 0.45 },
  zhcal: { n: 'Thư pháp', tx: '学汉语', c: '#8A5A3C', f: h => `${h * 0.7}px ${ZH}`, pad: 0.25 },
  seal: { n: 'Ấn triện', tx: '汉语', c: '#D92B3A', f: h => `${h * 0.5}px ${ZH}`, pad: 0.3 },
  // ---- giấy xé cổ điển ----
  torn: { n: 'Giấy xé', tx: 'Ý chính', c: '#F3E6CC', f: h => `700 ${h * 0.6}px ${SCRIPT}`, pad: 0.6 },
  tornk: { n: 'Giấy kraft xé', tx: 'Ghi nhanh', c: '#D2B48A', f: h => `700 ${h * 0.6}px ${SCRIPT}`, pad: 0.6 },
  tornolive: { n: 'Dải ô liu', tx: 'Tóm tắt & Ôn tập', c: '#BFC394', f: h => `700 ${h * 0.56}px ${SCRIPT}`, pad: 0.8 },
  oldtitle: { n: 'Tiêu đề cổ', tx: 'GHI CHÚ HỌC TẬP', c: '#F6EDDA', f: h => `700 ${h * 0.46}px ${PLAYN}`, pad: 0.75 },
  // ---- chữ trang trí (hand-lettering) ----
  vibes: { g: 'chu', n: 'Thanh mảnh', tx: 'Học mỗi ngày', c: '#B0457B', f: h => `${h * 0.74}px ${VIBES}`, pad: 0.35 },
  lobster: { g: 'chu', n: 'Cổ điển', tx: 'Từ vựng', c: '#FF6B6B', f: h => `${h * 0.62}px ${LOB}`, pad: 0.35 },
  outline: { g: 'chu', n: 'Chữ viền', tx: 'NGỮ PHÁP', c: '#4F7BEA', f: h => `800 ${h * 0.64}px ${BAL}`, ls: 0.05, pad: 0.3 },
  bubbly: { g: 'chu', n: 'Bong bóng', tx: 'Ôn tập', c: '#FF7AA2', f: h => `800 ${h * 0.62}px ${BAL}`, ls: 0.05, pad: 0.4 },
  shadow3d: { g: 'chu', n: 'Nổi 3D', tx: 'HSK 3', c: '#FFB13B', f: h => `800 ${h * 0.64}px ${BAL}`, ls: 0.05, pad: 0.35 },
  rainbow: { g: 'chu', n: 'Cầu vồng', tx: 'Tiếng Trung', c: '#FF6B6B', f: h => `800 ${h * 0.6}px ${BAL}`, ls: 0.05, pad: 0.35 },
  split: { g: 'chu', n: 'Hai màu', tx: 'Đọc hiểu', c: '#14B8A6', f: h => `800 ${h * 0.64}px ${BAL}`, ls: 0.05, pad: 0.3 },
  neon: { g: 'chu', n: 'Neon', tx: 'Cố lên!', c: '#FF4FD8', f: h => `${h * 0.48}px ${BRUSH}`, pad: 0.7 },
  serif: { g: 'chu', n: 'Sang trọng', tx: 'Bài học', c: '#1F2A44', f: h => `italic 900 ${h * 0.52}px ${PLAY}`, pad: 1.3 },
  doodle: { g: 'chu', n: 'Vẽ tay', tx: 'Cố gắng lên', c: '#9333EA', f: h => `${h * 0.56}px ${PANG}`, pad: 0.45 },
  chalk: { g: 'chu', n: 'Bảng phấn', tx: '今天学什么？', c: '#2F5D50', f: h => `${h * 0.46}px ${PANG}`, pad: 0.7 },
  kraft: { g: 'chu', n: 'Giấy kraft', tx: 'Ghi chú', c: '#C89F6E', f: h => `${h * 0.5}px ${PANG}`, pad: 0.7 },
  chars: { g: 'chu', n: 'Từng chữ tròn', tx: '学汉语', c: '#FF8FB1', f: h => `${h * 0.5}px ${KUAI}`, pad: 0.12 },
  tiles: { g: 'chu', n: 'Ô vuông', tx: '加油', c: '#FFD23F', f: h => `800 ${h * 0.5}px ${BAL}`, pad: 0.12 },
  flags: { g: 'chu', n: 'Cờ dây', tx: 'HỌC VUI', c: '#7FD1AE', f: h => `800 ${h * 0.34}px ${BAL}`, pad: 0.2 },
  kuaile: { g: 'chu', n: 'Chữ Hán vui', tx: '你好呀', c: '#FF8A65', f: h => `${h * 0.66}px ${KUAI}`, ls: 0.05, pad: 0.35 },
  brushzh: { g: 'chu', n: 'Thư pháp', tx: '天天向上', c: '#1F2A44', f: h => `${h * 0.68}px ${LONG}`, pad: 0.3, ex: 0.7 }
};
const PERCHAR = { chars: 0.86, tiles: 0.86, flags: 0.62 };
// chữ Việt có dấu → luôn dùng phông Latin có đủ dấu tiếng Việt trước, phông Hán sau (không lỗi phông)
const VI = /[\u00C0-\u024F\u1E00-\u1EFF]/;
export function fontFor(st, h, text) {
  const S = ST[st] || ST.pill; let f = S.f(h);
  // Lobster và Great Vibes đặt dấu tiếng Việt lỗi (Từ → Tư) → chữ có dấu dùng phông đủ dấu
  if (VI.test(text || '')) f = f.replace(ZH, SCRIPT).replace(KUAI, BAL).replace(LONG, SCRIPT).replace(LOB, BRUSH).replace(VIBES, SCRIPT);
  return f;
}
const chs = t => Array.from(t || ' ');
export const ST_KEYS = Object.keys(ST);
let mc = null;
/** chiều rộng nhãn theo chữ */
const s0 = S => S.pad;
export function labelW(st, text, h) {
  const s = ST[st] || ST.pill; if (!mc) mc = document.createElement('canvas').getContext('2d');
  mc.font = fontFor(st, h, text); mc.letterSpacing = (s.ls || 0) * h + 'px'; const tw = mc.measureText(text || ' ').width; mc.letterSpacing = '0px';
  let w = tw + h * s.pad * 2 + h * (s.ex || 0);
  if (PERCHAR[st]) w = chs(text).reduce((a, ch) => a + (ch === ' ' ? h * 0.3 : h * PERCHAR[st]), 0) + h * s.pad * 2;
  if (st === 'stamp') w = Math.max(h * 1.5, tw + h * 0.8);
  if (st === 'seal') w = Math.max(h, tw + h * 0.5);
  return Math.round(Math.max(w, h * 1.2));
}
export function labelH(st) { if (st === 'oldtitle') return 64; if (st === 'torn' || st === 'tornk' || st === 'tornolive') return 38; if (ST[st] && ST[st].g === 'chu') return st === 'flags' ? 50 : st === 'vibes' ? 50 : 44; return st === 'stamp' ? 46 : st === 'seal' ? 40 : st === 'bubble' || st === 'cloud' || st === 'note' ? 40 : st === 'script' || st === 'line' ? 40 : st === 'ribbon' || st === 'scroll' ? 38 : 32; }

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hashS(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
function txt(c, s, x, y, mw, col, font, align = 'center') { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, Math.max(4, mw)); }
function sparkle(c, x, y, r, col) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fillStyle = col; c.fill(); }

/** vẽ nhãn (đồ vật 'k' có lb) */
export function drawLabel(c, it) {
  const st = ST[it.st] ? it.st : 'pill', S = ST[st], { x, y, w, h } = it, col = it.c || S.c, t = it.lb || '';
  const font = fontFor(st, h, t); want(font, t);
  const cx = x + w / 2, cy = y + h / 2, lw = Math.max(0.8, h * 0.045);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.letterSpacing = (S.ls || 0) * h + 'px';
  switch (st) {
    case 'ribbon': {
      const bh = h * 0.7, by = y + (h - bh) / 2, tw = h * 0.55, d = dark(col, 0.25);
      // đuôi gấp phía sau
      c.fillStyle = d; c.beginPath(); c.moveTo(x, by + h * 0.22); c.lineTo(x + tw, by + h * 0.22); c.lineTo(x + tw, by + bh + h * 0.15); c.lineTo(x, by + bh + h * 0.15); c.lineTo(x + tw * 0.4, by + bh * 0.6 + h * 0.18); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + w, by + h * 0.22); c.lineTo(x + w - tw, by + h * 0.22); c.lineTo(x + w - tw, by + bh + h * 0.15); c.lineTo(x + w, by + bh + h * 0.15); c.lineTo(x + w - tw * 0.4, by + bh * 0.6 + h * 0.18); c.closePath(); c.fill();
      c.fillStyle = dark(col, 0.45); c.beginPath(); c.moveTo(x + tw, by + bh); c.lineTo(x + tw + h * 0.18, by + bh); c.lineTo(x + tw, by + bh + h * 0.15); c.fill();
      c.beginPath(); c.moveTo(x + w - tw, by + bh); c.lineTo(x + w - tw - h * 0.18, by + bh); c.lineTo(x + w - tw, by + bh + h * 0.15); c.fill();
      c.fillStyle = col; c.fillRect(x + tw * 0.62, by, w - tw * 1.24, bh);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = lw * 0.8; c.setLineDash([h * 0.08, h * 0.08]); c.strokeRect(x + tw * 0.62 + h * 0.08, by + h * 0.08, w - tw * 1.24 - h * 0.16, bh - h * 0.16); c.setLineDash([]);
      txt(c, t, cx, by + bh / 2 + h * 0.01, w - tw * 1.6, ink(col), font); break;
    }
    case 'marker': {
      c.fillStyle = col; c.globalAlpha = 0.62; c.beginPath();
      c.moveTo(x + h * 0.1, y + h * 0.42); c.quadraticCurveTo(x + w * 0.5, y + h * 0.3, x + w - h * 0.05, y + h * 0.36);
      c.lineTo(x + w - h * 0.12, y + h * 0.92); c.quadraticCurveTo(x + w * 0.5, y + h * 0.98, x, y + h * 0.88); c.closePath(); c.fill(); c.globalAlpha = 1;
      txt(c, t, cx, cy + h * 0.04, w - h * 0.4, luma(col) > 170 ? '#1F2A44' : dark(col, 0.55), font); break;
    }
    case 'script': {
      txt(c, t, cx, cy - h * 0.08, w - h * 0.3, col, font);
      c.strokeStyle = col; c.lineWidth = lw * 1.3; c.beginPath();
      const yy = y + h * 0.86; c.moveTo(x + w * 0.12, yy); c.bezierCurveTo(x + w * 0.4, yy + h * 0.12, x + w * 0.62, yy - h * 0.12, x + w * 0.9, yy); c.stroke();
      c.beginPath(); c.arc(x + w * 0.92, yy - h * 0.06, h * 0.06, 0, 7); c.stroke(); break;
    }
    case 'brush': {
      sparkle(c, x + h * 0.32, cy - h * 0.12, h * 0.2, lite(col, 0.25)); sparkle(c, x + h * 0.52, cy + h * 0.22, h * 0.1, lite(col, 0.45));
      sparkle(c, x + w - h * 0.32, cy + h * 0.1, h * 0.2, lite(col, 0.25)); sparkle(c, x + w - h * 0.55, cy - h * 0.25, h * 0.1, lite(col, 0.45));
      txt(c, t, cx, cy - h * 0.04, w - h * 1.3, col, font); break;
    }
    case 'frame': {
      c.fillStyle = lite(col, 0.9); c.fillRect(x, y, w, h);
      c.strokeStyle = col; c.lineWidth = lw * 1.2; c.strokeRect(x, y, w, h);
      c.lineWidth = lw * 0.6; c.strokeRect(x + h * 0.1, y + h * 0.1, w - h * 0.2, h - h * 0.2);
      c.fillStyle = col; [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, h * 0.08, 0, 7); c.fill(); });
      txt(c, t, cx, cy + h * 0.02, w - h * 0.6, dark(col, 0.2), font); break;
    }
    case 'tag': {
      const nx = x + h * 0.5;
      c.beginPath(); c.moveTo(x, cy); c.lineTo(nx, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(nx, y + h); c.closePath();
      c.fillStyle = lite(col, 0.8); c.fill(); c.strokeStyle = col; c.lineWidth = lw * 1.2; c.stroke();
      c.beginPath(); c.arc(x + h * 0.38, cy, h * 0.09, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x + h * 0.3, cy); c.bezierCurveTo(x, cy - h * 0.3, x - h * 0.1, y - h * 0.05, x + h * 0.2, y - h * 0.15); c.strokeStyle = dark(col, 0.2); c.lineWidth = lw; c.stroke();
      txt(c, t, nx + (w - h * 0.5) / 2, cy + h * 0.02, w - h * 0.95, dark(col, 0.3), font); break;
    }
    case 'bubble': {
      const bh = h * 0.8;
      rr(c, x, y, w, bh, bh * 0.45); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = col; c.lineWidth = lw * 1.3; c.stroke();
      c.beginPath(); c.moveTo(x + h * 0.4, y + bh - lw); c.lineTo(x + h * 0.32, y + h); c.lineTo(x + h * 0.8, y + bh - lw); c.fillStyle = '#fff'; c.fill();
      c.beginPath(); c.moveTo(x + h * 0.4, y + bh); c.lineTo(x + h * 0.32, y + h); c.lineTo(x + h * 0.8, y + bh); c.stroke();
      txt(c, t, cx, y + bh / 2 + h * 0.02, w - h * 0.7, dark(col, 0.25), font); break;
    }
    case 'washi': {
      const z = h * 0.12; c.beginPath(); c.moveTo(x, y);
      for (let i = 0, yy = y; yy < y + h; i++, yy += z) c.lineTo(x + (i % 2 ? z * 0.7 : 0), yy);
      c.lineTo(x, y + h); c.lineTo(x + w, y + h);
      for (let i = 0, yy = y + h; yy > y; i++, yy -= z) c.lineTo(x + w - (i % 2 ? z * 0.7 : 0), yy);
      c.lineTo(x + w, y); c.closePath();
      c.fillStyle = col; c.globalAlpha = 0.72; c.fill(); c.save(); c.clip();
      c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = h * 0.09;
      for (let k = -h; k < w + h; k += h * 0.32) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h, y); c.stroke(); }
      c.restore(); c.globalAlpha = 1;
      txt(c, t, cx, cy + h * 0.02, w - h * 0.8, dark(col, 0.6), font); break;
    }
    case 'cloud': {
      const n = Math.max(2, Math.round((w - h * 0.6) / (h * 0.62))), sx = (w - h * 0.6) / n, rb = sx * 0.62;
      const shapes = () => { c.beginPath(); rr(c, x + h * 0.08, y + h * 0.26, w - h * 0.16, h * 0.62, h * 0.31);
        for (let i = 0; i < n; i++) { const bx = x + h * 0.3 + sx * (i + 0.5); c.moveTo(bx + rb, y + h * 0.36); c.arc(bx, y + h * 0.36, rb, 0, 7); }
        for (let i = 0; i < n - 1; i++) { const bx = x + h * 0.3 + sx * (i + 1); c.moveTo(bx + rb * 0.8, y + h * 0.74); c.arc(bx, y + h * 0.74, rb * 0.8, 0, 7); } };
      shapes(); c.strokeStyle = col; c.lineWidth = lw * 2.6; c.stroke();
      shapes(); c.fillStyle = lite(col, 0.85); c.fill();
      txt(c, t, cx, cy + h * 0.06, w - h * 0.7, dark(col, 0.3), font); break;
    }
    case 'scroll': {
      const r = h * 0.22, bx = x + r, bw = w - r * 2;
      c.fillStyle = '#FFF6E5'; c.strokeStyle = col; c.lineWidth = lw * 1.1;
      c.fillRect(bx, y + h * 0.1, bw, h * 0.8); c.strokeRect(bx, y + h * 0.1, bw, h * 0.8);
      [x + r, x + w - r].forEach(px => { rr(c, px - r, y, r * 2, h, r); c.fillStyle = lite(col, 0.55); c.fill(); c.stroke(); c.beginPath(); c.moveTo(px, y + r * 0.6); c.lineTo(px, y + h - r * 0.6); c.stroke(); });
      txt(c, t, cx, cy + h * 0.03, bw - h * 0.5, dark(col, 0.3), font); break;
    }
    case 'arrow': {
      const a = h * 0.45; c.beginPath(); c.moveTo(x, y + h * 0.12); c.lineTo(x + w - a, y + h * 0.12); c.lineTo(x + w - a, y - h * 0.05); c.lineTo(x + w, cy); c.lineTo(x + w - a, y + h * 1.05); c.lineTo(x + w - a, y + h * 0.88); c.lineTo(x, y + h * 0.88); c.lineTo(x + h * 0.25, cy); c.closePath();
      c.fillStyle = col; c.fill();
      txt(c, t, x + h * 0.25 + (w - a - h * 0.25) / 2, cy + h * 0.02, w - a - h * 0.5, ink(col), font); break;
    }
    case 'ticket': {
      const r = h * 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, cy - r); c.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, cy + r); c.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true); c.closePath();
      c.fillStyle = col; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = lw * 0.8; c.setLineDash([h * 0.07, h * 0.07]); c.strokeRect(x + r * 1.5, y + h * 0.14, w - r * 3, h * 0.72); c.setLineDash([]);
      txt(c, t, cx, cy + h * 0.02, w - h * 0.9, ink(col), font); break;
    }
    case 'bracket': {
      c.fillStyle = lite(col, 0.88); c.fillRect(x + h * 0.15, y + h * 0.1, w - h * 0.3, h * 0.8);
      c.strokeStyle = col; c.lineWidth = h * 0.1; c.lineCap = 'butt'; const k = h * 0.28;
      c.beginPath(); c.moveTo(x + k, y + h * 0.05); c.lineTo(x + h * 0.05, y + h * 0.05); c.lineTo(x + h * 0.05, y + h * 0.95); c.lineTo(x + k, y + h * 0.95);
      c.moveTo(x + w - k, y + h * 0.05); c.lineTo(x + w - h * 0.05, y + h * 0.05); c.lineTo(x + w - h * 0.05, y + h * 0.95); c.lineTo(x + w - k, y + h * 0.95); c.stroke();
      txt(c, t, cx, cy + h * 0.02, w - h * 0.9, dark(col, 0.45), font); break;
    }
    case 'note': {
      const f = h * 0.3;
      c.save(); c.shadowColor = 'rgba(0,0,0,.12)'; c.shadowBlur = h * 0.15; c.shadowOffsetY = h * 0.05;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - f); c.lineTo(x + w - f, y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = col; c.fill(); c.restore();
      c.beginPath(); c.moveTo(x + w, y + h - f); c.lineTo(x + w - f, y + h - f); c.lineTo(x + w - f, y + h); c.closePath(); c.fillStyle = dark(col, 0.12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(cx - h * 0.4, y - h * 0.1, h * 0.8, h * 0.22);
      txt(c, t, cx - f * 0.2, cy + h * 0.02, w - h * 0.8, dark(col, 0.62), font); break;
    }
    case 'line': {
      c.font = font; const tw = Math.min(c.measureText(t).width, w - h * 2.4), l1 = cx - tw / 2 - h * 0.3, l2 = cx + tw / 2 + h * 0.3;
      c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + h * 0.25, cy); c.lineTo(l1, cy); c.moveTo(l2, cy); c.lineTo(x + w - h * 0.25, cy); c.stroke();
      c.fillStyle = col;[x + h * 0.25, x + w - h * 0.25].forEach(px => { c.beginPath(); c.moveTo(px - h * 0.12, cy); c.lineTo(px, cy - h * 0.12); c.lineTo(px + h * 0.12, cy); c.lineTo(px, cy + h * 0.12); c.fill(); });
      [l1 - h * 0.35, l2 + h * 0.35].forEach(px => { c.beginPath(); c.arc(px, cy, h * 0.07, 0, 7); c.fill(); });
      txt(c, t, cx, cy - h * 0.04, w - h * 2.4, col, font); break;
    }
    case 'stamp': {
      c.translate(cx, cy); c.rotate(-0.12); c.strokeStyle = col; c.globalAlpha = 0.9;
      c.lineWidth = lw * 1.6; c.beginPath(); c.ellipse(0, 0, w / 2 - lw, h / 2 - lw, 0, 0, 7); c.stroke();
      c.lineWidth = lw * 0.7; c.beginPath(); c.ellipse(0, 0, w / 2 - h * 0.12, h / 2 - h * 0.12, 0, 0, 7); c.stroke();
      c.fillStyle = col; [-1, 1].forEach(sd => { sparkle(c, sd * (w / 2 - h * 0.3), 0, h * 0.07, col); });
      txt(c, t, 0, h * 0.02, w - h * 0.9, col, font); break;
    }
    case 'seal': {
      rr(c, x, y, w, h, h * 0.14); c.fillStyle = col; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = lw; rr(c, x + h * 0.08, y + h * 0.08, w - h * 0.16, h - h * 0.16, h * 0.08); c.stroke();
      txt(c, t, cx, cy + h * 0.04, w - h * 0.3, '#fff', font); break;
    }
    case 'torn': case 'tornk': case 'tornolive': case 'oldtitle': {
      const rnd = rng(hashS(it.id || t)), a = h * 0.06, st2 = h * 0.16;
      const edge = () => { c.beginPath(); c.moveTo(x, y + rnd() * a);
        for (let px = x + st2; px < x + w; px += st2) c.lineTo(px, y + (rnd() - 0.3) * a * 1.6);
        for (let py = y + st2; py < y + h; py += st2) c.lineTo(x + w - (rnd() - 0.3) * a * 1.6, py);
        for (let px = x + w - st2; px > x; px -= st2) c.lineTo(px, y + h - (rnd() - 0.3) * a * 1.6);
        for (let py = y + h - st2; py > y; py -= st2) c.lineTo(x + (rnd() - 0.3) * a * 1.6, py); c.closePath(); };
      const seed = hashS(it.id || t);
      c.save(); c.shadowColor = 'rgba(70,45,20,.25)'; c.shadowBlur = h * 0.12; c.shadowOffsetY = h * 0.04;
      edge(); c.fillStyle = mix(col, '#ffffff', 0.55); c.fill(); c.restore();
      // lớp giấy bên trong (mép trắng xơ)
      const r2 = rng(seed + 7); c.beginPath(); const ix = x + h * 0.06, iy = y + h * 0.06, iw = w - h * 0.12, ih = h - h * 0.12;
      c.moveTo(ix, iy); for (let px = ix; px < ix + iw; px += st2 * 0.8) c.lineTo(px, iy + r2() * a); for (let py = iy; py < iy + ih; py += st2 * 0.8) c.lineTo(ix + iw - r2() * a, py);
      for (let px = ix + iw; px > ix; px -= st2 * 0.8) c.lineTo(px, iy + ih - r2() * a); for (let py = iy + ih; py > iy; py -= st2 * 0.8) c.lineTo(ix + r2() * a, py); c.closePath();
      c.fillStyle = col; c.fill();
      c.globalAlpha = 0.08; c.fillStyle = '#7A5A30'; const r3 = rng(seed + 3); for (let k = 0; k < w * h / 260; k++) { c.beginPath(); c.arc(x + r3() * w, y + r3() * h, h * 0.012 + r3() * h * 0.02, 0, 7); c.fill(); } c.globalAlpha = 1;
      const tc = st === 'tornolive' ? '#4A4A2A' : '#5B3A1E';
      if (st === 'oldtitle') { c.strokeStyle = 'rgba(91,58,30,.35)'; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(x + h * 0.4, y + h * 0.2); c.lineTo(x + w - h * 0.4, y + h * 0.2); c.moveTo(x + h * 0.4, y + h * 0.8); c.lineTo(x + w - h * 0.4, y + h * 0.8); c.stroke(); }
      txt(c, t, cx, cy + h * 0.02, w - h * 0.9, tc, font); break;
    }
    case 'zhcal': { txt(c, t, cx, cy + h * 0.02, w - h * 0.2, col, font); break; }
    case 'vibes': {
      txt(c, t, cx, cy - h * 0.06, w - h * 0.4, col, font);
      c.strokeStyle = col; c.lineWidth = lw * 1.1; c.beginPath(); const yy = y + h * 0.86;
      c.moveTo(x + w * 0.08, yy - h * 0.04); c.bezierCurveTo(x + w * 0.3, yy + h * 0.1, x + w * 0.55, yy - h * 0.08, x + w * 0.78, yy);
      c.bezierCurveTo(x + w * 0.88, yy + h * 0.04, x + w * 0.9, yy - h * 0.16, x + w * 0.84, yy - h * 0.1); c.stroke(); break;
    }
    case 'lobster': {
      c.globalAlpha = 0.35; txt(c, t, cx + h * 0.03, cy + h * 0.03, w - h * 0.6, dark(col, 0.45), font); c.globalAlpha = 1; txt(c, t, cx, cy, w - h * 0.6, col, font);
      sparkle(c, x + h * 0.12, y + h * 0.2, h * 0.1, lite(col, 0.3)); sparkle(c, x + w - h * 0.12, y + h * 0.78, h * 0.08, lite(col, 0.3)); break;
    }
    case 'outline': {
      txt(c, t, cx + h * 0.045, cy + h * 0.045, w - h * 0.5, lite(col, 0.6), font);
      txt(c, t, cx, cy, w - h * 0.5, '#fff', font); c.strokeStyle = col; c.lineWidth = lw; c.strokeText(t, cx, cy, Math.max(4, w - h * 0.5)); break;
    }
    case 'bubbly': {
      c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; const mw = Math.max(4, w - h * 0.7);
      c.strokeStyle = lite(col, 0.45); c.lineWidth = h * 0.24; c.strokeText(t, cx, cy + h * 0.03, mw);
      c.strokeStyle = '#fff'; c.lineWidth = h * 0.14; c.strokeText(t, cx, cy + h * 0.03, mw);
      c.fillStyle = col; c.fillText(t, cx, cy + h * 0.03, mw);
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x + h * 0.45, y + h * 0.3, h * 0.07, h * 0.04, -0.6, 0, 7); c.fill(); break;
    }
    case 'shadow3d': {
      const mw = w - h * 0.6, d = dark(col, 0.42);
      for (let k = 4; k >= 1; k--) txt(c, t, cx + k * h * 0.013, cy + k * h * 0.013, mw, d, font);
      txt(c, t, cx, cy, mw, col, font); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = lw * 0.5; c.strokeText(t, cx, cy, Math.max(4, mw)); break;
    }
    case 'rainbow': {
      const g = c.createLinearGradient(x, 0, x + w, 0); ['#FF6B6B', '#FFB13B', '#FFD23F', '#2EB67D', '#4F7BEA', '#9333EA'].forEach((k, i) => g.addColorStop(i / 5, k));
      c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; const mw = Math.max(4, w - h * 0.6);
      c.strokeStyle = '#fff'; c.lineWidth = h * 0.12; c.strokeText(t, cx, cy, mw); c.fillStyle = g; c.fillText(t, cx, cy, mw); break;
    }
    case 'split': {
      const mw = w - h * 0.5;
      c.save(); c.beginPath(); c.rect(x, y, w, cy - y + h * 0.02); c.clip(); txt(c, t, cx, cy, mw, col, font); c.restore();
      c.save(); c.beginPath(); c.rect(x, cy + h * 0.02, w, h); c.clip(); txt(c, t, cx, cy, mw, dark(col, 0.35), font); c.restore();
      c.strokeStyle = lite(col, 0.4); c.lineWidth = lw; c.beginPath(); c.moveTo(x, y + h * 0.95); c.lineTo(x + w, y + h * 0.95); c.stroke(); break;
    }
    case 'neon': {
      rr(c, x, y, w, h, h * 0.28); c.fillStyle = '#211C3D'; c.fill(); c.strokeStyle = col; c.globalAlpha = 0.5; c.lineWidth = lw; rr(c, x + h * 0.08, y + h * 0.08, w - h * 0.16, h - h * 0.16, h * 0.22); c.stroke(); c.globalAlpha = 1;
      c.shadowColor = col; c.shadowBlur = h * 0.35; txt(c, t, cx, cy, w - h * 1.1, lite(col, 0.6), font); c.shadowBlur = h * 0.12; txt(c, t, cx, cy, w - h * 1.1, '#fff', font); break;
    }
    case 'serif': {
      c.font = font; const tw = Math.min(c.measureText(t).width, w - h * 2.4);
      txt(c, t, cx, cy, w - h * 2.4, col, font);
      c.strokeStyle = col; c.lineWidth = lw * 0.8; c.beginPath(); c.moveTo(x + h * 0.2, cy); c.lineTo(cx - tw / 2 - h * 0.3, cy); c.moveTo(cx + tw / 2 + h * 0.3, cy); c.lineTo(x + w - h * 0.2, cy); c.stroke();
      c.fillStyle = col; [cx - tw / 2 - h * 0.5, cx + tw / 2 + h * 0.5].forEach(px => { c.beginPath(); c.moveTo(px, cy - h * 0.1); c.lineTo(px + h * 0.1, cy); c.lineTo(px, cy + h * 0.1); c.lineTo(px - h * 0.1, cy); c.fill(); }); break;
    }
    case 'doodle': {
      txt(c, t, cx, cy - h * 0.06, w - h * 0.9, col, font);
      c.strokeStyle = lite(col, 0.25); c.lineWidth = lw * 1.2; c.beginPath(); const yy = y + h * 0.84;
      for (let k = 0, px = x + h * 0.3; px < x + w - h * 0.3; k++, px += h * 0.18) c[k ? 'lineTo' : 'moveTo'](px, yy + (k % 2 ? h * 0.06 : -h * 0.06)); c.stroke();
      c.save(); c.translate(x + w - h * 0.2, y + h * 0.2); c.scale(h / 40, h / 40); c.fillStyle = '#FF6F91'; c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-2, -1, -7, 0, -7, 4); c.bezierCurveTo(-7, 7, -3, 10, 0, 12); c.bezierCurveTo(3, 10, 7, 7, 7, 4); c.bezierCurveTo(7, 0, 2, -1, 0, 3); c.fill(); c.restore(); break;
    }
    case 'chalk': {
      rr(c, x, y, w, h, h * 0.08); c.fillStyle = '#B07A3E'; c.fill();
      rr(c, x + h * 0.09, y + h * 0.09, w - h * 0.18, h - h * 0.18, h * 0.05); c.fillStyle = col; c.fill();
      c.globalAlpha = 0.18; c.strokeStyle = '#fff'; c.lineWidth = lw * 0.6; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + w * 0.1 * k, y + h * 0.8); c.lineTo(x + w * 0.1 * k + h * 0.25, y + h * 0.72); c.stroke(); } c.globalAlpha = 1;
      txt(c, t, cx, cy + h * 0.02, w - h * 0.9, 'rgba(255,255,255,.93)', font); break;
    }
    case 'kraft': {
      c.save(); c.shadowColor = 'rgba(0,0,0,.15)'; c.shadowBlur = h * 0.12; c.shadowOffsetY = h * 0.04; rr(c, x, y, w, h, h * 0.06); c.fillStyle = col; c.fill(); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = lw * 0.9; c.setLineDash([h * 0.09, h * 0.07]); rr(c, x + h * 0.1, y + h * 0.1, w - h * 0.2, h - h * 0.2, h * 0.04); c.stroke(); c.setLineDash([]);
      txt(c, t, cx, cy + h * 0.02, w - h * 0.9, dark(col, 0.6), font); break;
    }
    case 'chars': case 'tiles': case 'flags': {
      const L = chs(t), cw = h * PERCHAR[st], sp = h * 0.3; let px = x + h * s0(S);
      const cols = [col].concat(PAL.filter(k => k.toLowerCase() !== String(col).toLowerCase()));
      if (st === 'flags') { c.strokeStyle = '#B9A08A'; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y + h * 0.08); c.quadraticCurveTo(cx, y + h * 0.3, x + w, y + h * 0.08); c.stroke(); }
      L.forEach((ch, i) => {
        if (ch === ' ') { px += sp; return; }
        const k = cols[i % cols.length], mx = px + cw / 2;
        if (st === 'chars') { c.beginPath(); c.arc(mx, cy, cw * 0.48, 0, 7); c.fillStyle = k; c.fill(); txt(c, ch, mx, cy + h * 0.03, cw * 0.8, ink(k) === '#fff' ? '#fff' : dark(k, 0.6), font); }
        else if (st === 'tiles') {
          c.save(); c.translate(mx, cy); c.rotate((i % 2 ? 1 : -1) * 0.07); c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = h * 0.1; c.shadowOffsetY = h * 0.04;
          rr(c, -cw * 0.45, -cw * 0.45, cw * 0.9, cw * 0.9, cw * 0.14); c.fillStyle = lite(k, 0.35); c.fill(); c.restore();
          c.save(); c.translate(mx, cy); c.rotate((i % 2 ? 1 : -1) * 0.07); txt(c, ch, 0, h * 0.03, cw * 0.8, dark(k, 0.55), font); c.restore();
        } else {
          const fy = y + h * 0.08 + Math.sin((mx - x) / w * Math.PI) * h * 0.2;
          c.beginPath(); c.moveTo(mx - cw * 0.46, fy); c.lineTo(mx + cw * 0.46, fy); c.lineTo(mx, fy + h * 0.78); c.closePath(); c.fillStyle = k; c.fill();
          txt(c, ch, mx, fy + h * 0.26, cw * 0.7, '#fff', font);
        }
        px += cw;
      }); break;
    }
    case 'kuaile': {
      c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; const mw = Math.max(4, w - h * 0.6);
      c.strokeStyle = dark(col, 0.2); c.lineWidth = h * 0.13; c.strokeText(t, cx + h * 0.03, cy + h * 0.045, mw);
      c.strokeStyle = '#fff'; c.lineWidth = h * 0.08; c.strokeText(t, cx, cy, mw); c.fillStyle = col; c.fillText(t, cx, cy, mw); break;
    }
    case 'brushzh': {
      const sw = h * 0.5; txt(c, t, x + (w - sw - h * 0.2) / 2, cy, w - sw - h * 0.5, col, font);
      rr(c, x + w - sw - h * 0.08, y + h * 0.5, sw, sw, sw * 0.12); c.fillStyle = '#D92B3A'; c.fill();
      txt(c, '学', x + w - sw / 2 - h * 0.08, y + h * 0.5 + sw / 2 + h * 0.02, sw * 0.8, '#fff', `${sw * 0.62}px ${ZH}`); break;
    }
    default: { // viên thuốc
      rr(c, x, y, w, h, h / 2); c.fillStyle = col; c.fill();
      txt(c, t, cx, cy + h * 0.02, w - h * 0.5, ink(col), font);
    }
  }
  c.restore();
}

/* ---------- hình vẽ trang trí (SVG) ---------- */
const sv = (vb, body) => ({ vb, body });
const washi = (c1, c2, kind) => `<path d="M2 3h96l-2 3 2 3-2 3 2 3-2 3 2 3H2l2-3-2-3 2-3-2-3 2-3z" fill="${c1}" opacity=".85"/>` + (kind === 'dot' ? Array.from({ length: 12 }, (_, i) => `<circle cx="${8 + i * 7.7}" cy="${i % 2 ? 8 : 14}" r="1.6" fill="${c2}"/>`).join('') : kind === 'heart' ? Array.from({ length: 7 }, (_, i) => D.heart(10 + i * 13.5, 9, 0.45, c2)).join('') : Array.from({ length: 14 }, (_, i) => `<path d="M${2 + i * 7.2} 21l7-18" stroke="${c2}" stroke-width="2.4" opacity=".6"/>`).join(''));
export const DOODLES = {
  tulipR: sv('-12 -10 24 34', D.tulip(0, 0, 1, '#FF6F91')),
  tulipY: sv('-12 -10 24 34', D.tulip(0, 0, 1, '#FFB13B')),
  tulipP: sv('-12 -10 24 34', D.tulip(0, 0, 1, '#B18CFF')),
  straw: sv('-11 -12 22 26', D.strawberry(0, 0, 1)),
  cherry: sv('-12 -10 24 22', D.cherry(0, 0, 1)),
  daisy: sv('-12 -12 24 24', `<g stroke="#E9B949" stroke-width=".7">${D.daisy(0, 0, 11, '#FFFDF4', '#FFC93C')}</g>`),
  sakura: sv('-12 -12 24 24', D.blossom(0, 0, 11, '#FFB7CE', '#FF6F91')),
  sun: sv('-14 -14 28 28', D.sunflower(0, 0, 12)),
  lemon: sv('-12 -12 24 24', D.lemon(0, 0, 11)),
  melon: sv('-16 -4 32 22', D.melon(0, 0, 1)),
  leafG: sv('-9 -14 18 28', D.leaf(0, 0, 1, '#6CC47E', 0)),
  leafO: sv('-9 -14 18 28', D.leaf(0, 0, 1, '#F4A259', 0)),
  mush: sv('-14 -12 28 24', D.mushroom(0, 0, 1)),
  cat: sv('-16 -18 32 30', D.cat(0, 0, 1)),
  bunny: sv('-14 -26 28 40', D.bunny(0, 0, 1)),
  panda: sv('-16 -16 32 30', D.panda(0, 0, 1)),
  boba: sv('-12 -22 24 40', D.boba(0, 0, 1, '#E8C9A8')),
  ice: sv('-10 -14 20 34', D.icecream(0, 0, 1, '#FFB3D1')),
  donut: sv('-12 -12 24 24', D.donut(0, 0, 11, '#FF8FB1')),
  avo: sv('-12 -16 24 30', D.avocado(0, 0, 1)),
  lantern: sv('-10 -24 20 46', D.lantern(0, 0, 1)),
  cloud: sv('-15 -11 30 20', D.cloud(0, 0, 1, '#DDEBFF')),
  star: sv('-12 -12 24 24', D.star(0, 0, 11, '#FFD23F')),
  heart: sv('-8 -2 16 15', D.heart(0, 0, 1, '#FF6F91')),
  sparks: sv('-14 -14 28 28', D.spark(-4, -3, 8, '#FFC93C') + D.spark(7, 6, 5, '#FF8FB1') + D.spark(7, -8, 3, '#7C9CFF')),
  pencil: sv('-8 -18 16 30', D.pencil(0, 0, 1, '#FF8FB1', 0)),
  washiP: sv('0 0 100 24', washi('#FFC4D6', '#fff', 'stripe')),
  washiM: sv('0 0 100 24', washi('#B8EBD3', '#fff', 'dot')),
  washiY: sv('0 0 100 24', washi('#FFE08A', '#FF8FB1', 'heart')),
  washiB: sv('0 0 100 24', washi('#BFD7FF', '#7C9CFF', 'dot')),
  divider: sv('0 0 120 16', `<path d="M4 8h44M72 8h44" stroke="#C9A9B8" stroke-width="1.4" stroke-linecap="round"/>${D.blossom(60, 8, 7, '#FFB7CE', '#FF6F91')}<circle cx="52" cy="8" r="1.5" fill="#C9A9B8"/><circle cx="68" cy="8" r="1.5" fill="#C9A9B8"/>`),
  wave: sv('0 0 120 14', `<path d="M4 7q7-7 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#7C9CFF" stroke-width="1.8" stroke-linecap="round"/>`),
  vine: sv('0 0 120 20', `<path d="M4 12q28-10 56 0t56 0" fill="none" stroke="#4CAF6E" stroke-width="1.4"/>` + [14, 34, 54, 74, 94].map((x, i) => D.leaf(x + 4, i % 2 ? 15 : 6, 0.42, i % 2 ? '#8FD19E' : '#6CC47E', i % 2 ? 120 : 50)).join('')),
  bunting: sv('0 0 120 26', `<path d="M2 4q58 10 116 0" fill="none" stroke="#B9A08A" stroke-width="1.2"/>` + ['#FF8FB1', '#FFD23F', '#7FD1AE', '#8FC3FF', '#C3A6FF', '#FF8FB1', '#FFD23F'].map((c, i) => { const x = 8 + i * 16, y = 4 + Math.sin((x - 2) / 116 * Math.PI) * 5; return `<path d="M${x - 6} ${y.toFixed(1)}h12l-6 14z" fill="${c}"/>`; }).join(''))
};

/* ---------- hình cắt dán (giấy xé, mẩu giấy, khung ảnh, tem, nhãn răng cưa…) ---------- */
const f1 = v => Math.round(v * 10) / 10;
// đường xé ngang từ x1→x2 quanh y, biên độ a
function tearH(x1, x2, y, a, seed, step = 3) { const r = rng(seed); let d = ''; for (let x = x1; x <= x2 + 0.01; x += step) d += `L${f1(Math.min(x, x2))} ${f1(y + (r() - 0.5) * 2 * a)}`; return d; }
function tearV(y1, y2, x, a, seed, step = 3) { const r = rng(seed); let d = ''; for (let y = y1; y <= y2 + 0.01; y += step) d += `L${f1(x + (r() - 0.5) * 2 * a)} ${f1(Math.min(y, y2))}`; return d; }
const SH = '<filter id="sd" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.2" flood-color="#3a2a1a" flood-opacity=".22"/></filter>';
function tornPaper(w, h, fill, seed, extra = '') {
  const d = `M2 ${4}` + tearH(2, w - 2, 4, 1.8, seed) + tearV(4, h - 4, w - 2, 1.6, seed + 1) + tearH(2, w - 2, h - 4, 1.8, seed + 2).split('L').filter(Boolean).reverse().map(p => 'L' + p).join('') + 'Z';
  return `<defs>${SH}<clipPath id="tp${seed}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${fill}" filter="url(#sd)"/><g clip-path="url(#tp${seed})">${extra}</g>`;
}
function scallopPath(cx, cy, r, n, b) { let d = ''; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2; const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r], pm = [cx + Math.cos(am) * (r + b), cy + Math.sin(am) * (r + b)], p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]; d += (i ? '' : `M${f1(p0[0])} ${f1(p0[1])}`) + `Q${f1(pm[0] * 2 - (p0[0] + p1[0]) / 2)} ${f1(pm[1] * 2 - (p0[1] + p1[1]) / 2)} ${f1(p1[0])} ${f1(p1[1])}`; } return d + 'Z'; }
function scallopRect(x, y, w, h, b) { let d = `M${x} ${y}`; const n = Math.round(w / (b * 2)), m = Math.round(h / (b * 2)), sw = w / n, sh = h / m;
  for (let i = 0; i < n; i++) d += `q${f1(sw / 2)} ${-b} ${f1(sw)} 0`; for (let i = 0; i < m; i++) d += `q${b} ${f1(sh / 2)} 0 ${f1(sh)}`;
  for (let i = 0; i < n; i++) d += `q${f1(-sw / 2)} ${b} ${f1(-sw)} 0`; for (let i = 0; i < m; i++) d += `q${-b} ${f1(-sh / 2)} 0 ${f1(-sh)}`; return d + 'Z'; }
function perforated(w, h, r, fill) { // tem thư: mép lỗ tròn
  let o = `<rect x="0" y="0" width="${w}" height="${h}" fill="${fill}"/>`; const n = Math.round(w / (r * 3)), m = Math.round(h / (r * 3));
  for (let i = 0; i <= n; i++) { const x = f1(i * w / n); o += `<circle cx="${x}" cy="0" r="${r}" fill="#000"/><circle cx="${x}" cy="${h}" r="${r}" fill="#000"/>`; }
  for (let i = 0; i <= m; i++) { const y = f1(i * h / m); o += `<circle cx="0" cy="${y}" r="${r}" fill="#000"/><circle cx="${w}" cy="${y}" r="${r}" fill="#000"/>`; }
  return o;
}
const tape = (x, y, w, h, rot, c, op = 0.8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${op}" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"/>`;
const lines = (x1, x2, y0, step, n, c, sw = 0.6) => Array.from({ length: n }, (_, i) => `<path d="M${x1} ${f1(y0 + i * step)}H${x2}" stroke="${c}" stroke-width="${sw}"/>`).join('');
export const CUTS = {
  tornCream: sv('0 0 120 46', tornPaper(120, 46, '#FFF6E0', 11)),
  tornKraft: sv('0 0 120 46', tornPaper(120, 46, '#D9B98C', 23, lines(0, 120, 14, 9, 4, 'rgba(120,80,40,.12)', 0.8))),
  tornPink: sv('0 0 120 46', tornPaper(120, 46, '#FFD6E2', 37)),
  tornMint: sv('0 0 120 46', tornPaper(120, 46, '#CDEFE0', 41)),
  notebook: sv('0 0 100 84', tornPaper(100, 84, '#FFFFFF', 53, lines(0, 100, 18, 9, 8, '#A9C6EE') + '<path d="M16 0V84" stroke="#F28B9A" stroke-width=".8"/>')),
  gridScrap: sv('0 0 100 84', tornPaper(100, 84, '#FFFFFF', 61, lines(0, 100, 4, 6, 14, '#CFE0F3', 0.4) + Array.from({ length: 17 }, (_, i) => `<path d="M${4 + i * 6} 0V84" stroke="#CFE0F3" stroke-width=".4"/>`).join(''))),
  polaroid: sv('-4 -10 88 108', `<defs>${SH}</defs><g transform="rotate(-3 40 48)"><rect x="0" y="0" width="80" height="96" fill="#fff" filter="url(#sd)"/><rect x="6" y="6" width="68" height="64" fill="#DCE8F5"/><circle cx="56" cy="22" r="7" fill="#FFE08A"/><path d="M6 70l20-24 14 14 10-10 24 20z" fill="#A8D8B9"/></g>${tape(26, -8, 30, 12, -6, '#FFC4D6')}`),
  stamp: sv('-3 -3 66 78', `<defs>${SH}<mask id="pf"><g>${perforated(60, 72, 3, '#fff')}</g></mask></defs><g filter="url(#sd)"><rect width="60" height="72" fill="#fff" mask="url(#pf)"/></g><rect x="7" y="7" width="46" height="58" fill="#FFE3EA"/>${D.blossom(30, 32, 13, '#FF8FB1', '#FFD23F')}<path d="M12 56h36" stroke="#E08AA0" stroke-width="1.2"/>`),
  stampBlue: sv('-3 -3 66 78', `<defs>${SH}<mask id="pf2"><g>${perforated(60, 72, 3, '#fff')}</g></mask></defs><g filter="url(#sd)"><rect width="60" height="72" fill="#fff" mask="url(#pf2)"/></g><rect x="7" y="7" width="46" height="58" fill="#DCEBFF"/>${D.cloud(30, 26, 1.1, '#fff')}${D.whale(30, 48, 0.7)}`),
  scallop: sv('-34 -34 68 68', `<defs>${SH}</defs><path d="${scallopPath(0, 0, 28, 16, 3.5)}" fill="#FFB3C7" filter="url(#sd)"/><circle r="22" fill="#fff"/><circle r="19" fill="none" stroke="#FF8FB1" stroke-width="1" stroke-dasharray="2.5 2"/>`),
  scallopY: sv('-34 -34 68 68', `<defs>${SH}</defs><path d="${scallopPath(0, 0, 28, 16, 3.5)}" fill="#FFD866" filter="url(#sd)"/><circle r="22" fill="#FFFBEA"/><circle r="19" fill="none" stroke="#E7B53C" stroke-width="1" stroke-dasharray="2.5 2"/>`),
  scallopSq: sv('-4 -4 108 78', `<defs>${SH}</defs><path d="${scallopRect(0, 0, 100, 70, 4)}" fill="#BDEBD5" filter="url(#sd)"/><rect x="7" y="7" width="86" height="56" rx="3" fill="#fff"/><rect x="10" y="10" width="80" height="50" rx="2" fill="none" stroke="#7FD1AE" stroke-dasharray="2.5 2"/>`),
  starCut: sv('-30 -30 60 60', `<defs>${SH}</defs><g filter="url(#sd)">${D.star(0, 1, 27, '#fff')}</g>${D.star(0, 1, 22, '#FFD23F')}`),
  heartCut: sv('-30 -26 60 54', `<defs>${SH}</defs><path d="M0 -8C-6-22-28-18-26 0c1 12 16 20 26 26 10-6 25-14 26-26 2-18-20-22-26-8z" fill="#fff" filter="url(#sd)"/><path d="M0 -4C-5-16-22-13-21 0c1 9 12 15 21 20 9-5 20-11 21-20 1-13-16-16-21-4z" fill="#FF8FB1"/><path d="M0 1C-4-10-17-8-16 1c1 6 9 11 16 15 7-4 15-9 16-15 1-9-12-11-16 0z" fill="none" stroke="#fff" stroke-width=".9" stroke-dasharray="2 1.6"/>`),
  envelope: sv('-2 -2 104 72', `<defs>${SH}</defs><rect width="100" height="66" rx="3" fill="#FFF0D6" filter="url(#sd)"/><path d="M0 0l50 36L100 0" fill="#FFE2B0" stroke="#E6C489" stroke-width="1"/><path d="M0 66l38-32M100 66L62 34" stroke="#E6C489" stroke-width="1"/>${D.heart(50, 30, 1, '#FF6F91')}`),
  tag: sv('-6 -16 76 56', `<defs>${SH}</defs><path d="M-4-14c6 6 10 12 16 22" fill="none" stroke="#B07A3E" stroke-width="1"/><path d="M0 12l14-12h52v40H14z" fill="#D9B98C" filter="url(#sd)"/><circle cx="12" cy="20" r="3" fill="#fff" stroke="#B07A3E"/><path d="M18 8h44v24H18" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="2.5 2"/>`),
  ticket: sv('-2 -2 114 54', `<defs>${SH}</defs><path d="M0 0h110v18a7 7 0 0 0 0 14v18H0V32a7 7 0 0 0 0-14z" fill="#FFE08A" filter="url(#sd)"/><path d="M80 4v42" stroke="#E2A93B" stroke-width="1.2" stroke-dasharray="3 2.5"/><rect x="8" y="8" width="66" height="34" fill="none" stroke="#E2A93B" stroke-width=".8"/>${D.star(95, 25, 7, '#FF8A65')}`),
  clipNote: sv('-4 -14 92 98', `<defs>${SH}</defs><rect width="84" height="80" fill="#fff" filter="url(#sd)" transform="rotate(2 42 40)"/>${lines(6, 78, 20, 10, 6, '#C9D8F0')}<path d="M20 -10v30a6 6 0 0 0 12 0V-4a4 4 0 0 0-8 0v22" fill="none" stroke="#8A93AD" stroke-width="2" stroke-linecap="round"/>`),
  doily: sv('-36 -36 72 72', `<path d="${scallopPath(0, 0, 31, 24, 3)}" fill="#fff" stroke="#E8DCCB" stroke-width=".8"/>` + Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return `<circle cx="${f1(Math.cos(a) * 27)}" cy="${f1(Math.sin(a) * 27)}" r="1.6" fill="#F2E9DC"/>`; }).join('') + Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<ellipse cx="${f1(Math.cos(a) * 17)}" cy="${f1(Math.sin(a) * 17)}" rx="4" ry="2" fill="none" stroke="#E8DCCB" stroke-width=".7" transform="rotate(${i * 30} ${f1(Math.cos(a) * 17)} ${f1(Math.sin(a) * 17)})"/>`; }).join('') + '<circle r="11" fill="none" stroke="#E8DCCB" stroke-width=".8" stroke-dasharray="1.5 1.5"/>'),
  bubbleCut: sv('-2 -2 104 74', `<defs>${SH}</defs><path d="M10 0h80a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H34l-14 14 2-14H10A10 10 0 0 1 0 46V10A10 10 0 0 1 10 0z" fill="#fff" filter="url(#sd)"/><path d="M12 5h76a7 7 0 0 1 7 7v32a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7V12a7 7 0 0 1 7-7z" fill="none" stroke="#8FC3FF" stroke-width="1" stroke-dasharray="3 2"/>`),
  tapeFrame: sv('-8 -8 116 96', `<defs>${SH}</defs><rect width="100" height="80" fill="#FFFDF7" filter="url(#sd)"/>${tape(-8, -2, 26, 10, -38, '#FFC4D6')}${tape(82, -2, 26, 10, 38, '#BFD7FF')}${tape(-8, 72, 26, 10, 38, '#B8EBD3')}${tape(82, 72, 26, 10, -38, '#FFE08A')}`),
  spiral: sv('-2 -2 94 112', `<defs>${SH}</defs><path d="M8 0H90V108H8${tearV(0, 108, 8, 2.2, 77).split('L').filter(Boolean).reverse().map(p => 'L' + p).join('')}Z" fill="#fff" filter="url(#sd)"/>` + Array.from({ length: 9 }, (_, i) => `<circle cx="16" cy="${8 + i * 12}" r="2.6" fill="#E9EEF7"/>`).join('') + lines(24, 86, 16, 9, 10, '#C9D8F0')),
  cloudCut: sv('-26 -18 52 34', `<defs>${SH}</defs><g filter="url(#sd)">${D.cloud(0, 0, 1.6, '#fff')}</g><g transform="scale(1.6)"><path d="M-12 7.5h26" stroke="#8FC3FF" stroke-width=".6" stroke-dasharray="1.6 1.2"/></g>`)
};
Object.assign(DOODLES, CUTS);
export const CUT_KEYS = Object.keys(CUTS);


/* ---------- cổ điển (vintage): nét vẽ nâu, giấy cũ ---------- */
const BR = '#6B4A2B', OL = '#7A8450';
const sprig = (rot = 0, c = OL) => `<g transform="rotate(${rot} 40 40)" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"><path d="M10 70Q35 45 70 12"/>` + [[22, 57, -40], [30, 48, 50], [40, 39, -35], [48, 31, 55], [58, 22, -30], [64, 16, 60]].map(([x, y, r]) => `<path d="M${x} ${y}q${r > 0 ? 10 : -2}-12 ${r > 0 ? 14 : -12}-10q-4 ${r > 0 ? 9 : 4}-14 10z" fill="${c}" fill-opacity=".18" transform="rotate(${r / 3} ${x} ${y})"/>`).join('') + '</g>';
const dryFlower = () => `<g fill="none" stroke="${BR}" stroke-width="1" stroke-linecap="round"><path d="M40 118Q38 80 42 40M41 80Q28 66 22 50M41 70Q54 58 60 40M40 98Q30 92 24 84"/>` + [[42, 38], [22, 48], [60, 38], [24, 82], [34, 30], [50, 30], [16, 58], [66, 48]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-3" rx="1.8" ry="3" fill="#E9D9B8" transform="rotate(${a})"/>`).join('')}<circle r="1.3" fill="${BR}"/></g>`).join('') + '</g>';
const twine = () => `<g fill="none" stroke="#9A7146" stroke-width="1.6" stroke-linecap="round"><path d="M2 30q30 4 48-4"/><path d="M50 26q8-12 18-10t-6 12q-6 2-12-2z"/><path d="M50 26q-14-14-22-8t8 12q8 2 14-4z"/><path d="M50 27q4 12 2 24M51 27q10 10 16 20"/><path d="M68 22q22-2 40 6"/></g>`;
const postmark = () => `<g fill="none" stroke="${BR}" stroke-opacity=".7" stroke-width="1"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="13"/>` + [0, 1, 2, 3].map(i => `<path d="M44 ${10 + i * 8}q8-5 16 0t16 0 16 0 16 0"/>`).join('') + '</g>';
const books = () => `<g stroke="${BR}" stroke-width="1.2" stroke-linejoin="round"><path d="M6 64h70l6-6H12z" fill="#E8D6B4"/><rect x="6" y="64" width="70" height="12" rx="2" fill="#C9A47A"/><path d="M12 46h62l8-6H18z" fill="#EADBC0"/><rect x="12" y="46" width="62" height="12" rx="2" fill="#B98E62"/><path d="M8 28h66l6-6H14z" fill="#F0E4CC"/><rect x="8" y="28" width="66" height="12" rx="2" fill="#D7B88E"/><path d="M76 70h8M74 52h10M74 34h8" fill="none"/></g>`;
const clip = () => `<g fill="none" stroke="#8C6A3A" stroke-width="2.2"><path d="M8 4h44l-6 26H14z" fill="#B08A4E"/><path d="M18 30V54a6 6 0 0 0 12 0M42 30V54a6 6 0 0 1-12 0"/></g>`;
const arrowC = () => `<path d="M8 40Q30 4 70 14" fill="none" stroke="${BR}" stroke-width="1.6" stroke-linecap="round"/><path d="M60 6l11 8-11 8" fill="none" stroke="${BR}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const emph = () => `<g stroke="${BR}" stroke-width="1.8" stroke-linecap="round"><path d="M6 30l14-6M10 14l12 6M22 4l4 12"/></g>`;
const vstamp = () => `<defs><mask id="vm"><g>${perforated(60, 74, 3, '#fff')}</g></mask></defs><rect width="60" height="74" fill="#F5EEDC" mask="url(#vm)"/><rect x="6" y="6" width="48" height="62" fill="#C9CDA8"/><g transform="translate(30 40)" fill="none" stroke="#5E5A3A" stroke-width="1"><path d="M0 24V-4M0 6q-8-4-12-12M0 12q8-2 12-10"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-11" rx="2.6" ry="5.5" fill="#F7F2E4" transform="rotate(${a} 0 -4)"/>`).join('')}<circle cx="0" cy="-4" r="2.4" fill="#E9C46A"/></g>`;
const postcard = () => `<defs><mask id="pm"><g>${perforated(96, 70, 3, '#fff')}</g></mask></defs><rect width="96" height="70" fill="#F7F0E0" mask="url(#pm)"/><rect x="7" y="7" width="82" height="56" fill="#E9DCC0"/><path d="M7 46q20-18 40-6t42-10V63H7z" fill="#C8B58E"/><path d="M7 54q24-10 46-2t36-4V63H7z" fill="#AFA077"/>` + [22, 28, 66].map((x, i) => `<path d="M${x} ${56 - i}q-4-10 0-${18 + i * 2}q4 ${8 + i * 2} 0 ${18 + i * 2}z" fill="#5E6B45"/>`).join('');
const vticket = () => `<path d="M0 0h110v16a6 6 0 0 0 0 12v16H0V28a6 6 0 0 0 0-12z" fill="#E6D3AF" stroke="#B99868" stroke-width=".8"/><rect x="8" y="6" width="94" height="32" fill="none" stroke="#9A7A4E" stroke-width=".8"/><text x="55" y="22" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#5B3A1E" text-anchor="middle" letter-spacing="1">TICKET</text><text x="55" y="34" font-family="Georgia,serif" font-size="8" fill="#B4463A" text-anchor="middle" letter-spacing="1">Nº 037528</text>`;
const dotTape = (bg, dot) => `<path d="M2 3h96l-2 3 2 3-2 3 2 3-2 3 2 3H2l2-3-2-3 2-3-2-3 2-3z" fill="${bg}" opacity=".92"/>` + Array.from({ length: 24 }, (_, i) => `<circle cx="${6 + (i % 12) * 8 + (i >= 12 ? 4 : 0)}" cy="${i >= 12 ? 15 : 8}" r="1.5" fill="${dot}"/>`).join('');
const leafTape = () => `<path d="M2 3h96l-2 3 2 3-2 3 2 3-2 3 2 3H2l2-3-2-3 2-3-2-3 2-3z" fill="#F1E8D2"/>` + Array.from({ length: 7 }, (_, i) => `<g transform="translate(${8 + i * 14} 12)" fill="none" stroke="#6E7A4A" stroke-width=".8"><path d="M-5 4Q0 0 5-5"/><path d="M-1 1q-3-4 0-6 3 2 1 6zM2-2q0-4 4-4 0 4-4 4z" fill="#AEB98A" fill-opacity=".5"/></g>`).join('');
const dashCloud = () => `<path d="M30 70C10 70 6 50 18 44 8 30 24 16 38 22 44 6 70 6 76 20 90 10 112 18 108 34 124 38 122 62 104 64 102 76 80 80 72 72 62 82 40 80 30 70Z" fill="#FBF6EA" fill-opacity=".85" stroke="${BR}" stroke-width="1.1" stroke-dasharray="3 2.4"/>`;
const news = (seed) => tornPaper(100, 70, '#EEE7D6', seed, Array.from({ length: 8 }, (_, i) => `<path d="M8 ${12 + i * 7}H${88 - (i * 13) % 30}" stroke="#8C8578" stroke-width="2.2" stroke-dasharray="${3 + i % 3} 1.6" opacity=".55"/>`).join(''));
Object.assign(DOODLES, {
  vSprig: sv('0 0 80 80', sprig(0)), vSprig2: sv('0 0 80 80', sprig(-60, '#8A6B45')), vFlower: sv('8 20 64 100', dryFlower()), vTwine: sv('0 0 110 56', twine()),
  vPostmark: sv('0 0 112 44', postmark()), vBooks: sv('0 18 90 62', books()), vClip: sv('0 0 60 62', clip()), vArrow: sv('0 0 76 46', arrowC()), vEmph: sv('0 0 30 34', emph())
});
const VCUTS = {
  vStamp: sv('-3 -3 66 80', vstamp()), vPostcard: sv('-3 -3 102 76', postcard()), vTicket: sv('-2 -2 114 48', vticket()),
  vOld: sv('0 0 120 46', tornPaper(120, 46, '#EFE2C4', 91)), vKraft2: sv('0 0 120 46', tornPaper(120, 46, '#C9A57A', 97)), vOlive: sv('0 0 120 46', tornPaper(120, 46, '#C3C79A', 103)),
  vNews: sv('0 0 100 70', news(111)), vGrid: sv('0 0 100 84', tornPaper(100, 84, '#F6EFDD', 119, lines(0, 100, 4, 6, 14, 'rgba(140,110,60,.25)', 0.4) + Array.from({ length: 17 }, (_, i) => `<path d="M${4 + i * 6} 0V84" stroke="rgba(140,110,60,.25)" stroke-width=".4"/>`).join(''))),
  vCloud: sv('4 4 124 80', dashCloud()), vDotTape: sv('0 0 100 24', dotTape('#B98E62', '#F6EDDA')), vLeafTape: sv('0 0 100 24', leafTape())
};
// mảng giấy xé to để làm nền khung nội dung (kéo giãn được)
Object.assign(VCUTS, {
  pCream: sv('0 0 200 130', tornPaper(200, 130, '#F6ECD6', 131)), pKraft: sv('0 0 200 130', tornPaper(200, 130, '#D8BC93', 137)),
  pBlue: sv('0 0 200 130', tornPaper(200, 130, '#C8D7E6', 139)), pPink: sv('0 0 200 130', tornPaper(200, 130, '#F2CFC8', 149)),
  pYellow: sv('0 0 200 130', tornPaper(200, 130, '#F3E0A6', 151)), pTeal: sv('0 0 200 130', tornPaper(200, 130, '#C3DDD5', 157)),
  pGrid: sv('0 0 200 130', tornPaper(200, 130, '#FBF6EA', 163, lines(0, 200, 5, 8, 17, 'rgba(120,140,170,.3)', 0.4) + Array.from({ length: 26 }, (_, i) => `<path d="M${4 + i * 8} 0V130" stroke="rgba(120,140,170,.3)" stroke-width=".4"/>`).join('')))
});
Object.assign(DOODLES, VCUTS); Object.assign(CUTS, VCUTS); CUT_KEYS.push(...Object.keys(VCUTS));
// kích thước mặc định (pt) khi dán
export function doodleSize(k) {
  const d = DOODLES[k], v = d.vb.split(' ').map(Number), ar = v[2] / v[3], base = ar > 2.5 ? 150 : CUTS[k] ? 120 : 52;
  return ar > 2.5 ? [base, Math.round(base / ar)] : ar >= 1 ? [base, Math.round(base / ar)] : [Math.round(base * ar), base];
}
const DU = new Map();
export function doodleUrl(k) {
  let u = DU.get(k); if (u) return u; const d = DOODLES[k]; if (!d) return '';
  u = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.vb}" width="${d.vb.split(' ')[2] * 8}" height="${d.vb.split(' ')[3] * 8}">${d.body}</svg>`);
  DU.set(k, u); return u;
}
