/* Sổ Mây · khởi động, kệ sổ, mẫu sổ, chọn mẫu giấy */
import { $, $$, h, esc, ic, uid, clamp, toast, sheet, menu, ask, confirmBox, pickFile, busy, fmtAgo, isPhone } from './ui.js';
import * as S from './store.js';
import { MASCOT, BUBBLE, TET } from './mascot.js';
import { ART, artUrl } from './covers.js';
import { TPLS, GROUPS, STARTERS, PAPERS, drawPaper, tplById, fmtD } from './tpl.js';
import * as ED from './editor.js';
import { renderPageCanvas, pdfjs } from './render.js';

const app = $('#app');
/* ---------- giao diện sáng / tối ---------- */
function theme() {
  const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const t = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t;
  try { localStorage.setItem('sm.dev.theme', t); } catch (e) {}
  paintTheme();
}
function isDark() { return (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'; }
function paintTheme() { $$('[data-theme-b]').forEach(b => { b.innerHTML = isDark() ? '☀️' : '🌙'; }); }

/* ---------- bìa sổ ---------- */
export const COVERS = [
  { a: '#6C8CFF', b: '#4F6BEA', e: '📘' }, { a: '#FF8FA3', b: '#F25F7E', e: '🌸' }, { a: '#5ED3A8', b: '#22A57A', e: '🍀' },
  { a: '#FFC65C', b: '#F59E0B', e: '⭐' }, { a: '#FF9F6E', b: '#F2703A', e: '☀️' }, { a: '#B18CFF', b: '#8A5CF0', e: '🔮' },
  { a: '#57C7F0', b: '#1E9BD0', e: '🐳' }, { a: '#F48FB1', b: '#C2477A', e: '✍️' }, { a: '#FFB4C6', b: '#FF8FB0', e: '💖' },
  { a: '#7ED6A0', b: '#3FAE6E', e: '💰' }, { a: '#8EA2C8', b: '#5B6E96', e: '🃏' }, { a: '#2F3A57', b: '#1B2236', e: '🌙' },
  ...ART.map(x => ({ a: x.a, b: x.b, e: '', art: x.k, n: x.n, img: !!x.img }))
];
export const ART0 = 12; // bìa có hình bắt đầu từ đây
const STARTER_ART = { plan12: 'pSakura', week: 'pMeadow', day: 'pCitrus', todo: 'pBerry', vocab: 'pHydra', hanzi: 'pMeadow', exam: 'pNight', oli: 'pWhale', budget: 'pCitrus', journal: 'pCat', flash: 'pBerry', cornell: 'pWhale' };
// bìa vẽ tay (ChatGPT) để chọn ngẫu nhiên khi tạo sổ
const IMG_COV = () => COVERS.map((c, i) => c.img ? i : -1).filter(i => i >= 0);
const rndCov = () => { const L = IMG_COV(); return L[Math.floor(Math.random() * L.length)]; };
const PATS = ['', 'repeating-linear-gradient(45deg,rgba(255,255,255,.13) 0 10px,transparent 10px 20px)', 'radial-gradient(rgba(255,255,255,.22) 1.6px,transparent 1.8px) 0 0/14px 14px', 'linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px) 0 0/16px 16px,linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px) 0 0/16px 16px'];
function coverBg(cv) { const c = COVERS[cv.c % COVERS.length]; if (c.art) return `${artUrl(c.art)} center / cover no-repeat, linear-gradient(160deg, ${c.a}, ${c.b})`; return (PATS[cv.p || 0] ? PATS[cv.p || 0] + ',' : '') + `linear-gradient(160deg, ${c.a}, ${c.b})`; }
function coverHtml(nb, cls = '') {
  const cv = nb.cover || { c: 0 }, c = COVERS[cv.c % COVERS.length];
  if (nb.thumb && !nb.lock) return `<div class="cov paper ${cls}"><img class="thumb" src="${nb.thumb}" alt=""><div class="gloss"></div></div>`;
  const emo = c.art ? '' : (cv.e || c.e);
  return `<div class="cov ${c.art ? 'art' : ''} ${cls}" style="background:${coverBg(cv)}"><div class="spine"></div><div class="band"></div><div class="lab">${esc(nb.title)}</div>${emo ? `<div class="emo">${emo}</div>` : ''}<div class="gloss"></div></div>`;
}

/* ===================================================================== */
/*                                  KỆ SỔ                                 */
/* ===================================================================== */
const L = { tab: 'nb', folder: '', q: '', sort: 'at' };
let NBS = [];
async function loadNbs() { NBS = (await S.all('nb')).filter(Boolean); return NBS; }
async function showLib() {
  ED.closeEditor();
  document.title = 'Sổ Mây · Ghi chú viết tay';
  app.innerHTML = '';
  const el = h(`<div id="lib">
    <header class="top"><div class="brand">${MASCOT}<span class="nm">Sổ <b>Mây</b></span></div>
      <label class="search">${ic('search')}<input type="search" placeholder="Tìm sổ, chữ viết tay…" aria-label="Tìm"></label>
      <button class="rb" data-sync title="Đồng bộ mọi máy" aria-label="Đồng bộ">${ic('cloud')}<span class="dot"></span></button>
      <button class="rb" data-theme-b title="Sáng / tối" aria-label="Sáng tối"></button></header>
    <main class="wrap">
      <section class="hero"><div class="txt"><span class="hi">${greet()}</span><h1>Hôm nay mình <em>ghi gì</em> nè?</h1>
        <div class="quick"><button class="qk pri" data-q="new">${ic('plus')}Sổ mới</button><button class="qk" data-q="pdf">📄 Nhập PDF</button><button class="qk" data-q="ws">✍️ Luyện chữ Hán</button><button class="qk" data-q="cal">📅 Lịch</button><button class="qk" data-q="cv">📄 CV</button><button class="qk" data-q="cards">🃏 Ôn thẻ <span class="n" hidden></span></button></div></div>
        <span class="bubble">${BUBBLE}</span>${MASCOT}${TET ? TETFX : ''}</section>
      <div id="syncnote"></div>
      <nav class="tabs" role="tablist">
        <button class="tab" data-tab="nb">📚 Sổ của tôi</button><button class="tab" data-tab="tpl">✨ Mẫu sổ</button><button class="tab" data-tab="cards">🃏 Thẻ ghi nhớ</button><button class="tab" data-tab="voc">📝 Học từ vựng</button><button class="tab" data-tab="trash">🗑️ Thùng rác</button>
      </nav>
      <div id="libbody"></div>
    </main></div>`);
  app.appendChild(el);
  paintTheme();
  $('[data-theme-b]', el).onclick = theme;
  $('[data-sync]', el).onclick = () => window.BM_SYNC ? window.BM_SYNC.open() : toast('Đồng bộ chưa sẵn sàng');
  const si = $('.search input', el); si.value = L.q;
  si.oninput = () => { L.q = si.value.trim(); if (L.tab !== 'nb' && L.q) L.tab = 'nb'; paintLib(); };
  $$('.tab', el).forEach(b => b.onclick = () => { L.tab = b.dataset.tab; paintLib(); });
  el.querySelector('.quick').onclick = e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const q = b.dataset.q;
    if (q === 'new') newNotebook();
    else if (q === 'pdf') importPdfNotebook();
    else if (q === 'ws') HOOKS_EXT.wsNotebook ? HOOKS_EXT.wsNotebook() : toast('Đang chuẩn bị…');
    else if (q === 'cards') { L.tab = 'cards'; paintLib(); }
    else if (q === 'cal') import('./cal.js').then(m => m.openCalendar());
    else if (q === 'cv') import('./cv.js').then(m => m.cvSheet(makeCV));
  };
  syncUi();
  await loadNbs(); purgeOld();
  paintLib();
}
const LANT = '<svg viewBox="0 0 40 74" aria-hidden="true"><path d="M20 0v12" stroke="#B5592E" stroke-width="2"/><rect x="13" y="10" width="14" height="6" rx="2" fill="#FFC93C"/><ellipse cx="20" cy="32" rx="17" ry="16" fill="#E8312F"/><path d="M20 16c-6 4-6 28 0 32M20 16c6 4 6 28 0 32M10 19c-6 8-6 18 0 26M30 19c6 8 6 18 0 26" fill="none" stroke="#B3171A" stroke-width="1.4"/><ellipse cx="14" cy="26" rx="3" ry="5" fill="#fff" opacity=".25"/><rect x="13" y="47" width="14" height="5" rx="2" fill="#FFC93C"/><path d="M16 52v16M20 52v20M24 52v16" stroke="#FFC93C" stroke-width="1.8" stroke-linecap="round"/></svg>';
const TETFX = '<div class="tetfx" aria-hidden="true"><span class="lan l1">' + LANT + '</span><span class="lan l2">' + LANT + '</span>' + Array.from({ length: 12 }, (_, i) => `<i style="--x:${48 + (i * 37 + 11) % 50}%;--d:${7 + (i * 5) % 6}s;--w:${-(i * 1.7).toFixed(1)}s;--c:${i % 3 ? '#FFD23F' : '#FF9EC0'}"></i>`).join('') + '</div>';
function greet() { if (TET) return '🧧 Chúc mừng năm mới'; const hr = new Date().getHours(); return hr < 11 ? '☀️ Chào buổi sáng' : hr < 14 ? '🌤️ Chào buổi trưa' : hr < 18 ? '🌇 Chào buổi chiều' : '🌙 Chào buổi tối'; }
function syncUi() {
  const b = $('[data-sync]'); if (!b || !window.BM_SYNC) return;
  const s = window.BM_SYNC.state();
  b.dataset.s = !s.auth ? 'off' : s.err ? 'err' : (s.busy || s.pending) ? 'busy' : 'ok';
  b.title = !s.auth ? 'Đăng nhập để thấy sổ trên mọi máy' : s.err ? 'Chưa đồng bộ được' : 'Đã đồng bộ · ' + s.name;
  const n = $('#syncnote'); if (!n) return;
  n.innerHTML = s.on && !s.auth ? `<div class="syncnote"><span class="em">☁️</span><span><b>Mở sổ trên mọi máy</b>Đăng nhập 1 lần trên iPad, điện thoại, máy tính</span><button class="btn pri" data-login>Đăng nhập</button></div>` : '';
  const l = n.querySelector('[data-login]'); if (l) l.onclick = () => window.BM_SYNC.open();
}
window.BM_SYNC_ON_UI = () => { syncUi(); };
addEventListener('bm-sync', async () => { if (!ED.isOpen() && $('#lib')) { await loadNbs(); paintLib(); } });

function paintLib() {
  const body = $('#libbody'); if (!body) return;
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === L.tab));
  const live = NBS.filter(n => !n.del), trash = NBS.filter(n => n.del);
  $('.tab[data-tab="trash"]').innerHTML = '🗑️ Thùng rác' + (trash.length ? ' <span class="c">' + trash.length + '</span>' : '');
  if (L.tab === 'nb') {
    const folders = [...new Set(live.map(n => n.folder).filter(Boolean))].sort();
    let list = live;
    if (L.folder === '★') list = list.filter(n => n.fav); else if (L.folder) list = list.filter(n => n.folder === L.folder);
    if (L.q) { const q = fold(L.q); list = live.filter(n => fold(n.title).includes(q) || (n.ocr && !n.lock && fold(n.ocr).includes(q))); }
    list = list.slice().sort(L.sort === 'name' ? (a, b) => a.title.localeCompare(b.title, 'vi') : (a, b) => (b.at || 0) - (a.at || 0));
    body.innerHTML = `<div class="subbar"><button class="chip ${!L.folder ? 'on' : ''}" data-f="">Tất cả</button><button class="chip ${L.folder === '★' ? 'on' : ''}" data-f="★">⭐ Yêu thích</button>${folders.map(f => `<button class="chip ${L.folder === f ? 'on' : ''}" data-f="${esc(f)}">${ic('folder')}${esc(f)}</button>`).join('')}<span class="sp"></span><button class="chip" data-sort>${ic('sort')}${L.sort === 'name' ? 'Theo tên' : 'Mới sửa'}</button></div>
      <div class="shelf">${L.q ? '' : `<button class="nb new" data-new><div class="cov"><div class="in"><span class="pl">${ic('plus')}</span>Sổ mới</div></div></button>`}
      ${list.map(n => `<div class="nb" data-id="${n.id}"><button class="cvb" data-open="${n.id}" aria-label="${esc(n.title)}" style="display:block;width:100%">${coverHtml(n, n.land ? 'land' : '')}</button>${n.fav ? '<span class="fav">⭐</span>' : ''}${n.lock ? '<span class="lk">🔒</span>' : ''}
        <div class="meta"><div><div class="t">${esc(n.title)}</div><div class="d">${fmtAgo(n.at || n.created || Date.now())} · ${n.n || (n.pages || []).length} trang</div></div><button class="mb" data-m="${n.id}" aria-label="Tuỳ chọn">${ic('more')}</button></div></div>`).join('')}</div>
      ${!list.length ? `<div class="empty">${MASCOT}<div>${L.q ? 'Không thấy sổ nào khớp “' + esc(L.q) + '”' : 'Chưa có sổ nào ở đây'}</div></div>` : ''}`;
    $$('[data-f]', body).forEach(b => b.onclick = () => { L.folder = b.dataset.f; paintLib(); });
    $('[data-sort]', body).onclick = () => { L.sort = L.sort === 'at' ? 'name' : 'at'; paintLib(); };
    const nw = $('[data-new]', body); if (nw) nw.onclick = newNotebook;
    $$('[data-open]', body).forEach(b => b.onclick = () => go(b.dataset.open));
    $$('[data-m]', body).forEach(b => b.onclick = () => nbMenu(b, NBS.find(n => n.id === b.dataset.m)));
    $$('.nb[data-id]', body).forEach(longPress);
  } else if (L.tab === 'tpl') {
    body.innerHTML = `<div class="tiles">${STARTERS.map((s, i) => { const c = COVERS[s.cover]; return `<button class="tile" data-st="${i}" style="--a:${c.a};--b:${c.b}"><span class="ti">${s.ico}</span><b>${esc(s.name)}</b><small>${s.make(fmtD(new Date())).length} trang · bấm là dùng</small><span class="pv"><canvas width="184" height="248"></canvas></span></button>`; }).join('')}</div>
      <div class="sec-h">🌸 Trang mẫu trang trí <small>chạm là dùng · sửa được mọi chữ, nhãn, hình</small></div><div class="bjg" id="bjall"></div>
      <div class="sec-h">🧾 Mẫu giấy <small>${TPLS.length} loại, chọn khi tạo sổ hoặc thêm trang</small></div><div class="tgrid" id="tplall"></div>`;
    paintBujo($('#bjall'));
    $$('[data-st]', body).forEach(b => {
      const s = STARTERS[+b.dataset.st], sp = s.make(fmtD(new Date()))[0], cv = b.querySelector('canvas'), c = cv.getContext('2d');
      c.scale(cv.width / 595, cv.height / 842); drawPaper(c, { w: 595, h: 842, tpl: sp.tpl, paper: sp.paper || 'white', opt: sp.opt || {} });
      b.onclick = () => makeStarter(s);
    });
    const g = $('#tplall'); g.innerHTML = TPLS.map(t => `<button class="tp" data-t="${t.id}"><canvas width="160" height="226"></canvas>${esc(t.name)}</button>`).join('');
    $$('.tp', g).forEach(b => { const cv = b.querySelector('canvas'), c = cv.getContext('2d'); c.scale(160 / 595, 226 / 842); drawPaper(c, { w: 595, h: 842, tpl: b.dataset.t, paper: 'white', opt: {} }); b.onclick = () => newNotebook({ tpl: b.dataset.t }); });
  } else if (L.tab === 'voc') {
    const vl = live.filter(n => n.vocab).sort((a, b) => (b.at || 0) - (a.at || 0));
    body.innerHTML = `<button class="vochero" data-vnew><span class="vi">📚</span><span><b>Tạo sổ học</b><small>Từ vựng hoặc bài dịch · che 1 bên để tự kiểm tra</small></span><span class="go">${ic('plus')}</span></button>
      ${vl.length ? `<div class="sec-h">📚 Giấy học của mày <small>${vl.length} sổ</small></div>` : ''}
      <div class="shelf">${vl.map(n => `<div class="nb" data-id="${n.id}"><button class="cvb" data-open="${n.id}" aria-label="${esc(n.title)}" style="display:block;width:100%">${coverHtml(n, '')}</button>
        <div class="meta"><div><div class="t">${esc(n.title)}</div><div class="d">${fmtAgo(n.at || n.created || Date.now())} · ${n.n || (n.pages || []).length} trang</div></div><button class="mb" data-m="${n.id}" aria-label="Tuỳ chọn">${ic('more')}</button></div></div>`).join('')}</div>`;
    $('[data-vnew]', body).onclick = pickMake;
    $$('[data-open]', body).forEach(b => b.onclick = () => go(b.dataset.open));
    $$('[data-m]', body).forEach(b => b.onclick = () => nbMenu(b, NBS.find(n => n.id === b.dataset.m)));
    $$('.nb[data-id]', body).forEach(longPress);
  } else if (L.tab === 'cards') {
    if (HOOKS_EXT.cardsTab) HOOKS_EXT.cardsTab(body); else body.innerHTML = '<div class="empty">Đang mở thẻ ghi nhớ…</div>';
  } else if (L.tab === 'trash') {
    body.innerHTML = trash.length ? `<div class="subbar"><span class="muted" style="font-weight:800">Sổ trong thùng rác tự xoá hẳn sau 30 ngày</span><span class="sp"></span><button class="chip" data-empty>${ic('trash')}Dọn sạch</button></div><div class="shelf">${trash.map(n => `<div class="nb"><div style="opacity:.6">${coverHtml(n)}</div><div class="meta"><div><div class="t">${esc(n.title)}</div><div class="d">Xoá ${fmtAgo(n.del)}</div></div></div><div style="display:flex;gap:6px"><button class="chip" data-rs="${n.id}">${ic('restore')}Khôi phục</button><button class="chip" data-kill="${n.id}">${ic('trash')}</button></div></div>`).join('')}</div>` : `<div class="empty">${MASCOT}<div>Thùng rác trống trơn ✨</div></div>`;
    $$('[data-rs]', body).forEach(b => b.onclick = async () => { const n = NBS.find(x => x.id === b.dataset.rs); delete n.del; n.at = Date.now(); await S.put('nb', n); toast('Đã khôi phục “' + n.title + '”'); paintLib(); });
    $$('[data-kill]', body).forEach(b => b.onclick = async () => { const n = NBS.find(x => x.id === b.dataset.kill); if (await confirmBox('Xoá hẳn “' + n.title + '”?', 'Không khôi phục được nữa.', 'Xoá hẳn', true)) { await killNb(n); paintLib(); } });
    const em = $('[data-empty]', body); if (em) em.onclick = async () => { if (await confirmBox('Dọn sạch thùng rác?', trash.length + ' sổ sẽ bị xoá hẳn.', 'Dọn sạch', true)) { for (const n of trash) await killNb(n); paintLib(); } };
  }
}
/** mục Trang mẫu trang trí trong tab Mẫu sổ: chạm → sổ mới, trang đầu là mẫu */
async function paintBujo(g) {
  const { BUJO, buildBujo } = await import('./bujo.js');
  g.innerHTML = BUJO.map(b => `<button class="bj" data-bj="${b.k}"><div class="bjp"><span>${b.ico}</span></div><b>${esc(b.n)}</b></button>`).join('');
  g.onclick = async e => {
    const b = e.target.closest('[data-bj]'); if (!b) return;
    const B = BUJO.find(x => x.k === b.dataset.bj); busy('Đang tạo “' + B.n + '”…');
    try {
      const sp = await buildBujo(B.k), more = Array.from({ length: 9 }, () => ({ tpl: sp.tpl, paper: sp.paper }));
      const c = rndCov();
      const nb = await createNb(B.n, { c, p: 0, e: B.ico }, [sp, ...more]);
      busy(false); go(nb.id);
    } catch (er) { busy(false); toast('Chưa tạo được sổ: ' + er.message); }
  };
  for (const B of BUJO) {
    const sp = await buildBujo(B.k); if (!g.isConnected) return;
    const cv = await renderPageCanvas({ id: 'pv', w: 595, h: 842, tpl: sp.tpl, paper: sp.paper, opt: {}, items: sp.items }, 0.42, true);
    const box = g.querySelector(`[data-bj="${B.k}"] .bjp`); if (!box) return;
    cv.className = 'bjc'; box.innerHTML = ''; box.appendChild(cv);
  }
}
function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
async function killNb(n) {
  const others = NBS.filter(x => x.id !== n.id);
  const keepFiles = new Set();
  for (const o of others) { const ps = await S.getMany('pg', o.pages || []); ps.forEach(p => p && (p.bg && keepFiles.add(p.bg.f), (p.items || []).forEach(it => it.f && keepFiles.add(it.f)))); }
  const ps = await S.getMany('pg', n.pages || []);
  for (const p of ps) { if (!p) continue; if (p.bg && !keepFiles.has(p.bg.f)) await S.del('file', p.bg.f).catch(() => {}); for (const it of p.items || []) if (it.f && !keepFiles.has(it.f)) await S.del('file', it.f).catch(() => {}); await S.del('pg', p.id).catch(() => {}); }
  await S.del('nb', n.id); NBS = NBS.filter(x => x.id !== n.id);
}
function purgeOld() { const lim = Date.now() - 30 * 864e5; NBS.filter(n => n.del && n.del < lim).forEach(n => killNb(n)); }
/** ấn giữ ~0,5 giây trên một sổ → mở bảng tuỳ chọn (xoá, đổi tên…) */
function longPress(el) {
  let t = 0, x = 0, y = 0, fired = false;
  const stop = () => { clearTimeout(t); t = 0; el.classList.remove('lp'); };
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('.mb')) return;
    fired = false; x = e.clientX; y = e.clientY; stop(); el.classList.add('lp');
    t = setTimeout(() => {
      t = 0; fired = true; el.classList.remove('lp');
      if (navigator.vibrate) navigator.vibrate(12);
      const n = NBS.find(n => n.id === el.dataset.id); if (n) nbMenu(el.querySelector('.mb') || el, n);
    }, 480);
  });
  el.addEventListener('pointermove', e => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => el.addEventListener(k, stop));
  el.addEventListener('touchend', e => { if (fired && e.cancelable) e.preventDefault(); });
  el.addEventListener('click', e => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);
}
function nbMenu(b, n) {
  menu(b, [
    { emoji: '✏️', label: 'Đổi tên', fn: async () => { const t = await ask('Đổi tên sổ', n.title); if (t) { n.title = t; n.at = Date.now(); await S.put('nb', n); paintLib(); } } },
    !n.thumb ? { emoji: '🎨', label: 'Đổi bìa', fn: () => coverPicker(n) } : null,
    { emoji: '⭐', label: n.fav ? 'Bỏ yêu thích' : 'Yêu thích', fn: async () => { n.fav = !n.fav; await S.put('nb', n); paintLib(); } },
    { emoji: '📁', label: 'Chuyển thư mục', sub: n.folder || '', fn: () => folderPicker(n) },
    { emoji: '📑', label: 'Nhân đôi', fn: async () => { if (n.lock && !(await (await import('./tools3.js')).unlockNb(n))) return; dupNb(n); } },
    { emoji: '📤', label: 'Xuất PDF', fn: async () => { if (n.lock && !(await (await import('./tools3.js')).unlockNb(n))) return; const ps = (await S.getMany('pg', n.pages)).filter(Boolean).map(S.pageIn); HOOKS_EXT.exportPdf && HOOKS_EXT.exportPdf(n, ps); } },
    { emoji: '🔗', label: 'Gửi link xem', fn: async () => { if (n.lock && !(await (await import('./tools3.js')).unlockNb(n))) return; const ps = (await S.getMany('pg', n.pages)).filter(Boolean).map(S.pageIn); (await import('./share.js')).shareSheet(n, ps, Math.min(n.last || 0, ps.length - 1)); } },
    '-', { icon: 'trash', label: 'Bỏ vào thùng rác', danger: true, fn: async () => { n.del = Date.now(); await S.put('nb', n); paintLib(); toast('Đã bỏ “' + n.title + '” vào thùng rác', 'Hoàn tác', async () => { delete n.del; await S.put('nb', n); paintLib(); }); } }
  ]);
}
/** lưới chọn bìa: bìa có hình trước, rồi màu trơn */
function coverGrid(cur, id = '') {
  const btn = i => `<button class="cv ${cur && cur.c === i ? 'on' : ''}" data-c="${i}" title="${esc(COVERS[i].n || '')}" style="background:${coverBg({ c: i, p: (!COVERS[i].art && cur && cur.p) || 0 })}"></button>`;
  const idx = COVERS.map((_, i) => i);
  return `<div class="tg-h">✨ Bìa xinh</div><div class="covers" ${id ? `id="${id}"` : ''}>${idx.filter(i => COVERS[i].img).map(btn).join('')}</div>
    <div class="tg-h">🖍️ Bìa vẽ đơn giản</div><div class="covers">${idx.filter(i => COVERS[i].art && !COVERS[i].img).map(btn).join('')}</div>
    <div class="tg-h">🎨 Màu trơn</div><div class="covers">${idx.filter(i => !COVERS[i].art).map(btn).join('')}</div>`;
}
function coverPicker(n) {
  const art = COVERS[(n.cover && n.cover.c) || 0].art;
  const body = h(`<div>${coverGrid(n.cover)}${art ? '' : `<div class="row"><span class="lb">Hoạ tiết</span><div class="seg">${['Trơn', 'Sọc', 'Chấm', 'Ô'].map((t, i) => `<button data-p="${i}" class="${(n.cover && n.cover.p || 0) === i ? 'on' : ''}">${t}</button>`).join('')}</div></div>`}</div>`);
  const sh = sheet({ title: '🎨 Bìa sổ', body });
  body.onclick = async e => {
    const c = e.target.closest('[data-c]'), p = e.target.closest('[data-p]');
    if (!c && !p) return;
    n.cover = n.cover || { c: 0 };
    if (c) n.cover.c = +c.dataset.c; if (p) n.cover.p = +p.dataset.p;
    n.cover.e = COVERS[n.cover.c].e; n.at = Date.now(); await S.put('nb', n); paintLib(); sh.close(); if (p) coverPicker(n);
  };
}
async function folderPicker(n) {
  const fs = [...new Set(NBS.map(x => x.folder).filter(Boolean))];
  menu($('[data-m="' + n.id + '"]') || document.body, [
    { emoji: '🚫', label: 'Không thư mục', on: !n.folder, fn: async () => { n.folder = ''; await S.put('nb', n); paintLib(); } },
    ...fs.map(f => ({ icon: 'folder', label: f, on: n.folder === f, fn: async () => { n.folder = f; await S.put('nb', n); paintLib(); } })),
    '-', { emoji: '➕', label: 'Thư mục mới…', fn: async () => { const f = await ask('Tên thư mục', '', { ph: 'VD: Ôn thi, Ngữ pháp…' }); if (f) { n.folder = f; await S.put('nb', n); paintLib(); } } }
  ]);
}
async function dupNb(n) {
  busy('Đang nhân đôi…');
  const ps = (await S.getMany('pg', n.pages)).filter(Boolean), nid = uid(), ids = [];
  for (const p of ps) { const q = Object.assign({}, p, { id: uid(), nb: nid }); ids.push(q.id); await S.put('pg', q); }
  const m = Object.assign({}, n, { id: nid, title: n.title + ' (bản sao)', pages: ids, at: Date.now(), created: Date.now(), fav: false });
  await S.put('nb', m); await loadNbs(); busy(false); paintLib();
}

/* ---------- tạo sổ ---------- */
async function createNb(title, cover, specs, extra = {}) {
  const nb = Object.assign({ id: uid(), title, cover, folder: L.folder && L.folder !== '★' ? L.folder : '', fav: false, pages: [], at: Date.now(), created: Date.now(), n: specs.length }, extra);
  for (const sp of specs) { const p = ED.blankPage(nb, sp); if (sp.name) p.name = sp.name; nb.pages.push(p.id); await S.put('pg', S.pageOut(p)); }
  await S.put('nb', nb); NBS.push(nb);
  return nb;
}
// CV & Portfolio: dựng trang từ form rồi mở / in / xuất PDF
async function makeCV(d, mode) {
  busy('Đang tạo CV…');
  try {
    const M = await import('./cv.js');
    // đo chữ bằng đúng phông (tiếng Việt) trước khi xếp dòng
    try { await Promise.race([Promise.all(['500', '700'].map(w => document.fonts.load(w + ' 12px "Be Vietnam Pro"', 'Ạ ữ ộ Nguyễn ẫ')).concat(document.fonts.load('700 12px "Playfair Display"', 'Ạ ữ ộ Nguyễn ẫ'))), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
    const specs = M.buildCV(d), title = 'CV · ' + (d.name || '').trim();
    const ci = COVERS.findIndex(c => !c.art && c.a.toLowerCase() === '#2f3a57'), nb = await createNb(title, { c: ci >= 0 ? ci : 0, e: '📄' }, specs);
    const pages = (await S.getMany('pg', nb.pages)).filter(Boolean).map(S.pageIn);
    busy(false);
    if (mode === 'print') { await ED.HOOKS.print(nb, pages); paintLib(); }
    else if (mode === 'pdf') { await HOOKS_EXT.exportPdf(nb, pages); paintLib(); }
    else go(nb.id);
  } catch (e) { busy(false); toast('Chưa tạo được CV: ' + e.message); }
}
// Học từ vựng: form → sổ mới chứa các trang giấy từ vựng
// 1 nút "Tạo sổ học" → chọn Từ vựng hoặc Bài dịch
function pickMake() {
  const body = h(`<div class="mk2"><button type="button" data-k="voc"><span class="e">📝</span><b>Từ vựng</b><small>Gõ từ cách nhau bằng dấu phẩy · tự có pinyin + nghĩa</small></button><button type="button" data-k="dich"><span class="e">✍️</span><b>Bài dịch</b><small>Chọn sách, chọn bài · đề một thứ tiếng, đáp án che băng dán</small></button></div>`);
  let close = null;
  body.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; close && close(); (b.dataset.k === 'voc' ? makeVocab : makeDich)(); });
  close = sheet({ title: '📚 Tạo sổ học', body, cls: 'mk2-sheet' }).close;
}
// Bài dịch ngay trong Sổ Mây: lấy sách có sẵn của Bánh Mì (và tài liệu mày tự thêm bên Bánh Mì), ra đúng sổ Luyện dịch như khi gửi từ Bánh Mì
async function dichDocs() {
  if (!window.ONTHI_DOCS || !window.ONTHI_DOCS.length) {
    window.ONTHI_DOCS = window.ONTHI_DOCS || [];
    let ids = ['doc-hn4-15-25', 'doc-hn1-1-25', 'doc-dh-12', 'doc-nghe-q2', 'doc-nghe-q3'];
    try { const t = await (await fetch('../on-thi/data/docs.js', { cache: 'no-cache' })).text(); const m = t.match(/\[([^\]]+)\]/); if (m) ids = JSON.parse('[' + m[1] + ']'); } catch (e) {}
    await Promise.all(ids.map(id => new Promise(res => { const sc = document.createElement('script'); sc.async = false; sc.src = '../on-thi/data/' + id + '.js?v=' + Math.floor(Date.now() / 36e5); sc.onload = sc.onerror = res; document.head.appendChild(sc); })));
  }
  let own = [];
  try {
    own = await new Promise(res => { const r = indexedDB.open('ot-docs'); r.onerror = () => res([]); r.onupgradeneeded = () => { r.transaction.abort(); res([]); };
      r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains('docs')) { d.close(); return res([]); } const out = [], c = d.transaction('docs').objectStore('docs').openCursor(); c.onsuccess = () => { const x = c.result; if (x) { out.push(x.value); x.continue(); } else { d.close(); res(out); } }; c.onerror = () => res(out); }; });
  } catch (e) {}
  own.sort((a, b) => (b.created || 0) - (a.created || 0));
  const np = l => (l.texts || []).reduce((a, t) => a + (t.pairs || []).filter(p => p[0] && p[1]).length, 0);
  return window.ONTHI_DOCS.concat(own).map(d => ({ d, L: (d.lessons || []).filter(l => np(l)).sort((a, b) => a.n - b.n) })).filter(x => x.L.length);
}
async function makeDich() {
  busy('Đang mở sách…'); let list = [];
  try { list = await dichDocs(); } finally { busy(false); }
  if (!list.length) { toast('Chưa có sách nào có bài khóa song ngữ'); return; }
  let bi = Math.max(0, list.findIndex(x => x.d.id === localStorage.getItem('sm.dev.dichbook'))), sel = new Set();
  const body = h(`<div class="dk"><div class="dk-books"></div><div class="dk-h"><b>Chọn bài</b><button type="button" class="dk-all">Chọn hết</button></div><div class="dk-les"></div></div>`);
  const paint = () => {
    $('.dk-books', body).innerHTML = list.map((x, i) => `<button type="button" data-b="${i}" class="${i === bi ? 'on' : ''}"><b>${esc(x.d.name)}</b><small>${x.L.length} bài</small></button>`).join('');
    const L = list[bi].L; $('.dk-all', body).textContent = sel.size === L.length ? 'Bỏ hết' : 'Chọn hết';
    $('.dk-les', body).innerHTML = L.map(l => `<button type="button" data-n="${l.n}" class="${sel.has(l.n) ? 'on' : ''}"><b>Bài ${l.n}</b><small>${esc(l.vi || l.zh || '')}</small></button>`).join('');
  };
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.b) { bi = +b.dataset.b; sel = new Set(); paint(); }
    else if (b.dataset.n) { const n = +b.dataset.n; sel.has(n) ? sel.delete(n) : sel.add(n); paint(); }
    else if (b.classList.contains('dk-all')) { const L = list[bi].L; sel = sel.size === L.length ? new Set() : new Set(L.map(l => l.n)); paint(); }
  });
  paint();
  sheet({ title: '✍️ Tạo bài dịch', body, cls: 'dk-sheet', actions: [{ label: 'Huỷ', fn: c => c() }, { label: 'Tiếp', primary: true, fn: c => {
    const { d, L } = list[bi], pick = L.filter(l => sel.has(l.n)); if (!pick.length) { toast('Chọn ít nhất 1 bài nha'); return; }
    try { localStorage.setItem('sm.dev.dichbook', d.id); } catch (e) {}
    const ns = pick.map(l => l.n), rng = ns.length === 1 ? 'Bài ' + ns[0] : ns.length === L.length ? '' : (ns[ns.length - 1] - ns[0] === ns.length - 1 ? `Bài ${ns[0]}–${ns[ns.length - 1]}` : 'Bài ' + ns.join(', '));
    c(); hocFromOnThi({ name: d.name.replace(/\s*·\s*Bài.*$/, '') + (rng ? ' · ' + rng : '') + ' · Luyện dịch', tab: 'lt', lessons: pick.map(l => ({ n: l.n, zh: l.zh, vi: l.vi, py: l.py, sub: l.sub, texts: l.texts || [], vocab: l.vocab || [], notes: l.notes || [], grammar: l.grammar || [], ex: l.ex || [] })) }, { vocab: 1 });
  } }] });
}
async function makeVocab() {
  const M = await import('./vocab.js');
  M.vocabSheet(async pages => {
    try {
      const title = (pages[0] && pages[0].items[0] && pages[0].items[0].v) || 'Học từ vựng';
      const ci = COVERS.findIndex(c => c.k === 'ocean');
      const nb = await createNb(title, { c: ci >= 0 ? ci : 0, e: '📝' }, pages, { vocab: 1 });
      go(nb.id);
    } catch (e) { toast('Chưa tạo được: ' + e.message); }
  });
}
async function makeStarter(s) {
  busy('Đang tạo “' + s.name + '”…');
  try {
    const specs = s.make(fmtD(new Date()));
    const ai = COVERS.findIndex(c => c.art === STARTER_ART[s.id]);
    const nb = await createNb(s.name, { c: ai >= 0 ? ai : s.cover, e: s.ico }, specs);
    busy(false); go(nb.id);
  } catch (e) { busy(false); toast('Chưa tạo được sổ: ' + e.message); }
}
function newNotebook(pre = {}) {
  const st = { title: '', cover: { c: rndCov(), p: 0 }, tpl: pre.tpl || 'lined', paper: 'white', land: false, n: 10 };
  st.cover.e = COVERS[st.cover.c].e;
  const body = h(`<div>
    <div style="display:flex;gap:16px;align-items:flex-start">
      <div class="nb" style="width:118px;flex:none" id="ncv"></div>
      <div style="flex:1;min-width:0"><input class="inp" id="ntitle" placeholder="Tên sổ (VD: Ngữ pháp bài 15)" maxlength="80">
        <div id="ncovers">${coverGrid(null)}</div></div>
    </div>
    <div class="row"><span class="lb">Màu giấy</span>${Object.keys(PAPERS).map(k => `<button class="paperc" data-paper="${k}" title="${PAPERS[k].name}" style="background:${PAPERS[k].bg}"></button>`).join('')}
      <span style="flex:1"></span><div class="seg" id="norient"><button data-o="0">Dọc</button><button data-o="1">Ngang</button></div></div>
    <div class="row"><span class="lb">Số trang</span><div class="seg" id="npages">${[1, 5, 10, 20, 50].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div></div>
    <div id="ntpl"></div></div>`);
  const pick = tplPickerEl(st, () => paint());
  $('#ntpl', body).appendChild(pick.el);
  function paint() {
    $('#ncv', body).innerHTML = coverHtml({ title: st.title || 'Sổ mới', cover: st.cover });
    $$('#ncovers .cv', body).forEach(b => b.classList.toggle('on', +b.dataset.c === st.cover.c));
    $$('[data-paper]', body).forEach(b => b.classList.toggle('on', b.dataset.paper === st.paper));
    $$('#norient button', body).forEach(b => b.classList.toggle('on', +b.dataset.o === (st.land ? 1 : 0)));
    $$('#npages button', body).forEach(b => b.classList.toggle('on', +b.dataset.n === st.n));
    const basic = tplById(st.tpl).g === 'basic' || tplById(st.tpl).g === 'zh';
    $('#norient', body).style.opacity = basic ? 1 : 0.4; if (!basic) st.land = false;
    pick.repaint();
  }
  body.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'), pp = e.target.closest('[data-paper]'), o = e.target.closest('[data-o]'), n = e.target.closest('[data-n]');
    if (c) { st.cover.c = +c.dataset.c; st.cover.e = COVERS[st.cover.c].e; }
    if (pp) st.paper = pp.dataset.paper;
    if (o && tplById(st.tpl).g !== 'plan' && tplById(st.tpl).g !== 'life') st.land = o.dataset.o === '1';
    if (n) st.n = +n.dataset.n;
    if (c || pp || o || n) paint();
  });
  $('#ntitle', body).oninput = e => { st.title = e.target.value; paint(); };
  paint();
  sheet({ title: '📒 Sổ mới', body, wide: true, actions: [{ label: 'Huỷ', fn: c => c() }, { label: 'Tạo sổ', primary: true, fn: async close => {
    close(); busy('Đang tạo sổ…');
    const t = tplById(st.tpl), today = fmtD(new Date()), specs = [];
    let d = t.dated === 'w' ? (await import('./tpl.js')).mondayOf(today) : t.dated === 'm' ? (await import('./tpl.js')).firstOfMonth(today) : today;
    const { nextDate } = await import('./tpl.js');
    for (let i = 0; i < st.n; i++) { specs.push({ tpl: st.tpl, paper: st.paper, land: st.land, opt: t.dated ? { d } : {} }); if (t.dated) d = nextDate(st.tpl, d); }
    const nb = await createNb(st.title || 'Sổ mới ' + new Date().toLocaleDateString('vi-VN'), st.cover, specs, { land: st.land });
    busy(false); go(nb.id);
  } }] });
  setTimeout(() => { if (!isPhone()) $('#ntitle', body).focus(); }, 300);
}
/** lưới chọn mẫu giấy (dùng chung: sổ mới, thêm trang, đổi giấy) */
function tplPickerEl(st, onPick) {
  const el = h('<div></div>');
  el.innerHTML = GROUPS.map(([g, n]) => `<div class="tg-h">${n}</div><div class="tgrid">${TPLS.filter(t => t.g === g).map(t => `<button class="tp" data-t="${t.id}"><canvas width="150" height="212"></canvas>${esc(t.name)}</button>`).join('')}</div>`).join('');
  const repaint = () => {
    $$('.tp', el).forEach(b => {
      b.classList.toggle('on', b.dataset.t === st.tpl);
      const cv = b.querySelector('canvas'), c = cv.getContext('2d'), key = st.paper;
      if (cv._k === key) return; cv._k = key;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.scale(150 / 595, 212 / 842);
      drawPaper(c, { w: 595, h: 842, tpl: b.dataset.t, paper: st.paper, opt: {} });
    });
  };
  el.onclick = e => { const b = e.target.closest('.tp'); if (!b) return; st.tpl = b.dataset.t; repaint(); onPick && onPick(); };
  return { el, repaint };
}
function pickTemplate({ title, ok, cur }) {
  return new Promise(res => {
    const st = { tpl: cur && !cur.bg && cur.tpl !== 'ws' ? cur.tpl : 'lined', paper: cur ? cur.paper : 'white', land: cur ? cur.w > cur.h : false };
    const body = h(`<div><div class="row"><span class="lb">Màu giấy</span>${Object.keys(PAPERS).map(k => `<button class="paperc" data-paper="${k}" title="${PAPERS[k].name}" style="background:${PAPERS[k].bg}"></button>`).join('')}<span style="flex:1"></span><div class="seg" id="po"><button data-o="0">Dọc</button><button data-o="1">Ngang</button></div></div><div id="pt"></div></div>`);
    const pick = tplPickerEl(st, () => paint()); $('#pt', body).appendChild(pick.el);
    function paint() {
      $$('[data-paper]', body).forEach(b => b.classList.toggle('on', b.dataset.paper === st.paper));
      const basic = ['basic', 'zh'].includes(tplById(st.tpl).g); if (!basic) st.land = false;
      $$('#po button', body).forEach(b => b.classList.toggle('on', +b.dataset.o === (st.land ? 1 : 0)));
      $('#po', body).style.opacity = basic ? 1 : 0.4; pick.repaint();
    }
    body.addEventListener('click', e => { const pp = e.target.closest('[data-paper]'), o = e.target.closest('[data-o]'); if (pp) st.paper = pp.dataset.paper; if (o && ['basic', 'zh'].includes(tplById(st.tpl).g)) st.land = o.dataset.o === '1'; if (pp || o) paint(); });
    paint();
    let done = false;
    sheet({ title: '🎨 ' + title, body, wide: true, onClose: () => { if (!done) res(null); }, actions: [{ label: 'Huỷ', fn: c => c() }, { label: ok, primary: true, fn: async c => {
      done = true; const t = tplById(st.tpl), { mondayOf, firstOfMonth } = await import('./tpl.js'), today = fmtD(new Date());
      let opt = {}; if (t.dated) opt.d = cur && cur.tpl === st.tpl && cur.opt && cur.opt.d ? (await import('./tpl.js')).nextDate(st.tpl, cur.opt.d) : t.dated === 'w' ? mondayOf(today) : t.dated === 'm' ? firstOfMonth(today) : today;
      res({ tpl: st.tpl, paper: st.paper, w: st.land ? 842 : 595, h: st.land ? 595 : 842, opt }); c();
    } }] });
  });
}

/* ---------- PDF / ảnh → trang ---------- */
async function filesToSpecs(files) {
  const specs = [];
  for (const f of files) {
    if (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name)) {
      busy('Đang mở PDF…');
      const lib = await pdfjs(); const buf = await f.arrayBuffer();
      const doc = await lib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
      const id = uid(); await S.put('file', { id, blob: new Blob([buf], { type: 'application/pdf' }), type: 'application/pdf', name: f.name, at: Date.now() });
      for (let i = 0; i < doc.numPages; i++) {
        busy('Đang nhập trang ' + (i + 1) + ' / ' + doc.numPages);
        const pg = await doc.getPage(i + 1), vp = pg.getViewport({ scale: 1 });
        const k = 595 / Math.min(vp.width, vp.height) < 1.6 ? 1 : 1; // giữ đúng khổ gốc (pt)
        specs.push({ w: Math.round(vp.width * k), h: Math.round(vp.height * k), bg: { f: id, i }, tpl: 'blank', paper: 'white', _doc: doc });
      }
    } else if (/^image\//.test(f.type)) {
      busy('Đang nhập ảnh…');
      const r = await ED.imageToFile(f, 2400), land = r.w > r.h, w = land ? 842 : 595, hh = land ? 595 : 842;
      const k = Math.min((w - 40) / r.w, (hh - 40) / r.h), iw = r.w * k, ih = r.h * k;
      specs.push({ w, h: hh, tpl: 'blank', paper: 'white', items: [{ id: uid(), t: 'i', x: (w - iw) / 2, y: (hh - ih) / 2, w: iw, h: ih, f: r.id }] });
    }
  }
  busy(false);
  return specs;
}
async function addFiles() {
  const files = await pickFile('application/pdf,image/*', true); if (!files.length) return null;
  try { const sp = await filesToSpecs(files); sp.forEach(s => delete s._doc); return sp; } catch (e) { busy(false); toast('Không mở được file: ' + (e.message || '')); return null; }
}
async function importPdfNotebook() {
  const files = await pickFile('application/pdf,image/*', true); if (!files.length) return;
  try {
    const specs = await filesToSpecs(files); if (!specs.length) { toast('Chưa chọn PDF hoặc ảnh'); return; }
    busy('Đang làm bìa…');
    let thumb = '';
    try { const p0 = ED.blankPage({ id: 'x' }, Object.assign({}, specs[0])); delete p0._doc; const cv = await renderPageCanvas(p0, 300 / p0.w, true); thumb = cv.toDataURL('image/jpeg', 0.72); } catch (e) {}
    specs.forEach(s => delete s._doc);
    const title = files[0].name.replace(/\.[^.]+$/, '').slice(0, 80);
    const nb = await createNb(title, { c: 0 }, specs, { thumb, land: specs[0].w > specs[0].h });
    busy(false); go(nb.id);
  } catch (e) { busy(false); toast('Không mở được file: ' + (e.message || '')); }
}

/* ===================================================================== */
/*                               ĐIỀU HƯỚNG                               */
/* ===================================================================== */
export const HOOKS_EXT = {};
/** Bánh Mì → Ôn thi → "📒 Tạo sổ học": tài liệu gửi qua sessionStorage 'sm.hoc' */
// chọn phần muốn đưa vào sổ học (vd chỉ lấy phần dịch để luyện)
const HOC_PARTS = [['ct', '⭐', 'Câu trọng tâm'], ['fx', '✏️', 'Sửa câu sai'], ['rv', '🔁', 'Tự dịch ngược'], ['mo', '🌸', 'Mở bài'], ['tu', '📝', 'Từ mới'], ['khoa', '📖', 'Bài khóa song ngữ'], ['dich', '✍️', 'Luyện dịch'], ['np', '💡', 'Ngữ pháp & chú thích'], ['bt', '✅', 'Bài tập + đáp án']];
function hocParts(doc) {
  // gửi từ trang Tổng hợp ngữ pháp (câu trọng tâm / thi Dịch / ngữ pháp): nhớ lựa chọn riêng, có chọn bài
  const isNp = doc.from === 'np', KEY = isNp ? 'sm.dev.hocparts.np.' + doc.tab : 'sm.dev.hocparts';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const on = new Set(st.parts || (isNp ? (doc.tab === 'th' ? ['np'] : ['ct', 'fx', 'rv']) : ['mo', 'tu', 'khoa', 'np', 'bt'])); let dich = st.dich || 'zv', sty = st.sty === 'web' ? 'web' : 'deco';
  if (doc.tab === 'lt') { on.clear(); on.add('dich'); dich = 'vz'; sty = 'web'; } // bấm từ thẻ Luyện dịch trên web: chọn sẵn Luyện dịch Việt → Trung như trên web
  const L0 = doc.lessons, lon = new Set(L0.map(l => l.n));
  const ctn = l => (l.ct || []).reduce((a, g) => a + (g.ex || []).length, 0);
  const L = L0, cnt = { ct: L.filter(ctn).length, fx: L.filter(l => (l.fix || []).length).length, rv: L.filter(ctn).length, mo: L.length, tu: L.filter(l => (l.vocab || []).length).length, khoa: L.filter(l => (l.texts || []).length).length, dich: L.filter(l => (l.texts || []).length).length, np: L.filter(l => (l.notes || []).length || (l.grammar || []).length).length, bt: L.filter(l => (l.ex || []).length).length };
  const parts = HOC_PARTS.filter(([k]) => cnt[k]);
  const body = h(`<div class="hocp"><div class="muted" style="font-weight:800;margin-bottom:10px">${esc(doc.name)} · ${L.length} bài</div>
    <div class="hp-sty"><button type="button" data-s="deco" class="${sty === 'deco' ? 'on' : ''}"><span class="e">🌸</span><b>Trang trí</b><small>giấy kem, hoa lá, chữ uốn</small></button><button type="button" data-s="web" class="${sty === 'web' ? 'on' : ''}"><span class="e">📄</span><b>Giống trên web</b><small>song ngữ 2 cột, bảng từ</small></button></div>
    <div class="hp-list ${sty}">${parts.map(([k, e, n]) => `<button type="button" class="hp ${on.has(k) ? 'on' : ''}" data-k="${k}"><span class="e">${e}</span><b>${n}</b><span class="ck"></span></button>`).join('')}</div>
    ${isNp && L0.length > 1 ? `<div class="hp-les"><span class="lb">Bài</span><button type="button" class="hl all on" data-all>Tất cả</button>${L0.map(l => `<button type="button" class="hl on" data-l="${esc(String(l.n))}">${esc(String(l.n))}</button>`).join('')}</div>` : ''}
    <div class="hp-dir" ${on.has('dich') ? '' : 'hidden'}><span class="lb">Dịch</span><div class="seg"><button type="button" data-d="zv" class="${dich === 'zv' ? 'on' : ''}">Trung → Việt</button><button type="button" data-d="vz" class="${dich === 'vz' ? 'on' : ''}">Việt → Trung</button></div></div></div>`);
  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { const k = b.dataset.k; if (on.has(k)) on.delete(k); else on.add(k); b.classList.toggle('on', on.has(k)); $('.hp-dir', body).hidden = !on.has('dich'); }
    if (b.dataset.s) { sty = b.dataset.s; $$('[data-s]', body).forEach(x => x.classList.toggle('on', x === b)); $('.hp-list', body).className = 'hp-list ' + sty; }
    if (b.dataset.all != null) { const all = lon.size !== L0.length; L0.forEach(l => all ? lon.add(l.n) : lon.delete(l.n)); $$('.hl[data-l]', body).forEach(x => x.classList.toggle('on', all)); b.classList.toggle('on', all); }
    if (b.dataset.l != null) { const l = L0.find(x => String(x.n) === b.dataset.l); if (lon.has(l.n)) lon.delete(l.n); else lon.add(l.n); b.classList.toggle('on', lon.has(l.n)); $('.hl[data-all]', body).classList.toggle('on', lon.size === L0.length); }
    if (b.dataset.d) { dich = b.dataset.d; $$('[data-d]', body).forEach(x => x.classList.toggle('on', x === b)); }
  });
  return new Promise(res => {
    let fin = false;
    sheet({ title: '📒 Tạo sổ học: chọn phần', body, cls: 'ws-sheet', onClose: () => { if (!fin) { fin = true; res(null); } }, actions: [{ label: 'Huỷ', fn: c => { fin = true; c(); res(null); } }, { label: 'Tạo sổ', primary: true, fn: c => {
      const sel = parts.map(p => p[0]).filter(k => on.has(k) && !(sty === 'web' && k === 'mo')); if (!sel.length) { toast('Chọn ít nhất 1 phần nha'); return; }
      if (!lon.size) { toast('Chọn ít nhất 1 bài nha'); return; }
      try { localStorage.setItem(KEY, JSON.stringify({ parts: [...on], dich, sty })); } catch (e) {}
      fin = true; c(); res({ parts: sel, dich, sty, les: lon.size < L0.length ? L0.filter(l => lon.has(l.n)).map(l => l.n) : null });
    } }] });
  });
}
// sổ học gửi từ app Bánh Mì (màn hình chính) qua ☁: mở app Sổ Mây là tạo
let hocBusy = false;
async function checkHocQ() {
  if (hocBusy) return;
  let q = null; try { q = JSON.parse(localStorage.getItem('sm.hocq') || (window.BM_SYNC_MEM && window.BM_SYNC_MEM['sm.hocq']) || 'null'); } catch (e) {}
  if (!q) return;
  if (window.BM_SYNC_MEM) delete window.BM_SYNC_MEM['sm.hocq']; // máy đầy nên chỉ giữ trong bộ nhớ
  // đang mở một sổ khác (app nhớ sổ lần trước): lưu sổ đó rồi vẫn hiện bảng tạo sổ học
  if (ED.isOpen()) { try { await ED.flush(); } catch (e) {} }
  localStorage.removeItem('sm.hocq');
  if (!q.at || Date.now() - q.at > 3 * 864e5) return;
  hocBusy = true; try { await hocFromOnThi(q); } finally { hocBusy = false; }
}
addEventListener('bm-sync', () => setTimeout(checkHocQ, 300));
addEventListener('bm-sync-kv', () => setTimeout(checkHocQ, 100));
window.BM_BUSY = () => hocBusy || !!document.querySelector('.hocp');
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(checkHocQ, 1500); });
async function hocFromOnThi(given, extra) {
  let doc = given || null; if (!doc) { try { doc = JSON.parse(sessionStorage.getItem('sm.hoc') || 'null'); } catch (e) {} }
  sessionStorage.removeItem('sm.hoc');
  if (!doc || !(doc.lessons || []).length) return;
  const pick = await hocParts(doc); if (!pick) return;
  doc.parts = pick.parts; doc.dich = pick.dich; doc.style = pick.sty;
  if (pick.les) { doc.lessons = doc.lessons.filter(l => pick.les.includes(l.n)); const a = pick.les[0], b = pick.les[pick.les.length - 1]; doc.name += ' · Bài ' + (pick.les.length === b - a + 1 && pick.les.length > 2 ? a + '–' + b : pick.les.join(', ')); }
  busy('Đang tạo sổ học “' + doc.name + '”…');
  try {
    const { buildHoc } = await import('./bujo.js');
    const specs = await buildHoc(doc);
    const nb = await createNb(doc.name, { c: rndCov(), p: 0, e: '📒' }, specs, extra);
    busy(false); go(nb.id); toast('📒 Đã tạo sổ học ' + specs.length + ' trang · chữ, hình đều sửa được');
  } catch (e) { busy(false); toast('Chưa tạo được sổ học: ' + e.message); }
}
function go(id, page) { location.hash = 'so=' + id + (page != null ? '&tr=' + page : ''); }
async function route() {
  const m = location.hash.match(/so=([\w-]+)(?:&tr=(\d+))?/);
  if (m) {
    if (ED.isOpen() && ED.currentNb() && ED.currentNb().id === m[1]) return;
    ED.closeEditor(); app.innerHTML = '';
    const nb = (await S.get('nb', m[1])) || NBS.find(n => n.id === m[1]); document.title = (nb ? nb.title + ' · ' : '') + 'Sổ Mây';
    // sổ đã khoá: hỏi mã trước khi mở
    if (nb && nb.lock && !(await (await import('./tools3.js')).unlockNb(nb))) { location.hash = ''; if (!$('#lib')) await showLib(); return; }
    await ED.openEditor(m[1], app, () => { history.length > 1 && /so=/.test(location.hash) ? (location.hash = '') : (location.hash = ''); }, m[2] != null ? +m[2] : null);
  } else { if (ED.isOpen() || !$('#lib')) { await showLib(); } }
}
addEventListener('hashchange', route);
// có bản web mới (service worker báo): mới mở, chưa đụng gì thì tải lại luôn; đang dùng thì chỉ hiện nút
const T0 = Date.now(); let touched = false;
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { touched = true; }, { once: true, capture: true }));
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => {
  if (e.data !== 'somay-new') return;
  if (!touched && !ED.isOpen() && Date.now() - T0 < 8000) location.reload();
  else toast('Sổ Mây có bản mới', 'Tải lại', () => location.reload(), 10000);
});
// app trên màn hình chính iPhone/iPad mở lại từ nền KHÔNG tải lại trang → tự kiểm tra bản mới mỗi lần quay lại app.
// Có bản mới: lưu sổ đang viết, ghi bản mới vào bộ nhớ app rồi tải lại (đang ở giữa nét bút thì không bao giờ xảy ra: app vừa được mở lại).
const myV = (document.querySelector('script[type=importmap]') || {}).textContent?.match(/v=(\w+)/)?.[1];
let lastChk = 0;
async function checkNew(force) {
  if (!myV || !navigator.onLine || (!force && Date.now() - lastChk < 60000)) return;
  lastChk = Date.now();
  try {
    const url = location.origin + location.pathname, res = await fetch(url, { cache: 'no-store' }); if (!res.ok) return;
    const txt = await res.clone().text(), nv = (txt.match(/type="importmap">[^<]*?v=(\w+)/) || [])[1];
    if (!nv || nv === myV) return;
    try { const c = await caches.open('somay-v1'); await c.put(new Request(url), res); } catch (e) {}
    if (ED.isOpen()) { try { await ED.flush(); } catch (e) {} }
    // đang mở sổ thì không tự tải lại (tránh chữ đang viết bị mất/giật); chỉ báo, bấm mới tải lại
    if (touched || ED.isOpen()) { toast('Sổ Mây có bản mới', 'Tải lại', async () => { if (ED.isOpen()) { try { await ED.flush(); } catch (e) {} } location.reload(); }, 15000); return; }
    location.reload();
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkNew(); });
setTimeout(() => checkNew(true), 4000);
Object.assign(ED.HOOKS, { pickTemplate, addFiles, theme, calendar: opt => import('./cal.js').then(m => m.openCalendar(opt)) });
import('./cal.js').then(m => m.startReminders()).catch(() => {});
export { go, NBS, loadNbs, paintLib, createNb, pickTemplate, filesToSpecs };
(async () => {
  await loadNbs();
  if (/^#hoc/.test(location.hash)) { history.replaceState(null, '', location.pathname); await hocFromOnThi(); }
  else setTimeout(checkHocQ, 800);
  // mở thẳng Lịch (chạm widget iPhone)
  if (/^#lich/.test(location.hash)) { const tk = (location.hash.match(/tok=([A-Za-z0-9]{32})/) || [])[1]; history.replaceState(null, '', location.pathname); import('./cal.js').then(m => { m.openCalendar(); if (tk) m.restoreFeed(tk); }); }
  await route();
  if (!location.hash) {} // kệ sổ đã hiện
  import('./more.js').then(m => m.init && m.init()).catch(e => console.warn('more', e));
})();
