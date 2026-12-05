/* Sổ Mây · mẫu giấy và mẫu trang (vẽ bằng canvas, đơn vị = pt, A4 = 595 × 842) */
export const A4 = [595, 842];
export const FONT = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const PAPERS = {
  white: { name: 'Trắng', bg: '#ffffff', line: 'rgba(60,95,150,.26)', strong: 'rgba(60,95,150,.45)', ink: '#3b4252', soft: 'rgba(60,95,150,.07)', red: 'rgba(222,72,72,.45)' },
  cream: { name: 'Kem', bg: '#fbf5e6', line: 'rgba(140,110,60,.28)', strong: 'rgba(140,110,60,.5)', ink: '#4a3f2c', soft: 'rgba(160,120,50,.08)', red: 'rgba(205,80,60,.45)' },
  mint: { name: 'Xanh nhạt', bg: '#eef7f3', line: 'rgba(40,120,100,.26)', strong: 'rgba(40,120,100,.45)', ink: '#2c4a42', soft: 'rgba(40,120,100,.07)', red: 'rgba(222,72,72,.4)' },
  dark: { name: 'Tối', bg: '#23262d', line: 'rgba(255,255,255,.13)', strong: 'rgba(255,255,255,.28)', ink: '#d9dde6', soft: 'rgba(255,255,255,.05)', red: 'rgba(255,120,120,.4)' }
};

// màu nhấn của từng mẫu (nhẹ nhàng, không loè loẹt)
const ACC = { daily: '#f59e8b', weekly: '#7cc4a8', monthly: '#8fa8f0', todo: '#f4b860', habit: '#c49bf0', vocab: '#f08fa8', hanzi: '#f08fa8', budget: '#6cc3a0', journal: '#f3a6c0', flash: '#8fc6f0', exam: '#8fa8f0', cornell: '#8fa8f0' };

export const TPLS = [
  { id: 'blank', name: 'Trắng', g: 'basic' },
  { id: 'lined', name: 'Kẻ dòng', g: 'basic' },
  { id: 'narrow', name: 'Kẻ dòng hẹp', g: 'basic' },
  { id: 'twocol', name: 'Kẻ 2 cột', g: 'basic' },
  { id: 'grid', name: 'Ô vuông', g: 'basic' },
  { id: 'grid10', name: 'Ô vuông lớn', g: 'basic' },
  { id: 'dots', name: 'Chấm', g: 'basic' },
  { id: 'oli', name: 'Ô li', g: 'basic' },
  { id: 'iso', name: 'Chấm tam giác', g: 'basic' },
  { id: 'cornell', name: 'Cornell', g: 'basic' },
  { id: 'music', name: 'Khuông nhạc', g: 'basic' },
  { id: 'tian', name: 'Ô 田', g: 'zh' },
  { id: 'mi', name: 'Ô 米', g: 'zh' },
  { id: 'hui', name: 'Ô 回', g: 'zh' },
  { id: 'jiu', name: 'Ô 九宫', g: 'zh' },
  { id: 'fang', name: 'Ô trơn', g: 'zh' },
  { id: 'gao', name: 'Giấy viết văn 稿纸', g: 'zh' },
  { id: 'py4', name: 'Dòng pinyin', g: 'zh' },
  { id: 'hanzi', name: 'Luyện chữ + pinyin', g: 'zh' },
  { id: 'vocab', name: 'Từ vựng', g: 'zh' },
  { id: 'daily', name: 'Kế hoạch ngày', g: 'plan', dated: 'd' },
  { id: 'weekly', name: 'Kế hoạch tuần', g: 'plan', dated: 'w' },
  { id: 'monthly', name: 'Lịch tháng', g: 'plan', dated: 'm' },
  { id: 'todo', name: 'Việc cần làm', g: 'plan' },
  { id: 'habit', name: 'Thói quen', g: 'plan', dated: 'm' },
  { id: 'exam', name: 'Kế hoạch ôn thi', g: 'plan' },
  { id: 'budget', name: 'Chi tiêu', g: 'life', dated: 'm' },
  { id: 'journal', name: 'Nhật ký', g: 'life' },
  { id: 'flash', name: 'Thẻ ghi nhớ', g: 'life' }
];
export const GROUPS = [['basic', 'Giấy cơ bản'], ['zh', 'Tiếng Trung'], ['plan', 'Kế hoạch'], ['life', 'Đời sống']];
export const tplById = id => TPLS.find(t => t.id === id) || TPLS[0];

/* ---------- ngày tháng ---------- */
const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WD_S = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const p2 = n => String(n).padStart(2, '0');
export function parseD(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function fmtD(dt) { return dt.getFullYear() + '-' + p2(dt.getMonth() + 1) + '-' + p2(dt.getDate()); }
export function addDays(s, n) { const d = parseD(s); d.setDate(d.getDate() + n); return fmtD(d); }
export function addMonths(s, n) { const d = parseD(s); d.setDate(1); d.setMonth(d.getMonth() + n); return fmtD(d); }
export function mondayOf(s) { const d = parseD(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmtD(d); }
export function firstOfMonth(s) { const d = parseD(s); d.setDate(1); return fmtD(d); }
const dm = d => p2(d.getDate()) + '/' + p2(d.getMonth() + 1);
/** ngày kế tiếp khi thêm trang cùng mẫu (ngày +1, tuần +7, tháng +1) */
export function nextDate(tpl, d) {
  const t = tplById(tpl); if (!t.dated || !d) return d;
  return t.dated === 'd' ? addDays(d, 1) : t.dated === 'w' ? addDays(d, 7) : addMonths(d, 1);
}

/* ---------- tiện ích vẽ ---------- */
function L(c, x1, y1, x2, y2, col, w = 0.6, dash) {
  c.beginPath(); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []);
  c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
}
function R(c, x, y, w, h, col, lw = 0.7, r = 0, fill) {
  c.beginPath(); if (c.roundRect && r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
}
function T(c, s, x, y, size, col, weight = 600, align = 'left', base = 'alphabetic') {
  c.font = weight + ' ' + size + 'px ' + FONT; c.fillStyle = col; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y);
}
function tint(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
function header(c, P, w, title, acc, sub) {
  R(c, 36, 34, w - 72, 46, null, 0, 12, tint(acc, P === PAPERS.dark ? 0.22 : 0.18));
  c.beginPath(); c.fillStyle = acc; c.arc(58, 57, 5, 0, 7); c.fill();
  T(c, title, 72, 63, 19, P.ink, 700);
  if (sub) T(c, sub, w - 52, 62, 12, P.ink, 500, 'right');
}
function lines(c, P, x1, x2, y1, y2, gap) { for (let y = y1; y <= y2 + 0.1; y += gap) L(c, x1, y, x2, y, P.line); }
function checkRows(c, P, x1, x2, y1, n, gap, acc) {
  for (let i = 0; i < n; i++) {
    const y = y1 + i * gap;
    R(c, x1, y - 13, 11, 11, acc || P.strong, 0.9, 3);
    L(c, x1 + 18, y, x2, y, P.line);
  }
}
function tianCell(c, P, x, y, s, mi) {
  R(c, x, y, s, s, P.strong, 0.8);
  const d = [2.5, 2.5];
  if (mi === 'fang') return;
  if (mi === 'jiu') { for (let i = 1; i < 3; i++) { L(c, x + s * i / 3, y, x + s * i / 3, y + s, P.line, 0.5, d); L(c, x, y + s * i / 3, x + s, y + s * i / 3, P.line, 0.5, d); } return; }
  L(c, x + s / 2, y, x + s / 2, y + s, P.line, 0.55, d);
  L(c, x, y + s / 2, x + s, y + s / 2, P.line, 0.55, d);
  if (mi === 1 || mi === 'mi') { L(c, x, y, x + s, y + s, P.line, 0.5, d); L(c, x + s, y, x, y + s, P.line, 0.5, d); }
  if (mi === 'hui') R(c, x + s * 0.2, y + s * 0.2, s * 0.6, s * 0.6, P.line, 0.55);
}
function cells(c, P, w, h, kind) {
  const s = 48, cols = Math.floor((w - 50) / s), rows = Math.floor((h - 70) / (s + 8));
  const x0 = (w - cols * s) / 2, y0 = (h - rows * (s + 8) + 8) / 2;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) tianCell(c, P, x0 + k * s, y0 + r * (s + 8), s, kind);
}
function drop(c, x, y, r, col) {
  c.beginPath(); c.moveTo(x, y - r * 1.5);
  c.bezierCurveTo(x + r * 0.9, y - r * 0.4, x + r, y + r * 0.2, x + r, y + r * 0.35);
  c.arc(x, y + r * 0.35, r, 0, Math.PI); c.bezierCurveTo(x - r, y + r * 0.2, x - r * 0.9, y - r * 0.4, x, y - r * 1.5);
  c.strokeStyle = col; c.lineWidth = 0.9; c.stroke();
}
function face(c, x, y, r, col, mood) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = col; c.lineWidth = 0.9; c.stroke();
  c.beginPath(); c.fillStyle = col; c.arc(x - r * 0.35, y - r * 0.2, r * 0.1, 0, 7); c.arc(x + r * 0.35, y - r * 0.2, r * 0.1, 0, 7); c.fill();
  c.beginPath(); const k = (mood - 2) * 0.22; // 0 buồn … 4 vui
  c.moveTo(x - r * 0.45, y + r * 0.35 - k * r * 0.5);
  c.quadraticCurveTo(x, y + r * 0.35 + k * r * 1.1, x + r * 0.45, y + r * 0.35 - k * r * 0.5); c.stroke();
}

/* ---------- vẽ 1 trang (nền giấy + mẫu) ---------- */
export function drawPaper(c, pg) {
  const P = PAPERS[pg.paper] || PAPERS.white, w = pg.w, h = pg.h;
  c.fillStyle = P.bg; c.fillRect(0, 0, w, h);
  if (pg.bg) return; // trang PDF: chỉ nền trắng, nội dung PDF vẽ sau
  const f = DRAW[pg.tpl]; if (f) { c.save(); f(c, P, w, h, pg.opt || {}); c.restore(); }
}

const DRAW = {
  blank() {},
  lined(c, P, w, h) {
    lines(c, P, 0, w, 96, h - 30, 24);
    L(c, 64, 0, 64, h, P.red, 0.8);
  },
  grid(c, P, w, h) {
    const s = 14.17; // 5 mm
    for (let x = s; x < w; x += s) L(c, x, 0, x, h, P.line, 0.45);
    for (let y = s; y < h; y += s) L(c, 0, y, w, y, P.line, 0.45);
  },
  grid10(c, P, w, h) {
    const s = 28.35; // 10 mm
    for (let x = s, i = 1; x < w; x += s, i++) L(c, x, 0, x, h, i % 5 ? P.line : P.strong, i % 5 ? 0.45 : 0.6);
    for (let y = s, i = 1; y < h; y += s, i++) L(c, 0, y, w, y, i % 5 ? P.line : P.strong, i % 5 ? 0.45 : 0.6);
  },
  narrow(c, P, w, h) {
    lines(c, P, 0, w, 80, h - 24, 18);
    L(c, 54, 0, 54, h, P.red, 0.8);
  },
  twocol(c, P, w, h) {
    lines(c, P, 30, w / 2 - 12, 80, h - 30, 24);
    lines(c, P, w / 2 + 12, w - 30, 80, h - 30, 24);
    L(c, w / 2, 60, w / 2, h - 30, P.strong, 0.8);
  },
  iso(c, P, w, h) {
    const s = 16, dy = s * Math.sqrt(3) / 2; c.fillStyle = P.strong;
    for (let y = dy, r = 0; y < h; y += dy, r++) for (let x = (r % 2 ? s / 2 : 0) + s / 2; x < w; x += s) { c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); }
  },
  music(c, P, w, h) {
    const g = 7, staff = g * 4, gap = 40, x1 = 40, x2 = w - 40;
    for (let y = 70; y + staff < h - 30; y += staff + gap) {
      for (let i = 0; i < 5; i++) L(c, x1, y + i * g, x2, y + i * g, P.strong, 0.55);
      L(c, x1, y, x1, y + staff, P.strong, 0.7); L(c, x2, y, x2, y + staff, P.strong, 0.7);
    }
  },
  dots(c, P, w, h) {
    const s = 14.17; c.fillStyle = P.strong;
    for (let y = s; y < h; y += s) for (let x = s; x < w; x += s) { c.beginPath(); c.arc(x, y, 0.85, 0, 7); c.fill(); }
  },
  oli(c, P, w, h) { // vở 4 ô li: ô lớn 8 mm, mỗi ô chia 4 dòng 2 mm
    const S = 22.68, s = S / 4, left = 2 * S + 6;
    for (let y = S * 2, i = 0; y < h - 10; y += s, i++) L(c, 0, y, w, y, i % 4 ? P.line : P.strong, i % 4 ? 0.35 : 0.65);
    for (let x = left; x < w; x += S) L(c, x, S * 2, x, h, P.line, 0.4);
    L(c, left - 6, 0, left - 6, h, P.red, 0.9);
  },
  cornell(c, P, w, h) {
    const top = 92, cue = 170, sum = h - 150;
    T(c, 'Chủ đề:', 36, 46, 11, P.ink, 600); L(c, 82, 48, w - 200, 48, P.line, 0.7);
    T(c, 'Ngày:', w - 186, 46, 11, P.ink, 600); L(c, w - 150, 48, w - 36, 48, P.line, 0.7);
    L(c, 0, top - 18, w, top - 18, P.strong, 1);
    T(c, 'GỢI Ý · CÂU HỎI', 22, top + 2, 8.5, P.strong, 700);
    T(c, 'GHI CHÉP', cue + 18, top + 2, 8.5, P.strong, 700);
    lines(c, P, cue + 14, w - 22, top + 30, sum - 20, 24);
    L(c, cue, top - 18, cue, sum, P.strong, 1);
    L(c, 0, sum, w, sum, P.strong, 1);
    T(c, 'TÓM TẮT', 22, sum + 22, 8.5, P.strong, 700);
    lines(c, P, 22, w - 22, sum + 48, h - 24, 24);
  },
  tian(c, P, w, h) { cells(c, P, w, h, 0); },
  mi(c, P, w, h) { cells(c, P, w, h, 'mi'); },
  hui(c, P, w, h) { cells(c, P, w, h, 'hui'); },
  jiu(c, P, w, h) { cells(c, P, w, h, 'jiu'); },
  fang(c, P, w, h) { cells(c, P, w, h, 'fang'); },
  gao(c, P, w, h) { // 稿纸: 20 ô mỗi hàng, giữa các hàng có khe nhỏ
    const n = 20, s = (w - 60) / n, gap = 7, rows = Math.floor((h - 80) / (s + gap));
    const x0 = 30, y0 = (h - rows * (s + gap) + gap) / 2 + 4;
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * (s + gap);
      R(c, x0, y, n * s, s, P.red, 0.8);
      for (let k = 1; k < n; k++) L(c, x0 + k * s, y, x0 + k * s, y + s, P.red, 0.5);
    }
    T(c, n + ' × ' + rows + ' = ' + n * rows, w - 30, h - 16, 7.5, P.strong, 600, 'right');
  },
  py4(c, P, w, h) { // 4 dòng kẻ pinyin, dòng giữa đậm nhạt
    const g = 8, block = g * 3, gap = 22, x1 = 40, x2 = w - 40;
    for (let y = 60; y + block < h - 30; y += block + gap)
      for (let i = 0; i < 4; i++) L(c, x1, y + i * g, x2, y + i * g, i === 2 ? P.red : P.line, i === 2 ? 0.6 : 0.5);
  },
  hanzi(c, P, w, h) { // mỗi hàng: 4 dòng pinyin + 1 hàng ô 田, ô đầu là chữ mẫu
    const s = 46, cols = Math.floor((w - 60) / s), x0 = (w - cols * s) / 2, rowH = s + 30;
    const rows = Math.floor((h - 70) / rowH), y0 = (h - rows * rowH) / 2 + 6;
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * rowH;
      for (let i = 0; i < 4; i++) L(c, x0, y + i * 6, x0 + cols * s, y + i * 6, i === 1 || i === 2 ? P.line : P.strong, i === 1 || i === 2 ? 0.35 : 0.5, i === 1 || i === 2 ? [2, 2] : null);
      for (let k = 0; k < cols; k++) {
        if (k === 0) R(c, x0, y + 24, s, s, null, 0, 0, tint(ACC.hanzi, 0.12));
        tianCell(c, P, x0 + k * s, y + 24, s);
      }
    }
  },
  vocab(c, P, w, h) {
    header(c, P, w, 'Từ vựng', ACC.vocab, 'Bài: ________');
    const x = 36, W = w - 72, top = 100, rh = 44, cols = [0, 92, 190, 350, W];
    const heads = ['Chữ Hán', 'Pinyin', 'Nghĩa', 'Ví dụ'];
    R(c, x, top, W, 26, null, 0, 6, tint(ACC.vocab, 0.16));
    heads.forEach((s, i) => T(c, s, x + cols[i] + (cols[i + 1] - cols[i]) / 2, top + 17, 10, P.ink, 700, 'center'));
    const n = Math.floor((h - top - 50) / rh);
    for (let i = 0; i < n; i++) {
      const y = top + 26 + i * rh;
      tianCell(c, P, x + 8, y + 5, 37); tianCell(c, P, x + 45, y + 5, 37);
      L(c, x, y + rh, x + W, y + rh, P.line, 0.6);
    }
    for (let i = 1; i < cols.length - 1; i++) L(c, x + cols[i], top + 26, x + cols[i], top + 26 + n * rh, P.line, 0.6);
  },
  daily(c, P, w, h, o) {
    const acc = ACC.daily, d = o.d && parseD(o.d);
    header(c, P, w, d ? WD[d.getDay()] + ', ' + dm(d) + '/' + d.getFullYear() : 'Ngày ___ / ___ / ______', acc);
    if (!d) WD_S.forEach((s, i) => { const cx = w - 52 - (6 - i) * 24; c.beginPath(); c.arc(cx, 57, 9.5, 0, 7); c.strokeStyle = P.strong; c.lineWidth = 0.7; c.stroke(); T(c, s, cx, 60.5, 8, P.ink, 600, 'center'); });
    // cột trái: lịch trình
    const top = 104, lx = 36, lw = 230;
    T(c, 'LỊCH TRÌNH', lx, top, 9, acc, 800);
    const hrs = 17, rh = (h - 160 - top) / hrs;
    for (let i = 0; i < hrs; i++) {
      const y = top + 14 + i * rh;
      T(c, p2(6 + i) + ':00', lx, y + 13, 9, P.ink, 500);
      L(c, lx + 40, y + rh, lx + lw, y + rh, P.line, 0.6);
      L(c, lx + 40, y + rh / 2, lx + lw, y + rh / 2, P.line, 0.35, [1.5, 3]);
    }
    // cột phải
    const rx = 290, rw = w - 36 - rx;
    T(c, '3 VIỆC QUAN TRỌNG', rx, top, 9, acc, 800);
    for (let i = 0; i < 3; i++) { R(c, rx, top + 12 + i * 34, rw, 28, P.line, 0.7, 7); T(c, String(i + 1), rx + 12, top + 31 + i * 34, 11, acc, 800, 'center'); }
    let y = top + 132;
    T(c, 'VIỆC CẦN LÀM', rx, y, 9, acc, 800);
    checkRows(c, P, rx, rx + rw, y + 30, 9, 26);
    y += 30 + 9 * 26 + 6;
    T(c, 'GHI CHÚ', rx, y, 9, acc, 800);
    lines(c, P, rx, rx + rw, y + 24, h - 150, 24);
    // dưới: uống nước + tâm trạng
    const by = h - 112;
    R(c, 36, by, w - 72, 76, null, 0, 12, tint(acc, 0.1));
    T(c, 'UỐNG NƯỚC', 54, by + 24, 9, acc, 800);
    for (let i = 0; i < 8; i++) drop(c, 62 + i * 26, by + 50, 6.5, P.strong);
    T(c, 'TÂM TRẠNG', 330, by + 24, 9, acc, 800);
    for (let i = 0; i < 5; i++) face(c, 342 + i * 40, by + 50, 12, P.strong, 4 - i);
  },
  weekly(c, P, w, h, o) {
    const acc = ACC.weekly, d0 = o.d && parseD(o.d);
    let title = 'Tuần ___________';
    if (d0) { const e = new Date(d0); e.setDate(e.getDate() + 6); title = 'Tuần ' + dm(d0) + ' – ' + dm(e) + '/' + e.getFullYear(); }
    header(c, P, w, title, acc);
    const x0 = 36, y0 = 96, gw = (w - 72 - 14) / 2, gh = (h - y0 - 30 - 3 * 12) / 4;
    for (let i = 0; i < 8; i++) {
      const col = i % 2, row = i >> 1, x = x0 + col * (gw + 14), y = y0 + row * (gh + 12);
      R(c, x, y, gw, gh, P.line, 0.8, 10);
      let lab = 'Ghi chú · Mục tiêu tuần';
      if (i < 7) { const dd = d0 && new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i); lab = WD[(i + 1) % 7] + (dd ? '  ' + dm(dd) : ''); }
      R(c, x, y, gw, 24, null, 0, [10, 10, 0, 0], tint(i < 7 ? acc : ACC.todo, 0.18));
      T(c, lab, x + 12, y + 16, 10.5, P.ink, 700);
      if (i < 7) lines(c, P, x + 12, x + gw - 12, y + 46, y + gh - 8, 21);
      else checkRows(c, P, x + 12, x + gw - 12, y + 48, Math.floor((gh - 40) / 21), 21);
    }
  },
  monthly(c, P, w, h, o) {
    const acc = ACC.monthly, d = o.d && parseD(o.d);
    header(c, P, w, d ? 'Tháng ' + (d.getMonth() + 1) + ' · ' + d.getFullYear() : 'Tháng ____  ·  Năm ______', acc);
    const x0 = 36, y0 = 98, W = w - 72, cw = W / 7, ch = 74;
    WD_S.forEach((s, i) => T(c, s, x0 + i * cw + cw / 2, y0 + 12, 10, i > 4 ? acc : P.ink, 700, 'center'));
    const gy = y0 + 22;
    let start = 0, days = 0;
    if (d) { start = (new Date(d.getFullYear(), d.getMonth(), 1).getDay() + 6) % 7; days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
    const rows = d ? Math.ceil((start + days) / 7) : 6, chh = d ? Math.min(ch * 6 / rows, 88) : ch;
    for (let r = 0; r < rows; r++) for (let k = 0; k < 7; k++) {
      const x = x0 + k * cw, y = gy + r * chh, n = r * 7 + k - start + 1;
      R(c, x, y, cw, chh, P.line, 0.6, 0, k > 4 ? tint(acc, 0.07) : null);
      if (d && n >= 1 && n <= days) {
        T(c, String(n), x + 7, y + 15, 10.5, k > 4 ? acc : P.ink, 700);
        const t = new Date(); if (t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth() && t.getDate() === n) { c.beginPath(); c.arc(x + cw - 10, y + 11, 3, 0, 7); c.fillStyle = acc; c.fill(); }
      }
    }
    const by = gy + rows * chh + 22;
    T(c, 'MỤC TIÊU THÁNG', x0, by, 9, acc, 800);
    T(c, 'GHI CHÚ', x0 + W / 2 + 10, by, 9, acc, 800);
    checkRows(c, P, x0, x0 + W / 2 - 14, by + 28, Math.floor((h - 40 - by) / 24), 24);
    lines(c, P, x0 + W / 2 + 10, x0 + W, by + 24, h - 40, 24);
  },
  todo(c, P, w, h) {
    const acc = ACC.todo;
    header(c, P, w, 'Việc cần làm', acc, 'Ngày ___ / ___');
    T(c, 'ƯU TIÊN', 36, 108, 9, acc, 800);
    for (let i = 0; i < 3; i++) { R(c, 36 + i * ((w - 72 + 12) / 3), 116, (w - 72 - 24) / 3, 54, null, 0, 10, tint(acc, 0.15)); }
    T(c, 'DANH SÁCH', 36, 198, 9, acc, 800);
    const n = Math.floor((h - 230) / 27);
    checkRows(c, P, 36, w - 36, 230, n, 27, acc);
  },
  habit(c, P, w, h, o) {
    const acc = ACC.habit, d = o.d && parseD(o.d);
    const days = d ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() : 31;
    header(c, P, w, 'Theo dõi thói quen', acc, d ? 'Tháng ' + (d.getMonth() + 1) + '/' + d.getFullYear() : 'Tháng ____');
    const x0 = 36, nameW = 118, y0 = 100, cw = (w - 72 - nameW) / 31, rh = 30;
    T(c, 'Thói quen', x0, y0 + 14, 9.5, P.ink, 700);
    for (let i = 0; i < days; i++) T(c, String(i + 1), x0 + nameW + i * cw + cw / 2, y0 + 14, 7, P.ink, 600, 'center');
    const rows = Math.floor((h - y0 - 40) / rh) - 1;
    for (let r = 0; r < rows; r++) {
      const y = y0 + 22 + r * rh;
      if (r % 2 === 0) R(c, x0, y, w - 72, rh, null, 0, 6, tint(acc, 0.08));
      for (let i = 0; i < days; i++) { c.beginPath(); c.arc(x0 + nameW + i * cw + cw / 2, y + rh / 2, Math.min(cw * 0.36, 5.4), 0, 7); c.strokeStyle = P.line; c.lineWidth = 0.7; c.stroke(); }
    }
  },
  exam(c, P, w, h) {
    const acc = ACC.exam;
    header(c, P, w, 'Kế hoạch ôn thi', acc, 'Học kỳ ______');
    const x = 36, W = w - 72, top = 100, cols = [0, 120, 200, W - 46, W], rh = 38;
    R(c, x, top, W, 26, null, 0, 6, tint(acc, 0.16));
    ['Môn thi', 'Ngày thi', 'Nội dung cần ôn', 'Xong'].forEach((s, i) => T(c, s, x + cols[i] + (cols[i + 1] - cols[i]) / 2, top + 17, 10, P.ink, 700, 'center'));
    const n = 8;
    for (let i = 0; i < n; i++) {
      const y = top + 26 + i * rh; L(c, x, y + rh, x + W, y + rh, P.line, 0.6);
      R(c, x + W - 29, y + rh / 2 - 6, 12, 12, acc, 0.9, 3);
    }
    for (let i = 1; i < cols.length - 1; i++) L(c, x + cols[i], top + 26, x + cols[i], top + 26 + n * rh, P.line, 0.6);
    const y2 = top + 26 + n * rh + 34;
    T(c, 'LỊCH ÔN TỪNG NGÀY', x, y2, 9, acc, 800);
    const cw = W / 7;
    for (let i = 0; i < 14; i++) {
      const cx = x + (i % 7) * cw, cy = y2 + 12 + Math.floor(i / 7) * 92;
      R(c, cx + 2, cy, cw - 4, 84, P.line, 0.7, 8);
      T(c, '___/___', cx + cw / 2, cy + 16, 8.5, P.strong, 600, 'center');
    }
    const y3 = y2 + 12 + 2 * 92 + 26;
    T(c, 'GHI NHỚ', x, y3, 9, acc, 800);
    lines(c, P, x, x + W, y3 + 24, h - 36, 24);
  },
  budget(c, P, w, h, o) {
    const acc = ACC.budget, d = o.d && parseD(o.d);
    header(c, P, w, 'Chi tiêu', acc, d ? 'Tháng ' + (d.getMonth() + 1) + '/' + d.getFullYear() : 'Tháng ____');
    const x = 36, W = w - 72;
    ['Thu nhập', 'Ngân sách', 'Còn lại'].forEach((s, i) => { const bw = (W - 24) / 3, bx = x + i * (bw + 12); R(c, bx, 96, bw, 50, null, 0, 10, tint(acc, 0.14)); T(c, s.toUpperCase(), bx + 12, 113, 8.5, acc, 800); });
    const top = 166, cols = [0, 58, W - 180, W - 90, W], rh = 25;
    R(c, x, top, W, 26, null, 0, 6, tint(acc, 0.16));
    ['Ngày', 'Nội dung', 'Thu', 'Chi'].forEach((s, i) => T(c, s, x + cols[i] + (cols[i + 1] - cols[i]) / 2, top + 17, 10, P.ink, 700, 'center'));
    const n = Math.floor((h - top - 26 - 70) / rh);
    for (let i = 0; i < n; i++) L(c, x, top + 26 + (i + 1) * rh, x + W, top + 26 + (i + 1) * rh, P.line, 0.55);
    for (let i = 1; i < cols.length - 1; i++) L(c, x + cols[i], top + 26, x + cols[i], top + 26 + n * rh, P.line, 0.6);
    const ty = top + 26 + n * rh + 10;
    R(c, x, ty, W, 30, null, 0, 8, tint(acc, 0.14));
    T(c, 'TỔNG', x + 14, ty + 19, 9.5, P.ink, 800);
    L(c, x + cols[2], ty + 4, x + cols[2], ty + 26, P.line, 0.6); L(c, x + cols[3], ty + 4, x + cols[3], ty + 26, P.line, 0.6);
  },
  journal(c, P, w, h) {
    const acc = ACC.journal;
    header(c, P, w, 'Nhật ký', acc, 'Ngày ___ / ___ / ______');
    T(c, 'THỜI TIẾT', 36, 110, 9, acc, 800);
    const wx = 36, wy = 132;
    // nắng
    c.strokeStyle = P.strong; c.lineWidth = 0.9; c.beginPath(); c.arc(wx + 12, wy, 6, 0, 7); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(c, wx + 12 + Math.cos(a) * 9, wy + Math.sin(a) * 9, wx + 12 + Math.cos(a) * 12, wy + Math.sin(a) * 12, P.strong, 0.9); }
    // mây
    const cl = (x, y) => { c.beginPath(); c.arc(x - 5, y + 2, 5, Math.PI * 0.5, Math.PI * 1.5); c.arc(x + 1, y - 3, 6.5, Math.PI, Math.PI * 1.95); c.arc(x + 7, y + 2, 5, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); c.stroke(); };
    cl(wx + 52, wy);
    cl(wx + 92, wy - 3); for (let i = 0; i < 3; i++) L(c, wx + 86 + i * 6, wy + 8, wx + 84 + i * 6, wy + 13, P.strong, 0.9);
    T(c, 'TÂM TRẠNG', 300, 110, 9, acc, 800);
    for (let i = 0; i < 5; i++) face(c, 312 + i * 38, 132, 12, P.strong, 4 - i);
    T(c, 'HÔM NAY MÌNH BIẾT ƠN', 36, 178, 9, acc, 800);
    for (let i = 0; i < 3; i++) { T(c, (i + 1) + '.', 36, 204 + i * 26, 10, acc, 700); L(c, 52, 206 + i * 26, w - 36, 206 + i * 26, P.line, 0.6); }
    R(c, 36, 286, w - 72, h - 286 - 36, null, 0, 12, tint(acc, 0.06));
    lines(c, P, 50, w - 50, 316, h - 50, 24);
  },
  flash(c, P, w, h) {
    const cols = 2, rows = 4, m = 30, g = 0, cw = (w - 2 * m) / cols, chh = (h - 2 * m) / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = m + k * cw, y = m + r * chh;
      R(c, x + 8, y + 8, cw - 16, chh - 16, P.line, 0.9, 14, tint(ACC.flash, 0.07));
      c.beginPath(); c.fillStyle = tint(ACC.flash, 0.6); c.arc(x + 24, y + 24, 4, 0, 7); c.fill();
    }
    for (let k = 1; k < cols; k++) L(c, m + k * cw, 10, m + k * cw, h - 10, P.line, 0.5, [4, 4]);
    for (let r = 1; r < rows; r++) L(c, 10, m + r * chh, w - 10, m + r * chh, P.line, 0.5, [4, 4]);
    void g;
  }
};

/* ---------- sổ mẫu có sẵn ---------- */
export const STARTERS = [
  { id: 'plan12', name: 'Sổ kế hoạch 12 tháng', ico: '📅', cover: 6, make: t => { const m = firstOfMonth(t), out = []; for (let i = 0; i < 12; i++) { const d = addMonths(m, i); out.push({ tpl: 'monthly', opt: { d } }, { tpl: 'habit', opt: { d } }); } return out; } },
  { id: 'week', name: 'Kế hoạch tuần', ico: '🗓️', cover: 2, make: t => { const m = mondayOf(t); return Array.from({ length: 8 }, (_, i) => ({ tpl: 'weekly', opt: { d: addDays(m, 7 * i) } })); } },
  { id: 'day', name: 'Kế hoạch ngày', ico: '☀️', cover: 4, make: t => Array.from({ length: 7 }, (_, i) => ({ tpl: 'daily', opt: { d: addDays(t, i) } })) },
  { id: 'todo', name: 'Việc cần làm', ico: '✅', cover: 3, make: () => Array.from({ length: 5 }, () => ({ tpl: 'todo' })) },
  { id: 'vocab', name: 'Sổ từ vựng tiếng Trung', ico: '🀄', cover: 1, make: () => Array.from({ length: 10 }, () => ({ tpl: 'vocab' })) },
  { id: 'hanzi', name: 'Luyện viết chữ Hán', ico: '✍️', cover: 7, make: () => Array.from({ length: 10 }, () => ({ tpl: 'hanzi' })) },
  { id: 'exam', name: 'Sổ ôn thi', ico: '🎓', cover: 0, make: () => [{ tpl: 'exam' }].concat(Array.from({ length: 10 }, () => ({ tpl: 'cornell' }))) },
  { id: 'oli', name: 'Vở ô li', ico: '📒', cover: 5, make: () => Array.from({ length: 20 }, () => ({ tpl: 'oli' })) },
  { id: 'budget', name: 'Sổ chi tiêu', ico: '💰', cover: 9, make: t => { const m = firstOfMonth(t); return Array.from({ length: 12 }, (_, i) => ({ tpl: 'budget', opt: { d: addMonths(m, i) } })); } },
  { id: 'journal', name: 'Nhật ký', ico: '💖', cover: 8, make: () => Array.from({ length: 30 }, () => ({ tpl: 'journal', paper: 'cream' })) },
  { id: 'flash', name: 'Thẻ ghi nhớ', ico: '🃏', cover: 10, make: () => Array.from({ length: 5 }, () => ({ tpl: 'flash' })) },
  { id: 'cornell', name: 'Ghi chép bài giảng', ico: '🎧', cover: 11, make: () => Array.from({ length: 10 }, () => ({ tpl: 'cornell' })) }
];

/* ---------- trang luyện chữ Hán (tạo từ ws.js, toạ độ mm, khổ 210×297) ---------- */
const WS_F = { h: '"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif', u: FONT, t: 'Nunito,' + FONT };
const WSP = new Map();
function wsPath(d) { let p = WSP.get(d); if (!p) { p = new Path2D(d); if (WSP.size > 4000) WSP.clear(); WSP.set(d, p); } return p; }
DRAW.ws = (c, P, w, h, o) => {
  const k = w / 210, sd = o.sd || {};
  c.scale(k, k); c.lineCap = 'butt';
  for (const it of o.ws || []) {
    const t = it[0];
    c.save();
    if (t === 'r' || t === 'l') {
      c.strokeStyle = it[5]; c.lineWidth = it[6]; c.globalAlpha = it[7] == null ? 1 : it[7];
      if (it[8]) c.setLineDash([0.75, 0.6]);
      c.beginPath();
      if (t === 'r') c.rect(it[1], it[2], it[3], it[4]); else { c.moveTo(it[1], it[2]); c.lineTo(it[3], it[4]); }
      c.stroke();
    } else if (t === 't') {
      c.fillStyle = it[7]; c.font = it[5] + ' ' + it[4] + 'px ' + (WS_F[it[6]] || FONT);
      c.textAlign = it[8] === 'e' ? 'right' : it[8] === 'm' ? 'center' : 'left'; c.textBaseline = 'alphabetic';
      c.fillText(it[3], it[1], it[2]);
    } else if (t === 'z') {
      const [, x, y, s, ch, a, model, cell, upto] = it, d = sd[ch];
      if (!d) {
        if (upto < 0) { c.fillStyle = model ? '#1F1F1F' : '#777'; c.globalAlpha = a; c.font = '500 ' + (s * 0.78) + 'px ' + WS_F.h; c.textAlign = 'center'; c.fillText(ch, x + s / 2, y + s * 0.79); }
      } else {
        const pad = cell ? s * 0.085 : s * 0.07, q = (s - 2 * pad) / 1024;
        c.translate(x + pad, y + pad); c.scale(q, -q); c.translate(0, -900);
        if (upto >= 0) { c.fillStyle = '#3C3C3C'; for (let i = 0; i < upto; i++) c.fill(wsPath(d[i])); c.fillStyle = '#E5484D'; c.fill(wsPath(d[upto])); }
        else { c.fillStyle = model ? '#1F1F1F' : '#6F6F6F'; c.globalAlpha = a; c.fill(wsPath(d.join(' '))); }
      }
    }
    c.restore();
  }
};

/** đăng ký thêm kiểu trang vẽ riêng (vd. trang luyện chữ tạo tự động) */
export function addDraw(id, f) { DRAW[id] = f; }
