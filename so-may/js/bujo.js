/* Sổ Mây · trang mẫu trang trí học ngoại ngữ (kiểu bullet journal): tiêu đề chữ uốn, nhãn, hình vẽ — mọi thứ đều kéo/sửa/xoá được */
import { ST, labelW, labelH, want, doodleSize, fontFor } from './deco.js';
import { vstkSrc, vstkSize } from './stk.js';
import { textH, TFONT } from './render.js';

const PW = 595, PH = 842;
let n = 0; const id = () => 'bj' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
const GRAY = '#CBD3E6', INK = '#3B4766';
const BR = '#8A6A45', LN = 'rgba(138,106,69,.45)', INKV = '#4A3F2C', SAGE = '#6E7A4A';
// nhãn: cx = tâm ngang (hoặc x trái nếu left)
const VPAL = ['#E9C46A', '#E8A39A', '#9FCFC2', '#B7CBE0', '#D9B27C']; let vi = 0;
function L(st, lb, cx, y, o = {}) {
  if ((st === 'torn' || st === 'tornk') && !o.c) o = Object.assign({}, o, { c: VPAL[vi++ % VPAL.length], h: Math.max(o.h || 0, 38) });
  const h = o.h || labelH(st), w = o.w || labelW(st, lb, h);
  return { id: id(), t: 'k', st, lb, c: o.c || ST[st].c, x: o.left ? cx : cx - w / 2, y, w, h };
}
// chữ đánh máy (hand = phông viết tay)
function T(v, x, y, w, s, o = {}) { const it = { id: id(), t: 'x', x, y, w, s, c: o.c || INK, b: o.b || undefined, ff: o.hand ? 'hand' : undefined, al: o.al || undefined, v }; if (o.hr && o.hr.length) it.hr = o.hr; return it; }
// câu trọng tâm: s = [[đoạn chữ, 1 = cấu trúc tô đỏ]] → chữ liền + các đoạn tô đỏ (tính theo ký tự, có tiền tố số câu)
function ctZ(s, pre = '') { let v = pre; const hr = []; (s || []).forEach(([t, r]) => { if (r) hr.push([v.length, v.length + t.length]); v += t; }); return { v, hr }; }
// hình vẽ trang trí
function K(k, cx, cy, sc = 1) { const [w, h] = doodleSize(k); return { id: id(), t: 'k', src: 'deco:' + k, x: cx - w * sc / 2, y: cy - h * sc / 2, w: w * sc, h: h * sc }; }
// mảng giấy cắt dán kéo giãn theo khung
function P(k, x, y, w, h) { return { id: id(), t: 'k', src: 'deco:' + k, x, y, w, h }; }
// sticker vẽ tay (hoa ép, tem, sách…): L = cạnh dài (pt)
function V(k, cx, cy, L = 90) { const [w, h] = vstkSize(k, L); return { id: id(), t: 'k', src: vstkSrc(k), x: cx - w / 2, y: cy - h / 2, w, h }; }
function Em(e, cx, cy, s = 40) { return { id: id(), t: 'k', e, x: cx - s / 2, y: cy - s / 2, w: s, h: s }; }
// nét kẻ (đoạn thẳng / khung / vòng tròn)
const S = (P, c = GRAY, w = 1) => ({ id: id(), t: 's', k: 'ball', c, w, sh: 1, sp: 1, P: P.flatMap(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, 0.5]) });
const Ln = (x1, y1, x2, y2, c, w) => S([[x1, y1], [x2, y2]], c, w);
function Box(x, y, w, h, c = GRAY, lw = 1.2, r = 10) {
  const P = [], seg = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  seg(x + w - r, y + r, -Math.PI / 2); seg(x + w - r, y + h - r, 0); seg(x + r, y + h - r, Math.PI / 2); seg(x + r, y + r, Math.PI); P.push(P[0]);
  return S(P, c, lw);
}
function Circ(cx, cy, r, c = GRAY, lw = 1) { const P = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return S(P, c, lw); }
const rows = (x1, x2, y0, step, nn, c = GRAY) => Array.from({ length: nn }, (_, i) => Ln(x1, y0 + i * step, x2, y0 + i * step, c, 0.8));

/* ---------------- các trang mẫu ---------------- */
export const BUJO = [
  { k: 'vocab', n: 'Từ vựng', ico: '🌷', make() {
    const it = [K('washiP', 110, 34, 1), K('sparks', 540, 46, 1.2),
      L('script', 'Từ vựng', 297, 34, { h: 62, c: '#E5484D' }), L('seal', '生词', 420, 46, { h: 34 }),
      L('frame', 'Bài 15 · 第十五课', 297, 108, { h: 34, c: '#9333EA' })];
    const cols = [[40, 'Chữ Hán', '#FF8FB1'], [150, 'Pinyin', '#FFB13B'], [262, 'Nghĩa', '#7FD1AE'], [392, 'Ví dụ', '#8FC3FF']];
    cols.forEach(([x, t, c]) => it.push(L('marker', t, x + 4, 166, { left: true, c, h: 28 })));
    it.push(...rows(40, 555, 238, 38, 14));
    [150, 262, 392].forEach(x => it.push(Ln(x - 6, 204, x - 6, 732, GRAY, 0.8)));
    it.push(T('学习', 44, 208, 100, 22, { b: true, c: '#1F2A44' }), T('xuéxí', 152, 212, 104, 17, { hand: true }), T('học, học tập', 264, 212, 124, 17, { hand: true }),
      T('我在学习汉语。', 394, 206, 160, 14, { c: '#1F2A44' }), T('Tôi đang học tiếng Trung.', 394, 222, 160, 11, { hand: true, c: '#7A86A8' }));
    it.push(K('tulipR', 60, 778, 1.6), K('tulipP', 92, 788, 1.3), K('straw', 530, 780, 1.4), K('leafG', 500, 792, 0.8));
    it.push(L('note', 'Hay sai', 330, 760, { h: 38 }));
    return { tpl: 'dots', items: it };
  } },
  { k: 'grammar', n: 'Ngữ pháp', ico: '📐', make() {
    const it = [K('washiM', 485, 30, 1), L('brush', 'Ngữ pháp', 230, 36, { h: 62, c: '#FF7AA2' }), L('seal', '语法', 400, 50, { h: 34, c: '#9333EA' }),
      L('marker', '越来越 + Tính từ / Động từ', 297, 118, { h: 36, c: '#FFD23F' }),
      T('= càng ngày càng…, ngày càng…', 40, 162, 515, 15, { hand: true, c: '#7A86A8' })];
    it.push(L('tag', 'Cấu trúc', 40, 206, { left: true, c: '#4F7BEA' }), Box(40, 246, 515, 70, '#AFC4F5'),
      T('Chủ ngữ + 越来越 + Tính từ / Động từ (tâm lý)', 56, 262, 490, 16, { b: true, c: '#1F2A44' }),
      T('Diễn tả mức độ tăng dần theo thời gian.', 56, 288, 490, 13, { hand: true }));
    it.push(L('tag', 'Ví dụ', 40, 340, { left: true, c: '#2EB67D' }), Box(40, 380, 515, 160, '#A8E2C4'),
      T('天气越来越冷了。', 56, 394, 480, 18, { c: '#1F2A44' }), T('Tiānqì yuè lái yuè lěng le.', 56, 420, 480, 13, { hand: true, c: '#2E8B5E' }), T('Trời càng ngày càng lạnh.', 56, 438, 480, 13, { hand: true }),
      T('他的汉语越来越好。', 56, 466, 480, 18, { c: '#1F2A44' }), T('Tā de Hànyǔ yuè lái yuè hǎo.', 56, 492, 480, 13, { hand: true, c: '#2E8B5E' }), T('Tiếng Trung của anh ấy ngày càng giỏi.', 56, 510, 480, 13, { hand: true }));
    it.push(L('bracket', 'Lưu ý', 40, 566, { left: true, c: '#E5484D' }),
      T('Không thêm 很 / 非常 sau 越来越.', 150, 572, 400, 14, { hand: true }),
      T('✘ 越来越很冷  →  ✔ 越来越冷', 150, 594, 400, 14, { c: '#1F2A44' }));
    it.push(L('line', 'Tự đặt câu', 297, 636, { c: '#9333EA', w: 300 }), ...rows(60, 535, 700, 34, 4));
    it.push(K('sakura', 548, 120, 1.1), K('sakura', 520, 150, 0.7), K('pencil', 548, 640, 1.4), K('cherry', 52, 64, 1.3));
    return { tpl: 'dots', items: it };
  } },
  { k: 'talk', n: 'Hội thoại', ico: '💬', make() {
    const it = [K('bunting', 297, 20, 3.2), L('script', 'Hội thoại', 250, 46, { h: 60, c: '#0EA5E9' }), L('seal', '会话', 400, 58, { h: 34, c: '#0EA5E9' }),
      L('ticket', 'Ở cửa hàng · 在商店', 297, 124, { c: '#FF8A65' })];
    const lines = [
      ['A', '你好！请问，这个多少钱？', 'Nǐ hǎo! Qǐngwèn, zhège duōshao qián?', 'Xin chào! Cho hỏi cái này bao nhiêu tiền?'],
      ['B', '三十五块。', 'Sānshíwǔ kuài.', '35 tệ.'],
      ['A', '太贵了，便宜一点儿吧。', 'Tài guì le, piányi yìdiǎnr ba.', 'Đắt quá, bớt chút đi.'],
      ['B', '好吧，三十块。', 'Hǎo ba, sānshí kuài.', 'Thôi được, 30 tệ.']];
    lines.forEach(([who, zh, py, vi], i) => {
      const y = 186 + i * 112, a = who === 'A', c = a ? '#14B8A6' : '#FF7AA2';
      it.push(K(a ? 'bunny' : 'cat', a ? 62 : 533, y + 26, a ? 1.4 : 1.6));
      const lb = L('bubble', zh, 0, y, { c, h: 44 }); lb.x = a ? 100 : 495 - lb.w; it.push(lb);
      const t1 = T(py, a ? 104 : 205, y + 50, 290, 13, { hand: true, c: a ? '#0F8C7E' : '#D9467A' }), t2 = T(vi, a ? 104 : 205, y + 68, 290, 13, { hand: true });
      if (!a) t1.al = t2.al = 'r'; it.push(t1, t2);
    });
    it.push(L('line', 'Từ mới', 297, 646, { c: '#2EB67D', w: 280 }),
      T('多少 duōshao: bao nhiêu   ·   贵 guì: đắt\n便宜 piányi: rẻ   ·   块 kuài: đồng (tệ)', 60, 690, 480, 14, { hand: true }),
      ...rows(60, 535, 760, 30, 2), K('boba', 548, 760, 1.4));
    return { tpl: 'dots', items: it };
  } },
  { k: 'topic', n: 'Chủ đề', ico: '🍓', make() {
    const it = [L('line', 'Chủ đề', 297, 26, { c: '#2EB67D', w: 300 }), L('brush', 'Trái cây', 230, 64, { h: 64, c: '#FF6F91' }), L('seal', '水果', 400, 80, { h: 36, c: '#2EB67D' }),
      T('shuǐguǒ', 377, 122, 90, 13, { hand: true, c: '#2E8B5E' })];
    const F = [['straw', '草莓', 'cǎoméi', 'dâu tây', '#FF8FB1'], ['melon', '西瓜', 'xīguā', 'dưa hấu', '#7FD1AE'], ['lemon', '柠檬', 'níngméng', 'chanh vàng', '#FFD23F'],
      ['cherry', '樱桃', 'yīngtáo', 'anh đào', '#FF6B81'], ['avo', '牛油果', 'niúyóuguǒ', 'quả bơ', '#9BD17A'], ['🍎', '苹果', 'píngguǒ', 'quả táo', '#FF8A65']];
    F.forEach(([d, zh, py, vi, c], i) => {
      const x = 40 + (i % 2) * 265, y = 160 + Math.floor(i / 2) * 180;
      it.push(Box(x, y, 250, 160, c, 1.6, 16));
      it.push(d.length > 2 ? K(d, x + 62, y + 80, 2.2) : Em(d, x + 62, y + 80, 70));
      it.push(T(zh, x + 124, y + 34, 120, 28, { b: true, c: '#1F2A44' }), T(py, x + 124, y + 78, 120, 16, { hand: true, c: '#D9467A' }), T(vi, x + 124, y + 102, 120, 16, { hand: true }));
    });
    it.push(K('leafG', 40, 120, 0.9), K('sparks', 548, 110, 1.2), K('washiY', 470, 800, 1), K('tulipY', 60, 800, 1.3));
    return { tpl: 'dots', items: it };
  } },
  { k: 'habit', n: 'Theo dõi học', ico: '✅', make() {
    const it = [K('washiB', 105, 30, 1), L('brush', 'Mỗi ngày một chút', 297, 50, { h: 54, c: '#4F7BEA' }),
      L('stamp', '打卡', 520, 48, { c: '#E5484D' }), L('frame', 'Tháng ___', 297, 124, { h: 32, c: '#FF8A65' })];
    const R = [['🎧', 'Nghe', '听'], ['🗣️', 'Nói', '说'], ['📖', 'Đọc', '读'], ['✍️', 'Viết', '写'], ['🧠', 'Từ mới', '生词'], ['🔁', 'Ôn bài', '复习']];
    for (let d = 1; d <= 31; d++) it.push(T(String(d), 150 + (d - 1) * 13.3 - 6, 190, 14, 7.5, { c: '#8A93AD' }));
    R.forEach(([e, vi, zh], r) => {
      const y = 232 + r * 62;
      it.push(Em(e, 52, y, 24), T(vi + '\n' + zh, 70, y - 15, 76, 12, { hand: true, c: '#1F2A44' }));
      for (let d = 0; d < 31; d++) it.push(Circ(150 + d * 13.3, y, 4.6, ['#FF8FB1', '#FFB13B', '#7FD1AE', '#8FC3FF', '#C3A6FF', '#FF8A65'][r], 0.9));
    });
    it.push(L('tag', 'Mục tiêu tháng', 40, 618, { left: true, c: '#9333EA' }), ...rows(60, 535, 690, 32, 3),
      K('sun', 540, 610, 1.4), K('daisy', 515, 640, 0.9), K('vine', 297, 800, 3.2));
    return { tpl: 'dots', items: it };
  } },
  { k: 'week', n: 'Kế hoạch tuần', ico: '🗓️', make() {
    const it = [L('script', 'Kế hoạch tuần', 260, 22, { h: 60, c: '#9333EA' }), L('seal', '一周计划', 470, 36, { h: 34, c: '#9333EA' })];
    const D = [['周一', 'Thứ Hai', '#FF8FB1'], ['周二', 'Thứ Ba', '#FFB13B'], ['周三', 'Thứ Tư', '#FFD23F'], ['周四', 'Thứ Năm', '#7FD1AE'],
      ['周五', 'Thứ Sáu', '#8FC3FF'], ['周六', 'Thứ Bảy', '#C3A6FF'], ['周日', 'Chủ nhật', '#FF8A65'], ['⭐', 'Mục tiêu tuần', '#E5484D']];
    D.forEach(([zh, vi, c], i) => {
      const x = 40 + (i % 2) * 265, y = 104 + Math.floor(i / 2) * 178;
      it.push(Box(x, y, 250, 162, c, 1.5, 14), L('washi', (zh === '⭐' ? '' : zh + ' · ') + vi, x + 14, y - 12, { left: true, c, h: 28 }));
      it.push(...rows(x + 14, x + 236, y + 52, 26, 4, '#E1E6F2'));
    });
    it.push(K('star', 50, 60, 1.1), K('sparks', 556, 808, 1));
    return { tpl: 'dots', items: it };
  } },
  { k: 'cover', n: 'Trang bìa bài', ico: '🎀', make() {
    const it = [K('bunting', 297, 30, 4.6), K('sparks', 120, 150, 1.4), K('sparks', 480, 170, 1.1),
      L('script', 'Bài 15', 297, 150, { h: 110, c: '#E5484D' }), L('ribbon', '第十五课', 297, 280, { h: 54, c: '#FF8FB1' }),
      L('brush', 'Tiếng Trung mỗi ngày', 297, 360, { h: 54, c: '#4F7BEA' }), K('divider', 297, 446, 3.4),
      L('tag', 'Mục tiêu', 70, 486, { left: true, c: '#2EB67D' }), ...rows(80, 515, 560, 34, 4),
      L('note', 'Ngày bắt đầu: ___', 70, 700, { left: true, h: 44, c: '#FFE066' }),
      K('tulipR', 450, 760, 2.2), K('tulipY', 490, 772, 1.8), K('tulipP', 530, 764, 2), K('leafG', 410, 790, 1)];
    return { tpl: 'grid', items: it };
  } },
  { k: 'quote', n: 'Câu hay', ico: '📜', make() {
    const it = [K('sakura', 70, 60, 1.6), K('sakura', 110, 40, 0.9), L('brush', 'Câu hay mỗi ngày', 330, 40, { h: 56, c: '#FF7AA2' }),
      L('scroll', '学而时习之', 297, 150, { h: 76, c: '#B07A3E' }),
      T('Xué ér shí xí zhī', 40, 244, 515, 18, { hand: true, c: '#B07A3E' }), T('Học rồi thường xuyên ôn luyện.', 40, 270, 515, 18, { hand: true }),
      T('— 《论语》 Luận Ngữ', 40, 300, 515, 13, { c: '#8A93AD' })];
    it.push(L('line', 'Câu của mình', 297, 352, { c: '#B07A3E', w: 320 }), ...rows(60, 535, 430, 36, 5),
      L('line', 'Chép lại 3 lần', 297, 610, { c: '#4F7BEA', w: 320 }), ...rows(60, 535, 680, 36, 3), K('lantern', 548, 150, 1.6), K('pencil', 52, 640, 1.3));
    // canh giữa 3 dòng dưới cuộn giấy
    it.filter(x => x.t === 'x').forEach(x => { x.al = 'c'; });
    return { tpl: 'dots', items: it };
  } },
  { k: 'mind', n: 'Sơ đồ từ', ico: '🧠', make() {
    const it = [L('script', 'Sơ đồ từ vựng', 297, 24, { h: 58, c: '#2EB67D' })];
    const C = [297, 410];
    const W = [['爸爸', 'bàba', 'bố'], ['妈妈', 'māma', 'mẹ'], ['哥哥', 'gēge', 'anh trai'], ['姐姐', 'jiějie', 'chị gái'], ['弟弟', 'dìdi', 'em trai'], ['妹妹', 'mèimei', 'em gái']];
    const cols = ['#FF8FB1', '#FFB13B', '#4F7BEA', '#9333EA', '#14B8A6', '#FF8A65'];
    W.forEach(([zh, py, vi], i) => {
      const a = -Math.PI / 2 + i * Math.PI / 3, x = C[0] + Math.cos(a) * 200, y = C[1] + Math.sin(a) * 230;
      it.push(Ln(C[0] + Math.cos(a) * 80, C[1] + Math.sin(a) * 50, x - Math.cos(a) * 46, y - Math.sin(a) * 30, cols[i], 1.4));
      it.push(L('pill', zh, x, y - 20, { c: cols[i], h: 40 }), T(py + ' · ' + vi, x - 60, y + 24, 120, 13, { hand: true }));
    });
    it.forEach(t => { if (t.t === 'x') t.al = 'c'; });
    it.push(L('cloud', '家 · Gia đình', C[0], C[1] - 28, { h: 56, c: '#7C9CFF' }), K('heart', 470, 60, 1.2), K('sparks', 70, 150, 1),
      L('note', 'Thêm từ: 爷爷 · 奶奶…', 297, 742, { h: 40, c: '#FFE066' }));
    return { tpl: 'dots', items: it };
  } },
  { k: 'exam', n: 'Ôn thi', ico: '🎯', make() {
    const it = [K('washiP', 120, 28, 1), L('brush', 'Ôn thi', 220, 44, { h: 64, c: '#E5484D' }), L('seal', '复习', 340, 60, { h: 36 }),
      L('ticket', 'Còn __ ngày', 480, 60, { c: '#2EB67D' })];
    const C = ['Từ vựng bài 15 – 20', 'Ngữ pháp trọng tâm', 'Luyện nghe', 'Luyện nói', 'Đọc hiểu', 'Làm đề thi thử'];
    it.push(L('marker', 'Việc cần làm', 40, 140, { left: true, c: '#FFD23F', h: 30 }));
    C.forEach((t, i) => { const y = 196 + i * 42; it.push(Box(48, y, 20, 20, '#4F7BEA', 1.4, 4), T(t, 84, y + 1, 300, 15, { hand: true, c: '#1F2A44' }), Ln(84, y + 26, 400, y + 26, '#E1E6F2', 0.8)); });
    it.push(K('star', 470, 260, 2.4), K('sparks', 520, 220, 1),
      L('note', 'Hay sai ⚠', 40, 470, { left: true, h: 40, c: '#FFB3C7' }), Box(40, 520, 515, 150, '#FFB3C7', 1.4, 14), ...rows(56, 539, 560, 30, 4, '#F6D5E0'),
      L('tag', 'Ghi chú', 40, 696, { left: true, c: '#4F7BEA' }), ...rows(56, 539, 760, 30, 2), K('cat', 530, 712, 1.4));
    return { tpl: 'dots', items: it };
  } },
  /* ---------- phong cách vintage · giấy kem, giấy xé, tem, vé ---------- */
  { k: 'vnote', n: 'Ghi chú học tập', ico: '📜', v: 1, make() {
    const it = [P('pPink', 46, 30, 250, 92), P('pYellow', 320, 26, 220, 78), P('pTeal', 250, 84, 230, 50),
      V('baby', 70, 56, 92), L('oldtitle', 'GHI CHÚ HỌC TẬP', 297, 48, { h: 70 }), V('stampLotus', 536, 82, 84)];
    const panel = (x, y, back, inner, lab, lc, lines, check) => {
      it.push(P(back, x, y, 262, 236), P(inner, x + 10, y + 12, 242, 210), L('torn', lab, x + 14, y - 20, { left: true, h: 40, c: lc }));
      lines.forEach((t, i) => {
        const yy = y + 52 + i * 52;
        it.push(check ? Box(x + 26, yy, 15, 15, BR, 1.1, 3) : T('•', x + 26, yy - 4, 14, 20, { c: lc, b: true }),
          T(t, x + 50, yy, 190, 14, { hand: true, c: INKV }), Ln(x + 50, yy + 30, x + 236, yy + 30, LN, 0.7));
      });
    };
    panel(34, 176, 'pTeal', 'pCream', 'Ý chính', '#E9C46A', ['Nội dung cốt lõi của bài', 'Khái niệm quan trọng', 'Liên hệ giữa các ý']);
    panel(300, 176, 'pPink', 'pGrid', 'Ghi nhanh', '#E8A39A', ['Ví dụ, ý tưởng nổi bật', 'Từ khoá cần nhớ', 'Câu hỏi để ôn lại']);
    panel(34, 470, 'pKraft', 'pCream', 'Mục tiêu', '#9FCFC2', ['Hiểu và nắm vững bài', 'Làm được bài cơ bản', 'Ôn lại, nhớ lâu'], true);
    panel(300, 470, 'pYellow', 'pCream', 'Lưu ý', '#E9C46A', ['Chỗ dễ nhầm', 'Điều kiện áp dụng', 'Lịch ôn lại']);
    it.push(V('euca', 296, 440, 96), V('stampLand', 104, 784, 92), V('fern', 290, 790, 96), V('books', 488, 770, 112));
    it.push(V('washiFloral', 250, 184, 80), V('washiGing', 518, 184, 76));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vsuiran', n: 'Ngữ pháp 虽然…但是', ico: '🌼', v: 1, make() {
    const it = [P('pBlue', 28, 20, 200, 128), V('hydra', 84, 82, 104), V('clip', 300, 26, 56),
      L('torn', 'Ngữ pháp', 312, 30, { h: 36, c: '#E8D3AE' }), L('oldtitle', '虽然……但是……', 330, 70, { h: 74 }), V('stampLand', 538, 74, 84)];
    it.push(L('torn', 'Ý nghĩa', 40, 172, { left: true, h: 36, c: '#D9B27C' }), P('pCream', 32, 204, 264, 148),
      T('“Mặc dù… nhưng…”', 52, 226, 230, 17, { hand: true, b: true, c: INKV }),
      T('Hai vế trái ngược nhau,', 52, 260, 230, 14, { hand: true, c: INKV }), T('nhưng cả hai đều là thật.', 52, 282, 230, 14, { hand: true, c: INKV }));
    it.push(L('torn', 'Cấu trúc', 312, 172, { left: true, h: 36, c: '#B7CBE0' }), P('pGrid', 304, 204, 258, 148),
      T('虽然 + vế A，', 330, 236, 220, 19, { b: true, c: INKV }), T('但是 + vế B。', 330, 280, 220, 19, { b: true, c: INKV }));
    it.push(L('torn', 'Ví dụ', 40, 372, { left: true, h: 36, c: '#B7CBE0' }), P('pCream', 32, 404, 530, 262));
    const EX = [['虽然今天很忙，但是我还是去健身了。', 'Suīrán jīntiān hěn máng, dànshì wǒ háishi qù jiànshēn le.', 'Mặc dù hôm nay rất bận, nhưng tôi vẫn đi tập thể dục.'],
      ['虽然下雨了，但是比赛还是准时开始。', 'Suīrán xià yǔ le, dànshì bǐsài háishi zhǔnshí kāishǐ.', 'Mặc dù trời mưa, nhưng trận đấu vẫn bắt đầu đúng giờ.'],
      ['虽然这本书有点儿难，但是很有意思。', 'Suīrán zhè běn shū yǒudiǎnr nán, dànshì hěn yǒu yìsi.', 'Cuốn sách này tuy hơi khó, nhưng rất thú vị.']];
    EX.forEach(([z, p, v], i) => {
      const y = 426 + i * 78;
      it.push(Circ(66, y + 12, 12, BR, 1), T(String(i + 1), 56, y + 3, 20, 14, { b: true, c: BR, al: 'c' }),
        T(z, 90, y, 450, 16, { c: INKV }), T(p, 90, y + 24, 450, 12, { hand: true, c: SAGE }), T(v, 90, y + 42, 450, 13, { hand: true, c: INKV }));
      if (i < 2) it.push(Ln(90, y + 68, 540, y + 68, LN, 0.7));
    });
    it.push(L('torn', 'Lưu ý', 40, 684, { left: true, h: 36, c: '#EBB7AE' }), P('pCream', 32, 716, 264, 104),
      T('• 虽然 đứng trước hoặc sau chủ ngữ.', 48, 736, 240, 13, { hand: true, c: INKV }), T('• 但是 thay được bằng 可是 / 不过.', 48, 766, 240, 13, { hand: true, c: INKV }));
    it.push(L('torn', 'Mở rộng', 312, 684, { left: true, h: 36, c: '#B7CBE0' }), P('pKraft', 304, 716, 258, 104),
      T('• 虽然…却… (却 sau chủ ngữ vế 2)', 318, 736, 236, 13, { hand: true, c: INKV }), T('• 尽管…但是… (trang trọng hơn)', 318, 766, 236, 13, { hand: true, c: INKV }));
    it.push(V('teapot', 552, 380, 64));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vvocab', n: 'Sổ từ vựng', ico: '📒', v: 1, make() {
    const it = [V('euca', 70, 56, 96), L('oldtitle', 'TỪ VỰNG', 280, 26, { h: 64 }), L('seal', '生词', 452, 42, { h: 38 }),
      L('tornolive', 'Bài: ______', 297, 102, { h: 34 }), K('vLeafTape', 297, 160, 1.2)];
    it.push(P('pCream', 34, 222, 527, 420));
    const cols = [[48, 'Chữ Hán'], [176, 'Pinyin'], [312, 'Nghĩa']];
    cols.forEach(([x, t]) => it.push(L('tornk', t, x, 184, { left: true, h: 32 })));
    it.push(...rows(44, 551, 270, 36, 11, LN));
    [170, 306].forEach(x => it.push(Ln(x, 232, x, 630, LN, 0.8)));
    it.push(T('风景', 50, 238, 116, 22, { b: true, c: INKV }), T('fēngjǐng', 178, 242, 124, 16, { hand: true, c: SAGE }), T('phong cảnh', 314, 242, 236, 16, { hand: true, c: INKV }));
    // câu ví dụ trên mẩu giấy báo
    it.push(L('torn', 'Câu ví dụ', 40, 660, { left: true, h: 34 }), P('pYellow', 34, 698, 390, 108),
      T('这里的风景很美。', 60, 716, 340, 18, { c: INKV }), T('Zhèlǐ de fēngjǐng hěn měi.', 60, 742, 340, 13, { hand: true, c: SAGE }), T('Phong cảnh ở đây rất đẹp.', 60, 762, 340, 13, { hand: true, c: INKV }),
      V('stampLand', 496, 744, 92));
    it.push(V('washiFloral', 520, 228, 80));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vgram', n: 'Ghi chú ngữ pháp', ico: '🖋️', v: 1, make() {
    const it = [L('oldtitle', 'NGỮ PHÁP', 270, 26, { h: 64 }), L('seal', '语法', 432, 42, { h: 38 }), V('lavender', 530, 76, 104), V('clip', 62, 58, 56),
      L('tornolive', '除了……以外', 297, 104, { h: 36 })];
    // hai cách dùng, mỗi cách một khung
    const blk = (y, tag, form, mean, zh, py, vi) => {
      it.push(L('tornk', tag, 40, y, { left: true, h: 32 }), P(tag === 'Bổ sung' ? 'pBlue' : 'pPink', 34, y + 36, 527, 160),
        T(form, 58, y + 54, 480, 16, { b: true, c: INKV }), T(mean, 58, y + 80, 480, 14, { hand: true, c: SAGE }), Ln(58, y + 104, 537, y + 104, LN, 0.8),
        T(zh, 58, y + 116, 480, 18, { c: INKV }), T(py, 58, y + 142, 480, 13, { hand: true, c: SAGE }), T(vi, 58, y + 162, 480, 13, { hand: true, c: INKV }));
    };
    blk(160, 'Bổ sung', '除了 A 以外，(主语) 还 / 也 + B', '= Ngoài A ra, còn (cả) B nữa', '除了汉语以外，我还学英语。', 'Chúle Hànyǔ yǐwài, wǒ hái xué Yīngyǔ.', 'Ngoài tiếng Trung ra, tôi còn học tiếng Anh.');
    blk(370, 'Loại trừ', '除了 A 以外，(主语) 都 + B', '= Trừ A ra, (những người/cái khác) đều B', '除了他以外，我们都去了。', 'Chúle tā yǐwài, wǒmen dōu qù le.', 'Trừ anh ấy ra, chúng tôi đều đi rồi.');
    it.push(P('vCloud', 300, 590, 250, 120), T('还 / 也 → thêm vào', 336, 628, 190, 14, { hand: true, c: INKV, b: true }), T('都 → trừ ra', 336, 652, 190, 14, { hand: true, c: INKV, b: true }),
      L('torn', 'Tự đặt câu', 40, 592, { left: true, h: 34 }), ...rows(44, 280, 664, 34, 3, LN),
      K('vArrow', 268, 628, 0.6), V('books', 92, 772, 112), K('vPostmark', 470, 792, 0.85));
    it.push(V('bamboo', 535, 600, 90));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vdiary', n: 'Nhật ký', ico: '🕯️', v: 1, make() {
    const it = [V('peony', 64, 70, 104), L('oldtitle', 'NHẬT KÝ', 270, 26, { h: 64 }), L('seal', '日记', 420, 42, { h: 38 }),
      K('vTicket', 515, 58, 0.95), L('tornolive', 'Ngày ___ tháng ___', 297, 104, { h: 34 })];
    it.push(P('pPink', 34, 156, 340, 110), T('今天我很开心。', 62, 176, 290, 20, { c: INKV }), T('Jīntiān wǒ hěn kāixīn.', 62, 206, 290, 13, { hand: true, c: SAGE }), T('Hôm nay tôi rất vui.', 62, 226, 290, 13, { hand: true, c: INKV }),
      V('polaroid', 470, 206, 124), T('dán ảnh', 430, 274, 80, 12, { hand: true, c: SAGE }));
    it.push(P('pCream', 34, 330, 527, 336), L('torn', 'Hôm nay', 40, 300, { left: true, h: 38 }), ...rows(56, 539, 380, 34, 8, LN));
    it.push(P('pTeal', 34, 714, 320, 96), L('tornk', 'Từ mới hôm nay', 40, 690, { left: true, h: 38 }), ...rows(52, 336, 768, 30, 2, LN),
      V('fern', 520, 770, 96), K('vEmph', 360, 726, 0.9));
    it.push(V('teapot', 520, 690, 74));
    return { tpl: 'lined', paper: 'cream', items: it };
  } },
  { k: 'vradical', n: 'Bộ thủ', ico: '🏮', v: 1, make() {
    const it = [V('euca', 70, 56, 96), L('oldtitle', 'BỘ THỦ', 270, 26, { h: 64 }), L('seal', '部首', 410, 42, { h: 38 }), V('stampLotus', 532, 66, 84),
      L('tornolive', 'Nhớ bộ · đoán nghĩa', 297, 104, { h: 34 })];
    const R = [['氵', 'Chấm thủy', 'nước', [['河', 'hé', 'sông'], ['海', 'hǎi', 'biển']]],
      ['木', 'Mộc', 'cây, gỗ', [['林', 'lín', 'rừng'], ['树', 'shù', 'cây']]],
      ['口', 'Khẩu', 'miệng', [['吃', 'chī', 'ăn'], ['喝', 'hē', 'uống']]],
      ['亻', 'Nhân đứng', 'người', [['你', 'nǐ', 'bạn'], ['他', 'tā', 'anh ấy']]],
      ['女', 'Nữ', 'phụ nữ', [['妈', 'mā', 'mẹ'], ['姐', 'jiě', 'chị']]],
      ['忄', 'Tâm đứng', 'lòng, tim', [['忙', 'máng', 'bận'], ['怕', 'pà', 'sợ']]]];
    R.forEach(([r, nm, mn, ex], i) => {
      const x = 40 + (i % 2) * 265, y = 160 + Math.floor(i / 2) * 196;
      it.push(P(['pBlue', 'pPink', 'pYellow', 'pTeal', 'pCream', 'pKraft'][i], x - 4, y - 4, 258, 188), Circ(x + 50, y + 48, 32, '#B5523B', 1.4), T(r, x + 20, y + 24, 60, 44, { c: '#B5523B', b: true, al: 'c' }),
        T(nm, x + 96, y + 24, 146, 17, { b: true, c: INKV }), T(mn, x + 96, y + 50, 146, 14, { hand: true, c: SAGE }), Ln(x + 14, y + 94, x + 236, y + 94, LN, 0.8));
      ex.forEach(([z, p, v], j) => { const yy = y + 104 + j * 36; it.push(T(z, x + 18, yy, 40, 24, { c: INKV }), T(p + ' · ' + v, x + 60, yy + 6, 180, 14, { hand: true, c: INKV })); });
    });
    it.push(V('books', 96, 772, 112), K('vPostmark', 470, 792, 0.85));
    it.push(V('brush', 300, 790, 96), V('lantern', 48, 120, 60));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vidiom', n: 'Thành ngữ', ico: '🎐', v: 1, make() {
    const it = [V('clip', 62, 58, 56), L('oldtitle', 'THÀNH NGỮ', 270, 26, { h: 64 }), L('seal', '成语', 440, 42, { h: 38 }), V('daisy', 536, 74, 104),
      L('tornolive', 'Mỗi tuần một câu', 297, 104, { h: 34 })];
    const I = [['一举两得', 'yī jǔ liǎng dé', 'Một công đôi việc'], ['熟能生巧', 'shú néng shēng qiǎo', 'Quen tay hay việc'],
      ['半途而废', 'bàn tú ér fèi', 'Bỏ dở giữa chừng'], ['马马虎虎', 'mǎmǎhūhū', 'Qua loa; tàm tạm']];
    I.forEach(([z, p, v], i) => {
      const y = 160 + i * 128;
      it.push(P(['pBlue', 'pPink', 'pYellow', 'pTeal'][i], 34, y, 527, 112), T(z, 66, y + 22, 210, 30, { c: INKV, b: true }),
        T(p, 300, y + 26, 240, 15, { hand: true, c: SAGE }), T(v, 300, y + 52, 240, 15, { hand: true, c: INKV, b: true }));
    });
    it.push(L('torn', 'Câu của tôi', 40, 682, { left: true, h: 34 }), ...rows(44, 400, 752, 34, 2, LN), V('fern', 500, 760, 96));
    it.push(V('fan', 300, 790, 110), V('lantern', 548, 140, 56));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vlisten', n: 'Luyện nghe', ico: '🎧', v: 1, make() {
    const it = [V('baby', 74, 62, 92), L('oldtitle', 'LUYỆN NGHE', 280, 26, { h: 64 }), L('seal', '听力', 452, 42, { h: 38 }),
      L('tornolive', 'Bài nghe số ___', 297, 104, { h: 34 })];
    it.push(L('tornk', 'Nghe mấy lần?', 40, 164, { left: true, h: 32 }));
    ['Lần 1', 'Lần 2', 'Lần 3'].forEach((t, i) => it.push(Box(234 + i * 104, 168, 18, 18, BR, 1.1, 3), T(t, 260 + i * 104, 169, 70, 14, { hand: true, c: INKV })));
    it.push(L('torn', 'Từ khoá nghe được', 40, 222, { left: true, h: 34 }), P('vGrid', 36, 264, 250, 210),
      P('pCream', 304, 260, 258, 218), L('torn', 'Ý chính', 312, 222, { left: true, h: 34 }), ...rows(318, 546, 306, 32, 5, LN));
    it.push(P('vCloud', 56, 500, 484, 210), L('torn', 'Câu chưa nghe rõ', 297, 490, { h: 34 }));
    for (let i = 0; i < 3; i++) { const y = 572 + i * 36; it.push(T('?', 130, y - 16, 20, 16, { c: BR, b: true }), Ln(150, y, 450, y, LN, 0.8)); }
    it.push(K('vTicket', 104, 786, 0.95), V('euca', 520, 778, 96));
    it.push(V('washiGing', 252, 268, 76), V('mush', 300, 790, 84));
    return { tpl: 'grid', paper: 'cream', items: it };
  } },
  { k: 'vweek', n: 'Kế hoạch tuần', ico: '🗓️', v: 1, make() {
    const it = [V('fern', 70, 56, 96), L('oldtitle', 'KẾ HOẠCH TUẦN', 297, 26, { h: 64 }), V('stampLand', 534, 66, 84),
      L('tornolive', 'Tuần ___ · tháng ___', 297, 104, { h: 34 })];
    const D = [['Thứ Hai', '星期一'], ['Thứ Ba', '星期二'], ['Thứ Tư', '星期三'], ['Thứ Năm', '星期四'], ['Thứ Sáu', '星期五'], ['Thứ Bảy', '星期六'], ['Chủ Nhật', '星期日']];
    D.forEach(([v, z], i) => {
      const x = 40 + (i % 2) * 265, y = 156 + Math.floor(i / 2) * 154;
      it.push(P(['pBlue', 'pPink', 'pYellow', 'pTeal', 'pCream', 'pKraft', 'pGrid'][i], x - 4, y - 4, 258, 148), L(i % 2 ? 'tornk' : 'torn', v, x + 12, y + 10, { left: true, h: 30 }), T(z, x + 160, y + 16, 80, 13, { c: SAGE, al: 'r' }),
        ...rows(x + 14, x + 236, y + 76, 28, 3, LN));
    });
    it.push(P('vCloud', 300, 616, 260, 146), T('Mục tiêu tuần', 330, 650, 200, 16, { hand: true, b: true, c: INKV }), Ln(340, 690, 520, 690, LN, 0.8), Ln(340, 720, 520, 720, LN, 0.8),
      K('vPostmark', 140, 800, 0.8), V('fern', 520, 796, 96));
    it.push(V('moon', 60, 120, 58));
    return { tpl: 'dots', paper: 'cream', items: it };
  } }
];

/** tạo trang theo mẫu: đo nhãn sau khi phông đã tải để chiều rộng đúng */
export async function buildBujo(k) {
  const B = BUJO.find(x => x.k === k); if (!B) return null;
  vi = 0; const first = B.make();
  await Promise.race([Promise.all(first.items.filter(x => x.lb).map(x => want(fontFor(x.st, x.h, x.lb), x.lb))), new Promise(r => setTimeout(r, 2500))]);
  vi = 0; const pg = B.make();
  return { tpl: pg.tpl, paper: pg.paper || 'white', w: PW, h: PH, opt: {}, items: pg.items, name: B.n };
}

/* ===================== Sổ học từ tài liệu Ôn thi (Bánh Mì) ===================== */
// doc = { name, lessons:[{ n, zh, vi, py?, sub?, texts:[{zh,vi,pairs}], vocab:[[zh,py,loai,nghia]], notes:[[t,giai]], grammar:[{title,f,note,ex,warn}], ex:[{no,h,hv,items}] }] }
// Trang giấy kem sạch, trang trí vừa phải: khung tiêu đề + 1 sticker nhỏ hợp chủ đề ở trang mở phần; trang viết tiếp để trơn.
// Mỗi lần tạo bốc ngẫu nhiên màu nhấn, kiểu khung tiêu đề, màu giấy dán.
// nền giấy vẽ tay (ChatGPT): khung tiêu đề ở giữa + 1 góc hoa lá; top/bot = vùng viết tránh góc trang trí
const BGS = [
  { k: 'plum', acc: '#B84D6E', pan: 'pPink', top: 142, bot: 792, stx: PW - 62 },
  { k: 'brush', acc: '#8A5A2B', pan: 'pYellow', top: 154, bot: 792, stx: 62 },
  { k: 'lantern', acc: '#B5452F', pan: 'pTeal', top: 184, bot: 792, stx: PW - 62 }
];
const PQ = [302, 52]; // tâm khung tiêu đề trên nền
const bgSrc = k => 'img/pbg/' + k + '.webp';
const HSTYLES = ['script'];
// tên Trung của từng phần (chữ thư pháp trong khung)
const BANK = { 'Câu trọng tâm': 3, 'Sửa câu sai': 5, 'Dịch ngược': 5, 'Từ mới': 2, 'Bài khóa': 3, 'Luyện dịch': 3, 'Ngữ pháp': 4, 'Chú thích': 4, 'Bài tập': 5, 'Đáp án': 6 };
const ZHN = { 'Câu trọng tâm': '重点句', 'Sửa câu sai': '改错', 'Dịch ngược': '翻译', 'Từ mới': '生词', 'Luyện viết': '练字', 'Bài khóa': '课文', 'Luyện dịch': '翻译', 'Ngữ pháp': '语法', 'Chú thích': '注释', 'Bài tập': '练习', 'Đáp án': '答案', 'Mục lục': '目录' };
const TOPIC = [
  [/年|春节|福|吉利|节/, ['lantern', 'fan']],
  [/婚|礼|生日|爱情|恋/, ['bow', 'envelope']],
  [/旅|机票|护照|爬山|山|寒假|暑假|出发|飞机|火车/, ['globe', 'camera', 'stampLand', 'ticket']],
  [/钱|买|超市|银行|人民币|数字|价|商店/, ['calc', 'tag']],
  [/茶|吃|喝|饭|菜|餐/, ['teapot', 'boba']],
  [/京剧|太极|旗袍|舞|音乐|唱|画/, ['fan', 'lantern']],
  [/听|电话|广播/, ['headphones']],
  [/电影|照片|拍/, ['camera', 'polaroid']],
  [/警察|撞|车|路/, ['key', 'clock']],
  [/家|妈|爸|亲戚|妇|老人|父|母|弟|妹|孩子|宴/, ['teapot', 'coffee', 'envelope']],
  [/学|汉语|老师|图书馆|留学生|书|课|考|会议/, ['books', 'notebook', 'glasses']]
];
const TAPES = ['washiFloral', 'washiGing'];
const FLOW = ['baby', 'euca', 'butter', 'fern', 'lavender', 'daisy', 'sakura'];
const DEF_TOPIC = ['books', 'notebook', 'lamp', 'quill', 'clock'];
const PLANTS = ['sakura', 'euca', 'fern', 'lavender', 'baby', 'bamboo', 'daisy'];
// sticker theo phần
const SEC_STK = { vocab: ['quill', 'brush', 'notebook'], gram: ['glasses', 'clip', 'sticky'], ex: ['eraser', 'sticky', 'clock'], ans: ['stampLotus', 'key'], toc: ['books', 'bow'] };
const ctN = l => (l.ct || []).reduce((a, g) => a + (g.ex || []).length, 0);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const topicOf = l => { const s = (l.zh || '') + ' ' + (l.vi || ''); for (const [re, k] of TOPIC) if (re.test(s)) return k; return DEF_TOPIC; };
// vùng viết rộng trên giấy kem
const X0 = 62, XW = 471;
const hTxt = it => textH(it);
// đáp án ngay dưới câu, che bằng băng dán: chạm băng để xem / che lại
const ansTape = (it, ci) => ({ id: id(), t: 'tp', x1: it.x - 4, y1: it.y + textH(it) / 2, x2: it.x + it.w + 4, y2: it.y + textH(it) / 2, w: textH(it) + 8, c: ci % 2 ? '#A5D8FF' : '#FFB3C7', pat: 1, so: 1, g: 1 });
const short = (s, n) => (s = String(s || '')).length > n ? s.slice(0, n - 1) + '…' : s;
const newPage = (name, tpl = 'blank', art) => ({ id: id().replace('bj', 'pg'), tpl, paper: 'cream', w: PW, h: PH, opt: art ? { art: bgSrc(art) } : {}, items: [], name });
// đầu trang: chữ Trung thư pháp trong khung; big = tiêu đề lớn chữ uốn (trang mở phần)
// khung tiêu đề hoa lá vẽ tay (ChatGPT, img/ban): cx, cy = tâm vùng trống để viết chữ (tỉ lệ)
const BANS = [
  { k: 'plum', w: 400, h: 158, cx: 0.5, cy: 0.5 }, { k: 'euca', w: 407, h: 182, cx: 0.59, cy: 0.5, tw: 0.44 },
  { k: 'peony', w: 396, h: 190, cx: 0.55, cy: 0.5 }, { k: 'lavender', w: 383, h: 191, cx: 0.5, cy: 0.5 },
  { k: 'daisy', w: 406, h: 170, cx: 0.5, cy: 0.52 }, { k: 'scroll', w: 389, h: 160, cx: 0.5, cy: 0.5 },
  { k: 'lemon', w: 415, h: 180, cx: 0.52, cy: 0.52, tw: 0.46 }, { k: 'ribbon', w: 432, h: 181, cx: 0.5, cy: 0.5 }
];
// đầu trang: chữ Trung thư pháp trong khung nền; big = khung hoa lá + tiêu đề chữ uốn (trang mở phần)
function header(items, bg, hs, zh, title, sub, big, ban) {
  items.push(L('zhcal', zh, PQ[0], PQ[1] - 17, { h: 34, c: bg.acc }));
  if (big) {
    const bw = 270, bh = Math.round(bw * ban.h / ban.w), bx = PW / 2 - bw / 2, by = 86;
    items.push({ id: id(), t: 'k', src: 'img/ban/' + ban.k + '.webp', x: bx, y: by, w: bw, h: bh });
    const lh = 54;
    items.push(L(hs, title, bx + bw * ban.cx, by + bh * ban.cy - lh / 2, { h: lh, c: bg.acc, w: Math.min(bw * (ban.tw || 0.56), labelW(hs, title, lh)) }));
    if (sub) items.push(T(sub, X0, by + bh + 4, XW, 11.5, { hand: true, c: SAGE, al: 'c' }));
    return Math.max(bg.top, by + bh + 32);
  }
  items.push(T(title + (sub ? '  ·  ' + sub : ''), X0 + 60, 86, XW - 120, 11, { c: bg.acc, b: true, al: 'c' }));
  return bg.top;
}
function hocPages(doc, ctx) {
  const pages = [];
  let pg = null, y = 0, BOT = 792, sec = '', zh = '', les = null, bg = ctx.bgs[0], li = 0;
  // newSec: trang mở phần (tiêu đề chữ uốn lớn + 1 sticker nhỏ); còn lại: trang viết tiếp (chỉ khung + dòng nhỏ)
  function page(name, newSec, stkKey) {
    pg = newPage(name, 'blank', bg.k); pages.push(pg); BOT = bg.bot;
    const sub = les ? short(les.zh + (les.vi ? ' · ' + les.vi : ''), 50) : '';
    y = header(pg.items, bg, ctx.hs, zh, sec, newSec ? sub : (les ? 'Bài ' + les.n : ''), newSec, ctx.ban[(BANK[sec] ?? 1) % ctx.ban.length]);
    if (newSec && stkKey) pg.items.push(V(stkKey, bg.stx, 60, 62));
    return pg;
  }
  const tape = (x, yy) => pg.items.push(V(pick(TAPES), x, yy, 56));
  const need = h => { if (!pg || y + h > BOT) page(pg ? pg.name : sec, false); };
  // khối chữ; bg = mảnh giấy màu (dùng tiết chế), bar = vạch màu nhấn bên trái
  function block(parts, panel, pad = 12, gap = 6, bar) {
    const ind0 = bar ? 12 : 0;
    let hh = pad; const its = parts.map(p => { const it = T(p.v, X0 + pad + ind0 + (p.ind || 0), 0, XW - pad * 2 - ind0 - (p.ind || 0), p.s, p); it._h = hTxt(it); hh += it._h + (p.g ?? gap); return it; }); hh += pad - gap;
    if (hh > BOT - 190) { its.forEach((it, k) => { need(it._h + gap); it.y = y; delete it._h; pg.items.push(it); y += hTxt(it) + (parts[k].g ?? gap); }); y += 8; return; }
    need(hh); if (panel) { pg.items.push(P(panel, X0 - 4, y - 3, XW + 8, hh + 6)); tape(X0 + 30, y - 2); if (!pg._fl && hh > 70) { pg._fl = 1; pg.items.push(V(pick(FLOW), X0 + XW - 4, y + hh - 4, 40)); } }
    if (bar) pg.items.push(Ln(X0 + pad, y + pad - 2, X0 + pad, y + hh - pad + 2, bg.acc, 2));
    let yy = y + pad; its.forEach((it, k) => { it.y = yy; yy += it._h + (parts[k].g ?? gap); delete it._h; pg.items.push(it); }); y += hh + 12;
  }
  const head = (txt, st = 'tornolive') => { need(60); pg.items.push(L(st, short(txt, 40), X0 - 2, y, { left: true, h: 32 })); y += 44; };
  const answers = [], has = k => !doc.parts || doc.parts.includes(k);
  for (const l of doc.lessons) {
    les = l; const tp = shuffle(topicOf(l)); bg = ctx.bgs[li++ % ctx.bgs.length];
    // 1) mở bài: tên bài to, mục tiêu, ghi chú; 1 sticker chủ đề + 1 cành lá nhỏ
    if (has('mo')) {
    sec = 'Bài ' + l.n; zh = '第' + l.n + '课'; les = null; page(`Bài ${l.n} · Mở bài`, true, null); les = l; // khung "Bài n", tên bài viết to bên dưới
    let oy = y - 6;
    { const t1 = T(l.zh, X0, oy, XW, 36, { b: true, c: INKV, al: 'c' }); pg.items.push(t1); oy += hTxt(t1) + 6; }
    { const t2 = T(((l.py ? l.py + ' · ' : '') + (l.vi || '')).trim(), X0, oy, XW, 16, { hand: true, c: SAGE, al: 'c' }); pg.items.push(t2); oy += hTxt(t2) + 8; }
    if (l.sub) { const t3 = T(l.sub, X0, oy, XW, 11, { c: BR, al: 'c' }); pg.items.push(t3); oy += hTxt(t3) + 6; }
    const goals = [(l.vocab || []).length && `Thuộc ${l.vocab.length} từ mới`, (l.texts || []).length && 'Đọc hiểu bài khóa', (l.grammar || []).length && `Nắm ${l.grammar.length} điểm ngữ pháp`, (l.notes || []).length && 'Nhớ các chú thích', (l.ex || []).length && 'Làm hết bài tập', ctN(l) && `Thuộc ${ctN(l)} câu trọng tâm`, (l.fix || []).length && `Sửa ${l.fix.length} câu sai`, 'Ôn lại sau 3 ngày'].filter(Boolean);
    oy += 26; const gh = 30 + goals.length * 32;
    pg.items.push(P(bg.pan, X0 - 4, oy, XW + 8, gh), V(pick(TAPES), X0 + XW - 40, oy + 1, 56), L('torn', 'Mục tiêu', X0 + 6, oy - 14, { left: true, h: 32, c: '#F1E3C4' }));
    goals.forEach((g, i) => { const yy = oy + 28 + i * 32; pg.items.push(Box(X0 + 18, yy, 15, 15, BR, 1.1, 3), T(g, X0 + 44, yy - 1, XW - 60, 14, { hand: true, c: INKV })); });
    oy += gh + 36;
    if (BOT - oy > 90) pg.items.push(L('tornk', 'Ghi chú', X0 + 6, oy - 14, { left: true, h: 30 }), ...rows(X0 + 12, X0 + XW - 12, oy + 34, 30, Math.floor((BOT - 40 - oy - 30) / 30), LN));
    pg.items.push(V(tp[0], bg.stx, 62, 70));
    }
    // 2) từ mới: bảng 3 cột, kẻ dòng mảnh
    if (has('tu') && (l.vocab || []).length) {
      sec = 'Từ mới'; zh = '生词'; page(`Bài ${l.n} · Từ mới`, true, pick(SEC_STK.vocab));
      const C = [X0 + 4, X0 + 112, X0 + 232], CW = [104, 116, XW - 236];
      const hdr = () => { ['Chữ Hán', 'Pinyin', 'Nghĩa'].forEach((t, i) => pg.items.push(T(t, C[i], y, CW[i], 12, { b: true, c: bg.acc }))); y += 20; pg.items.push(Ln(X0, y, X0 + XW, y, bg.acc, 1)); y += 7; };
      let cs = null; const cardOn = () => { cs = { i: pg.items.length, y }; y += 12; hdr(); };
      const cardOff = () => { pg.items.splice(cs.i, 0, P('pCream', X0 - 12, cs.y, XW + 24, y - cs.y + 8)); tape(X0 + 34, cs.y + 1); tape(X0 + XW - 34, cs.y + 1); };
      cardOn();
      const rowsV = l.vocab.map(v => { const a = T(v[0], C[0], 0, CW[0], 19, { b: true, c: INKV }), b = T(v[1], C[1], 0, CW[1], 13.5, { hand: true, c: SAGE }), c = T(v[3] + (v[2] ? ' (' + v[2] + ')' : ''), C[2], 0, CW[2], 13, { hand: true, c: INKV }); return [a, b, c, Math.max(hTxt(a), hTxt(b) + 3, hTxt(c) + 3)]; });
      // nếu chỉ dư vài dòng sang trang mới thì xếp khít lại cho vừa một trang
      const sumV = rowsV.reduce((s, r) => s + r[3], 0), room = BOT - 10 - y, padV = sumV + rowsV.length * 10 > room && sumV + rowsV.length * 5 <= room ? Math.floor((room - sumV) / rowsV.length) : 10;
      for (const [a, b, c, h0] of rowsV) {
        const hh = h0 + padV;
        if (y + hh > BOT - 10) { cardOff(); page(pg.name, false); cardOn(); }
        a.y = y; b.y = y + 4; c.y = y + 4; pg.items.push(a, b, c); y += hh; pg.items.push(Ln(X0, y - 4, X0 + XW, y - 4, LN, 0.6));
      }
      cardOff();
    }
    // 3) bài khóa: đoạn chẵn trên giấy màu, đoạn lẻ để trơn có vạch nhấn
    if (has('khoa')) (l.texts || []).forEach((t, ti) => {
      sec = 'Bài khóa'; zh = '课文'; if (ti === 0 || BOT - y < 260) page(`Bài ${l.n} · ${short(t.vi || 'Bài khóa', 24)}`, true, ti === 0 ? tp[1 % tp.length] : null); else { y += 14; pg.items.push(Ln(X0 + 120, y, X0 + XW - 120, y, LN, 0.8)); y += 22; }
      if (t.zh && t.zh !== '课文') { const it = T(t.zh + (t.vi ? '  ·  ' + t.vi : ''), X0, y, XW, 15, { b: true, c: bg.acc }); pg.items.push(it); y += hTxt(it) + 12; }
      t.pairs.forEach((p, i) => block([{ v: p[0], s: 15.5, c: INKV, g: 5 }, { v: p[1], s: 12.5, hand: true, c: SAGE }], i % 2 ? 'pCream' : bg.pan, 12, 6));
    });
    // 3b) luyện dịch: câu bài khóa một thứ tiếng + dòng kẻ để tự dịch, đáp án dồn về cuối sổ
    const dpairs = (l.texts || []).flatMap(t => t.pairs || []).filter(p => p[0] && p[1]);
    if (has('dich') && dpairs.length) {
      const vz = doc.dich === 'vz', ans = [];
      sec = 'Luyện dịch'; zh = '翻译'; page(`Bài ${l.n} · Luyện dịch`, true, pick(SEC_STK.ex));
      block([{ v: vz ? 'Dịch sang tiếng Trung' : 'Dịch sang tiếng Việt', s: 13.5, b: true, c: INKV, g: 3 }, { v: 'Viết bản dịch vào dòng kẻ · chạm băng dán để xem đáp án', s: 12, hand: true, c: SAGE }], bg.pan, 10);
      dpairs.forEach((pr, i) => {
        const src = vz ? pr[1] : pr[0], it = T((i + 1) + '. ' + src, X0, 0, XW, vz ? 14 : 15.5, { c: INKV, hand: vz }), hh = hTxt(it), nl = Math.min(4, Math.max(2, Math.ceil(src.length / (vz ? 60 : 24))));
        const an = T(vz ? pr[0] : pr[1], X0 + 16, 0, XW - 24, vz ? 15 : 13, { c: SAGE, hand: !vz }), ah = hTxt(an);
        need(hh + 8 + nl * 28 + 8 + ah + 12); it.y = y; pg.items.push(it); y += hh + 8;
        pg.items.push(...rows(X0 + 16, X0 + XW, y + 24, 28, nl, LN)); y += nl * 28 + 10;
        an.y = y + 2; pg.items.push(an, ansTape(an, i)); y += ah + 24;
      });
    }
    // 3c) câu trọng tâm: theo nhóm (bài khóa, bài phụ, ví dụ NP…), câu chữ Hán có cấu trúc tô đỏ + pinyin + nghĩa
    if (has('ct') && ctN(l)) {
      sec = 'Câu trọng tâm'; zh = '重点句'; page(`Bài ${l.n} · Câu trọng tâm`, true, tp[1 % tp.length]);
      l.ct.forEach((g, gi) => {
        if (l.ct.length > 1 && g.t) { if (gi) y += 6; head(g.t.replace(/ · /g, ' – '), gi % 2 ? 'tornk' : 'tornolive'); }
        g.ex.forEach((e, i) => { const z = ctZ(e.s, e.no + '. ' + (e.d ? '★ ' : ''));
          const a = T(z.v, X0, 0, XW, 15.5, { c: INKV, hr: z.hr }), b = T(e.py || '', X0 + 18, 0, XW - 18, 11.5, { hand: true, c: BR }), c = T(e.vi || '', X0 + 18, 0, XW - 18, 12.5, { hand: true, c: SAGE });
          const hh = hTxt(a) + 2 + hTxt(b) + 1 + hTxt(c), p0 = pg; need(hh + 14);
          if (i && pg === p0) { pg.items.push(Ln(X0 + 18, y - 7, X0 + XW - 18, y - 7, LN, 0.5)); }
          a.y = y; b.y = y + hTxt(a) + 2; c.y = b.y + hTxt(b) + 1; pg.items.push(a, b, c); y += hh + 14; });
        y += 4;
      });
    }
    // 3d) sửa câu sai: câu ✗ để tự sửa, câu ✓ dưới băng dán (chạm để xem)
    if (has('fx') && (l.fix || []).length) {
      sec = 'Sửa câu sai'; zh = '改错'; page(`Bài ${l.n} · Sửa câu sai`, true, pick(SEC_STK.ex));
      block([{ v: 'Tự sửa câu ✗ vào dòng kẻ trước · chạm băng dán để xem câu ✓', s: 12.5, hand: true, c: SAGE }], bg.pan, 10);
      l.fix.forEach((x, i) => {
        const w = T((i + 1) + '. ✗ ' + x.w, X0, 0, XW, 15, { c: '#A0522D' }), vv = T(x.vi || '', X0 + 18, 0, XW - 24, 12, { hand: true, c: SAGE }), ok = T('✓ ' + x.r, X0 + 18, 0, XW - 26, 15, { c: INKV }), py = T(x.py || '', X0 + 18, 0, XW - 26, 11.5, { hand: true, c: BR }), nt = x.note ? T('💡 ' + x.note, X0 + 18, 0, XW - 26, 12, { hand: true, c: SAGE }) : null;
        const ah = hTxt(ok) + 2 + hTxt(py) + (nt ? 3 + hTxt(nt) : 0), hh = hTxt(w) + 3 + hTxt(vv) + 2 * 28 + 14 + ah + 22; need(hh);
        w.y = y; vv.y = y + hTxt(w) + 3; pg.items.push(w, vv); y = vv.y + hTxt(vv); pg.items.push(...rows(X0 + 18, X0 + XW, y + 26, 28, 2, LN)); y += 2 * 28 + 14;
        ok.y = y; py.y = y + hTxt(ok) + 2; pg.items.push(ok, py); if (nt) { nt.y = py.y + hTxt(py) + 3; pg.items.push(nt); }
        pg.items.push({ id: id(), t: 'tp', x1: X0 + 12, y1: y + ah / 2, x2: X0 + XW + 2, y2: y + ah / 2, w: ah + 10, c: i % 2 ? '#A5D8FF' : '#FFB3C7', pat: 1, so: 1, g: 1 }); y += ah + 22;
      });
    }
    // 3e) tự dịch ngược Việt → Trung: câu tiếng Việt + dòng kẻ, câu chữ Hán dưới băng dán
    if (has('rv') && ctN(l)) {
      sec = 'Dịch ngược'; zh = '翻译'; page(`Bài ${l.n} · Dịch ngược`, true, pick(SEC_STK.ex));
      block([{ v: 'Dịch sang tiếng Trung', s: 13.5, b: true, c: INKV, g: 3 }, { v: 'Viết chữ Hán vào dòng kẻ · chạm băng dán để xem đáp án', s: 12, hand: true, c: SAGE }], bg.pan, 10);
      l.ct.forEach(g => g.ex.forEach((e, i) => {
        const src = (e.vi || '').replace(/\s*\(=.*?\)\s*$/, ''), it = T(e.no + '. ' + src, X0, 0, XW, 14, { c: INKV, hand: true }), hh = hTxt(it), nl = Math.min(3, Math.max(1, Math.ceil(src.length / 70)));
        const z = ctZ(e.s), an = T(z.v, X0 + 16, 0, XW - 24, 15, { c: INKV, hr: z.hr }), ah = hTxt(an);
        need(hh + 8 + nl * 28 + 8 + ah + 12); it.y = y; pg.items.push(it); y += hh + 8;
        pg.items.push(...rows(X0 + 16, X0 + XW, y + 24, 28, nl, LN)); y += nl * 28 + 10;
        an.y = y + 2; pg.items.push(an, ansTape(an, e.no)); y += ah + 20;
      }));
    }
    // 4) chú thích + ngữ pháp
    if (has('np') && ((l.notes || []).length || (l.grammar || []).length)) {
      sec = (l.grammar || []).length ? 'Ngữ pháp' : 'Chú thích'; zh = ZHN[sec]; page(`Bài ${l.n} · ${sec}`, true, pick(SEC_STK.gram));
      if ((l.notes || []).length) { head('Chú thích', 'tornk'); l.notes.forEach(nt => block([{ v: '✦ ' + nt[0], s: 14.5, b: true, c: INKV, g: 3 }, { v: nt[1], s: 12.5, hand: true, c: INKV, ind: 14 }], null, 2, 4)); y += 6; }
      (l.grammar || []).forEach((g, gi) => {
        need(110); head(`${gi + 1}. ${g.title}`, 'tornolive');
        if ((g.f || []).length) block(g.f.map(f => ({ v: '• ' + f, s: 13.5, b: true, c: INKV })), bg.pan, 12);
        if (g.note) block([{ v: g.note, s: 12.5, hand: true, c: INKV }], null, 2);
        if ((g.ex || []).length) block(g.ex.flatMap(e => [{ v: e[0], s: 15, c: INKV, g: 2 }, { v: e[1], s: 12, hand: true, c: SAGE, g: 9 }]), 'pCream', 12, 6, true);
        if ((g.warn || []).length) block(g.warn.map(w => ({ v: '⚠ ' + w, s: 12.5, hand: true, c: '#A0522D' })), null, 10, 6);
      });
    }
    // 5) bài tập (đáp án dồn về cuối sổ)
    if (has('bt') && (l.ex || []).length) {
      sec = 'Bài tập'; zh = '练习'; page(`Bài ${l.n} · Bài tập`, true, pick(SEC_STK.ex));
      const ans = [];
      l.ex.forEach(e => {
        block([{ v: `（${e.no}）${e.h}`, s: 13.5, b: true, c: INKV, g: 3 }, { v: e.hv || '', s: 12, hand: true, c: SAGE }], bg.pan, 10);
        const a = [];
        e.items.forEach((it, i) => {
          const no = (i + 1) + '. ';
          if (it.t === 'mc') {
            const o = it.o.map((x, k) => '○ ' + 'ABCD'[k] + '. ' + x), mx = Math.max(...o.map(x => x.length)), tot = o.join('').length;
            const v = mx > 15 ? o.join('\n') : tot > 24 ? [o.slice(0, 2).join('      '), o.slice(2).join('      ')].filter(Boolean).join('\n') : o.join('      ');
            block([{ v: no + (it.q || ''), s: 14.5, c: INKV, g: 4 }, { v, s: 13, c: INKV, ind: 16 }], null, 2, 4); a.push(no + 'ABCD'[it.a]);
          } else if (it.t === 'tf') { block([{ v: no + it.q, s: 14.5, c: INKV, g: 4 }, { v: '○ Đúng      ○ Sai', s: 13, hand: true, c: SAGE, ind: 16 }], null, 2, 4); a.push(no + (it.a ? 'Đúng' : 'Sai')); }
          else if (it.t === 'op') { block(it.q.map(q => ({ v: q, s: 14.5, c: INKV })), null, 2, 6); a.push(no + it.a.join(' / ')); }
          else if (it.t === 'cz') { block([{ v: no + it.z.map((z, k) => k % 2 ? '（＿＿＿＿）' : z).join(''), s: 14.5, c: INKV, g: 4 }, { v: it.v || '', s: 12, hand: true, c: SAGE, ind: 16 }], null, 2, 4); a.push(no + it.z.filter((_, k) => k % 2).join(' · ')); }
        });
        ans.push(`（${e.no}）  ` + a.join('    '));
      });
      answers.push([l, ans]);
    }
  }
  if (answers.length) {
    les = null; sec = 'Đáp án'; zh = '答案'; bg = ctx.bgs[li++ % ctx.bgs.length]; page('Đáp án', true, pick(SEC_STK.ans));
    answers.forEach(([l, ans, kind]) => { head(`Bài ${l.n} · ` + (kind || l.zh), 'tornk'); block(ans.map(a => ({ v: a, s: 12.5, c: INKV, g: 7 })), 'pCream', 12, 6); });
  }
  return pages;
}
/* ---------- Sổ học kiểu "giống trên web" (trang Tài liệu ôn của Bánh Mì): giấy trắng, song ngữ 2 cột, bảng từ ---------- */
const WR = '#C0392B', WBL = '#2F6FD0', WT = '#2C2520', WG = '#9A8F86', WP = '#C8553D', WROW = '#FFF6EC', WDIV = '#EFE3D6', WBOX = '#FDF1E4';
const WX = 40, WW = 515, WTOP = 58, WBOT = 806;
const VK = { '名': 'danh từ', '动': 'động từ', '形': 'tính từ', '副': 'phó từ', '连': 'liên từ', '介': 'giới từ', '量': 'lượng từ', '助': 'trợ từ', '代': 'đại từ', '数': 'số từ', '专名': 'tên riêng' };
function hocPagesWeb(doc) {
  const pages = [], marks = []; let pg = null, y = 0, run = '', les = null;
  const has = k => !doc.parts || doc.parts.includes(k);
  const sh = s => (pg.opt.sh || (pg.opt.sh = [])).push(s);
  const hl = (yy, c = WDIV, lw = 0.7) => sh({ k: 'l', x1: WX, y1: yy, x2: WX + WW, y2: yy, s: c, lw });
  function page() {
    pg = { id: id().replace('bj', 'pg'), tpl: 'blank', paper: 'white', w: PW, h: PH, opt: {}, items: [], name: run }; pages.push(pg);
    pg.items.push(T(short(doc.name, 60), WX, 24, WW / 2, 9, { c: WG }), T(run, WX + WW / 2, 24, WW / 2, 9, { c: WG, al: 'r' })); hl(40, WDIV, 0.8);
    y = WTOP;
  }
  const need = h => { if (!pg || y + h > WBOT) page(); };
  // mở một phần: trang mới nếu trang đang dở còn ít chỗ; ghi mốc cho mục lục
  function section(name, title) {
    run = les ? `Bài ${les.n} · ${name}` : name;
    if (!pg || y > WTOP + 4 && WBOT - y < 220) page(); else if (y > WTOP + 4) y += 18;
    pg.name = pg.name || run; marks.push([les ? 'Bài ' + les.n : name, les ? name : null, pg]);
    const t = T(title.toUpperCase(), WX, y, WW, 12.5, { b: true, c: WR }); pg.items.push(t); y += textH(t) + 6; hl(y, WR, 1); y += 12;
  }
  function lessonHead(l) {
    page(); run = `Bài ${l.n}`; pg.name = run + ' · Mở bài';
    const a = T(`BÀI ${l.n}  ${l.zh}`, WX, y, WW, 20, { b: true, c: WR }); pg.items.push(a); y += textH(a) + 2;
    const sub = [l.py, l.vi].filter(Boolean).join(' · '); if (sub) { const b = T(sub, WX, y, WW, 12, { c: '#8A5A44' }); pg.items.push(b); y += textH(b) + 4; }
    if (l.sub) { const c = T(l.sub, WX, y, WW, 10, { c: WG }); pg.items.push(c); y += textH(c) + 4; }
    y += 6; hl(y, WR, 1.6); y += 16; marks.push(['Bài ' + l.n, null, pg]);
  }
  // hàng 2 cột Trung | Việt, nền xen kẽ như bảng trên web
  function biRow(i, zh, vi, zs = 13.5) {
    const a = T(zh, WX + 24, 0, 258, zs, { c: WT }), b = T(vi, WX + 296, 0, WW - 302, 11.2, { c: '#4A3F38' });
    const hh = Math.max(textH(a), textH(b)) + 14; need(hh);
    if (i % 2) sh({ k: 'r', x: WX, y, w: WW, h: hh, f: WROW });
    pg.items.push(T(String(i + 1), WX + 4, y + 7, 18, 7.5, { c: WG })); a.y = y + 7; b.y = y + 8; pg.items.push(a, b); y += hh; hl(y);
  }
  function para(v, s, o = {}, x = WX, w = WW, g = 6) { const t = T(v, x, 0, w, s, o); need(textH(t) + g); t.y = y; pg.items.push(t); y += textH(t) + g; return t; }
  // khung nền nhạt quanh một nhóm dòng (đo trước, không tách trang thì vẽ khung)
  function boxed(lines, fill = WBOX, bar) {
    const pad = 10, its = lines.map(([v, s, o, g]) => { const t = T(v, WX + pad + (bar ? 8 : 0), 0, WW - pad * 2 - (bar ? 8 : 0), s, o); t._g = g ?? 5; return t; });
    const hh = its.reduce((a, t) => a + textH(t) + t._g, pad * 2 - its[its.length - 1]._g);
    if (hh < WBOT - WTOP - 40) { need(hh + 8); sh({ k: 'r', x: WX, y, w: WW, h: hh, f: fill, r: 6 }); if (bar) sh({ k: 'r', x: WX, y, w: 3, h: hh, f: bar }); let yy = y + pad; its.forEach(t => { t.y = yy; yy += textH(t) + t._g; delete t._g; pg.items.push(t); }); y += hh + 8; }
    else its.forEach(t => { const g = t._g; delete t._g; need(textH(t) + g); t.y = y; pg.items.push(t); y += textH(t) + g; });
  }
  const answers = [];
  for (const l of doc.lessons) {
    les = l; lessonHead(l);
    if (has('khoa') && (l.texts || []).length) {
      section('Song ngữ', 'Dịch bài khóa · Trung | Việt');
      l.texts.filter(t => (t.pairs || []).length).forEach(t => {
        if (t.zh && t.zh !== '课文') { need(60); const a = para(t.zh, 13, { b: true, c: WBL }, WX, WW, 2); if (t.vi) para(t.vi, 10, { c: WG }, WX, WW, 8); else y += 6; }
        hl(y); (t.pairs || []).forEach((p, i) => biRow(i, p[0], p[1])); y += 14;
      });
    }
    const dpairs = (l.texts || []).flatMap(t => t.pairs || []).filter(p => p[0] && p[1]);
    if (has('dich') && dpairs.length) {
      const vz = doc.dich === 'vz', ans = [];
      section('Luyện dịch', vz ? 'Luyện dịch · Việt → Trung' : 'Luyện dịch · Trung → Việt');
      para(vz ? 'Đọc tiếng Việt, tự viết chữ Hán vào cột bên phải · chạm băng dán để xem đáp án' : 'Đọc tiếng Trung, tự viết tiếng Việt vào cột bên phải · chạm băng dán để xem đáp án', 10, { c: WG }, WX, WW, 10);
      // 2 cột như trên web: câu gốc bên trái | ô kẻ dòng để viết bên phải
      const CX = WX + 24, CW = 242, RX = WX + 286, RW = WW - 290;
      const colHead = () => { need(22); pg.items.push(T(vz ? 'Tiếng Việt' : 'Tiếng Trung', CX, y + 3, CW, 9, { b: true, c: WG }), T(vz ? 'Viết tiếng Trung' : 'Viết tiếng Việt', RX + 6, y + 3, RW, 9, { b: true, c: WG })); y += 18; hl(y, WR, 0.8); };
      let n = 0;
      (l.texts || []).filter(t => (t.pairs || []).some(p => p[0] && p[1])).forEach(t => {
        if (t.zh && t.zh !== '课文') { need(80); para(t.zh, 13, { b: true, c: WBL }, WX, WW, 6); }
        colHead(); let lastPg = pg;
        t.pairs.filter(p => p[0] && p[1]).forEach(pr => {
          const src = vz ? pr[1] : pr[0], a = T(src, CX, 0, CW, vz ? 11.5 : 13.5, { c: WT }), an = T(vz ? pr[0] : pr[1], CX, 0, CW, vz ? 13 : 10.5, { c: WBL });
          const nl = Math.min(5, Math.max(2, Math.ceil(textH(a) / 24) + 1)), hh = Math.max(textH(a) + textH(an) + 30, nl * 24 + 10);
          need(hh); if (pg !== lastPg) { colHead(); lastPg = pg; }
          if (n % 2) sh({ k: 'r', x: WX, y, w: WW, h: hh, f: WROW });
          sh({ k: 'l', x1: RX, y1: y, x2: RX, y2: y + hh, s: WDIV, lw: 0.8 });
          for (let k = 1; k <= nl; k++) sh({ k: 'l', x1: RX + 8, y1: y + 4 + k * 24 - 2, x2: WX + WW - 6, y2: y + 4 + k * 24 - 2, s: '#E3D6C8', lw: 0.7 });
          pg.items.push(T(String(n + 1), WX + 4, y + 7, 18, 7.5, { c: WG })); a.y = y + 7; an.y = y + 7 + textH(a) + 10; pg.items.push(a, an, ansTape(an, n)); y += hh; hl(y);
          n++;
        });
        y += 14;
      });
    }
    if (has('ct') && ctN(l)) {
      section('Câu trọng tâm', `Câu trọng tâm · ${ctN(l)} câu`);
      para('Chữ đỏ là cấu trúc cần nhớ', 10, { c: WG }, WX, WW, 8);
      l.ct.forEach(g => {
        if (l.ct.length > 1 && g.t) { need(70); para(g.t, 12.5, { b: true, c: WBL }, WX, WW, 4); hl(y, WDIV, 0.8); y += 4; }
        g.ex.forEach((e, i) => {
          const z = ctZ(e.s, e.d ? '★ ' : ''), a = T(z.v, WX + 24, 0, WW - 28, 13.5, { c: WT, hr: z.hr }), b = T(e.py || '', WX + 24, 0, WW - 28, 10.5, { c: '#8C6D4F' }), c = T(e.vi || '', WX + 24, 0, WW - 28, 11, { c: '#4A3F38' });
          const hh = textH(a) + textH(b) + textH(c) + 20; need(hh);
          if (i % 2) sh({ k: 'r', x: WX, y, w: WW, h: hh, f: WROW });
          pg.items.push(T(String(e.no), WX + 2, y + 9, 20, 8, { c: WG })); a.y = y + 7; b.y = a.y + textH(a) + 2; c.y = b.y + textH(b) + 2; pg.items.push(a, b, c); y += hh; hl(y);
        });
        y += 10;
      });
    }
    if (has('fx') && (l.fix || []).length) {
      section('Sửa câu sai', 'Sửa câu sai');
      para('Tự sửa câu ✗ vào dòng kẻ trước · chạm băng dán để xem câu ✓', 10, { c: WG }, WX, WW, 10);
      l.fix.forEach((x, i) => {
        const w = T('✗ ' + x.w, WX + 24, 0, WW - 28, 13, { c: '#B4532A' }), vv = T(x.vi || '', WX + 24, 0, WW - 28, 10.5, { c: '#4A3F38' }), ok = T('✓ ' + x.r, WX + 24, 0, WW - 30, 13, { c: WT }), py = T(x.py || '', WX + 24, 0, WW - 30, 10, { c: WP }), nt = x.note ? T('💡 ' + x.note, WX + 24, 0, WW - 30, 10.5, { c: '#4A3F38' }) : null;
        const ah = textH(ok) + 2 + textH(py) + (nt ? 2 + textH(nt) : 0), hh = 7 + textH(w) + 2 + textH(vv) + 2 * 24 + 10 + ah + 14; need(hh);
        pg.items.push(T(String(i + 1), WX + 2, y + 9, 20, 8, { c: WG })); w.y = y + 7; vv.y = w.y + textH(w) + 2; pg.items.push(w, vv); let yy = vv.y + textH(vv);
        for (let k = 1; k <= 2; k++) sh({ k: 'l', x1: WX + 24, y1: yy + k * 24 - 2, x2: WX + WW - 6, y2: yy + k * 24 - 2, s: '#E3D6C8', lw: 0.7 });
        yy += 2 * 24 + 10; ok.y = yy; py.y = yy + textH(ok) + 2; pg.items.push(ok, py); if (nt) { nt.y = py.y + textH(py) + 2; pg.items.push(nt); }
        pg.items.push({ id: id(), t: 'tp', x1: WX + 18, y1: yy + ah / 2, x2: WX + WW - 2, y2: yy + ah / 2, w: ah + 8, c: i % 2 ? '#A5D8FF' : '#FFB3C7', pat: 1, so: 1, g: 1 });
        y += hh; hl(y);
      });
      y += 10;
    }
    if (has('rv') && ctN(l)) {
      section('Dịch ngược', 'Tự dịch ngược · Việt → Trung');
      para('Đọc tiếng Việt, tự viết chữ Hán vào cột bên phải · chạm băng dán để xem đáp án', 10, { c: WG }, WX, WW, 10);
      const CX = WX + 24, CW = 242, RX = WX + 286;
      const colHead = () => { need(22); pg.items.push(T('Tiếng Việt', CX, y + 3, CW, 9, { b: true, c: WG }), T('Viết tiếng Trung', RX + 6, y + 3, WW - 290, 9, { b: true, c: WG })); y += 18; hl(y, WR, 0.8); };
      colHead(); let lastPg = pg, n = 0;
      l.ct.forEach(g => g.ex.forEach(e => {
        const z = ctZ(e.s), a = T((e.vi || '').replace(/\s*\(=.*?\)\s*$/, ''), CX, 0, CW, 11.5, { c: WT }), an = T(z.v, CX, 0, CW, 13, { c: WBL, hr: z.hr });
        const nl = Math.min(5, Math.max(2, Math.ceil(textH(a) / 24) + 1)), hh = Math.max(textH(a) + textH(an) + 30, nl * 24 + 10);
        need(hh); if (pg !== lastPg) { colHead(); lastPg = pg; }
        if (n % 2) sh({ k: 'r', x: WX, y, w: WW, h: hh, f: WROW });
        sh({ k: 'l', x1: RX, y1: y, x2: RX, y2: y + hh, s: WDIV, lw: 0.8 });
        for (let k = 1; k <= nl; k++) sh({ k: 'l', x1: RX + 8, y1: y + 4 + k * 24 - 2, x2: WX + WW - 6, y2: y + 4 + k * 24 - 2, s: '#E3D6C8', lw: 0.7 });
        pg.items.push(T(String(e.no), WX + 2, y + 7, 20, 7.5, { c: WG })); a.y = y + 7; an.y = y + 7 + textH(a) + 10; pg.items.push(a, an, ansTape(an, n)); y += hh; hl(y); n++;
      }));
      y += 14;
    }
    if (has('tu') && (l.vocab || []).length) {
      section('Từ vựng', `Từ vựng · ${l.vocab.length} từ`);
      l.vocab.forEach((v, i) => {
        const hz = T(v[0], WX + 24, 0, 150, 16, { b: true, c: WT }), py = T(v[1] || '', WX + 186, 0, 140, 11.5, { c: WP }), ty = VK[v[2]] || v[2] || '';
        const tt = ty ? T(ty, WX + 186, 0, 140, 8.5, { c: WG }) : null, mn = T(v[3] || '', WX + 334, 0, WW - 338, 11.5, { c: WT });
        const hh = Math.max(textH(hz), textH(py) + (tt ? textH(tt) + 1 : 0), textH(mn)) + 14; need(hh);
        pg.items.push(T(String(i + 1), WX + 4, y + 10, 18, 7.5, { c: WG })); hz.y = y + 6; py.y = y + 7; mn.y = y + 8; pg.items.push(hz, py, mn);
        if (tt) { tt.y = y + 7 + textH(py) + 1; pg.items.push(tt); } y += hh; hl(y);
      });
      y += 10;
    }
    if (has('np') && ((l.notes || []).length || (l.grammar || []).length)) {
      section((l.grammar || []).length ? 'Ngữ pháp' : 'Chú thích', (l.grammar || []).length ? 'Ngữ pháp' : 'Chú thích');
      (l.grammar || []).forEach((g, gi) => {
        need(90); para(`${gi + 1}. ${g.title}`, 13.5, { b: true, c: WR }, WX, WW, 6);
        if ((g.f || []).length) boxed(g.f.map(f => ['• ' + f, 12, { b: true, c: WT }]));
        if (g.note) para(g.note, 11.2, { c: '#4A3F38' }, WX, WW, 8);
        if ((g.ex || []).length) boxed(g.ex.flatMap(e => [[e[0], 13, { c: WT }, 1], [e[1], 10.5, { c: WG }, 7]]), '#FFFBF6', WR);
        if ((g.warn || []).length) g.warn.forEach(w => para('⚠ ' + w, 10.8, { c: '#B4532A' }, WX, WW, 5));
        y += 8;
      });
      if ((l.notes || []).length) {
        if ((l.grammar || []).length) { need(60); para('CHÚ THÍCH', 11, { b: true, c: WR }, WX, WW, 6); }
        l.notes.forEach(nt => { para('✦ ' + nt[0], 12.5, { b: true, c: WT }, WX, WW, 2); para(nt[1], 11, { c: '#4A3F38' }, WX + 14, WW - 14, 8); });
      }
    }
    if (has('bt') && (l.ex || []).length) {
      section('Bài tập', 'Bài tập');
      const ans = [];
      l.ex.forEach(e => {
        need(80); boxed([[`（${e.no}）${e.h}`, 12.5, { b: true, c: WT }, 2], ...(e.hv ? [[e.hv, 10.5, { c: WG }, 0]] : [])]);
        const a = [];
        e.items.forEach((it, i) => {
          const no = (i + 1) + '. ';
          if (it.t === 'mc') {
            const o = it.o.map((x, k) => '○ ' + 'ABCD'[k] + '. ' + x), mx = Math.max(...o.map(x => x.length)), tot = o.join('').length;
            const v = mx > 15 ? o.join('\n') : tot > 24 ? [o.slice(0, 2).join('      '), o.slice(2).join('      ')].filter(Boolean).join('\n') : o.join('      ');
            const q = T(no + (it.q || ''), WX, 0, WW, 13, { c: WT }), op = T(v, WX + 16, 0, WW - 16, 12, { c: WT }); need(textH(q) + textH(op) + 12);
            q.y = y; y += textH(q) + 3; op.y = y; y += textH(op) + 10; pg.items.push(q, op); a.push(no + 'ABCD'[it.a]);
          } else if (it.t === 'tf') { para(no + it.q, 13, { c: WT }, WX, WW, 3); para('○ Đúng      ○ Sai', 11.5, { c: WG }, WX + 16, WW - 16, 10); a.push(no + (it.a ? 'Đúng' : 'Sai')); }
          else if (it.t === 'op') { it.q.forEach(q => para(q, 13, { c: WT }, WX, WW, 6)); y += 4; a.push(no + it.a.join(' / ')); }
          else if (it.t === 'cz') { para(no + it.z.map((z, k) => k % 2 ? '（＿＿＿＿）' : z).join(''), 13, { c: WT }, WX, WW, 3); if (it.v) para(it.v, 10.5, { c: WG }, WX + 16, WW - 16, 10); a.push(no + it.z.filter((_, k) => k % 2).join(' · ')); }
        });
        ans.push(`（${e.no}）  ` + a.join('    ')); y += 6;
      });
      answers.push([l, ans]);
    }
  }
  if (answers.length) {
    les = null; run = 'Đáp án'; page(); pg.name = 'Đáp án'; marks.push(['Đáp án', null, pg]);
    const t = T('ĐÁP ÁN', WX, y, WW, 20, { b: true, c: WR, al: 'c' }); pg.items.push(t); y += textH(t) + 14;
    answers.forEach(([l, ans, kind]) => { need(60); para(`Bài ${l.n} · ` + (kind || l.zh), 12.5, { b: true, c: WR }, WX, WW, 4); hl(y, WR, 0.8); y += 8; ans.forEach(a => para(a, 11.5, { c: WT }, WX, WW, 6)); y += 10; });
  }
  return { pages, marks };
}
async function buildHocWeb(doc) {
  const smp = 'BÀI Bài Từ vựng Song ngữ Đáp án ừ ớ ậ ễ ư ơ đ ' + (doc.lessons || []).map(l => (l.zh || '') + (l.vi || '')).join('').slice(0, 300);
  await Promise.race([Promise.all(['500 12px', '700 12px'].map(w => document.fonts.load(w + ' ' + TFONT, smp).catch(() => {}))), new Promise(r => setTimeout(r, 3000))]);
  vi = 0; const { pages, marks } = hocPagesWeb(doc);
  // mục lục: mỗi bài 1 dòng bấm được, dưới ghi số trang từng phần
  const groups = []; marks.forEach(([h, sub, p]) => { let g = groups[groups.length - 1]; if (!sub || !g || g.h !== h) { if (!sub) { groups.push({ h, p, subs: [] }); return; } g = { h, p, subs: [] }; groups.push(g); } if (!g.subs.some(s => s[0] === sub)) g.subs.push([sub, p]); });
  const nToc = Math.max(1, Math.ceil(groups.length / 16)), PER = Math.ceil(groups.length / nToc), pno = p => pages.indexOf(p) + nToc + 1, tocs = [];
  for (let t = 0; t < nToc; t++) {
    const toc = { id: id().replace('bj', 'pg'), tpl: 'blank', paper: 'white', w: PW, h: PH, opt: { sh: [] }, items: [], name: nToc > 1 ? 'Mục lục ' + (t + 1) : 'Mục lục' };
    toc.items.push(T('MỤC LỤC', WX, 56, WW, 22, { b: true, c: WR, al: 'c' }), T(short(doc.name, 70), WX, 90, WW, 11, { c: WG, al: 'c' }));
    toc.opt.sh.push({ k: 'l', x1: WX, y1: 116, x2: WX + WW, y2: 116, s: WR, lw: 1.2 });
    groups.slice(t * PER, t * PER + PER).forEach((g, k) => {
      const yy = 132 + k * 42, l = doc.lessons.find(x => 'Bài ' + x.n === g.h);
      toc.items.push({ id: id(), t: 'ln', r: 1, x: WX, y: yy, w: WW, h: 24, to: g.p.id, tx: short(g.h + (l ? ' · ' + l.zh + (l.vi ? ' · ' + l.vi : '') : ''), 56), n: pno(g.p) });
      if (g.subs.length) { const tt = T(g.subs.map(([s, p]) => s + ' ' + pno(p)).join('  ·  '), WX + 16, yy + 25, WW - 20, 10, { c: WG }); tt.pl = g.subs.map(([s, p]) => [s, p.id]); toc.items.push(tt); }
    });
    tocs.push(toc);
  }
  pages.forEach(p => { if (!p.opt.sh) delete p.opt.sh; });
  return [...tocs, ...pages];
}
/** dựng sổ học: mục lục (có liên kết) + các trang */
export async function buildHoc(doc) {
  if (doc.style === 'web') return buildHocWeb(doc);
  const VI = 'Mục lục Từ mới Bài khóa Ngữ pháp Chú thích Bài tập Đáp án Ôn ừ ớ ậ ễ ư ơ đ ă â ê ô ợ ữ ỷ ẫ ổ ọ ạ ả ã ấ ầ ẩ ắ ằ ẳ ẵ ặ ế ề ể ệ ố ồ ỗ ộ ớ ờ ở ỡ ứ ử ự ỳ ỹ ỵ í ì ỉ ĩ ị';
  const ZHT = Object.values(ZHN).join('') + (doc.lessons || []).map(l => (l.zh || '') + (l.vi || '')).join('');
  const fonts = ['torn', 'tornk', 'tornolive', 'zhcal', ...HSTYLES].flatMap(st => [want(fontFor(st, 40, 'Bài'), VI + ' ' + ZHT), want(fontFor(st, 40, '课文'), ZHT)]);
  await Promise.race([Promise.all(fonts), new Promise(r => setTimeout(r, 2500))]);
  const ctx = { bgs: shuffle(BGS), hs: pick(HSTYLES), ban: shuffle(BANS) };
  vi = 0; const pages = hocPages(doc, ctx);
  // mục lục: mỗi bài 1 dòng (bấm để tới trang mở bài), bên dưới ghi số trang từng phần
  const groups = []; let gcur = null; const seen = new Set();
  pages.forEach(p => { if (seen.has(p.name)) return; seen.add(p.name); const [h, sub] = p.name.split(' · ');
    if (!sub || sub === 'Mở bài' || !gcur || gcur.h !== h) { gcur = { h, p, subs: sub && sub !== 'Mở bài' && /^(Câu trọng tâm|Sửa câu sai|Dịch ngược|Ngữ pháp|Chú thích)/.test(sub) ? [[sub, p]] : [] }; groups.push(gcur); } else gcur.subs.push([sub, p]); });
  const nToc = Math.max(1, Math.ceil(groups.length / 13)), PER = Math.ceil(groups.length / nToc), tocs = [];
  const pno = p => pages.indexOf(p) + nToc + 1;
  for (let t = 0; t < nToc; t++) {
    const toc = newPage(nToc > 1 ? 'Mục lục ' + (t + 1) : 'Mục lục', 'blank', ctx.bgs[(t + 1) % ctx.bgs.length].k);
    const bg0 = ctx.bgs[(t + 1) % ctx.bgs.length], top = header(toc.items, bg0, ctx.hs, '目录', 'Mục lục', short(doc.name, 50), true, ctx.ban[0]);
    if (t === 0) toc.items.push(V(pick(SEC_STK.toc), bg0.stx, 60, 62));
    groups.slice(t * PER, t * PER + PER).forEach((g, k) => {
      const yy = top + k * 40, l = doc.lessons.find(x => 'Bài ' + x.n === g.h);
      toc.items.push({ id: id(), t: 'ln', r: 1, x: X0, y: yy, w: XW, h: 24, to: g.p.id, tx: short(g.h + (l ? ' · ' + l.zh + (l.vi ? ' · ' + l.vi : '') : ''), 52), n: pno(g.p) });
      if (g.subs.length) { const pl = [...new Map(g.subs.map(([s, p]) => [/^(Từ mới|Luyện viết|Luyện dịch|Bài tập|Ngữ pháp|Chú thích|Câu trọng tâm|Sửa câu sai|Dịch ngược)/.test(s) ? s.replace(/ [\u4e00-\u9fff]+$/, '') : 'Bài khóa', p]).reverse()).entries()].reverse(); const tt = T(pl.map(([s, p]) => s + ' ' + pno(p)).join('  ·  '), X0 + 16, yy + 25, XW - 20, 10.5, { hand: true, c: SAGE }); tt.pl = pl.map(([s, p]) => [s, p.id]); toc.items.push(tt); }
    });
    tocs.push(toc);
  }
  return [...tocs, ...pages];
}
