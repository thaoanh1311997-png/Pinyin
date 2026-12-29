/* Sổ Mây · Giấy học từ vựng
   Gõ từ mới → trang 2 cột: Tiếng Trung (chữ + pinyin) | Tiếng Việt (nghĩa).
   Chọn một cột để trống (tự viết) hoặc dán băng che (chạm để mở xem đáp án). Đường gấp ở giữa để gấp đôi tự kiểm tra. */
import { $, $$, h, esc, uid, toast, sheet, busy } from './ui.js';
import { wordInfo, loadLessons } from './more.js';
import { textLines } from './render.js';

const HAN = /[㐀-鿿豈-﫿]/;
const PW = 595, PH = 842, MX = 40;
const LS = 'sm.dev.vocab';
const S = Object.assign({ text: '', title: '', hide: 'zh', how: 'tape', py: true, hv: false }, (() => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} };

/* ---------- đọc danh sách từ ---------- */
// mỗi dòng 1 từ; "你好 = xin chào" (hoặc - : |) để tự ghi nghĩa; dòng chỉ có chữ Hán cách nhau dấu cách = nhiều từ
const PICK = new Map(); // nghĩa lấy từ giáo trình đã chọn
function parse(text) {
  const out = [];
  String(text || '').split(/\s*[\n,，、;；]\s*/).forEach(tok => {
    tok = tok.trim(); if (!tok) return;
    const m = tok.match(/^(.+?)\s*(?:=|:|：|\||\s[-–—]\s)\s*(.+)$/);
    if (m && HAN.test(m[1])) { out.push({ zh: m[1].trim(), vi: m[2].trim(), own: 1 }); return; }
    if (m && HAN.test(m[2]) && !HAN.test(m[1])) { out.push({ zh: m[2].trim(), vi: m[1].trim(), own: 1 }); return; }
    if (HAN.test(tok)) { tok.split(/\s+/).filter(Boolean).forEach(w => out.push(PICK.has(w) ? { zh: w, vi: PICK.get(w) } : { zh: w })); return; }
    const last = out[out.length - 1]; // "学习 = học, học tập": phần sau dấu phẩy vẫn là nghĩa
    if (last && last.own) last.vi += ', ' + tok; else out.push({ vi: tok });
  });
  const seen = new Set();
  return out.filter(e => { delete e.own; const k = (e.zh || '') + '|' + (e.vi || ''); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 200);
}
let LESS = null;
async function lessonMap() {
  if (LESS) return LESS; LESS = new Map();
  try { await Promise.race([loadLessons(), new Promise((_, no) => setTimeout(() => no(new Error('Quá lâu: từ Hán ngữ')), 15000))]); (window.VO_LESSONS || []).forEach(l => (l.w || []).concat(l.x || []).forEach(w => { if (w && w[0] && !LESS.has(w[0])) LESS.set(w[0], { p: w[2], m: w[3] }); })); } catch (e) {}
  return LESS;
}
const joinPy = (p, zh) => Array.from(zh).length <= 3 ? p.replace(/\s+/g, '') : p;
const shortM = m => { m = String(m || '').split(/;\s*/).filter(Boolean); let o = m[0] || ''; if (m[1] && (o + '; ' + m[1]).length <= 34) o += '; ' + m[1]; return o; };
async function fill(ents) {
  const L = await lessonMap();
  for (const e of ents) {
    if (!e.zh) continue;
    const l = L.get(e.zh);
    if (l) { e.py = l.p; if (!e.vi) e.vi = l.m; }
    if (!e.py || !e.vi || S.hv) {
      const inf = (await wordInfo(e.zh).catch(() => []))[0] || {};
      if (!e.py) e.py = joinPy(inf.p || '', e.zh); if (!e.vi) e.vi = shortM(inf.m); e.hv = inf.hv || '';
    }
  }
  return ents;
}

/* ---------- xếp trang ---------- */
const C = { zh: '#2B3A67', py: '#5B7CF0', vi: '#3A3F4B', mute: '#9AA3B5', line: '#E3E7F0', head: ['#EEF2FF', '#FFF1F5'], fold: '#C9D2E6' };
function layout(ents, title) {
  const pages = [], colW = (PW - MX * 2 - 26) / 2, xZ = MX + 26, xV = xZ + colW;
  let p = null, y = 0, n = 0;
  const T = (v, x, yy, w, s, o = {}) => { const it = { id: uid(), t: 'x', x, y: yy, w, s, c: o.c || C.vi, v, g: 1 }; if (o.b) it.b = 1; if (o.al) it.al = o.al; return it; };
  const page = () => {
    p = { tpl: 'blank', paper: 'white', w: PW, h: PH, opt: { sh: [] }, items: [], name: 'Từ vựng' + (pages.length ? ' ' + (pages.length + 1) : '') };
    pages.push(p); const sh = p.opt.sh;
    // tiêu đề
    p.items.push(T(title || 'Học từ vựng', MX, 34, PW - MX * 2 - 120, 20, { b: 1, c: C.zh }));
    sh.push({ k: 'l', x1: PW - MX - 110, y1: 54, x2: PW - MX, y2: 54, s: C.line, lw: 1 });
    p.items.push(T('Ngày', PW - MX - 110, 40, 40, 9, { c: C.mute }));
    // đầu cột
    const hy = 72, hh = 26;
    sh.push({ k: 'r', x: xZ, y: hy, w: colW - 4, h: hh, r: 8, f: C.head[0] }, { k: 'r', x: xV + 4, y: hy, w: colW - 4, h: hh, r: 8, f: C.head[1] });
    p.items.push(T('TIẾNG TRUNG', xZ, hy + 7, colW - 4, 11, { b: 1, c: '#4C5FD5', al: 'c' }));
    p.items.push(T('TIẾNG VIỆT', xV + 4, hy + 7, colW - 4, 11, { b: 1, c: '#D6336C', al: 'c' }));
    y = hy + hh + 6;
    // đường gấp giữa 2 cột
    sh.push({ k: 'l', x1: xV, y1: hy + hh + 2, x2: xV, y2: PH - 40, s: C.fold, lw: 1, d: [5, 4] });
    p.items.push(T('✂ gấp đôi theo đường này để tự kiểm tra', MX, PH - 30, PW - MX * 2, 8, { c: C.mute, al: 'c' }));
  };
  page();
  for (const e of ents) {
    n++;
    const zhS = (e.zh || '').length > 4 ? 18 : 22;
    const zhIt = e.zh ? T(e.zh, xZ + 10, 0, colW - 24, zhS, { c: C.zh }) : null;
    const pyIt = e.zh && S.py && e.py ? T(e.py + (S.hv && e.hv ? '  ·  ' + e.hv.toUpperCase() : ''), xZ + 10, 0, colW - 24, 10.5, { c: C.py }) : null;
    const viIt = e.vi ? T(e.vi, xV + 14, 0, colW - 26, 12.5, { c: C.vi }) : null;
    const hZ = (zhIt ? textLines(zhIt).length * zhS * 1.35 : 0) + (pyIt ? textLines(pyIt).length * 10.5 * 1.35 + 2 : 0);
    const hV = viIt ? textLines(viIt).length * 12.5 * 1.35 : 0;
    const rh = Math.max(46, Math.max(hZ, hV) + 18);
    if (y + rh > PH - 44) page();
    const sh = p.opt.sh;
    if (n % 2 === 0) sh.push({ k: 'r', x: MX, y, w: PW - MX * 2, h: rh, r: 6, f: 'rgba(240,243,250,.55)' });
    sh.push({ k: 'l', x1: MX, y1: y + rh, x2: PW - MX, y2: y + rh, s: C.line, lw: 0.8 });
    p.items.push(T(String(n), MX, y + rh / 2 - 6, 20, 10, { c: C.mute, al: 'r', b: 1 }));
    const cz = y + (rh - hZ) / 2, cv = y + (rh - hV) / 2;
    const hideZ = S.hide === 'zh', hideV = S.hide === 'vi';
    const blank = S.how === 'blank';
    if (zhIt && !(blank && hideZ)) { zhIt.y = cz; p.items.push(zhIt); if (pyIt) { pyIt.y = cz + textLines(zhIt).length * zhS * 1.35 + 2; p.items.push(pyIt); } }
    if (viIt && !(blank && hideV)) { viIt.y = cv; p.items.push(viIt); }
    // băng che: dán ngang ô, chạm để mở
    if (!blank && (hideZ || hideV)) {
      const x = hideZ ? xZ + 4 : xV + 8, w = colW - 12, cyy = y + rh / 2;
      p.items.push({ id: uid(), t: 'tp', x1: x, y1: cyy, x2: x + w, y2: cyy, w: rh - 10, c: hideZ ? '#A5D8FF' : '#FFB3C7', pat: 1, so: 1, g: 1 });
    }
    // để trống: kẻ dòng mờ cho tự viết
    if (blank && (hideZ || hideV)) { const x = hideZ ? xZ + 10 : xV + 14; sh.push({ k: 'l', x1: x, y1: y + rh - 12, x2: x + colW - 26, y2: y + rh - 12, s: '#D5DBE8', lw: 0.8, d: [2, 3] }); }
    y += rh;
  }
  return pages;
}

/* ---------- nguồn giáo trình cho ô "Lấy từ" ---------- */
// sách có gói dịch sẵn (Tài liệu ôn, mở bằng file sách: khoá lưu ở tl.pk, đồng bộ ☁) + từ mới Hán ngữ có sẵn
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
async function openPack(kh) {
  const h = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('id|' + kh)));
  const r = await fetch('../on-thi/data/packs/' + h.slice(0, 24) + '.bin'); if (!r.ok) return null;
  const b = await r.arrayBuffer(), k = await crypto.subtle.importKey('raw', unhex(kh), 'AES-GCM', false, ['decrypt']);
  const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12))));
  return d && d.lessons ? d : null;
}
const docLs = d => (d.lessons || []).filter(l => (l.vocab || []).length).map(l => ({ n: l.n, t: l.zh, w: l.vocab.map(v => [v[0], v[1], v[3]]) }));
let SRCS = null;
// ghi lỗi vào sm.diag (đồng bộ ☁) để xem được lỗi xảy ra trên iPad từ máy khác
const diag = (where, e) => { try { const a = JSON.parse(localStorage.getItem('sm.diag') || '[]'); a.push([new Date().toISOString(), where, String((e && (e.message || e.name)) || e).slice(0, 200), navigator.userAgent.slice(0, 120)]); localStorage.setItem('sm.diag', JSON.stringify(a.slice(-20))); } catch (x) {} };
const tmo = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('Quá lâu: ' + what)), ms))]);
function addScript(src) { return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => no(new Error('Không tải được ' + src)); document.head.appendChild(sc); }); }
async function sources() {
  if (SRCS) return SRCS;
  let keys = []; try { keys = JSON.parse(localStorage.getItem('tl.pk') || '[]'); } catch (e) {}
  // các nguồn tải song song, nguồn nào lỗi/chậm thì bỏ qua, không làm kẹt cả danh sách
  const packs = (Array.isArray(keys) ? keys : []).map(kh => tmo(openPack(kh), 15000, 'gói sách').then(d => { const ls = d ? docLs(d) : []; return ls.length ? [{ name: d.name || 'Giáo trình', ls }] : []; }).catch(e => { diag('pack', e); return []; }));
  const hn = tmo(loadLessons(), 15000, 'từ Hán ngữ').then(() => { const V = window.VO_LESSONS || [], m = l => ({ n: l.n, t: l.t, w: l.w.map(w => [w[0], w[2], w[3]]) }), o = [];
    if (V.some(l => l.n >= 15)) o.push({ name: 'Hán ngữ quyển 4 · Bài 15–25', ls: V.filter(l => l.n >= 15).map(m) });
    if (V.some(l => l.n < 15)) o.push({ name: 'Hán ngữ · Bài 11–14', ls: V.filter(l => l.n < 15).map(m) }); return o; }).catch(e => { diag('lessons', e); return []; });
  const hn1 = tmo((window.ONTHI_DOCS || []).some(d => d.id === 'hn1-1-25') ? Promise.resolve() : addScript('../on-thi/data/doc-hn1-1-25.js'), 15000, 'Hán ngữ quyển 1').then(() => { const d = (window.ONTHI_DOCS || []).find(x => x.id === 'hn1-1-25'); return d ? [{ name: d.name, ls: docLs(d) }] : []; }).catch(e => { diag('hn1', e); return []; });
  const out = [].concat(...(await Promise.all([...packs, hn, hn1])));
  if (out.length) SRCS = out;
  return out;
}

/* ---------- bảng nhập ---------- */
const EX = '你好, 学习, 朋友, 喜欢, 图书馆';
export function vocabSheet(done) {
  const seg = (k, arr) => `<div class="seg" data-k="${k}">${arr.map(([v, t]) => `<button type="button" data-v="${v}" class="${S[k] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const body = h(`<div class="wsf vcf">
    <input class="inp" id="vtt" placeholder="Tên trang (VD: Bài 15 · Từ mới)" value="${esc(S.title)}">
    <textarea class="inp zh" id="vtx" rows="5" placeholder="Gõ từ, cách nhau bằng dấu phẩy: 你好, 学习, 朋友\nPinyin + nghĩa tự điền.">${esc(S.text)}</textarea>
    <div class="row"><span class="lb">Lấy từ</span><select class="chip" id="vles" style="border:0;cursor:pointer"><option value="">📗 Giáo trình…</option></select><button type="button" class="chip" data-ex="1">Ví dụ</button></div>
    <div class="row"><span class="lb">Che bên</span>${seg('hide', [['zh', 'Tiếng Trung'], ['vi', 'Tiếng Việt'], ['none', 'Không che']])}</div>
    <div class="row"><span class="lb">Cách che</span>${seg('how', [['tape', '🩹 Băng che (chạm mở)'], ['blank', '✍️ Để trống tự viết']])}</div>
    <div class="row"><span class="lb">Hiện</span><button type="button" class="chip ${S.py ? 'on' : ''}" data-t="py">Pinyin</button><button type="button" class="chip ${S.hv ? 'on' : ''}" data-t="hv">Hán Việt</button></div>
    <div class="vcn"></div></div>`);
  const tx = $('#vtx', body), tt = $('#vtt', body), nEl = $('.vcn', body);
  const count = () => { const n = parse(tx.value).length; nEl.textContent = n ? n + ' từ · ' + Math.ceil(n / 14) + ' trang' : ''; };
  tx.addEventListener('input', () => { S.text = tx.value; save(); count(); });
  tt.addEventListener('input', () => { S.title = tt.value; save(); });
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ex) { tx.value = S.text = EX; count(); }
    else if (b.dataset.t) { S[b.dataset.t] = !S[b.dataset.t]; b.classList.toggle('on', S[b.dataset.t]); }
    else if (b.dataset.v != null) { S[b.parentNode.dataset.k] = b.dataset.v; $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); }
    save();
  });
  const sel = $('#vles', body), ph = sel.options[0];
  const loadSrc = () => { ph.textContent = '⏳ Đang tải giáo trình…'; sources().then(src => {
    $$('optgroup, option[value=retry]', sel).forEach(g => g.parentNode.removeChild(g));
    src.forEach((g, gi) => sel.insertAdjacentHTML('beforeend', `<optgroup label="${esc(g.name)}">${g.ls.map((l, i) => `<option value="${gi}:${i}">Bài ${l.n} · ${esc(l.t)}</option>`).join('')}</optgroup>`));
    ph.textContent = src.length ? '📗 Giáo trình…' : '⚠️ Chưa tải được giáo trình';
    if (!src.length) { sel.insertAdjacentHTML('beforeend', '<option value="retry">🔄 Thử tải lại</option>'); diag('sources', 'rỗng'); }
  }).catch(e => { diag('sources', e); ph.textContent = '⚠️ Chưa tải được giáo trình'; }); };
  loadSrc();
  sel.onchange = async e => {
    if (e.target.value === 'retry') { sel.value = ''; loadSrc(); return; }
    const [gi, i] = String(e.target.value).split(':').map(Number), g = (SRCS || [])[gi], l = g && g.ls[i]; if (!l) return;
    const L = await lessonMap(); l.w.forEach(w => { PICK.set(w[0], w[2]); L.set(w[0], { p: w[1], m: w[2] }); });
    tx.value = S.text = l.w.map(w => w[0]).join(', '); tt.value = S.title = 'Bài ' + l.n + ' · Từ mới'; save(); count();
  };
  count();
  sheet({ title: '📝 Giấy học từ vựng', body, wide: true, cls: 'ws-sheet', actions: [{ label: 'Huỷ', fn: c => c() }, { label: 'Tạo trang', primary: true, fn: async close => {
    const ents = parse(tx.value); if (!ents.length) { toast('Gõ ít nhất 1 từ nha'); return; }
    busy('Đang tra từ…');
    try { await tmo(fill(ents), 40000, 'tra từ'); if (document.fonts) await document.fonts.ready; const pages = layout(ents, tt.value.trim()); busy(false); close(); done(pages); toast('📝 Đã tạo ' + pages.length + ' trang từ vựng' + (S.how === 'tape' && S.hide !== 'none' ? ' · chạm băng để xem đáp án' : '')); }
    catch (err) { busy(false); diag('tao', err); toast('Chưa tạo được: ' + (err.message || err)); }
  } }] });
}
export { diag };
export { parse as _parse, layout as _layout, fill as _fill, S as _S };
