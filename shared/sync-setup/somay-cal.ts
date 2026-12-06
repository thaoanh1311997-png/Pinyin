// Sổ Mây · Lịch (Supabase Edge Function "somay-cal", tắt "Verify JWT")
// 1) ?feed=<mã>   → lịch .ics từ các việc trong Sổ Mây của tài khoản có mã đó (để Lịch iPhone "đăng ký" và tự cập nhật)
// 2) ?src=<url>   → (cần đăng nhập) lấy hộ tệp .ics từ lịch iCloud / Google / Outlook của chính người dùng (trình duyệt không tự lấy được vì CORS)
// 3) ?share=<mã> → trang được gửi link xem (xem.html)
import { createClient } from 'npm:@supabase/supabase-js@2';

const SKEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (() => { try { return Object.values(JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'))[0] as string; } catch { return ''; } })();
const db = createClient(Deno.env.get('SUPABASE_URL')!, SKEY, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
const OK_HOST = /(^|\.)icloud\.com$|^calendar\.google\.com$|^outlook\.(live|office365|office)\.com$/i;
const say = (s: string, status = 400) => new Response(s, { status, headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8' } });

const pad = (n: number) => String(n).padStart(2, '0');
const esc = (s: string) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (l: string) => { const out = []; let s = l; while (s.length > 72) { out.push(s.slice(0, 72)); s = ' ' + s.slice(72); } out.push(s); return out.join('\r\n'); };
const dt = (d: string, t: string) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
function plus(d: string, t: string, m: number) { const x = new Date(d + 'T' + t + ':00Z'); x.setUTCMinutes(x.getUTCMinutes() + m); return [x.toISOString().slice(0, 10), pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes())]; }
function nextDay(d: string) { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); }

function toICS(list: any[], cfg: any, mine = false) {
  const on = cfg.on !== false, def = typeof cfg.def === 'number' ? cfg.def : 15;
  const st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const from = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//So May//Lich//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sổ Mây', 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M'];
  if (mine) L.push('X-SOMAY-OK:1');
  L.push('BEGIN:VTIMEZONE', 'TZID:Asia/Ho_Chi_Minh', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:ICT', 'END:STANDARD', 'END:VTIMEZONE');
  for (const e of list) {
    if (!e || e.src === 'imp' || !e.d || !e.t || e.d < from) continue;
    L.push('BEGIN:VEVENT', 'UID:' + e.id + '@so-may', 'DTSTAMP:' + st, 'SUMMARY:' + esc(e.t));
    if (e.s) { const [d2, t2] = e.e ? [e.d, e.e] : plus(e.d, e.s, 60); L.push('DTSTART;TZID=Asia/Ho_Chi_Minh:' + dt(e.d, e.s), 'DTEND;TZID=Asia/Ho_Chi_Minh:' + dt(d2, t2)); }
    else L.push('DTSTART;VALUE=DATE:' + e.d.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + nextDay(e.d).replace(/-/g, ''));
    if (e.note) L.push('DESCRIPTION:' + esc(e.note));
    const r = !on || e.rem === false ? null : e.rem == null ? def : e.rem;
    if (r != null) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:' + (!e.s ? 'PT8H' : r ? '-PT' + r + 'M' : 'PT0M'), 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
const parse = (v: string | null, d: any) => { try { const x = JSON.parse(v || ''); return x == null ? d : x; } catch { return d; } };

// ---- đọc lịch iPhone (iCloud/Google/Outlook công khai) ngay trên máy chủ, để widget có việc mới mà không cần mở Sổ Mây ----
// mọi ngày giờ tính theo giờ Việt Nam (UTC+7), dùng hàm UTC để không phụ thuộc múi giờ máy chủ
const VN = 7 * 36e5;
const ymdU = (x: Date) => x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
function parseICS(txt: string, f: string, tz: string) {
  const lines = txt.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/), out: any[] = [];
  const un = (s: string) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1');
  const dtp = (k: string, v: string) => {
    if (/VALUE=DATE(?!-)/.test(k) || /^\d{8}$/.test(v)) return [v.slice(0, 4) + '-' + v.slice(4, 6) + '-' + v.slice(6, 8), ''];
    const m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/); if (!m) return null;
    const x = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + (m[7] ? VN : 0));
    return [ymdU(x), pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes())];
  };
  let cur: any = null;
  for (const ln of lines) {
    if (ln === 'BEGIN:VEVENT') cur = {};
    else if (ln === 'END:VEVENT') { if (cur && cur.d && cur.t) out.push(cur); cur = null; }
    else if (cur && !cur._al) {
      if (ln === 'BEGIN:VALARM') { cur._al = 1; continue; }
      const i = ln.indexOf(':'); if (i < 0) continue; const k = ln.slice(0, i), v = ln.slice(i + 1), key = k.split(';')[0];
      if (key === 'SUMMARY') cur.t = un(v).trim();
      else if (key === 'UID') cur.uid = v.trim();
      else if (key === 'DTSTART') { const r = dtp(k, v.trim()); if (r) [cur.d, cur.s] = r; }
      else if (key === 'DTEND') { const r = dtp(k, v.trim()); if (r && r[1]) cur.e = r[1]; }
      else if (key === 'RRULE') cur.rr = v.trim();
      else if (key === 'RECURRENCE-ID') { const r = dtp(k, v.trim()); if (r) cur.rid = r[0]; }
    } else if (cur && ln === 'END:VALARM') delete cur._al;
  }
  const all: any[] = [];
  out.filter(e => !e.rid).forEach(e => { if (e.rr) expand(e, f, tz).forEach(d => all.push({ ...e, rr: undefined, d, uid: (e.uid || e.t) + '#' + d })); else all.push(e); });
  // buổi bị sửa riêng trong chuỗi lặp (RECURRENCE-ID) thay cho buổi gốc cùng ngày
  out.filter(e => e.rid).forEach(e => all.push({ ...e, uid: (e.uid || e.t) + '#' + e.rid }));
  const by = new Map(); all.forEach(e => by.set(e.uid || e.t + e.d, e));
  return [...by.values()].filter(e => e.d >= f && e.d <= tz);
}
function expand(e: any, f: string, tz: string) {
  const P: any = {}; e.rr.split(';').forEach((x: string) => { const [k, v] = x.split('='); P[k] = v; });
  const iv = Math.max(1, +(P.INTERVAL || 1)), cnt = P.COUNT ? +P.COUNT : 1e9;
  const until = P.UNTIL ? P.UNTIL.slice(0, 4) + '-' + P.UNTIL.slice(4, 6) + '-' + P.UNTIL.slice(6, 8) : tz;
  const BD: any = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 }, days = P.BYDAY ? P.BYDAY.split(',').map((x: string) => BD[x.slice(-2)]).filter((x: any) => x != null) : null;
  const res: string[] = [], d0 = new Date(e.d + 'T00:00:00Z'); let n = 0;
  for (let i = 0; i < 1500 && n < cnt; i++) {
    let c: Date;
    if (P.FREQ === 'DAILY') { c = new Date(d0); c.setUTCDate(d0.getUTCDate() + i * iv); }
    else if (P.FREQ === 'WEEKLY') { c = new Date(d0); c.setUTCDate(d0.getUTCDate() + i); if (Math.floor(i / 7) % iv) continue; if (days ? !days.includes(c.getUTCDay()) : c.getUTCDay() !== d0.getUTCDay()) continue; }
    else if (P.FREQ === 'MONTHLY') { c = new Date(d0); c.setUTCMonth(d0.getUTCMonth() + i * iv); if (c.getUTCDate() !== d0.getUTCDate()) continue; }
    else if (P.FREQ === 'YEARLY') { c = new Date(d0); c.setUTCFullYear(d0.getUTCFullYear() + i * iv); }
    else return [e.d];
    const s = ymdU(c); if (s > until || s > tz) break; n++; if (s >= f) res.push(s);
  }
  return res;
}
async function liveSource(src: string, today: string) {
  try {
    const url = new URL(String(src).replace(/^webcals?:/i, 'https:'));
    if (url.protocol !== 'https:' || !OK_HOST.test(url.hostname)) return null;
    const r = await fetch(url.toString(), { redirect: 'follow', headers: { 'User-Agent': 'SoMay-Calendar/1.0' }, signal: AbortSignal.timeout(7000) });
    const t = await r.text(); if (!r.ok || !/BEGIN:VCALENDAR/.test(t)) return null;
    const to = ymdU(new Date(Date.now() + VN + 90 * 864e5));
    return parseICS(t, today, to);
  } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const u = new URL(req.url);
  // 3) ?share=<mã> → trang người dùng gửi link xem (ảnh trong files/<id>/share/<mã>/, link ảnh tạm 2 giờ)
  const share = u.searchParams.get('share');
  if (share) {
    const J = { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' };
    if (!/^[A-Za-z0-9]{20,64}$/.test(share)) return new Response(JSON.stringify({ ok: 0 }), { status: 404, headers: J });
    const { data: row } = await db.from('kv').select('user_id').eq('k', 'sm.sh').eq('del', false).like('v', '%"' + share + '"%').limit(1).maybeSingle();
    if (!row) return new Response(JSON.stringify({ ok: 0 }), { status: 404, headers: J });
    const dir = row.user_id + '/share/' + share + '/';
    const { data: mf } = await db.storage.from('files').download(dir + 'meta.json');
    if (!mf) return new Response(JSON.stringify({ ok: 0 }), { status: 404, headers: J });
    const meta = parse(await mf.text(), {}), ps = Array.isArray(meta.p) ? meta.p.slice(0, 80) : [];
    const { data: urls } = await db.storage.from('files').createSignedUrls(ps.map((x: any) => dir + x.f), 7200);
    return new Response(JSON.stringify({ ok: 1, t: meta.t || 'Sổ Mây', at: meta.at || 0, p: ps.map((x: any, i: number) => ({ u: urls && urls[i] && urls[i].signedUrl || '', w: x.w, h: x.h })) }), { headers: J });
  }
  const feed = u.searchParams.get('feed');
  if (feed) {
    if (!/^[A-Za-z0-9]{24,64}$/.test(feed)) return say('Mã không hợp lệ');
    const H = { ...CORS, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache' };
    const { data: row, error } = await db.from('kv').select('user_id').eq('k', 'sm.evtok').eq('v', JSON.stringify(feed)).limit(1).maybeSingle();
    if (error) console.error('feed lookup', error.message);
    // chưa thấy mã (máy chưa kịp đồng bộ) → vẫn trả lịch rỗng hợp lệ để iPhone đăng ký được; lần làm mới sau sẽ có việc
    const J = { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' }, json = u.searchParams.get('fmt') === 'json';
    if (!row) return json ? new Response(JSON.stringify({ ok: 0, ev: [] }), { headers: J }) : new Response(toICS([], {}), { headers: H });
    const { data: rows } = await db.from('kv').select('k,v,del').eq('user_id', row.user_id).in('k', ['sm.ev', 'sm.evcfg', 'sm.evsrc']);
    const get = (k: string, d: any) => { const x = (rows || []).find((r: any) => r.k === k && !r.del); return parse(x ? x.v : null, d); };
    if (json) { // cho widget iPhone (Scriptable): việc từ hôm nay trở đi, cả việc lấy từ Lịch iPhone
      const today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
      let list = (get('sm.ev', []) as any[]).filter(e => e && e.d && e.t && e.d >= today);
      const sv = get('sm.evsrc', ''), srcs = (Array.isArray(sv) ? sv : [sv]).filter((x: any) => typeof x === 'string' && x).slice(0, 10);
      if (srcs.length) { // lấy thẳng các lịch iPhone mới nhất; một lịch lỗi mạng thì dùng bản Sổ Mây kéo về lần trước
        const lives = await Promise.all(srcs.map((x: string) => liveSource(x, today)));
        if (lives.every(x => x)) {
          const seen = new Set(), live: any[] = [];
          lives.forEach(a => a!.forEach((e: any) => { const k = e.uid || e.t + e.d + (e.s || ''); if (!seen.has(k)) { seen.add(k); live.push(e); } }));
          list = list.filter(e => e.from !== 'src').concat(live.map(e => ({ t: e.t, d: e.d, s: e.s || '', e: e.e || '', src: 'imp' })));
        }
      }
      const ev = list.sort((a, b) => (a.d + (a.s || '')).localeCompare(b.d + (b.s || ''))).slice(0, 60).map(e => ({ t: e.t, d: e.d, s: e.s || '', e: e.e || '', imp: e.src === 'imp' }));
      return new Response(JSON.stringify({ ok: 1, ev }), { headers: J });
    }
    return new Response(toICS(get('sm.ev', []), get('sm.evcfg', {}), true), { headers: H });
  }
  const src = u.searchParams.get('src');
  if (src) {
    const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const { data } = await db.auth.getUser(jwt);
    if (!data || !data.user) return say('Cần đăng nhập', 401);
    let url: URL; try { url = new URL(src.replace(/^webcals?:/i, 'https:')); } catch { return say('Đường dẫn không hợp lệ'); }
    if (url.protocol !== 'https:' || !OK_HOST.test(url.hostname)) return say('Chỉ nhận lịch iCloud, Google hoặc Outlook');
    const r = await fetch(url.toString(), { redirect: 'follow', headers: { 'User-Agent': 'SoMay-Calendar/1.0' } });
    const t = await r.text();
    if (!r.ok || !/BEGIN:VCALENDAR/.test(t)) return say('Không đọc được lịch (' + r.status + ')', 502);
    return new Response(t, { headers: { ...CORS, 'Content-Type': 'text/calendar; charset=utf-8' } });
  }
  return say('Thiếu tham số');
});
