/* Sổ Mây · nhãn dán nhiều kiểu, hình vẽ trang trí, trang mẫu trang trí học ngoại ngữ (kiểu bullet journal) */
import { DRAW as D } from './covers.js';

/* ---------- phông chữ ---------- */
const NU = '"Nunito","Noto Sans SC","PingFang SC",sans-serif';
export const SCRIPT = '"Dancing Script","Ma Shan Zheng","Noto Sans SC",cursive';
const BRUSH = '"Pacifico","Ma Shan Zheng","Noto Sans SC",cursive';
export const HAND = '"Patrick Hand","Noto Sans SC","PingFang SC",cursive';
const ZH = '"Ma Shan Zheng","Dancing Script","Noto Sans SC",serif';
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
    if (it.t === 'k' && it.lb) { const s = ST[it.st || 'pill']; if (s) ps.push(want(s.f(20), it.lb)); }
    if (it.t === 'x' && it.ff === 'hand') ps.push(want('20px ' + HAND, it.v || ''));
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
  seal: { n: 'Ấn triện', tx: '汉语', c: '#D92B3A', f: h => `${h * 0.5}px ${ZH}`, pad: 0.3 }
};
export const ST_KEYS = Object.keys(ST);
let mc = null;
/** chiều rộng nhãn theo chữ */
export function labelW(st, text, h) {
  const s = ST[st] || ST.pill; if (!mc) mc = document.createElement('canvas').getContext('2d');
  mc.font = s.f(h); const tw = mc.measureText(text || ' ').width;
  let w = tw + h * s.pad * 2 + h * (s.ex || 0);
  if (st === 'stamp') w = Math.max(h * 1.5, tw + h * 0.8);
  if (st === 'seal') w = Math.max(h, tw + h * 0.5);
  return Math.round(Math.max(w, h * 1.2));
}
export function labelH(st) { return st === 'stamp' ? 46 : st === 'seal' ? 40 : st === 'bubble' || st === 'cloud' || st === 'note' ? 40 : st === 'script' || st === 'line' ? 40 : st === 'ribbon' || st === 'scroll' ? 38 : 32; }

function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } }
function txt(c, s, x, y, mw, col, font, align = 'center') { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y, Math.max(4, mw)); }
function sparkle(c, x, y, r, col) { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fillStyle = col; c.fill(); }

/** vẽ nhãn (đồ vật 'k' có lb) */
export function drawLabel(c, it) {
  const st = ST[it.st] ? it.st : 'pill', S = ST[st], { x, y, w, h } = it, col = it.c || S.c, t = it.lb || '';
  const font = S.f(h); want(font, t);
  const cx = x + w / 2, cy = y + h / 2, lw = Math.max(0.8, h * 0.045);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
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
// kích thước mặc định (pt) khi dán
export function doodleSize(k) {
  const d = DOODLES[k], v = d.vb.split(' ').map(Number), ar = v[2] / v[3], base = ar > 2.5 ? 150 : 52;
  return ar > 2.5 ? [base, Math.round(base / ar)] : ar >= 1 ? [base, Math.round(base / ar)] : [Math.round(base * ar), base];
}
const DU = new Map();
export function doodleUrl(k) {
  let u = DU.get(k); if (u) return u; const d = DOODLES[k]; if (!d) return '';
  u = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.vb}" width="${d.vb.split(' ')[2] * 8}" height="${d.vb.split(' ')[3] * 8}">${d.body}</svg>`);
  DU.set(k, u); return u;
}
