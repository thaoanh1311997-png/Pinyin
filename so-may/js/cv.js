/* Sổ Mây · CV & Portfolio: điền 1 form ngắn → tạo sổ có trang CV + trang dự án.
   Khối màu, khung ảnh, icon, thanh kỹ năng nằm trong pg.opt.sh (render.js drawShapes);
   chữ là ô chữ thường nên chạm vào sửa được hết. Bố cục tự co giãn cho vừa đẹp 1 trang. */
import { $, $$, h, esc, toast, sheet, busy, pickFile } from './ui.js';
import { textH, TFONT, SERIF } from './render.js';

const PW = 595, PH = 842, KEY = 'sm.cv';
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const wr = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

/* ---------- tiêu đề mục theo ngôn ngữ ---------- */
const HD = {
  vi: { ct: 'Liên hệ', pf: 'Giới thiệu', ex: 'Kinh nghiệm làm việc', ed: 'Học vấn', sk: 'Kỹ năng', lg: 'Ngoại ngữ', hb: 'Sở thích', ce: 'Chứng chỉ & Giải thưởng', pj: 'Dự án', port: 'Portfolio', more: 'Tiếp theo' },
  en: { ct: 'Contact', pf: 'Profile', ex: 'Work Experience', ed: 'Education', sk: 'Skills', lg: 'Languages', hb: 'Interests', ce: 'Certificates & Awards', pj: 'Project', port: 'Portfolio', more: 'Continued' },
  zh: { ct: '联系方式', pf: '个人简介', ex: '工作经历', ed: '教育背景', sk: '专业技能', lg: '语言能力', hb: '兴趣爱好', ce: '证书与奖项', pj: '项目', port: '作品集', more: '续' }
};
const ICON = { ct: 'phone', pf: 'person', ex: 'work', ed: 'school', sk: 'star', lg: 'lang', hb: 'heart', ce: 'award', pj: 'folder' };
export const ACCS = ['#3E5C9A', '#2F7D6B', '#B4536A', '#8A5A2B', '#5B4B9A', '#2B2F3A'];
export const JOBS = [['office', '🏢 Văn phòng'], ['sales', '💼 Kinh doanh'], ['zh', '🀄 Tiếng Trung · Phiên dịch'], ['teach', '📚 Giáo dục'], ['creative', '🎨 Sáng tạo'], ['it', '💻 Công nghệ'], ['service', '🛎️ Dịch vụ'], ['health', '🩺 Y tế']];
export const VIBES = [['mini', '⚪ Tối giản'], ['cute', '🧸 Dễ thương'], ['floral', '🌸 Hoa lá'], ['vintage', '📜 Vintage'], ['china', '🏮 Trung Hoa'], ['bold', '✨ Nổi bật']];

/* ---------- kho mẫu ----------
   L: bố cục (side cột trái · hero dải đầu trang · split tối giản · art nền vẽ)
   dk: màu khối lớn (2 màu chuyển), acc: màu nhấn, lt: nền nhạt, on/sub: chữ trên khối màu,
   hs: kiểu tiêu đề mục (icon/bar/under), serif: tên chữ có chân, deco: hoạ tiết */
const DK = { on: '#FFFFFF', sub: 'rgba(255,255,255,.78)' }, LT = { on: '#26304A', sub: '#5F6B86' };
export const TPL = [
  { k: 'navy', n: 'Thanh lịch', L: 'diag', dk: ['#22365F', '#2F4A7D'], acc: '#2F4A7D', hi: '#E3B95F', lt: '#EEF2FA', ...DK, hs: 'icon', deco: 'circles', job: ['office', 'sales', 'it'], vibe: ['bold'] },
  { k: 'emerald', n: 'Ngọc lục bảo', L: 'rside', dk: ['#134E48', '#1F6F63'], acc: '#1F6F63', hi: '#9FE3C9', lt: '#EAF5F1', ...DK, hs: 'icon', deco: 'dots', job: ['health', 'office', 'service'], vibe: ['bold'] },
  { k: 'plum', n: 'Mận chín', L: 'bento', bgA: '#F7EFF6', bgB: '#EEE1EF', dk: ['#4A2346', '#6D3466'], acc: '#8A3F7F', hi: '#F2B6D8', lt: '#F7EEF5', ...DK, hs: 'bar', serif: 1, deco: 'circles', job: ['creative', 'service', 'sales'], vibe: ['bold'] },
  { k: 'graphite', n: 'Than chì cam', L: 'rside', dk: ['#23262E', '#353A45'], acc: '#E0762F', hi: '#F3A266', lt: '#F6F1EC', ...DK, hs: 'bar', deco: 'lines', job: ['it', 'creative', 'office'], vibe: ['bold', 'mini'] },
  { k: 'blush', n: 'Hồng phấn', L: 'bento', bgA: '#FDF2F5', bgB: '#F8E3EB', dk: ['#D9668A', '#F0A0B8'], acc: '#C24F72', hi: '#C24F72', lt: '#FDF1F5', ...LT, hs: 'icon', serif: 1, deco: 'dots', job: ['service', 'teach', 'creative'], vibe: ['cute'] },
  { k: 'sky', n: 'Trời xanh', L: 'bento', bgA: '#F0F6FD', bgB: '#E1EDFA', dk: ['#3F7FCB', '#79AEE6'], acc: '#2F6DB5', hi: '#2F6DB5', lt: '#EFF5FD', ...LT, hs: 'icon', deco: 'circles', job: ['teach', 'health', 'office'], vibe: ['cute', 'mini'] },
  { k: 'imperial', n: 'Son đỏ', L: 'rside', dk: ['#7E1F1B', '#A8322D'], acc: '#A8322D', hi: '#E8C170', lt: '#FBF1E8', ...DK, hs: 'bar', serif: 1, deco: 'gold', paper: '#FFFBF4', job: ['zh', 'sales'], vibe: ['china', 'bold'] },
  { k: 'teal', n: 'Tươi mới', L: 'hero', dk: ['#1F7A6C', '#35A08C'], acc: '#1F7A6C', lt: '#EDF7F4', ...DK, hs: 'icon', deco: 'wave', job: ['health', 'service', 'teach'], vibe: ['bold'] },
  { k: 'violet', n: 'Tím sáng tạo', L: 'diag', dk: ['#4B3A8C', '#7A5BC7'], acc: '#5B45A8', lt: '#F2EFFA', ...DK, hs: 'icon', deco: 'circles', job: ['creative', 'it'], vibe: ['bold'] },
  { k: 'coral', n: 'San hô', L: 'bento', bgA: '#FEF3EF', bgB: '#FBE3DA', dk: ['#E0644F', '#F2927A'], acc: '#D4513C', lt: '#FDF1EE', ...DK, hs: 'bar', deco: 'wave', job: ['service', 'sales', 'creative'], vibe: ['cute', 'bold'] },
  { k: 'ocean', n: 'Đại dương', L: 'hero', dk: ['#123B6B', '#1E64A8'], acc: '#1E5A98', lt: '#EEF4FB', ...DK, hs: 'under', deco: 'lines', job: ['office', 'it', 'sales'], vibe: ['bold', 'mini'] },
  { k: 'sage', n: 'Xanh lá xô thơm', L: 'center', dk: ['#5E7A5A', '#86A27E'], acc: '#4F6B4B', lt: '#F2F6EF', ...DK, hs: 'icon', serif: 1, deco: 'wave', paper: '#FFFEF9', job: ['teach', 'health', 'service'], vibe: ['vintage', 'floral'] },
  { k: 'noir', n: 'Đen vàng sang trọng', L: 'center', dk: ['#15171C', '#2A2D35'], acc: '#A9822F', hi: '#D9B25F', lt: '#F7F3EA', ...DK, hs: 'under', serif: 1, deco: 'gold', job: ['office', 'sales', 'zh'], vibe: ['bold'] },
  { k: 'ink', n: 'Tối giản đen', L: 'split', dk: ['#2B2F3A', '#2B2F3A'], acc: '#2B2F3A', lt: '#F2F3F6', ...LT, hs: 'under', serif: 1, job: ['office', 'it', 'zh'], vibe: ['mini'] },
  { k: 'cocoa', n: 'Nâu cổ điển', L: 'split', dk: ['#5E3B1C', '#A87445'], acc: '#8A5A2B', hi: '#B08850', lt: '#F3EADF', ...LT, hs: 'under', serif: 1, paper: '#FBF6EE', job: ['office', 'teach', 'zh'], vibe: ['vintage', 'mini'] },
  { k: 'blue', n: 'Xanh chuyên nghiệp', L: 'split', dk: ['#2F5FD0', '#4F7BEA'], acc: '#2F5FD0', lt: '#EEF3FE', ...LT, hs: 'icon', job: ['it', 'office', 'sales'], vibe: ['mini', 'bold'] },
  { k: 'peach', n: 'Đào dễ thương', L: 'bento', bgA: '#FFF5EF', bgB: '#FCE5D9', dk: ['#F29B7E', '#F7B79F'], acc: '#D66F4F', lt: '#FDF0EA', ...LT, hs: 'icon', job: ['teach', 'service', 'creative'], vibe: ['cute'] },
  { k: 'editorial', n: 'Tạp chí xanh rêu', L: 'editorial', dk: ['#1E3A34', '#1E3A34'], acc: '#2F7D6B', lt: '#EEF5F2', ...LT, hs: 'under', serif: 1, job: ['office', 'zh', 'teach'], vibe: ['mini', 'vintage'] },
  { k: 'wine', n: 'Tạp chí rượu vang', L: 'editorial', dk: ['#4A1626', '#4A1626'], acc: '#9B2C4B', lt: '#F8EEF1', ...LT, hs: 'under', serif: 1, paper: '#FFFCF8', job: ['creative', 'sales', 'service'], vibe: ['vintage', 'bold'] },
  { k: 'framenavy', n: 'Khung xanh than', L: 'frame', dk: ['#1D2F57', '#36508A'], acc: '#2E4A86', hi: '#D9AE4E', lt: '#EEF2FA', ...LT, hs: 'icon', serif: 1, job: ['office', 'sales', 'it'], vibe: ['bold'] },
  { k: 'framesage', n: 'Khung xô thơm', L: 'frame', dk: ['#7C9A78', '#A9C2A2'], acc: '#4F6B4B', hi: '#C8A55A', lt: '#F1F6EF', ...LT, hs: 'bar', serif: 1, paper: '#FFFEF8', job: ['teach', 'health', 'service'], vibe: ['floral', 'vintage'] },
  { k: 'wavemint', n: 'Sóng bạc hà', L: 'wave', dk: ['#1E8C82', '#46B8A8'], acc: '#1E8C82', hi: '#D8FFF7', lt: '#EAF7F5', ...DK, hs: 'icon', job: ['health', 'service', 'teach'], vibe: ['cute', 'bold'] },
  { k: 'wavepink', n: 'Sóng hồng đào', L: 'wave', dk: ['#E0708C', '#F3A2B4'], acc: '#C9506E', hi: '#FFFFFF', lt: '#FDEFF3', ...DK, hs: 'icon', serif: 1, job: ['service', 'creative', 'sales'], vibe: ['cute'] },
  { k: 'ribbonindigo', n: 'Ruy băng chàm', L: 'ribbon', dk: ['#2B2E83', '#4F55C9'], acc: '#3B3FA6', hi: '#FFB547', on2: '#3A2600', lt: '#F0F1FB', ...LT, hs: 'icon', job: ['it', 'office', 'creative'], vibe: ['bold'] },
  { k: 'ribbonforest', n: 'Ruy băng rừng thông', L: 'ribbon', dk: ['#1F4D3A', '#2F6E54'], acc: '#2F6E54', hi: '#E9C46A', on2: '#2B2205', lt: '#EFF5F1', ...LT, hs: 'bar', serif: 1, job: ['teach', 'zh', 'office'], vibe: ['vintage', 'bold'] },
  { k: 'monoorange', n: 'Đen trắng cam', L: 'mono', dk: ['#15171C', '#15171C'], acc: '#F26B1D', lt: '#F4F4F5', ...LT, hs: 'under', job: ['creative', 'it', 'sales'], vibe: ['mini', 'bold'] },
  { k: 'monoblue', n: 'Đen trắng xanh', L: 'mono', dk: ['#15171C', '#15171C'], acc: '#2563EB', lt: '#F3F5F9', ...LT, hs: 'under', job: ['it', 'office', 'zh'], vibe: ['mini'] },
  { k: 'navygold', n: 'Xanh vàng hoàng gia', L: 'side', bg: 'navygold', sw: 192, ph: [96, 146, 75], hb: 116, dk: ['#0C2652', '#0C2652'], acc: '#1E3F7A', hi: '#E1B54F', lt: '#EFF3FA', ...DK, hs: 'icon', serif: 1, job: ['office', 'sales', 'zh'], vibe: ['bold', 'vintage'] },
  { k: 'rosegold', n: 'Hồng mẫu đơn', L: 'side', bg: 'rosegold', nc: '#8E3A50', mb: 100, sw: 192, ph: [96, 146, 75], hb: 116, dk: ['#C27F89', '#C27F89'], acc: '#A8485F', hi: '#FFFFFF', lt: '#FCEFF2', on: '#FFFFFF', sub: 'rgba(255,255,255,.85)', hs: 'icon', serif: 1, job: ['service', 'creative', 'teach'], vibe: ['floral', 'cute'] },
  { k: 'redgold', n: 'Hồng phúc đỏ vàng', L: 'side', bg: 'redgold', sw: 193, ph: [97, 144, 72], hb: 119, mb: 84, nc: '#9E1B17', dk: ['#A3120F', '#A3120F'], acc: '#A3120F', hi: '#F1C56A', lt: '#FBF0DC', ...DK, hs: 'bar', serif: 1, job: ['zh', 'sales', 'office'], vibe: ['china', 'bold'] },
  { k: 'greengold', n: 'Lá bạc hà vàng', L: 'side', bg: 'greengold', sw: 192, ph: [96, 146, 75], hb: 116, mb: 84, nc: '#0B4A33', dk: ['#0B4A33', '#0B4A33'], acc: '#1F6B4E', hi: '#E3C46E', lt: '#EEF5EF', ...DK, hs: 'icon', serif: 1, job: ['health', 'teach', 'office'], vibe: ['floral', 'bold'] },
  { k: 'lavender', n: 'Oải hương', L: 'side', bg: 'lavender', sw: 192, ph: [96, 146, 75], hb: 116, mb: 112, nc: '#5B3F98', dk: ['#9C84D0', '#9C84D0'], acc: '#4A2F8C', hi: '#4A2F8C', lt: '#F4F0FB', on: '#2E1F5E', sub: '#3E2F6E', hs: 'icon', serif: 1, job: ['teach', 'service', 'creative'], vibe: ['floral', 'cute'] },
  { k: 'plumink', n: 'Mai thủy mặc', L: 'art', bg: 'ink', acc: '#9E2F2F', lt: 'rgba(255,255,255,.7)', ...LT, hs: 'bar', serif: 1, job: ['zh', 'teach', 'office'], vibe: ['china', 'vintage'] },
  { k: 'kawaii', n: 'Mây cầu vồng', L: 'art', bg: 'kawaii', nw: 245, acc: '#7A6BC4', lt: 'rgba(255,255,255,.72)', ...LT, hs: 'icon', job: ['teach', 'service', 'creative'], vibe: ['cute'] }
];
export const tplOf = k => TPL.find(t => t.k === k) || TPL[0];
// mẫu nền vẽ: chỉ hiện khi đã có ảnh trong img/cv
export function hasArt(t) { return !t.bg || ART_OK.has(t.bg); }
export const ART_OK = new Set(['navygold', 'rosegold', 'redgold', 'greengold', 'lavender', 'ink', 'kawaii']);

/* ---------- đo chữ ---------- */
let MC = null;
const tw = (s, size, b, serif) => { if (!MC) MC = document.createElement('canvas').getContext('2d'); MC.font = (b ? '700 ' : '500 ') + size + 'px ' + (serif ? SERIF : TFONT); return MC.measureText(s).width; };
let n = 0; const id = () => 'cv' + Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
const T = (v, x, y, w, s, o = {}) => { const it = { id: id(), t: 'x', x, y, w, s: Math.round(s * 10) / 10, c: o.c || '#2A3245', v }; if (o.b) it.b = 1; if (o.al) it.al = o.al; if (o.ff) it.ff = o.ff; return it; };
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const parts = s => s.split('|').map(x => x.trim());
const chips = txt => String(txt || '').split(/[,\n;]+/).map(x => x.trim()).filter(Boolean);
const lvl = s => { const m = s.match(/\s*[:：(]\s*([1-5])\s*\)?\s*$/); return m ? [s.slice(0, m.index).trim(), +m[1]] : [s, 0]; };
const bullets = s => String(s || '').split(/\s*;\s*/).map(x => x.trim()).filter(Boolean);
const alpha = (hex, a) => { if (!/^#/.test(hex)) return hex; const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16 & 255},${v >> 8 & 255},${v & 255},${a})`; };

/* ---------- khối nội dung: (C, y, k) → y mới. C = {it, sh, x, w, t (mẫu), dark} ---------- */
function para(C, v, y, s, o) { const it = T(v, C.x + (o && o.dx || 0), y, C.w - (o && o.dx || 0), s, o); C.it.push(it); return y + textH(it); }
function heading(C, key, y, k) {
  if (C.nh) return y;
  const t = C.t, L = C.L, txt = (L[key] || '').toUpperCase(), s = 11 * k;
  if (C.dark) {
    const a = T(txt, C.x, y, C.w, s, { b: 1, c: t.on }); C.it.push(a); const hh = textH(a) + s * 0.25;
    C.sh.push({ k: 'l', x1: C.x, y1: y + hh, x2: C.x + C.w, y2: y + hh, s: 'rgba(255,255,255,.35)', lw: 0.8 });
    return y + hh + 9 * k;
  }
  if (t.hs === 'icon') {
    const r = 9.5 * k; C.sh.push({ k: 'o', x: C.x + r, y: y + r * 0.85, r, f: t.acc }, { k: 'ic', n: ICON[key], x: C.x + r - 6 * k, y: y + r * 0.85 - 6 * k, z: 12 * k, f: '#fff' });
    const a = T(txt, C.x + r * 2 + 8, y + 1, C.w - r * 2 - 8, s, { b: 1, c: t.acc }); C.it.push(a);
    const lx = C.x + r * 2 + 14 + tw(txt, s, 1); if (lx < C.x + C.w - 10) C.sh.push({ k: 'l', x1: lx, y1: y + r * 0.85, x2: C.x + C.w, y2: y + r * 0.85, s: alpha(t.acc, 0.25), lw: 0.8 });
    return y + Math.max(r * 2, textH(a) + 3) + 7 * k;
  }
  if (t.hs === 'bar') {
    const a = T(txt, C.x + 12, y, C.w - 12, s, { b: 1, c: t.acc }); C.it.push(a); const hh = textH(a);
    C.sh.push({ k: 'r', x: C.x, y: y + 1, w: 4, h: hh - 2, r: 2, f: t.acc });
    return y + hh + 10 * k;
  }
  const a = T(txt, C.x, y, C.w, s, { b: 1, c: t.acc }); C.it.push(a); const hh = textH(a) + s * 0.2;
  C.sh.push({ k: 'l', x1: C.x, y1: y + hh, x2: C.x + 26, y2: y + hh, s: t.acc, lw: 2.2 });
  C.sh.push({ k: 'l', x1: C.x + 30, y1: y + hh, x2: C.x + C.w, y2: y + hh, s: alpha(t.acc, 0.18), lw: 0.8 });
  return y + hh + 10 * k;
}
const ink = C => C.dark ? C.t.on : '#26304A', mut = C => C.dark ? C.t.sub : '#5F6B86';

const B = {
  // liên hệ có icon
  contact: d => (C, y, k) => {
    const rows = [['phone', d.phone], ['mail', d.email], ['pin', d.addr], ['link', d.link]].filter(r => r[1]);
    if (!rows.length) return y;
    y = heading(C, 'ct', y, k);
    for (const [ic, v] of rows) {
      const z = 10.5 * k; C.sh.push({ k: 'ic', n: ic, x: C.x, y: y + 1, z, f: C.dark ? C.t.hi || C.t.on : C.t.acc });
      y = para(C, v, y, 9.5 * k, { c: ink(C), dx: z + 7 }) + 5 * k;
    }
    return y;
  },
  // kỹ năng: có mức (Tên:4) → thanh; không có → thẻ
  skills: (d, key = 'sk', txt = d.skills) => (C, y, k) => {
    const L = chips(txt).map(lvl); if (!L.length) return y;
    y = heading(C, key, y, k);
    if (L.some(x => x[1])) {
      for (const [nm, v] of L) {
        y = para(C, nm, y, 9.5 * k, { c: ink(C) }) + 3 * k;
        const hh = 5 * k, trk = C.dark ? 'rgba(255,255,255,.22)' : alpha(C.t.acc, 0.14), fil = C.dark ? (C.t.hi || C.t.on) : C.t.acc;
        C.sh.push({ k: 'r', x: C.x, y, w: C.w, h: hh, r: hh / 2, f: trk });
        if (v) C.sh.push({ k: 'r', x: C.x, y, w: C.w * v / 5, h: hh, r: hh / 2, f: fil });
        y += hh + 8 * k;
      }
      return y - 2 * k;
    }
    return chipRow(C, L.map(x => x[0]), y, k);
  },
  // ngoại ngữ: chấm 1–5
  langs: d => (C, y, k) => {
    const L = chips(d.langs).map(lvl); if (!L.length) return y;
    y = heading(C, 'lg', y, k);
    const r = 2.9 * k, gap = 8 * k, dw = gap * 4 + r * 2, on = C.dark ? (C.t.hi || C.t.on) : C.t.acc, off = C.dark ? 'rgba(255,255,255,.25)' : alpha(C.t.acc, 0.16);
    for (const [nm, v] of L) {
      const has = v > 0, it = T(nm, C.x, y, C.w - (has ? dw + 8 : 0), 9.5 * k, { c: ink(C) }); C.it.push(it);
      if (has) for (let i = 0; i < 5; i++) C.sh.push({ k: 'o', x: C.x + C.w - dw + r + i * gap, y: y + 9.5 * k * 0.68, r, f: i < v ? on : off });
      y += textH(it) + 7 * k;
    }
    return y - 2 * k;
  },
  hobby: d => (C, y, k) => { const L = chips(d.hobby); if (!L.length) return y; y = heading(C, 'hb', y, k); return chipRow(C, L, y, k); },
  about: d => (C, y, k) => { if (!d.about) return y; y = heading(C, 'pf', y, k); return para(C, d.about, y, 10.2 * k, { c: ink(C) }); },
  // điểm nổi bật: ô số lớn
  stats: d => (C, y, k) => {
    const L = lines(d.hl).slice(0, 4).map(parts); if (!L.length) return y;
    const g = 10, bw = (C.w - g * (L.length - 1)) / L.length, s1 = 17 * k, s2 = 8.6 * k;
    let hmax = 0; const made = [];
    L.forEach(([a, b], i) => {
      const x = C.x + i * (bw + g), t1 = T(a || '', x + 6, y + 9 * k, bw - 12, s1, { b: 1, c: C.t.acc, al: 'c', ff: C.t.serif ? 'serif' : undefined });
      const t2 = T(b || '', x + 6, y + 9 * k + textH(t1) + 1, bw - 12, s2, { c: '#5F6B86', al: 'c' });
      made.push(t1, t2); hmax = Math.max(hmax, textH(t1) + textH(t2) + 19 * k);
    });
    L.forEach((_, i) => { const x = C.x + i * (bw + g); C.sh.push({ k: 'r', x, y, w: bw, h: hmax, r: 10, f: C.t.lt }, { k: 'r', x: x + bw / 2 - 12, y: y, w: 24, h: 3, r: 1.5, f: C.t.acc }); });
    C.it.push(...made);
    return y + hmax;
  },
  // kinh nghiệm / học vấn: đường thời gian
  timeline: (key, txt) => (C, y, k) => {
    const L = lines(txt); if (!L.length) return y;
    y = heading(C, key, y, k);
    const x0 = C.x, lx = x0 + 4.5, dots = [];
    let first = null, last = null;
    for (const l of L) {
      const p = parts(l), tm = p.length > 1 ? p[0] : '', ti = p.length > 1 ? p[1] : p[0], ds = p.length > 2 ? p.slice(2).join(' | ') : '';
      const tmw = tm ? Math.min(120, tw(tm, 9.2 * k, 1) + 4) : 0, cx = x0 + 18, cw = C.w - 18;
      const sp = ti.split(/\s+[—–-]\s+/), role = sp.length > 1 ? sp.slice(1).join(' — ') : ti, org = sp.length > 1 ? sp[0] : '';
      const t1 = T(role, cx, y, cw - tmw - 8, 11 * k, { b: 1, c: '#26304A' }); C.it.push(t1);
      if (tm) C.it.push(T(tm, C.x + C.w - tmw, y + 1.5 * k, tmw, 9.2 * k, { b: 1, c: C.t.acc, al: 'r' }));
      const cy = y + 11 * k * 0.7; dots.push(cy); if (first == null) first = cy; last = cy;
      y += textH(t1) + 1 * k;
      if (org) { const t2 = T(org, cx, y, cw - 8, 9.6 * k, { b: 1, c: C.t.acc }); C.it.push(t2); y += textH(t2) + 2 * k; }
      for (const b of bullets(ds)) { const it = T('•  ' + b, cx, y, cw, 9.6 * k, { c: '#4A5570' }); C.it.push(it); y += textH(it) + 1.5 * k; }
      y += 9 * k;
    }
    if (dots.length > 1) C.sh.push({ k: 'l', x1: lx, y1: first, x2: lx, y2: last, s: alpha(C.t.acc, 0.3), lw: 1.4 });
    for (const cy of dots) C.sh.push({ k: 'o', x: lx, y: cy, r: 4.6 * k, f: '#fff' }, { k: 'os', x: lx, y: cy, r: 3.6 * k, s: C.t.acc, lw: 2.2 * k });
    return y - 9 * k;
  },
  cert: d => (C, y, k) => {
    const L = lines(d.cert); if (!L.length) return y;
    y = heading(C, 'ce', y, k);
    for (const l of L) {
      const p = parts(l), tm = p.length > 1 ? p[0] : '', ti = p.length > 1 ? p.slice(1).join(' · ') : p[0];
      const tmw = tm ? Math.min(70, tw(tm, 9 * k, 1) + 4) : 0;
      if (C.dark) { const a = T(ti, C.x, y, C.w, 9.5 * k, { c: ink(C) }); C.it.push(a); y += textH(a); if (tm) { const b2 = T(tm, C.x, y, C.w, 8.6 * k, { c: mut(C) }); C.it.push(b2); y += textH(b2); } y += 6 * k; continue; }
      C.sh.push({ k: 'ic', n: 'award', x: C.x, y: y + 1, z: 11 * k, f: C.t.acc });
      const a = T(ti, C.x + 17, y, C.w - 17 - tmw - 6, 9.8 * k, { c: '#26304A' }); C.it.push(a);
      if (tm) C.it.push(T(tm, C.x + C.w - tmw, y + 1, tmw, 9 * k, { b: 1, c: C.t.acc, al: 'r' }));
      y += textH(a) + 6 * k;
    }
    return y - 6 * k;
  }
};
function chipRow(C, L, y, k) {
  const s = 9 * k, ph = 8 * k, hh = s * 1.35 + 8 * k, g = 6;
  let x = C.x;
  const fill = C.dark ? 'rgba(255,255,255,.16)' : alpha(C.t.acc, 0.1), col = C.dark ? C.t.on : C.t.acc;
  for (const v of L) {
    const w = Math.min(C.w, tw(v, s, 0) + ph * 2 + 2);
    if (x + w > C.x + C.w + 0.5 && x > C.x) { x = C.x; y += hh + g; }
    C.sh.push({ k: 'r', x, y, w, h: hh, r: hh / 2, f: fill });
    C.it.push(T(v, x + ph, y + 4 * k, w - ph * 2 + 2, s, { c: col }));
    x += w + g;
  }
  return y + hh;
}

/* ---------- xếp khối vào cột cho vừa trang ---------- */
const KS = [1.12, 1.08, 1.04, 1, 0.96, 0.92, 0.88];
function measure(col, blocks, k) {
  const C = { it: [], sh: [], x: col.x, w: col.w, t: col.t, L: col.L, dark: col.dark };
  return blocks.map(b => b(C, 0, k));
}
function fitK(col, blocks) {
  const sp = col.bot - col.top;
  for (const k of KS) { const hs = measure(col, blocks, k).filter(x => x > 0), tot = hs.reduce((a, b) => a + b, 0); if (tot + 18 * k * Math.max(0, hs.length - 1) <= sp) return k; }
  return null;
}
function place(col, blocks, k, page, more) {
  const hs = measure(col, blocks, k), used = blocks.filter((_, i) => hs[i] > 0), H = hs.filter(x => x > 0);
  const sp = col.bot - col.top, tot = H.reduce((a, b) => a + b, 0), n = used.length;
  const gap = n > 1 ? Math.max(18 * k, Math.min(32 * k, (sp - tot) / (n - 1))) : 0;
  let C = { it: page.items, sh: page.opt.sh, x: col.x, w: col.w, t: col.t, L: col.L, dark: col.dark }, y = col.top;
  used.forEach((b, i) => {
    if (y + H[i] > col.bot + 0.5 && y > col.top + 1 && more) { const np = more(); C = Object.assign({}, C, { it: np.p.items, sh: np.p.opt.sh, x: np.x, w: np.w }); y = np.y; }
    y = b(C, y, k) + gap;
  });
}

/* ---------- liên hệ dạng hàng (có icon) ---------- */
function contactRow(p, d, t, x, y, w, o = {}) {
  const cs = [['phone', d.phone], ['mail', d.email], ['pin', d.addr], ['link', d.link]].filter(r => r[1]);
  if (!cs.length) return y;
  const s = o.s || 9.4, gap = 18, z = s + 1.5, col = o.c || '#4A5570', icf = o.ic || t.acc;
  const ws = cs.map(([, v]) => z + 6 + tw(v, s, 0));
  // xếp thành các hàng vừa bề ngang
  const rows = []; let cur = [], cw = 0;
  cs.forEach((c, i) => { const ww = ws[i] + (cur.length ? gap : 0); if (cw + ww > w && cur.length) { rows.push([cur, cw]); cur = []; cw = 0; } cur.push(i); cw += cur.length > 1 ? ws[i] + gap : ws[i]; });
  if (cur.length) rows.push([cur, cw]);
  for (const [ids, rw] of rows) {
    let cx = o.center ? x + (w - rw) / 2 : x;
    for (const i of ids) {
      p.opt.sh.push({ k: 'ic', n: cs[i][0], x: cx, y: y + 1, z, f: icf });
      p.items.push(T(cs[i][1], cx + z + 6, y, ws[i] - z - 4, s, { c: col }));
      cx += ws[i] + gap;
    }
    y += s * 1.35 + 7;
  }
  return y - 7;
}
/* ---------- xếp khối thành thẻ (bố cục bento) ---------- */
function placeCards(col, blocks, k, page, card) {
  const pad = 16, hs = measure(Object.assign({}, col, { w: col.w - pad * 2 }), blocks, k), used = blocks.filter((_, i) => hs[i] > 0), H = hs.filter(x => x > 0);
  const n = used.length, tot = H.reduce((a, b) => a + b, 0) + n * pad * 2, gap = 14;
  const extra = Math.max(0, col.bot - col.top - tot - gap * (n - 1));
  let y = col.top;
  used.forEach((b, i) => {
    const hh = H[i] + pad * 2 + (i === n - 1 ? extra : extra / Math.max(1, n) * 0);
    page.opt.sh.push(Object.assign({ k: 'r', x: col.x, y, w: col.w, h: i === n - 1 ? col.bot - y : hh, r: 16 }, card));
    const C = { it: page.items, sh: page.opt.sh, x: col.x + pad, w: col.w - pad * 2, t: col.t, L: col.L, dark: col.dark };
    b(C, y + pad, k);
    y += hh + gap;
  });
}
function fitCards(col, blocks) {
  const sp = col.bot - col.top;
  for (const k of KS) { const hs = measure(Object.assign({}, col, { w: col.w - 32 }), blocks, k).filter(x => x > 0); if (hs.reduce((a, b) => a + b, 0) + hs.length * 32 + 14 * (hs.length - 1) <= sp) return k; }
  return 0.86;
}

/* ---------- hàng có số lớn bên trái (bố cục tạp chí) ---------- */
function numRow(key, block, num) {
  return (C, y, k) => {
    const GW = 104 * Math.min(1, k + 0.05), C2 = Object.assign({}, C, { x: C.x + GW, w: C.w - GW, nh: 1 });
    const y2 = block(C2, y, k); if (y2 <= y) return y;
    C.sh.push({ k: 'l', x1: C.x, y1: y - 12 * k, x2: C.x + C.w, y2: y - 12 * k, s: alpha(C.t.acc, 0.16), lw: 0.8 });
    const n = T(num, C.x, y - 4 * k, GW - 10, 26 * k, { b: 1, c: C.t.acc, ff: 'serif' }); C.it.push(n);
    const lb = T((C.L[key] || '').toUpperCase(), C.x, y - 4 * k + textH(n), GW - 14, 8.6 * k, { b: 1, c: '#5F6B86' }); C.it.push(lb);
    return Math.max(y2, y - 4 * k + textH(n) + textH(lb));
  };
}

/* ---------- khung trang theo bố cục ---------- */
function photoSlot(p, d, t, cx, cy, r, ring, round = true, onDark) {
  const sh = p.opt.sh, dk = onDark != null ? onDark : (t.L === 'side' || t.L === 'rside') && t.on === '#FFFFFF';
  if (ring) sh.push({ k: round ? 'os' : 'rs', ...(round ? { x: cx, y: cy, r: r + 5 } : { x: cx - r - 5, y: cy - r - 5, w: r * 2 + 10, h: r * 2 + 10, r: 22 }), s: ring, lw: 2.5 });
  if (d.photo) { p.items.push({ id: id(), t: 'i', x: cx - r, y: cy - r, w: r * 2, h: r * 2, f: d.photo, rd: round ? r : 16 }); return; }
  sh.push(round ? { k: 'o', x: cx, y: cy, r, f: dk ? 'rgba(255,255,255,.2)' : alpha(t.acc, 0.12) } : { k: 'r', x: cx - r, y: cy - r, w: r * 2, h: r * 2, r: 16, f: dk ? 'rgba(255,255,255,.2)' : alpha(t.acc, 0.12) });
  sh.push({ k: 'ic', n: 'person', x: cx - r * 0.62, y: cy - r * 0.62, z: r * 1.24, f: dk ? 'rgba(255,255,255,.6)' : alpha(t.acc, 0.4) });
}
function decoSide(sh, t, x, y, w, hh) {
  if (t.deco === 'circles') sh.push({ k: 'o', x: x + w * 0.95, y: y + 40, r: 110, f: 'rgba(255,255,255,.07)' }, { k: 'o', x: x + 10, y: y + hh - 30, r: 80, f: 'rgba(255,255,255,.05)' });
  if (t.deco === 'dots') for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) sh.push({ k: 'o', x: x + w - 18 - j * 11, y: y + hh - 18 - i * 11, r: 1.8, f: t.on === '#FFFFFF' ? 'rgba(255,255,255,.25)' : alpha(t.acc, 0.25) });
  if (t.deco === 'lines') for (let i = 0; i < 6; i++) sh.push({ k: 'l', x1: x + w - 70 + i * 14, y1: y, x2: x + w + i * 14, y2: y + 70, s: 'rgba(255,255,255,.06)', lw: 6 });
  if (t.deco === 'gold') sh.push({ k: 'rs', x: x + 10, y: y + 10, w: w - 20, h: hh - 20, r: 4, s: alpha(t.hi, 0.55), lw: 0.8 }, { k: 'rs', x: x + 14, y: y + 14, w: w - 28, h: hh - 28, r: 3, s: alpha(t.hi, 0.3), lw: 0.6 });
}
function newPage(pages, t, name) {
  const p = { tpl: 'blank', paper: 'white', w: PW, h: PH, opt: { sh: [] }, items: [], name };
  if (t.paper) p.opt.sh.push({ k: 'r', x: 0, y: 0, w: PW, h: PH, f: t.paper });
  if (t.bg) p.opt.art = 'img/cv/' + t.bg + '.webp';
  pages.push(p); return p;
}

export function buildCV(d) {
  const t = tplOf(d.tpl), L = HD[d.lang] || HD.vi, pages = [];
  const nm = d.name || 'Họ và tên', serif = t.serif ? 'serif' : undefined, showPh = !d.noPhoto;
  const p = newPage(pages, t, 'CV'), sh = p.opt.sh;
  const more = () => { const q = newPage(pages, t, 'CV ' + (pages.length + 1)); q.opt.sh.push({ k: 'r', x: 0, y: 0, w: PW, h: 8, f: [t.dk ? t.dk[0] : t.acc, t.dk ? t.dk[1] : t.acc, 'h'] }); return { p: q, x: 44, w: PW - 88, y: 44 }; };
  let main, side;
  const mainB = [B.stats(d), B.about(d), B.timeline('ex', d.exp), B.timeline('ed', d.edu), B.cert(d)];

  if (t.L === 'side') {
    const SW = t.sw || 205;
    let top = 44;
    if (t.bg) {
      // nền vẽ đã có cột trái + khung ảnh tròn: chỉ đặt ảnh vào đúng khung
      const [cx, cy, r] = t.ph;
      if (!showPh) sh.push({ k: 'r', x: 0, y: 0, w: SW, h: cy + r + 46, f: t.dk[0] });
      else if (d.photo) p.items.push({ id: id(), t: 'i', x: cx - r, y: cy - r, w: r * 2, h: r * 2, f: d.photo, rd: r });
      else sh.push({ k: 'ic', n: 'person', x: cx - r * 0.6, y: cy - r * 0.6, z: r * 1.2, f: 'rgba(60,70,90,.22)' });
      if (showPh) top = cy + r + 36;
    } else {
      sh.push({ k: 'r', x: 0, y: 0, w: SW, h: PH, f: [t.dk[0], t.dk[1], 'v'] }); decoSide(sh, t, 0, 0, SW, PH);
      if (showPh) { photoSlot(p, d, t, SW / 2, 104, 60, t.on === '#FFFFFF' ? alpha(t.hi || '#fff', 0.85) : t.acc); top = 196; }
    }
    side = { x: 26, w: SW - 52, top, bot: PH - 40, t, L, dark: t.on === '#FFFFFF' };
    const x = SW + 30, w = PW - x - 34;
    let y = t.hb ? 26 : 46;
    const a = T(nm, x, y, w, 27, { b: 1, c: t.nc || (t.on === '#FFFFFF' ? t.dk[0] : t.acc), ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role, x, y, w, 12.5, { b: 1, c: t.acc }); p.items.push(b); y += textH(b); }
    if (t.hb) y = Math.max(y + 22, t.hb + 26);
    else { sh.push({ k: 'r', x, y: y + 10, w: 44, h: 3, r: 1.5, f: t.hi && t.on === '#FFFFFF' ? t.hi : t.acc }); y += 30; }
    main = { x, w, top: y, bot: t.bg ? PH - (t.mb || 70) : PH - 40, t, L };
    const sideB = [B.contact(d), B.skills(d), B.langs(d), B.hobby(d)];
    const k = Math.min(fitK(main, mainB) || 0.88, fitK(side, sideB) || 0.88);
    place(side, sideB, k, p, null); place(main, mainB, k, p, more);
  } else if (t.L === 'hero') {
    const BH = 176;
    sh.push({ k: 'r', x: 0, y: 0, w: PW, h: BH, f: [t.dk[0], t.dk[1], 'd'] });
    if (t.deco === 'wave') sh.push({ k: 'p', d: `M0 ${BH - 18} C 150 ${BH + 14}, 330 ${BH - 40}, ${PW} ${BH - 6} L ${PW} ${BH + 1} L 0 ${BH + 1} Z`, f: t.paper || '#FFFFFF' });
    if (t.deco === 'circles') sh.push({ k: 'o', x: PW - 30, y: 10, r: 120, f: 'rgba(255,255,255,.08)' }, { k: 'o', x: 250, y: BH + 30, r: 90, f: 'rgba(255,255,255,.06)' });
    if (t.deco === 'lines') for (let i = 0; i < 8; i++) sh.push({ k: 'l', x1: 300 + i * 26, y1: 0, x2: 300 + i * 26 + 120, y2: BH, s: 'rgba(255,255,255,.05)', lw: 8 });
    if (t.deco === 'gold') sh.push({ k: 'l', x1: 0, y1: BH - 6, x2: PW, y2: BH - 6, s: t.hi, lw: 1.2 }, { k: 'l', x1: 0, y1: BH - 2, x2: PW, y2: BH - 2, s: alpha(t.hi, 0.5), lw: 0.6 });
    const SX = 392; sh.push({ k: 'r', x: SX, y: BH, w: PW - SX, h: PH - BH, f: t.lt });
    if (t.deco === 'wave') sh.push({ k: 'p', d: `M${SX} ${BH + 8} C 470 ${BH - 6}, 540 ${BH - 22}, ${PW} ${BH - 6} L ${PW} ${BH + 30} L ${SX} ${BH + 30} Z`, f: t.lt });
    let x = 40, w = showPh ? 330 : PW - 80, y = 40;
    if (showPh) photoSlot(p, d, t, PW - 98, 92, 58, 'rgba(255,255,255,.9)', true, true);
    const a = T(nm, x, y, w, 28, { b: 1, c: '#FFFFFF', ff: serif }); p.items.push(a); y += textH(a) + 1;
    if (d.role) { const b = T(d.role, x, y, w, 12.5, { b: 1, c: t.hi || 'rgba(255,255,255,.88)' }); p.items.push(b); y += textH(b); }
    y += 12;
    const cs = [['phone', d.phone], ['mail', d.email], ['pin', d.addr], ['link', d.link]].filter(r => r[1]);
    cs.forEach(([ic, v], i) => { const cx = x + (i % 2) * 168, cy = y + Math.floor(i / 2) * 17; sh.push({ k: 'ic', n: ic, x: cx, y: cy + 1, z: 10, f: t.hi || 'rgba(255,255,255,.9)' }); p.items.push(T(v, cx + 15, cy, 150, 9, { c: 'rgba(255,255,255,.92)' })); });
    main = { x: 40, w: SX - 40 - 26, top: BH + 28, bot: PH - 36, t, L };
    side = { x: SX + 20, w: PW - SX - 40, top: BH + 28, bot: PH - 36, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.88, fitK(side, sideB) || 0.88);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  } else if (t.L === 'editorial') {
    // kiểu tạp chí: tên rất to, liên hệ bên phải, mỗi mục 1 hàng có số 01, 02…
    let y = 48; const x = 46, W = PW - 92, RW = 170;
    if (showPh) { photoSlot(p, d, t, x + 44, y + 44, 44, null, false); }
    const nx = showPh ? x + 108 : x, nw = W - RW - (nx - x) - 10;
    let ns = 40; while (ns > 24 && tw(nm.split(' ').slice(-2).join(' '), ns, 1, true) > nw) ns--;
    const a = T(nm, nx, y - 4, nw, ns, { b: 1, c: t.dk[0], ff: 'serif' }); p.items.push(a); let yy = y - 4 + textH(a);
    if (d.role) { const b = T(d.role, nx, yy + 2, nw, 12, { b: 1, c: t.acc }); p.items.push(b); yy += textH(b) + 2; }
    const cy = contactRow(p, d, t, PW - 46 - RW, y + 2, RW, { s: 9 });
    y = Math.max(yy, cy, showPh ? y + 92 : 0) + 18;
    sh.push({ k: 'r', x, y, w: W, h: 4, f: t.dk[0] }); y += 26;
    const col = { x, w: W, top: y, bot: PH - 40, t, L };
    const blocks = [B.stats(d), numRow('pf', B.about(d), '01'), numRow('ex', B.timeline('ex', d.exp), '02'), numRow('ed', B.timeline('ed', d.edu), '03'), numRow('sk', B.skills(d), '04'), numRow('lg', B.langs(d), '05'), numRow('ce', B.cert(d), '06'), numRow('hb', B.hobby(d), '07')];
    const k = fitK(col, blocks) || 0.86; place(col, blocks, k, p, more);
  } else if (t.L === 'frame') {
    // khung viền màu dày, nền trong trắng, góc có chấm tròn
    sh.push({ k: 'r', x: 0, y: 0, w: PW, h: PH, f: [t.dk[0], t.dk[1], 'd'] }, { k: 'o', x: 0, y: 0, r: 120, f: 'rgba(255,255,255,.08)' }, { k: 'o', x: PW, y: PH, r: 150, f: 'rgba(255,255,255,.08)' });
    const F = 22; sh.push({ k: 'r', x: F, y: F, w: PW - F * 2, h: PH - F * 2, r: 18, f: t.paper || '#FFFFFF' });
    let y = 52; const x = 50, W = PW - 100;
    if (showPh) { sh.push({ k: 'o', x: x + 48, y: y + 48, r: 54, f: t.lt }); photoSlot(p, d, t, x + 48, y + 48, 48, t.hi || t.acc); }
    const nx = showPh ? x + 120 : x, nw = W - (nx - x);
    let ns = 32; while (ns > 22 && tw(nm, ns, 1, t.serif) > nw) ns--;
    const a = T(nm, nx, y + 4, nw, ns, { b: 1, c: t.dk[0], ff: serif }); p.items.push(a); let yy = y + 4 + textH(a);
    if (d.role) { const b = T(d.role, nx, yy + 1, nw, 12, { b: 1, c: t.acc }); p.items.push(b); yy += textH(b) + 8; }
    yy = contactRow(p, d, t, nx, yy + 2, nw, { s: 9 });
    y = Math.max(yy, showPh ? y + 104 : 0) + 18;
    sh.push({ k: 'l', x1: x, y1: y, x2: x + W, y2: y, s: alpha(t.acc, 0.25), lw: 1 }, { k: 'o', x: PW / 2, y, r: 3.5, f: t.hi || t.acc });
    y += 22;
    const SX = PW - 50 - 158;
    sh.push({ k: 'l', x1: SX - 16, y1: y, x2: SX - 16, y2: PH - 56, s: alpha(t.acc, 0.2), lw: 0.8 });
    main = { x, w: SX - 16 - x - 16, top: y, bot: PH - 50, t, L };
    side = { x: SX, w: 158, top: y, bot: PH - 50, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.86, fitK(side, sideB) || 0.86);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  } else if (t.L === 'wave') {
    // cột trái mép lượn sóng
    const SW = 196;
    let dpath = `M0 0 L${SW} 0`; for (let i = 0; i < 8; i++) { const y1 = i * PH / 8, y2 = (i + 1) * PH / 8; dpath += ` C ${SW + 16} ${y1 + PH / 32}, ${SW + 16} ${y2 - PH / 32}, ${SW} ${y2}`; } dpath += ` L0 ${PH} Z`;
    sh.push({ k: 'p', d: dpath, f: [t.dk[0], t.dk[1], 'v'], bx: 0, by: 0, bw: SW, bh: PH });
    sh.push({ k: 'o', x: 30, y: 40, r: 70, f: 'rgba(255,255,255,.08)' }, { k: 'o', x: 160, y: PH - 80, r: 60, f: 'rgba(255,255,255,.07)' });
    let top = 44;
    if (showPh) { photoSlot(p, d, t, SW / 2, 106, 60, 'rgba(255,255,255,.9)', true, true); top = 196; }
    side = { x: 26, w: SW - 50, top, bot: PH - 40, t, L, dark: true };
    const x = SW + 36, w = PW - x - 34; let y = 50;
    let ns = 30; while (ns > 22 && tw(nm, ns, 1, t.serif) > w) ns--;
    const a = T(nm, x, y, w, ns, { b: 1, c: t.dk[0], ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role, x, y, w, 12.5, { b: 1, c: t.acc }); p.items.push(b); y += textH(b); }
    sh.push({ k: 'r', x, y: y + 10, w: 30, h: 4, r: 2, f: t.acc }, { k: 'r', x: x + 34, y: y + 10, w: 10, h: 4, r: 2, f: alpha(t.acc, 0.4) }); y += 32;
    main = { x, w, top: y, bot: PH - 40, t, L };
    const sideB = [B.contact(d), B.skills(d), B.langs(d), B.hobby(d)];
    const k = Math.min(fitK(main, mainB) || 0.86, fitK(side, sideB) || 0.86);
    place(side, sideB, k, p, null); place(main, mainB, k, p, more);
  } else if (t.L === 'ribbon') {
    // dải màu đầu trang + ảnh tròn đè mép + dải liên hệ màu nhấn; cột phụ bên TRÁI
    const BH = 118, CH = 34;
    sh.push({ k: 'r', x: 0, y: 0, w: PW, h: BH, f: [t.dk[0], t.dk[1], 'h'] }, { k: 'r', x: 0, y: BH, w: PW, h: CH, f: t.hi || t.acc });
    for (let i = 0; i < 5; i++) sh.push({ k: 'o', x: PW - 40 - i * 34, y: 26, r: 3, f: 'rgba(255,255,255,.35)' });
    const px = 112, py = BH - 6, pr = 66;
    if (showPh) { sh.push({ k: 'o', x: px, y: py, r: pr + 6, f: '#FFFFFF' }); photoSlot(p, d, t, px, py, pr, null, true, false); }
    const nx = showPh ? px + pr + 26 : 44, nw = PW - nx - 40; let y = 30;
    let ns = 30; while (ns > 22 && tw(nm, ns, 1, t.serif) > nw) ns--;
    const a = T(nm, nx, y, nw, ns, { b: 1, c: '#FFFFFF', ff: serif }); p.items.push(a); y += textH(a);
    if (d.role) p.items.push(T(d.role, nx, y + 1, nw, 12, { b: 1, c: 'rgba(255,255,255,.9)' }));
    contactRow(p, d, t, nx, BH + 10, PW - nx - 24, { s: 8.8, c: t.on2 || '#FFFFFF', ic: t.on2 || '#FFFFFF' });
    const top = BH + CH + (showPh ? 70 : 26), LW = 176;
    sh.push({ k: 'r', x: 0, y: BH + CH, w: LW + 40, h: PH - BH - CH, f: t.lt });
    side = { x: 26, w: LW - 6, top, bot: PH - 40, t, L };
    main = { x: LW + 64, w: PW - LW - 64 - 36, top: BH + CH + 28, bot: PH - 40, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.86, fitK(side, sideB) || 0.86);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  } else if (t.L === 'mono') {
    // trắng đen + 1 màu nhấn: tên cực to, 2 cột bằng nhau
    const x = 44, W = PW - 88; let y = 44;
    const parts2 = nm.trim().split(/\s+/), l1 = parts2.slice(0, -1).join(' ') || nm, l2 = parts2.length > 1 ? parts2[parts2.length - 1] : '';
    const nw = showPh ? W - 120 : W;
    let ns = 44; while (ns > 26 && Math.max(tw(l1, ns, 1), tw(l2, ns, 1)) > nw) ns--;
    const a = T(l1.toUpperCase(), x, y, nw, ns, { b: 1, c: '#15171C' }); p.items.push(a); y += textH(a) - ns * 0.18;
    if (l2) { const a2 = T(l2.toUpperCase(), x, y, nw, ns, { b: 1, c: t.acc }); p.items.push(a2); y += textH(a2); }
    if (showPh) photoSlot(p, d, t, PW - 44 - 52, 44 + 52, 52, '#15171C', false);
    if (d.role) { const b = T(d.role.toUpperCase(), x, y + 4, nw, 11, { b: 1, c: '#15171C' }); p.items.push(b); y += textH(b) + 4; }
    y = Math.max(y, showPh ? 44 + 112 : 0) + 12;
    sh.push({ k: 'r', x, y, w: W, h: 7, f: '#15171C' }, { k: 'r', x, y, w: 70, h: 7, f: t.acc }); y += 20;
    y = contactRow(p, d, t, x, y, W, { s: 9, c: '#15171C', ic: t.acc }) + 18;
    const st = { x, w: W, top: y, bot: PH, t, L };
    const hs = B.stats(d); const y2 = hs({ it: p.items, sh, x, w: W, t, L }, y, 1); if (y2 > y) y = y2 + 20;
    const CW = (W - 26) / 2;
    const c1 = { x, w: CW, top: y, bot: PH - 40, t, L }, c2 = { x: x + CW + 26, w: CW, top: y, bot: PH - 40, t, L };
    sh.push({ k: 'l', x1: x + CW + 13, y1: y, x2: x + CW + 13, y2: PH - 50, s: '#D8DAE0', lw: 0.8 });
    const b1 = [B.about(d), B.timeline('ex', d.exp)], b2 = [B.timeline('ed', d.edu), B.skills(d), B.langs(d), B.cert(d), B.hobby(d)];
    const k = Math.min(fitK(c1, b1) || 0.84, fitK(c2, b2) || 0.84);
    place(c1, b1, k, p, more); place(c2, b2, k, p, null); void st;
  } else if (t.L === 'center') {
    // cổ điển sang trọng: tên căn giữa chữ to, đường kẻ đôi, 2 cột có vạch ngăn
    const gold = t.hi || t.acc;
    sh.push({ k: 'rs', x: 18, y: 18, w: PW - 36, h: PH - 36, r: 2, s: alpha(gold, 0.55), lw: 0.9 }, { k: 'rs', x: 23, y: 23, w: PW - 46, h: PH - 46, r: 2, s: alpha(gold, 0.3), lw: 0.5 });
    let y = 46;
    if (showPh) { photoSlot(p, d, t, PW / 2, y + 44, 44, gold); y += 104; }
    let ns = 34; while (ns > 22 && tw(nm, ns, 1, t.serif) > PW - 120) ns--;
    const a = T(nm, 60, y, PW - 120, ns, { b: 1, c: t.dk[0], al: 'c', ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role.toUpperCase(), 60, y, PW - 120, 10.5, { b: 1, c: gold, al: 'c' }); p.items.push(b); y += textH(b); }
    y += 12;
    // hoạ tiết giữa: — ◆ —
    sh.push({ k: 'l', x1: PW / 2 - 90, y1: y, x2: PW / 2 - 10, y2: y, s: gold, lw: 0.9 }, { k: 'l', x1: PW / 2 + 10, y1: y, x2: PW / 2 + 90, y2: y, s: gold, lw: 0.9 }, { k: 'p', d: `M${PW / 2} ${y - 4} L${PW / 2 + 4} ${y} L${PW / 2} ${y + 4} L${PW / 2 - 4} ${y} Z`, f: gold });
    y += 14;
    y = contactRow(p, d, t, 50, y, PW - 100, { center: 1, ic: gold }) + 16;
    sh.push({ k: 'l', x1: 44, y1: y, x2: PW - 44, y2: y, s: alpha(t.dk[0], 0.18), lw: 0.8 });
    y += 20;
    const SX = 392;
    sh.push({ k: 'l', x1: SX - 16, y1: y + 4, x2: SX - 16, y2: PH - 52, s: alpha(gold, 0.45), lw: 0.8 });
    main = { x: 46, w: SX - 16 - 46 - 18, top: y, bot: PH - 46, t, L };
    side = { x: SX, w: PW - SX - 44, top: y, bot: PH - 46, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.88, fitK(side, sideB) || 0.88);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  } else if (t.L === 'diag') {
    // đầu trang khối màu cắt chéo, ảnh tròn to nằm trên đường cắt
    const HY = 168;
    sh.push({ k: 'p', d: `M0 0 L${PW} 0 L${PW} ${HY - 42} L0 ${HY + 22} Z`, f: [t.dk[0], t.dk[1], 'd'], bx: 0, by: 0, bw: PW, bh: HY });
    sh.push({ k: 'p', d: `M0 ${HY + 22} L${PW} ${HY - 42} L${PW} ${HY - 34} L0 ${HY + 30} Z`, f: alpha(t.hi || t.acc, 0.9) });
    sh.push({ k: 'o', x: 60, y: -20, r: 110, f: 'rgba(255,255,255,.06)' }, { k: 'o', x: 300, y: 40, r: 50, f: 'rgba(255,255,255,.05)' });
    const nx = 44, nw = showPh ? 360 : PW - 88;
    if (showPh) { sh.push({ k: 'o', x: PW - 108, y: HY - 52, r: 66, f: '#FFFFFF' }); photoSlot(p, d, t, PW - 108, HY - 52, 66, '#FFFFFF', true, false); }
    let y = 42;
    let ns = 34; while (ns > 22 && tw(nm, ns, 1, t.serif) > nw) ns--;
    const a = T(nm, nx, y, nw, ns, { b: 1, c: '#FFFFFF', ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role, nx, y, nw, 12.5, { b: 1, c: t.hi || 'rgba(255,255,255,.9)' }); p.items.push(b); y += textH(b); }
    y = HY + 44;
    y = contactRow(p, d, t, 44, y, showPh ? PW - 88 - 130 : PW - 88, {}) + 22;
    const SX = 400;
    sh.push({ k: 'r', x: SX - 16, y: y - 6, w: PW - SX + 16 - 26, h: PH - 30 - y + 6, r: 16, f: t.lt });
    main = { x: 44, w: SX - 16 - 44 - 20, top: y, bot: PH - 40, t, L };
    side = { x: SX, w: PW - SX - 42, top: y + 12, bot: PH - 44, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.88, fitK(side, sideB) || 0.88);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  } else if (t.L === 'rside') {
    // cột màu bên PHẢI, tên rất to bên trái có vạch nhấn
    const SW = 200, SX = PW - SW;
    sh.push({ k: 'r', x: SX, y: 0, w: SW, h: PH, f: [t.dk[0], t.dk[1], 'v'] }); decoSide(sh, t, SX, 0, SW, PH);
    let top = 44;
    if (showPh) { photoSlot(p, d, t, SX + SW / 2, 44 + 70, 70, null, false); sh.push({ k: 'rs', x: SX + SW / 2 - 76, y: 38, w: 152, h: 152, r: 22, s: alpha(t.hi || '#fff', 0.8), lw: 2 }); top = 216; }
    side = { x: SX + 24, w: SW - 48, top, bot: PH - 40, t, L, dark: true };
    const x = 50, w = SX - 50 - 30; let y = 50;
    let ns = 38; while (ns > 24 && tw(nm.split(' ').slice(-2).join(' '), ns, 1, t.serif) > w) ns--;
    const a = T(nm, x, y, w, ns, { b: 1, c: t.dk[0], ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role, x, y, w, 12.5, { b: 1, c: t.acc }); p.items.push(b); y += textH(b); }
    sh.push({ k: 'r', x: 30, y: 54, w: 5, h: y - 54, r: 2.5, f: t.acc });
    y += 26;
    main = { x, w, top: y, bot: PH - 40, t, L };
    const sideB = [B.contact(d), B.skills(d), B.langs(d), B.hobby(d)];
    const k = Math.min(fitK(main, mainB) || 0.88, fitK(side, sideB) || 0.88);
    place(side, sideB, k, p, null); place(main, mainB, k, p, more);
  } else if (t.L === 'bento') {
    // nền màu nhạt + các thẻ trắng bo góc (kiểu bento)
    sh.push({ k: 'r', x: 0, y: 0, w: PW, h: PH, f: [t.bgA, t.bgB, 'd'] });
    const card = { f: '#FFFFFF', sd: alpha(t.dk[0], 0.12), sb: 18, so: 5 };
    // thẻ đầu trang: dải màu + ảnh + tên
    const HX = 26, HW = PW - 52, HT = 26, HH = 150;
    sh.push(Object.assign({ k: 'r', x: HX, y: HT, w: HW, h: HH, r: 22 }, { f: [t.dk[0], t.dk[1], 'h'], sd: alpha(t.dk[0], 0.25), sb: 18, so: 6 }));
    sh.push({ k: 'o', x: HX + HW - 30, y: HT + 10, r: 70, f: 'rgba(255,255,255,.12)' }, { k: 'o', x: HX + HW - 120, y: HT + HH, r: 40, f: 'rgba(255,255,255,.10)' });
    let x = HX + 26;
    if (showPh) { photoSlot(p, d, t, HX + 26 + 52, HT + HH / 2, 52, '#FFFFFF', true, true); x = HX + 26 + 104 + 22; }
    const w = HW - (x - HX) - 22; let y = HT + 28;
    let ns = 32; while (ns > 20 && tw(nm, ns, 1, t.serif) > w) ns--;
    const a = T(nm, x, y, w, ns, { b: 1, c: '#FFFFFF', ff: serif }); p.items.push(a); y += textH(a) + 2;
    if (d.role) { const b = T(d.role, x, y, w, 12, { b: 1, c: 'rgba(255,255,255,.92)' }); p.items.push(b); y += textH(b); }
    y += 10; contactRow(p, d, t, x, y, w, { c: '#FFFFFF', ic: 'rgba(255,255,255,.9)', s: 8.8 });
    const top = HT + HH + 16, bot = PH - 24, LW = 186;
    const left = { x: 26, w: LW, top, bot, t, L }, right = { x: 26 + LW + 14, w: PW - 52 - LW - 14, top, bot, t, L };
    const lB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], rB = [B.stats(d), B.about(d), B.timeline('ex', d.exp), B.timeline('ed', d.edu)];
    const k = Math.min(fitCards(left, lB), fitCards(right, rB));
    placeCards(left, lB, k, p, card); placeCards(right, rB, k, p, card);
  } else {
    // split (tối giản) + art (nền vẽ ChatGPT: hoạ tiết góc trên phải + góc dưới trái)
    const art = t.L === 'art';
    if (!art) sh.push({ k: 'r', x: 0, y: 0, w: 10, h: PH, f: [t.dk[0], t.dk[1], 'v'] });
    let x = 46, y = art ? 54 : 46, w = art ? (t.nw || 220) : 340;
    if (!art && showPh) { sh.push({ k: 'r', x: PW - 44 - 112 + 10, y: 46 + 10, w: 112, h: 112, r: 18, f: t.lt }); photoSlot(p, d, t, PW - 44 - 56, 46 + 56, 56, null, false); }
    let ns = art ? 26 : 30; while (art && ns > 19 && tw(nm, ns, 1, t.serif) > w) ns--;
    const a = T(nm, x, y, w, ns, { b: 1, c: art ? '#26304A' : t.dk[0], ff: serif }); p.items.push(a); y += textH(a) + 1;
    if (d.role) { const b = T(d.role, x, y, w, 12.5, { b: 1, c: t.acc }); p.items.push(b); y += textH(b); }
    y += 12;
    const cs = [['phone', d.phone], ['mail', d.email], ['pin', d.addr], ['link', d.link]].filter(r => r[1]);
    const cw = art ? w : 170;
    cs.forEach(([ic, v], i) => { const col = art ? 0 : i % 2, row = art ? i : Math.floor(i / 2), cx = x + col * cw, cy = y + row * 16; sh.push({ k: 'ic', n: ic, x: cx, y: cy + 1, z: 10, f: t.acc }); p.items.push(T(v, cx + 15, cy, cw - 18, 9, { c: '#4A5570' })); });
    y += (art ? cs.length : Math.ceil(cs.length / 2)) * 16;
    y = Math.max(y + 16, art ? 200 : 176);
    if (!art) sh.push({ k: 'l', x1: 46, y1: y - 10, x2: PW - 44, y2: y - 10, s: alpha(t.acc, 0.2), lw: 0.8 });
    const SX = PW - 44 - 170, bot = art ? PH - 118 : PH - 40;
    // thẻ cột phải
    const cy0 = art ? 206 : y - 2;
    sh.push({ k: 'r', x: SX - 14, y: cy0, w: 170 + 14 + (art ? 4 : 14), h: (art ? PH - 30 : PH - 26) - cy0, r: 16, f: t.lt });
    let stop = y + 14;
    if (art) { stop = cy0 + 18; if (showPh) { photoSlot(p, d, t, SX - 14 + 94, cy0 + 70, 52, alpha(t.acc, 0.5)); stop = cy0 + 146; } }
    main = { x: 46, w: SX - 14 - 46 - 20, top: y + 6, bot, t, L };
    side = { x: SX, w: art ? 156 : 160, top: stop, bot: PH - 44, t, L };
    const sideB = [B.skills(d), B.langs(d), B.cert(d), B.hobby(d)], mB = mainB.filter(b => b !== mainB[4]);
    const k = Math.min(fitK(main, mB) || 0.88, fitK(side, sideB) || 0.88);
    place(main, mB, k, p, more); place(side, sideB, k, p, null);
  }

  // portfolio: bìa + mỗi trang 2 dự án ("Tên dự án | thời gian · vai trò | ý 1; ý 2")
  const pj = lines(d.proj);
  if (pj.length) {
    const c1 = t.dk ? t.dk[0] : t.acc, c2 = t.dk ? t.dk[1] : t.acc, onDark = !t.dk || t.on === '#FFFFFF';
    const cv = { tpl: 'blank', paper: 'white', w: PW, h: PH, opt: { sh: [] }, name: L.port, items: [] };
    if (t.L === 'art') { cv.opt.art = 'img/cv/' + t.bg + '.webp'; cv.opt.sh.push({ k: 'r', x: 40, y: 300, w: PW - 80, h: 250, r: 24, f: 'rgba(255,255,255,.78)' }); }
    else { cv.opt.sh.push({ k: 'r', x: 0, y: 0, w: PW, h: PH, f: [c1, c2, 'd'] }, { k: 'o', x: PW - 60, y: 150, r: 220, f: onDark ? 'rgba(255,255,255,.07)' : alpha(t.acc, 0.08) }, { k: 'o', x: 40, y: PH - 60, r: 160, f: onDark ? 'rgba(255,255,255,.06)' : alpha(t.acc, 0.06) }); }
    const fg = t.L === 'art' ? '#26304A' : onDark ? '#FFFFFF' : t.acc, fs = t.L === 'art' ? t.acc : onDark ? (t.hi || 'rgba(255,255,255,.85)') : t.acc;
    cv.items.push(T(L.port.toUpperCase(), 64, 334, 460, 13, { b: 1, c: fs }));
    cv.opt.sh.push({ k: 'r', x: 64, y: 358, w: 40, h: 3, r: 1.5, f: fs });
    const a = T(nm, 64, 376, 460, 40, { b: 1, c: fg, ff: serif }); cv.items.push(a); let yy = 376 + textH(a) + 4;
    if (d.role) { const b = T(d.role, 64, yy, 460, 14, { b: 1, c: fs }); cv.items.push(b); yy += textH(b); }
    const cl = [d.phone, d.email, d.link].filter(Boolean).join('   ·   '); if (cl) cv.items.push(T(cl, 64, yy + 14, 460, 10.5, { c: fg }));
    pages.push(cv);
    // trang dự án: mỗi dự án 1 thẻ (ảnh dự án ở trên nếu có), thẻ tự cao theo nội dung, hết chỗ sang trang mới
    let pg = null, y = 0, pn = 0;
    const pfPage = () => {
      pg = { tpl: 'blank', paper: 'white', w: PW, h: PH, opt: { sh: [] }, name: L.port + ' ' + (++pn), items: [] };
      if (t.paper) pg.opt.sh.push({ k: 'r', x: 0, y: 0, w: PW, h: PH, f: t.paper });
      pg.opt.sh.push({ k: 'r', x: 0, y: 0, w: PW, h: 8, f: [c1, c2, 'h'] });
      pg.items.push(T(L.port.toUpperCase() + '  ·  ' + nm, 44, 28, 400, 9, { b: 1, c: t.acc }));
      pages.push(pg); y = 56;
    };
    pfPage();
    pj.forEach((l, i) => {
      const [ti, meta, ...ds] = parts(l), num = String(i + 1).padStart(2, '0'), img = (d.pimg || [])[i];
      const X = 36, W = PW - 72, pad = 22, tx = X + pad + 50, tw2 = W - pad * 2 - 50;
      const t1 = T(ti || L.pj + ' ' + num, tx, 0, tw2, 17, { b: 1, c: '#26304A', ff: serif });
      const m = meta ? T(meta, tx, 0, tw2, 10, { b: 1, c: t.acc }) : null;
      const bl = bullets(ds.join(' | ')).map(b => T('•  ' + b, X + pad, 0, W - pad * 2, 10.8, { c: '#3A4560' }));
      const IH = img ? 250 : 0;
      const head = Math.max(44, textH(t1) + (m ? textH(m) + 2 : 0));
      const H = pad + IH + (img ? 18 : 0) + head + (bl.length ? 16 + bl.reduce((a, b) => a + textH(b) + 4, 0) : 0) + pad - 4;
      if (y + H > PH - 36 && y > 60) pfPage();
      const q = pg.opt.sh, y0 = y;
      q.push({ k: 'r', x: X, y: y0, w: W, h: H, r: 18, f: t.lt });
      let yy = y0 + pad;
      if (img) { pg.items.push({ id: id(), t: 'i', x: X + pad, y: yy, w: W - pad * 2, h: IH, f: img, rd: 12 }); yy += IH + 18; }
      q.push({ k: 'o', x: X + pad + 20, y: yy + 20, r: 20, f: t.acc });
      pg.items.push(T(num, X + pad, yy + 11, 40, 14, { b: 1, c: '#FFFFFF', al: 'c' }));
      t1.y = yy + 2; pg.items.push(t1); let hy = yy + 2 + textH(t1) + 2;
      if (m) { m.y = hy; pg.items.push(m); }
      yy += head;
      if (bl.length) {
        q.push({ k: 'l', x1: X + pad, y1: yy + 6, x2: X + W - pad, y2: yy + 6, s: alpha(t.acc, 0.2), lw: 0.8 }); yy += 16;
        for (const b of bl) { b.y = yy; pg.items.push(b); yy += textH(b) + 4; }
      }
      y = y0 + H + 20;
    });
  }
  return pages;
}

/* ---------- dữ liệu mẫu (để xem thử, không phải người thật) ---------- */
export const SAMPLE = {
  name: 'Nguyễn Minh Anh', role: 'Trợ lý tiếng Trung · Nhân viên kinh doanh', phone: '0901 234 567', email: 'minhanh@email.com', addr: 'TP. Hồ Chí Minh', link: '',
  hl: '3+ năm | Kinh nghiệm bán hàng\nHSK 4 | Tiếng Trung\n40+ | Khách hàng thân thiết',
  about: 'Nhân viên kinh doanh 3 năm kinh nghiệm, quen chăm sóc khách doanh nghiệp. Giao tiếp tiếng Trung (HSK 4), chủ động, cẩn thận với số liệu, muốn phát triển ở vị trí trợ lý tiếng Trung.',
  exp: '2022 – nay | Công ty TNHH ABC — Nhân viên kinh doanh | Tư vấn và chốt đơn cho khách doanh nghiệp; Chăm sóc 40+ khách quen, 70% khách đặt hàng lại; Lập báo cáo doanh số hằng tuần bằng Excel\n2020 – 2022 | Cửa hàng XYZ — Chăm sóc khách hàng | Trả lời khách qua điện thoại và mạng xã hội; Xử lý đổi trả, giảm 30% khiếu nại',
  edu: '2016 – 2020 | Đại học Kinh tế — Cử nhân Quản trị kinh doanh\n2025 – nay | Khoá tiếng Trung — Giáo trình Hán ngữ quyển 4',
  cert: '2025 | HSK 4 — 245/300 điểm\n2023 | Nhân viên xuất sắc quý 3',
  skills: 'Tư vấn & chốt đơn:5, Chăm sóc khách hàng:5, Excel:4, Canva:4, Quản lý thời gian:4', langs: 'Tiếng Việt:5, Tiếng Trung:4, Tiếng Anh:3', hobby: 'Đọc sách, Nấu ăn, Du lịch',
  proj: 'Trang bán hàng online | 2024 · Tự làm | Lên ý tưởng, chụp ảnh sản phẩm và viết nội dung; Đạt 2.000 lượt theo dõi sau 3 tháng; Chốt 150+ đơn qua tin nhắn\nSổ từ vựng tiếng Trung | 2025 · Cá nhân | Thiết kế sổ học từ vựng theo chủ đề; Có hình minh hoạ và câu ví dụ cho từng từ'
};

// dữ liệu cho buildCV từ mẫu đã chọn; mục bị tắt coi như trống
const SECS = [['photo', 'Ảnh'], ['contact', 'Liên hệ'], ['hl', 'Điểm nổi bật'], ['about', 'Giới thiệu'], ['exp', 'Kinh nghiệm'], ['edu', 'Học vấn'], ['cert', 'Chứng chỉ'], ['skills', 'Kỹ năng'], ['langs', 'Ngoại ngữ'], ['hobby', 'Sở thích'], ['proj', 'Portfolio']];
export function cvData(d) {
  const o = Object.assign({}, d), hd = d.hide || {};
  SECS.forEach(([k]) => { if (hd[k]) { if (k === 'contact') o.phone = o.email = o.addr = o.link = ''; else if (k === 'photo') { o.photo = ''; o.noPhoto = 1; } else o[k] = ''; } });
  return o;
}
// gợi ý cho CV hút mắt hơn (đứng ở góc nhìn nhà tuyển dụng)
export function cvHints(d) {
  const H = [], hd = d.hide || {}, has = k => String(d[k] || '').trim();
  if (!has('role')) H.push('Ghi vị trí muốn ứng tuyển: nhà tuyển dụng nhìn dòng này đầu tiên.');
  if (!hd.contact && !has('phone') && !has('email')) H.push('Thêm số điện thoại hoặc email để nhà tuyển dụng gọi được cho bạn.');
  if (!hd.hl && lines(d.hl).length < 2) H.push('Điểm nổi bật: ghi 3 con số mạnh nhất, VD “3+ năm | Kinh nghiệm”, “HSK 4 | Tiếng Trung”.');
  if (!hd.about && !has('about')) H.push('Viết 2–3 câu giới thiệu: bạn mạnh gì, muốn làm vị trí nào.');
  if (has('about').length > 360) H.push('Phần giới thiệu hơi dài, nên gọn trong 2–3 câu.');
  if (!hd.exp && !has('exp')) H.push('Chưa có kinh nghiệm? Ghi việc làm thêm, tình nguyện hoặc dự án đã làm.');
  if (has('exp') && lines(d.exp).some(l => parts(l).length < 3)) H.push('Kinh nghiệm: mỗi dòng “Thời gian | Công ty — Chức vụ | Việc 1; Việc 2”.');
  if (has('exp') && !/\d/.test(lines(d.exp).map(l => parts(l).slice(2).join(' ')).join(' '))) H.push('Thêm con số vào kinh nghiệm (VD “chăm sóc 40+ khách”, “tăng 20% doanh số”): CV có số liệu dễ được gọi hơn.');
  if (!hd.edu && !has('edu')) H.push('Thêm học vấn (thời gian | trường — ngành).');
  if (!hd.skills && chips(d.skills).length < 3) H.push('Nên có 4–6 kỹ năng đúng với công việc ứng tuyển.');
  if (!hd.skills && chips(d.skills).length && !chips(d.skills).some(x => lvl(x)[1])) H.push('Thêm mức kỹ năng từ 1–5 sau dấu hai chấm (VD “Excel:4”) để hiện thanh mức độ.');
  if (!hd.langs && !has('langs')) H.push('Ghi ngoại ngữ kèm mức 1–5, VD “Tiếng Trung (HSK 4):4”.');
  if (!hd.photo && !d.photo) H.push('Thêm ảnh chân dung rõ mặt, nền sáng, mặc lịch sự (hoặc tắt mục Ảnh).');
  return H;
}

/* bước 1: kho mẫu (lọc theo công việc / phong cách) */
export function cvSheet(make) {
  const d = Object.assign({ lang: 'vi' }, rd()), f = { by: 'job', v: '' };
  const body = h(`<div class="cvg">
    <div class="seg" data-by><button data-v="job">Theo công việc</button><button data-v="vibe">Theo phong cách</button></div>
    <div class="cvchips"></div><div class="cvtiles"></div></div>`);
  const pv = new Map();
  const thumb = t => { if (!pv.has(t.k)) pv.set(t.k, (async () => { const R = await import('./render.js'); const pg = buildCV(cvData(Object.assign({}, SAMPLE, { tpl: t.k, lang: 'vi', hide: {} })))[0]; return R.renderPageCanvas(pg, 0.42, true); })()); return pv.get(t.k); };
  const copyCv = cv => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
  const paint = () => {
    $$('[data-by] button', body).forEach(b => b.classList.toggle('on', b.dataset.v === f.by));
    const opts = f.by === 'job' ? JOBS : VIBES;
    $('.cvchips', body).innerHTML = `<button class="chip ${f.v ? '' : 'on'}" data-v="">Tất cả</button>` + opts.map(([k, t]) => `<button class="chip ${f.v === k ? 'on' : ''}" data-v="${k}">${t}</button>`).join('');
    const list = TPL.filter(hasArt).filter(t => !f.v || (t[f.by] || []).includes(f.v)), box = $('.cvtiles', body);
    box.innerHTML = list.map(t => `<button class="cvt ${d.tpl === t.k ? 'on' : ''}" data-k="${t.k}"><span class="pv"></span><b>${esc(t.n)}</b></button>`).join('') || '<p class="muted">Chưa có mẫu cho mục này.</p>';
    list.forEach(t => thumb(t).then(cv => { const el = $(`.cvt[data-k="${t.k}"] .pv`, box); if (el && !el.firstChild) el.appendChild(copyCv(cv)); }));
  };
  $('[data-by]', body).onclick = e => { const b = e.target.closest('button'); if (b) { f.by = b.dataset.v; f.v = ''; paint(); } };
  $('.cvchips', body).onclick = e => { const b = e.target.closest('button'); if (b) { f.v = b.dataset.v; paint(); } };
  let sh;
  $('.cvtiles', body).onclick = e => { const b = e.target.closest('.cvt'); if (!b) return; wr(Object.assign(rd(), { tpl: b.dataset.k })); sh.close(); cvForm(make); };
  paint();
  sh = sheet({ title: '📄 CV & Portfolio · chọn mẫu', body, wide: true });
}

/* bước 2: điền thông tin */
const F = [
  ['name', 'Họ và tên', 'Nguyễn Minh Anh'], ['role', 'Vị trí ứng tuyển', 'VD: Trợ lý tiếng Trung'],
  ['phone', 'Số điện thoại', '0901 234 567', 0, 'contact'], ['email', 'Email', 'ten@email.com', 0, 'contact'], ['addr', 'Khu vực', 'TP. Hồ Chí Minh', 0, 'contact'], ['link', 'Link (LinkedIn, web…)', 'không bắt buộc', 0, 'contact'],
  ['hl', 'Điểm nổi bật (mỗi dòng: số | ý nghĩa)', '3+ năm | Kinh nghiệm bán hàng\nHSK 4 | Tiếng Trung\n40+ | Khách hàng thân thiết', 3, 'hl'],
  ['about', 'Giới thiệu bản thân', '2–3 câu: bạn mạnh gì, muốn làm gì', 3, 'about'],
  ['exp', 'Kinh nghiệm (mỗi dòng 1 việc)', 'Thời gian | Công ty — Chức vụ | Việc 1; Việc 2\n2022 – nay | Công ty ABC — Nhân viên | Tư vấn khách hàng; Chăm sóc 40+ khách', 4, 'exp'],
  ['edu', 'Học vấn (mỗi dòng 1 mục)', 'Thời gian | Trường — Ngành\n2016 – 2020 | Đại học… — Cử nhân…', 3, 'edu'],
  ['cert', 'Chứng chỉ, giải thưởng', 'Năm | Tên chứng chỉ\n2025 | HSK 4 — 245/300', 2, 'cert'],
  ['skills', 'Kỹ năng (Tên:mức 1–5, cách nhau dấu phẩy)', 'Giao tiếp:5, Excel:4, Canva:4', 0, 'skills'], ['langs', 'Ngoại ngữ (Tên:mức 1–5)', 'Tiếng Trung (HSK 4):4, Tiếng Anh:3', 0, 'langs'], ['hobby', 'Sở thích', 'không bắt buộc', 0, 'hobby'],
  ['proj', 'Portfolio: dự án (mỗi dòng 1 dự án)', 'Tên dự án | Thời gian · Vai trò | Ý 1; Ý 2\nTrang bán hàng | 2024 · Tự làm | Chụp ảnh, viết bài; 2.000 lượt theo dõi', 4, 'proj']
];
export function cvForm(make) {
  const d = Object.assign({ lang: 'vi', tpl: TPL[0].k, hide: {} }, rd()), t = tplOf(d.tpl);
  const body = h(`<div class="cvf">
    <div class="cvpick"><b>Mẫu: ${esc(t.n)}</b><button type="button" class="btn" data-back>Đổi mẫu</button></div>
    <div class="tg-h">Ngôn ngữ tiêu đề</div><div class="seg" data-g="lang"><button data-v="vi">Tiếng Việt</button><button data-v="en">English</button><button data-v="zh">中文</button></div>
    <div class="tg-h">Hiện trên CV</div><div class="cvshow">${SECS.map(([k, lb]) => `<button type="button" class="chip" data-sh="${k}">${lb}</button>`).join('')}</div>
    <div class="cvhint"></div>
    <div class="cvph" data-sec="photo"><button type="button" class="btn" data-ph>📷 Chọn ảnh chân dung</button><small></small></div>
    ${F.map(([k, lb, ph, r, sec]) => `<label class="cvl" ${sec ? `data-sec="${sec}"` : ''}><span>${lb}</span>${r ? `<textarea class="inp" rows="${r}" data-k="${k}" placeholder="${esc(ph)}"></textarea>` : `<input class="inp" data-k="${k}" placeholder="${esc(ph)}">`}</label>`).join('')}
    <div class="cvpimg" data-sec="proj"></div>
    <button type="button" class="btn" data-sample>✨ Điền thử dữ liệu mẫu</button>
  </div>`);
  const hints = () => { const H = cvHints(d); $('.cvhint', body).innerHTML = H.length ? `<b>💡 Gợi ý cho CV đầy đủ hơn</b><ul>${H.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<b>✅ CV đã đủ thông tin chính</b>'; };
  const paint = () => {
    $$('[data-g]', body).forEach(g => $$('button', g).forEach(b => b.classList.toggle('on', d[g.dataset.g] === b.dataset.v)));
    $$('[data-sh]', body).forEach(b => b.classList.toggle('on', !d.hide[b.dataset.sh]));
    $$('[data-sec]', body).forEach(x => x.classList.toggle('off', !!d.hide[x.dataset.sec]));
    $('.cvph small', body).textContent = d.photo ? '✓ Đã có ảnh' : 'Không bắt buộc';
    $$('[data-k]', body).forEach(i => { if (document.activeElement !== i) i.value = d[i.dataset.k] || ''; });
    hints(); pimgs();
  };
  // ảnh cho từng dự án (không bắt buộc)
  const pimgs = () => {
    const L = lines(d.proj), box = $('.cvpimg', body); d.pimg = (d.pimg || []).slice(0, Math.max(L.length, 0));
    box.innerHTML = L.length ? '<span>📷 Ảnh dự án (không bắt buộc)</span>' + L.map((l, i) => `<button type="button" class="chip ${d.pimg[i] ? 'on' : ''}" data-pi="${i}">${d.pimg[i] ? '✓ ' : '＋ '}${esc((parts(l)[0] || 'Dự án ' + (i + 1)).slice(0, 26))}</button>`).join('') : '';
  };
  $$('[data-g]', body).forEach(g => g.onclick = e => { const b = e.target.closest('button'); if (b) { d[g.dataset.g] = b.dataset.v; wr(d); paint(); } });
  $('.cvshow', body).onclick = e => { const b = e.target.closest('[data-sh]'); if (!b) return; const k = b.dataset.sh; d.hide = Object.assign({}, d.hide); d.hide[k] ? delete d.hide[k] : d.hide[k] = 1; wr(d); paint(); };
  $$('[data-k]', body).forEach(i => i.oninput = () => { d[i.dataset.k] = i.value; wr(d); hints(); if (i.dataset.k === 'proj') pimgs(); });
  $('.cvpimg', body).onclick = async e => {
    const b = e.target.closest('[data-pi]'); if (!b) return; const i = +b.dataset.pi;
    d.pimg = (d.pimg || []).slice();
    if (d.pimg[i]) { d.pimg[i] = null; wr(d); pimgs(); toast('Đã bỏ ảnh dự án'); return; }
    const [f] = await pickFile('image/*'); if (!f) return;
    busy('Đang xử lý ảnh…');
    try { const ED = await import('./editor.js'); const r = await ED.imageToFile(await coverCrop(f, 2.04), 1400); d.pimg[i] = r.id; wr(d); pimgs(); }
    catch (er) { toast('Chưa đọc được ảnh'); } finally { busy(false); }
  };
  $('[data-sample]', body).onclick = () => { Object.assign(d, SAMPLE); wr(d); paint(); };
  $('[data-ph]', body).onclick = async () => {
    const [f] = await pickFile('image/*'); if (!f) return;
    busy('Đang xử lý ảnh…');
    try { const ED = await import('./editor.js'); const r = await ED.imageToFile(await squareCrop(f), 800); d.photo = r.id; wr(d); paint(); }
    catch (e) { toast('Chưa đọc được ảnh'); } finally { busy(false); }
  };
  let sh;
  $('[data-back]', body).onclick = () => { sh.close(); cvSheet(make); };
  const go = mode => async c => { if (!(d.name || '').trim()) { toast('Điền họ tên trước nha'); return; } wr(d); c(); await make(cvData(d), mode); };
  paint();
  sh = sheet({ title: '📄 Điền thông tin', body, actions: [{ label: '🖨 In', fn: go('print') }, { label: '📤 PDF', fn: go('pdf') }, { label: 'Tạo CV', primary: true, fn: go('open') }] });
}
// cắt ảnh vuông ở giữa (ảnh chân dung)
// cắt ảnh theo tỉ lệ khung (rộng / cao) ở giữa
async function coverCrop(f, ratio) {
  const url = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = url; await im.decode();
    let w = im.naturalWidth, hh = im.naturalHeight, sw = w, sh = w / ratio; if (sh > hh) { sh = hh; sw = hh * ratio; }
    const cv = document.createElement('canvas'), k = Math.min(1, 1600 / sw); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
    cv.getContext('2d').drawImage(im, (w - sw) / 2, (hh - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); return new File([b], 'du-an.jpg', { type: 'image/jpeg' });
  } finally { URL.revokeObjectURL(url); }
}
async function squareCrop(f) {
  const url = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const s = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'); cv.width = cv.height = Math.min(s, 1000);
    const top = im.naturalHeight > im.naturalWidth ? (im.naturalHeight - s) * 0.25 : (im.naturalHeight - s) / 2;
    cv.getContext('2d').drawImage(im, (im.naturalWidth - s) / 2, top, s, s, 0, 0, cv.width, cv.width);
    const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9)); return new File([b], 'anh.jpg', { type: 'image/jpeg' });
  } finally { URL.revokeObjectURL(url); }
}
