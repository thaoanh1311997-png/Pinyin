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
      else if (key === 'RRULE') cur.rr = 1;
    } else if (cur && ln === 'END:VALARM') delete cur._al;
  }
  const from = new Date(); from.setDate(from.getDate() - 30); const f = ymd(from);
  return out.filter(e => e.d >= f);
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
export function startReminders() { if (timer) return; timer = setInterval(tick, 30000); setTimeout(tick, 3000); }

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
      <div class="cal-acts">
        <button type="button" class="cal-a pri" data-add><span>＋</span>Thêm việc</button>
        <button type="button" class="cal-a" data-exp><span>📲</span>Đưa sang Lịch máy</button>
        <button type="button" class="cal-a" data-imp><span>📥</span>Nhập lịch (.ics)</button>
        ${opt.insert ? '<button type="button" class="cal-a" data-ins><span>📝</span>Chèn tuần này vào trang</button>' : ''}
      </div>
      ${up.length ? Object.keys(groups).map(d => `<div class="cal-day"><h4>${esc(dayLabel(d))}</h4>${groups[d].map(row).join('')}</div>`).join('') : '<div class="cal-empty"><div>🗓️</div><b>Chưa có việc nào sắp tới</b><small>Thêm việc ở đây, hoặc nhập lịch từ máy</small></div>'}
      ${past.length ? `<button type="button" class="cal-past" data-past>${showPast ? 'Ẩn' : 'Xem'} việc đã qua (${past.length})</button>${showPast ? past.slice(0, 60).map(e => `<div class="cal-day old"><h4>${esc(dayLabel(e.d))}</h4>${row(e)}</div>`).join('') : ''}` : ''}
      <p class="cal-tip">📲 Đưa sang Lịch máy: mở tệp vừa tải và chọn “Thêm tất cả”. Việc sẽ hiện ở widget Lịch trên màn hình khoá, và máy tự nhắc đúng giờ kể cả khi không mở Sổ Mây.</p>`;
    function row(e) {
      const r = remOf(e, c);
      return `<div class="cal-row ${e.src === 'imp' ? 'imp' : ''}" data-ev="${e.id}"><div class="cal-tm">${e.s ? esc(e.s) + (e.e ? '<small>' + esc(e.e) + '</small>' : '') : '<small>Cả ngày</small>'}</div>
        <div class="cal-tx"><b>${esc(e.t)}</b><small>${e.src === 'imp' ? '📱 Từ lịch máy · ' : ''}${r == null ? '🔕 Không nhắc' : '🔔 ' + (e.s ? remLabel(r) : '8:00 sáng hôm đó')}</small></div>
        ${c.on ? tg(r != null, 'data-ion="' + e.id + '"') : ''}</div>`;
    }
  }
  box.onclick = async ev => {
    const b = ev.target.closest('button,[data-ev]'); if (!b) return;
    const c = cfg();
    if (b.dataset.gon != null) {
      c.on = !c.on; saveCfg(c);
      if (c.on && 'Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} }
      toast(c.on ? 'Đã bật nhắc giờ' : 'Đã tắt nhắc giờ cho mọi việc'); paint();
    } else if (b.dataset.def) { c.def = +b.dataset.def; saveCfg(c); paint(); }
    else if (b.dataset.ion) { const all = events(), e = all.find(x => x.id === b.dataset.ion); if (!e) return; const on = remOf(e, c) != null; e.rem = on ? false : (e.src === 'imp' ? c.def : null); saveEv(all); paint(); }
    else if (b.dataset.add != null) editEvent(null, paint);
    else if (b.dataset.exp != null) exportICS();
    else if (b.dataset.imp != null) importICS(paint);
    else if (b.dataset.past != null) { showPast = !showPast; paint(); }
    else if (b.dataset.ins != null) { opt.insert(weekText()); sh.close(); }
    else if (b.dataset.ev) editEvent(b.dataset.ev, paint);
  };
  paint();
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
