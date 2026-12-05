/* Sổ Mây · trang luyện chữ Hán (chuyển từ Vở tập viết /vo/): ô 田 米 回 九, chữ mẫu, chữ mờ để tô, thứ tự nét, pinyin, Hán Việt, nghĩa */
import { $, $$, h, esc, toast, sheet, busy } from './ui.js';
import { drawPaper, A4 } from './tpl.js';
import { info, pinyinOf } from './more.js';
import { createNb, go } from './app.js';

const PAGE = { w: 210, h: 297, cw: 190, top: 12, bottom: 287 };
const GRIDS = [['tian', '田', 'Ô điền'], ['mi', '米', 'Ô mễ'], ['hui', '回', 'Hồi cung'], ['jiu', '九', 'Cửu cung'], ['fang', '口', 'Ô trơn']];
const SIZES = [[12, 'Nhỏ'], [15, 'Vừa'], [18, 'Lớn'], [22, 'Rất lớn'], [27, 'Cho bé']];
const COLORS = [['red', '#E0565B', '#C92A2F'], ['green', '#2E9E6A', '#1E7A50'], ['blue', '#3B7DD8', '#215FB5'], ['purple', '#8A63D2', '#6941B8'], ['orange', '#EE8A2A', '#C2600B'], ['gray', '#8D8D8D', '#555555']];
const PRESETS = [
  ['👋 Chào hỏi', '你好 谢谢 再见 对不起 没关系 请问'],
  ['👨‍👩‍👧 Gia đình', '爸爸 妈妈 哥哥 姐姐 弟弟 妹妹 孩子'],
  ['🔢 Số đếm', '一 二 三 四 五 六 七 八 九 十'],
  ['🧩 Bộ thủ', '人 口 木 水 火 土 日 月 心 手 女 山'],
  ['🍜 Ăn uống', '吃饭 喝水 米饭 面条 茶 咖啡']
];
const DEF = { text: '你好 学习 汉字', split: false, grid: 'tian', size: 15, rows: 2, hint: 4, stroke: true, py: true, hv: true, mean: true, color: 'red', title: 'Vở tập viết chữ Hán', header: true };
const HAN = /[㐀-鿿豈-﫿]/;
const FH = '"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif', FU = '"Be Vietnam Pro", system-ui, sans-serif', FT = 'Nunito, "Be Vietnam Pro", sans-serif';
let S = load();
function load() { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem('sm.ws') || '{}')); } catch (e) { return Object.assign({}, DEF); } }
function save() { try { localStorage.setItem('sm.ws', JSON.stringify(S)); } catch (e) {} }
const colorOf = () => COLORS.find(c => c[0] === S.color) || COLORS[0];

/* ---------- nét chữ (hanzi-writer-data) ---------- */
const SD = {}, SDP = {};
const CDN = ['https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/', 'https://unpkg.com/hanzi-writer-data@2.0.1/'];
function strokeData(ch) {
  if (ch in SD) return Promise.resolve(SD[ch]);
  if (SDP[ch]) return SDP[ch];
  return SDP[ch] = (async () => {
    for (const u of CDN) {
      try { const r = await fetch(u + encodeURIComponent(ch) + '.json'); if (r.ok) { const d = await r.json(); return SD[ch] = d.strokes; } if (r.status === 404) break; } catch (e) {}
    }
    delete SDP[ch]; return SD[ch] = null;
  })();
}
function loadAll(chars, ms = 7000) { const need = chars.filter(c => !(c in SD)); return need.length ? Promise.race([Promise.all(need.map(strokeData)), new Promise(r => setTimeout(r, ms))]) : Promise.resolve(); }

/* ---------- giáo trình ---------- */
let LESSONS = null; const LIB = new Map();
async function lessons() {
  if (LESSONS) return LESSONS;
  if (!window.VO_LESSONS) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../vo/data/lessons.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }).catch(() => {});
  LESSONS = window.VO_LESSONS || [];
  LESSONS.forEach(l => l.x.concat(l.w).forEach(w => { if (!LIB.has(w[1])) LIB.set(w[1], { py: w[2], m: w[3] }); }));
  return LESSONS;
}

/* ---------- tách chữ ---------- */
function parse(text) {
  const toks = String(text || '').split(/[\s,，、。；;：:！!？?·．.…\/|"“”'‘’()（）《》<>\[\]【】\-—_=+*#~`0-9a-zA-Z]+/);
  const out = [], seen = new Set();
  const add = (hz, ctx) => { if (seen.has(hz)) return; seen.add(hz); out.push({ hz, ctx: ctx || null, chars: Array.from(hz) }); };
  for (const t of toks) {
    const arr = Array.from(t).filter(c => HAN.test(c)); if (!arr.length) continue;
    if (S.split || arr.length > 4) { let pys = []; if (arr.length > 1) { try { pys = window.pinyinPro.pinyin(arr.join(''), { type: 'array', toneSandhi: false }); } catch (e) {} } arr.forEach((c, i) => add(c, pys[i])); }
    else add(arr.join(''));
  }
  return out.slice(0, 200);
}
const bare = p => String(p || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').toLowerCase().replace(/[^a-zv]/g, '');
function short(m) { m = String(m || '').replace(/\s+/g, ' ').trim(); const p = m.split(/;\s*/), o = []; let n = 0; for (const x of p) { if (o.length >= 3 || (o.length && n + x.length > 46)) break; o.push(x); n += x.length + 2; } m = o.join('; '); return m.length > 70 ? m.slice(0, 68).replace(/\s+\S*$/, '') + '…' : m; }
async function infoOf(e) {
  const L = !e.ctx && LIB.get(e.hz), r = await info(e.hz).catch(() => [{ p: pinyinOf(e.hz), hv: '', m: '' }]);
  let best = r[0];
  if (e.ctx) best = r.find(x => x.p === e.ctx) || r.find(x => bare(x.p) === bare(e.ctx)) || { p: e.ctx, hv: r[0].hv, m: '' };
  else if (L) best = r.find(x => x.p === L.py) || r.find(x => bare(x.p) === bare(L.py)) || best;
  const o = { py: L ? L.py : best.p || '', hv: String(best.hv || '').split(',')[0].trim(), m: short(L ? L.m : best.m) };
  if (HAN.test(o.py)) o.py = '';
  return o;
}

/* ---------- dàn trang (mm) ---------- */
const mctx = document.createElement('canvas').getContext('2d');
const tw = (t, sz, w, f) => { mctx.font = w + ' ' + (sz * 10) + 'px ' + f; return mctx.measureText(t).width / 10; };
function fit(t, sz, w, f, max) {
  if (max <= 0) return ''; if (tw(t, sz, w, f) <= max) return t;
  const a = Array.from(t); while (a.length && tw(a.join('') + '…', sz, w, f) > max) a.pop();
  return a.length ? a.join('').replace(/[\s;,]+$/, '') + '…' : '';
}
const r2 = v => Math.round(v * 100) / 100;
function gridItems(it, x, y, n, s, grid, col, light) {
  const lw = light ? 0.13 : 0.32, gw = light ? 0.09 : 0.13, ga = light ? 0.55 : 0.75;
  it.push(['r', r2(x), r2(y), r2(n * s), r2(s), col, lw, light ? 0.6 : 1]);
  for (let i = 1; i < n; i++) it.push(['l', r2(x + i * s), r2(y), r2(x + i * s), r2(y + s), col, r2(lw * 0.75), light ? 0.6 : 1]);
  const g = (x1, y1, x2, y2) => it.push(['l', r2(x1), r2(y1), r2(x2), r2(y2), col, gw, ga, light ? 0 : 1]);
  if (grid === 'tian' || grid === 'mi' || grid === 'hui') g(x, y + s / 2, x + n * s, y + s / 2);
  if (grid === 'jiu') { g(x, y + s / 3, x + n * s, y + s / 3); g(x, y + 2 * s / 3, x + n * s, y + 2 * s / 3); }
  for (let i = 0; i < n; i++) {
    const cx = x + i * s;
    if (grid === 'tian' || grid === 'mi' || grid === 'hui') g(cx + s / 2, y, cx + s / 2, y + s);
    if (grid === 'mi') { g(cx, y, cx + s, y + s); g(cx + s, y, cx, y + s); }
    if (grid === 'jiu') { g(cx + s / 3, y, cx + s / 3, y + s); g(cx + 2 * s / 3, y, cx + 2 * s / 3, y + s); }
    if (grid === 'hui') it.push(['r', r2(cx + s * 0.2), r2(y + s * 0.2), r2(s * 0.6), r2(s * 0.6), col, gw, ga]);
  }
}
function blockOf(e, x0, W) {
  const inf = e.inf, col = colorOf(), b = { h: 0, info: [] };
  if (!(S.stroke || S.py || S.mean || S.hv)) return b;
  const LH = 7.4, ms = 6.1, mg = 0.55, cg = 1.6, hzSz = 5.2, pySz = 3.7, hvSz = 2.7, mSz = 3.2, bl = 5.3;
  const hzW = tw(e.hz, hzSz, 700, FH), py = S.py ? inf.py : '', hv = S.hv && inf.hv ? inf.hv.toUpperCase() : '', mean = S.mean ? inf.m : '';
  const pyW = py ? tw(py, pySz, 600, FU) + 2.2 : 0, hvW = hv ? tw(hv, hvSz, 700, FU) + 2.2 : 0;
  const strokes = [];
  if (S.stroke) e.chars.forEach((c, ci) => { const d = SD[c]; if (d) { if (ci && strokes.length) strokes.push(null); for (let k = 0; k < d.length; k++) strokes.push({ c, i: k }); } });
  let sW = 0; strokes.forEach(s => { sW += s ? ms + mg : cg; });
  const head = hzW + 2.4 + pyW + hvW, meanW = mean ? tw(mean, mSz, 500, FU) : 0;
  const same = strokes.length && head + Math.min(meanW, 34) + 3 + sW <= W;
  const it = b.info; let y = 0;
  it.push(['t', r2(x0), bl, e.hz, hzSz, 700, 'h', '#2B2B2B']);
  let x = x0 + hzW + 2.4;
  if (py) { it.push(['t', r2(x), bl, py, pySz, 600, 'u', col[2]]); x += pyW; }
  if (hv) { it.push(['t', r2(x), bl - 0.2, hv, hvSz, 700, 'u', '#9A8A80']); x += hvW; }
  const room = (same ? x0 + W - sW - 3 : x0 + W) - x;
  if (mean) { const mt = fit(mean, mSz, 500, FU, room); if (mt) it.push(['t', r2(x), bl, mt, mSz, 500, 'u', '#4A4440']); }
  let sx, sy;
  if (same) { sx = x0 + W - sW + mg; sy = (LH - ms) / 2; y = LH; }
  else { y = LH; sx = x0; sy = y; if (strokes.length) y += ms + 1; }
  for (const s of strokes) {
    if (!s) { sx += cg; continue; }
    if (sx + ms > x0 + W + 0.01) { sx = x0; sy += ms + 1; y += ms + 1; }
    gridItems(it, sx, sy, 1, ms, S.grid === 'jiu' || S.grid === 'mi' ? S.grid : 'tian', col[1], true);
    it.push(['z', r2(sx), r2(sy), ms, s.c, 1, 0, 0, s.i]);
    sx += ms + mg;
  }
  b.h = y + 0.6;
  return b;
}
function rowCells(e, r, n) {
  const L = e.chars.length, cells = [], model = L, hint = Math.min(S.hint * (L > 1 ? L : 1), n - model);
  for (let j = 0; j < n; j++) {
    const ch = e.chars[j % L]; let c = null;
    if (r === 0) {
      if (j < model) c = { ch, a: 1, model: 1 };
      else if (j < model + hint) { const k = j - model; c = { ch, a: hint > 1 ? 0.5 - 0.34 * k / (hint - 1) : 0.32 }; }
    } else if (j < L) c = { ch, a: 0.3 };
    cells.push(c);
  }
  return cells;
}
const shiftY = (o, dy) => { const t = o[0]; if (t === 'l') { o[2] = r2(o[2] + dy); o[4] = r2(o[4] + dy); } else o[2] = r2(o[2] + dy); };
function layout(ents) {
  const s = S.size, n = Math.floor(PAGE.cw / s), W = n * s, x0 = (PAGE.w - W) / 2, col = colorOf();
  const pages = []; let pg, y;
  const newPage = () => {
    pg = { items: [] }; pages.push(pg); y = PAGE.top;
    if (pages.length === 1 && S.header) {
      const rx = x0 + W;
      pg.items.push(['t', r2(x0), r2(y + 5.6), fit(S.title || 'Vở tập viết', 6, 900, FT, W - 82), 6, 900, 't', '#3B2414']);
      pg.items.push(['l', r2(rx - 22), r2(y + 6.2), r2(rx), r2(y + 6.2), '#B8A99C', 0.2, 1]);
      pg.items.push(['t', r2(rx - 23.2), r2(y + 5.6), 'Ngày', 3, 600, 'u', '#8A7A6E', 'e']);
      pg.items.push(['l', r2(rx - 74), r2(y + 6.2), r2(rx - 32), r2(y + 6.2), '#B8A99C', 0.2, 1]);
      pg.items.push(['t', r2(rx - 75.2), r2(y + 5.6), 'Họ tên', 3, 600, 'u', '#8A7A6E', 'e']);
      y += 10.5;
    }
    pg.top = y;
  };
  newPage();
  for (const e of ents) {
    const b = blockOf(e, x0, W), total = b.h + S.rows * s, room = PAGE.bottom - y;
    if (total > room && y > pg.top + 0.01 && (total <= PAGE.bottom - PAGE.top || room < b.h + s)) newPage();
    b.info.forEach(o => { const c = o.slice(); shiftY(c, y); pg.items.push(c); });
    y += b.h;
    for (let r = 0; r < S.rows; r++) {
      if (y + s > PAGE.bottom + 0.01) newPage();
      gridItems(pg.items, x0, y, n, s, S.grid, col[1], false);
      rowCells(e, r, n).forEach((c, j) => { if (c) pg.items.push(['z', r2(x0 + j * s), r2(y), s, c.ch, r2(c.a), c.model || 0, 1, -1]); });
      y += s;
    }
    y += 2.8;
  }
  return pages;
}
function specsOf(pages) {
  return pages.map(p => {
    const sd = {};
    p.items.forEach(it => { if (it[0] === 'z' && SD[it[4]]) sd[it[4]] = SD[it[4]]; });
    return { tpl: 'ws', paper: 'white', opt: { ws: p.items, sd } };
  });
}
async function build(text) {
  const ents = parse(text);
  const chars = [...new Set(ents.flatMap(e => e.chars))];
  await Promise.all([loadAll(chars), lessons(), document.fonts && document.fonts.ready]);
  for (const e of ents) e.inf = await infoOf(e);
  return { ents, pages: ents.length ? layout(ents) : [] };
}

/* ---------- giao diện ---------- */
function form(onChange) {
  const seg = (id, arr, cur) => `<div class="seg" data-k="${id}">${arr.map(([v, t, tip]) => `<button type="button" data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}" ${tip ? `title="${tip}"` : ''}>${t}</button>`).join('')}</div>`;
  const tg = (k, t) => `<button type="button" class="chip ${S[k] ? 'on' : ''}" data-t="${k}">${t}</button>`;
  const el = h(`<div class="wsf">
    <textarea class="inp zh" id="wtxt" rows="2" placeholder="Gõ chữ Hán muốn luyện, cách nhau bằng dấu cách. VD: 你好 学习">${esc(S.text)}</textarea>
    <div class="row"><span class="lb">Mẫu nhanh</span>${PRESETS.map((p, i) => `<button type="button" class="chip" data-pre="${i}">${p[0]}</button>`).join('')}
      <select class="chip" id="wles" style="border:0;cursor:pointer"><option value="">📗 Giáo trình…</option></select></div>
    <div class="row"><span class="lb">Kiểu ô</span>${seg('grid', GRIDS.map(g => [g[0], `<span class="zh">${g[1]}</span>`, g[2]]), S.grid)}</div>
    <div class="row"><span class="lb">Cỡ ô</span>${seg('size', SIZES.map(z => [z[0], z[1]]), S.size)}</div>
    <div class="row"><span class="lb">Số hàng</span>${seg('rows', [1, 2, 3, 4, 6].map(n => [n, n]), S.rows)}<span class="lb" style="min-width:0;margin-left:8px">Chữ mờ</span>${seg('hint', [0, 2, 4, 6, 8].map(n => [n, n]), S.hint)}</div>
    <div class="row"><span class="lb">Hiện</span>${tg('stroke', 'Thứ tự nét')}${tg('py', 'Pinyin')}${tg('hv', 'Hán Việt')}${tg('mean', 'Nghĩa')}${tg('split', 'Tách từng chữ')}</div>
    <div class="row"><span class="lb">Màu ô</span>${COLORS.map(c => `<button type="button" class="paperc ${S.color === c[0] ? 'on' : ''}" data-col="${c[0]}" style="background:${c[1]}"></button>`).join('')}</div>
    <div class="wspv"><canvas></canvas><span class="wsn"></span></div></div>`);
  lessons().then(ls => { const sel = $('#wles', el); ls.forEach((l, i) => sel.insertAdjacentHTML('beforeend', `<option value="${i}">Bài ${l.n} · ${esc(l.t)}</option>`)); });
  const txt = $('#wtxt', el);
  txt.addEventListener('input', () => { S.text = txt.value; save(); onChange(400); });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pre != null) { S.text = PRESETS[+b.dataset.pre][1]; txt.value = S.text; }
    else if (b.dataset.t) { S[b.dataset.t] = !S[b.dataset.t]; b.classList.toggle('on', S[b.dataset.t]); }
    else if (b.dataset.col) { S.color = b.dataset.col; $$('[data-col]', el).forEach(x => x.classList.toggle('on', x === b)); }
    else if (b.dataset.v != null) { const k = b.parentNode.dataset.k; S[k] = k === 'grid' ? b.dataset.v : +b.dataset.v; $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); }
    else return;
    save(); onChange(0);
  });
  $('#wles', el).onchange = e => { const l = LESSONS && LESSONS[+e.target.value]; if (!l) return; S.text = l.w.map(w => w[1]).join(' '); S.title = 'Bài ' + l.n + ' · ' + l.t; txt.value = S.text; save(); onChange(0); };
  return el;
}
function openSheet(title, okLabel, done) {
  let built = null, tmr = 0, seq = 0;
  const body = form(ms => { clearTimeout(tmr); tmr = setTimeout(paint, ms); });
  const cv = $('.wspv canvas', body), nEl = $('.wsn', body);
  async function paint() {
    const my = ++seq; nEl.textContent = 'Đang xếp trang…';
    const r = await build(S.text); if (my !== seq) return;
    built = r;
    const W = Math.min((cv.parentNode.clientWidth || 328) - 28, 330), H = W * A4[1] / A4[0], dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const c = cv.getContext('2d'); c.setTransform(dpr * W / A4[0], 0, 0, dpr * W / A4[0], 0, 0);
    drawPaper(c, { w: A4[0], h: A4[1], tpl: 'ws', paper: 'white', opt: { ws: r.pages[0] ? r.pages[0].items : [], sd: SD } });
    nEl.textContent = r.pages.length ? r.ents.length + ' chữ/từ · ' + r.pages.length + ' trang' : 'Gõ chữ Hán để tạo trang';
  }
  sheet({
    title, body, wide: true, cls: 'ws-sheet',
    actions: [{ label: 'Huỷ', fn: c => c() }, {
      label: okLabel, primary: true, fn: async close => {
        busy('Đang tạo trang luyện chữ…');
        try { clearTimeout(tmr); ++seq; built = await build(S.text); } catch (e) { built = null; }
        busy(false);
        if (!built || !built.pages.length) { toast('Gõ ít nhất 1 chữ Hán nha'); return; }
        close(); done(specsOf(built.pages));
      }
    }]
  });
  setTimeout(paint, 30);
}
/** chèn trang luyện chữ vào sổ đang mở */
export function wsSheet(cb) { openSheet('✍️ Trang luyện chữ Hán', 'Chèn trang', list => { cb(list); toast('✍️ Đã thêm ' + list.length + ' trang luyện chữ'); }); }
/** tạo sổ “Vở tập viết” mới */
export function wsNotebook() {
  openSheet('✍️ Vở tập viết chữ Hán', 'Tạo vở', async list => {
    busy('Đang tạo vở…');
    try { const nb = await createNb(S.title || 'Vở tập viết', { c: 7, e: '✍️' }, list); busy(false); go(nb.id); }
    catch (e) { busy(false); toast('Chưa tạo được vở: ' + e.message); }
  });
}
