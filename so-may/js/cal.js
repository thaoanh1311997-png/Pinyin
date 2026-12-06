/* Sổ Mây · Lịch & nhắc giờ: việc trong sổ ⇄ Lịch của máy (tệp .ics), nhắc giờ bật/tắt (chung + từng việc).
   Dữ liệu ở localStorage 'sm.ev' (đồng bộ ☁ cùng tài khoản), cài đặt ở 'sm.evcfg'; mốc đã nhắc chỉ lưu trên máy (sm.dev.evn). */
import { $, $$, h, esc, uid, toast, sheet, pickFile, confirmBox } from './ui.js';

const K = 'sm.ev', KC = 'sm.evcfg', KN = 'sm.dev.evn';
const REMS = [[0, 'Đúng giờ'], [5, '5 phút'], [10, '10 phút'], [15, '15 phút'], [30, '30 phút'], [60, '1 giờ'], [120, '2 giờ'], [1440, '1 ngày']];
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export const events = () => rd(K, []);
const saveEv = a => { a.sort((x, y) => (x.d + (x.s || '')).localeCompare(y.d + (y.s || ''))); wr(K, a); };
export const cfg = () => Object.assign({ on: true, def: 15 }, rd(KC, {}));
const saveCfg = c => wr(KC, c);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const startOf = e => { const [y, m, d] = e.d.split('-').map(Number), [hh, mm] = (e.s || '08:00').split(':').map(Number); return new Date(y, m - 1, d, hh, mm); };
// phút nhắc hiệu lực của một việc (null = không nhắc)
const remOf = (e, c = cfg()) => !c.on || e.rem === false ? null : e.rem == null ? (e.src === 'imp' ? null : c.def) : e.rem;
const remLabel = m => m == null ? 'Tắt' : (REMS.find(r => r[0] === m) || [0, m + ' phút'])[1] + (m ? ' trước' : '');
function dayLabel(d) {
  const t = today(), dt = new Date(d + 'T00:00'), diff = Math.round((dt - new Date(t + 'T00:00')) / 864e5);
  const base = WD[dt.getDay()] + ', ' + dt.getDate() + '/' + (dt.getMonth() + 1);
  return diff === 0 ? 'Hôm nay · ' + base : diff === 1 ? 'Ngày mai · ' + base : diff === -1 ? 'Hôm qua · ' + base : base;
}

/* ---------- tệp .ics ---------- */
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = l => { const out = []; let s = l; while (s.length > 72) { out.push(s.slice(0, 72)); s = ' ' + s.slice(72); } out.push(s); return out.join('\r\n'); };
const icsDT = (d, t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
function addMin(d, t, m) { const x = new Date(d + 'T' + t); x.setMinutes(x.getMinutes() + m); return [ymd(x), pad(x.getHours()) + ':' + pad(x.getMinutes())]; }
export function toICS(list) {
  const c = cfg(), now = new Date(), st = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//So May//Lich//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sổ Mây'];
  list.forEach(e => {
    L.push('BEGIN:VEVENT', 'UID:' + e.id + '@so-may', 'DTSTAMP:' + st, 'SUMMARY:' + icsEsc(e.t));
    if (e.s) {
      const [d2, t2] = e.e ? [e.d, e.e] : addMin(e.d, e.s, 60);
      L.push('DTSTART:' + icsDT(e.d, e.s), 'DTEND:' + icsDT(d2, t2));
    } else { const n = new Date(e.d + 'T00:00'); n.setDate(n.getDate() + 1); L.push('DTSTART;VALUE=DATE:' + e.d.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + ymd(n).replace(/-/g, '')); }
    if (e.note) L.push('DESCRIPTION:' + icsEsc(e.note));
    const r = remOf(e, c);
    if (r != null) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(e.t), 'TRIGGER:' + (!e.s ? 'PT8H' : r ? '-PT' + r + 'M' : 'PT0M'), 'END:VALARM');
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
// đọc .ics (Lịch iPhone, Google Calendar, Outlook): chỉ lấy việc từ 30 ngày trước trở đi
export function parseICS(txt) {
  const lines = txt.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/), out = [];
  const un = s => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
  let cur = null;
  const dt = (k, v) => {
    if (/VALUE=DATE(?!-)/.test(k) || /^\d{8}$/.test(v)) return [v.slice(0, 4) + '-' + v.slice(4, 6) + '-' + v.slice(6, 8), ''];
    const m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/); if (!m) return null;
    let x = m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
    return [ymd(x), pad(x.getHours()) + ':' + pad(x.getMinutes())];
  };
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') cur = {};
    else if (ln === 'END:VEVENT') { if (cur && cur.d && cur.t) out.push(cur); cur = null; }
    else if (cur && !cur._al) {
      if (ln === 'BEGIN:VALARM') { cur._al = 1; continue; }
      const i = ln.indexOf(':'); if (i < 0) continue; const k = ln.slice(0, i), v = ln.slice(i + 1), key = k.split(';')[0];
      if (key === 'SUMMARY') cur.t = un(v).trim();
      else if (key === 'UID') cur.uid = v.trim();
      else if (key === 'DESCRIPTION') cur.note = un(v).trim().slice(0, 300);
      else if (key === 'DTSTART') { const r = dt(k, v.trim()); if (r) [cur.d, cur.s] = r; }
      else if (key === 'DTEND') { const r = dt(k, v.trim()); if (r && r[1]) cur.e = r[1]; }
      else if (key === 'RRULE') cur.rr = v.trim();
    } else if (cur && ln === 'END:VALARM') delete cur._al;
  }
  const from = new Date(); from.setDate(from.getDate() - 30); const f = ymd(from);
  const to = new Date(); to.setDate(to.getDate() + 90); const tz = ymd(to);
  const all = [];
  out.forEach(e => { if (e.rr) expand(e, f, tz).forEach(d => all.push(Object.assign({}, e, { d, uid: (e.uid || e.t) + '#' + d, rr: undefined }))); else all.push(e); });
  return all.filter(e => e.d >= f && e.d <= tz);
}
// lặp lại (RRULE): DAILY / WEEKLY (BYDAY) / MONTHLY / YEARLY, INTERVAL, COUNT, UNTIL
function expand(e, f, tz) {
  const P = {}; e.rr.split(';').forEach(x => { const [k, v] = x.split('='); P[k] = v; });
  const iv = Math.max(1, +(P.INTERVAL || 1)), cnt = P.COUNT ? +P.COUNT : 1e9;
  const until = P.UNTIL ? P.UNTIL.slice(0, 4) + '-' + P.UNTIL.slice(4, 6) + '-' + P.UNTIL.slice(6, 8) : tz;
  const BD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 }, days = P.BYDAY ? P.BYDAY.split(',').map(x => BD[x.slice(-2)]).filter(x => x != null) : null;
  const res = [], d0 = new Date(e.d + 'T00:00'); let n = 0;
  for (let i = 0; i < 1500 && n < cnt; i++) {
    let c;
    if (P.FREQ === 'DAILY') { c = new Date(d0); c.setDate(d0.getDate() + i * iv); }
    else if (P.FREQ === 'WEEKLY') { c = new Date(d0); c.setDate(d0.getDate() + i); const wk = Math.floor(i / 7); if (wk % iv) continue; if (days ? !days.includes(c.getDay()) : c.getDay() !== d0.getDay()) continue; }
    else if (P.FREQ === 'MONTHLY') { c = new Date(d0); c.setMonth(d0.getMonth() + i * iv); if (c.getDate() !== d0.getDate()) continue; }
    else if (P.FREQ === 'YEARLY') { c = new Date(d0); c.setFullYear(d0.getFullYear() + i * iv); }
    else return [e.d];
    const s = ymd(c); if (s > until || s > tz) break; n++; if (s >= f) res.push(s);
  }
  return res;
}
async function exportICS() {
  const c = cfg(), sig = e => [e.t, e.d, e.s, e.e, remOf(e, c), e.note || ''].join('|'), sent = rd('sm.dev.evx', {});
  const all = events().filter(e => e.src !== 'imp' && e.d >= today());
  if (!all.length) { toast('Chưa có việc sắp tới để đưa sang Lịch'); return; }
  // chỉ gửi việc mới hoặc vừa sửa (máy đã có việc cũ, tránh trùng)
  const list = all.filter(e => sent[e.id] !== sig(e));
  if (!list.length) { toast('Lịch máy đã có đủ việc rồi ✓'); return; }
  list.forEach(e => { sent[e.id] = sig(e); }); wr('sm.dev.evx', sent);
  const blob = new Blob([toICS(list)], { type: 'text/calendar;charset=utf-8' }), name = 'so-may-lich.ics';
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast('Mở tệp vừa tải → “Thêm tất cả” để vào Lịch của máy');
}
async function importICS(after) {
  const [f] = await pickFile('.ics,text/calendar'); if (!f) return;
  let got; try { got = parseICS(await f.text()); } catch (e) { got = []; }
  if (!got.length) { toast('Không đọc được việc nào trong tệp này'); return; }
  const all = events(), byUid = new Map(all.filter(e => e.uid).map(e => [e.uid, e])); let n = 0;
  got.forEach(g => { if (g.uid && byUid.has(g.uid)) Object.assign(byUid.get(g.uid), { t: g.t, d: g.d, s: g.s, e: g.e, note: g.note }); else { all.push({ id: uid(), src: 'imp', uid: g.uid, t: g.t, d: g.d, s: g.s || '', e: g.e || '', note: g.note }); n++; } });
  saveEv(all); toast('Đã nhập ' + got.length + ' việc' + (n < got.length ? ' (' + (got.length - n) + ' việc cập nhật)' : '')); after && after();
}

/* ---------- tự đồng bộ với Lịch iPhone (qua máy chủ Supabase của tài khoản ☁) ---------- */
const FN = () => (window.BM_SYNC && BM_SYNC.url || 'https://jkycaykxxiqzwvcvzcme.supabase.co') + '/functions/v1/somay-cal';
const logged = () => !!(window.BM_SYNC && BM_SYNC.state && BM_SYNC.state().auth);
// mã lịch phải giữ cố định mãi (Lịch iPhone + widget dùng nó); chỉ tạo mã mới khi tài khoản chưa có, sau khi đã đồng bộ ☁
export function feedUrl(gen) {
  let t = rd('sm.evtok', '');
  if (!/^[A-Za-z0-9]{32}$/.test(t)) {
    if (!gen) return '#'; const a = new Uint8Array(32), C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; crypto.getRandomValues(a); t = Array.from(a, x => C[x % 62]).join(''); wr('sm.evtok', t); }
  return FN().replace(/^https:/, 'webcal:') + '?feed=' + t;
}
// đảm bảo máy chủ đã nhận mã lịch (đồng bộ ☁ xong) trước khi iPhone đăng ký
let feedOk = false;
export async function ensureFeed() {
  if (feedOk || !logged()) return feedOk;
  for (let i = 0; i < 4 && !feedOk; i++) {
    try { await (window.BM_SYNC && BM_SYNC.run ? BM_SYNC.run() : null); } catch (e) {}
    const u = feedUrl(true).replace(/^webcal:/, 'https:');
    try { const t = await fetch(u + '&_=' + Date.now(), { cache: 'no-store' }).then(r => r.text()); feedOk = /X-SOMAY-OK:1/.test(t); } catch (e) {}
    if (!feedOk) await new Promise(r => setTimeout(r, 1500));
  }
  return feedOk;
}
// khôi phục mã lịch cũ (link #lich&tok=… gửi riêng cho chủ tài khoản) để Lịch iPhone + widget chạy lại mà không phải cài lại
export async function restoreFeed(tok) {
  if (!/^[A-Za-z0-9]{32}$/.test(tok) || rd('sm.evtok', '') === tok) return;
  for (let i = 0; i < 10 && !logged(); i++) await new Promise(r => setTimeout(r, 500));
  if (!logged()) { toast('Đăng nhập ☁ trước rồi mở lại link nhé'); return; }
  if (!(await confirmBox('Khôi phục mã lịch?', 'Lịch iPhone và widget đang dùng mã này sẽ hiện việc lại như cũ.', 'Khôi phục'))) return;
  wr('sm.evtok', tok); feedOk = false;
  toast((await ensureFeed()) ? 'Đã khôi phục ✓ Widget sẽ hiện việc sau vài phút' : 'Chưa đồng bộ được ☁, kiểm tra mạng rồi thử lại');
}
// quản lý các lịch iPhone đã nối: thêm / bỏ từng lịch
function srcSheet(after) {
  const body = h('<div class="srcs"></div>');
  const draw = () => {
    const L = srcList();
    body.innerHTML = (L.length ? L.map((u, i) => `<div class="cal-row"><div class="cal-tx"><b>📅 Lịch ${i + 1}</b><small>${esc(srcName(u))}</small></div><button type="button" class="btn" data-rm="${i}">Bỏ</button></div>`).join('') : '<p class="muted">Chưa nối lịch nào.</p>')
      + '<p class="cal-tip">Trên iPhone: Lịch › chạm ⓘ cạnh tên lịch › bật “Lịch công cộng” › Chia sẻ liên kết › Sao chép, rồi bấm “＋ Thêm lịch” và dán vào. Mỗi lịch muốn hiện thì làm một lần.</p>'
      + '<button type="button" class="btn pri" data-addsrc>＋ Thêm lịch</button>';
    $$('[data-rm]', body).forEach(x => x.onclick = async () => {
      const L2 = srcList(); L2.splice(+x.dataset.rm, 1); wr('sm.evsrc', L2);
      if (!L2.length) saveEv(events().filter(e => e.from !== 'src')); else await pullSource(true);
      toast('Đã bỏ lịch'); draw(); after && after();
    });
    $('[data-addsrc]', body).onclick = async () => {
      const v = prompt('Dán đường dẫn “Lịch công cộng” của iPhone (webcal://…icloud.com/published/…) hoặc địa chỉ iCal bí mật của Google Calendar.', '');
      if (v == null) return; const t = v.trim(); if (!t) return;
      if (!/^(webcals?|https):\/\/[^\s]+$/i.test(t)) { toast('Đường dẫn không hợp lệ'); return; }
      const L2 = srcList(); if (L2.includes(t)) { toast('Lịch này đã nối rồi'); return; }
      L2.push(t); wr('sm.evsrc', L2); toast('Đang lấy lịch…');
      if (await pullSource(true)) toast('Đã nối thêm lịch ✓'); else wr('sm.evsrc', srcList().filter(x => x !== t));
      draw(); after && after();
    };
  };
  draw(); sheet({ title: '🔗 Lịch iPhone đã nối', body });
}
// các lịch nguồn (mỗi lịch iPhone công khai có 1 đường dẫn riêng); bản cũ lưu 1 chuỗi
export const srcList = () => { const v = rd('sm.evsrc', ''); return (Array.isArray(v) ? v : [v]).filter(x => typeof x === 'string' && x); };
const srcName = u => { const m = String(u).match(/([A-Za-z0-9_-]{8})[^\/]*$/); return m ? '…' + m[1] : String(u).slice(0, 24); };
// kéo lịch iPhone (Lịch công cộng iCloud / Google) về sổ; các việc nhập từ nguồn này được thay mới mỗi lần kéo
export async function pullSource(force) {
  const srcs = srcList(); if (!srcs.length || !logged()) return false;
  const last = +(localStorage.getItem('sm.dev.evpull') || 0); if (!force && Date.now() - last < 10 * 60000) return false;
  try {
    const at = await BM_SYNC.token();
    const got = [], seen = new Set();
    for (const src of srcs) {
      const r = await fetch(FN() + '?src=' + encodeURIComponent(src), { headers: { Authorization: 'Bearer ' + at } });
      if (!r.ok) throw new Error(await r.text());
      parseICS(await r.text()).forEach(g => { const k = g.uid || g.t + g.d + g.s; if (!seen.has(k)) { seen.add(k); got.push(g); } });
    }
    localStorage.setItem('sm.dev.evpull', String(Date.now()));
    const all = events(), old = new Map(all.filter(e => e.src === 'imp' && e.from === 'src').map(e => [e.uid, e]));
    const keep = all.filter(e => !(e.src === 'imp' && e.from === 'src'));
    got.forEach(g => { const o = old.get(g.uid); keep.push({ id: o ? o.id : uid(), src: 'imp', from: 'src', uid: g.uid, t: g.t, d: g.d, s: g.s || '', e: g.e || '', note: g.note, rem: o ? o.rem : undefined }); });
    const before = JSON.stringify(all.filter(e => e.from === 'src').map(e => [e.uid, e.t, e.d, e.s, e.e])), after = JSON.stringify(keep.filter(e => e.from === 'src').map(e => [e.uid, e.t, e.d, e.s, e.e]));
    if (before !== after) saveEv(keep);
    return true;
  } catch (e) { if (force) toast('Chưa lấy được lịch: ' + String(e.message || e).slice(0, 80)); return false; }
}

/* ---------- nhắc giờ khi đang mở Sổ Mây ---------- */
let timer = null;
async function notify(e) {
  const body = (e.s ? e.s + ' · ' : '') + e.t;
  toast('⏰ ' + body, 'Xem', () => openCalendar());
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) reg.showNotification('Sổ Mây · Sắp tới', { body, tag: e.id }); else new Notification('Sổ Mây · Sắp tới', { body, tag: e.id });
    }
  } catch (err) {}
}
function tick() {
  const c = cfg(); if (!c.on) return;
  const done = rd(KN, {}), now = Date.now(); let ch = false;
  events().forEach(e => {
    const r = remOf(e, c); if (r == null) return;
    const at = startOf(e).getTime() - (e.s ? r * 60000 : 0), key = e.id + '@' + e.d + e.s + r;
    if (now >= at && now < at + 30 * 60000 && !done[key]) { done[key] = now; ch = true; notify(e); }
  });
  if (ch) { Object.keys(done).forEach(k => { if (now - done[k] > 7 * 864e5) delete done[k]; }); wr(KN, done); }
}
export function startReminders() { if (timer) return; timer = setInterval(tick, 30000); setTimeout(tick, 3000); setTimeout(() => pullSource(), 4000); }

/* ---------- giao diện ---------- */
const tg = (on, attr) => `<button type="button" class="tgl ${on ? 'on' : ''}" ${attr} role="switch" aria-checked="${on}"><i></i></button>`;
export function openCalendar(opt = {}) {
  const sh = sheet({ title: '📅 Lịch & nhắc giờ', cls: 'calsh', body: '<div class="cal"></div>' });
  const box = $('.cal', sh.body);
  let showPast = false;
  function paint() {
    const c = cfg(), all = events(), t = today();
    const up = all.filter(e => e.d >= t), past = all.filter(e => e.d < t).reverse();
    const groups = {}; up.forEach(e => (groups[e.d] = groups[e.d] || []).push(e));
    box.innerHTML = `
      <div class="cal-top">
        <div class="cal-sw"><span>🔔</span><div><b>Nhắc giờ</b><small>${c.on ? 'Nhắc trước ' + remLabel(c.def).replace(' trước', '') : 'Đang tắt cho mọi việc'}</small></div>${tg(c.on, 'data-gon')}</div>
        ${c.on ? `<div class="cal-def">${REMS.filter(r => r[0]).map(r => `<button type="button" class="pk ${c.def === r[0] ? 'on' : ''}" data-def="${r[0]}">${r[1]}</button>`).join('')}</div>` : ''}
      </div>
      ${linkCard()}
      <div class="cal-acts">
        <button type="button" class="cal-a pri" data-add><span>＋</span>Thêm việc</button>
        <button type="button" class="cal-a" data-exp><span>📄</span>Tải tệp .ics</button>
        <button type="button" class="cal-a" data-imp><span>📥</span>Nhập lịch (.ics)</button>
        ${opt.insert ? '<button type="button" class="cal-a" data-ins><span>📝</span>Chèn tuần này vào trang</button>' : ''}
      </div>
      ${up.length ? Object.keys(groups).map(d => `<div class="cal-day"><h4>${esc(dayLabel(d))}</h4>${groups[d].map(row).join('')}</div>`).join('') : '<div class="cal-empty"><div>🗓️</div><b>Chưa có việc nào sắp tới</b><small>Thêm việc ở đây, hoặc nhập lịch từ máy</small></div>'}
      ${past.length ? `<button type="button" class="cal-past" data-past>${showPast ? 'Ẩn' : 'Xem'} việc đã qua (${past.length})</button>${showPast ? past.slice(0, 60).map(e => `<div class="cal-day old"><h4>${esc(dayLabel(e.d))}</h4>${row(e)}</div>`).join('') : ''}` : ''}
      <p class="cal-tip">Việc trong sổ hiện ở widget Lịch trên màn hình khoá. Để iPhone tự báo giờ: Cài đặt › Lịch › Tài khoản › Lịch đã đăng ký › Sổ Mây › tắt “Xoá cảnh báo”.</p>`;
    function linkCard() {
      if (!logged()) return `<div class="cal-link"><span>☁️</span><div><b>Tự đồng bộ với Lịch iPhone</b><small>Đăng nhập ☁ một lần để bật</small></div><button type="button" class="btn pri" data-login>Đăng nhập</button></div>`;
      const src = srcList().length, sub = !!localStorage.getItem('sm.dev.evsub');
      return `<div class="cal-link on"><span>🔄</span><div><b>Tự đồng bộ với Lịch iPhone</b>
        <small>${sub ? '✓ Sổ → iPhone đã bật' : 'Sổ → iPhone: bấm Đăng ký trên iPhone/iPad'} · ${src ? '✓ iPhone → Sổ: ' + src + ' lịch' : 'iPhone → Sổ: dán đường dẫn lịch'}</small></div></div>
        <div class="cal-link-b"><a class="btn" data-sub href="${esc(feedUrl())}">📲 Đăng ký vào Lịch</a><button type="button" class="btn" data-src>${src ? '🔗 Lịch iPhone (' + src + ')' : '🔗 Nối lịch iPhone'}</button>${src ? '<button type="button" class="btn" data-pull>↻ Lấy ngay</button>' : ''}</div>`;
    }
    function row(e) {
      const r = remOf(e, c);
      return `<div class="cal-row ${e.src === 'imp' ? 'imp' : ''}" data-ev="${e.id}"><div class="cal-tm">${e.s ? esc(e.s) + (e.e ? '<small>' + esc(e.e) + '</small>' : '') : '<small>Cả ngày</small>'}</div>
        <div class="cal-tx"><b>${esc(e.t)}</b><small>${e.src === 'imp' ? '📱 Từ lịch máy · ' : ''}${r == null ? '🔕 Không nhắc' : '🔔 ' + (e.s ? remLabel(r) : '8:00 sáng hôm đó')}</small></div>
        ${c.on ? tg(r != null, 'data-ion="' + e.id + '"') : ''}</div>`;
    }
  }
  box.onclick = async ev => {
    const b = ev.target.closest('button,a[data-sub],[data-ev]'); if (!b) return;
    const c = cfg();
    if (b.dataset.gon != null) {
      c.on = !c.on; saveCfg(c);
      if (c.on && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} }
      toast(c.on ? 'Đã bật nhắc giờ' : 'Đã tắt nhắc giờ cho mọi việc'); paint();
    } else if (b.dataset.def) { c.def = +b.dataset.def; saveCfg(c); paint(); }
    else if (b.dataset.ion) { const all = events(), e = all.find(x => x.id === b.dataset.ion); if (!e) return; const on = remOf(e, c) != null; e.rem = on ? false : (e.src === 'imp' ? c.def : null); saveEv(all); paint(); }
    else if (b.dataset.login != null) { window.BM_SYNC && BM_SYNC.open && BM_SYNC.open(); sh.close(); }
    else if (b.dataset.sub != null) {
      if (!feedOk) { ev.preventDefault(); toast('Đang chuẩn bị lịch…'); if (await ensureFeed()) { paint(); toast('Xong, bấm lại “Đăng ký vào Lịch” nhé'); } else toast('Chưa đồng bộ được ☁, kiểm tra mạng rồi thử lại'); return; }
      localStorage.setItem('sm.dev.evsub', '1'); setTimeout(paint, 800); return;
    }
    else if (b.dataset.src != null) {
      srcSheet(paint);
    }
    else if (b.dataset.pull != null) { toast('Đang lấy lịch…'); if (await pullSource(true)) toast('Đã cập nhật ✓'); paint(); }
    else if (b.dataset.add != null) editEvent(null, paint);
    else if (b.dataset.exp != null) exportICS();
    else if (b.dataset.imp != null) importICS(paint);
    else if (b.dataset.past != null) { showPast = !showPast; paint(); }
    else if (b.dataset.ins != null) { opt.insert(weekText()); sh.close(); }
    else if (b.dataset.ev) editEvent(b.dataset.ev, paint);
  };
  paint(); pullSource().then(ok => ok && paint()); ensureFeed();
  return sh;
}
function weekText() {
  const t = new Date(), end = new Date(); end.setDate(t.getDate() + 6); const a = ymd(t), z = ymd(end);
  const list = events().filter(e => e.d >= a && e.d <= z);
  if (!list.length) return '📅 Tuần này: chưa có việc';
  let out = '📅 Tuần này', last = '';
  list.forEach(e => { if (e.d !== last) { last = e.d; out += '\n' + dayLabel(e.d).replace(/^.* · /, ''); } out += '\n   ' + (e.s ? e.s + '  ' : '• ') + e.t; });
  return out;
}
function editEvent(id, after) {
  const all = events(), e = id ? all.find(x => x.id === id) : { id: uid(), t: '', d: today(), s: '', e: '', rem: null };
  if (!e) return; const c = cfg();
  const r = e.rem === false ? 'off' : e.rem == null ? (e.src === 'imp' ? 'off' : 'def') : String(e.rem);
  const sh = sheet({
    title: id ? 'Sửa việc' : 'Thêm việc', cls: 'small calsh',
    body: `<div class="cal-form">
      <label>Việc<input type="text" data-f="t" maxlength="120" placeholder="Ví dụ: Ôn từ mới bài 15" value="${esc(e.t)}"></label>
      <label>Ngày<input type="date" data-f="d" value="${esc(e.d)}"></label>
      <div class="cal-2"><label>Bắt đầu<input type="time" data-f="s" value="${esc(e.s || '')}"></label><label>Kết thúc<input type="time" data-f="e" value="${esc(e.e || '')}"></label></div>
      <label>Nhắc<select data-f="rem"><option value="def" ${r === 'def' ? 'selected' : ''}>Theo cài đặt chung (${remLabel(c.def)})</option>${REMS.map(x => `<option value="${x[0]}" ${r === String(x[0]) ? 'selected' : ''}>${remLabel(x[0])}</option>`).join('')}<option value="off" ${r === 'off' ? 'selected' : ''}>Không nhắc</option></select></label>
      <label>Ghi chú<textarea data-f="note" rows="2" maxlength="300">${esc(e.note || '')}</textarea></label>
      <small class="muted">Để trống giờ bắt đầu = việc cả ngày (nhắc lúc 8:00 sáng hôm đó).</small></div>`,
    actions: [
      ...(id ? [{ label: 'Xoá', danger: true, fn: async cl => { if (await confirmBox('Xoá việc “' + e.t + '”?', 'Việc đã đưa sang Lịch máy thì xoá thêm ở đó.', 'Xoá', true)) { saveEv(events().filter(x => x.id !== id)); cl(); after && after(); } } }] : []),
      { label: 'Lưu', primary: true, fn: cl => {
        const f = k => $('[data-f="' + k + '"]', sh.body).value.trim();
        if (!f('t')) { toast('Nhập tên việc'); return; } if (!f('d')) { toast('Chọn ngày'); return; }
        const rv = f('rem'); Object.assign(e, { t: f('t'), d: f('d'), s: f('s'), e: f('s') ? f('e') : '', note: f('note') || undefined, rem: rv === 'def' ? null : rv === 'off' ? false : +rv });
        const list = events().filter(x => x.id !== e.id); list.push(e); saveEv(list); cl(); after && after(); toast('Đã lưu');
      } }
    ]
  });
  if (!id) setTimeout(() => { const i = $('[data-f="t"]', sh.body); i && i.focus(); }, 300);
}
