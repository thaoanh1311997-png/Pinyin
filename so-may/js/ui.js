/* Sổ Mây · giao diện dùng chung: icon, bảng trượt, menu, hộp hỏi, thông báo */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const isPhone = () => Math.min(innerWidth, innerHeight) < 600;

/* ---------- icon (nét mảnh, bo tròn) ---------- */
const P = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  pages: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 000 11H13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  star: '<path d="M12 3.8l2.5 5.1 5.6.8-4.05 4 .96 5.6L12 16.6l-5 2.7.96-5.6L3.9 9.7l5.6-.8z"/>',
  folder: '<path d="M3.5 7.5a2 2 0 012-2h4l2 2.2h7a2 2 0 012 2v7.8a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l1 12a2 2 0 002 1.8h5a2 2 0 002-1.8l1-12M9 7V4.8A.8.8 0 019.8 4h4.4a.8.8 0 01.8.8V7"/>',
  share: '<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5v6A2.5 2.5 0 007.5 21h9a2.5 2.5 0 002.5-2.5v-6"/>',
  print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 00.6-7.96A6 6 0 006.4 9.1 4.75 4.75 0 007 18.5z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  cut: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7L18 4M15.7 15.7L6 4"/>',
  dup: '<rect x="3.5" y="3.5" width="12" height="12" rx="2.5"/><path d="M8.5 20.5h9a3 3 0 003-3v-9"/><path d="M9.5 6.5v6M6.5 9.5h6"/>',
  paste: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V3.8a.8.8 0 01.8-.8h4.4a.8.8 0 01.8.8v.7M9 11h6M9 15h4"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
  img: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-5-5L6 19.5"/>',
  text: '<path d="M5 6.5V5h14v1.5M12 5v14M9 19h6"/>',
  sticker: '<path d="M20 12.5V7a3 3 0 00-3-3H7a3 3 0 00-3 3v10a3 3 0 003 3h5.5z"/><path d="M12.5 20c0-4.5 3-7.5 7.5-7.5"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
  book: '<path d="M4.5 5.5A2 2 0 016.5 3.5H19v14H6.5a2 2 0 00-2 2z"/><path d="M4.5 19.5a2 2 0 002 2H19v-4"/>',
  cards: '<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 4h10.5A2.5 2.5 0 0121 6.5V17"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',
  lookup: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.5 11h5M11 8.5v5"/>',
  hanzi: '<path d="M5 6h14M12 3v18M7 10h10v7H7z"/>',
  pdf: '<path d="M6 3.5h8l4.5 4.5V20a1 1 0 01-1 1H6a1 1 0 01-1-1V4.5a1 1 0 011-1z"/><path d="M13.5 3.5V8.5h5"/><path d="M8.5 13.5h7M8.5 17h4.5"/>',
  layers: '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10.5V4a1.5 1.5 0 013 0v6.5M14 10.5V5.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7-2.7 0-4.3-1.3-5.7-3.6L3.7 14.2a1.5 1.5 0 012.5-1.6L8 15"/>',
  sort: '<path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/>',
  restore: '<path d="M4 12a8 8 0 108-8 8 8 0 00-6.2 3"/><path d="M5 3.5V8h4.5"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/>',
  fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
};
export function ic(name, cls = '') { return '<svg class="ic ' + cls + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[name] || '') + '</svg>'; }

/* ---------- công cụ vẽ: icon bút có đầu màu ---------- */
export const TOOL_SVG = {
  pen: c => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M12 31l3.4-9.6L27.3 9.5a2.6 2.6 0 013.7 0l-.5-.5a2.6 2.6 0 010 3.7L18.6 24.6z" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 31l3.4-9.6 3.2 3.2z" fill="${c}"/><path d="M24.5 12.3l3.2 3.2" stroke="var(--tool-line)" stroke-width="1.2"/></svg>`,
  hl: c => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M14 27.5l-3 4.5h7l1.5-2.2" fill="${c}" opacity=".95"/><path d="M14 27.5L27 9.8a2.5 2.5 0 013.6-.6l1.2.9a2.5 2.5 0 01.6 3.5L19.5 29.8z" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2" stroke-linejoin="round"/><path d="M22.5 16l5.6 4" stroke="${c}" stroke-width="3.2"/></svg>`,
  eraser: () => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M9.8 24.2L22.7 11.3a2.6 2.6 0 013.7 0l5.3 5.3a2.6 2.6 0 010 3.7L18.8 33.2H14.6z" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.8 24.2l9 9h-4.2z" fill="#f3a3b5"/><path d="M15.5 18.5l9 9" stroke="#f3a3b5" stroke-width="3"/></svg>`,
  lasso: () => `<svg viewBox="0 0 40 40" class="tsvg"><ellipse cx="20" cy="16" rx="11.5" ry="7.5" fill="none" stroke="var(--tool-line)" stroke-width="1.8" stroke-dasharray="3.2 2.6"/><path d="M13 21.5c-1.5 3 .2 5.5 3.3 5.5 2.8 0 3.6 2.2 1.7 5" fill="none" stroke="var(--tool-line)" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  shape: c => `<svg viewBox="0 0 40 40" class="tsvg"><circle cx="15" cy="15.5" r="7" fill="none" stroke="${c}" stroke-width="2"/><rect x="17.5" y="18" width="13" height="13" rx="2" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.6"/><path d="M24 7.5l5 8.5H19z" fill="none" stroke="var(--tool-line)" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  text: c => `<svg viewBox="0 0 40 40" class="tsvg"><rect x="7" y="8" width="26" height="24" rx="5" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2"/><path d="M14 15v-2.2h12V15M20 12.8v14.4M17.2 27.2h5.6" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
  tape: c => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M5 15.5l2.2 1.6L5.4 19l2 1.6-1.8 1.9 2 1.5L26.5 24l7.5-.1 1.6-1.7-2-1.5 1.8-1.9-2-1.6 1.8-1.8-2.2-1.6z" transform="rotate(-14 20 20)" fill="${c}" stroke="var(--tool-line)" stroke-width="1.1" stroke-linejoin="round"/><path d="M11 17.5l4 5M17 16.5l4 5M23 15.5l4 5" transform="rotate(-14 20 20)" stroke="#fff" stroke-width="2" opacity=".7"/></svg>`,
  laser: c => `<svg viewBox="0 0 40 40" class="tsvg"><circle cx="11" cy="29" r="7.5" fill="${c}" opacity=".18"/><circle cx="11" cy="29" r="3.4" fill="${c}"/><path d="M11 29L27 13" stroke="${c}" stroke-width="1.6" stroke-dasharray="2 2.2" opacity=".8"/><rect x="24.5" y="5.5" width="7" height="15" rx="3.5" transform="rotate(45 28 13)" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2"/><circle cx="28" cy="10.6" r="1.3" transform="rotate(45 28 13)" fill="${c}"/></svg>`,
  sticker: () => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M31 21V13a5 5 0 00-5-5H14a5 5 0 00-5 5v12a5 5 0 005 5h8z" fill="#ffd66e" stroke="var(--tool-line)" stroke-width="1.2"/><path d="M22 30c0-5 3.5-9 9-9" fill="#f7b733" stroke="var(--tool-line)" stroke-width="1.2"/><circle cx="16" cy="17" r="1.4" fill="#4a3a2a"/><circle cx="24" cy="17" r="1.4" fill="#4a3a2a"/><path d="M16.5 22c2 1.6 5 1.6 7 0" fill="none" stroke="#4a3a2a" stroke-width="1.3" stroke-linecap="round"/></svg>`,
  image: () => `<svg viewBox="0 0 40 40" class="tsvg"><rect x="7" y="9" width="26" height="22" rx="4" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.2"/><circle cx="15" cy="16.5" r="2.6" fill="#ffc14d"/><path d="M8 28l8.5-7.5 5 4.5 4-3.2L32.5 28" fill="#8fd1a8" stroke="none"/></svg>`,
  hand: () => `<svg viewBox="0 0 40 40" class="tsvg"><path d="M14 21V11.5a2 2 0 014 0V19m0-9.5a2 2 0 014 0V19m0-7.5a2 2 0 014 0V20m0-5a2 2 0 014 0v9c0 6-4 10-9.5 10-4 0-6.3-1.8-8.3-5l-3.6-6a2 2 0 013.2-2.4L14 23" fill="var(--tool-body)" stroke="var(--tool-line)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  mic: () => `<svg viewBox="0 0 40 40" class="tsvg"><rect x="15" y="7" width="10" height="17" rx="5" fill="#ff8f8f" stroke="var(--tool-line)" stroke-width="1.2"/><path d="M11 19.5a9 9 0 0018 0M20 28.5V33M15.5 33h9" fill="none" stroke="var(--tool-line)" stroke-width="1.6" stroke-linecap="round"/></svg>`
};

/* ---------- thông báo ---------- */
let toastT = 0;
export function toast(msg, act, fn, ms) {
  let t = $('#toast'); if (!t) { t = h('<div id="toast" role="status"></div>'); document.body.appendChild(t); }
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (act ? '<button type="button">' + esc(act) + '</button>' : '');
  if (act) t.querySelector('button').onclick = () => { t.classList.remove('on'); fn && fn(); };
  t.classList.add('on'); clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms || (act ? 6000 : 2600));
}
export function busy(msg) {
  let b = $('#busy'); if (!b) { b = h('<div id="busy"><div class="bx"><div class="spin"></div><span></span></div></div>'); document.body.appendChild(b); }
  if (msg === false) { b.classList.remove('on'); return; }
  b.querySelector('span').textContent = msg || 'Đang xử lý…'; b.classList.add('on');
}

/* ---------- bảng trượt (sheet) ---------- */
const stack = [];
export function sheet({ title, body, wide, cls = '', onClose, actions }) {
  const el = h(`<div class="sheet-wrap ${cls}"><div class="sheet ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
    <div class="sh-grab"></div>
    <div class="sh-head"><h3>${title || ''}</h3><button class="ib sh-x" type="button" aria-label="Đóng">${ic('x')}</button></div>
    <div class="sh-body"></div>${actions ? '<div class="sh-foot"></div>' : ''}</div></div>`);
  const b = el.querySelector('.sh-body');
  if (typeof body === 'string') b.innerHTML = body; else if (body) b.appendChild(body);
  if (actions) { const f = el.querySelector('.sh-foot'); actions.forEach(a => { const bt = h(`<button type="button" class="btn ${a.primary ? 'pri' : ''} ${a.danger ? 'dan' : ''}">${a.label}</button>`); bt.onclick = () => a.fn(close); f.appendChild(bt); }); }
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  let closed = false;
  function close() {
    if (closed) return; closed = true;
    el.classList.remove('on'); const i = stack.indexOf(close); if (i >= 0) stack.splice(i, 1);
    setTimeout(() => el.remove(), 260); onClose && onClose();
  }
  el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
  el.querySelector('.sh-x').onclick = close;
  // vuốt xuống để đóng (điện thoại)
  const grab = el.querySelector('.sh-grab'), sh = el.querySelector('.sheet');
  let y0 = null;
  grab.addEventListener('pointerdown', e => { y0 = e.clientY; grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { if (y0 != null) sh.style.transform = 'translateY(' + Math.max(0, e.clientY - y0) + 'px)'; });
  grab.addEventListener('pointerup', e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; sh.style.transform = ''; if (d > 80) close(); });
  stack.push(close);
  return { el, body: b, close };
}
export function closeTop() { const c = stack[stack.length - 1]; if (c) { c(); return true; } return false; }

/* ---------- menu nổi (gắn vào nút) ---------- */
let curMenu = null;
export function menu(anchor, items, opt = {}) {
  closeMenu();
  const el = h('<div class="pop" role="menu"></div>');
  items.forEach(it => {
    if (!it) return;
    if (it === '-') { el.appendChild(h('<div class="pop-sep"></div>')); return; }
    if (it.html) { const x = h('<div class="pop-html"></div>'); x.innerHTML = it.html; el.appendChild(x); it.mount && it.mount(x, closeMenu); return; }
    const b = h(`<button type="button" class="pop-it ${it.danger ? 'dan' : ''} ${it.on ? 'on' : ''}" role="menuitem">${it.icon ? ic(it.icon) : (it.emoji ? '<span class="em">' + it.emoji + '</span>' : '')}<span>${esc(it.label)}</span>${it.sub ? '<small>' + esc(it.sub) + '</small>' : ''}${it.on ? ic('check', 'ok') : ''}</button>`);
    b.onclick = e => { e.stopPropagation(); if (!it.keep) closeMenu(); it.fn && it.fn(b); };
    el.appendChild(b);
  });
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor;
  const W = el.offsetWidth, H = el.offsetHeight;
  let x = opt.align === 'center' ? r.left + r.width / 2 - W / 2 : opt.align === 'left' ? r.left : r.right - W;
  let y = r.bottom + 8;
  if (y + H > innerHeight - 8) y = Math.max(8, r.top - H - 8);
  x = clamp(x, 8, innerWidth - W - 8);
  el.style.left = x + 'px'; el.style.top = y + 'px';
  requestAnimationFrame(() => el.classList.add('on'));
  curMenu = el;
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  return el;
}
function outside(e) { if (curMenu && !curMenu.contains(e.target)) { e.stopPropagation(); closeMenu(); } }
export function closeMenu() { if (!curMenu) return; const m = curMenu; curMenu = null; m.classList.remove('on'); setTimeout(() => m.remove(), 150); document.removeEventListener('pointerdown', outside, true); }
export const menuOpen = () => !!curMenu;

/* ---------- hỏi / xác nhận (không dùng hộp thoại của trình duyệt) ---------- */
export function ask(title, value = '', opt = {}) {
  return new Promise(res => {
    const body = h(`<div class="ask"><input class="inp" type="text" maxlength="${opt.max || 80}" placeholder="${esc(opt.ph || '')}"></div>`);
    const inp = body.querySelector('input'); inp.value = value;
    let done = false;
    const s = sheet({ title, body, cls: 'small', onClose: () => { if (!done) res(null); }, actions: [{ label: 'Huỷ', fn: c => c() }, { label: opt.ok || 'Lưu', primary: true, fn: c => { done = true; res(inp.value.trim()); c(); } }] });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { done = true; res(inp.value.trim()); s.close(); } });
    setTimeout(() => { inp.focus(); inp.select(); }, 280);
  });
}
export function confirmBox(title, msg, ok = 'Đồng ý', danger) {
  return new Promise(res => {
    let done = false;
    sheet({ title, body: '<p class="muted">' + esc(msg) + '</p>', cls: 'small', onClose: () => { if (!done) res(false); }, actions: [{ label: 'Huỷ', fn: c => c() }, { label: ok, primary: !danger, danger, fn: c => { done = true; res(true); c(); } }] });
  });
}
export function pickFile(accept, multiple) {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multiple;
    i.style.display = 'none'; document.body.appendChild(i);
    i.onchange = () => { res(Array.from(i.files || [])); i.remove(); };
    i.click();
    setTimeout(() => { if (document.body.contains(i) && !i.files.length) {} }, 0);
  });
}
export function fmtAgo(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'Vừa xong'; if (s < 3600) return Math.round(s / 60) + ' phút trước';
  if (s < 86400) return Math.round(s / 3600) + ' giờ trước';
  const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
}
/* Esc: đóng menu / bảng trên cùng */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (curMenu) { closeMenu(); e.stopPropagation(); return; }
  if (stack.length && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) { closeTop(); e.stopPropagation(); }
}, true);
