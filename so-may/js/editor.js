/* Sổ Mây · trình viết: khung nhìn, bút, tẩy, lasso, chữ, sticker, băng dính, ghi âm, trang */
import { $, $$, h, esc, ic, uid, clamp, isPhone, toast, sheet, menu, closeMenu, ask, confirmBox, pickFile, busy, TOOL_SVG } from './ui.js';
import * as S from './store.js';
import { pathOf, forget, drawStroke, recognize, strokeHit, eraseSplit, pointInPoly, PENS, bboxP } from './ink.js';
import { drawPage, drawItem, bbox, setOnReady, setLinkResolver, renderPageCanvas, renderPdfPage, AU_W, AU_H, textLines, TFONT, tfont, imageOf, FONTS } from './render.js';
import { tplById, nextDate, PAPERS } from './tpl.js';
import { ST, ST_KEYS, labelW, labelH, drawLabel, want, fontFor, DOODLES, doodleUrl, doodleSize, CUT_KEYS } from './deco.js';
import { VSTK, vstkSrc, vstkSize } from './stk.js';

export const HOOKS = {}; // nạp thêm từ app.js: lookup, card, speak, ws, pickTemplate, exportPdf, print, addPdfPages
const LSK = 'sm.tools';
const DEF_TOOLS = {
  pen: { k: 'ball', cols: ['#1C1C1E', '#2563EB', '#DC2626', '#16A34A', '#9333EA', '#EA580C'], ci: 0, ws: [1.1, 1.9, 3.2], wi: 1 },
  hl: { cols: ['#FFE066', '#9BE7A8', '#8FD3FF', '#FFB3D1', '#D4B5FF', '#FFC078'], ci: 0, ws: [8, 14, 22], wi: 1, line: false },
  eraser: { ws: [6, 14, 30], wi: 1, mode: 'stroke', hlOnly: false },
  shape: { cols: ['#1C1C1E', '#2563EB', '#DC2626', '#16A34A', '#9333EA', '#EA580C'], ci: 1, ws: [1.2, 2, 3.4], wi: 1 },
  text: { cols: ['#1F2A44', '#2563EB', '#DC2626', '#16A34A', '#9333EA', '#EA580C'], ci: 0, ss: [12, 16, 22, 30], si: 1, b: false, ff: '', hl: 'vi' },
  tape: { cols: ['#FFB3C7', '#A5D8FF', '#B2F2BB', '#FFE066', '#D0BFFF', '#FFC9A9'], ci: 0, pat: 1, ws: [14, 20, 28], wi: 1 },
  laser: { cols: ['#FF3B5C', '#3B82F6', '#22C55E'], ci: 0 }
};
function loadTools() {
  let t = {}; try { t = JSON.parse(localStorage.getItem(LSK) || '{}'); } catch (e) {}
  const o = {}; for (const k in DEF_TOOLS) o[k] = Object.assign({}, DEF_TOOLS[k], t[k] || {});
  return o;
}
function dev(k, d) { try { const v = localStorage.getItem('sm.dev.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function setDev(k, v) { try { localStorage.setItem('sm.dev.' + k, JSON.stringify(v)); } catch (e) {} }

let E = null; // trạng thái trình viết đang mở
const GAP = 22, ADD_H = 110;
const TOOLS = [['pen', 'Bút', 'Bút'], ['hl', 'Dạ quang', 'Dạ quang'], ['eraser', 'Tẩy', 'Tẩy'], ['lasso', 'Chọn vùng', 'Chọn'], ['shape', 'Vẽ hình', 'Hình'], ['text', 'Gõ chữ', 'Gõ chữ'], ['tape', 'Băng che (che đáp án)', 'Băng che'], ['laser', 'Bút laser (chỉ trỏ, tự mờ)', 'Laser']];
const TLBL = Object.fromEntries(TOOLS.map(t => [t[0], t[2]]));

export function isOpen() { return !!E; }
export function _st() { return E; } // dùng khi kiểm thử
export const _t = { delPage: i => delPage(i), movePage: (a, b) => movePage(a, b), insertToc: a => insertToc(a) };
export function currentNb() { return E && E.nb; }
/** đang viết (bút vừa chạm trong 2s, hoặc chữ viết tay chờ nhận) → việc nền (đồng bộ, chỉ mục) nên đợi */
export function inkBusy() { return !!(E && writingNow()); }
/** các trang đang mở trong bộ nhớ (để khỏi đọc lại cả sổ từ IndexedDB) */
window.BM_INK = inkBusy; // shared/sync.js hỏi trước mỗi lượt đồng bộ
/** cho js/tools2.js (đánh dấu trang, phát lại, hỏi AI) */
const API = { get E() { return E; }, draw, drawNow: () => drawNow(), curPage, scrollToPage: i => scrollToPage(i, true), markDirty: p => markDirty(p), insertText: v => insertText(v), pageTf: (c, i) => pageTf(c, i), clearLive: () => clearLive(), sel: () => E && E.sel ? selContext() : null, renderPageCanvas: (p, sc) => renderPageCanvas(p, sc, true), addItems: items => { const k = curPage(); commitAdd(k, items); draw(); return k; }, viewCenter: k => viewCenter(k), save: () => flush(), setSel: (i, ids) => setSel(i, ids), replaceItems: (i, a, b) => replaceItems(i, a, b, true) };
export function openPages(nbId) { return E && E.nb.id === nbId ? E.pages : null; }

/* ===================================================================== */
export async function openEditor(nbId, root, onBack, goPage) {
  const nb = await S.get('nb', nbId);
  if (!nb) { toast('Không tìm thấy sổ này'); onBack(); return; }
  let recs = await S.getMany('pg', nb.pages);
  if (recs.some(r => !r) && window.BM_SYNC && window.BM_SYNC.fetchRec) { // trang chưa về tới máy này
    await Promise.all(nb.pages.map((id, i) => recs[i] ? null : window.BM_SYNC.fetchRec('somay', 'pg', id)));
    recs = await S.getMany('pg', nb.pages);
  }
  const pages = recs.filter(Boolean).map(S.pageIn);
  if (!pages.length) { const p = blankPage(nb, { tpl: 'lined', paper: 'white' }); pages.push(p); nb.pages = [p.id]; await S.put('pg', S.pageOut(p)); }
  E = {
    nb, pages, root, onBack, z: 1, ox: 0, oy: 0, dpr: Math.min(window.devicePixelRatio || 1, 3), tool: dev('tool', 'pen'), T: loadTools(),
    undo: [], redo: [], dirty: new Set(), sel: null, clip: null, act: null, nav: null, ptrs: new Map(), lay: [], maxW: 595, totalH: 0,
    penOnly: dev('poMig', 0) ? dev('penOnly', 'auto') : (setDev('poMig', 1), setDev('penOnly', 'auto'), 'auto'), /* 1 lần: bỏ chế độ 'ngón tay cũng vẽ' lỡ bật trong menu ⋯ */ hand: dev('hand', false), penSeen: dev('penSeen', false), tap2: dev('tap2', true), playing: null, audio: null
  };
  E.spread = dev('spread', false);
  if (!TOOLS.some(t => t[0] === E.tool)) E.tool = 'pen';
  E.lastInk = ['pen', 'hl', 'shape'].includes(E.tool) ? E.tool : 'pen';
  mount();
  setLinkResolver(id => { const k = E ? E.pages.findIndex(p => p.id === id) : -1; return k >= 0 ? k + 1 : 0; });
  layout(); fit();
  const gp = goPage != null ? goPage : (nb.last || 0);
  if (gp > 0 && gp < pages.length) scrollToPage(gp, false);
  draw();
  setOnReady(() => draw());
  addEventListener('resize', onResize);
  // iPad: xoay máy / Split View / mở app lại đôi khi báo 'resize' lúc khung chưa đổi cỡ xong → bề ngang cũ, trang lệch hẳn sang phải. Theo dõi đúng cỡ khung + kiểm tra lại sau khi xoay
  if (window.ResizeObserver) { E.ro = new ResizeObserver(() => onResize()); E.ro.observe(E.stage); }
  addEventListener('orientationchange', onOrient); if (window.visualViewport) visualViewport.addEventListener('resize', onResize);
  addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVis);
  addEventListener('bm-sync', onRemote);
  addEventListener('paste', onPaste);
}
export function closeEditor() {
  if (window.__smCalcClose) window.__smCalcClose(); if (window.__smReadClose) window.__smReadClose(); if (window.__smT2Close) window.__smT2Close();
  if (!E) return;
  finishText();
  flush();
  removeEventListener('resize', onResize); removeEventListener('keydown', onKey); if (E.ro) E.ro.disconnect(); removeEventListener('orientationchange', onOrient); if (window.visualViewport) visualViewport.removeEventListener('resize', onResize);
  document.removeEventListener('visibilitychange', onVis); removeEventListener('bm-sync', onRemote); removeEventListener('paste', onPaste);
  stopRec(true); stopAudio();
  E.nb.last = curPage(); S.put('nb', E.nb).catch(() => {});
  E.root.innerHTML = ''; E = null;
}
function onVis() { if (document.visibilityState === 'hidden') flush(); }

/* ---------- trang mới ---------- */
export function blankPage(nb, o) {
  const land = o.land, w = o.w || (land ? 842 : 595), h0 = o.h || (land ? 595 : 842);
  return { id: o.id || uid(), nb: nb.id, w, h: h0, tpl: o.tpl || 'blank', paper: o.paper || 'white', opt: o.opt || {}, bg: o.bg || null, items: o.items || [], at: Date.now() };
}

/* ===================================================================== */
/*                                 GIAO DIỆN                              */
/* ===================================================================== */
function mount() {
  const r = E.root;
  r.innerHTML = '';
  const el = h(`<div id="ed">
    <div id="stage"><canvas id="main"></canvas><canvas id="live"></canvas></div>
    <div id="selbox" hidden><i class="hd nw" data-h="nw"></i><i class="hd ne" data-h="ne"></i><i class="hd sw" data-h="sw"></i><i class="hd se" data-h="se"></i></div>
    <div class="bar">
      <div class="l"><button class="ib" data-a="back" title="Về kệ sổ" aria-label="Về kệ sổ">${ic('back')}</button><button class="ib" data-a="pages" title="Các trang" aria-label="Các trang">${ic('pages')}</button><button class="ttl" data-a="rename"></button></div>
      <div class="tools"><button class="tl" data-x="hand" title="Tắt bút: vuốt để cuộn trang" aria-label="Tắt bút">${TOOL_SVG.hand()}<span class="tn">Cuộn</span></button><span class="tdiv"></span>${TOOLS.map(([k, n]) => `<button class="tl" data-t="${k}" title="${n}" aria-label="${n}"></button>`).join('')}<span class="tdiv"></span>
        <button class="tl" data-x="sticker" title="Sticker" aria-label="Sticker">${TOOL_SVG.sticker()}<span class="tn">Sticker</span></button><button class="tl" data-x="image" title="Chèn ảnh" aria-label="Chèn ảnh">${TOOL_SVG.image()}<span class="tn">Ảnh</span></button><button class="tl" data-x="mic" title="Ghi âm" aria-label="Ghi âm">${TOOL_SVG.mic()}<span class="tn">Ghi âm</span></button></div>
      <div class="r"><button class="ib" data-a="undo" title="Hoàn tác" aria-label="Hoàn tác">${ic('undo')}</button><button class="ib" data-a="redo" title="Làm lại" aria-label="Làm lại">${ic('redo')}</button><button class="ib" data-a="add" title="Thêm trang" aria-label="Thêm trang">${ic('plus')}</button><button class="ib" data-a="more" title="Thêm" aria-label="Thêm">${ic('more')}</button></div>
    </div>
    <div class="opts"></div>
    <div class="lrail" role="toolbar" aria-label="Công cụ"><button class="lr" data-a="calc" title="Máy tính" aria-label="Máy tính"><img src="img/tool/calc.webp" alt=""><small>Máy tính</small></button><button class="lr" data-a="ruler" title="Thước kẻ" aria-label="Thước kẻ"><img src="img/tool/ruler.webp" alt=""><small>Thước</small></button><button class="lr" data-a="read" title="Đọc sách" aria-label="Đọc sách"><img src="img/tool/read.webp" alt=""><small>Đọc sách</small></button><button class="lr" data-a="bookmark" title="Đánh dấu trang" aria-label="Đánh dấu trang"><img src="img/tool/bookmark.webp" alt=""><small>Đánh dấu</small></button><button class="lr" data-a="replay" title="Phát lại nét viết" aria-label="Phát lại nét viết"><img src="img/tool/replay.webp" alt=""><small>Phát lại</small></button><button class="lr" data-a="ai" title="Hỏi AI" aria-label="Hỏi AI"><img src="img/tool/ai.webp" alt=""><small>Hỏi AI</small></button><button class="lr" data-a="table" title="Chèn bảng kẻ" aria-label="Chèn bảng kẻ"><img src="img/tool/table.webp" alt=""><small>Bảng</small></button><button class="lr" data-a="fill" title="Tô kín hình" aria-label="Tô kín hình"><img src="img/tool/fill.webp" alt=""><small>Tô màu</small></button><button class="lr" data-a="mindmap" title="Sơ đồ tư duy" aria-label="Sơ đồ tư duy"><img src="img/tool/mindmap.webp" alt=""><small>Sơ đồ</small></button><button class="lr" data-a="spread" title="Xem 2 trang" aria-label="Xem 2 trang"><img src="img/tool/spread.webp" alt=""><small>2 trang</small></button><button class="lr" data-a="present" title="Trình chiếu" aria-label="Trình chiếu"><img src="img/tool/present.webp" alt=""><small>Trình chiếu</small></button><button class="lr" data-a="lock" title="Khoá sổ" aria-label="Khoá sổ"><img src="img/tool/lock.webp" alt=""><small>Khoá sổ</small></button></div>
    <button class="qsw" data-a="qsw" title="Đổi nhanh Bút ⇄ Tẩy" aria-label="Đổi nhanh Bút và Tẩy"></button>
    <div class="pgno fade"></div>
    <div class="dim"></div>
    <div class="drawer"><div class="dh"><span>Các trang</span><button class="ib" data-a="addend" title="Thêm trang">${ic('plus')}</button><button class="ib" data-a="closepg" title="Đóng">${ic('x')}</button></div><div class="thumbs"></div></div>
  </div>`);
  r.appendChild(el);
  // iOS tự cuộn khung #ed (dù overflow:hidden) khi focus ô gõ chữ nằm ngoài màn → cả giao diện lệch sang một bên, toạ độ chạm lệch theo
  el.addEventListener('scroll', () => { if (el.scrollLeft || el.scrollTop) { el.scrollLeft = 0; el.scrollTop = 0; } }, { passive: true });
  if (!window.__smNoScroll) { window.__smNoScroll = 1; addEventListener('scroll', () => { if (window.scrollX && document.getElementById('ed')) scrollTo(0, window.scrollY); }, { passive: true }); }
  E.el = el; E.stage = $('#stage', el); E.cv = $('#main', el); E.lv = $('#live', el); E.ctx = E.cv.getContext('2d'); E.lctx = E.lv.getContext('2d');
  $('.ttl', el).textContent = E.nb.title;
  qswDrag($('.qsw', el));
  el.addEventListener('click', onBarClick);
  { const bar = $('.bar', el), op = $('.opts', el), fit = () => { op.style.top = (bar.offsetHeight + 8) + 'px'; }; fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(bar); }
  $$('.tl[data-t]', el).forEach(b => {
    let lp = 0, lt = null;
    b.addEventListener('pointerdown', () => { lp = 0; clearTimeout(lt); lt = setTimeout(() => { lp = 1; const t = b.dataset.t; if (t === 'pen' || t === 'hl' || t === 'shape') { if (E.tool !== t || E.hand) { setHand(false); setTool(t, false); } penPanel(b); } }, 500); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => b.addEventListener(k, () => clearTimeout(lt)));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.onclick = () => { if (lp) { lp = 0; return; } setTool(b.dataset.t, true); };
  });
  $('.dim', el).onclick = closeDrawer;
  bindPointers();
  bindSel();
  paintTools(); paintOpts(); paintUndo();
  E.pages.forEach(seenAdd);
  refreshTocs();
  resize();
  if (E.spread) { const sb = $(".lr[data-a=\"spread\"]", E.el); if (sb) sb.classList.add("on"); }
  if (E.nb.lock) { const lb = $(".lr[data-a=\"lock\"]", E.el); if (lb) lb.classList.add("on"); }
}
function onBarClick(e) {
  const b = e.target.closest('[data-a],[data-x]'); if (!b || !E) return;
  const a = b.dataset.a || b.dataset.x;
  if (a === 'calc') { openCalcTool(); return; }
  if (a === 'ruler') { toggleRuler(); return; }
  if (a === 'read') { openReadMode(); return; }
  if (a === 'spread') { toggleSpread(); return; }
  if (a === 'fill') { setFill(!E.fillMode); return; }
  if (a === 'table' || a === 'mindmap' || a === 'present' || a === 'lock') { lazy('tools3').then(m => m[a](API, b)).catch(() => {}); return; }
  if (a === 'bookmark' || a === 'replay' || a === 'ai') { lazy('tools2').then(m => m[a](API, b)).catch(() => {}); return; }
  if (a === 'qsw') { if (!E.qswMoved) quickSwap(); E.qswMoved = false; }
  else if (a === 'back') { E.onBack(); }
  else if (a === 'pages') openDrawer();
  else if (a === 'closepg') closeDrawer();
  else if (a === 'rename') ask('Đổi tên sổ', E.nb.title).then(t => { if (t && E) { E.nb.title = t; $('.ttl', E.el).textContent = t; E.nb.at = Date.now(); S.put('nb', E.nb); } });
  else if (a === 'undo') doUndo();
  else if (a === 'redo') doRedo();
  else if (a === 'add') addMenu(b);
  else if (a === 'addend') addChooser(E.pages.length - 1, true);
  else if (a === 'more') moreMenu(b);
  else if (a === 'sticker') stickerPicker();
  else if (a === 'image') insertImage();
  else if (a === 'mic') toggleRec();
  else if (a === 'hand') { setHand(!E.hand); toast(E.hand ? '✋ Đang cuộn: chạm bút để viết lại' : '✏️ Đã bật bút'); }
}
function setTool(t, user) {
  if (E.fillMode) setFill(false);
  // chạm lại công cụ đang dùng = mở bảng chỉnh (kiểu GoodNotes)
  if (E.tool === t && user && !E.hand) { if (t === 'pen' || t === 'hl' || t === 'shape') penPanel($('.tl[data-t="' + t + '"]', E.el)); return; }
  if (E.hand) setHand(false);
  finishText(); if (t !== 'lasso') clearSel();
  if (t === 'pen' || t === 'hl' || t === 'shape') E.lastInk = t;
  E.tool = t; setDev('tool', t); paintTools(); paintOpts();
}
/** nút nổi: đổi qua lại bút đang dùng ⇄ tẩy (thay cho chạm đúp Apple Pencil, Safari không cho web nhận) */
function quickSwap() {
  if (E.tool === 'eraser') setTool(E.lastInk || 'pen'); else setTool('eraser');
}
function qswDrag(b) {
  const put = y => { const H = innerHeight; y = clamp(y, 90, H - 70); b.style.top = y + 'px'; return y; };
  put(dev('qswY', innerHeight * 0.55));
  let st = null;
  b.addEventListener('pointerdown', e => { st = { y0: e.clientY, top: b.offsetTop, t: setTimeout(() => { if (st) st.drag = 1; b.classList.add('drag'); }, 280) }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener('pointermove', e => { if (!st) return; if (!st.drag && Math.abs(e.clientY - st.y0) > 12) { st.drag = 1; b.classList.add('drag'); } if (st.drag) { put(st.top + e.clientY - st.y0); E.qswMoved = true; } });
  const end = () => { if (!st) return; clearTimeout(st.t); if (st.drag) setDev('qswY', b.offsetTop); st = null; b.classList.remove('drag'); };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
}
/** tắt bút: ngón tay / bút chỉ để cuộn & phóng to, không viết */
function setHand(on) { finishText(); if (on) { if (E.act) cancelAct(); clearSel(); } E.hand = !!on; setDev('hand', E.hand); paintTools(); E.el.classList.toggle('hand', E.hand); }
function optsPop() { const o = $('.opts', E.el); if (o.innerHTML) o.classList.remove('hide'); }
function paintTools() {
  $$('.tl[data-t]', E.el).forEach(b => {
    const t = b.dataset.t, cfg = E.T[t];
    const col = cfg && cfg.cols ? cfg.cols[cfg.ci] : '#888';
    b.innerHTML = TOOL_SVG[t](col) + '<span class="tn">' + TLBL[t] + '</span>';
    b.classList.toggle('on', t === E.tool);
    b.classList.toggle('off', t === E.tool && !!E.hand);
  });
  const hb = $('.tl[data-x="hand"]', E.el); if (hb) hb.classList.toggle('on', !!E.hand);
  const q = $('.qsw', E.el); if (q) { const er = E.tool === 'eraser', k = er ? 'eraser' : (E.lastInk || 'pen'), cf = E.T[k]; q.innerHTML = TOOL_SVG[k](cf && cf.cols ? cf.cols[cf.ci] : '#888') + '<i class="sw">⇄</i>'; q.classList.toggle('er', er); }
}
function saveTools() { try { localStorage.setItem(LSK, JSON.stringify(E.T)); } catch (e) {} }

/* ---------- thanh tuỳ chọn của công cụ ---------- */
function paintOpts() {
  const o = $('.opts', E.el), t = E.tool, c = E.T[t];
  let html = '';
  const cols = () => '<div class="og">' + c.cols.map((x, i) => `<button class="sw ${i === c.ci ? 'on' : ''}" data-ci="${i}" style="--c:${x}" title="Màu"><i></i></button>`).join('') + '<button class="sw plus" data-ci="+" title="Màu khác"><i></i></button></div>';
  const wds = (ws, wi, max) => '<div class="og">' + ws.map((w, i) => { const d = Math.max(4, Math.min(20, w / max * 20)); return `<button class="wd ${i === wi ? 'on' : ''}" data-wi="${i}" title="Cỡ"><i style="width:${d}px;height:${d}px"></i></button>`; }).join('') + '</div>';
  if (t === 'pen') {
    html = '<div class="og">' + Object.keys(PENS).map(k => `<button class="pk ${c.k === k ? 'on' : ''}" data-k="${k}">${PENS[k].name}</button>`).join('') + '</div><span class="osep"></span>' + wds(c.ws, c.wi, 4) + '<span class="osep"></span>' + cols() +
      `<span class="osep"></span><div class="og"><button class="pk ${penOnlyNow() ? '' : 'on'}" data-finger="1">👆 Viết bằng ngón tay</button></div>`;
  } else if (t === 'hl') {
    html = `<div class="og"><button class="pk ${c.line ? 'on' : ''}" data-line="1"><span class="em">📏</span>Kẻ thẳng</button></div><span class="osep"></span>` + wds(c.ws, c.wi, 24) + '<span class="osep"></span>' + cols();
  } else if (t === 'eraser') {
    html = `<div class="og"><button class="pk ${c.mode === 'stroke' ? 'on' : ''}" data-mode="stroke">Cả nét</button><button class="pk ${c.mode === 'part' ? 'on' : ''}" data-mode="part">Từng phần</button></div><span class="osep"></span>` + wds(c.ws, c.wi, 30) +
      `<span class="osep"></span><div class="og"><button class="pk ${c.hlOnly ? 'on' : ''}" data-hlonly="1">Chỉ dạ quang</button><button class="pk" data-clearpage="1">🧽 Xoá trang</button></div><span class="osep"></span><div class="og"><button class="pk ${c.back ? 'on' : ''}" data-back="1">↩️ Tẩy xong tự về bút</button></div>`;
  } else if (t === 'lasso') {
    // chỉ hiện thanh khi có thứ để dán (dòng hướng dẫn cũ che trang, hiện lại sau mỗi lần cuộn)
    html = E.clip ? '<div class="og"><button class="pk on" data-paste="1">📋 Dán</button></div>' : '';
  } else if (t === 'shape') {
    html = '<div class="og"><span class="pk">✏️ Vẽ phác là tự thành hình chuẩn</span></div><span class="osep"></span>' + wds(c.ws, c.wi, 4) + '<span class="osep"></span>' + cols();
  } else if (t === 'text') {
    const fo = FONTS.find(x => x.k === (c.ff || '')) || FONTS[0];
    html = `<div class="og"><button class="pk ffp" data-ffp="1" style="font-family:${esc(fo.f)}">Aa ${esc(fo.n)} ▾</button></div><span class="osep"></span>` + '<div class="og">' + c.ss.map((s, i) => `<button class="pk ${i === c.si ? 'on' : ''}" data-si="${i}" style="font-size:${10 + i * 2.5}px">Aa</button>`).join('') + `<button class="pk ${c.b ? 'on' : ''}" data-bold="1"><b>B</b></button></div><span class="osep"></span>` + cols() +
      `<span class="osep"></span><div class="og"><span class="pk" style="pointer-events:none">✍️ Viết tay ra chữ</span><button class="pk ${c.hl !== 'zh' ? 'on' : ''}" data-hl="vi">Tiếng Việt</button><button class="pk ${c.hl === 'zh' ? 'on' : ''}" data-hl="zh">中文</button></div>`;
  } else if (t === 'tape') {
    html = '<div class="og">' + ['Trơn', 'Sọc', 'Chấm', 'Ô'].map((n, i) => `<button class="pk ${c.pat === i ? 'on' : ''}" data-pat="${i}">${n}</button>`).join('') + '</div><span class="osep"></span>' + wds(c.ws, c.wi, 28) + '<span class="osep"></span>' + cols() + '<span class="osep"></span><span class="pk">👆 Chạm băng để mở / che</span>';
  } else if (t === 'laser') {
    html = cols().replace(/<button class="sw plus"[^>]*><i><\/i><\/button>/, '') + '<span class="pk">✨ Nét tự mờ đi, không lưu</span>';
  }
  o.innerHTML = html; o.classList.toggle('hide', !html);
  o.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.ci != null) {
      if (d.ci === '+' || +d.ci === c.ci) { colorPicker(b, col => { if (d.ci === '+') c.cols[c.ci] = col; else c.cols[+d.ci] = col; saveTools(); paintOpts(); paintTools(); }); return; }
      c.ci = +d.ci;
    }
    if (d.gear) { penPanel(b); return; }
    if (d.wi != null) { if (+d.wi === c.wi) { penPanel(b); return; } c.wi = +d.wi; }
    if (d.k) c.k = d.k;
    if (d.line) c.line = !c.line;
    if (d.finger) { E.penOnly = penOnlyNow() ? 'off' : 'on'; setDev('penOnly', E.penOnly); toast(E.penOnly === 'off' ? '👆 Ngón tay cũng viết được (2 ngón để cuộn)' : '✍️ Chỉ bút viết, ngón tay để cuộn & phóng to'); }
    if (d.mode) c.mode = d.mode;
    if (d.hlonly) c.hlOnly = !c.hlOnly;
    if (d.back) { c.back = !c.back; toast(c.back ? '↩️ Tẩy xong nhấc bút lên là tự về bút' : 'Đã tắt tự về bút'); }
    if (d.si != null) c.si = +d.si;
    if (d.bold) c.b = !c.b;
    if (d.hl) c.hl = d.hl;
    // đang gõ dở 1 ô chữ: đổi font / cỡ / đậm / màu trên thanh là áp luôn cho ô đó
    const edSty = (k, v) => { if (E.tool === 'text' && E.editing) { E.editing.cu[k] = v; E.editing.place(); setTimeout(() => { if (E && E.editing) { try { E.editing.ta.focus({ preventScroll: true }); } catch (x) {} E.el.scrollLeft = 0; } }, 0); } };
    if (d.ffp) { fontPicker(b, c.ff || '', k => { c.ff = k; edSty('ff', k || undefined); saveTools(); paintOpts(); }); return; }
    if (t === 'text') { if (d.si != null) edSty('s', c.ss[c.si]); if (d.bold) edSty('b', c.b || undefined); if (d.ci != null && d.ci !== '+') edSty('c', c.cols[c.ci]); }
    if (d.pat != null) c.pat = +d.pat;
    if (d.paste) { pasteClip(); return; }
    if (d.clearpage) { clearPage(); return; }
    saveTools(); paintOpts(); paintTools();
  };
}
const PALETTE = ['#1C1C1E', '#4B5563', '#9CA3AF', '#FFFFFF', '#DC2626', '#F97316', '#F59E0B', '#EAB308', '#16A34A', '#0D9488', '#0EA5E9', '#2563EB', '#4F46E5', '#9333EA', '#DB2777', '#8B5E3C',
  '#FFE066', '#9BE7A8', '#8FD3FF', '#FFB3D1', '#D4B5FF', '#FFC078', '#B2F2BB', '#A5D8FF'];
function colorPicker(anchor, cb) {
  menu(anchor, [{ html: '<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;width:280px">' + PALETTE.map(c => `<button class="sw" data-c="${c}" style="--c:${c}"><i></i></button>`).join('') + '</div><label class="pop-it" style="margin-top:6px"><span>🎨 Tự chọn màu</span><input type="color" style="width:40px;height:30px;border:0;background:none"></label>',
    mount: (x, close) => {
      x.onclick = e => { const b = e.target.closest('[data-c]'); if (b) { cb(b.dataset.c); close(); } };
      x.querySelector('input').onchange = e => { cb(e.target.value); close(); };
    } }], { align: 'center' });
}
/** bảng tuỳ chỉnh bút kiểu GoodNotes: xem trước nét, kiểu bút, độ dày, độ nhọn đầu bút, độ nhạy áp lực, màu */
function penPanel(anchor) {
  const t = E.tool, c = E.T[t], pen = t === 'pen';
  const lim = t === 'hl' ? [3, 40, 0.5] : [0.3, 8, 0.05];
  const pct = v => Math.round(v * 100) + '%';
  const cur = () => { c.pk = c.pk || {}; const P1 = PENS[c.k], o = c.pk[c.k] || {}; return { th: o.th != null ? o.th : P1.thinning, tp: o.tp != null ? o.tp : P1.taper }; };
  const v0 = pen ? cur() : null;
  const html = `<div class="pp">
    <div class="pp-t">${pen ? PENS[c.k].name : t === 'hl' ? 'Bút dạ quang' : 'Vẽ hình'}</div>
    <canvas class="pp-pv" width="600" height="150"></canvas>
    ${pen ? `<div class="pp-h">Kiểu bút</div><div class="pp-k">${Object.keys(PENS).map(k => `<button data-k="${k}" class="${c.k === k ? 'on' : ''}"><span>${k === 'pen' ? '🖋️' : k === 'ball' ? '🖊️' : '🖌️'}</span>${PENS[k].name}</button>`).join('')}</div>` : ''}
    <label class="pp-r"><span>Độ dày</span><b data-v="w">${c.ws[c.wi]}</b><input type="range" data-r="w" min="${lim[0]}" max="${lim[1]}" step="${lim[2]}" value="${c.ws[c.wi]}"></label>
    ${pen ? `<label class="pp-r"><span>Độ nhọn đầu bút</span><b data-v="tp">${pct(v0.tp)}</b><input type="range" data-r="tp" min="0" max="1" step="0.01" value="${v0.tp}"></label>
    <label class="pp-r"><span>Độ nhạy áp lực</span><b data-v="th">${pct(v0.th)}</b><input type="range" data-r="th" min="0" max="0.95" step="0.01" value="${v0.th}"></label>` : ''}
    <div class="pp-h">Màu</div>
    <div class="pp-cols">${PALETTE.map(x => `<button class="sw ${x.toLowerCase() === String(c.cols[c.ci]).toLowerCase() ? 'on' : ''}" data-c="${x}" style="--c:${x}"><i></i></button>`).join('')}<label class="sw plus" title="Tự chọn màu"><i></i><input type="color" value="${/^#[0-9a-f]{6}$/i.test(c.cols[c.ci]) ? c.cols[c.ci] : '#1c1c1e'}"></label></div>
    ${pen ? `<button class="pk pp-scr ${c.scr !== false ? 'on' : ''}" data-scr="1">🌀 Tô xoắn lên nét sai để xoá: <b>${c.scr !== false ? 'Bật' : 'Tắt'}</b></button><button class="pk pp-reset" data-reset="1">↺ Về mặc định</button>` : ''}</div>`;
  menu(anchor, [{ html, mount: x => {
    const cv = x.querySelector('.pp-pv'), g = cv.getContext('2d');
    const prev = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(2, 0, 0, 2, 0, 0);
      const P = []; for (let i = 0; i <= 60; i++) { const u = i / 60; P.push(+(22 + u * 256).toFixed(2), +(40 + Math.sin(u * Math.PI * 1.6 + 0.3) * 20).toFixed(2), +(0.3 + 0.7 * Math.sin(u * Math.PI)).toFixed(2)); }
      const it = { t: 's', k: t === 'hl' ? 'hl' : t === 'shape' ? 'ball' : c.k, c: c.cols[c.ci], w: c.ws[c.wi], P };
      if (pen) { const v = cur(); it.th = v.th; it.tp = v.tp; }
      drawStroke(g, it, false);
    };
    const setV = (k, v) => { const el = x.querySelector(`[data-v="${k}"]`); if (el) el.textContent = k === 'w' ? v : pct(v); const r = x.querySelector(`[data-r="${k}"]`); if (r) r.value = v; };
    const sync = () => { saveTools(); paintOpts(); paintTools(); prev(); };
    x.addEventListener('input', e => {
      const r = e.target.dataset.r, v = +e.target.value;
      if (r === 'w') { c.ws[c.wi] = v; setV('w', v); }
      else if (r) { c.pk = c.pk || {}; c.pk[c.k] = Object.assign({}, c.pk[c.k], { [r]: v }); setV(r, v); }
      else if (e.target.type === 'color') { c.cols[c.ci] = e.target.value; $$('.pp-cols .sw', x).forEach(b => b.classList.remove('on')); }
      sync();
    });
    x.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { c.k = b.dataset.k; $$('.pp-k button', x).forEach(y => y.classList.toggle('on', y === b)); x.querySelector('.pp-t').textContent = PENS[c.k].name; const v = cur(); setV('th', v.th); setV('tp', v.tp); }
      else if (b.dataset.c) { c.cols[c.ci] = b.dataset.c; $$('.pp-cols .sw', x).forEach(y => y.classList.toggle('on', y === b)); }
      else if (b.dataset.scr) { c.scr = c.scr === false; b.classList.toggle('on', c.scr); b.querySelector('b').textContent = c.scr ? 'Bật' : 'Tắt'; }
      else if (b.dataset.reset) { if (c.pk) c.pk[c.k] = {}; c.ws = DEF_TOOLS.pen.ws.slice(); const v = cur(); setV('th', v.th); setV('tp', v.tp); setV('w', c.ws[c.wi]); }
      else return;
      sync();
    });
    prev();
  }, keep: true }], { align: 'center' });
}
function widthPicker(anchor, c) {
  const max = E.tool === 'eraser' ? 60 : E.tool === 'hl' ? 40 : E.tool === 'tape' ? 40 : 8, min = E.tool === 'eraser' ? 3 : E.tool === 'hl' ? 4 : E.tool === 'tape' ? 8 : 0.4;
  menu(anchor, [{ html: `<div style="width:240px;padding:4px 6px"><div style="font-weight:900;margin-bottom:8px">Độ dày: <span class="v">${c.ws[c.wi]}</span></div><input type="range" min="${min}" max="${max}" step="${max > 10 ? 1 : 0.1}" value="${c.ws[c.wi]}" style="width:100%"></div>`,
    mount: x => { const r = x.querySelector('input'); r.oninput = () => { c.ws[c.wi] = +r.value; x.querySelector('.v').textContent = r.value; saveTools(); paintOpts(); }; } }], { align: 'center' });
}

/* ===================================================================== */
/*                           BỐ CỤC + KHUNG NHÌN                          */
/* ===================================================================== */
function layout() {
  let y = 0, mw = 0;
  if (spreadOn()) { // 2 trang cạnh nhau: trang lẻ bên trái, trang chẵn bên phải
    E.lay = [];
    for (let i = 0; i < E.pages.length; i += 2) {
      const a = E.pages[i], b = E.pages[i + 1];
      E.lay[i] = { x: -GAP / 2 - a.w, y }; if (b) E.lay[i + 1] = { x: GAP / 2, y };
      mw = Math.max(mw, 2 * Math.max(a.w, b ? b.w : 0) + GAP); y += Math.max(a.h, b ? b.h : 0) + GAP;
    }
  } else E.lay = E.pages.map(p => { const r = { x: -p.w / 2, y }; y += p.h + GAP; mw = Math.max(mw, p.w); return r; });
  E.maxW = mw || 595; E.totalH = y + ADD_H;
}
/* ---------- tô kín hình: chạm vào trong 1 hình khép kín để tô màu bút đang chọn ---------- */
function setFill(on) {
  E.fillMode = !!on; const b = $('.lr[data-a="fill"]', E.el); if (b) b.classList.toggle('on', E.fillMode);
  if (on) toast('🎨 Chạm vào trong hình khép kín để tô màu · chạm lại nút để thôi');
}
function closedLoop(it) {
  if (it.t !== 's' || it.k === 'hl' || !it.P || it.P.length < 12) return false;
  const P = it.P, n = P.length, [x1, y1, x2, y2] = bboxP(P), sz = Math.max(x2 - x1, y2 - y1);
  return sz >= 10 && Math.hypot(P[0] - P[n - 3], P[1] - P[n - 2]) < Math.max(14, sz * 0.25);
}
function inLoop(P, x, y) { let c = false; for (let i = 0, j = P.length - 3; i < P.length; j = i, i += 3) { const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function fillDown(e, x, y) {
  const x0 = x, y0 = y;
  E.act = { pid: e.pointerId, type: e.pointerType, t0: performance.now(),
    move(ev) { const [mx, my] = pos(ev); if (e.pointerType !== 'pen' && Math.hypot(mx - x0, my - y0) > 10) { E.act = null; startNav(); } },
    up() {
      const [wx, wy] = toWorld(x0, y0), i = pageAt(wx, wy); if (i < 0) return;
      const [lx, ly] = local(i, wx, wy), p = E.pages[i];
      // hình nhỏ nhất chứa điểm chạm (hình lồng trong hình thì tô hình trong)
      let best = null, ba = 1e12;
      p.items.forEach(it => { if (!closedLoop(it) || !inLoop(it.P, lx, ly)) return; const [a, b, c, d] = bboxP(it.P), ar = (c - a) * (d - b); if (ar < ba) { ba = ar; best = it; } });
      if (!best) { toast('Chạm vào bên trong một hình khép kín nha'); return; }
      const pc = E.T.pen, col = pc.cols[pc.ci], n = Object.assign({}, best); Object.defineProperty(n, '_z', { value: best._z, writable: true });
      if (n.fl === col) delete n.fl; else n.fl = col;
      replaceItems(i, [best], [n], true);
    } };
}
function spreadOn() { return !!(E.spread && !isPhone()); }
function toggleSpread() {
  if (isPhone()) { toast('Màn hình điện thoại nhỏ quá, xem 2 trang trên iPad nha'); return; }
  const i = curPage(); E.spread = !E.spread; setDev('spread', E.spread); layout(); fit(); scrollToPage(i);
  const b = $('.lr[data-a="spread"]', E.el); if (b) b.classList.toggle('on', E.spread);
  toast(E.spread ? '📖 Xem 2 trang cạnh nhau' : 'Xem từng trang');
}
function topOff() { const b = $('.bar', E.el); return (b ? b.offsetHeight : 60) + 14; }
function fitZ() { const vw = E.vw, pad = isPhone() ? 40 : 52; /* chừa chỗ cho cột công cụ sát mép trái */ return clamp(Math.min(vw - pad * 2, 880) / E.maxW, 0.15, 3); }
function fit() { E.z = fitZ(); E.ox = E.vw / 2; E.oy = topOff(); clampView(); }
function clampView() {
  const vw = E.vw, vh = E.vh, z = E.z, W = E.maxW * z, top = topOff(), pad = 20;
  // trang vừa màn hình thì luôn nằm giữa, không lệch
  if (W <= vw) E.ox = vw / 2; else E.ox = clamp(E.ox, vw - pad - W / 2, pad + W / 2);
  const H = E.totalH * z;
  const zh = zbH(); if (H <= vh - top - zh) E.oy = top; else E.oy = clamp(E.oy, vh - H - 10 - zh, top);
}
function resize() {
  const r = E.stage.getBoundingClientRect(); E.vw = r.width; E.vh = r.height; E.rect = r;
  E.dpr = Math.min(window.devicePixelRatio || 1, 3);
  [E.cv, E.lv].forEach(c => { c.width = Math.round(E.vw * E.dpr); c.height = Math.round(E.vh * E.dpr); c.style.width = E.vw + 'px'; c.style.height = E.vh + 'px'; });
}
function onOrient() { [120, 400, 900].forEach(t => setTimeout(onResize, t)); }
function onResize() { if (!E) return; const r0 = E.stage.getBoundingClientRect(); if (Math.abs(r0.width - E.vw) < 0.5 && Math.abs(r0.height - E.vh) < 0.5) { if (E.rect) E.rect = r0; return; } const was = E.z / fitZ(); resize(); E.z = fitZ() * (was || 1); if (Math.abs(was - 1) < 0.02) E.ox = E.vw / 2; clampView(); draw(); }
let scT = 0;
function scrollToPage(i, anim) {
  cancelAnimationFrame(scT);
  const from = E.oy; E.oy = topOff() - E.lay[i].y * E.z; clampView(); const to = E.oy;
  if (!anim || Math.abs(to - from) < 2) { draw(); return; }
  E.oy = from; const t0 = performance.now(), D = 380;
  const step = () => { if (!E) return; const k = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - k, 3); E.oy = from + (to - from) * e; drawNow(); if (k < 1) scT = requestAnimationFrame(step); };
  scT = requestAnimationFrame(step);
}
function goPageId(id) {
  const k = E.pages.findIndex(p => p.id === id);
  if (k < 0) { toast('Trang này đã bị xoá'); return; }
  scrollToPage(k, true); toast('→ Trang ' + (k + 1));
}
export function curPage() {
  if (!E || !E.lay.length) return 0;
  const wy = (E.vh * 0.42 - E.oy) / E.z;
  for (let i = 0; i < E.lay.length; i++) if (wy < E.lay[i].y + E.pages[i].h + GAP / 2) {
    if (spreadOn() && i % 2 === 0 && E.pages[i + 1]) { const wx = (E.vw / 2 - E.ox) / E.z; if (wx > 0) return i + 1; }
    return i;
  }
  return E.lay.length - 1;
}
function toWorld(cx, cy) { return [(cx - E.ox) / E.z, (cy - E.oy) / E.z]; }
function pageAt(wx, wy, slack = 0) {
  for (let i = 0; i < E.pages.length; i++) { const L = E.lay[i], p = E.pages[i]; if (wx >= L.x - slack && wx <= L.x + p.w + slack && wy >= L.y - slack && wy <= L.y + p.h + slack) return i; }
  return -1;
}
function local(i, wx, wy) { return [wx - E.lay[i].x, wy - E.lay[i].y]; }
function zoomAt(cx, cy, nz) {
  const [wx, wy] = toWorld(cx, cy); const f = fitZ();
  E.z = clamp(nz, f * 0.5, Math.max(f * 6, 4)); E.ox = cx - wx * E.z; E.oy = cy - wy * E.z; clampView();
}

/* ---------- vẽ ---------- */
let raf = 0;
export function draw() { if (!E || raf) return; raf = requestAnimationFrame(() => { raf = 0; drawNow(); }); }
function deskColor() { return getComputedStyle(E.el).getPropertyValue('--desk').trim() || '#E9EEF7'; }
function drawNow() {
  if (!E) return;
  if (E.ruler) rulerPaint();
  const c = E.ctx, d = E.dpr, z = E.z;
  c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = E.desk || (E.desk = deskColor()); c.fillRect(0, 0, E.vw, E.vh);
  const hide = E.sel && E.sel.moving ? E.sel.ids : null;
  for (let i = 0; i < E.pages.length; i++) {
    const p = E.pages[i], L = E.lay[i], sx = E.ox + L.x * z, sy = E.oy + L.y * z, sw = p.w * z, sh = p.h * z;
    if (sy > E.vh || sy + sh < 0 || sx > E.vw || sx + sw < 0) continue;
    c.save(); c.shadowColor = 'rgba(20,30,60,.16)'; c.shadowBlur = 14; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.fillRect(sx, sy, sw, sh); c.restore();
    c.save(); c.setTransform(d * z, 0, 0, d * z, d * sx, d * sy); c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip();
    const view = [(-sx) / z, (-sy) / z, (E.vw - sx) / z, (E.vh - sy) / z];
    drawPage(c, p, { sc: z * d, view, hide: E.rp && E.rp.pi === i ? E.rp.hide : hide && E.sel.pi === i ? hide : (E.editing && E.editing.pi === i ? new Set([E.editing.it.id]) : null), playing: E.playing });
    c.restore();
    if (p.bm) ribbon(c, sx + sw - Math.max(16, 40 * z), sy, Math.max(10, 20 * z), Math.max(18, 38 * z));
  }
  // ô "thêm trang" cuối sổ
  const last = E.pages.length - 1, Lz = E.lay[last], p = E.pages[last];
  if (Lz) {
    const w = Math.min(E.maxW, 595) * z, x = E.ox - w / 2, y = E.oy + (Lz.y + p.h + GAP) * z, hh = (ADD_H - GAP - 10) * z;
    if (y < E.vh) {
      c.save(); c.setLineDash([8, 7]); c.strokeStyle = 'rgba(79,123,234,.45)'; c.lineWidth = 2; c.beginPath();
      if (c.roundRect) c.roundRect(x, y, w, hh, 16); else c.rect(x, y, w, hh); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#4F7BEA'; c.font = '900 ' + Math.max(13, Math.min(18, 16 * z)) + 'px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('＋  Thêm trang', x + w / 2, y + hh / 2); c.restore();
      E.addRect = [x, y, w, hh];
    } else E.addRect = null;
  }
  if (E.zb && E.lay[E.zb.pi]) {
    const zb = E.zb, L = E.lay[zb.pi], x = E.ox + (L.x + zb.x) * z, y = E.oy + (L.y + zb.y) * z, w = zb.w * z, hh = (zb.h || zb.w * 0.3) * z;
    c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, hh, 6); else c.rect(x, y, w, hh);
    c.fillStyle = 'rgba(79,123,234,.10)'; c.fill(); c.strokeStyle = '#4F7BEA'; c.lineWidth = 2; c.stroke();
    const mx = x + w * (1 - ZB_M); c.fillStyle = 'rgba(79,123,234,.16)'; c.fillRect(mx, y + 2, w * ZB_M - 2, hh - 4); c.restore();
    E.zbRect = [x, y, w, hh];
  } else E.zbRect = null;
  zbDraw();
  placeSel(); showPgNo();
  if (E.sel && E.sel.moving) drawLiveSel();
}
/** dải ruy băng đánh dấu ở mép trên trang */
function ribbon(c, x, y, w, hh) {
  c.save(); c.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); c.shadowColor = 'rgba(120,20,40,.25)'; c.shadowBlur = 4; c.shadowOffsetY = 1;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + hh); c.lineTo(x + w / 2, y + hh - w * 0.45); c.lineTo(x, y + hh); c.closePath();
  c.fillStyle = '#FF5A6E'; c.fill(); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + w * 0.18, y, w * 0.12, hh - w * 0.35); c.restore();
}
let pgT = 0;
function showPgNo() {
  const el = $('.pgno', E.el), i = curPage(), s = (i + 1) + ' / ' + E.pages.length;
  if (el.textContent !== s) { el.textContent = s; el.classList.remove('fade'); clearTimeout(pgT); pgT = setTimeout(() => el.classList.add('fade'), 1400); }
}
function pageTf(ctx, i) { const L = E.lay[i], d = E.dpr, z = E.z; ctx.setTransform(d * z, 0, 0, d * z, d * (E.ox + L.x * z), d * (E.oy + L.y * z)); }
function clearLive() { E.lctx.setTransform(1, 0, 0, 1, 0, 0); E.lctx.clearRect(0, 0, E.lv.width, E.lv.height); }
/** vẽ thêm 1 đồ vật lên lớp chính (không vẽ lại cả trang) */
function paintItemNow(i, it) {
  const c = E.ctx, p = E.pages[i]; c.save(); pageTf(c, i); c.beginPath(); c.rect(0, 0, p.w, p.h); c.clip(); drawItem(c, it, p.paper === 'dark'); c.restore();
}

/* ===================================================================== */
/*                              CON TRỎ / CHẠM                            */
/* ===================================================================== */
function penOnlyNow() { return E.penOnly === 'on' || (E.penOnly === 'auto' && E.penSeen); }
function bindPointers() {
  const st = E.stage;
  st.addEventListener('pointerdown', onDown);
  st.addEventListener('pointermove', onMove);
  st.addEventListener('pointerup', onUp);
  st.addEventListener('pointercancel', onCancel);
  st.addEventListener('wheel', onWheel, { passive: false });
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(t => st.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
  if (!window.__smSweep) { window.__smSweep = 1; ['touchend', 'touchcancel'].forEach(t => document.addEventListener(t, e => sweepPtrs(e), true));
  addEventListener('blur', () => sweepPtrs(null)); document.addEventListener('visibilitychange', () => { if (document.hidden) sweepPtrs(null); }); }
  st.addEventListener('contextmenu', e => e.preventDefault());
  ['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
}
function pos(e) { return [e.clientX - E.rect.left, e.clientY - E.rect.top]; }
// iPad đôi khi không gửi pointerup/pointercancel (cử chỉ hệ thống, chuyển app…): con trỏ "treo" trong E.ptrs làm
// mọi chạm sau bị coi là lòng bàn tay / ngón thứ hai → không kéo, không thu phóng được. Hết ngón trên màn thì dọn sạch.
function sweepPtrs(e) {
  if (!E || (e && e.touches && e.touches.length)) return;
  const t = performance.now();
  setTimeout(() => {
    if (!E) return; let gone = false;
    E.ptrs.forEach((p, id) => { if ((p.lt || p.t) <= t) { E.ptrs.delete(id); gone = true; if (E.act && E.act.pid === id) { const a = E.act; E.act = null; try { a.up({ pointerId: id, pointerType: p.type, clientX: p.x + E.rect.left, clientY: p.y + E.rect.top }); } catch (x) { clearLive(); } } } });
    if (gone || E.nav) { E.nav = null; if (gone) E.penUp = 0; draw(); }
  }, e ? 120 : 0);
}
function onDown(e) {
  if (!E) return;
  if (E.rp && E.rp.stop && e.pointerType === 'pen') E.rp.stop();
  if (E.editing && e.target === E.stage) { finishText(); if (E.tool === 'text' && e.pointerType !== 'pen') return; } // bút: đóng khung gõ và viết tiếp luôn, không nuốt nét đầu
  closeMenu();
  try { E.stage.setPointerCapture(e.pointerId); } catch (x) {}
  E.rect = E.stage.getBoundingClientRect();
  const [x, y] = pos(e);
  const rec = { x, y, x0: x, y0: y, type: e.pointerType, t: performance.now() };
  E.ptrs.set(e.pointerId, rec);
  if (e.pointerType === 'touch' && palmNow()) { rec.ig = 1; return; }
  if (e.pointerType !== 'pen' && E.ruler && !E.act && (rulerHit(x, y) || E.rg)) { rec.ru = 1; rulerDown(); return; } // tay giữ / xoay thước // tay đặt lên màn khi đang viết (iPad báo cỡ vết chạm của ngón tay cũng to, không dùng cỡ để lọc)
  if (E.fillMode && (e.pointerType === 'pen' || E.ptrs.size === 1)) { fillDown(e, x, y); return; }
  if (E.ptrs.size === 1) E.clrAt = 0;
  if (grabAt(e, x, y)) return; // kéo khung chữ / vùng đang chọn
  if (E.hand) { stopInertia(); startNav(); return; } // bút đang tắt → chỉ cuộn
  stopInertia();
  if (e.pointerType === 'pen') { E.penAt = performance.now(); palmOff(); }
  if (e.pointerType === 'pen' && !E.penSeen) { E.penSeen = true; setDev('penSeen', true); if (E.penOnly === 'auto') toast('✍️ Đã nhận bút: ngón tay giờ chỉ để cuộn & phóng to'); }
  if (e.pointerType === 'touch') {
    const touches = [...E.ptrs.values()].filter(p => p.type === 'touch' && !p.ig);
    if (touches.length === 1 && !E.nav && E.zbRect && inR(x, y, E.zbRect, 6) && !E.act) { zbDragAct(e, x, y); return; }
    if (penOnlyNow()) { startNav(); return; }
    if (touches.length >= 2) {
      if (E.act && E.act.type === 'touch') { if (performance.now() - E.act.t0 < 260) cancelAct(); else endAct(e); }
      startNav(); return;
    }
    if (E.nav) return;
    beginAct(e, x, y); return;
  }
  if (e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || E.space)) { startNav(); return; }
  if (e.button > 0) return;
  if (E.act) return;
  beginAct(e, x, y);
}
function onMove(e) {
  if (!E) return;
  const p = E.ptrs.get(e.pointerId); if (!p) return;
  const [x, y] = pos(e); p.x = x; p.y = y; p.lt = performance.now();
  if (p.ru) { rulerMove(); return; }
  if (E.act && E.act.pid === e.pointerId) { E.act.move(e); return; }
  if (p.ig) return;
  if (E.nav) navMove();
}
function onUp(e) {
  if (!E) return;
  const p = E.ptrs.get(e.pointerId);
  E.ptrs.delete(e.pointerId);
  if (p && p.ru) { rulerDown(); return; }
  if (e.pointerType === 'pen') E.penUp = performance.now();
  if (E.act && E.act.pid === e.pointerId) { endAct(e); return; }
  if (p && p.ig) return;
  if (E.nav && p) navEnd(p);
}
function onCancel(e) {
  if (!E) return;
  const p0 = E.ptrs.get(e.pointerId);
  E.ptrs.delete(e.pointerId);
  if (p0 && p0.ru) { rulerDown(); return; }
  if (e.pointerType === 'pen') E.penUp = performance.now();
  if (p0 && p0.ig) return;
  if (E.act && E.act.pid === e.pointerId) { if (E.act.type === 'pen' || performance.now() - E.act.t0 > 300) endAct(e); else cancelAct(); }
  if (E.nav) { if (!E.ptrs.size) { E.nav = null; } else startNav(); }
}
function onWheel(e) {
  e.preventDefault(); stopInertia();
  const [x, y] = pos(e);
  if (e.ctrlKey || e.metaKey) zoomAt(x, y, E.z * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0075)));
  else { const k = e.deltaMode ? 30 : 1; E.ox -= (e.shiftKey ? e.deltaY : e.deltaX) * k; if (!e.shiftKey) E.oy -= e.deltaY * k; clampView(); }
  draw(); bumpScroll();
}
let scrollT = 0;
function bumpScroll() { $('.opts', E.el).classList.add('hide'); clearTimeout(scrollT); scrollT = setTimeout(() => { const o = E && $('.opts', E.el); if (o && o.innerHTML) o.classList.remove('hide'); }, 700); }

/* ---------- cuộn / phóng ---------- */
function navPts() { return [...E.ptrs.values()].filter(p => !p.ig && !p.ru && (p.type !== 'pen' || E.hand || p.nv)); }
/** đang viết bằng bút (hoặc vừa nhấc bút) → mọi chạm của tay bị bỏ qua */
function palmNow() {
  const t = performance.now();
  if ([...E.ptrs.values()].some(p => p.type === 'pen')) return true;
  if ((E.act && E.act.type === 'pen') || (E.zbAct && E.zbAct.type === 'pen')) return true;
  return t - (E.penUp || -1e9) < 600; // giữa 2 nét chữ bút nhấc lên một chút, tay vẫn tì màn
}
/** bút vừa chạm: tay đang đặt trên màn hình là lòng bàn tay → bỏ, trả khung nhìn về như cũ */
function palmOff() {
  let any = false;
  E.ptrs.forEach(p => { if (p.type === 'touch' && !p.ig && !p.ru) { p.ig = 1; any = true; } });
  if (E.rg) { const g = E.rg, R = E.ruler; E.ptrs.forEach(p => { if (p.ru) { p.ru = 0; p.ig = 1; } }); E.rg = null; if (R && performance.now() - g.t < 900) { R.x = g.rx; R.y = g.ry; R.a = g.ra; rulerPlace(); } } // lòng bàn tay đè lên thước rồi bút mới chạm → thước về chỗ cũ
  if (E.nav && any) {
    const v = E.nav.v0; if (v && performance.now() - v.t < 900) { E.z = v.z; E.ox = v.ox; E.oy = v.oy; clampView(); draw(); }
    E.nav = null; stopInertia();
  }
  if (E.act && E.act.type === 'touch') cancelAct();
}
function startNav() {
  const ps = navPts();
  if (!ps.length) { E.nav = null; return; }
  const was = E.nav, v0 = was && was.v0 ? was.v0 : { t: performance.now(), z: E.z, ox: E.ox, oy: E.oy };
  if (ps.length === 1) E.nav = { n: 1, lx: ps[0].x, ly: ps[0].y, vx: 0, vy: 0, t: performance.now(), tap2: was && was.tap2, v0 };
  else {
    const [a, b] = ps, d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const tap2 = was && was.tap2 ? was.tap2 : { t: performance.now(), moved: 0, max: 0 }; tap2.max = Math.max(tap2.max || 0, ps.length);
    E.nav = { n: 2, d0: d, z0: E.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, ox0: E.ox, oy0: E.oy, tap2, v0 };
  }
}
function navMove() {
  const n = E.nav, ps = navPts();
  if (n.n === 1 && ps.length >= 1) {
    const p = ps[0], dx = p.x - n.lx, dy = p.y - n.ly, t = performance.now(), dt = Math.max(1, t - n.t);
    E.ox += dx; E.oy += dy; n.vx = 0.8 * (dx / dt) + 0.2 * n.vx; n.vy = 0.8 * (dy / dt) + 0.2 * n.vy; n.lx = p.x; n.ly = p.y; n.t = t;
    if (n.tap2) n.tap2.moved += Math.abs(dx) + Math.abs(dy);
  } else if (n.n === 2 && ps.length >= 2) {
    const [a, b] = ps, d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const wx = (n.mx - n.ox0) / n.z0, wy = (n.my - n.oy0) / n.z0, f = fitZ();
    E.z = clamp(n.z0 * d / n.d0, f * 0.5, Math.max(f * 6, 4));
    E.ox = mx - wx * E.z; E.oy = my - wy * E.z; if (n.v0 && Math.abs(E.z - n.z0) > 0.001) n.v0.pz = 1;
    if (n.tap2) n.tap2.moved = Math.max(n.tap2.moved, Math.abs(d - n.d0) + Math.hypot(mx - n.mx, my - n.my));
  }
  clampView(); draw(); bumpScroll();
}
function navEnd(p) {
  const n = E.nav, left = navPts().length;
  if (n && n.tap2 && left === 0 && performance.now() - n.tap2.t < (n.tap2.max >= 3 ? 400 : 300) && n.tap2.moved < (n.tap2.max >= 3 ? 24 : 14) && E.tap2) {
    E.nav = null; const v = n.v0; if (v) { E.z = v.z; E.ox = v.ox; E.oy = v.oy; clampView(); draw(); }
    if (n.tap2.max >= 3) { if (E.redo.length) { doRedo(); toast('↷ Làm lại (chạm 3 ngón)'); } else toast('Không còn gì để làm lại'); }
    else { if (E.undo.length) { doUndo(); toast('↶ Hoàn tác (chạm 2 ngón)'); } else toast('Không còn gì để hoàn tác'); }
    return;
  }
  if (left === 0) {
    E.nav = null;
    if (n && n.v0 && n.v0.pz && snapFit()) return;
    if (n && n.n === 1) {
      // chạm 1 ngón không kéo (chế độ chỉ bút): mở/che băng, phát ghi âm
      if (p && Math.hypot(p.x - p.x0, p.y - p.y0) < 8 && performance.now() - p.t < 350) { tapAt(p.x, p.y); return; }
      if (performance.now() - n.t < 80) inertia(n.vx, n.vy);
    }
    return;
  }
  startNav();
}
// thu phóng xong mà gần cỡ vừa màn hình (±25%) thì tự về đúng cỡ vừa, nằm giữa: không còn trang lệch nửa vời
function snapFit() {
  const f = fitZ(), k = E.z / f; if (k < 0.8 || k > 1.25 || Math.abs(k - 1) < 0.002 && Math.abs(E.ox - E.vw / 2) < 1) return false;
  stopInertia(); cancelAnimationFrame(scT);
  const cy = E.vh / 2, wy = (cy - E.oy) / E.z, z0 = E.z, ox0 = E.ox, oy0 = E.oy, ox1 = E.vw / 2, t0 = performance.now(), D = 180;
  const oy1 = (() => { E.z = f; E.oy = cy - wy * f; E.ox = ox1; clampView(); const v = E.oy; E.z = z0; E.ox = ox0; E.oy = oy0; return v; })();
  const step = () => { if (!E) return; const q = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - q, 3); E.z = z0 + (f - z0) * e; E.ox = ox0 + (ox1 - ox0) * e; E.oy = oy0 + (oy1 - oy0) * e; if (q >= 1) clampView(); drawNow(); if (q < 1) scT = requestAnimationFrame(step); };
  scT = requestAnimationFrame(step); return true;
}
let inT = 0;
function inertia(vx, vy) {
  let last = performance.now();
  const step = () => {
    if (!E) return; const t = performance.now(), dt = t - last; last = t;
    vx *= Math.pow(0.94, dt / 16); vy *= Math.pow(0.94, dt / 16);
    E.ox += vx * dt; E.oy += vy * dt; clampView(); draw();
    if (Math.abs(vx) + Math.abs(vy) > 0.02) inT = requestAnimationFrame(step); else inT = 0;
  };
  if (Math.abs(vx) + Math.abs(vy) > 0.15) inT = requestAnimationFrame(step);
}
function stopInertia() { if (inT) cancelAnimationFrame(inT); inT = 0; }
/** kéo dời: vùng đang chọn (mọi công cụ), hoặc khung chữ gõ khi đang dùng Gõ chữ; chạm không kéo = sửa chữ */
function textItemAt(i, lx, ly) { const its = E.pages[i].items; for (let k = its.length - 1; k >= 0; k--) { const it = its[k]; if (it.t !== 'x' || it.g) continue; const b = inkBox(it); if (lx >= b[0] - 4 && lx <= b[2] + 4 && ly >= b[1] - 4 && ly <= b[3] + 4) return it; } return null; }
function grabAt(e, x, y) {
  if (E.ptrs.size !== 1 || E.editing) return false;
  if (E.sel && E.tool !== 'lasso') {
    const hd = E.hdl; E.hdl = null;
    const inTb = !hd && e.pointerType === 'pen' && E.tool !== 'text' && selItems().some(q => q.tbm); // bút chạm trong bảng = viết vào ô, không kéo bảng
    if (!inTb && !hd && partSel() && insideSel(x, y)) { holdAct(e); return true; } // chọn 1 phần câu: chạm lên chữ đang chọn không kéo cả đoạn
    if (!inTb && (hd || insideSel(x, y))) { selDrag(e, x, y, hd); afterGrab(null); return true; }
    E.clrIds = E.sel.ids; clearSel(); E.clrAt = performance.now(); return false; // chạm ra ngoài vùng chọn: chỉ bỏ chọn, không nhặt/kéo khung chữ bên dưới
  }
  if (E.tool !== 'text' || E.hand) return false;
  const [wx, wy] = toWorld(x, y), i = pageAt(wx, wy); if (i < 0) return false;
  const [lx, ly] = local(i, wx, wy), it = textItemAt(i, lx, ly); if (!it) return false;
  E.sel = { pi: i, ids: new Set([it.id]) }; selDrag(e, x, y); afterGrab([i, it]);
  return true;
}
function afterGrab(tx) {
  const a = E.act, up0 = a.up;
  a.up = ev => {
    const m = E.sel && E.sel.moving, moved = m && (Math.abs(m.dx) + Math.abs(m.dy) >= 0.3 || Math.abs(m.k - 1) >= 0.005);
    up0(ev);
    if (tx) { clearSel(); if (!moved) editText(tx[0], tx[1], false); }
  };
}
/* ---------- chạm để chọn đồ vật (bảng, sơ đồ, sticker, ảnh, chữ) ---------- */
const isTool3 = it => it.t === 's' && it.sp === 1 && it.v === 4 && it.sh === 1 && it.k === 'ball';
const MM_ST = { cloud: 0, pill: 1, bracket: 2, note: 3 };
function groupBox(i, gp) { let b = null; for (const it of E.pages[i].items) if (it.gp === gp) { const q = bbox(it); b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q.slice(); } return b; }
/** bảng / sơ đồ chèn trước bản sửa chưa có nhóm: gom lại theo chỗ chạm nhau */
function legacyGroup(i) {
  const p = E.pages[i], its = p.items, cand = its.filter(it => !it.gp && (isTool3(it) || (it.t === 'k' && it.lb && it.st in MM_ST))); if (!cand.some(isTool3)) return;
  const bx = cand.map(it => { const b = bbox(it); return [b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5]; }), par = cand.map((_, k) => k);
  const f = k => par[k] === k ? k : (par[k] = f(par[k]));
  for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) {
    if (cand[a].t === 'k' && cand[b].t === 'k') continue; // 2 nhãn chỉ nối qua nét
    const A = bx[a], B = bx[b]; if (A[0] <= B[2] && B[0] <= A[2] && A[1] <= B[3] && B[1] <= A[3]) par[f(a)] = f(b);
  }
  const groups = new Map(); cand.forEach((it, k) => { const r = f(k); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(it); });
  let ch = false;
  groups.forEach(g => {
    if (!g.some(isTool3) || g.length < 3) return;
    const gp = uid(); g.forEach(it => { it.gp = gp; }); ch = true;
    const labs = g.filter(it => it.t === 'k');
    if (!labs.length) { // bảng: đếm đường ngang / dọc
      const ln = g.filter(it => it.P.length === 6), hz = ln.filter(it => Math.abs(it.P[1] - it.P[4]) < 1).length, vt = ln.length - hz;
      if (hz > 1 && vt > 1) g[0].tbm = { r: hz - 1, c: vt - 1, h: g.some(it => it.fl) ? 1 : 0 };
      return;
    }
    // sơ đồ: dựng lại dàn ý từ nét nối (đầu nét ở mép phải nhãn cha, cuối nét ở mép trái nhãn con)
    const near = (x, y, side) => { let best = null, bd = 14; labs.forEach(l => { const ex = side ? l.x + l.w : l.x, d = Math.hypot(ex - x, Math.max(0, Math.abs(y - (l.y + l.h / 2)) - l.h / 2)); if (d < bd) { bd = d; best = l; } }); return best; };
    const kids = new Map(), hasPar = new Set();
    g.filter(isTool3).forEach(c => { const P = c.P, a = near(P[0], P[1], 1), b = near(P[P.length - 3], P[P.length - 2], 0); if (a && b && a !== b) { if (!kids.has(a)) kids.set(a, []); kids.get(a).push(b); hasPar.add(b); } });
    const root = labs.filter(l => !hasPar.has(l)).sort((a, b) => MM_ST[a.st] - MM_ST[b.st])[0]; if (!root) return;
    const out = [], seen = new Set(), walk = (l, d) => { if (seen.has(l)) return; seen.add(l); out.push('  '.repeat(d) + l.lb); (kids.get(l) || []).sort((a, b) => a.y - b.y).forEach(c => walk(c, d + 1)); };
    walk(root, 0); if (seen.size === labs.length) root.mms = out.join('\n');
  });
  if (ch) markDirty(p);
}
function objAt(i, lx, ly, pen) {
  const its = E.pages[i].items, inB = b => lx >= b[0] - 4 && lx <= b[2] + 4 && ly >= b[1] - 4 && ly <= b[3] + 4;
  if (its.some(it => !it.gp && isTool3(it))) legacyGroup(i);
  for (let k = its.length - 1; k >= 0; k--) {
    const it = its[k]; if (it.g || it.t === 's' || it.t === 'tp' || it.t === 'au' || it.t === 'ln') continue;
    if (pen && !(it.gp && it.t === 'k')) continue; // bút: chỉ nhãn sơ đồ (chạm bút trên sticker có khi là chấm câu)
    if (it.t === 'x' && E.tool === 'text') continue; // Gõ chữ: chạm chữ là sửa chữ
    if (inB(it.t === 'x' ? inkBox(it) : bbox(it))) return it;
  }
  if (pen || E.tool === 'text') return null; // Gõ chữ: chạm trong bảng là gõ vào ô
  const seen = new Set();
  for (let k = its.length - 1; k >= 0; k--) { const it = its[k]; if (!it.gp || seen.has(it.gp)) continue; seen.add(it.gp); const b = groupBox(i, it.gp); if (b && inB(b)) return it; }
  return null;
}
function pickObj(i, it) {
  let ids = [it.id];
  if (it.gp) { // cả khối + chữ viết nằm trong bảng / sơ đồ đi theo
    const b = groupBox(i, it.gp), its = E.pages[i].items;
    ids = its.filter(x => x.gp === it.gp || (!x.gp && !x.g && x.t !== 'tp' && (q => q[0] >= b[0] - 2 && q[1] >= b[1] - 2 && q[2] <= b[2] + 2 && q[3] <= b[3] + 2)(bbox(x)))).map(x => x.id);
  }
  setSel(i, ids); return true;
}
function partSel() { return !!(E.sel && E.sel.pbox && Object.keys(E.sel.pbox).length); }
function holdAct(e) { E.act = { pid: e.pointerId, type: e.pointerType, t0: performance.now(), move() {}, up() {} }; }
// chạm vừa bỏ vùng chọn cũ → trả về các món đã chọn (chạm trúng chúng thì chỉ bỏ chọn, không chọn lại cả đoạn)
function justCleared() { const t = E.clrAt, ids = E.clrIds; E.clrAt = 0; E.clrIds = null; return t && performance.now() - t < 1500 ? (ids || new Set()) : null; }
function regp(news) { const m = {}; news.forEach(x => { if (x.gp) x.gp = m[x.gp] || (m[x.gp] = uid()); }); return news; }
function tapAt(x, y) {
  const [wx, wy] = toWorld(x, y);
  if (E.addRect && x >= E.addRect[0] && x <= E.addRect[0] + E.addRect[2] && y >= E.addRect[1] && y <= E.addRect[1] + E.addRect[3]) { addChooser(E.pages.length - 1, true); return true; }
  const i = pageAt(wx, wy); if (i < 0) return false;
  const [lx, ly] = local(i, wx, wy), it = hitInteractive(i, lx, ly);
  const jc = it ? null : justCleared();
  if (!it && !E.zb) { const o = objAt(i, lx, ly, false); if (o && jc && jc.has(o.id)) return true; if (o) return pickObj(i, o); if (jc) return true; if (E.sel && E.tool !== 'lasso') { clearSel(); return true; } } // chạm vào bảng / sơ đồ / sticker / ảnh / chữ → chọn để kéo dời
  if (!it && E.tool === 'text' && !E.hand) { if (!writingNow()) textAt(i, lx, ly); return true; } // đang viết tay mà lỡ chạm ngón tay: bỏ qua, không mở khung gõ // chế độ chỉ bút: chạm ngón tay vẫn mở khung gõ chữ
  if (!it) { if (E.zb) { const p = E.pages[i]; E.zb.pi = i; moveZb(lx - E.zb.w * 0.15, ly - (E.zb.h || 60) / 2, true); return true; } return false; }
  if (it.t === 'tp') { const n = Object.assign({}, it, { o: !it.o }); replaceItems(i, [it], [n], true); }
  else if (it.t === 'au') playAudio(it);
  else if (it.t === 'ln') goPageId(it.to);
  return true;
}
function hitInteractive(i, lx, ly) {
  const items = E.pages[i].items;
  for (let k = items.length - 1; k >= 0; k--) {
    const it = items[k];
    if (it.t === 'au') { if (lx >= it.x && lx <= it.x + AU_W && ly >= it.y && ly <= it.y + AU_H) return it; }
    else if (it.t === 'tp') { const { segDist } = INK; if (segDist(lx, ly, it.x1, it.y1, it.x2, it.y2) <= it.w / 2 + 2) return it; }
    else if (it.t === 'ln') { if (lx >= it.x - 2 && lx <= it.x + it.w + 2 && ly >= it.y - 2 && ly <= it.y + it.h + 2) return it; }
  }
  return null;
}
import * as INK from './ink.js';

/* ===================================================================== */
/*                               CÔNG CỤ                                  */
/* ===================================================================== */
function beginAct(e, x, y) {
  const [wx, wy] = toWorld(x, y);
  // ô "thêm trang"
  if (E.addRect && x >= E.addRect[0] && x <= E.addRect[0] + E.addRect[2] && y >= E.addRect[1] && y <= E.addRect[1] + E.addRect[3]) {
    E.act = { pid: e.pointerId, type: e.pointerType, t0: performance.now(), move() {}, up() { addChooser(E.pages.length - 1, true); } }; return;
  }
  if (E.zbRect && inR(x, y, E.zbRect, 6)) { zbDragAct(e, x, y); return; }
  let i = pageAt(wx, wy, E.tool === 'lasso' ? 30 : 0);
  if (E.tool === 'lasso' && E.sel) { // đang có vùng chọn: kéo / co giãn
    const hd = E.hdl; E.hdl = null;
    if (!hd && partSel() && insideSel(x, y)) { holdAct(e); return; } // chọn 1 phần câu: chạm lên chữ đang chọn không kéo cả đoạn
    if (hd || insideSel(x, y)) { selDrag(e, x, y, hd); return; }
    E.clrIds = E.sel.ids; clearSel(); E.clrAt = performance.now();
  }
  if (i < 0) { // ngoài trang: kéo để cuộn
    if (e.pointerType !== 'touch') { E.act = null; startNavFromAct(e, x, y); }
    else { E.act = null; startNav(); }
    return;
  }
  const [lx, ly] = local(i, wx, wy);
  const T = E.tool, base = { pid: e.pointerId, type: e.pointerType, t0: performance.now(), pi: i, x0: x, y0: y };
  if (T === 'pen' || T === 'hl' || T === 'shape') E.act = Object.assign(base, inkAct(e, i, lx, ly));
  else if (T === 'eraser') E.act = Object.assign(base, eraseAct(i), { isEr: 1 });
  else if (T === 'lasso') E.act = Object.assign(base, lassoAct(i, lx, ly));
  else if (T === 'text') E.act = Object.assign(base, hwTextAct(e, i, lx, ly));
  else if (T === 'tape') E.act = Object.assign(base, tapeAct(i, lx, ly));
  else if (T === 'laser') E.act = Object.assign(base, laserAct(x, y));
  if (E.act) E.act.move(e);
}
function startNavFromAct(e, x, y) { // chuột kéo ngoài trang = cuộn
  E.ptrs.set(e.pointerId, { x, y, x0: x, y0: y, type: e.pointerType === 'pen' ? 'pen' : 'mouse', nv: 1, t: performance.now() }); // giữ loại 'pen': tay tì màn lúc bút chạm ngoài trang vẫn bị bỏ qua (trước đây thành 2 ngón → thu phóng lung tung)
  E.nav = { n: 1, lx: x, ly: y, vx: 0, vy: 0, t: performance.now() };
}
function endAct(e) { const a = E.act; E.act = null; if (a) a.up(e); if (a && a.isEr && E.tool === 'eraser' && E.T.eraser.back) setTool(E.lastInk || 'pen'); }
function cancelAct() { const a = E.act; E.act = null; if (a && a.cancel) a.cancel(); clearLive(); }
function evs(e) { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : null; return l && l.length ? l : [e]; }

/* ---------- bút / dạ quang / hình ---------- */
/* đo khung hình chậm lúc đang viết (chỉ để tìm nguyên nhân khựng; lưu 40 lần gần nhất vào sm.perf, đồng bộ ☁) */
const BG = window.__smBg = window.__smBg || {};
let monRaf = 0, monLast = 0, monUntil = 0, perfBuf = null, perfT = 0;
function monStart() {
  monUntil = performance.now() + 1500; if (monRaf) return;
  monLast = 0; const loop = t => {
    if (monLast && t - monLast > 45 && E) {
      const fl = Object.keys(BG).filter(k => t - BG[k] < t - monLast + 30).join(''), p = E.pages[curPage()];
      if (!perfBuf) { try { perfBuf = JSON.parse(localStorage.getItem('sm.perf') || '[]'); } catch (x) { perfBuf = []; } }
      perfBuf.push([Date.now(), Math.round(t - monLast), p ? p.items.length : 0, E.pages.length, fl, E.act ? 1 : 0]); if (perfBuf.length > 40) perfBuf.splice(0, perfBuf.length - 40);
      clearTimeout(perfT); perfT = setTimeout(() => { try { localStorage.setItem('sm.perf', JSON.stringify(perfBuf)); } catch (x) {} }, 4000);
    }
    monLast = t; monRaf = t < monUntil || (E && E.act) ? requestAnimationFrame(loop) : 0;
  };
  monRaf = requestAnimationFrame(loop);
}
function inkAct(e, i, lx0, ly0, M) {
  monStart();
  const T = E.tool, c = T === 'pen' ? E.T.pen : T === 'hl' ? E.T.hl : E.T.shape;
  const real = e.pointerType === 'pen';
  const it = { id: uid(), t: 's', k: T === 'hl' ? 'hl' : T === 'shape' ? 'ball' : c.k, c: c.cols[c.ci], w: c.ws[c.wi], P: [], live: true, v: 4 };
  if (!real && it.k !== 'hl') it.sp = 1;
  if (T === 'pen') { const pc = c.pk && c.pk[c.k]; if (pc && pc.th != null) it.th = pc.th; if (pc && pc.tp != null) it.tp = pc.tp; }
  if (T === 'shape') { it.sh = 1; it.sp = 1; }
  if (T === 'hl' && c.line) it.sq = 1;
  const p = E.pages[i];
  let holdT = 0, snapped = false, lastMove = performance.now(), sx = 0, sy = 0, rs = (M || T === 'shape') ? null : undefined;
  const T0 = performance.now(), [X0, Y0] = pos(e); sx = X0; sy = Y0;
  let ended = false;
  const done = () => { if (M) M.clear(); else clearLive(); };
  const minD = 0.45 / (M ? M.s : E.z);
  function add(ev) {
    let lx, ly; if (M) [lx, ly] = M.pt(ev); else { let [x, y] = pos(ev); if (rs === undefined) rs = rulerSnapStart(x, y, it.w * E.z); if (rs) [x, y] = rulerProject(rs, x, y); const [wx, wy] = toWorld(x, y); [lx, ly] = local(i, wx, wy); }
    const raw = real ? ev.pressure : 0.5, pr = raw > 0.02 ? clamp(raw, 0.08, 1) : (it.P.length ? it.P[it.P.length - 1] : 0.5);
    const P = it.P, n = P.length;
    if (n && Math.hypot(P[n - 3] - lx, P[n - 2] - ly) < minD) { P[n - 1] = Math.max(P[n - 1], pr); return false; }
    if (T === 'hl' && c.line && n >= 3) { P.length = 3; }
    P.push(+lx.toFixed(2), +ly.toFixed(2), +pr.toFixed(2));
    return true;
  }
  function paint() {
    const ctx = M ? M.ctx : E.lctx; if (M) M.clear(); else clearLive();
    ctx.save(); if (M) M.tf(ctx); else pageTf(ctx, i); ctx.beginPath(); ctx.rect(0, 0, p.w, p.h); ctx.clip();
    forget(it); drawStroke(ctx, it, p.paper === 'dark'); ctx.restore();
  }
  function arm() {
    clearTimeout(holdT);
    if (T === 'shape' || snapped || rs) return;
    holdT = setTimeout(() => { // giữ yên bút → nắn thành hình / thẳng
      if (!E || ended || it.P.length < 9) return;
      if (T === 'hl') { const P = it.P; it.P = [P[0], P[1], P[2], P[P.length - 3], P[P.length - 2], P[P.length - 1]]; it.sq = 1; snapped = true; paint(); return; }
      const r = recognize(it.P); if (r) { it.P = r; it.sh = 1; snapped = true; paint(); if (navigator.vibrate) navigator.vibrate(8); }
    }, 600);
  }
  let praf = 0, pred = [];
  function predOf(ev) {
    if (!real || T !== 'pen' || M || !ev.getPredictedEvents) return [];
    const out = [], l = ev.getPredictedEvents().slice(0, 1), P = it.P;
    l.forEach(x => { const [px, py] = pos(x), [wx, wy] = toWorld(px, py), [lx, ly] = local(i, wx, wy); out.push(+lx.toFixed(2), +ly.toFixed(2), P[P.length - 1]); });
    return out;
  }
  const act = {
    move(ev) {
      if (snapped) return;
      let ch = false; evs(ev).forEach(x => { if (add(x)) ch = true; });
      const [x, y] = pos(ev);
      if (Math.hypot(x - sx, y - sy) > 4) { sx = x; sy = y; lastMove = performance.now(); arm(); }
      // vẽ tối đa 1 lần mỗi khung hình (bút iPad báo 240 lần/giây: vẽ lại cả nét mỗi lần báo làm khựng, nhất là nét dài);
      // thêm 1 điểm "đoán trước" của bút để mực theo kịp đầu bút
      if (ch) { pred = predOf(ev); if (!praf) praf = requestAnimationFrame(() => { praf = 0; if (ended || snapped) return; const P = it.P, n = P.length; if (pred.length) P.push(...pred); paint(); P.length = n; }); }
    },
    up() {
      clearTimeout(holdT); void lastMove; ended = true; if (praf) { cancelAnimationFrame(praf); praf = 0; }
      const P = it.P, moved = Math.hypot(X0 - sx, Y0 - sy);
      const isTap = !M && performance.now() - T0 < 260 && P.length <= 9 && moved < 6;
      if (isTap && (tapAtLocal(i, P[0], P[1]) || false)) { done(); return; }
      if (T === 'shape' && !snapped) { const r = recognize(P); if (r) { it.P = r; it.sh = 1; } }
      if (!P.length) { done(); return; }
      // tô xoắn lên nét sai → xoá luôn cả nét bị tô (kiểu GoodNotes)
      if (T === 'pen' && !snapped && E.T.pen.scr !== false) { const tg = scribbleTargets(p, P); if (tg) { done(); replaceItems(i, tg, [], true); if (navigator.vibrate) navigator.vibrate(10); return; } }
      // bút nảy lúc nhấc lên (iPad hay báo thêm 1 cú chạm rất ngắn ngay cuối nét vừa viết) → thành 1 dấu chấm dư ở đuôi nét: bỏ đi
      const lp = E.lastPen, len = (() => { let L = 0; for (let k = 3; k < P.length; k += 3) L += Math.hypot(P[k] - P[k - 3], P[k + 1] - P[k - 2]); return L; })();
      if (real && T === 'pen' && lp && lp.i === i && T0 - lp.t < 160 && len < it.w * 2.5 && Math.hypot(P[0] - lp.x, P[1] - lp.y) < Math.max(4, it.w * 2.5)) { done(); return; }
      if (real && T === 'pen' && P.length >= 3) E.lastPen = { i, t: performance.now(), x: P[P.length - 3], y: P[P.length - 2] };
      delete it.live; forget(it);
      commitAdd(i, [it]); if (M) { done(); draw(); } else { paintItemNow(i, it); clearLive(); }
      return it;
    },
    cancel() { clearTimeout(holdT); ended = true; if (praf) { cancelAnimationFrame(praf); praf = 0; } }
  };
  return act;
}
function tapAtLocal(i, lx, ly) {
  const it = hitInteractive(i, lx, ly);
  if (!it) { const o = objAt(i, lx, ly, true); if (o) return pickObj(i, o); return false; }
  if (it.t === 'tp') { const n = Object.assign({}, it, { o: !it.o }); replaceItems(i, [it], [n], true); }
  else if (it.t === 'au') playAudio(it);
  else if (it.t === 'ln') goPageId(it.to);
  return true;
}

/* ---------- tô xoắn để xoá ---------- */
// nét vừa vẽ có phải kiểu "tô xoắn / gạch qua lại" không? nếu phải và đè lên nét cũ → trả về các nét cần xoá
function scribbleTargets(p, P) {
  const n = P.length / 3; if (n < 12) return null;
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (let k = 0; k < P.length; k += 3) { const x = P[k], y = P[k + 1]; if (x < x1) x1 = x; if (x > x2) x2 = x; if (y < y1) y1 = y; if (y > y2) y2 = y; }
  const D = Math.hypot(x2 - x1, y2 - y1); if (D < 6) return null;
  // lấy mẫu đều để đo độ "rối"
  const st = Math.max(0.8, D / 50), R = [[P[0], P[1]]]; let L = 0;
  for (let k = 3; k < P.length; k += 3) { const a = R[R.length - 1], d = Math.hypot(P[k] - a[0], P[k + 1] - a[1]); if (d >= st) { R.push([P[k], P[k + 1]]); L += d; } }
  if (R.length < 10 || L / D < 3.2) return null;
  let turn = 0, rev = 0;
  for (let k = 2; k < R.length; k++) {
    const ax = R[k - 1][0] - R[k - 2][0], ay = R[k - 1][1] - R[k - 2][1], bx = R[k][0] - R[k - 1][0], by = R[k][1] - R[k - 1][1];
    const ang = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)); turn += ang; if (ang > 2.1) rev++;
  }
  if (rev < 3 && turn < Math.PI * 5) return null;
  // ô lưới các điểm của nét tô để dò nét cũ bị đè
  const cs = Math.max(3, D / 25), grid = new Set(), key = (x, y) => Math.floor(x / cs) + ',' + Math.floor(y / cs);
  for (let k = 0; k < P.length; k += 3) grid.add(key(P[k], P[k + 1]));
  const near = (x, y) => { const gx = Math.floor(x / cs), gy = Math.floor(y / cs); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (grid.has((gx + dx) + ',' + (gy + dy))) return true; return false; };
  const pad = cs, out = [];
  for (const it of p.items) {
    if (it.t !== 's' || !it.P || !it.P.length) continue;
    const Q = it.P; let inside = 0, hit = 0, m = 0;
    for (let k = 0; k < Q.length; k += 3) { m++; const x = Q[k], y = Q[k + 1]; if (x >= x1 - pad && x <= x2 + pad && y >= y1 - pad && y <= y2 + pad) { inside++; if (near(x, y)) hit++; } }
    if (m && inside / m >= 0.6 && hit / m >= 0.35) out.push(it);
  }
  return out.length ? out : null;
}

/* ---------- tẩy ---------- */
function eraseAct(i, M) {
  const c = E.T.eraser, p = E.pages[i], before = p.items.slice();
  let changed = false;
  const zz = () => M ? M.s : E.z, r = () => c.ws[c.wi] / 2 / Math.min(zz(), 2.5) * 1.6;
  function at(ev) {
    let lx, ly, x, y; if (M) { [lx, ly] = M.pt(ev); [x, y] = M.sp(ev); } else { [x, y] = pos(ev); const [wx, wy] = toWorld(x, y); [lx, ly] = local(i, wx, wy); }
    const rad = r();
    const out = [];
    for (const it of p.items) {
      if (it.t === 'tp' && (c.hlOnly || it.g)) { out.push(it); continue; } // băng che của giấy từ vựng: tẩy không gỡ
      if (it.t === 'tp') { if (INK.segDist(lx, ly, it.x1, it.y1, it.x2, it.y2) <= it.w / 2 + rad) { changed = true; continue; } out.push(it); continue; } // băng che: tẩy chạm vào là gỡ cả băng
      if (it.t !== 's' || (c.hlOnly && it.k !== 'hl')) { out.push(it); continue; }
      const b = bbox(it);
      if (lx < b[0] - rad || lx > b[2] + rad || ly < b[1] - rad || ly > b[3] + rad) { out.push(it); continue; }
      if (c.mode === 'stroke' || it.sh || it.k === 'hl') { if (strokeHit(it, lx, ly, rad)) { changed = true; continue; } out.push(it); continue; }
      const parts = eraseSplit(it, lx, ly, rad);
      if (!parts) { out.push(it); continue; }
      changed = true;
      parts.forEach(P => { const n = Object.assign({}, it, { id: uid(), P }); delete n._z; out.push(n); });
    }
    if (out.length !== p.items.length || changed) { p.items = out; draw(); }
    // vòng tẩy
    if (M) M.clear(); else clearLive(); const ctx = M ? M.ctx : E.lctx; ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0);
    ctx.beginPath(); ctx.arc(x, y, Math.max(6, rad * zz()), 0, 7); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); ctx.strokeStyle = 'rgba(80,90,120,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  return {
    move(ev) { evs(ev).forEach(at); },
    up() { if (M) M.clear(); else clearLive(); if (changed) { pushUndo({ pg: p.id, before, after: p.items.slice() }); markDirty(p); } }
  };
}
async function clearPage() {
  const i = curPage(), p = E.pages[i];
  if (!p.items.length) { toast('Trang này đang trống'); return; }
  // giấy từ vựng: chỉ xoá chữ mình viết, giữ từ đã tạo và dán lại băng che
  const voc = /^Từ vựng/.test(p.name || '') || p.items.some(it => it.so || it.t === 'tp'); // trang có băng che = trang học che chữ: giữ chữ gõ + băng, chỉ xoá chữ viết tay
  // băng che (keo) luôn giữ lại và dán che lại, trang nào cũng vậy
  const keep = it => it.g || it.t === 'tp' || (voc && it.t === 'x');
  const del = p.items.filter(it => !keep(it)), reopen = p.items.filter(it => it.t === 'tp' && it.o);
  if (!del.length && !reopen.length) { toast('Không có gì để xoá'); return; }
  // xoá nhanh, không hỏi; lỡ tay thì bấm Hoàn tác ngay trên thông báo
  // giữ nguyên thứ tự: băng che lại đúng chỗ cũ (trước đây chèn hết vào một chỗ → chữ bị vẽ đè lên băng, như mất keo)
  const gone = new Set(del.map(x => x.id)), shut = new Set(reopen.map(x => x.id)), before = p.items.slice();
  p.items = p.items.filter(it => !gone.has(it.id)).map(it => shut.has(it.id) ? Object.assign({}, it, { o: false }) : it);
  pushUndo({ pg: p.id, before, after: p.items.slice() }); markDirty(p); draw();
  toast('🧽 Đã xoá nội dung trang ' + (i + 1), 'Hoàn tác', () => E && doUndo());
}

/* ---------- lasso ---------- */
function lassoAct(i) {
  const poly = [], p = E.pages[i];
  return {
    move(ev) {
      evs(ev).forEach(x => { const [sx, sy] = pos(x), [wx, wy] = toWorld(sx, sy), [lx, ly] = local(i, wx, wy); poly.push(lx, ly); });
      clearLive(); const ctx = E.lctx; ctx.save(); pageTf(ctx, i);
      ctx.beginPath(); for (let k = 0; k < poly.length; k += 2) k ? ctx.lineTo(poly[k], poly[k + 1]) : ctx.moveTo(poly[k], poly[k + 1]);
      ctx.closePath(); ctx.fillStyle = 'rgba(79,123,234,.07)'; ctx.fill();
      ctx.setLineDash([5 / E.z, 4 / E.z]); ctx.lineWidth = 1.6 / E.z; ctx.strokeStyle = '#4F7BEA'; ctx.stroke(); ctx.restore();
    },
    up() {
      clearLive();
      // khoanh nhanh (máy chậm chỉ báo vài điểm) vẫn là khoanh, không phải chạm: xét độ rộng nét khoanh chứ không đếm điểm
      let ex = 0; for (let k = 2; k < poly.length; k += 2) ex = Math.max(ex, Math.abs(poly[k] - poly[0]), Math.abs(poly[k + 1] - poly[1]));
      if (poly.length >= 4 && ex * E.z >= 12 && poly.length < 12) { // ít điểm quá thì lấy khung bao quanh các điểm làm vùng khoanh
        let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
        for (let k = 0; k < poly.length; k += 2) { x1 = Math.min(x1, poly[k]); x2 = Math.max(x2, poly[k]); y1 = Math.min(y1, poly[k + 1]); y2 = Math.max(y2, poly[k + 1]); }
        poly.length = 0; poly.push(x1, y1, x2, y1, x2, y2, x1, y2);
      }
      if (poly.length < 8 || ex * E.z < 12) { // chạm: chọn đồ vật dưới ngón tay
        const lx = poly[0], ly = poly[1]; if (lx == null) return;
        const jc = justCleared();
        const ft = p.items.slice().reverse().find(it => fixTp(it) && INK.segDist(lx, ly, it.x1, it.y1, it.x2, it.y2) <= it.w / 2 + 2);
        if (ft) { replaceItems(i, [ft], [Object.assign({}, ft, { o: !ft.o })], true); return; } // băng che đáp án: chạm chỉ mở / đóng, không chọn để kéo
        for (let k = p.items.length - 1; k >= 0; k--) { const it = p.items[k], b = bbox(it); if (fixTp(it) || underTp(p, it)) continue; if (it.t !== 's' && lx >= b[0] && lx <= b[2] && ly >= b[1] && ly <= b[3]) { if (jc && jc.has(it.id)) return; setSel(i, [it.id]); return; } } // chạm vào chữ vừa bỏ chọn: chỉ bỏ chọn thôi
        return;
      }
      const ids = [], part = {}, pbox = {};
      for (const it of p.items) {
        if (fixTp(it) || underTp(p, it)) continue; // băng che đáp án (Luyện dịch…) đứng yên; chữ đáp án còn che thì không khoanh dính
        if (it.t === 'x' && it.v) { const r = charsIn(it, poly); if (r.txt) { ids.push(it.id); if (!r.all) { part[it.id] = r.txt; if (r.box) pbox[it.id] = r.box; } } }
        else if (it.t === 's') {
          const P = it.P; let inn = 0, n = 0;
          for (let k = 0; k < P.length; k += 3) { n++; if (pointInPoly(P[k], P[k + 1], poly)) inn++; }
          if (n && inn / n >= 0.55) ids.push(it.id);
        } else { const b = inkBox(it); if (pointInPoly((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, poly)) ids.push(it.id); }
      }
      if (ids.length) { setSel(i, ids, poly); E.sel.part = part; E.sel.pbox = pbox; placeSel(); } // khung chọn chỉ ôm đúng chữ đã khoanh, không cả câu
    }
  };
}
/** băng che đáp án có sẵn trong sổ (g/so): cố định, khoanh chọn không dính */
function fixTp(it) { return it.t === 'tp' && !!(it.g || it.so); }
/** ô chữ đang nằm dưới một băng che cố định còn đóng (đáp án chưa mở) */
function underTp(p, it) {
  if (it.t !== 'x') return false;
  const b = bbox(it), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  return p.items.some(t => fixTp(t) && !t.o && INK.segDist(cx, cy, t.x1, t.y1, t.x2, t.y2) <= t.w / 2 + 2);
}
/** những chữ của ô chữ nằm trong vùng khoanh (theo tâm từng chữ); all = khoanh trọn cả ô */
function charsIn(it, poly) {
  if (!mcx) mcx = document.createElement('canvas').getContext('2d');
  mcx.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it);
  const lh = it.s * 1.35; let txt = '', all = true, prevLine = -1, bx = null;
  textLines(it).forEach((l, li) => {
    const lw = mcx.measureText(l).width, x0 = it.al === 'c' ? it.x + (it.w - lw) / 2 : it.al === 'r' ? it.x + it.w - lw : it.x, cy = it.y + li * lh + lh / 2;
    let seg = '', w0 = 0;
    for (const ch of l) {
      seg += ch; const w1 = mcx.measureText(seg).width;
      if (pointInPoly(x0 + (w0 + w1) / 2, cy, poly)) {
        if (prevLine >= 0 && prevLine !== li && /[A-Za-zÀ-ỹ0-9]$/.test(txt) && /[A-Za-zÀ-ỹ0-9]/.test(ch)) txt += ' ';
        txt += ch; prevLine = li;
        if (ch.trim()) { const q = [x0 + w0, it.y + li * lh, x0 + w1, it.y + (li + 1) * lh]; bx = bx ? [Math.min(bx[0], q[0]), Math.min(bx[1], q[1]), Math.max(bx[2], q[2]), Math.max(bx[3], q[3])] : q; }
      } else if (ch.trim()) all = false;
      w0 = w1;
    }
  });
  return { txt: txt.trim(), all, box: bx };
}
/** khung phần chữ thật sự (ô chữ có thể rộng hơn chữ nhiều, nhất là giấy học từ vựng) */
function inkBox(it) {
  const b = bbox(it); if (it.t !== 'x' || !it.v) return b;
  const tw = Math.min(b[2] - b[0], Math.max(...String(it.v).split('\n').map(v => textW(Object.assign({}, it, { v })))));
  const x0 = it.al === 'c' ? it.x + (it.w - tw) / 2 : it.al === 'r' ? it.x + it.w - tw : it.x;
  return [x0, b[1], x0 + tw, b[3]];
}
function selItems() { return E.sel ? E.pages[E.sel.pi].items.filter(it => E.sel.ids.has(it.id)) : []; }
function selBox() {
  const its = selItems(); if (!its.length) return null;
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const pb = E.sel.pbox || {};
  its.forEach(it => { const q = pb[it.id] || bbox(it); b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; });
  return b;
}
function setSel(i, ids, poly) { E.sel = { pi: i, ids: new Set(ids), poly }; draw(); showSelMenu(); }
export function clearSel() { if (!E || !E.sel) return; E.sel = null; $('#selbox', E.el).hidden = true; const m = $('.selmenu', E.el); if (m) m.remove(); draw(); }
function selScreen() {
  const b = selBox(); if (!b) return null;
  const L = E.lay[E.sel.pi], z = E.z, s = E.sel.moving;
  let [x1, y1, x2, y2] = b;
  if (s) { const f = (x, y) => [s.ax + (x - s.ax) * s.k + s.dx, s.ay + (y - s.ay) * s.k + s.dy]; [x1, y1] = f(x1, y1); [x2, y2] = f(x2, y2); }
  return [E.ox + (L.x + x1) * z, E.oy + (L.y + y1) * z, E.ox + (L.x + x2) * z, E.oy + (L.y + y2) * z];
}
function placeSel() {
  const bx = $('#selbox', E.el); if (!E.sel) { bx.hidden = true; return; }
  const r = selScreen(); if (!r) { clearSel(); return; }
  const pad = 6; bx.hidden = false; bx.classList.toggle('part', !!(E.sel.pbox && Object.keys(E.sel.pbox).length)); // khoanh 1 phần câu: tô đúng chữ đó, không hiện nút kéo giãn
  Object.assign(bx.style, { left: (r[0] - pad) + 'px', top: (r[1] - pad) + 'px', width: (r[2] - r[0] + pad * 2) + 'px', height: (r[3] - r[1] + pad * 2) + 'px' });
  const m = $('.selmenu', E.el);
  if (m) {
    const rl = $('.lrail', E.el) || document.querySelector('.lrail'), rr = rl && rl.offsetParent ? rl.getBoundingClientRect().right - E.el.getBoundingClientRect().left + 4 : 8; // không nằm dưới cột công cụ trái
    m.style.maxWidth = (E.vw - Math.max(8, rr) - 8) + 'px';
    const top = topOff(), mh = m.offsetHeight || 50, mw = m.offsetWidth || 300;
    let y = r[1] - pad - mh - 10; if (y < top + 50) y = r[3] + pad + 12;
    if (y + mh > E.vh - 8) y = Math.max(top + 50, (r[1] + r[3]) / 2 - mh / 2);
    m.style.left = clamp((r[0] + r[2]) / 2 - mw / 2, Math.max(8, rr), E.vw - mw - 8) + 'px'; m.style.top = y + 'px';
    m.style.display = E.sel.moving ? 'none' : '';
  }
}
function insideSel(x, y) { const r = selScreen(); return r && x >= r[0] - 8 && x <= r[2] + 8 && y >= r[1] - 8 && y <= r[3] + 8; }
function bindSel() {
  $$('#selbox .hd', E.el).forEach(hd => hd.addEventListener('pointerdown', e => { E.hdl = hd.dataset.h; onDown(Object.assign(e, {})); e.stopPropagation(); }));
}
function selDrag(e, x, y, hd) {
  const b = selBox(), i = E.sel.pi, L = E.lay[i];
  let ax = 0, ay = 0, cx0 = 0, cy0 = 0;
  if (hd) { // điểm neo = góc đối diện
    ax = hd.includes('w') ? b[2] : b[0]; ay = hd.includes('n') ? b[3] : b[1];
    cx0 = hd.includes('w') ? b[0] : b[2]; cy0 = hd.includes('n') ? b[1] : b[3];
  }
  E.sel.moving = { dx: 0, dy: 0, k: 1, ax, ay };
  const d0 = hd ? Math.hypot(cx0 - ax, cy0 - ay) : 0;
  E.act = {
    pid: e.pointerId, type: e.pointerType, t0: performance.now(),
    move(ev) {
      const [sx, sy] = pos(ev), m = E.sel.moving;
      if (hd) { const [wx, wy] = toWorld(sx, sy), lx = wx - L.x, ly = wy - L.y; m.k = clamp(Math.hypot(lx - ax, ly - ay) / (d0 || 1), 0.1, 12); }
      else { m.dx = (sx - x) / E.z; m.dy = (sy - y) / E.z; }
      draw();
    },
    up() {
      const m = E.sel.moving; E.sel.moving = null; clearLive(); // xoá hình kéo dở trên lớp vẽ tạm
      if (Math.abs(m.dx) + Math.abs(m.dy) < 0.3 && Math.abs(m.k - 1) < 0.005) { draw(); return; }
      transformSel(p => [m.ax + (p[0] - m.ax) * m.k + m.dx, m.ay + (p[1] - m.ay) * m.k + m.dy], m.k);
    }
  };
}
function drawLiveSel() {
  clearLive(); const ctx = E.lctx, i = E.sel.pi, m = E.sel.moving, p = E.pages[i];
  ctx.save(); pageTf(ctx, i); ctx.translate(m.dx, m.dy); ctx.translate(m.ax, m.ay); ctx.scale(m.k, m.k); ctx.translate(-m.ax, -m.ay);
  selItems().forEach(it => drawItem(ctx, it, p.paper === 'dark')); ctx.restore();
}
function mapItem(it, f, k) {
  const n = Object.assign({}, it); delete n._z;
  if (it.t === 's') { const P = it.P.slice(); for (let q = 0; q < P.length; q += 3) { const r = f([P[q], P[q + 1]]); P[q] = +r[0].toFixed(2); P[q + 1] = +r[1].toFixed(2); } n.P = P; n.w = +(it.w * k).toFixed(2); }
  else if (it.t === 'tp') { const a = f([it.x1, it.y1]), b = f([it.x2, it.y2]); n.x1 = a[0]; n.y1 = a[1]; n.x2 = b[0]; n.y2 = b[1]; n.w = it.w * k; }
  else { const a = f([it.x, it.y]); n.x = a[0]; n.y = a[1]; if (it.t !== 'au') { n.w = it.w * k; if (it.h != null) n.h = it.h * k; if (it.t === 'x') n.s = it.s * k; } }
  return n;
}
function transformSel(f, k) {
  const i = E.sel.pi, olds = selItems(), news = olds.map(it => mapItem(it, f, k));
  replaceItems(i, olds, news, true);
  E.sel.ids = new Set(news.map(x => x.id)); E.sel.pbox = null; draw(); showSelMenu();
}
function showSelMenu() {
  let m = $('.selmenu', E.el); if (m) m.remove();
  const its = selItems(); if (!its.length) return;
  const strokes = its.filter(x => x.t === 's').length, i = E.sel.pi, pdf = !!E.pages[i].bg, g0 = (its.find(x => x.gp) || {}).gp, gp1 = g0 && its.every(x => !x.gp || x.gp === g0), gits = its.filter(x => x.gp === g0);
  m = h(`<div class="selmenu">
    ${gp1 && its.some(x => x.mms != null) ? '<button class="hot" data-m="mmed">✏️ Sửa sơ đồ</button>' : ''}${gp1 && its.some(x => x.tbm) ? '<button class="hot" data-m="tbed">✏️ Sửa bảng</button>' : ''}
    ${!gp1 && (strokes || pdf || its.some(x => x.t === 'x')) ? `<button class="hot" data-m="look">${ic('lookup')}Tra chữ</button><button data-m="tr">🌐 Dịch</button><button data-m="say">${ic('speaker')}Đọc</button><button data-m="card">${ic('cards')}Thẻ ôn</button><button data-m="ai">🤖 Hỏi AI</button>` : ''}
    ${!gp1 && its.some(x => x.t === 's' && x.k !== 'hl') ? '<button data-m="conv"><b style="font-size:15px">T</b>Thành chữ</button>' : ''}
    <button data-m="cut">${ic('cut')}Cắt</button><button data-m="copy">${ic('copy')}Chép</button><button data-m="dup">${ic('dup')}Nhân đôi</button>
    ${its.length === 1 && its[0].lb ? `<button class="hot" data-m="lbed">✏️ Sửa nhãn</button>` : ''}

    ${its.some(x => x.t === 'x') ? '<button data-m="font"><b style="font-size:15px">Aa</b>Kiểu chữ</button>' : ''}
    ${strokes || its.some(x => x.lb) ? '<button data-m="color"><span class="sw" style="--c:conic-gradient(#ff6b6b,#ffd93d,#6bcb77,#4d96ff,#b36bff,#ff6b6b);width:22px;height:22px"><i style="background:var(--c);width:18px;height:18px"></i></span>Màu</button>' : ''}
    <button data-m="del">${ic('trash')}Xoá</button></div>`);
  E.el.appendChild(m);
  m.onclick = ev => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    const a = b.dataset.m;
    if (a === 'del') { replaceItems(i, its, [], true); clearSel(); }
    else if (a === 'copy') { copySel(); toast('Đã chép, chọn công cụ ✂️ rồi bấm Dán'); }
    else if (a === 'cut') { copySel(); replaceItems(i, its, [], true); clearSel(); }
    else if (a === 'dup') { const news = regp(its.map(it => mapItem(Object.assign({}, it, { id: uid() }), p => [p[0] + 18, p[1] + 18], 1))); commitAdd(i, news); setSel(i, news.map(x => x.id)); }
    else if (a === 'lbed') labelEditor(i, its[0]);
    else if (a === 'mmed') lazy('tools3').then(m => m.mindmap(API, null, { pi: i, its: gits })).catch(() => {});
    else if (a === 'tbed') lazy('tools3').then(m => m.table(API, b, { pi: i, its: gits })).catch(() => {});
    else if (a === 'conv') convPicker(b, zh => convSel(i, its, zh));
    else if (a === 'font') { const t0 = its.find(x => x.t === 'x'); fontPicker(b, t0.ff || '', k => { const news = its.map(it => it.t === 'x' ? Object.assign({}, it, { ff: k || undefined }) : it); replaceItems(i, its, news, true); setSel(i, news.map(x => x.id)); }); }
    else if (a === 'color') colorPicker(b, col => { const news = its.map(it => it.t === 's' || it.lb ? Object.assign({}, it, { c: col, _z: it._z || undefined }) : it); replaceItems(i, its, news, true); setSel(i, news.map(x => x.id)); });
    else if (a === 'look' && HOOKS.lookup) HOOKS.lookup(selContext());
    else if (a === 'tr' && HOOKS.translate) HOOKS.translate(selContext());
    else if (a === 'say' && HOOKS.speak) HOOKS.speak(selContext());
    else if (a === 'card' && HOOKS.card) HOOKS.card(selContext());
    else if (a === 'ai') { const ctx = selContext(); lazy('tools2').then(m => m.ai(API, null, ctx)).catch(() => {}); }
  };
  placeSel();
}
/** thông tin vùng chọn cho tra chữ / đọc / thẻ ôn */
export function selContext() {
  const i = E.sel.pi, p = E.pages[i], its = selItems(), b = selBox();
  return {
    page: p, nb: E.nb, pi: i, items: its, box: b, strokes: its.filter(x => x.t === 's' && x.k !== 'hl').map(x => x.P), texts: its.filter(x => x.t === 'x').map(x => (E.sel.part && E.sel.part[x.id]) || x.v),
    snapshot: async (max = 360) => { const pad = 6, w = b[2] - b[0] + pad * 2, hh = b[3] - b[1] + pad * 2, sc = Math.min(3, max / Math.max(w, hh)); const cv = document.createElement('canvas'); cv.width = Math.ceil(w * sc); cv.height = Math.ceil(hh * sc); const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.scale(sc, sc); c.translate(-b[0] + pad, -b[1] + pad); its.forEach(it => drawItem(c, it, false)); return cv; },
    insertText: (v, opt = {}) => { const it = { id: uid(), t: 'x', x: b[0], y: Math.max(0, b[1] - (opt.s || 12) * 1.6), w: Math.max(120, b[2] - b[0] + 60), s: opt.s || 12, c: opt.c || '#4F7BEA', v }; commitAdd(i, [it]); draw(); }
  };
}
function copySel() {
  const its = selItems(), b = selBox();
  E.clip = its.map(it => mapItem(it, p => [p[0] - b[0], p[1] - b[1]], 1));
  try { localStorage.setItem('sm.dev.clip', JSON.stringify(E.clip.map(x => x.t === 's' ? Object.assign({}, x, { z: INK.enc(x.P), P: undefined }) : x))); } catch (e) {}
  if (E.tool === 'lasso') paintOpts();
}
function pasteClip() {
  if (!E.clip) { try { const c = JSON.parse(localStorage.getItem('sm.dev.clip') || 'null'); if (c) E.clip = c.map(x => x.z ? Object.assign({}, x, { P: INK.dec(x.z), z: undefined }) : x); } catch (e) {} }
  if (!E.clip || !E.clip.length) { toast('Chưa chép gì'); return; }
  const i = curPage(), p = E.pages[i], [cx, cy] = viewCenter(i);
  let w = 0, hh = 0; E.clip.forEach(it => { const b = bbox(it); w = Math.max(w, b[2]); hh = Math.max(hh, b[3]); });
  const ox = clamp(cx - w / 2, 0, Math.max(0, p.w - w)), oy = clamp(cy - hh / 2, 0, Math.max(0, p.h - hh));
  const news = regp(E.clip.map(it => mapItem(Object.assign({}, it, { id: uid() }), q => [q[0] + ox, q[1] + oy], 1)));
  commitAdd(i, news); setTool('lasso'); setSel(i, news.map(x => x.id));
}
function viewCenter(i) { const [wx, wy] = toWorld(E.vw / 2, E.vh / 2); const [lx, ly] = local(i, wx, wy); const p = E.pages[i]; return [clamp(lx, 40, p.w - 40), clamp(ly, 40, p.h - 40)]; }

/* ---------- chữ đánh máy ---------- */
/** chọn kiểu chữ (xem trước bằng đúng phông) */
function fontPicker(anchor, cur, cb) {
  FONTS.forEach(fo => want('500 20px ' + fo.f, 'Aa Chữ Việt 汉字'));
  menu(anchor, FONTS.map(fo => ({ html: `<button class="ffi ${fo.k === cur ? 'on' : ''}" data-ff="${fo.k}"><span style="font-family:${esc(fo.f)}">Chữ Việt · 汉字</span><small>${esc(fo.n)}</small></button>`,
    mount: (x, close) => { x.querySelector('button').onclick = () => { close(); cb(fo.k); }; } })), { align: 'center' });
}
/* ---------- khoanh chữ viết tay có sẵn → chữ gõ ---------- */
function convPicker(anchor, cb) {
  const cur = E.T.text.hl === 'zh';
  menu(anchor, [['vi', 'Tiếng Việt'], ['zh', '中文']].map(([k, n]) => ({ html: `<button class="ffi ${(k === 'zh') === cur ? 'on' : ''}"><span>${n}</span><small>Đổi chữ viết tay thành chữ gõ</small></button>`,
    mount: (x, close) => { x.querySelector('button').onclick = () => { close(); E.T.text.hl = k; saveTools(); cb(k === 'zh'); }; } })), { align: 'center' });
}
async function convSel(i, its, zh) {
  const p = E.pages[i], ink = its.filter(x => x.t === 's' && x.k !== 'hl'); if (!ink.length || !HOOKS.hwRecognize) return;
  // gom nét theo dòng (chồng nhau theo chiều dọc)
  const bs = ink.map(x => ({ x, b: bbox(x) })).sort((u, v) => u.b[1] - v.b[1]);
  const hsA = bs.map(o => o.b[3] - o.b[1]).sort((u, v) => u - v), tol = 0.25 * (hsA[Math.floor(hsA.length * 0.75)] || 20);
  const lines = [];
  bs.forEach(o => { const L = lines[lines.length - 1]; if (L && o.b[1] <= L.y2 + tol) { L.s.push(o); L.y2 = Math.max(L.y2, o.b[3]); } else lines.push({ s: [o], y1: o.b[1], y2: o.b[3] }); });
  lines.sort((u, v) => u.y1 - v.y1);
  toast('Đang đổi thành chữ…');
  let out = [];
  try { out = await Promise.all(lines.map(l => HOOKS.hwRecognize(l.s.sort((u, v) => ink.indexOf(u.x) - ink.indexOf(v.x)).map(o => o.x.P), zh ? 'zh_CN' : 'vi').then(r => (r[0] || '').trim()).catch(() => ''))); } catch (e) {}
  if (!E || E.pages[i] !== p) return;
  const live = ink.filter(x => p.items.includes(x)); if (!live.length) return;
  const txt = out.filter(Boolean); if (!txt.length) { toast(navigator.onLine ? 'Chưa đọc ra chữ, khoanh lại rõ hơn nha' : 'Cần có mạng để đổi chữ viết tay thành chữ gõ'); return; }
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity; bs.forEach(o => { x1 = Math.min(x1, o.b[0]); y1 = Math.min(y1, o.b[1]); x2 = Math.max(x2, o.b[2]); });
  const hs = lines.filter((l, k) => out[k]).map(l => l.y2 - l.y1).sort((u, v) => u - v);
  const c = E.T.text, sz = Math.round(clamp(hs[hs.length >> 1] * (zh ? 0.78 : 0.62), 11, 56));
  const t = { id: uid(), t: 'x', x: x1, y: Math.max(0, y1), w: 0, s: sz, c: live[0].c || c.cols[c.ci], v: txt.join('\n') };
  if (c.b) t.b = true; if (c.ff) t.ff = c.ff;
  t.w = Math.min(p.w - x1 - 12, Math.max(x2 - x1, Math.max(...txt.map(v => textW(Object.assign({}, t, { v })))) + 12));
  replaceItems(i, live, [t], true); setSel(i, [t.id]); toast('Đã đổi thành chữ · sai thì bấm Hoàn tác');
}
/* ---------- viết tay ra chữ (công cụ Gõ chữ): viết xong, ngừng bút ~1 giây là nét đổi thành chữ gõ ---------- */
let mcx = null;
function textW(it) { if (!mcx) mcx = document.createElement('canvas').getContext('2d'); mcx.font = (it.b ? '700 ' : '500 ') + it.s + 'px ' + tfont(it); return mcx.measureText(it.v).width; }
function hwTextAct(e, i, lx0, ly0) {
  const c = E.T.text, it = { id: uid(), t: 's', k: 'ball', c: c.cols[c.ci], w: 1.8, P: [], live: true, hw: 1, v: 4 };
  let moved = false; const [X0, Y0] = pos(e); if (E.hw) clearTimeout(E.hwT); // đặt bút xuống = còn viết tiếp, chưa đổi chữ
  if (E.hwDot) { const d = E.hwDot; E.hwDot = null; clearTimeout(d.tm); hwKeep(d.i, d.it); } // chấm bút vừa rồi là nét đầu của chữ (讠, 说…)
  function add(ev) { const [x, y] = pos(ev), [wx, wy] = toWorld(x, y), [a, b] = local(i, wx, wy); it.P.push(+a.toFixed(2), +b.toFixed(2), 0.5); }
  return {
    move(ev) {
      evs(ev).forEach(add); const [x, y] = pos(ev);
      if (!moved && Math.hypot(x - X0, y - Y0) > 5) { moved = true; clearTimeout(E.hwT); }
      if (moved) { const ctx = E.lctx; clearLive(); ctx.save(); pageTf(ctx, i); forget(it); drawStroke(ctx, it); ctx.restore(); }
    },
    up() {
      clearLive();
      if (!moved && !(E.hw && E.hw.ids.length && E.hw.pi === i)) {
        // chạm 1 cái: ngón tay → mở khung gõ ngay (bàn phím bật được). Bút → có thể là nét chấm đầu chữ (讠 của 话, 说):
        // chạm vào chữ có sẵn thì sửa chữ đó; chỗ trống thì chờ 0,6s, có nét tiếp theo = viết tay, không có = mở khung gõ
        if (e.pointerType !== 'pen' && writingNow()) return; // tay lỡ chạm lúc đang viết
        if (e.pointerType !== 'pen' || textHit(i, lx0, ly0)) { textAt(i, lx0, ly0); return; }
        E.hwDot = { i, it, tm: setTimeout(() => { const d = E && E.hwDot; if (!d || d.it !== it) return; E.hwDot = null; if (E.tool === 'text') textAt(i, lx0, ly0); }, 600) };
        return;
      }
      hwKeep(i, it);
    }
  };
}
function hwKeep(i, it) {
  if (E.hw && E.hw.pi !== i) hwFlush();
  delete it.live; forget(it); commitAdd(i, [it]); draw();
  if (!E.hw) E.hw = { pi: i, ids: [] };
  E.hw.ids.push(it.id); clearTimeout(E.hwT); E.hwT = setTimeout(hwFlush, 1000);
}
/** vừa viết bằng bút (≤2s) hoặc chữ viết tay đang chờ đổi → chạm tay là lỡ tay */
function writingNow() { return !!(E.hw || E.hwDot || E.act && E.act.type === 'pen' || performance.now() - (E.penUp || -1e9) < 2000); }
function textHit(i, lx, ly) { return E.pages[i].items.some(it => { if (it.t !== 'x') return false; const b = inkBox(it); return lx >= b[0] - 4 && lx <= b[2] + 4 && ly >= b[1] - 4 && ly <= b[3] + 4; }); }
async function hwFlush() {
  clearTimeout(E.hwT); const job = E.hw; E.hw = null;
  if (!job || !E) return;
  const p = E.pages[job.pi]; if (!p) return;
  const strokes = p.items.filter(x => job.ids.includes(x.id)); if (!strokes.length) return;
  const c = E.T.text, zh = c.hl === 'zh';
  let r = [];
  try { r = HOOKS.hwRecognize ? await HOOKS.hwRecognize(strokes.map(x => x.P), zh ? 'zh_CN' : 'vi') : []; } catch (e) {}
  if (!E || E.pages[job.pi] !== p) return;
  let v = (r[0] || '').trim(); if (!v) { toast(navigator.onLine ? 'Chưa đọc ra chữ, viết rõ hơn chút nha' : 'Cần có mạng để đổi chữ viết tay thành chữ gõ'); return; }
  const live = p.items.filter(x => job.ids.includes(x.id)); if (!live.length) return; // đã bị xoá / hoàn tác
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  live.forEach(x => { const b = bbox(x); x1 = Math.min(x1, b[0]); y1 = Math.min(y1, b[1]); x2 = Math.max(x2, b[2]); y2 = Math.max(y2, b[3]); });
  const s = Math.round(clamp((y2 - y1) * (zh ? 0.78 : 0.62), 11, 56));
  // viết tiếp ngay sau chữ vừa đổi (cùng dòng) thì nối vào chữ đó
  const last = E.hwLast && p.items.find(x => x.id === E.hwLast);
  if (last && last.t === 'x' && (last.ff || '') === (c.ff || '')) {
    // viết tiếp vào khung chữ vừa đổi (như viết vào ô chữ): ngay sau chữ, hoặc trong / ngay dưới khung đó
    const lb = bbox(last), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    if (cx > lb[0] - last.s && cx < lb[2] + last.s * 4 && cy > lb[1] - last.s * 0.6 && cy < lb[3] + last.s * 2.2) {
      const sep = zh || /[\u3400-\u9fff]$/.test(last.v) ? '' : ' ';
      const n = Object.assign({}, last, { v: last.v + sep + v }); n.w = Math.max(last.w, Math.min(p.w - n.x - 24, Math.max(textW(n) + 12, x2 - n.x)));
      replaceItems(job.pi, live.concat([last]), [n], true); E.hwLast = n.id; return;
    }
  }
  const t = { id: uid(), t: 'x', x: x1, y: Math.max(0, (y1 + y2) / 2 - s * 0.7), w: 0, s, c: c.cols[c.ci], v };
  if (c.b) t.b = true; if (c.ff) t.ff = c.ff;
  t.w = Math.min(p.w - x1 - 12, Math.max(x2 - x1, textW(t) + 12));
  replaceItems(job.pi, live, [t], true); E.hwLast = t.id;
}
function textAt(i, lx, ly) {
  const p = E.pages[i];
  for (let k = p.items.length - 1; k >= 0; k--) { const it = p.items[k]; if (it.t !== 'x') continue; const b = bbox(it); if (lx >= b[0] - 4 && lx <= b[2] + 4 && ly >= b[1] - 4 && ly <= b[3] + 4) { editText(i, it, false); return; } }
  const c = E.T.text, s = c.ss[c.si];
  const it = { id: uid(), t: 'x', x: lx, y: ly - s * 0.7, w: Math.min(300, p.w - lx - 16), s, c: c.cols[c.ci], b: c.b || undefined, ff: c.ff || undefined, v: '' };
  if (it.w < 80) { it.x = Math.max(10, p.w - 300); it.w = Math.min(290, p.w - it.x - 10); }
  editText(i, it, true);
}
function editText(i, it, isNew) {
  finishText();
  const ta = h('<textarea id="txted" spellcheck="false" autocapitalize="sentences"></textarea>');
  E.el.appendChild(ta);
  const cu = Object.assign({}, it);
  E.editing = { pi: i, it, cu, isNew, ta };
  ta.value = it.v || '';
  const place = () => {
    const it = cu;
    const L = E.lay[i], z = E.z;
    const lf = E.ox + (L.x + it.x) * z;
    Object.assign(ta.style, { left: lf + 'px', top: (E.oy + (L.y + it.y) * z) + 'px', width: Math.max(60, Math.min(it.w * z + 4, E.vw - Math.max(0, lf) - 6)) + 'px', maxWidth: (E.vw - 6) + 'px', fontSize: (it.s * z) + 'px', color: it.c, fontWeight: it.b ? 700 : 500, fontFamily: tfont(it) });
    ta.style.height = 'auto'; ta.style.height = Math.max(it.s * z * 1.4, ta.scrollHeight) + 'px';
  };
  // nút ✥ để cầm khung chữ dời đi ngay lúc đang gõ
  const gp = h('<div class="txgrip" title="Kéo để dời khung chữ">✥</div>');
  E.el.appendChild(gp); E.editing.gp = gp;
  // nút 🗑 xoá nguyên khung chữ (lỡ tay thì ↶ Hoàn tác lấy lại)
  const dl = h('<div class="txgrip txdel" title="Xoá khung chữ">🗑</div>');
  E.el.appendChild(dl); E.editing.dl = dl;
  dl.addEventListener('pointerdown', ev => {
    ev.preventDefault(); ev.stopPropagation(); if (!E || !E.editing || E.editing.ta !== ta) return;
    E.editing = null; ta.remove(); gp.remove(); dl.remove();
    if (!isNew) { replaceItems(i, [it], [], true); toast('Đã xoá khung chữ · ↶ để lấy lại'); }
    draw();
  });
  const place0 = place;
  const place2 = () => { place0(); const r = ta.getBoundingClientRect(), er = E.el.getBoundingClientRect(); gp.style.left = Math.max(2, r.left - er.left - 30) + 'px'; dl.style.left = (Math.max(2, r.left - er.left - 30) + 34) + 'px'; dl.style.top = gp.style.top = Math.max(2, r.top - er.top - 30) + 'px'; };
  gp.addEventListener('pointerdown', ev => {
    ev.preventDefault(); ev.stopPropagation(); try { gp.setPointerCapture(ev.pointerId); } catch (x) { }
    const x0 = ev.clientX, y0 = ev.clientY, cx = cu.x, cy = cu.y; gp.classList.add('on');
    const mv = e2 => { if (e2.pointerId !== ev.pointerId) return; e2.preventDefault(); cu.x = cx + (e2.clientX - x0) / E.z; cu.y = cy + (e2.clientY - y0) / E.z; place2(); };
    const up = e2 => { if (e2.pointerId !== ev.pointerId) return; gp.removeEventListener('pointermove', mv); gp.removeEventListener('pointerup', up); gp.removeEventListener('pointercancel', up); gp.classList.remove('on'); fo(); };
    gp.addEventListener('pointermove', mv); gp.addEventListener('pointerup', up); gp.addEventListener('pointercancel', up);
  });
  E.editing.place = place2;
  ta.oninput = place2; place2(); draw();
  const fo = () => { try { ta.focus({ preventScroll: true }); } catch (x) { ta.focus(); } E.el.scrollLeft = 0; E.el.scrollTop = 0; };
  fo(); setTimeout(() => { if (E && E.editing && E.editing.ta === ta && document.activeElement !== ta) fo(); }, 30); // focus ngay trong lúc chạm để iPad bật bàn phím
}
function finishText() {
  if (!E || !E.editing) return;
  const { pi, it, cu, isNew, ta, gp: E_gp, dl: E_dl } = E.editing; E.editing = null;
  const v = ta.value.replace(/\s+$/, ''); ta.remove(); if (E_gp) E_gp.remove(); if (E_dl) E_dl.remove();
  const sty = ['ff', 's', 'b', 'c', 'x', 'y'].some(k => (cu[k] || '') !== (it[k] || ''));
  if (isNew) { if (v) commitAdd(pi, [Object.assign({}, cu, { v })]); }
  else if (v !== it.v || sty) { if (v) { const nu = Object.assign({}, cu, { v }); if (v !== it.v) delete nu.hr; replaceItems(pi, [it], [nu], true); } else replaceItems(pi, [it], [], true); }
  draw();
}

/* ---------- băng che (washi) ---------- */
function tapeAct(i, lx0, ly0) {
  const c = E.T.tape, p = E.pages[i];
  const it = { id: uid(), t: 'tp', x1: lx0, y1: ly0, x2: lx0, y2: ly0, w: c.ws[c.wi], c: c.cols[c.ci], pat: c.pat };
  return {
    move(ev) { const [x, y] = pos(ev), [wx, wy] = toWorld(x, y), [lx, ly] = local(i, wx, wy); it.x2 = lx; it.y2 = ly; clearLive(); const ctx = E.lctx; ctx.save(); pageTf(ctx, i); drawItem(ctx, it, false); ctx.restore(); },
    up() {
      clearLive();
      if (Math.hypot(it.x2 - it.x1, it.y2 - it.y1) < 6) { tapAtLocal(i, lx0, ly0); return; }
      commitAdd(i, [it]); paintItemNow(i, it); void p;
    }
  };
}

/* ---------- bút laser ---------- */
let laserPts = [], laserRaf = 0;
function laserAct() {
  const col = E.T.laser.cols[E.T.laser.ci];
  return {
    move(ev) { evs(ev).forEach(x => { const [sx, sy] = pos(x); laserPts.push({ x: sx, y: sy, t: performance.now(), c: col, brk: false }); }); runLaser(); },
    up() { if (laserPts.length) laserPts[laserPts.length - 1].brk = true; runLaser(); }
  };
}
function runLaser() {
  if (laserRaf) return;
  const step = () => {
    laserRaf = 0; if (!E) return;
    const t = performance.now(); laserPts = laserPts.filter(p => t - p.t < 900);
    if (E.act && E.act.move && E.tool === 'laser') { /* đang vẽ */ }
    const ctx = E.lctx; clearLive(); ctx.setTransform(E.dpr, 0, 0, E.dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let k = 1; k < laserPts.length; k++) {
      const a = laserPts[k - 1], b = laserPts[k]; if (a.brk) continue;
      const al = 1 - (t - b.t) / 900;
      ctx.strokeStyle = b.c; ctx.globalAlpha = al * 0.25; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.globalAlpha = al; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (laserPts.length) laserRaf = requestAnimationFrame(step); else clearLive();
  };
  laserRaf = requestAnimationFrame(step);
}

/* ===================================================================== */
/*                          SỬA DỮ LIỆU + HOÀN TÁC                        */
/* ===================================================================== */
function commitAdd(i, items) { const p = E.pages[i], before = p.items.slice(); p.items = p.items.concat(items); pushUndo({ pg: p.id, before, after: p.items.slice() }); markDirty(p); }
function replaceItems(i, olds, news, redraw) {
  const p = E.pages[i], before = p.items.slice(), set = new Set(olds.map(x => x.id));
  const out = []; let put = false;
  p.items.forEach(it => { if (set.has(it.id)) { if (!put) { out.push(...news); put = true; } } else out.push(it); });
  if (!put) out.push(...news);
  p.items = out; pushUndo({ pg: p.id, before, after: out.slice() }); markDirty(p);
  if (redraw) draw();
}
function pushUndo(op) { E.undo.push(op); if (E.undo.length > 200) E.undo.shift(); E.redo = []; paintUndo(); }
function applyOp(op, dir) {
  if (op.pg) {
    const i = E.pages.findIndex(p => p.id === op.pg); if (i < 0) return;
    E.pages[i].items = (dir < 0 ? op.before : op.after).slice(); markDirty(E.pages[i]);
    if (curPage() !== i && (i < curPage() - 1 || i > curPage() + 1)) scrollToPage(i);
  } else if (op.tplc) {
    const p = E.pages.find(x => x.id === op.tplc); if (!p) return;
    Object.assign(p, dir < 0 ? op.before : op.after); markDirty(p); layout(); clampView(); renderThumbs();
  } else if (op.pages) {
    const st = dir < 0 ? op.before : op.after;
    const keep = new Map(E.pages.map(p => [p.id, p])); (op.objs || []).forEach(p => keep.set(p.id, p));
    const gone = E.pages.filter(p => !st.includes(p.id));
    E.pages = st.map(id => keep.get(id)).filter(Boolean); E.nb.pages = st.slice();
    gone.forEach(p => S.del('pg', p.id).catch(() => {}));
    E.pages.forEach(p => { if (!E.dirty.has(p.id) && !gone.includes(p)) {} });
    st.forEach(id => { const p = keep.get(id); if (p) markDirty(p); });
    refreshTocs(); layout(); clampView(); renderThumbs();
  }
  clearSel(); draw();
}
function doUndo() { if (!E) return; finishText(); const op = E.undo.pop(); if (!op) return; applyOp(op, -1); E.redo.push(op); paintUndo(); }
function doRedo() { if (!E) return; const op = E.redo.pop(); if (!op) return; applyOp(op, 1); E.undo.push(op); paintUndo(); }
function paintUndo() { if (!E) return; $('[data-a="undo"]', E.el).disabled = !E.undo.length; $('[data-a="redo"]', E.el).disabled = !E.redo.length; }

/* ---------- lưu ---------- */
let saveT = 0;
function markDirty(p) { E.dirty.add(p.id); clearTimeout(saveT); saveT = setTimeout(flushSoon, 700, performance.now()); }
// lưu khi bút đang nhấc: lưu (nén nét + ghi bộ nhớ + đánh dấu đồng bộ) giữa lúc đang kéo nét làm nét khựng
function flushSoon(t0) { if (E && E.act && performance.now() - t0 < 8000) { saveT = setTimeout(flushSoon, 200, t0); return; } flush(); }
const idxPend = new Map(); let idxT = 0; // chỉ mục chữ viết tay: chạy khi ngừng viết vài giây
export function flush() {
  if (!E) return Promise.resolve();
  BG.f = performance.now();
  clearTimeout(saveT);
  if (refreshTocs()) draw(); // tên trang đổi theo chữ đầu trang → mục lục cập nhật
  const ids = [...E.dirty]; E.dirty.clear();
  const now = Date.now(), ps = [];
  ids.forEach(id => { const p = E.pages.find(x => x.id === id); if (p) { p.at = now; seenAdd(p); ps.push(S.put('pg', S.pageOut(p))); idxPend.set(p.id, [p, E.nb]); } });
  clearTimeout(idxT); if (idxPend.size && HOOKS.indexPage) idxT = setTimeout(() => { const l = [...idxPend.values()]; idxPend.clear(); l.forEach(([p, nb]) => HOOKS.indexPage(p, nb)); }, 6000);
  E.nb.at = now; E.nb.pages = E.pages.map(p => p.id); E.nb.last = curPage(); E.nb.n = E.pages.length;
  ps.push(S.put('nb', E.nb));
  return Promise.all(ps).catch(e => toast('Chưa lưu được: ' + (e && e.message || 'lỗi bộ nhớ')));
}
let remT = 0;
// các nét/khung đã từng có trên máy này (lúc mở sổ, lúc lưu, lúc nhận về): để biết món nào máy này đã xoá
function seenAdd(p) { if (!E.seen) E.seen = new Map(); let st = E.seen.get(p.id); if (!st) E.seen.set(p.id, st = new Set()); p.items.forEach(it => st.add(it.id)); }
// gộp bản từ máy khác vào trang đang mở: KHÔNG bao giờ làm mất nét vừa viết trên máy này
// (trước đây thay cả trang bằng bản máy kia → máy kia còn mở sổ cũ, lưu lại là nét mới viết ở đây biến mất)
function mergePage(loc, rem) {
  const st = (E.seen && E.seen.get(loc.id)) || new Set();
  const lids = new Set(loc.items.map(it => it.id)), rids = new Set(rem.items.map(it => it.id));
  const keepR = rem.items.filter(it => lids.has(it.id) || !st.has(it.id)); // món máy này đã xoá thì không lấy lại
  const addL = loc.items.filter(it => !rids.has(it.id)); // nét mới của máy này mà máy kia chưa có
  const out = Object.assign({}, rem, { items: keepR.concat(addL) });
  return { page: out, mine: addL.length > 0 || keepR.length !== rem.items.length };
}
async function onRemote() { // máy khác vừa gửi thay đổi về
  if (!E) return;
  // đang viết thì đợi ngừng tay rồi mới nạp (đọc lại cả sổ + vẽ lại làm nét viết bị khựng)
  clearTimeout(remT); if (writingNow() || E.dirty.size || E.act) { remT = setTimeout(onRemote, 2500); return; }
  BG.r = performance.now();
  const e0 = E, nb = await S.get('nb', E.nb.id);
  if (!nb || nb.del) { toast('Sổ này vừa bị xoá ở máy khác'); E.onBack(); return; }
  if (!E || E !== e0) return;
  const pgIds = nb.at > E.nb.at && nb.pages.join() !== E.nb.pages.join() ? nb.pages : E.pages.map(p => p.id);
  const recs = await S.getMany('pg', pgIds);
  if (!E || E !== e0) return;
  // trong lúc đọc mà đã đặt bút / có nét chưa lưu → để lần sau, không đụng vào trang
  if (writingNow() || E.dirty.size || E.act) { remT = setTimeout(onRemote, 2500); return; }
  let changed = false; const mine = [];
  const take = (p, r) => { const m = mergePage(p, S.pageIn(r)); seenAdd(m.page); if (m.mine) mine.push(m.page); return m.page; };
  if (pgIds === nb.pages) {
    const cur = new Map(E.pages.map(p => [p.id, p]));
    E.pages = nb.pages.map((id, k) => { const p = cur.get(id), r = recs[k]; if (!r) return p; if (!p) return S.pageIn(r); return r.at > p.at ? take(p, r) : p; }).filter(Boolean);
    E.nb = Object.assign(nb, { pages: E.pages.map(p => p.id) }); changed = true;
  } else {
    recs.forEach((r, k) => { const p = E.pages[k]; if (r && p && r.at > p.at) { E.pages[k] = take(p, r); changed = true; } });
  }
  if (changed) { layout(); clampView(); clearSel(); draw(); renderThumbs(); }
  if (mine.length) { mine.forEach(p => markDirty(p)); } // lưu lại bản đã gộp để máy kia cũng có nét của máy này
}

/* ===================================================================== */
/*                                 TRANG                                  */
/* ===================================================================== */

/* ---------- mục lục tự cập nhật ---------- */
const TOC_HINT = 'Chạm một dòng để tới trang đó';
function isAutoToc(p) { return p.toc === 1 || (p.name === 'Mục lục' && p.items.some(it => it.t === 'x' && it.v === TOC_HINT)); }
/** dựng lại các dòng của trang mục lục tự động (mọi trang trừ trang mục lục) */
function tocRows(p, list) {
  const top = 132, bot = p.h - 40, rh0 = 30, n = list.length;
  let cols = 1, rh = rh0;
  if (n * rh0 > bot - top) { cols = 2; rh = Math.max(18, Math.min(rh0, (bot - top) / Math.ceil(n / cols))); }
  const per = Math.ceil(n / cols), cw = cols > 1 ? 235 : 483, h = Math.min(24, rh - 4);
  return list.map(([q, k], j) => ({ id: uid(), t: 'ln', r: 1, x: 56 + Math.floor(j / per) * 248, y: top + (j % per) * rh, w: cw, h, to: q.id, tx: pageLabel(q, k, true), n: k + 1 }));
}
export function refreshTocs() {
  if (!E) return false;
  const idx = new Map(E.pages.map((q, i) => [q.id, i])); let any = false;
  const autos = E.pages.filter(isAutoToc);
  const list = E.pages.map((q, k) => [q, k]).filter(([q]) => !autos.includes(q));
  E.pages.forEach(p => {
    const before = JSON.stringify(p.items.filter(it => it.t === 'ln' && it.r || it.pl).map(it => [it.to, it.tx, it.v, it.x, it.y]));
    if (isAutoToc(p)) {
      p.toc = 1;
      // chỉ trang mục lục đầu tiên liệt kê; các trang mục lục cũ khác để trống dòng
      const rows = p === autos[0] ? tocRows(p, list) : [], sig = r => JSON.stringify(r.map(it => [it.to, it.tx, it.x, it.y, it.w, it.h]));
      if (sig(rows) !== sig(p.items.filter(it => it.t === 'ln' && it.r))) p.items = p.items.filter(it => !(it.t === 'ln' && it.r)).concat(rows);
    } else {
      p.items = p.items.filter(it => !(it.t === 'ln' && it.r && !idx.has(it.to)));
      p.items.forEach(it => { if (it.pl) it.v = it.pl.filter(([, id]) => idx.has(id)).map(([l, id]) => l + ' ' + (idx.get(id) + 1)).join('  ·  '); });
    }
    const after = JSON.stringify(p.items.filter(it => it.t === 'ln' && it.r || it.pl).map(it => [it.to, it.tx, it.v, it.x, it.y]));
    if (after !== before) { markDirty(p); any = true; }
  });
  return any;
}
function pagesOp(before, mut, objs) { const after = E.pages.map(p => p.id); E.nb.pages = after; pushUndo({ pages: 1, before, after, objs }); refreshTocs(); layout(); clampView(); draw(); renderThumbs(); void mut; flush(); }
export function addPage(after, spec, scroll) {
  const ref = E.pages[clamp(after, 0, E.pages.length - 1)];
  const sp = spec || { tpl: ref.bg ? 'blank' : ref.tpl, paper: ref.paper, w: ref.bg ? 595 : ref.w, h: ref.bg ? 842 : ref.h, opt: ref.tpl === 'ws' ? {} : Object.assign({}, ref.opt, ref.opt && ref.opt.d ? { d: nextDate(ref.tpl, ref.opt.d) } : {}) };
  if (!spec && ref.tpl === 'ws') sp.tpl = 'tian';
  const p = blankPage(E.nb, sp), before = E.pages.map(x => x.id);
  E.pages.splice(after + 1, 0, p); markDirty(p);
  pagesOp(before, null, [p]);
  if (scroll) scrollToPage(after + 1);
  toast('Đã thêm trang ' + (after + 2));
  return p;
}
export function insertPages(after, list) { // list: spec[]
  const before = E.pages.map(x => x.id), ps = list.map(sp => blankPage(E.nb, sp));
  E.pages.splice(after + 1, 0, ...ps); ps.forEach(markDirty);
  pagesOp(before, null, ps); scrollToPage(after + 1);
  return ps;
}
function dupPage(i) {
  const src = E.pages[i], p = Object.assign({}, src, { id: uid(), items: src.items.map(it => Object.assign({}, it, { id: uid() })), at: Date.now() });
  const before = E.pages.map(x => x.id); E.pages.splice(i + 1, 0, p); markDirty(p); pagesOp(before, null, [p]); toast('Đã nhân đôi trang ' + (i + 1));
}
async function delPage(i) {
  if (E.pages.length <= 1) { toast('Sổ cần ít nhất 1 trang'); return; }
  const p = E.pages[i], before = E.pages.map(x => x.id);
  E.pages.splice(i, 1); S.del('pg', p.id).catch(() => {}); E.dirty.delete(p.id);
  pagesOp(before, null, [p]);
  toast('Đã xoá trang ' + (i + 1), 'Hoàn tác', () => doUndo());
}
function movePage(from, to) {
  if (from === to) return;
  const before = E.pages.map(x => x.id), [p] = E.pages.splice(from, 1); E.pages.splice(to, 0, p); pagesOp(before, null, []);
}
export function setPageTpl(i, spec) {
  const p = E.pages[i], keys = ['tpl', 'paper', 'opt', 'w', 'h', 'bg'], pick = o => Object.fromEntries(keys.map(k => [k, o[k]]));
  const before = pick(p); Object.assign(p, spec); const after = pick(p); markDirty(p);
  pushUndo({ tplc: p.id, before, after });
  layout(); clampView(); draw(); renderThumbs();
}
function addItems(i, end) {
  const p = E.pages[i];
  return [
    { emoji: '📄', label: end ? 'Giống trang cuối' : 'Trang mới sau trang này', sub: p.bg ? 'Giấy trắng' : tplById(p.tpl === 'ws' ? 'tian' : p.tpl).name, fn: () => addPage(i, null, true) },
    { emoji: '🎨', label: 'Chọn mẫu giấy…', fn: () => HOOKS.pickTemplate && HOOKS.pickTemplate({ title: 'Thêm trang', ok: 'Thêm trang', cur: p }).then(sp => sp && addPage(i, sp, true)) },
    { emoji: '✍️', label: 'Trang luyện chữ Hán…', fn: () => HOOKS.ws && HOOKS.ws(list => insertPages(i, list)) },
    { emoji: '📝', label: 'Giấy học từ vựng…', fn: () => import('./vocab.js').then(m => m.vocabSheet(list => insertPages(i, list))) },
    { emoji: '🌸', label: 'Trang mẫu trang trí…', fn: () => bujoPicker(i) },
    { emoji: '📑', label: 'Trang mục lục', fn: () => insertToc(-1) },
    { emoji: '🔗', label: 'Nút đi tới trang…', fn: () => pickPage('🔗 Liên kết tới trang', k => addLink(i, k)) },
    '-',
    { emoji: '📥', label: 'Thêm từ PDF / ảnh…', fn: () => HOOKS.addFiles && HOOKS.addFiles(E.nb).then(list => list && list.length && insertPages(i, list)) }
  ];
}
function addMenu(btn) { menu(btn, addItems(curPage())); }
// thêm trang (nút cuối sổ, bảng trang): cho chọn kiểu trang thay vì chép trang trước
function addChooser(i, end) {
  const L = addItems(i, end).filter(x => x && x !== '-' && x.emoji !== '🔗');
  const body = h(`<div class="addch">${L.map((x, k) => `<button type="button" class="addt ${k ? '' : 'pri'}" data-k="${k}"><span class="em">${x.emoji}</span><b>${esc(x.label.replace('…', ''))}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</button>`).join('')}</div>`);
  const sh = sheet({ title: '➕ Thêm trang', body, cls: 'small' });
  body.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; sh.close(); setTimeout(() => L[+b.dataset.k].fn(), 120); };
}
function moreMenu(btn) {
  const i = curPage(), p = E.pages[i];
  const po = E.penOnly;
  menu(btn, [
    !p.bg ? { emoji: '🎨', label: 'Đổi mẫu giấy', fn: () => HOOKS.pickTemplate && HOOKS.pickTemplate({ title: 'Mẫu giấy trang ' + (i + 1), ok: 'Áp dụng', cur: p }).then(sp => sp && setPageTpl(i, { tpl: sp.tpl, paper: sp.paper, opt: sp.opt || {}, w: sp.w, h: sp.h })) } : null,
    { emoji: '🧽', label: 'Xoá nội dung trang', fn: clearPage },
    { emoji: '📑', label: 'Mục lục', sub: E.pages.length + ' trang', fn: () => tocSheet() },
    { emoji: '🔎', label: 'Ô viết phóng to', on: !!E.zb, fn: () => toggleZoomBox() },
    { emoji: '📖', label: 'Đọc sách', sub: 'Lật trang như sách thật', fn: () => openReadMode() },
    { emoji: '📏', label: 'Thước kẻ', on: !!E.ruler, fn: () => toggleRuler() },
    { emoji: '🧮', label: 'Máy tính', sub: 'Viết tay · Khoa học · Giả lập', fn: () => openCalcTool() },
    { emoji: '📅', label: 'Lịch & nhắc giờ', fn: () => HOOKS.calendar && HOOKS.calendar({ insert: v => { const k = curPage(), pp = E.pages[k]; commitAdd(k, [{ id: uid(), t: 'x', x: 56, y: 70, w: Math.min(440, pp.w - 112), s: 13, c: '#1F2A44', v }]); draw(); toast('Đã chèn lịch tuần này'); } }) },
    { emoji: '🖨️', label: 'In sổ', fn: () => HOOKS.print && flush().then(() => HOOKS.print(E.nb, E.pages)) },
    { emoji: '📤', label: 'Xuất PDF', fn: () => HOOKS.exportPdf && flush().then(() => HOOKS.exportPdf(E.nb, E.pages)) },
    { emoji: '🔗', label: 'Gửi link xem', fn: () => import('./share.js').then(m => m.shareSheet(E.nb, E.pages, curPage(), flush)) },
    '-',
    { emoji: '✍️', label: 'Chỉ vẽ bằng bút', sub: po === 'on' ? 'Luôn bật' : po === 'off' ? 'Tắt' : 'Tự động', keep: false, fn: () => { E.penOnly = po === 'auto' ? 'on' : po === 'on' ? 'off' : 'auto'; setDev('penOnly', E.penOnly); toast(E.penOnly === 'on' ? 'Ngón tay chỉ để cuộn, vẽ bằng bút' : E.penOnly === 'off' ? 'Ngón tay cũng vẽ được (2 ngón để cuộn)' : 'Tự động: có bút thì ngón tay để cuộn'); } },
    { emoji: '👆', label: 'Chạm ngón hoàn tác', on: E.tap2, fn: () => { E.tap2 = !E.tap2; setDev('tap2', E.tap2); } },
    { emoji: '📐', label: 'Vừa màn hình', fn: () => { const k = curPage(); fit(); scrollToPage(k); } },
    { emoji: '🌓', label: 'Sáng / tối', fn: () => { HOOKS.theme && HOOKS.theme(); E.desk = null; draw(); } }
  ]);
}

/* ---------- bảng các trang ---------- */
function openDrawer() { $('.drawer', E.el).classList.add('on'); $('.dim', E.el).classList.add('on'); renderThumbs(true); }
function closeDrawer() { $('.drawer', E.el).classList.remove('on'); $('.dim', E.el).classList.remove('on'); }
let thObs = null;
function renderThumbs(force) {
  if (!E) return; const box = $('.thumbs', E.el); if (!force && !$('.drawer', E.el).classList.contains('on')) return;
  const cur = curPage();
  box.innerHTML = E.pages.map((p, i) => `<div class="th ${i === cur ? 'on' : ''}" data-i="${i}"><canvas width="${Math.round(p.w * 0.36)}" height="${Math.round(p.h * 0.36)}" style="aspect-ratio:${p.w}/${p.h}"></canvas><div class="n"><span>${i + 1}${p.name ? ' · ' + esc(p.name) : ''}</span><button data-pm="${i}" aria-label="Tuỳ chọn trang">${ic('more')}</button></div></div>`).join('') + '<button class="th addp" data-a="addend">＋ Trang</button>';
  if (thObs) thObs.disconnect();
  thObs = new IntersectionObserver(ents => ents.forEach(en => {
    if (!en.isIntersecting) return; const el = en.target, i = +el.dataset.i, p = E.pages[i]; thObs.unobserve(el);
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'); c.scale(cv.width / p.w, cv.height / p.h); drawPage(c, p, { sc: 0.4 });
    if (p.bg) Promise.resolve(renderPdfPage(p.bg, p, 0.4)).then(() => { if (cv.isConnected) { c.clearRect(0, 0, p.w, p.h); drawPage(c, p, { sc: 0.4 }); } }).catch(() => {});
  }), { root: box });
  $$('.th[data-i]', box).forEach(el => thObs.observe(el));
  const curEl = box.querySelector('.th.on'); if (curEl && force) curEl.scrollIntoView({ block: 'center' });
  // bấm / giữ để kéo đổi chỗ
  $$('.th[data-i]', box).forEach(el => {
    let hold = 0, drag = false, sy = 0;
    el.onpointerdown = e => {
      if (e.target.closest('[data-pm]')) return;
      sy = e.clientY; drag = false;
      hold = setTimeout(() => { drag = true; el.classList.add('drag'); try { el.setPointerCapture(e.pointerId); } catch (x) {} if (navigator.vibrate) navigator.vibrate(10); }, 380);
    };
    el.onpointermove = e => { if (!drag && Math.abs(e.clientY - sy) > 8) clearTimeout(hold); };
    el.onpointerup = e => {
      clearTimeout(hold);
      if (drag) {
        el.classList.remove('drag'); drag = false;
        const t = document.elementFromPoint(e.clientX, e.clientY), tt = t && t.closest('.th[data-i]');
        if (tt) movePage(+el.dataset.i, +tt.dataset.i);
        return;
      }
      if (Math.abs(e.clientY - sy) < 8) { scrollToPage(+el.dataset.i); if (isPhone()) closeDrawer(); else renderThumbs(); }
    };
  });
  $$('[data-pm]', box).forEach(b => b.onclick = e => {
    e.stopPropagation(); const i = +b.dataset.pm;
    menu(b, [
      { emoji: '➕', label: 'Thêm trang sau', fn: () => addChooser(i) },
      { emoji: '🏷️', label: 'Đặt tên trang', fn: () => namePage(i) },
      { emoji: '📑', label: 'Nhân đôi', fn: () => dupPage(i) },
      !E.pages[i].bg ? { emoji: '🎨', label: 'Đổi mẫu giấy', fn: () => HOOKS.pickTemplate && HOOKS.pickTemplate({ title: 'Mẫu giấy trang ' + (i + 1), ok: 'Áp dụng', cur: E.pages[i] }).then(sp => sp && setPageTpl(i, { tpl: sp.tpl, paper: sp.paper, opt: sp.opt || {}, w: sp.w, h: sp.h })) } : null,
      i > 0 ? { emoji: '⬆️', label: 'Lên trước', fn: () => movePage(i, i - 1) } : null,
      i < E.pages.length - 1 ? { emoji: '⬇️', label: 'Xuống sau', fn: () => movePage(i, i + 1) } : null,
      '-', { icon: 'trash', label: 'Xoá trang', danger: true, fn: () => delPage(i) }
    ], { align: 'left' });
  });
}

/* ===================================================================== */
/*                     Ô VIẾT PHÓNG TO (ZOOM BOX)                          */
/* ===================================================================== */
const ZB_M = 0.2; // phần lề phải: viết tới đây là ô tự chạy sang
function inR(x, y, r, s = 0) { return x >= r[0] - s && x <= r[0] + r[2] + s && y >= r[1] - s && y <= r[1] + r[3] + s; }
function zbH() { return E && E.zb && E.zbEl ? E.zbEl.offsetHeight : 0; }
function toggleZoomBox(on) {
  if (on == null) on = !E.zb;
  if (!on) { E.zb = null; clearTimeout(E.zbAdv); if (E.zbEl) E.zbEl.remove(); E.zbEl = null; E.el.classList.remove('zbon'); clampView(); draw(); return; }
  if (!['pen', 'hl', 'shape', 'eraser'].includes(E.tool)) setTool('pen');
  const i = curPage(), p = E.pages[i], w = clamp(dev('zbW', 170), 70, p.w);
  const [wx, wy] = toWorld(E.vw / 2, topOff() + 30), [, ly] = local(i, wx, wy);
  E.zb = { pi: i, x: 0, y: 0, w, left: Math.round(p.w * 0.07) };
  mountZb();
  moveZb(E.zb.left, clamp(ly, 24, p.h - 80), true);
  if (!dev('zbHint', false)) { setDev('zbHint', true); toast('🔎 Viết vào ô dưới · viết tới vùng xanh là ô tự chạy sang'); }
}
function mountZb() {
  const el = h(`<div class="zbox">
    <div class="zbw"><canvas class="zb0"></canvas><canvas class="zb1"></canvas><i class="zbm" title="Sang ô kế"></i></div>
    <div class="zbb">
      <button data-z="prev" aria-label="Lùi">◀</button><button data-z="next" aria-label="Tới">▶</button>
      <button data-z="nl" aria-label="Xuống dòng">↵</button><button data-z="in" aria-label="Phóng to">＋</button>
      <button data-z="out" aria-label="Thu nhỏ">－</button><button data-z="x" aria-label="Đóng ô phóng to">✕</button>
    </div></div>`);
  E.el.appendChild(el); E.el.classList.add('zbon');
  E.zbEl = el; E.zb0 = $('.zb0', el); E.zb1 = $('.zb1', el);
  el.addEventListener('click', ev => {
    const b = ev.target.closest('[data-z]'); if (!b || !E || !E.zb) return;
    const a = b.dataset.z, zb = E.zb, p = E.pages[zb.pi];
    if (a === 'x') toggleZoomBox(false);
    else if (a === 'next') zbNext(1);
    else if (a === 'prev') zbNext(-1);
    else if (a === 'nl') zbNewLine();
    else if (a === 'in' || a === 'out') {
      const cx = zb.x + zb.w / 2, cy = zb.y + (zb.h || 0) / 2;
      zb.w = clamp(zb.w * (a === 'in' ? 0.8 : 1.25), 70, Math.min(420, p.w)); setDev('zbW', Math.round(zb.w));
      zbDraw(); moveZb(cx - zb.w / 2, cy - zb.h / 2);
    }
  });
  $('.zbm', el).addEventListener('pointerdown', ev => { ev.stopPropagation(); if (ev.pointerType === 'pen' || !palmNow()) zbNext(1); });
  const c1 = E.zb1;
  ['touchstart', 'touchmove', 'touchend'].forEach(t => el.addEventListener(t, ev => { if (ev.cancelable && !ev.target.closest('button')) ev.preventDefault(); }, { passive: false }));
  c1.addEventListener('pointerdown', zbDown);
  c1.addEventListener('pointermove', ev => { if (E && E.zbAct && E.zbAct.pid === ev.pointerId) E.zbAct.move(ev); });
  c1.addEventListener('pointerup', zbUp);
  c1.addEventListener('pointercancel', zbUp);
  c1.addEventListener('contextmenu', ev => ev.preventDefault());
  requestAnimationFrame(() => { if (E) { clampView(); draw(); } });
}
function zbMapper() {
  const zb = E.zb, c1 = E.zb1, r = c1.getBoundingClientRect(), d = E.dpr, ctx = c1.getContext('2d');
  return {
    s: zb.s, ctx,
    pt: ev => [zb.x + (ev.clientX - r.left) / zb.s, zb.y + (ev.clientY - r.top) / zb.s],
    sp: ev => [ev.clientX - r.left, ev.clientY - r.top],
    tf: c => c.setTransform(d * zb.s, 0, 0, d * zb.s, -zb.x * d * zb.s, -zb.y * d * zb.s),
    clear: () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c1.width, c1.height); }
  };
}
function zbDown(e) {
  if (!E || !E.zb || E.zbAct) return;
  if (e.pointerType === 'touch' && (penOnlyNow() || palmNow())) return; // ngón tay / lòng bàn tay không viết
  if (e.pointerType === 'mouse' && e.button > 0) return;
  closeMenu(); finishText();
  if (e.pointerType === 'pen') { E.penAt = performance.now(); palmOff(); }
  clearTimeout(E.zbAdv);
  try { E.zb1.setPointerCapture(e.pointerId); } catch (x) {}
  if (!['pen', 'hl', 'shape', 'eraser'].includes(E.tool)) setTool('pen');
  const M = zbMapper(), i = E.zb.pi, base = { pid: e.pointerId, type: e.pointerType, t0: performance.now(), sx: M.sp(e)[0], w: E.zb1.clientWidth };
  E.zbAct = Object.assign(base, E.tool === 'eraser' ? eraseAct(i, M) : inkAct(e, i, 0, 0, M));
  E.zbAct.move(e);
}
function zbUp(e) {
  if (!E || !E.zbAct || E.zbAct.pid !== e.pointerId) return;
  const a = E.zbAct; E.zbAct = null;
  if (e.pointerType === 'pen') E.penUp = performance.now();
  const made = a.up(e);
  // nét bắt đầu trong vùng xanh bên phải → chờ chút rồi chạy sang ô kế
  if (made && a.sx > a.w * (1 - ZB_M)) { clearTimeout(E.zbAdv); E.zbAdv = setTimeout(() => { if (E && E.zb && !E.zbAct) zbNext(1); }, 750); }
}
function zbDraw() {
  if (!E || !E.zb || !E.zbEl) return;
  const zb = E.zb, p = E.pages[zb.pi]; if (!p) { zb.pi = Math.min(zb.pi, E.pages.length - 1); return; }
  const wrap = E.zb0.parentNode, cw = wrap.clientWidth, chh = wrap.clientHeight, d = E.dpr; if (!cw || !chh) return;
  const W = Math.round(cw * d), H = Math.round(chh * d);
  [E.zb0, E.zb1].forEach(c => { if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = cw + 'px'; c.style.height = chh + 'px'; } });
  zb.s = cw / zb.w; zb.h = chh / zb.s;
  const c = E.zb0.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = E.desk || (E.desk = deskColor()); c.fillRect(0, 0, W, H);
  c.setTransform(d * zb.s, 0, 0, d * zb.s, -zb.x * d * zb.s, -zb.y * d * zb.s);
  c.save(); c.beginPath(); c.rect(0, 0, p.w, p.h); c.fillStyle = '#fff'; c.fill(); c.clip();
  drawPage(c, p, { sc: zb.s * d, view: [zb.x, zb.y, zb.x + zb.w, zb.y + zb.h], playing: E.playing });
  c.restore();
}
function zbDragAct(e, x, y) {
  const zb = E.zb, sx = zb.x, sy = zb.y, z = E.z;
  E.act = { pid: e.pointerId, type: e.pointerType, t0: performance.now(), move(ev) { const [mx, my] = pos(ev); moveZb(sx + (mx - x) / z, sy + (my - y) / z, true, true); }, up() { draw(); } };
}
function moveZb(x, y, manual, noScroll) {
  const zb = E.zb, p = E.pages[zb.pi]; if (!p) return;
  if (!zb.h) zbDraw();
  zb.x = clamp(x, 0, Math.max(0, p.w - zb.w)); zb.y = clamp(y, 0, Math.max(0, p.h - (zb.h || 40)));
  if (manual) zb.left = zb.x;
  if (!noScroll) zbShow();
  draw();
}
function zbShow() { // ô xanh luôn nằm trong phần trang còn thấy (trên bảng viết)
  const zb = E.zb, L = E.lay[zb.pi]; if (!L) return;
  const top = topOff() + 8, bot = E.vh - zbH() - 12, y1 = E.oy + (L.y + zb.y) * E.z, y2 = y1 + (zb.h || 40) * E.z;
  if (y1 < top) E.oy += top - y1; else if (y2 > bot) E.oy -= y2 - bot;
  const x1 = E.ox + (L.x + zb.x) * E.z, x2 = x1 + zb.w * E.z;
  if (x1 < 8) E.ox += 8 - x1; else if (x2 > E.vw - 8) E.ox -= x2 - (E.vw - 8);
  clampView();
}
function zbNext(dir) {
  const zb = E.zb, p = E.pages[zb.pi], step = zb.w * (1 - ZB_M);
  if (dir > 0) { if (zb.x + zb.w >= p.w - 1) { zbNewLine(); return; } moveZb(zb.x + step, zb.y); }
  else { if (zb.x <= zb.left + 0.5 && zb.y > 0) { moveZb(p.w - zb.w, zb.y - zb.h); return; } moveZb(Math.max(zb.left <= zb.x - 1 ? zb.left : 0, zb.x - step), zb.y); }
}
function zbNewLine() {
  const zb = E.zb, p = E.pages[zb.pi], ny = zb.y + zb.h;
  if (ny + zb.h * 0.5 > p.h) {
    if (zb.pi < E.pages.length - 1) { zb.pi++; zbDraw(); moveZb(zb.left, 24); toast('→ Trang ' + (zb.pi + 1)); }
    else toast('Hết trang rồi, thêm trang mới để viết tiếp');
    return;
  }
  moveZb(zb.left, ny);
}

/* ---------- trang mẫu trang trí (bujo) ---------- */
async function bujoPicker(i) {
  const { BUJO, buildBujo } = await import('./bujo.js');
  const body = h(`<div class="bjg">${BUJO.map(b => `<button class="bj" data-bj="${b.k}"><div class="bjp"><span>${b.ico}</span></div><b>${b.n}</b></button>`).join('')}</div>`);
  const sh = sheet({ title: '🌸 Trang mẫu trang trí', body, wide: true });
  body.onclick = async e => {
    const b = e.target.closest('[data-bj]'); if (!b || !E) return;
    sh.close(); const sp = await buildBujo(b.dataset.bj); if (!sp || !E) return;
    const ps = insertPages(i, [sp]); ps.forEach(p => { p.name = sp.name; markDirty(p); });
    renderThumbs(); toast('🌸 Đã thêm trang mẫu · mọi chữ, nhãn, hình đều kéo / sửa / xoá được');
  };
  // ảnh xem trước từng mẫu
  for (const B of BUJO) {
    const sp = await buildBujo(B.k); if (!body.isConnected) return;
    const cv = await renderPageCanvas({ id: 'pv', w: 595, h: 842, tpl: sp.tpl, paper: sp.paper, opt: {}, items: sp.items }, 0.42, true);
    const box = body.querySelector(`[data-bj="${B.k}"] .bjp`); if (!box) return;
    cv.className = 'bjc'; box.innerHTML = ''; box.appendChild(cv);
  }
}

/* ===================================================================== */
/*                     MỤC LỤC · LIÊN KẾT · TÊN TRANG                     */
/* ===================================================================== */
function pageLabel(p, i, raw) {
  if (p.name) return p.name;
  const tx = p.items.find(it => it.t === 'x' && it.v && it.v.trim());
  if (tx) { const l = tx.v.trim().split('\n')[0]; return l.length > 40 ? l.slice(0, 40) + '…' : l; }
  return raw ? '' : 'Trang ' + (i + 1);
}
function namePage(i) {
  const p = E.pages[i];
  ask('Tên trang ' + (i + 1), p.name || '', { ph: 'Ví dụ: Bài 15 · Từ mới', max: 60 }).then(t => {
    if (t == null || !E) return; const v = t.trim().slice(0, 60);
    if (v) p.name = v; else delete p.name;
    markDirty(p); refreshTocs(); renderThumbs(); draw();
  });
}
function pageListHtml(skip) {
  return `<div class="toc">${E.pages.map((p, i) => i === skip ? '' : `<div class="toc-r" data-i="${i}"><b>${i + 1}</b><span>${esc(pageLabel(p, i))}</span><button class="ib" data-nm="${i}" aria-label="Đặt tên trang">✎</button></div>`).join('')}</div>`;
}
function tocSheet() {
  const sh = sheet({ title: '📑 Mục lục', body: pageListHtml(-1) + `<div class="toc-act"><button class="btn pri" data-tc="ins" type="button">＋ Chèn trang mục lục vào đầu sổ</button></div>`, cls: 'tocsh' });
  sh.body.addEventListener('click', ev => {
    const nm = ev.target.closest('[data-nm]'); if (nm) { ev.stopPropagation(); sh.close(); namePage(+nm.dataset.nm); return; }
    if (ev.target.closest('[data-tc]')) { sh.close(); insertToc(-1); return; }
    const r = ev.target.closest('.toc-r'); if (r) { sh.close(); scrollToPage(+r.dataset.i, true); }
  });
}
function pickPage(title, cb) {
  const cur = curPage();
  const sh = sheet({ title, body: pageListHtml(cur), cls: 'tocsh' });
  sh.body.addEventListener('click', ev => {
    const nm = ev.target.closest('[data-nm]'); if (nm) { ev.stopPropagation(); sh.close(); namePage(+nm.dataset.nm); return; }
    const r = ev.target.closest('.toc-r'); if (r) { sh.close(); cb(+r.dataset.i); }
  });
}
function addLink(i, k) {
  const p = E.pages[i], to = E.pages[k], w = 124, hh = 30;
  const [cx, cy] = viewCenter(i);
  const it = { id: uid(), t: 'ln', x: clamp(cx - w / 2, 4, p.w - w - 4), y: clamp(cy - hh / 2, 4, p.h - hh - 4), w, h: hh, to: to.id, tx: to.name || '' };
  if (it.tx) { it.w = clamp(60 + it.tx.length * 7.2, 90, 260); it.x = clamp(cx - it.w / 2, 4, p.w - it.w - 4); }
  commitAdd(i, [it]); draw();
  toast('🔗 Chạm nút để tới trang ' + (k + 1) + ' · kéo bằng công cụ chọn vùng');
}
function insertToc(after) {
  const n = E.pages.length, per = 22, specs = [], pages = E.pages.slice();
  const nP = Math.max(1, Math.ceil(n / per));
  for (let t = 0; t < nP; t++) {
    const items = [];
    items.push({ id: uid(), t: 'x', x: 56, y: 52, w: 480, s: 30, c: '#1F2A44', b: true, v: nP > 1 ? 'Mục lục (' + (t + 1) + '/' + nP + ')' : 'Mục lục' });
    items.push({ id: uid(), t: 'x', x: 58, y: 96, w: 480, s: 12, c: '#7A86A8', v: 'Chạm một dòng để tới trang đó' });
    pages.slice(t * per, (t + 1) * per).forEach((p, j) => {
      const k = t * per + j;
      items.push({ id: uid(), t: 'ln', r: 1, x: 56, y: 132 + j * 30, w: 483, h: 24, to: p.id, tx: pageLabel(p, k, true), n: k + 1 + nP });
    });
    specs.push({ tpl: 'blank', paper: 'white', items, name: 'Mục lục' });
  }
  const ps = insertPages(after, specs);
  ps.forEach(p => { p.name = 'Mục lục'; p.toc = 1; markDirty(p); });
  refreshTocs(); draw();
  renderThumbs();
  toast('📑 Đã thêm mục lục · chạm một dòng để tới trang');
}

/* ===================================================================== */
/*                      ẢNH · STICKER · GHI ÂM · DÁN                      */
/* ===================================================================== */
export async function imageToFile(file, maxSide = 2000) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Ảnh không mở được')); i.src = url; });
    const k = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
    const c = cv.getContext('2d'); c.drawImage(im, 0, 0, cv.width, cv.height);
    const png = /png|gif|webp/.test(file.type) && cv.width * cv.height < 1.2e6;
    const blob = await new Promise(r => cv.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.86));
    const id = uid(); await S.put('file', { id, blob, type: blob.type, name: file.name || 'anh', at: Date.now() });
    return { id, w: cv.width, h: cv.height };
  } finally { URL.revokeObjectURL(url); }
}
async function insertImage(fileList) {
  const files = fileList || await pickFile('image/*', true); if (!files.length) return;
  busy('Đang chèn ảnh…');
  try {
    const i = curPage(), p = E.pages[i]; let [cx, cy] = viewCenter(i); const news = [];
    for (const f of files) {
      const r = await imageToFile(f);
      const w = Math.min(p.w * 0.6, r.w), hh = w * r.h / r.w;
      news.push({ id: uid(), t: 'i', x: clamp(cx - w / 2, 0, p.w - w), y: clamp(cy - hh / 2, 0, Math.max(0, p.h - hh)), w, h: hh, f: r.id }); cx += 20; cy += 20;
    }
    commitAdd(i, news); setTool('lasso'); setSel(i, news.map(x => x.id));
  } catch (e) { toast(e.message || 'Không chèn được ảnh'); } finally { busy(false); }
}
function onPaste(e) {
  if (!E || E.editing) return;
  const items = Array.from((e.clipboardData && e.clipboardData.items) || []).filter(x => x.type.startsWith('image/'));
  if (items.length) { e.preventDefault(); insertImage(items.map(x => x.getAsFile()).filter(Boolean)); }
  else if (E.tool === 'lasso' || E.clip) { pasteClip(); }
}
export const STICKERS = {
  'Linh vật': [{ src: 'img/may.svg', w: 92, h: 78 }, { src: '../shared/banhmi.svg', w: 96, h: 90 }],
  'Nhãn': [['Quan trọng', '#FF6B81'], ['Ôn lại', '#4F7BEA'], ['Đã thuộc', '#2EB67D'], ['Hay sai', '#F59E0B'], ['Thi', '#9333EA'], ['Ghi nhớ', '#0EA5E9'], ['Ví dụ', '#14B8A6'], ['重点', '#E5484D'], ['生词', '#4F7BEA'], ['语法', '#9333EA']],
  'Học tập': '📚 ✏️ 📝 📌 📎 ⭐ 💡 ✅ ❌ ❓ ❗ 🎯 🔥 🏆 📖 🧠 🗓️ ⏰ 🎧 🔖'.split(' '),
  'Cảm xúc': '😀 😍 🥰 😎 🤔 😴 😭 😡 🥳 🤩 😅 😇 🙌 👍 👏 💪 💖 💯 ✨ 🎉'.split(' '),
  'Thiên nhiên': '🌸 🌼 🌈 ☀️ 🌙 ☁️ 🍀 🌷 🍁 🌻 🌊 ❄️ 🌵 🌿 🌺 ⛅'.split(' '),
  'Đồ ăn': '🍞 🧋 🍜 🍰 🍓 🍉 🥟 🍙 🍵 🍩 🍪 🍑 🥭 🍦 🥐 🍱'.split(' '),
  'Con vật': '🐱 🐶 🐼 🐰 🦊 🐻 🐥 🐳 🦄 🐢 🐨 🐯 🐷 🐸 🐧 🦋'.split(' ')
};
/** sửa nhãn đã dán: chữ, màu, kiểu — giữ nguyên tâm */
function labelEditor(i, it) {
  const body = h(`<div><div class="lbpvw"><canvas class="lbpv"></canvas></div><input class="inp lbin" type="text" maxlength="40"><div class="lbcols">${LB_COLS.filter(Boolean).map(c => `<button class="lbc" data-c="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('')}</div><div class="tg-s">Đổi kiểu</div><div class="lbks">${ST_KEYS.map(k => `<button class="lbk" data-k="${k}">${ST[k].n}</button>`).join('')}</div></div>`);
  const st0 = it.st || 'pill', cur = { lb: it.lb, c: it.c, st: st0, h: it.h };
  sheet({ title: '✏️ Sửa nhãn', body, actions: [{ label: 'Huỷ', fn: c => c() }, { label: 'Lưu', primary: true, fn: c => { save(); c(); } }] });
  const inp = $('.lbin', body); inp.value = cur.lb;
  function paint() {
    const hh = cur.h, w = labelW(cur.st, cur.lb || ' ', hh), cv = $('.lbpv', body), d = 2, pad = 10, sc = Math.min(1.6, 300 / (w + pad * 2));
    cv.width = Math.round((w + pad * 2) * sc * d); cv.height = Math.round((hh + pad * 2) * sc * d); cv.style.width = (w + pad * 2) * sc + 'px'; cv.style.height = (hh + pad * 2) * sc + 'px';
    const c = cv.getContext('2d'); c.scale(d * sc, d * sc); drawLabel(c, { x: pad, y: pad, w, h: hh, lb: cur.lb || ' ', st: cur.st, c: cur.c });
    $$('.lbc', body).forEach(b => b.classList.toggle('on', b.dataset.c === cur.c)); $$('.lbk', body).forEach(b => b.classList.toggle('on', b.dataset.k === cur.st));
  }
  const reload = () => want(fontFor(cur.st, cur.h, cur.lb), cur.lb).then(() => body.isConnected && paint());
  inp.oninput = () => { cur.lb = inp.value; paint(); reload(); };
  body.onclick = e => {
    const c = e.target.closest('.lbc'); if (c) { cur.c = c.dataset.c; paint(); return; }
    const k = e.target.closest('.lbk'); if (k) { cur.st = k.dataset.k; cur.h = it.h * labelH(cur.st) / labelH(st0); paint(); reload(); }
  };
  async function save() {
    const t = (cur.lb || '').trim(); if (!t || !E) return;
    await Promise.race([want(fontFor(cur.st, cur.h, t), t), new Promise(r => setTimeout(r, 1500))]);
    const hh = cur.h, w = labelW(cur.st, t, hh), n = Object.assign({}, it, { lb: t, c: cur.c, st: cur.st, h: hh, w, x: it.x + it.w / 2 - w / 2, y: it.y + it.h / 2 - hh / 2 });
    replaceItems(i, [it], [n], true); setSel(i, [n.id]);
  }
  paint(); reload(); setTimeout(() => inp.focus(), 250);
}
const LB_COLS = ['', '#FF6B81', '#FF8A65', '#F59E0B', '#FFD23F', '#2EB67D', '#14B8A6', '#0EA5E9', '#4F7BEA', '#9333EA', '#FF7AA2', '#8B5E4B', '#1F2A44'];
function stickerPicker() {
  const body = h('<div></div>');
  const sec = (g, inner, cls = '') => `<div class="tg-h">${g}</div><div class="stk ${cls}">${inner}</div>`;
  const st = { tx: dev('lbTx', ''), c: dev('lbC', '') };
  const lbBtn = k => `<button class="stlb" data-lb="${k}" title="${ST[k].n}"><canvas></canvas><small>${ST[k].n}</small></button>`;
  body.innerHTML = sec('Linh vật', STICKERS['Linh vật'].map((s, k) => `<button class="sti" data-g="Linh vật" data-k="${k}"><img src="${s.src}" alt=""></button>`).join('')) +
    sec('🌸 Hoa ép & vintage', VSTK.map(v => `<button class="stv" data-vs="${v.k}"><img src="${vstkSrc(v.k)}" alt="" loading="lazy"></button>`).join(''), 'vst') +
    `<div class="tg-h">Chữ trang trí & nhãn dán</div><div class="lbbar"><input class="inp lbin" type="text" maxlength="40" placeholder="Gõ chữ của bạn… (để trống = chữ mẫu)"><div class="lbcols">${LB_COLS.map(c => `<button class="lbc" data-c="${c}" style="${c ? 'background:' + c : ''}" aria-label="${c ? 'Màu ' + c : 'Màu mẫu'}">${c ? '' : '🎨'}</button>`).join('')}</div></div>` +
    `<div class="tg-s">✍️ Kiểu chữ</div><div class="stk lbs2">${ST_KEYS.filter(k => ST[k].g === 'chu').map(lbBtn).join('')}</div>` +
    `<div class="tg-s">🏷️ Nhãn</div><div class="stk lbs2">${ST_KEYS.filter(k => ST[k].g !== 'chu').map(lbBtn).join('')}</div>` +
    sec('Cắt dán', CUT_KEYS.map(k => `<button class="std cut" data-dd="${k}"><img src="${doodleUrl(k)}" alt=""></button>`).join(''), 'dds cuts') +
    sec('Hình vẽ trang trí', Object.keys(DOODLES).filter(k => !CUT_KEYS.includes(k)).map(k => `<button class="std ${doodleSize(k)[0] > 100 ? 'wide' : ''}" data-dd="${k}"><img src="${doodleUrl(k)}" alt=""></button>`).join(''), 'dds') +
    Object.keys(STICKERS).filter(g => g !== 'Linh vật' && g !== 'Nhãn').map(g => sec(g, STICKERS[g].map((e, k) => `<button class="ste" data-g="${g}" data-k="${k}">${e}</button>`).join(''))).join('');
  const sh = sheet({ title: '✨ Sticker', body, wide: true });
  const inp = $('.lbin', body); inp.value = st.tx;
  const paintCols = () => $$('.lbc', body).forEach(b => b.classList.toggle('on', b.dataset.c === st.c));
  function preview() {
    $$('.stlb', body).forEach(b => {
      const k = b.dataset.lb, S = ST[k], tx = st.tx || S.tx, hh = labelH(k), w = labelW(k, tx, hh), cv = b.querySelector('canvas'), d = 2, pad = 6;
      const sc = Math.min(1, 132 / (w + pad * 2)), W = (w + pad * 2) * sc, H = (hh + pad * 2) * sc;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const c = cv.getContext('2d'); c.scale(d * sc, d * sc); drawLabel(c, { x: pad, y: pad, w, h: hh, lb: tx, st: k, c: st.c || S.c });
    });
  }
  paintCols(); preview();
  // vẽ lại khi phông chữ tải xong
  Promise.all(ST_KEYS.map(k => want(fontFor(k, labelH(k), st.tx || ST[k].tx), st.tx || ST[k].tx))).then(() => { if (body.isConnected) preview(); });
  let pt = 0;
  inp.oninput = () => { st.tx = inp.value.trim(); setDev('lbTx', st.tx); clearTimeout(pt); pt = setTimeout(() => { preview(); Promise.all(ST_KEYS.map(k => want(fontFor(k, labelH(k), st.tx || ST[k].tx), st.tx || ST[k].tx))).then(() => body.isConnected && preview()); }, 120); };
  const place = (it) => {
    const i = curPage(), p = E.pages[i], [cx, cy] = viewCenter(i);
    it.id = uid(); it.t = 'k'; it.x = clamp(cx - it.w / 2, 0, Math.max(0, p.w - it.w)); it.y = clamp(cy - it.h / 2, 0, Math.max(0, p.h - it.h));
    commitAdd(i, [it]); sh.close(); setTool('lasso'); setSel(i, [it.id]);
  };
  body.onclick = async e => {
    const cb = e.target.closest('.lbc'); if (cb) { st.c = cb.dataset.c; setDev('lbC', st.c); paintCols(); preview(); return; }
    const lb = e.target.closest('[data-lb]');
    if (lb) {
      const k = lb.dataset.lb, S = ST[k], tx = st.tx || S.tx, hh = labelH(k);
      await Promise.race([want(fontFor(k, hh, tx), tx), new Promise(r => setTimeout(r, 1500))]);
      place({ lb: tx, st: k, c: st.c || S.c, w: labelW(k, tx, hh), h: hh }); return;
    }
    const vs = e.target.closest('[data-vs]');
    if (vs) { const [w, hh] = vstkSize(vs.dataset.vs, 110); place({ src: vstkSrc(vs.dataset.vs), w, h: hh }); return; }
    const dd = e.target.closest('[data-dd]');
    if (dd) { const [w, hh] = doodleSize(dd.dataset.dd); place({ src: 'deco:' + dd.dataset.dd, w, h: hh }); return; }
    const b = e.target.closest('[data-g]'); if (!b) return;
    const s = STICKERS[b.dataset.g][+b.dataset.k];
    if (typeof s === 'string') place({ e: s, w: 56, h: 56 });
    else place({ src: s.src, w: s.w, h: s.h });
  };
}
/* ghi âm */
let rec = null;
async function toggleRec() { if (rec) stopRec(); else startRec(); }
async function startRec() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Máy này chưa hỗ trợ ghi âm trên web'); return; }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Chưa được phép dùng micro'); return; }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', ''].find(t => !t || MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const t0 = Date.now(), pi = curPage(), [cx, cy] = viewCenter(pi);
  rec = { mr, stream, t0, chunks, pi, cx, cy };
  const bar = h(`<div class="recbar"><span class="dot"></span><span class="tm">0:00</span><button type="button">Dừng & lưu</button></div>`);
  E.el.appendChild(bar); rec.bar = bar; bar.querySelector('button').onclick = () => stopRec();
  rec.tick = setInterval(() => { const s = Math.round((Date.now() - t0) / 1000); bar.querySelector('.tm').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= 600) stopRec(); }, 300);
  $('[data-x="mic"]', E.el).classList.add('rec');
  mr.start(250);
}
function stopRec(discard) {
  if (!rec) return; const r = rec; rec = null;
  clearInterval(r.tick); if (r.bar) r.bar.remove(); if (E) $('[data-x="mic"]', E.el).classList.remove('rec');
  r.mr.onstop = async () => {
    r.stream.getTracks().forEach(t => t.stop());
    if (discard || !E) return;
    const blob = new Blob(r.chunks, { type: r.mr.mimeType || 'audio/webm' }); if (!blob.size) return;
    const id = uid(); await S.put('file', { id, blob, type: blob.type, name: 'ghi-am', at: Date.now() });
    const p = E.pages[r.pi], it = { id: uid(), t: 'au', f: id, d: (Date.now() - r.t0) / 1000, x: clamp(r.cx - AU_W / 2, 4, p.w - AU_W - 4), y: clamp(r.cy - AU_H / 2, 4, p.h - AU_H - 4) };
    commitAdd(r.pi, [it]); draw(); toast('🎙️ Đã lưu ghi âm. Chạm vào để nghe');
  };
  try { r.mr.stop(); } catch (e) {}
}
async function playAudio(it) {
  if (E.playing === it.id) { stopAudio(); return; }
  stopAudio();
  let f = await S.get('file', it.f);
  if (!f && window.BM_SYNC && window.BM_SYNC.fetchRec) { toast('Đang tải ghi âm…'); await window.BM_SYNC.fetchRec('somay', 'file', it.f); f = await S.get('file', it.f); }
  if (!f) { toast('Ghi âm chưa về tới máy này'); return; }
  const blob = f.blob instanceof Blob ? f.blob : new Blob([f.buf || f.blob], { type: f.type });
  const a = new Audio(URL.createObjectURL(blob)); E.audio = a; E.playing = it.id; draw();
  a.onended = () => stopAudio(); a.play().catch(() => { toast('Không phát được ghi âm'); stopAudio(); });
}
function stopAudio() { if (!E) return; if (E.audio) { try { E.audio.pause(); URL.revokeObjectURL(E.audio.src); } catch (e) {} } E.audio = null; E.playing = null; draw(); }

/* ---------- phím tắt ---------- */
function onKey(e) {
  if (!E) return;
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'Escape') finishText(); return; }
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
  if (mod && k === 'y') { e.preventDefault(); doRedo(); return; }
  if (mod && k === 'c' && E.sel) { copySel(); return; }
  if (mod && k === 'x' && E.sel) { copySel(); replaceItems(E.sel.pi, selItems(), [], true); clearSel(); return; }
  if (mod && k === 'd' && E.sel) { e.preventDefault(); $('.selmenu [data-m="dup"]', E.el)?.click(); return; }
  if ((k === 'delete' || k === 'backspace') && E.sel) { replaceItems(E.sel.pi, selItems(), [], true); clearSel(); return; }
  if (k === 'escape') { clearSel(); closeDrawer(); return; }
  if (k === ' ') { E.space = true; addEventListener('keyup', function u(ev) { if (ev.key === ' ') { if (E) E.space = false; removeEventListener('keyup', u); } }); return; }
  if (mod) return;
  const map = { p: 'pen', h: 'hl', e: 'eraser', l: 'lasso', s: 'shape', t: 'text', w: 'tape' };
  if (map[k]) setTool(map[k], false);
  if (k === 'pagedown' || k === 'arrowdown') { E.oy -= E.vh * (k === 'pagedown' ? 0.85 : 0.1); clampView(); draw(); }
  if (k === 'pageup' || k === 'arrowup') { E.oy += E.vh * (k === 'pageup' ? 0.85 : 0.1); clampView(); draw(); }
}
export { renderPageCanvas, imageOf, PAPERS };

/* ===================================================================== */
/*                     THƯỚC KẺ (kéo 1 ngón, xoay 2 ngón)                 */
/* ===================================================================== */
const RU_H = 96, CM = 72 / 2.54; // trang tính bằng pt: 1 cm = 28,35 pt
function toggleRuler(on) {
  on = on == null ? !E.ruler : on;
  { const b = $('.lr[data-a="ruler"]', E.el); if (b) b.classList.toggle('on', !!on); }
  if (!on) { E.ruler = null; E.rg = null; const el = $('.ruler', E.el); if (el) el.remove(); return; }
  const sv = dev('ruler', null);
  E.ruler = { x: sv ? clamp(sv[0], 40, E.vw - 40) : E.vw / 2, y: sv ? clamp(sv[1], 60, E.vh - 60) : E.vh * 0.62, a: sv ? sv[2] : 0 };
  const el = h('<div class="ruler" aria-hidden="true"><canvas></canvas><span class="ru-ang"></span></div>');
  E.stage.appendChild(el); E.ruZ = 0; rulerPaint();
  if (!dev('ruTip', 0)) { setDev('ruTip', 1); toast('📏 Một ngón kéo thước · hai ngón xoay · vẽ sát cạnh là ra đường thẳng'); }
}
function rulerLen() { return Math.ceil(Math.hypot(E.vw, E.vh) * 2.2); }
function rulerLocal(x, y) { const R = E.ruler, c = Math.cos(R.a), s = Math.sin(R.a), dx = x - R.x, dy = y - R.y; return [dx * c + dy * s, -dx * s + dy * c]; }
function rulerWorld(u, v) { const R = E.ruler, c = Math.cos(R.a), s = Math.sin(R.a); return [R.x + u * c - v * s, R.y + u * s + v * c]; }
function rulerHit(x, y) { const [, v] = rulerLocal(x, y); return Math.abs(v) <= RU_H / 2; }
/* nét bắt đầu trên thước hoặc sát cạnh → bám theo cạnh gần nhất */
function rulerSnapStart(x, y, pw) {
  if (!E.ruler) return null;
  const [, v] = rulerLocal(x, y), H = RU_H / 2;
  if (Math.abs(v) > H + 30) return null;
  const top = Math.abs(v + H) <= Math.abs(v - H), edge = top ? -H : H;
  return { v: edge + (top ? -1 : 1) * (pw / 2 + 1.5) };
}
function rulerProject(rs, x, y) { const [u] = rulerLocal(x, y); return rulerWorld(u, rs.v); }
function rulerDown() { // số ngón đang giữ thước thay đổi → bắt đầu lại phép kéo/xoay
  const ps = [...E.ptrs.values()].filter(p => p.ru);
  if (!ps.length) { E.rg = null; const R = E.ruler; if (R) setDev('ruler', [R.x, R.y, R.a]); const b = $('.ru-ang', E.el); if (b) b.classList.remove('on'); return; }
  const R = E.ruler;
  E.rg = { t: E.rg ? E.rg.t : performance.now(), n: ps.length, x0: ps[0].x, y0: ps[0].y, rx: R.x, ry: R.y, ra: R.a, p: ps.slice(0, 2).map(p => [p.x, p.y]) };
}
function rulerMove() {
  const g = E.rg, R = E.ruler; if (!g || !R) return;
  const ps = [...E.ptrs.values()].filter(p => p.ru);
  if (ps.length !== g.n) { rulerDown(); return; }
  if (ps.length === 1) { R.x = g.rx + ps[0].x - g.x0; R.y = g.ry + ps[0].y - g.y0; }
  else {
    const [a0, b0] = g.p, a1 = [ps[0].x, ps[0].y], b1 = [ps[1].x, ps[1].y];
    const ang0 = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]), ang1 = Math.atan2(b1[1] - a1[1], b1[0] - a1[0]);
    let a = g.ra + (ang1 - ang0);
    const deg = a * 180 / Math.PI, near = Math.round(deg / 45) * 45; if (Math.abs(deg - near) < 2.5) a = near * Math.PI / 180; // hít vào 0°, 45°, 90°
    const m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], m1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2];
    // xoay quanh trung điểm hai ngón
    const da = a - g.ra, c = Math.cos(da), s = Math.sin(da), dx = g.rx - m0[0], dy = g.ry - m0[1];
    R.x = m1[0] + dx * c - dy * s; R.y = m1[1] + dx * s + dy * c; R.a = a;
    const b = $('.ru-ang', E.el); if (b) { let d = Math.round(((a * 180 / Math.PI) % 180 + 180) % 180); if (d > 90) d = 180 - d; b.textContent = d + '°'; b.classList.add('on'); }
  }
  R.x = clamp(R.x, -E.vw, 2 * E.vw); R.y = clamp(R.y, -40, E.vh + 40);
  rulerPlace();
}
function rulerPlace() {
  const el = $('.ruler', E.el), R = E.ruler; if (!el || !R) return;
  const L = rulerLen();
  el.style.width = L + 'px'; el.style.height = RU_H + 'px';
  el.style.transform = `translate(${R.x - L / 2}px, ${R.y - RU_H / 2}px) rotate(${R.a}rad)`;
  const b = $('.ru-ang', el); if (b) b.style.left = L / 2 + 'px';
}
function rulerPaint() {
  const el = $('.ruler', E.el); if (!el) return;
  rulerPlace();
  const L = rulerLen(), d = E.dpr || 1, z = E.z;
  if (E.ruZ === z && E.ruL === L) return; E.ruZ = z; E.ruL = L;
  const cv = $('canvas', el); cv.width = Math.round(L * d); cv.height = Math.round(RU_H * d); cv.style.width = L + 'px'; cv.style.height = RU_H + 'px';
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  c.fillStyle = 'rgba(126,190,238,.62)'; c.fillRect(0, 0, L, RU_H);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, L, 1.5); c.fillRect(0, RU_H - 1.5, L, 1.5);
  c.strokeStyle = 'rgba(28,52,84,.85)'; c.fillStyle = 'rgba(28,52,84,.9)'; c.lineWidth = 1;
  const mid = L / 2;
  // cạnh trên: cm, vạch mm
  const mm = CM / 10 * z, stepMm = mm < 3.2 ? 5 : 1;
  c.font = '600 11px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top';
  for (let k = -Math.floor(mid / mm); k * mm <= mid; k++) {
    if (k % stepMm) continue;
    const x = mid + k * mm, cm = k % 10 === 0, half = k % 5 === 0;
    const hh = cm ? 18 : half ? 12 : 7;
    c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, hh); c.stroke();
    if (cm && (CM * z > 26 || k % 20 === 0)) c.fillText(Math.abs(k / 10) + ' cm', x, 20);
  }
  // cạnh dưới: inch, vạch 1/8
  const inch = 72 * z, e8 = inch / 8; c.textBaseline = 'bottom';
  for (let k = -Math.floor(mid / e8); k * e8 <= mid; k++) {
    const x = mid + k * e8, full = k % 8 === 0, hf = k % 4 === 0, q = k % 2 === 0;
    if (!q && e8 < 4) continue;
    const hh = full ? 18 : hf ? 13 : q ? 9 : 6;
    c.beginPath(); c.moveTo(x + .5, RU_H); c.lineTo(x + .5, RU_H - hh); c.stroke();
    if (full && k) c.fillText(Math.abs(k / 8) + ' inch', x, RU_H - 20);
  }
}

/** nạp module phụ; lỡ bản lưu trong máy bị hỏng (vd. tải dở) thì tải thẳng từ mạng, vẫn lỗi thì báo rõ */
function lazy(n) {
  return import('./' + n + '.js').catch(e => {
    console.warn('[lazy]', n, e);
    const v = (new URL(import.meta.url).searchParams.get('v') || '') + '&r=' + Date.now();
    return import(new URL('./' + n + '.js?v=' + v, import.meta.url).href);
  }).catch(e => { toast('Chưa mở được (' + (e && e.message || 'lỗi tải') + '). Kiểm tra mạng rồi thử lại nha'); throw e; });
}
function openReadMode() { flush(); lazy('read').then(m => m.openReader({ pages: E.pages, start: curPage(), title: E.nb.title || '', onClose: i => { if (E) scrollToPage(i); } })).catch(() => {}); }
function openCalcTool() { return lazy('calc').then(m => m.openCalc({ insert: insertText })); }
/** ghi 1 khung chữ vào giữa chỗ đang xem (né chữ đã có) */
function insertText(v) { { const k = curPage(), pp = E.pages[k], [cx, cy] = viewCenter(k), w = Math.min(360, pp.w - 40); const x = clamp(cx - w / 2, 20, pp.w - w - 20), hh = 13 * 1.45 * (v.split('\n').length + 0.6); let y = clamp(cy - 40, 20, pp.h - 60);
      for (let n = 0; n < 40; n++) { const hit = pp.items.find(it => it.t === 'x' && !it.g && (() => { const bx = bbox(it); return bx && bx[0] < x + w && bx[2] > x && bx[1] < y + hh && bx[3] > y; })()); if (!hit) break; y = bbox(hit)[3] + 10; }
      const it = { id: uid(), t: 'x', x, y: Math.min(y, pp.h - 40), w, s: 13, c: '#1F2A44', v }; commitAdd(k, [it]); setSel(k, [it.id]); toast('Kéo khung để dời chỗ khác'); } }
