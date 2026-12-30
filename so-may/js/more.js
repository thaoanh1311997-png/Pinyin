/* Sổ Mây · tiếng Trung (tra chữ viết tay, đọc, nét), thẻ ghi nhớ, xuất PDF / in, tìm chữ viết tay */
import { $, $$, h, esc, ic, uid, clamp, toast, sheet, busy, isPhone, confirmBox } from './ui.js';
import * as S from './store.js';
import * as ED from './editor.js';
import { HOOKS_EXT, paintLib, NBS, loadNbs, createNb, go } from './app.js';
import { renderPageCanvas, pdfDoc } from './render.js';

const HAN = /[㐀-鿿豈-﫿]/, HANS = /[㐀-鿿豈-﫿]/g;
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Không tải được ' + src)); document.head.appendChild(s); }); }
const once = f => { let p = null; return () => p || (p = f().catch(e => { p = null; throw e; })); };

/* ===================================================================== */
/*                              TỪ ĐIỂN                                   */
/* ===================================================================== */
const VOC = new Map(), DICT = new Map();
const loadVocab = once(() => fetch('../trasua/data/vocab.json?v=20261120c').then(r => r.json()).then(a => { a.forEach(x => { if (!VOC.has(x[0])) VOC.set(x[0], x); }); return a; }));
const loadDict = once(() => fetch('../dict.txt').then(r => r.text()).then(t => {
  let i = 0; const n = t.length;
  while (i < n) { let j = t.indexOf('\n', i); if (j < 0) j = n; const tb = t.indexOf('\t', i); if (tb > i && tb < j) DICT.set(t.slice(i, tb), t.slice(tb + 1, j).replace(/\r$/, '')); i = j + 1; }
}));
const loadPinyin = once(() => window.pinyinPro ? Promise.resolve() : loadScript('../trasua/lib/pinyin-pro.js'));
const loadVoice = once(() => window.BMVoice ? Promise.resolve() : loadScript('../shared/voice.js?v=2'));
const loadWriter = once(() => window.HanziWriter ? Promise.resolve() : loadScript('../vo/lib/hanzi-writer.min.js'));
const loadLessons = once(() => window.VO_LESSONS ? Promise.resolve() : loadScript('../vo/data/lessons.js'));
export function pinyinOf(s) { try { return window.pinyinPro.pinyin(s, { toneSandhi: false }); } catch (e) { return ''; } }
function trimM(m) { m = String(m || '').replace(/\s+/g, ' ').trim(); const p = m.split(/;\s*/); let o = [], n = 0; for (const x of p) { if (o.length >= 4 || (o.length && n + x.length > 90)) break; o.push(x); n += x.length; } return o.join('; '); }
/** thông tin 1 từ: [{p, hv, m, lv}] */
export async function info(w) {
  await Promise.all([loadVocab().catch(() => {}), loadPinyin().catch(() => {})]);
  const out = [], v = VOC.get(w);
  if (v) out.push({ p: v[1], hv: v[2], m: trimM(v[3]), lv: v[4] || 0 });
  if (!out.length || !DICT.size) await loadDict().catch(() => {});
  const raw = DICT.get(w);
  if (raw) raw.split('\t').forEach(s => { const a = s.split('|'); if (a.length >= 3 && !out.some(o => o.p === a[0])) out.push({ p: a[0], hv: a[1] === '_' ? '' : a[1].replace(/_/g, '…'), m: trimM(a.slice(2).join('|')) }); });
  if (!out.length) out.push({ p: pinyinOf(w), hv: '', m: '' });
  return out.slice(0, 4);
}
/** tách câu thành từ có trong từ điển (dài nhất trước) */
async function segment(t) {
  await loadVocab().catch(() => {}); await loadDict().catch(() => {});
  const out = []; let i = 0; const a = Array.from(t);
  while (i < a.length) {
    if (!HAN.test(a[i])) { i++; continue; }
    let L = Math.min(6, a.length - i), got = 1;
    for (; L >= 1; L--) { const s = a.slice(i, i + L).join(''); if (VOC.has(s) || DICT.has(s)) { got = L; break; } }
    out.push(a.slice(i, i + got).join('')); i += got;
  }
  return out;
}

/* ---------- đọc ---------- */
export async function say(text) {
  if (!text) return;
  try { await loadVoice(); window.BMVoice.stop(); await window.BMVoice.speak(text, { rate: 0.9 }); }
  catch (e) { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (x) { toast('Máy này chưa đọc được tiếng Trung'); } }
}

/* ---------- nhận dạng chữ viết tay ---------- */
function inkOf(strokes) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  strokes.forEach(P => { for (let i = 0; i < P.length; i += 3) { x1 = Math.min(x1, P[i]); x2 = Math.max(x2, P[i]); y1 = Math.min(y1, P[i + 1]); y2 = Math.max(y2, P[i + 1]); } });
  const k = 300 / Math.max(30, y2 - y1); let t = 0;
  const ink = strokes.map(P => { const xs = [], ys = [], ts = []; for (let i = 0; i < P.length; i += 3) { xs.push(Math.round((P[i] - x1) * k)); ys.push(Math.round((P[i + 1] - y1) * k)); ts.push(t += 12); } return [xs, ys, ts]; });
  return { ink, w: Math.round((x2 - x1) * k) + 1, h: Math.round((y2 - y1) * k) + 1 };
}
export async function recognize(strokes, lang = 'zh_CN') {
  if (!strokes.length) return [];
  const { ink, w, h: hh } = inkOf(strokes);
  const body = { options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: w, writing_area_height: hh }, ink, language: lang, max_num_results: 10 }] };
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 7000);
  try {
    const r = await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json(); clearTimeout(to);
    if (j && j[0] === 'SUCCESS') return ((j[1] && j[1][0] && j[1][0][1]) || []).map(s => s.trim()).filter(Boolean);
  } catch (e) { clearTimeout(to); }
  if (lang === 'zh_CN') return offline(strokes);
  return [];
}
const loadHL = once(() => loadScript('../shared/hw/hanzilookup.min.js?v=1').then(() => new Promise(ok => window.HanziLookup.init('mmah', '../shared/hw/mmah.json?v=1', r => ok(r)))));
async function offline(strokes) { // không có mạng: nhận 1 chữ
  try { await loadHL(); } catch (e) { return []; }
  return new Promise(ok => { try { const ac = new window.HanziLookup.AnalyzedCharacter(strokes.map(P => { const s = []; for (let i = 0; i < P.length; i += 3) s.push([P[i], P[i + 1]]); return s; })); new window.HanziLookup.Matcher('mmah').match(ac, 10, m => ok((m || []).map(x => x.character))); } catch (e) { ok([]); } });
}
/** chữ in trong vùng chọn của trang PDF */
async function pdfTextIn(page, box) {
  if (!page.bg) return '';
  try {
    const doc = await pdfDoc(page.bg.f), pg = await doc.getPage(page.bg.i + 1);
    const vp = pg.getViewport({ scale: page.w / pg.getViewport({ scale: 1 }).width }), tc = await pg.getTextContent();
    let out = '';
    tc.items.forEach(it => {
      const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]), fh = Math.hypot(it.transform[2], it.transform[3]) * vp.scale;
      const w = (it.width || 0) * vp.scale;
      if (x + w >= box[0] && x <= box[2] && y >= box[1] && y - fh <= box[3]) {
        if (w > 0 && it.str.length > 1) { // cắt phần nằm ngoài vùng
          const cw = w / it.str.length, a = clamp(Math.floor((box[0] - x) / cw), 0, it.str.length), b = clamp(Math.ceil((box[2] - x) / cw), 0, it.str.length);
          out += it.str.slice(a, b);
        } else out += it.str;
      }
    });
    return out.replace(/\s+/g, ' ').trim();
  } catch (e) { return ''; }
}
async function readSel(ctx) {
  let t = (ctx.texts || []).join(' ');
  if (ctx.page.bg) t = (await pdfTextIn(ctx.page, ctx.box)) + ' ' + t;
  t = t.trim();
  if (ctx.strokes.length) { const r = await recognize(ctx.strokes); if (r[0]) t = (t ? t + ' ' : '') + r[0]; ctx._cands = r; }
  return t;
}

/* ===================================================================== */
/*                       DỊCH (khoanh vùng → AI)                           */
/* ===================================================================== */
const GROQ_MODELS = [{ id: 'openai/gpt-oss-120b', x: { reasoning_effort: 'low' } }, { id: 'qwen/qwen3.8-27b' }, { id: 'openai/gpt-oss-20b', x: { reasoning_effort: 'low' } }]; /* danh sách model Groq 12/2026: kimi, llama đã bị gỡ */
export function hasAIKey() { return !!groqKey(); }
const groqKey = () => { try { return localStorage.getItem('bb.groq') || ''; } catch (e) { return ''; } };
function dichCache(t, v) { let m = {}; try { m = JSON.parse(localStorage.getItem('bm.dich') || '{}') || {}; } catch (e) {} if (v === undefined) return m[t]; m[t] = v; const k = Object.keys(m); if (k.length > 150) k.slice(0, k.length - 150).forEach(x => delete m[x]); try { localStorage.setItem('bm.dich', JSON.stringify(m)); } catch (e) {} }
/** hỏi AI (Groq, key dùng chung với Bánh Mì); models: thứ tự model muốn thử */
export async function aiChat(sys, t, o = {}) {
  const key = groqKey(); if (!key) throw new Error('NOKEY');
  let last = 'AI đang bận, lát nữa thử lại nha';
  for (const m of o.models || GROQ_MODELS) {
    const body = Object.assign({ model: m.id, temperature: o.temp == null ? 0.2 : o.temp, max_tokens: o.max || 1200, messages: [{ role: 'system', content: sys }, { role: 'user', content: t }] }, m.x || {});
    let r; try { r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) }); } catch (e) { last = 'Cần có mạng để hỏi AI'; continue; }
    if (r.status === 401) throw new Error('KEY');
    if (!r.ok) { last = r.status === 429 ? 'Hết lượt AI miễn phí lúc này, lát nữa thử lại nha' : 'AI lỗi ' + r.status; continue; }
    const j = await r.json(); const v = String(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
    if (v) return v;
  }
  throw new Error(last);
}
/** đọc ảnh bằng AI có mắt (Groq vision) */
export async function aiVision(prompt, dataUrl) {
  const key = groqKey(); if (!key) throw new Error('NOKEY');
  let last = 'AI đang bận, lát nữa thử lại nha';
  for (const id of ['qwen/qwen3.8-27b', 'qwen/qwen3.8-27b']) { /* Groq 12/2026 chỉ còn model này đọc được ảnh; lỗi tạm thì thử lại 1 lần */
    let r; try { r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify({ model: id, temperature: 0, max_tokens: 1500, messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: dataUrl } }] }] }) }); } catch (e) { last = 'Cần có mạng để hỏi AI'; continue; }
    if (r.status === 401) throw new Error('KEY');
    if (!r.ok) { last = r.status === 429 ? 'Hết lượt AI miễn phí lúc này, lát nữa thử lại nha' : 'AI lỗi ' + r.status; continue; }
    const j = await r.json(); const v = String(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
    if (v) return v;
  }
  throw new Error(last);
}
async function aiDich(t, toZh) {
  const key = groqKey(); if (!key) throw new Error('NOKEY');
  const sys = toZh ? 'Bạn là giáo viên tiếng Trung dạy người Việt. Dịch câu/đoạn tiếng Việt người dùng gửi sang tiếng Trung giản thể tự nhiên, chính xác, đủ ý. Chỉ trả lời câu tiếng Trung, không pinyin, không giải thích.'
    : 'Bạn là giáo viên tiếng Trung dạy người Việt. Dịch câu/đoạn tiếng Trung người dùng gửi sang tiếng Việt tự nhiên, chính xác, đủ ý, không thêm không bớt, giữ đúng số từ/lượng từ. Chỉ trả lời bản dịch tiếng Việt, không pinyin, không giải thích. Nếu có chỗ trống ____ hoặc (  ) thì giữ nguyên chỗ trống đó.';
  let last = 'AI đang bận, lát nữa thử lại nha';
  for (const m of GROQ_MODELS) {
    const body = Object.assign({ model: m.id, temperature: 0.2, max_tokens: 1200, messages: [{ role: 'system', content: sys }, { role: 'user', content: t }] }, m.x || {});
    let r; try { r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) }); } catch (e) { last = 'Cần có mạng để dịch'; continue; }
    if (r.status === 401) throw new Error('KEY');
    if (!r.ok) { last = r.status === 429 ? 'Hết lượt AI miễn phí lúc này, lát nữa thử lại nha' : 'AI lỗi ' + r.status; continue; }
    const j = await r.json(); const v = String(j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^["“\s]+|["”\s]+$/g, '').trim();
    if (v) return v;
  }
  throw new Error(last);
}
/** chữ viết tay nhiều dòng: gom nét theo dòng rồi nhận từng dòng */
async function readLines(Ps, lang) {
  const bs = Ps.map((P, k) => { let y1 = Infinity, y2 = -Infinity; for (let i = 1; i < P.length; i += 3) { y1 = Math.min(y1, P[i]); y2 = Math.max(y2, P[i]); } return { P, k, y1, y2 }; }).sort((a, b) => a.y1 - b.y1);
  const hs = bs.map(o => o.y2 - o.y1).sort((a, b) => a - b), tol = 0.25 * (hs[Math.floor(hs.length * 0.75)] || 20), lines = [];
  bs.forEach(o => { const L = lines[lines.length - 1]; if (L && o.y1 <= L.y2 + tol) { L.s.push(o); L.y2 = Math.max(L.y2, o.y2); } else lines.push({ s: [o], y2: o.y2 }); });
  const out = await Promise.all(lines.map(L => recognize(L.s.sort((a, b) => a.k - b.k).map(o => o.P), lang).then(r => (r[0] || '').trim()).catch(() => '')));
  return out.filter(Boolean).join(lang === 'zh_CN' ? '' : ' ');
}
async function translateSel(ctx) {
  const body = h(`<div class="dc">
    <div class="dc-lbl"><span>Chữ khoanh được</span><span class="dc-hw" hidden><button class="chip on" data-l="zh_CN">中文</button><button class="chip" data-l="vi">Tiếng Việt</button></span></div>
    <textarea class="dc-src" rows="2" placeholder="Đang đọc chữ…"></textarea>
    <div class="dc-lbl"><span class="dc-to">Bản dịch</span><button class="chip dc-re" hidden>↻ Dịch lại</button></div>
    <div class="dc-out muted">Đang dịch…</div>
    <div class="dc-acts"><button class="btn" data-a="say">${ic('speaker')}Nghe</button><button class="btn" data-a="copy">📋 Chép</button><button class="btn pri" data-a="put">✍️ Ghi lên trang</button></div></div>`);
  const sh = sheet({ title: '🌐 Dịch', body, wide: !isPhone() });
  const src = $('.dc-src', body), out = $('.dc-out', body), re = $('.dc-re', body);
  let res = '', job = 0, lang = 'zh_CN';
  const fit = () => { src.style.height = 'auto'; src.style.height = Math.min(160, src.scrollHeight + 2) + 'px'; };
  async function read() {
    let t = (ctx.texts || []).join(' ');
    if (ctx.page.bg) t = ((await pdfTextIn(ctx.page, ctx.box)) + ' ' + t);
    t = t.trim();
    if (ctx.strokes.length) { $('.dc-hw', body).hidden = false; const r = await readLines(ctx.strokes, lang); if (r) t = (t ? t + ' ' : '') + r; }
    return t;
  }
  async function run() {
    const t = src.value.trim(), my = ++job; re.hidden = true;
    if (!t) { out.className = 'dc-out muted'; out.textContent = navigator.onLine ? 'Chưa đọc ra chữ, khoanh rõ hơn hoặc gõ vào ô trên nha.' : 'Cần có mạng để đọc chữ viết tay'; return; }
    const toZh = !HAN.test(t);
    $('.dc-to', body).textContent = toZh ? 'Tiếng Trung' : 'Tiếng Việt';
    const hit = dichCache((toZh ? '>zh ' : '') + t);
    if (hit) { res = hit; out.className = 'dc-out' + (toZh ? ' zh' : ''); out.textContent = hit; return; }
    out.className = 'dc-out muted'; out.textContent = 'Đang dịch…';
    try { const v = await aiDich(t, toZh); if (my !== job) return; res = v; dichCache((toZh ? '>zh ' : '') + t, v); out.className = 'dc-out' + (toZh ? ' zh' : ''); out.textContent = v; }
    catch (e) {
      if (my !== job) return; res = '';
      if (e.message === 'NOKEY' || e.message === 'KEY') {
        if (e.message === 'KEY') try { localStorage.removeItem('bb.groq'); } catch (x) {}
        out.className = 'dc-out';
        out.innerHTML = `<div class="muted" style="margin-bottom:8px">${e.message === 'KEY' ? 'Key AI sai hoặc hết hạn.' : 'Cần key AI miễn phí'} (<a href="https://console.groq.com/keys" target="_blank" rel="noopener">lấy ở đây</a>):</div><div style="display:flex;gap:8px"><input class="dc-key" placeholder="gsk_…" style="flex:1;min-width:0"><button class="btn pri dc-ok">Lưu</button></div>`;
        $('.dc-ok', out).onclick = () => { const v = $('.dc-key', out).value.trim(); if (!v) return; try { localStorage.setItem('bb.groq', v); } catch (x) {} run(); };
      } else { out.className = 'dc-out muted'; out.textContent = e.message; }
    }
  }
  src.oninput = () => { fit(); re.hidden = false; };
  re.onclick = run;
  $('.dc-hw', body).onclick = async e => { const b = e.target.closest('[data-l]'); if (!b || b.dataset.l === lang) return; lang = b.dataset.l; $$('.dc-hw .chip', body).forEach(x => x.classList.toggle('on', x === b)); src.value = ''; src.placeholder = 'Đang đọc chữ…'; out.textContent = ''; src.value = await read(); fit(); run(); };
  $('.dc-acts', body).onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, zh = HAN.test(src.value) ? src.value.trim() : res;
    if (a === 'say') { if (zh && HAN.test(zh)) say(zh); else toast('Chưa có câu tiếng Trung để đọc'); }
    else if (a === 'copy') { if (!res) return; try { await navigator.clipboard.writeText(res); toast('Đã chép bản dịch'); } catch (x) { toast('Không chép được'); } }
    else if (a === 'put') { if (!res) return; ctx.insertText(res, { s: 12 }); sh.close(); toast('Đã ghi bản dịch phía trên'); }
  };
  try { src.value = await read(); } catch (e) { src.value = ''; }
  src.placeholder = 'Gõ hoặc sửa câu cần dịch'; fit(); run();
}

/* ===================================================================== */
/*                           TRA CHỮ (LASSO)                              */
/* ===================================================================== */
async function lookup(ctx) {
  const body = h('<div class="lk"><div class="lk-c"><span class="muted">Đang đọc chữ…</span></div><div class="lk-r"></div></div>');
  const sh = sheet({ title: '🔍 Tra chữ', body, wide: !isPhone() });
  let text = '';
  try {
    if (ctx.page.bg) text = await pdfTextIn(ctx.page, ctx.box);
    const typed = (ctx.texts || []).join('');
    let cands = [];
    if (ctx.strokes.length) cands = await recognize(ctx.strokes);
    const list = [...new Set([text, typed].concat(cands).map(s => (s || '').replace(/\s+/g, '')).filter(s => HAN.test(s)))];
    if (!list.length) { $('.lk-c', body).innerHTML = '<span class="muted">Chưa nhận ra chữ Hán. Viết rõ hơn hoặc khoanh gọn lại nha.</span>'; return; }
    const paintC = cur => {
      $('.lk-c', body).innerHTML = '<span class="muted" style="font-weight:800;font-size:13px">Có phải:</span> ' + list.slice(0, 10).map(s => `<button class="chip zh ${s === cur ? 'on' : ''}" data-w="${esc(s)}" style="font-size:17px">${esc(s)}</button>`).join(' ');
    };
    const show = async w => { paintC(w); await showWord($('.lk-r', body), w, ctx, sh); };
    $('.lk-c', body).onclick = e => { const b = e.target.closest('[data-w]'); if (b) show(b.dataset.w); };
    show(list[0]);
  } catch (e) { $('.lk-c', body).textContent = 'Lỗi: ' + e.message; }
}
async function showWord(el, w, ctx, sh) {
  el.innerHTML = '<div class="muted" style="padding:20px 0">Đang tra…</div>';
  // cụm chữ không phải 1 từ có trong từ điển (VD 去超市, 买了, có dấu câu) → tách thành từng từ để tra, không báo trống
  await loadVocab().catch(() => {}); await loadDict().catch(() => {});
  const one = (w.match(HANS) || []).length <= 1 || ((VOC.has(w) || DICT.has(w)) && (w.match(HANS) || []).length <= 6);
  const words = one ? [w] : await segment(w);
  const blocks = [];
  for (const x of words.slice(0, 12)) blocks.push({ w: x, r: await info(x) });
  const py = blocks.map(b => b.r[0].p).join(' ');
  el.innerHTML = `<div class="lk-top"><div class="lk-hz zh">${esc(w)}</div><div><div class="lk-py">${esc(py)}</div><div class="lk-acts"><button class="btn pri" data-a="say">${ic('speaker')}Nghe</button><button class="btn" data-a="slow">🐢 Chậm</button>${ctx ? '<button class="btn" data-a="py">✍️ Ghi pinyin lên trang</button>' : ''}<button class="btn" data-a="card">${ic('cards')}Thẻ ôn</button></div></div></div>
    <div class="lk-list">${blocks.map(b => `<div class="lk-it"><div class="zh lk-w">${esc(b.w)}</div><div>${b.r.map(r => `<div class="lk-m"><b>${esc(r.p)}</b>${r.hv ? ' <span class="hv">' + esc(r.hv.toUpperCase()) + '</span>' : ''}${r.lv ? ' <span class="lv">HSK ' + r.lv + '</span>' : ''}<div>${esc(r.m || '—')}</div></div>`).join('')}</div></div>`).join('')}</div>
    <div class="tg-h">Thứ tự nét</div><div class="lk-st"></div>`;
  el.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'say') say(w);
    else if (b.dataset.a === 'slow') { await loadVoice(); window.BMVoice.stop(); window.BMVoice.speak(w, { rate: 0.6 }); }
    else if (b.dataset.a === 'py' && ctx) { ctx.insertText(py, { s: 12 }); sh.close(); toast('Đã ghi pinyin phía trên'); }
    else if (b.dataset.a === 'card') addCard({ w, py, hv: blocks.map(x => x.r[0].hv).filter(Boolean).join(' '), m: blocks.length === 1 ? blocks[0].r[0].m : blocks.map(x => x.w + ': ' + (x.r[0].m || '').split(';')[0]).join(' · '), ctx });
  };
  // nét chữ
  const st = $('.lk-st', el), chars = Array.from(w).filter(c => HAN.test(c)).slice(0, 8);
  try {
    await loadWriter();
    chars.forEach(c => {
      const box = h('<button class="lk-ch" title="Bấm để xem lại"></button>'); st.appendChild(box);
      const wr = window.HanziWriter.create(box, c, { width: 96, height: 96, padding: 6, strokeColor: '#1F2A44', radicalColor: '#E5484D', outlineColor: '#D9E2F5', strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180, charDataLoader: (ch, ok, no) => fetch('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/' + encodeURIComponent(ch) + '.json').then(r => r.ok ? r.json() : Promise.reject()).then(ok).catch(() => fetch('https://unpkg.com/hanzi-writer-data@2.0.1/' + encodeURIComponent(ch) + '.json').then(r => r.json()).then(ok).catch(no)) });
      box.onclick = () => wr.animateCharacter();
      setTimeout(() => wr.animateCharacter(), 200);
    });
  } catch (e) { st.innerHTML = '<span class="muted">Cần mạng để xem thứ tự nét</span>'; }
}
async function speakSel(ctx) {
  toast('🔊 Đang đọc…');
  const t = await readSel(ctx);
  if (!t || !HAN.test(t)) { toast('Chưa nhận ra chữ Hán để đọc'); return; }
  say(t);
}

/* ===================================================================== */
/*                           THẺ GHI NHỚ                                  */
/* ===================================================================== */
const SRS_K = 'sm.srs';
function srsAll() { try { return JSON.parse(localStorage.getItem(SRS_K) || '{}'); } catch (e) { return {}; } }
function srsSave(o) { try { localStorage.setItem(SRS_K, JSON.stringify(o)); } catch (e) { toast('Bộ nhớ đầy'); } }
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const RAD = [
  ['亻', 'rén', 'Nhân đứng', 'người', '你 他 们'], ['氵', 'shuǐ', 'Ba chấm thuỷ', 'nước', '河 海 洗'], ['扌', 'shǒu', 'Tài gảy', 'tay', '打 把 找'],
  ['口', 'kǒu', 'Khẩu', 'miệng', '吃 喝 叫'], ['木', 'mù', 'Mộc', 'cây, gỗ', '树 林 桌'], ['女', 'nǚ', 'Nữ', 'phụ nữ', '妈 姐 好'],
  ['心', 'xīn', 'Tâm', 'tim, tình cảm', '想 意 思'], ['忄', 'xīn', 'Tâm đứng', 'tim, tình cảm', '忙 快 情'], ['讠', 'yán', 'Ngôn', 'lời nói', '说 话 语'],
  ['艹', 'cǎo', 'Thảo đầu', 'cỏ', '花 草 菜'], ['宀', 'mián', 'Miên', 'mái nhà', '家 室 字'], ['辶', 'chuò', 'Quai xước', 'bước đi', '进 还 远'],
  ['钅', 'jīn', 'Kim', 'kim loại', '钱 铁 银'], ['纟', 'sī', 'Mịch', 'sợi tơ', '红 绿 给'], ['饣', 'shí', 'Thực', 'ăn uống', '饭 饿 饺'],
  ['礻', 'shì', 'Thị', 'thần, cúng tế', '礼 社 福'], ['衤', 'yī', 'Y', 'áo quần', '衬 被 裤'], ['犭', 'quǎn', 'Khuyển', 'chó, thú', '狗 猫 猪'],
  ['阝', 'fù', 'Phụ / Ấp', 'gò đất (bên trái) · thành ấp (bên phải)', '院 阳 都'], ['刂', 'dāo', 'Đao đứng', 'dao', '到 别 刻'], ['冫', 'bīng', 'Băng', 'băng, lạnh', '冷 冰 凉'],
  ['彳', 'chì', 'Xích', 'bước chân', '很 得 往'], ['疒', 'nè', 'Nạch', 'bệnh tật', '病 疼 瘦'], ['广', 'guǎng', 'Nghiễm', 'mái nhà', '店 床 座'],
  ['囗', 'wéi', 'Vi', 'vây quanh', '国 园 图'], ['灬', 'huǒ', 'Hoả (bốn chấm)', 'lửa', '热 点 照'], ['攵', 'pū', 'Phộc', 'đánh nhẹ', '教 数 放'],
  ['冖', 'mì', 'Mịch (trùm khăn)', 'che, trùm', '写 军'], ['亠', 'tóu', 'Đầu', 'nắp, phía trên', '六 京 高'], ['日', 'rì', 'Nhật', 'mặt trời, ngày', '明 时 早'],
  ['月', 'yuè', 'Nguyệt', 'mặt trăng; thịt', '朋 服 脸'], ['目', 'mù', 'Mục', 'mắt', '看 眼 睡'], ['⻊', 'zú', 'Túc', 'chân', '跑 跳 路'],
  ['车', 'chē', 'Xa', 'xe', '轮 辆 转'], ['马', 'mǎ', 'Mã', 'ngựa', '骑 驾 驶'], ['贝', 'bèi', 'Bối', 'vỏ sò, tiền của', '贵 货 购'],
  ['页', 'yè', 'Hiệt', 'đầu', '题 颜 顺'], ['雨', 'yǔ', 'Vũ', 'mưa', '雪 雷 零'], ['石', 'shí', 'Thạch', 'đá', '碗 研 破'],
  ['禾', 'hé', 'Hoà', 'lúa', '和 种 秋'], ['⺮', 'zhú', 'Trúc', 'tre', '笔 第 答'], ['米', 'mǐ', 'Mễ', 'gạo', '粉 糖 精'],
  ['火', 'huǒ', 'Hoả', 'lửa', '灯 炒 烧'], ['土', 'tǔ', 'Thổ', 'đất', '地 场 坐'], ['王', 'wáng', 'Ngọc', 'ngọc', '玩 球 现']
];
const DECKS = [
  { id: 'mine', name: 'Thẻ của tôi', ico: '💖', a: '#FF8FB0', b: '#F25F7E', sub: 'Khoanh chữ trong sổ để thêm' },
  ...[1, 2, 3, 4, 5, 6].map(n => ({ id: 'hsk' + n, name: 'HSK ' + n, ico: ['🌱', '🌿', '🍀', '🌳', '🏔️', '🚀'][n - 1], a: ['#5ED3A8', '#57C7F0', '#6C8CFF', '#B18CFF', '#FF9F6E', '#F48FB1'][n - 1], b: ['#22A57A', '#1E9BD0', '#4F6BEA', '#8A5CF0', '#F2703A', '#C2477A'][n - 1], big: ['一', '二', '三', '四', '五', '六'][n - 1] })),
  { id: 'gt', name: 'Giáo trình Hán ngữ · bài 11–25', ico: '📗', a: '#7ED6A0', b: '#3FAE6E', big: '课' },
  { id: 'rad', name: 'Bộ thủ thường gặp', ico: '🧩', a: '#FFC65C', b: '#F59E0B', big: '部' }
];
/** danh sách thẻ của 1 bộ: {k, front, py, hv, m, img?} */
async function deckCards(id) {
  if (id === 'mine') return (await S.all('card')).filter(c => !c.del).sort((a, b) => a.at - b.at).map(c => ({ k: c.id, front: c.w, py: c.py, hv: c.hv, m: c.m, img: c.img, own: c }));
  if (id === 'rad') return RAD.map(r => ({ k: r[0], front: r[0], py: r[1], hv: r[2], m: r[3], ex: r[4] }));
  if (id === 'gt') { await loadLessons(); const out = []; (window.VO_LESSONS || []).forEach(l => l.w.forEach(w => out.push({ k: w[1], front: w[1], py: w[2], m: w[3], tag: 'Bài ' + l.n }))); return out; }
  const n = +id.slice(3); const a = await loadVocab(); return a.filter(x => x[4] === n).map(x => ({ k: x[0], front: x[0], py: x[1], hv: x[2], m: trimM(x[3]) }));
}
async function deckStats(id) {
  const cards = await deckCards(id), s = srsAll()[id] || {}, t = today();
  let due = 0, seen = 0, newN = 0;
  cards.forEach(c => { const r = s[c.k]; if (r) { seen++; if (r.d <= t) due++; } else newN++; });
  const lim = id === 'mine' ? 999 : 10, newToday = (srsAll()['_new'] || {})[id + '|' + t] || 0;
  return { total: cards.length, due, seen, newLeft: Math.max(0, Math.min(newN, lim - newToday)) };
}
async function cardsTab(body) {
  body.innerHTML = `<div class="tiles" id="decks">${DECKS.map(d => `<button class="tile" data-d="${d.id}" style="--a:${d.a};--b:${d.b}"><span class="ti">${d.ico}</span><b>${esc(d.name)}</b><small class="st">…</small><span class="prog"><i style="width:0"></i></span>${d.big ? `<span class="big">${d.big}</span>` : ''}<span class="due" hidden></span></button>`).join('')}</div>
    <div class="sec-h">💖 Thẻ của tôi <small>khoanh chữ trong sổ → 🃏 Thẻ ôn</small></div><div id="mycards"></div>`;
  let totalDue = 0;
  for (const d of DECKS) {
    const s = await deckStats(d.id), el = $(`[data-d="${d.id}"]`, body); if (!el) return;
    el.querySelector('.st').textContent = d.id === 'mine' && !s.total ? d.sub : s.total + ' thẻ · đã học ' + s.seen;
    el.querySelector('.prog i').style.width = (s.total ? Math.round(s.seen / s.total * 100) : 0) + '%';
    const n = s.due + s.newLeft; totalDue += s.due;
    const du = el.querySelector('.due'); if (n) { du.hidden = false; du.textContent = n + ' thẻ hôm nay'; }
    el.onclick = () => review(d);
  }
  badge(totalDue);
  const mine = await deckCards('mine'), mc = $('#mycards', body);
  mc.innerHTML = mine.length ? `<div class="mylist">${mine.slice().reverse().map(c => `<div class="myc"><div class="f">${c.img ? `<img src="${c.img}" alt="">` : ''}<span class="zh">${esc(c.front)}</span></div><div class="b"><b>${esc(c.py || '')}</b><div>${esc(c.m || '')}</div></div><button class="ib" data-del="${c.k}" aria-label="Xoá thẻ">${ic('trash')}</button></div>`).join('')}</div>` : '<div class="empty" style="padding:24px">Chưa có thẻ nào. Mở sổ, dùng ✂️ khoanh chữ rồi bấm <b>Thẻ ôn</b> nha.</div>';
  $$('[data-del]', mc).forEach(b => b.onclick = async () => { const c = await S.get('card', b.dataset.del); if (c && await confirmBox('Xoá thẻ “' + c.w + '”?', 'Thẻ sẽ mất khỏi lịch ôn.', 'Xoá', true)) { await S.del('card', c.id); cardsTab(body); } });
}
function badge(n) { const b = $('.qk[data-q="cards"] .n'); if (b) { b.hidden = !n; b.textContent = n; } }
async function addCard({ w, py, hv, m, ctx }) {
  let img = '';
  if (ctx && ctx.strokes.length) { try { const cv = await ctx.snapshot(220); img = cv.toDataURL('image/png'); if (img.length > 120000) img = cv.toDataURL('image/jpeg', 0.8); } catch (e) {} }
  const c = { id: uid(), w, py: py || '', hv: hv || '', m: m || '', img, src: ctx ? { nb: ctx.nb.id, pg: ctx.page.id } : null, at: Date.now() };
  await S.put('card', c);
  toast('🃏 Đã thêm “' + w + '” vào Thẻ của tôi', 'Ôn ngay', () => review(DECKS[0]));
}
async function cardFromSel(ctx) {
  toast('Đang đọc chữ…');
  const t = (await readSel(ctx)).replace(/\s+/g, '');
  if (!t || !HAN.test(t)) { toast('Chưa nhận ra chữ Hán. Khoanh gọn lại thử nha'); return; }
  const r = await info(t);
  addCard({ w: t, py: r[0].p, hv: r[0].hv, m: r[0].m, ctx });
}
async function review(d) {
  const all = await deckCards(d.id), store = srsAll(), s = store[d.id] = store[d.id] || {}, t = today();
  const nk = d.id + '|' + t; store._new = store._new || {};
  const due = all.filter(c => s[c.k] && s[c.k].d <= t);
  const lim = d.id === 'mine' ? 999 : 10, fresh = all.filter(c => !s[c.k]).slice(0, Math.max(0, lim - (store._new[nk] || 0)));
  let q = due.concat(fresh);
  if (!q.length) { toast('🎉 Hôm nay ôn xong bộ “' + d.name + '” rồi!'); return; }
  q = q.sort(() => Math.random() - 0.5);
  const body = h('<div class="rv"><div class="rv-bar"><i></i></div><div class="rv-card"></div><div class="rv-btn"></div></div>');
  const sh = sheet({ title: d.ico + ' ' + d.name, body, onClose: () => { const el = $('#libbody'); if (el && $('.tab.on[data-tab="cards"]')) cardsTab(el); } });
  let i = 0, done = 0; const total = q.length;
  const paint = (flip) => {
    const c = q[i]; if (!c) { body.innerHTML = `<div class="empty" style="padding:30px"><div style="font-size:54px">🎉</div><div>Xong ${done} thẻ hôm nay!</div><button class="btn pri" style="margin-top:14px">Đóng</button></div>`; body.querySelector('button').onclick = sh.close; return; }
    $('.rv-bar i', body).style.width = Math.round(done / total * 100) + '%';
    $('.rv-card', body).innerHTML = `<div class="rv-f">${c.img ? `<img src="${c.img}" alt="">` : ''}<div class="zh rv-hz ${c.front.length > 4 ? 'long' : ''}">${esc(c.front)}</div>${c.tag ? `<small class="muted">${esc(c.tag)}</small>` : ''}</div>` +
      (flip ? `<div class="rv-b"><div class="rv-py">${esc(c.py || '')}</div>${c.hv ? `<div class="hv">${esc(String(c.hv).toUpperCase())}</div>` : ''}<div class="rv-m">${esc(c.m || '')}</div>${c.ex ? `<div class="zh rv-ex">Ví dụ: ${esc(c.ex)}</div>` : ''}<button class="btn" data-say>${ic('speaker')}Nghe</button></div>` : '<div class="muted" style="font-weight:800">Chạm thẻ để lật</div>');
    $('.rv-btn', body).innerHTML = flip ? `<button class="btn" data-r="0" style="background:#FFE3E6;color:#C8303F">😵 Quên</button><button class="btn" data-r="1" style="background:#FFF1D6;color:#B26A00">🤔 Khó</button><button class="btn" data-r="2" style="background:#DDF5E8;color:#167A4C">🙂 Nhớ</button><button class="btn" data-r="3" style="background:#DCE8FF;color:#2F55C8">😎 Dễ</button>` : '<button class="btn pri" data-flip style="width:100%">Lật thẻ</button>';
    if (flip && d.id !== 'rad') say(c.front);
  };
  body.onclick = e => {
    const c = q[i]; if (!c) return;
    if (e.target.closest('[data-say]')) { say(c.front); return; }
    if (e.target.closest('[data-flip]') || (e.target.closest('.rv-card') && !$('.rv-b', body))) { paint(true); return; }
    const r = e.target.closest('[data-r]'); if (!r) return;
    const g = +r.dataset.r, st = srsAll(); st[d.id] = st[d.id] || {}; st._new = st._new || {};
    const o = st[d.id][c.k] || { i: 0, e: 2.5, n: 0 };
    if (!st[d.id][c.k]) st._new[nk] = (st._new[nk] || 0) + 1;
    if (g === 0) { o.n = 0; o.i = 0; o.e = Math.max(1.3, o.e - 0.2); q.push(c); }
    else { o.n++; o.e = clamp(o.e + [0, -0.15, 0, 0.15][g], 1.3, 3); o.i = o.n === 1 ? (g === 3 ? 3 : 1) : o.n === 2 ? (g === 1 ? 2 : g === 3 ? 7 : 4) : Math.round(o.i * o.e * (g === 1 ? 0.6 : g === 3 ? 1.3 : 1)); done++; }
    o.d = t + o.i; st[d.id][c.k] = o; srsSave(st);
    i++; paint(false);
  };
  paint(false);
}

/* ===================================================================== */
/*                            XUẤT PDF / IN                               */
/* ===================================================================== */
const loadJsPdf = once(() => window.jspdf ? Promise.resolve() : loadScript('lib/jspdf.umd.min.js'));
async function pageImages(pages, sc, onP) {
  const out = [];
  for (let i = 0; i < pages.length; i++) { onP && onP(i); const cv = await renderPageCanvas(pages[i], sc, true); out.push({ cv, p: pages[i] }); }
  return out;
}
async function exportPdf(nb, pages) {
  busy('Đang chuẩn bị PDF…');
  try {
    await loadJsPdf();
    const { jsPDF } = window.jspdf; let doc = null;
    for (let i = 0; i < pages.length; i++) {
      busy('Đang xuất trang ' + (i + 1) + ' / ' + pages.length);
      const p = pages[i], cv = await renderPageCanvas(p, p.bg ? 2.6 : 2.2, true), o = p.w > p.h ? 'l' : 'p';
      if (!doc) doc = new jsPDF({ orientation: o, unit: 'pt', format: [p.w, p.h], compress: true }); else doc.addPage([p.w, p.h], o);
      doc.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, p.w, p.h, undefined, 'FAST');
      cv.width = 0;
    }
    const blob = doc.output('blob'), name = (nb.title || 'So May').replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
    busy(false);
    const file = new File([blob], name, { type: 'application/pdf' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPad|iPhone|Android/i.test(navigator.userAgent + (navigator.maxTouchPoints > 1 ? ' iPad' : ''))) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    toast('📤 Đã xuất ' + name);
  } catch (e) { busy(false); toast('Chưa xuất được PDF: ' + (e.message || '')); }
}
const isTouchDev = () => /iPad|iPhone|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || navigator.userAgent));
async function printNb(nb, pages) {
  if (!pages || !pages.length) { toast('Sổ chưa có trang để in'); return; }
  busy('Đang chuẩn bị bản in…');
  try {
    const imgs = await pageImages(pages, 2, i => busy('Đang chuẩn bị trang ' + (i + 1) + ' / ' + pages.length));
    const urls = imgs.map(x => { const u = x.cv.toDataURL('image/jpeg', 0.92); x.cv.width = 0; return u; });
    let box = $('#printbox'); if (box) box.remove();
    box = h('<div id="printbox"></div>'); document.body.appendChild(box);
    const land = pages[0].w > pages[0].h;
    box.innerHTML = `<style>@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:0}@media print{body>*:not(#printbox){display:none!important}#printbox{display:block!important}#printbox img{display:block;width:100%;height:auto;max-height:100vh;object-fit:contain;page-break-after:always;break-after:page}#printbox img:last-child{page-break-after:auto;break-after:auto}}#printbox{display:none}</style>` +
      urls.map(u => `<img src="${u}" alt="">`).join('');
    await Promise.all($$('img', box).map(im => im.decode ? im.decode().catch(() => {}) : null));
    const name = (nb.title || 'So May').replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
    if (!isTouchDev()) { busy(false); setTimeout(() => window.print(), 60); return; }
    // iPhone / iPad: hộp in chỉ mở được ngay lúc chạm, nên dựng sẵn PDF rồi cho bấm
    busy('Đang dựng PDF…'); await loadJsPdf();
    const { jsPDF } = window.jspdf; let doc = null;
    pages.forEach((p, i) => { const o = p.w > p.h ? 'l' : 'p'; if (!doc) doc = new jsPDF({ orientation: o, unit: 'pt', format: [p.w, p.h], compress: true }); else doc.addPage([p.w, p.h], o); doc.addImage(urls[i], 'JPEG', 0, 0, p.w, p.h, undefined, 'FAST'); });
    const blob = doc.output('blob'), file = new File([blob], name, { type: 'application/pdf' });
    busy(false);
    const body = h(`<div class="prs"><div class="prs-th">${urls.slice(0, 4).map(u => `<img src="${u}" alt="">`).join('')}</div><p>${pages.length} trang · bấm <b>In</b> để chọn máy in, hoặc lưu thành PDF.</p></div>`);
    // app trên màn hình chính (iPhone/iPad) không mở được hộp in của trình duyệt → In = mở bảng chia sẻ của máy, có sẵn mục "In"
    const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const sharePdf = async c => {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); c(); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 8000); c();
    };
    if (app) $('p', body).innerHTML = pages.length + ' trang · bấm <b>In</b> rồi chọn <b>In</b> (hoặc Lưu vào Tệp) trong bảng hiện ra.';
    sheet({ title: '🖨️ In sổ', body, cls: 'small', actions: [
      { label: '📄 Lưu / gửi PDF', fn: sharePdf },
      { label: '🖨️ In', primary: true, fn: c => { if (app) return sharePdf(c); c(); window.print(); } }
    ] });
  } catch (e) { busy(false); toast('Chưa in được: ' + (e.message || '')); }
}

/* ===================================================================== */
/*                     TÌM CẢ CHỮ VIẾT TAY (chỉ mục)                      */
/* ===================================================================== */
function lineGroups(items) {
  const st = items.filter(it => it.t === 's' && it.k !== 'hl' && !it.sh).map(it => { let y1 = Infinity, y2 = -Infinity, x1 = Infinity; for (let i = 0; i < it.P.length; i += 3) { y1 = Math.min(y1, it.P[i + 1]); y2 = Math.max(y2, it.P[i + 1]); x1 = Math.min(x1, it.P[i]); } return { P: it.P, y1, y2, cy: (y1 + y2) / 2, x1 }; });
  st.sort((a, b) => a.cy - b.cy);
  const lines = [];
  st.forEach(s => { const L = lines.find(l => s.cy >= l.y1 - 4 && s.cy <= l.y2 + 4); if (L) { L.s.push(s); L.y1 = Math.min(L.y1, s.y1); L.y2 = Math.max(L.y2, s.y2); } else lines.push({ y1: s.y1, y2: s.y2, s: [s] }); });
  return lines.filter(l => l.s.length).map(l => l.s.sort((a, b) => a.x1 - b.x1).map(s => s.P));
}
function hashItems(items) { let h0 = 0; items.forEach(it => { if (it.t === 's' || it.t === 'x') for (const ch of it.id + (it.v || '')) h0 = (h0 * 31 + ch.charCodeAt(0)) | 0; }); return String(h0); }
const idxQ = new Map(); let idxBusy = false;
async function indexPage(p, nb) {
  if (!navigator.onLine) return;
  const hsh = hashItems(p.items) + (p.bg ? 'b' : '');
  if (p.oh === hsh) return;
  idxQ.set(p.id, { p, nb, hsh, at: p.at });
  if (idxBusy) return; idxBusy = true;
  try {
    while (idxQ.size) {
      const [id, job] = idxQ.entries().next().value; idxQ.delete(id);
      const { p: pg, nb: n, hsh: hh } = job, parts = [];
      pg.items.forEach(it => { if (it.t === 'x' && it.v) parts.push(it.v); });
      if (pg.bg && !pg.ocr) { const t = await pdfTextIn(pg, [0, 0, pg.w, pg.h]); if (t) parts.push(t); }
      for (const line of lineGroups(pg.items).slice(0, 40)) {
        while (ED.inkBusy()) await new Promise(r => setTimeout(r, 1500)); // nhường cho nét viết
        (window.__smBg || {}).i = performance.now();
        const [zh, vi] = await Promise.all([recognize(line, 'zh_CN'), recognize(line, 'vi')]);
        if (zh[0]) parts.push(zh[0]); if (vi[0] && vi[0] !== zh[0]) parts.push(vi[0]);
      }
      const rec = await S.get('pg', id); if (!rec || rec.at !== job.at) continue; // trang vừa sửa tiếp: lần lưu sau sẽ chỉ mục lại
      rec.ocr = parts.join(' ').slice(0, 6000); rec.oh = hh; pg.ocr = rec.ocr; pg.oh = hh;
      await S.put('pg', rec);
      // gộp chỉ mục cả sổ để tìm ở kệ sổ
      while (ED.inkBusy()) await new Promise(r => setTimeout(r, 1500));
      const nbr = await S.get('nb', n.id); if (!nbr) continue;
      const open = ED.openPages(n.id), byId = open && new Map(open.map(x => [x.id, x]));
      const ps = byId && nbr.pages.every(id => byId.has(id)) ? nbr.pages.map(id => byId.get(id)) : await S.getMany('pg', nbr.pages);
      nbr.ocr = ps.map(x => x && x.ocr || '').join('\n').slice(0, 40000);
      await S.put('nb', nbr); if (ED.currentNb() && ED.currentNb().id === n.id) ED.currentNb().ocr = nbr.ocr;
    }
  } finally { idxBusy = false; }
}

/* ===================================================================== */
export async function init() {
  Object.assign(ED.HOOKS, { lookup, translate: translateSel, speak: speakSel, card: cardFromSel, exportPdf, print: printNb, indexPage, hwRecognize: recognize });
  Object.assign(HOOKS_EXT, { cardsTab, exportPdf, wsNotebook: () => import('./ws.js').then(m => m.wsNotebook()) });
  ED.HOOKS.ws = cb => import('./ws.js').then(m => m.wsSheet(cb));
  // số thẻ cần ôn hôm nay trên nút "Ôn thẻ"
  // đếm thẳng từ dữ liệu ôn tập, không tải bộ từ HSK (1MB) lúc mở app
  const all = srsAll(), t = today(); let n = 0;
  for (const d of DECKS) Object.values(all[d.id] || {}).forEach(r => { if (r && r.d <= t) n++; });
  badge(n);
  const lb = $('#libbody'); if (lb && $('.tab.on[data-tab="cards"]')) cardsTab(lb);
}
export { DECKS, info as wordInfo, loadPinyin, loadLessons, loadVocab, loadDict, VOC, DICT, trimM };
void createNb; void go; void NBS; void loadNbs; void paintLib;
