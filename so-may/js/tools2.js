/* Sổ Mây · công cụ cột trái đợt 2: Đánh dấu trang · Phát lại nét viết · Hỏi AI */
import { $, h, esc, clamp, toast, menu, isPhone } from './ui.js';
import { drawStroke } from './ink.js';

/** đặt bảng nổi ngay dưới thanh công cụ (thanh có thể 1 hay 2 hàng) */
function underBar(api, el) {
  if (isPhone()) return; const E = api.E; if (!E) return;
  const b = ['.bar', '.opts'].map(q => E.el.querySelector(q)).filter(x => x && x.offsetHeight).reduce((m, x) => Math.max(m, x.getBoundingClientRect().bottom), 0);
  el.style.top = Math.round(b - E.el.getBoundingClientRect().top + 10) + 'px';
}

window.__smT2Close = () => { stopReplay(); closeAI(); };

/* ===================================================================== */
/*                              ĐÁNH DẤU TRANG                            */
/* ===================================================================== */
export function bookmark(api, btn) {
  const E = api.E; if (!E) return;
  const i = api.curPage(), p = E.pages[i];
  const marks = E.pages.map((q, k) => [q, k]).filter(([q]) => q.bm);
  const name = (q, k) => 'Trang ' + (k + 1) + (q.name ? ' · ' + q.name : '');
  menu(btn, [
    { emoji: '🔖', label: p.bm ? 'Bỏ đánh dấu trang ' + (i + 1) : 'Đánh dấu trang ' + (i + 1), fn: () => {
      p.bm = p.bm ? 0 : 1; api.markDirty(p); api.draw(); toast(p.bm ? '🔖 Đã đánh dấu trang ' + (i + 1) : 'Đã bỏ đánh dấu');
    } },
    '-',
    marks.length ? { html: '<div class="bm-h">Trang đã đánh dấu</div>' } : { html: '<div class="bm-h">Chưa có trang nào được đánh dấu</div>' },
    ...marks.map(([q, k]) => ({ emoji: '📍', label: name(q, k), on: k === i, fn: () => api.scrollToPage(k) }))
  ], { align: 'left' });
}

/* ===================================================================== */
/*                             PHÁT LẠI NÉT VIẾT                          */
/* ===================================================================== */
let RP = null;
function stopReplay() {
  if (!RP) return; const r = RP; RP = null; cancelAnimationFrame(r.raf); r.bar.remove();
  if (r.api.E) { r.api.E.rp = null; r.api.clearLive(); r.api.draw(); }
}
export function replay(api) {
  const E = api.E; if (!E) return;
  if (RP) { stopReplay(); return; }
  const pi = api.curPage(), p = E.pages[pi], list = p.items.filter(it => it.t === 's' && it.P && it.P.length >= 3);
  if (!list.length) { toast('Trang này chưa có nét viết nào để phát lại'); return; }
  const tot = list.reduce((a, it) => a + it.P.length / 3, 0);
  const bar = h(`<div class="rpbar" role="toolbar" aria-label="Phát lại nét viết">
    <button data-r="pp" aria-label="Tạm dừng">❚❚</button>
    <input type="range" min="0" max="${list.length}" value="0" aria-label="Vị trí">
    <button data-r="sp" class="sp">1×</button><button data-r="x" aria-label="Thoát">✕</button></div>`);
  E.el.appendChild(bar);
  RP = { api, pi, list, j: 0, k: 0, sp: 1, play: true, last: 0, gap: 0, bar, raf: 0, tot };
  E.rp = { pi, hide: new Set(list.map(it => it.id)), stop: stopReplay };
  const rng = $('input', bar), pp = $('[data-r="pp"]', bar);
  const seek = j => { RP.j = j; RP.k = 0; RP.gap = 0; E.rp.hide = new Set(list.slice(j).map(it => it.id)); api.clearLive(); api.draw(); rng.value = j; };
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !RP) return;
    const a = b.dataset.r;
    if (a === 'x') stopReplay();
    else if (a === 'pp') { if (RP.j >= list.length) seek(0); RP.play = !RP.play; RP.last = 0; pp.textContent = RP.play ? '❚❚' : '▶'; }
    else if (a === 'sp') { RP.sp = RP.sp === 1 ? 2 : RP.sp === 2 ? 4 : 1; b.textContent = RP.sp + '×'; }
  });
  rng.addEventListener('input', () => { seek(+rng.value); });
  api.scrollToPage(pi); seek(0);
  const PPS = 90; // điểm mỗi giây ở tốc độ 1× (gần với tốc độ viết thật)
  const frame = t => {
    if (!RP || !api.E) return;
    RP.raf = requestAnimationFrame(frame);
    const dt = RP.last ? Math.min(100, t - RP.last) : 16; RP.last = t;
    if (!RP.play || RP.j >= list.length) return;
    if (RP.gap > 0) { RP.gap -= dt * RP.sp; return; }
    const it = list[RP.j], n = it.P.length / 3;
    RP.k = Math.min(n, RP.k + PPS * RP.sp * dt / 1000);
    if (RP.k >= n) { // xong 1 nét → đưa lên lớp chính
      E.rp.hide.delete(it.id); RP.j++; RP.k = 0; RP.gap = 140; api.clearLive(); api.draw(); rng.value = RP.j;
      if (RP.j >= list.length) { RP.play = false; pp.textContent = '↺'; }
      return;
    }
    const part = Object.assign({}, it, { P: it.P.slice(0, Math.max(3, Math.floor(RP.k) * 3)) });
    const c = E.lctx; api.clearLive(); c.save(); api.pageTf(c, pi); c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip(); drawStroke(c, part, p.paper === 'dark'); c.restore();
  };
  RP.raf = requestAnimationFrame(frame);
}
export function _rp() { return RP && { j: RP.j, n: RP.list.length, play: RP.play, sp: RP.sp }; } // kiểm thử

/* ===================================================================== */
/*                                 HỎI AI                                 */
/* ===================================================================== */
let A = null;
const QUICK = [
  ['📄', 'Giải thích', 'Giải thích nội dung trên trang này cho dễ hiểu.'],
  ['📝', 'Tóm tắt', 'Tóm tắt ý chính của trang này thành vài gạch đầu dòng.'],
  ['✅', 'Sửa lỗi', 'Kiểm tra chữ viết và ngữ pháp trên trang này, chỉ ra lỗi sai (nếu có) và cách sửa.'],
  ['🌐', 'Dịch', 'Dịch nội dung trên trang này sang tiếng Việt.'],
  ['❓', 'Ra câu hỏi', 'Ra 5 câu hỏi ôn tập ngắn (kèm đáp án ở cuối) dựa trên nội dung trang này.']
];
function closeAI() { if (A) { A.el.remove(); A = null; } }
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>').replace(/^\s*[-*]\s+/gm, '• ').replace(/\n/g, '<br>');
const plain = s => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#{1,4}\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ').trim();
export function ai(api, btn, ctx) {
  const E = api.E; if (!E) return;
  if (A && !ctx) { closeAI(); return; }
  if (!A) {
    const el = h(`<div class="aip${isPhone() ? ' ph' : ''}" role="dialog" aria-label="Hỏi AI">
      <div class="ai-hd"><img src="img/tool/ai.webp" alt=""><b>Hỏi AI</b><span class="ai-sc"></span><button class="ai-x" aria-label="Đóng">✕</button></div>
      <div class="ai-log"></div>
      <div class="ai-q">${QUICK.map((q, i) => `<button data-q="${i}">${q[0]} ${q[1]}</button>`).join('')}</div>
      <form class="ai-in"><textarea rows="1" placeholder="Hỏi gì về trang này…"></textarea><button class="pri" aria-label="Gửi">➤</button></form></div>`);
    E.el.appendChild(el); underBar(api, el);
    A = { el, api, ctx: null, hist: [] };
    $('.ai-x', el).onclick = closeAI;
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => askAI(QUICK[+b.dataset.q][2], QUICK[+b.dataset.q][1]));
    const ta = $('textarea', el);
    ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(110, ta.scrollHeight) + 'px'; });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('.ai-in', el).requestSubmit ? $('.ai-in', el).requestSubmit() : $('.ai-in button', el).click(); } });
    $('.ai-in', el).onsubmit = e => { e.preventDefault(); const q = ta.value.trim(); if (!q) return; ta.value = ''; ta.style.height = ''; askAI(q); };
    welcome();
  }
  A.ctx = ctx || null;
  $('.ai-sc', A.el).textContent = A.ctx ? '· phần đã khoanh' : '· trang ' + (api.curPage() + 1);
}
function welcome() {
  const log = $('.ai-log', A.el);
  log.innerHTML = `<div class="ai-hi">Chạm một nút bên dưới hoặc gõ câu hỏi. AI sẽ <b>nhìn trang đang mở</b> (hoặc phần mày khoanh) để trả lời.</div>`;
}
async function pageImage() {
  const { api, ctx } = A, E = api.E;
  if (ctx && ctx.snapshot) { try { const cv = await ctx.snapshot(1100); return cv.toDataURL('image/jpeg', 0.88); } catch (e) {} }
  const p = E.pages[api.curPage()], sc = Math.min(2, 1100 / Math.max(p.w, p.h));
  const cv = await api.renderPageCanvas(p, sc); return cv.toDataURL('image/jpeg', 0.85);
}
function bubble(cls, html) { const log = $('.ai-log', A.el), b = h(`<div class="ai-b ${cls}"></div>`); b.innerHTML = html; const hi = $('.ai-hi', log); if (hi) hi.remove(); log.appendChild(b); log.scrollTop = log.scrollHeight; return b; }
async function askAI(q, label) {
  if (!A || A.busy) return;
  const M = await import('./more.js');
  if (!M.hasAIKey()) { keyBox(q, label); return; }
  bubble('me', esc(label || q));
  const wait = bubble('bot wait', '<i></i><i></i><i></i>'); A.busy = true;
  const hist = A.hist.slice(-4).map(([a, b]) => 'Người học hỏi: ' + a + '\nBạn đã trả lời: ' + b).join('\n\n');
  const prompt = 'Bạn là trợ lý học tập thân thiện trong ứng dụng ghi chú viết tay Sổ Mây. Ảnh là ' + (A.ctx ? 'phần người học vừa khoanh trên trang sổ' : 'trang sổ người học đang mở') + ' (có thể có chữ viết tay, chữ Hán, tiếng Việt, công thức). '
    + 'Trả lời bằng tiếng Việt, ngắn gọn, rõ ràng, chính xác; chữ Hán thì kèm pinyin có dấu thanh. Đọc không rõ chỗ nào thì nói thẳng là đọc không rõ, không đoán bừa. Không dùng bảng.'
    + (hist ? '\n\nCác câu trước:\n' + hist : '') + '\n\nCâu hỏi: ' + q;
  try {
    const img = await pageImage(), v = await M.aiVision(prompt, img);
    if (!A) return;
    wait.remove(); A.hist.push([label || q, v]);
    const b = bubble('bot', md(v) + '<div class="ai-act"><button data-w>✍️ Ghi lên trang</button></div>');
    $('[data-w]', b).onclick = () => { A.api.insertText(plain(v)); toast('Đã ghi lên trang'); };
  } catch (e) {
    if (!A) return; wait.remove();
    if (e.message === 'KEY' || e.message === 'NOKEY') keyBox(q, label, true);
    else bubble('bot err', esc(e.message || 'AI lỗi, thử lại nha'));
  } finally { if (A) A.busy = false; }
}
function keyBox(q, label, bad) {
  const b = bubble('bot', `${bad ? 'Key AI sai hoặc hết hạn.' : 'Cần key AI miễn phí (dùng chung với phần Dịch và Máy tính).'} <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Lấy key Groq</a><div class="ai-key"><input placeholder="Dán key vào đây" autocomplete="off"><button class="pri">Lưu</button></div>`);
  $('.ai-key button', b).onclick = () => { const v = $('.ai-key input', b).value.trim(); if (!v) return; lsSet2('bb.groq', v); b.remove(); askAI(q, label); };
}
function lsSet2(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
export function _ai() { return A && { n: A.hist.length, ctx: !!A.ctx }; } // kiểm thử
