/* Sổ Mây · trang mẫu trang trí học ngoại ngữ (kiểu bullet journal): tiêu đề chữ uốn, nhãn, hình vẽ — mọi thứ đều kéo/sửa/xoá được */
import { ST, labelW, labelH, want, doodleSize } from './deco.js';

const PW = 595, PH = 842;
let n = 0; const id = () => 'bj' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
const GRAY = '#CBD3E6', INK = '#3B4766';
// nhãn: cx = tâm ngang (hoặc x trái nếu left)
function L(st, lb, cx, y, o = {}) {
  const h = o.h || labelH(st), w = o.w || labelW(st, lb, h);
  return { id: id(), t: 'k', st, lb, c: o.c || ST[st].c, x: o.left ? cx : cx - w / 2, y, w, h };
}
// chữ đánh máy (hand = phông viết tay)
function T(v, x, y, w, s, o = {}) { return { id: id(), t: 'x', x, y, w, s, c: o.c || INK, b: o.b || undefined, ff: o.hand ? 'hand' : undefined, v }; }
// hình vẽ trang trí
function K(k, cx, cy, sc = 1) { const [w, h] = doodleSize(k); return { id: id(), t: 'k', src: 'deco:' + k, x: cx - w * sc / 2, y: cy - h * sc / 2, w: w * sc, h: h * sc }; }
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
  } }
];

/** tạo trang theo mẫu: đo nhãn sau khi phông đã tải để chiều rộng đúng */
export async function buildBujo(k) {
  const B = BUJO.find(x => x.k === k); if (!B) return null;
  const first = B.make();
  await Promise.race([Promise.all(first.items.filter(x => x.lb).map(x => want(ST[x.st].f(x.h), x.lb))), new Promise(r => setTimeout(r, 2500))]);
  const pg = B.make();
  return { tpl: pg.tpl, paper: 'white', w: PW, h: PH, opt: {}, items: pg.items, name: B.n };
}
