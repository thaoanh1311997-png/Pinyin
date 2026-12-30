/* Sổ Mây · nét mực: nén điểm, vẽ nét (perfect-freehand), nắn hình, va chạm */
import { getStroke } from '../lib/freehand.mjs';

/* ---------- nén điểm thành chuỗi ngắn (để lưu + đồng bộ nhẹ) ---------- */
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const AI = {}; for (let i = 0; i < 64; i++) AI[AL[i]] = i;
function putV(out, n) { // số nguyên có dấu → zigzag → các khúc 5 bit
  let z = n < 0 ? -n * 2 - 1 : n * 2;
  while (z >= 32) { out.push(AL[32 + (z & 31)]); z = Math.floor(z / 32); }
  out.push(AL[z]);
}
/** P: mảng phẳng [x, y, p, x, y, p, …] (pt, áp lực 0–1) */
export function enc(P) {
  const out = []; let px = 0, py = 0, pp = 0;
  for (let i = 0; i < P.length; i += 3) {
    const x = Math.round(P[i] * 10), y = Math.round(P[i + 1] * 10), p = Math.round(P[i + 2] * 31);
    putV(out, x - px); putV(out, y - py); putV(out, p - pp); px = x; py = y; pp = p;
  }
  return out.join('');
}
export function dec(s) {
  const P = []; let i = 0, v = [0, 0, 0], k = 0;
  while (i < s.length) {
    let z = 0, m = 1, d;
    do { d = AI[s[i++]]; z += (d & 31) * m; m *= 32; } while (d >= 32 && i < s.length);
    const n = z & 1 ? -(z + 1) / 2 : z / 2;
    v[k] += n; P.push(k === 2 ? v[k] / 31 : v[k] / 10); k = (k + 1) % 3;
  }
  return P;
}

/* ---------- kiểu bút ---------- */
export const PENS = {
  pen: { name: 'Bút máy', thinning: 0.62, smoothing: 0.55, streamline: 0.45, taper: 0.15 },
  ball: { name: 'Bút bi', thinning: 0.18, smoothing: 0.6, streamline: 0.42, taper: 0 },
  brush: { name: 'Bút lông', thinning: 0.86, smoothing: 0.62, streamline: 0.5, taper: 0.4 }
};

/* v2 (2026-12-08): nét bám sát đầu bút hơn (streamline thấp) và ăn lực nhấn rõ hơn; nét cũ giữ nguyên cách vẽ */
const PENS2 = {
  pen: { thinning: 0.68, smoothing: 0.5, streamline: 0.24 },
  ball: { thinning: 0.3, smoothing: 0.5, streamline: 0.22 },
  brush: { thinning: 0.88, smoothing: 0.55, streamline: 0.28 }
};
/* v3 (2026-12-16, "chưa mượt như GoodNotes"): làm mượt vị trí điểm 2 chiều (không gây trễ như streamline) rồi mới dựng nét */
const PENS3 = {
  pen: { thinning: 0.46, smoothing: 0.7, streamline: 0.32, taper: 0 },
  ball: { thinning: 0.24, smoothing: 0.66, streamline: 0.32 },
  brush: { thinning: 0.8, smoothing: 0.66, streamline: 0.34 }
};
const GK = [1, 4, 6, 4, 1];
function smoothXY(pts, live) { // lọc Gauss 5 điểm, 2 lượt; giữ nguyên điểm đầu và cuối
  const n = pts.length; if (n < 5) return;
  for (let pass = 0; pass < 2; pass++) {
    const src = pts.map(p => [p[0], p[1]]);
    for (let i = 1; i < n - 1; i++) {
      let sx = 0, sy = 0, sw = 0;
      for (let k = -2; k <= 2; k++) { const j = i + k; if (j < 0 || j >= n) continue; const w = GK[k + 2]; sx += src[j][0] * w; sy += src[j][1] * w; sw += w; }
      pts[i][0] = sx / sw; pts[i][1] = sy / sw;
    }
  }
  // độ dày: lọc thêm để mép nét không gợn sóng ("rằn rằn")
  for (let pass = 0; pass < (live ? 0 : 3); pass++) {
    const pr = pts.map(p => p[2]);
    for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j < 0 || j >= n) continue; s += pr[j] * GK[k + 2]; w += GK[k + 2]; } pts[i][2] = s / w; }
  }
}
/** lấy lại điểm cách đều theo chiều dài nét: bỏ cụm điểm dày + rung nhỏ làm mép nét răng cưa */
function resample(pts, step) {
  const n = pts.length; if (n < 3) return pts;
  const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < n; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!d) continue;
    let t0 = 0;
    while (acc + d * (1 - t0) >= step) { const t = t0 + (step - acc) / d; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); t0 = t; acc = 0; }
    acc += d * (1 - t0);
  }
  const L = pts[n - 1], o = out[out.length - 1]; if (Math.hypot(L[0] - o[0], L[1] - o[1]) > step * 0.3) out.push(L); else out[out.length - 1] = L;
  return out;
}
function outline(it) {
  const P = it.P, pts = [], v2 = it.v >= 2, v3 = it.v >= 3, v4 = it.v >= 4;
  for (let i = 0; i < P.length; i += 3) pts.push([P[i], P[i + 1], P[i + 2]]);
  // v4: lúc đang viết và lúc nhấc bút vẽ y hệt nhau → nét không đổi dáng khi nhấc bút
  if (!it.sp) smoothPressure(pts, v2, v3, !!it.live || v4);
  if (v3 && !it.sp) capEnds(pts, it.w * 1.4);
  if (v3) smoothXY(pts, !!it.live && !v4);
  const src = v3 ? resample(pts, Math.max(0.5, it.w * 0.3)) : pts;
  const o = Object.assign({}, PENS[it.k] || PENS.ball, v3 ? PENS3[it.k] || PENS3.ball : v2 ? PENS2[it.k] || PENS2.ball : null);
  return getStroke(src, {
    size: it.w * (it.k === 'brush' ? 1.6 : it.k === 'pen' ? 1.25 : 1), thinning: it.th != null ? it.th : o.thinning, smoothing: o.smoothing, streamline: o.streamline,
    simulatePressure: !!it.sp, last: it.live ? false : true,
    start: { taper: it.w * (v3 ? 3 : 6) * (it.tp != null ? it.tp : o.taper), cap: true }, end: { taper: it.w * (v3 ? 5 : 9) * (it.tp != null ? it.tp : o.taper), cap: true }
  });
}
/** đầu/cuối nét: lúc bút đứng yên mà vẫn nhấn (dừng bút trước khi nhấc, hay nhấn rồi mới kéo) lực tăng lên
 *  làm đầu nét tròn to hơn thân → nhìn như dư 1 dấu chấm. Chỗ bút gần như không di chuyển thì không cho dày hơn đoạn ngay trước nó. */
function capEnds(pts, r) {
  const n = pts.length; if (n < 4) return;
  const fix = (from, step) => {
    const a = pts[from]; let j = from;
    while (j + step >= 0 && j + step < n && Math.hypot(pts[j][0] - a[0], pts[j][1] - a[1]) < r) j += step;
    if (j === from) return; const lim = pts[j][2];
    for (let i = from; i !== j; i += step) if (pts[i][2] > lim) pts[i][2] = lim;
  };
  fix(n - 1, -1); fix(0, 1);
}
/** lực nhấn bút: bỏ số 0 / nhiễu (Safari gửi 0 ở sự kiện gộp) rồi làm mượt 2 chiều để nét không bị lốm đốm */
function smoothPressure(pts, v2, v3, live) {
  const n = pts.length; if (n < 2) return;
  let last = 0;
  for (let i = 0; i < n; i++) if (pts[i][2] > 0.08) { last = pts[i][2]; break; }
  if (!last) { pts.forEach(p => { p[2] = 0.5; }); return; }
  for (let i = 0; i < n; i++) { if (pts[i][2] > 0.08) last = pts[i][2]; else pts[i][2] = last; }
  // trung vị 5 điểm: bỏ gai nhiễu đơn lẻ
  const raw = pts.map(p => p[2]), r = v2 && !v3 ? 1 : 2;
  for (let i = 0; i < n; i++) { const w = raw.slice(Math.max(0, i - r), i + r + 1).sort((a, b) => a - b); pts[i][2] = w[w.length >> 1]; }
  // làm mượt 2 chiều (v2 nhẹ tay hơn để nét đổi dày mỏng kịp theo lực nhấn)
  const k = v3 ? 0.18 : v2 ? 0.45 : 0.22;
  for (let i = 1; i < n; i++) pts[i][2] = pts[i - 1][2] + (pts[i][2] - pts[i - 1][2]) * k;
  // lượt ngược chỉ làm khi đã nhấc bút: lúc đang viết, làm ngược thì đuôi nét đổi dày mỏng liên tục (nhìn giật)
  if (!(v3 && live)) for (let i = n - 2; i >= 0; i--) pts[i][2] = pts[i + 1][2] + (pts[i][2] - pts[i + 1][2]) * k;
  // v2: nhấn nhẹ vẫn ra nét rõ (cong lực nhấn), dải dày mỏng rộng hơn; không để nét quá mảnh
  if (v2) for (let i = 0; i < n; i++) pts[i][2] = 0.16 + 0.84 * Math.pow(pts[i][2], 0.8);
  else for (let i = 0; i < n; i++) pts[i][2] = 0.28 + 0.72 * pts[i][2];
}
function polyPath(o) {
  const p = new Path2D(); const n = o.length;
  if (!n) return p;
  if (n < 4) { p.moveTo(o[0][0], o[0][1]); for (let i = 1; i < n; i++) p.lineTo(o[i][0], o[i][1]); p.closePath(); return p; }
  p.moveTo(o[0][0], o[0][1]);
  for (let i = 1; i < n; i++) { const a = o[i], b = o[(i + 1) % n]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  p.closePath(); return p;
}
function linePath(P) {
  const p = new Path2D(); p.moveTo(P[0], P[1]);
  if (P.length === 3) p.lineTo(P[0] + 0.01, P[1]);
  for (let i = 3; i < P.length; i += 3) p.lineTo(P[i], P[i + 1]);
  return p;
}
const PC = new WeakMap();
export function pathOf(it) {
  let p = PC.get(it); if (p) return p;
  let o = it.k === 'hl' || it.sh ? null : outline(it);
  // phòng hờ: nét v3 tính ra số lỗi (NaN) thì vẽ lại kiểu cũ để nét không bị mất
  if (o && it.v >= 3 && (!o.length || o.some(q => !isFinite(q[0]) || !isFinite(q[1])))) o = outline(Object.assign({}, it, { v: 2 }));
  p = o ? polyPath(o) : linePath(it.P);
  if (!it.live) PC.set(it, p);
  return p;
}
export function forget(it) { PC.delete(it); }

/** vẽ 1 nét lên ctx (toạ độ trang). dark = giấy tối (dạ quang không dùng multiply) */
const FC = new WeakMap();
function fillPath(it) { let p = FC.get(it); if (p) return p; p = linePath(it.P); p.closePath(); FC.set(it, p); return p; }
export function drawStroke(c, it, dark) {
  if (it.fl && it.P && it.P.length >= 9) { c.save(); c.fillStyle = it.fl; c.globalAlpha = 0.9; c.fill(fillPath(it)); c.restore(); } // tô kín hình
  if (it.k === 'hl') {
    c.save(); c.globalAlpha = 0.38; if (!dark) c.globalCompositeOperation = 'multiply';
    c.strokeStyle = it.c; c.lineWidth = it.w; c.lineCap = it.sq ? 'butt' : 'round'; c.lineJoin = 'round';
    c.stroke(pathOf(it)); c.restore(); return;
  }
  if (it.sh) { c.strokeStyle = it.c; c.lineWidth = it.w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(pathOf(it)); return; }
  c.fillStyle = it.c; c.fill(pathOf(it));
}

/* ---------- khung bao ---------- */
export function bboxP(P, pad = 0) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1]; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  return [x1 - pad, y1 - pad, x2 + pad, y2 + pad];
}

/* ---------- nắn hình (giữ bút ở cuối nét) ---------- */
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
function rdp(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
  let md = 0, mi = 0; const L = dist(ax, ay, bx, by) || 1e-6;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / L;
    if (d > md) { md = d; mi = i; }
  }
  if (md <= eps) return [pts[0], pts[pts.length - 1]];
  const a = rdp(pts.slice(0, mi + 1), eps), b = rdp(pts.slice(mi), eps);
  return a.slice(0, -1).concat(b);
}
function densify(pts, closed) {
  const out = [], seq = closed ? pts.concat([pts[0]]) : pts;
  for (let i = 0; i < seq.length - 1; i++) {
    const [ax, ay] = seq[i], [bx, by] = seq[i + 1], n = Math.max(1, Math.ceil(dist(ax, ay, bx, by) / 3));
    for (let k = 0; k < n; k++) out.push(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, 0.5);
  }
  const l = seq[seq.length - 1]; out.push(l[0], l[1], 0.5);
  return out;
}
/** trả về mảng điểm phẳng của hình chuẩn, hoặc null nếu không giống hình nào */
export function recognize(P) {
  const pts = []; for (let i = 0; i < P.length; i += 3) pts.push([P[i], P[i + 1]]);
  if (pts.length < 4) return null;
  const [x1, y1, x2, y2] = bboxP(P), bw = x2 - x1, bh = y2 - y1, size = Math.max(bw, bh);
  if (size < 12) return null;
  let len = 0; for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
  const s = pts[0], e = pts[pts.length - 1], gapSE = dist(s[0], s[1], e[0], e[1]);
  const closed = gapSE < Math.max(18, size * 0.22);
  if (!closed) {
    if (gapSE / len > 0.9) return densify([s, e], false); // đường thẳng
    const simp = rdp(pts, Math.max(4, size * 0.07));
    if (simp.length <= 4) { // gấp khúc / mũi tên đơn giản
      let ok = true;
      for (let i = 1; i < simp.length; i++) if (dist(simp[i - 1][0], simp[i - 1][1], simp[i][0], simp[i][1]) < size * 0.08) ok = false;
      if (ok) return densify(simp, false);
    }
    return null;
  }
  // khép kín: tròn / elip?
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = bw / 2, ry = bh / 2;
  let err = 0; for (const [px, py] of pts) err += Math.abs(Math.hypot((px - cx) / rx, (py - cy) / ry) - 1);
  err /= pts.length;
  const simp = rdp(pts.concat([pts[0]]), size * 0.09); simp.pop();
  let corners = simp.length;
  if (corners >= 3 && corners <= 4 && err > 0.09) {
    if (corners === 4) {
      // gần chữ nhật nằm ngang → chữ nhật thẳng
      let ax = true;
      for (let i = 0; i < 4; i++) { const a = simp[i], b = simp[(i + 1) % 4], ang = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0])) % (Math.PI / 2); if (Math.min(ang, Math.PI / 2 - ang) > 0.22) ax = false; }
      if (ax) return densify([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], true);
    }
    return densify(simp, true);
  }
  if (err < 0.2) {
    let rX = rx, rY = ry;
    if (Math.abs(rx - ry) / Math.max(rx, ry) < 0.14) rX = rY = (rx + ry) / 2;
    const out = [], n = Math.max(48, Math.round((rX + rY) * 0.8));
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2; out.push([cx + Math.cos(a) * rX, cy + Math.sin(a) * rY]); }
    return densify(out, false);
  }
  if (corners >= 3 && corners <= 6) return densify(simp, true);
  return null;
}

/* ---------- va chạm ---------- */
export function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
export function strokeHit(it, x, y, r) {
  const P = it.P, rr = r + it.w / 2;
  if (P.length === 3) return Math.hypot(P[0] - x, P[1] - y) <= rr;
  for (let i = 3; i < P.length; i += 3) if (segDist(x, y, P[i - 3], P[i - 2], P[i], P[i + 1]) <= rr) return true;
  return false;
}
/** tẩy từng phần: trả về các nét còn lại sau khi xoá các điểm trong bán kính r (null = không chạm) */
export function eraseSplit(it, x, y, r) {
  const P = it.P, rr = r + it.w * 0.35;
  let hit = false; const parts = []; let cur = [];
  for (let i = 0; i < P.length; i += 3) {
    let inside = Math.hypot(P[i] - x, P[i + 1] - y) <= rr;
    if (!inside && i >= 3) inside = segDist(x, y, P[i - 3], P[i - 2], P[i], P[i + 1]) <= rr * 0.6 && Math.hypot(P[i - 3] - x, P[i - 2] - y) <= rr * 1.4;
    if (inside) { hit = true; if (cur.length >= 6) parts.push(cur); cur = []; }
    else cur.push(P[i], P[i + 1], P[i + 2]);
  }
  if (!hit) return null;
  if (cur.length >= 6) parts.push(cur);
  return parts;
}
export function pointInPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
    const xi = poly[i], yi = poly[i + 1], xj = poly[j], yj = poly[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
