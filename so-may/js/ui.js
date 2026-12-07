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
// Biểu tượng công cụ: bộ Phosphor Icons (duotone, giấy phép MIT)
const PHI = {"pen": "<path d=\"M221.66,90.34,192,120,136,64l29.66-29.66a8,8,0,0,1,11.31,0L221.66,79A8,8,0,0,1,221.66,90.34Z\" class=\"d\"/><path d=\"M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z\"/>", "hl": "<path d=\"M136,176,96,216,24,192l64-64Z\" class=\"d\"/><path d=\"M253.66,106.34a8,8,0,0,0-11.32,0L192,156.69,109.66,74.34h0L107.31,72l50.35-50.34a8,8,0,1,0-11.32-11.32L96,60.69A16,16,0,0,0,93.18,79.5L72,100.69a16,16,0,0,0,0,22.62L76.69,128,18.34,186.34a8,8,0,0,0,3.13,13.25l72,24A7.88,7.88,0,0,0,96,224a8,8,0,0,0,5.66-2.34L136,187.31l4.69,4.69a16,16,0,0,0,22.62,0l21.18-21.18A16,16,0,0,0,203.31,168l50.35-50.34A8,8,0,0,0,253.66,106.34ZM93.84,206.85l-55-18.35L88,139.31,124.69,176ZM152,180.69l-10.34-10.35h0l-48-48h0L83.31,112,104,91.31,172.69,160Z\"/>", "eraser": "<path d=\"M160,168l-48,48H66.75L36.69,185.94a16,16,0,0,1,0-22.63L96,104Z\" class=\"d\"/><path d=\"M225,80.4,183.6,39a24,24,0,0,0-33.94,0L31,157.66a24,24,0,0,0,0,33.94l30.06,30.06A8,8,0,0,0,66.74,224H216a8,8,0,0,0,0-16h-84.7L225,114.34A24,24,0,0,0,225,80.4ZM108.68,208H70.05L42.33,180.28a8,8,0,0,1,0-11.31L96,115.31,148.69,168Zm105-105L160,156.69,107.31,104,161,50.34a8,8,0,0,1,11.32,0l41.38,41.38a8,8,0,0,1,0,11.31Z\"/>", "lasso": "<path d=\"M232,112c0,35.35-46.56,64-104,64S24,147.35,24,112,70.56,48,128,48,232,76.65,232,112Z\" class=\"d\"/><path d=\"M205.73,59.93C184.85,47.08,157.24,40,128,40S71.15,47.08,50.27,59.93C28.17,73.52,16,92,16,112S28.17,150.44,50.27,164c19,11.67,43.49,18.56,69.73,19.73v0a37.35,37.35,0,0,1-18.58,33c-14.64,8.86-34.62,9.52-49.72,1.64a8,8,0,1,0-7.4,14.18A66.4,66.4,0,0,0,75,240a67.31,67.31,0,0,0,34.74-9.5c17-10.27,26.29-26.86,26.29-46.7v0c26.24-1.17,50.76-8.06,69.73-19.73C227.83,150.44,240,132,240,112S227.83,73.52,205.73,59.93ZM67.41,155.18c5.24-9.55,15.45-12,23.53-11,10.9,1.42,21.86,9.13,26.61,23.42C99.11,166.45,81.85,162.16,67.41,155.18Zm129.94-4.77c-16.95,10.43-39.17,16.53-63.13,17.43a54.37,54.37,0,0,0-11.39-23.07A47.17,47.17,0,0,0,93,128.35c-17-2.2-31.72,5.11-39.38,18.7C39.64,137,32,124.73,32,112c0-14.21,9.47-27.86,26.65-38.43C77.05,62.23,101.68,56,128,56S179,62.23,197.35,73.55C214.53,84.12,224,97.77,224,112S214.53,139.84,197.35,150.41Z\"/>", "shape": "<path d=\"M64,64l40,120H24ZM200,76a44,44,0,1,0-44,44A44,44,0,0,0,200,76Zm-64,76v56h88V152Z\" class=\"d\"/><path d=\"M224,144H136a8,8,0,0,0-8,8v56a8,8,0,0,0,8,8h88a8,8,0,0,0,8-8V152A8,8,0,0,0,224,144Zm-8,56H144V160h72ZM71.59,61.47a8,8,0,0,0-15.18,0l-40,120A8,8,0,0,0,24,192h80a8,8,0,0,0,7.59-10.53ZM35.1,176,64,89.3,92.9,176ZM208,76a52,52,0,1,0-52,52A52.06,52.06,0,0,0,208,76Zm-88,0a36,36,0,1,1,36,36A36,36,0,0,1,120,76Z\"/>", "text": "<path d=\"M200,56V184a16,16,0,0,1-16,16H72a16,16,0,0,1-16-16V56Z\" class=\"d\"/><path d=\"M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z\"/>", "tape": "<path d=\"M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z\" class=\"d\"/><path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L61.32,66.55C25,88.84,9.38,123.2,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208a127.11,127.11,0,0,0,52.07-10.83l22,24.21a8,8,0,1,0,11.84-10.76Zm47.33,75.84,41.67,45.85a32,32,0,0,1-41.67-45.85ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.16,133.16,0,0,1,25,128c4.69-8.79,19.66-33.39,47.35-49.38l18,19.75a48,48,0,0,0,63.66,70l14.73,16.2A112,112,0,0,1,128,192Zm6-95.43a8,8,0,0,1,3-15.72,48.16,48.16,0,0,1,38.77,42.64,8,8,0,0,1-7.22,8.71,6.39,6.39,0,0,1-.75,0,8,8,0,0,1-8-7.26A32.09,32.09,0,0,0,134,96.57Zm113.28,34.69c-.42.94-10.55,23.37-33.36,43.8a8,8,0,1,1-10.67-11.92A132.77,132.77,0,0,0,231.05,128a133.15,133.15,0,0,0-23.12-30.77C185.67,75.19,158.78,64,128,64a118.37,118.37,0,0,0-19.36,1.57A8,8,0,1,1,106,49.79,134,134,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41A8,8,0,0,1,247.31,131.26Z\"/>", "laser": "<path d=\"M213.66,201,201,213.66a8,8,0,0,1-11.31,0l-51.31-51.31a8,8,0,0,0-13,2.46l-17.82,46.41a8,8,0,0,1-14.85-.71L40.41,50.44a8,8,0,0,1,10-10L210.51,92.68a8,8,0,0,1,.71,14.85l-46.41,17.82a8,8,0,0,0-2.46,13l51.31,51.31A8,8,0,0,1,213.66,201Z\" class=\"d\"/><path d=\"M88,24V16a8,8,0,0,1,16,0v8a8,8,0,0,1-16,0ZM16,104h8a8,8,0,0,0,0-16H16a8,8,0,0,0,0,16ZM124.42,39.16a8,8,0,0,0,10.74-3.58l8-16a8,8,0,0,0-14.31-7.16l-8,16A8,8,0,0,0,124.42,39.16Zm-96,81.69-16,8a8,8,0,0,0,7.16,14.31l16-8a8,8,0,1,0-7.16-14.31ZM219.31,184a16,16,0,0,1,0,22.63l-12.68,12.68a16,16,0,0,1-22.63,0L132.7,168,115,214.09c0,.1-.08.21-.13.32a15.83,15.83,0,0,1-14.6,9.59l-.79,0a15.83,15.83,0,0,1-14.41-11L32.8,52.92A16,16,0,0,1,52.92,32.8L213,85.07a16,16,0,0,1,1.41,29.8l-.32.13L168,132.69ZM208,195.31,156.69,144h0a16,16,0,0,1,4.93-26l.32-.14,45.95-17.64L48,48l52.2,159.86,17.65-46c0-.11.08-.22.13-.33a16,16,0,0,1,11.69-9.34,16.72,16.72,0,0,1,3-.28,16,16,0,0,1,11.3,4.69L195.31,208Z\"/>", "sticker": "<path d=\"M216,136c-8,24-56,72-80,80V184a48,48,0,0,1,48-48Z\" class=\"d\"/><path d=\"M168,32H88A56.06,56.06,0,0,0,32,88v80a56.06,56.06,0,0,0,56,56h48a8.07,8.07,0,0,0,2.53-.41c26.23-8.75,76.31-58.83,85.06-85.06A8.07,8.07,0,0,0,224,136V88A56.06,56.06,0,0,0,168,32ZM48,168V88A40,40,0,0,1,88,48h80a40,40,0,0,1,40,40v40H184a56.06,56.06,0,0,0-56,56v24H88A40,40,0,0,1,48,168Zm96,35.14V184a40,40,0,0,1,40-40h19.14C191,163.5,163.5,191,144,203.14Z\"/>", "image": "<path d=\"M224,56V178.06l-39.72-39.72a8,8,0,0,0-11.31,0L147.31,164,97.66,114.34a8,8,0,0,0-11.32,0L32,168.69V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" class=\"d\"/><path d=\"M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,16V158.75l-26.07-26.06a16,16,0,0,0-22.63,0l-20,20-44-44a16,16,0,0,0-22.62,0L40,149.37V56ZM40,172l52-52,80,80H40Zm176,28H194.63l-36-36,20-20L216,181.38V200ZM144,100a12,12,0,1,1,12,12A12,12,0,0,1,144,100Z\"/>", "mic": "<path d=\"M168,64v64a40,40,0,0,1-40,40h0a40,40,0,0,1-40-40V64a40,40,0,0,1,40-40h0A40,40,0,0,1,168,64Z\" class=\"d\"/><path d=\"M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V240a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z\"/>", "hand": "<path d=\"M208,76v76a80,80,0,0,1-80,80c-44.18,0-60.75-21.28-93.32-90a20,20,0,0,1,34.64-20L88,152V60a20,20,0,0,1,40,0V44a20,20,0,0,1,40,0V76a20,20,0,0,1,40,0Z\" class=\"d\"/><path d=\"M188,48a27.75,27.75,0,0,0-12,2.71V44a28,28,0,0,0-54.65-8.6A28,28,0,0,0,80,60v64l-3.82-6.13a28,28,0,0,0-48.6,27.82c16,33.77,28.93,57.72,43.72,72.69C86.24,233.54,103.2,240,128,240a88.1,88.1,0,0,0,88-88V76A28,28,0,0,0,188,48Zm12,104a72.08,72.08,0,0,1-72,72c-20.38,0-33.51-4.88-45.33-16.85C69.44,193.74,57.26,171,41.9,138.58a6.36,6.36,0,0,0-.3-.58,12,12,0,0,1,20.79-12,1.76,1.76,0,0,0,.14.23l18.67,30A8,8,0,0,0,96,152V60a12,12,0,0,1,24,0v60a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v76a8,8,0,0,0,16,0V76a12,12,0,0,1,24,0Z\"/>"};
const phi = (k, c) => '<svg viewBox="0 0 256 256" class="tsvg ph" fill="currentColor">' + PHI[k] + (c ? '<circle cx="210" cy="210" r="46" fill="var(--bar,#fff)"/><circle cx="210" cy="210" r="33" fill="' + c + '"/>' : '') + '</svg>';
export const TOOL_SVG = {
  pen: c => phi('pen', c),
  hl: c => phi('hl', c),
  eraser: c => phi('eraser'),
  lasso: c => phi('lasso'),
  shape: c => phi('shape', c),
  text: c => phi('text', c),
  tape: c => phi('tape', c),
  laser: c => phi('laser', c),
  sticker: c => phi('sticker'),
  image: c => phi('image'),
  mic: c => phi('mic'),
  hand: c => phi('hand')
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
