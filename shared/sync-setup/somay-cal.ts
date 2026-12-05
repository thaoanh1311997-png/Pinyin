// Sổ Mây · Lịch (Supabase Edge Function "somay-cal", tắt "Verify JWT")
// 1) ?feed=<mã>   → lịch .ics từ các việc trong Sổ Mây của tài khoản có mã đó (để Lịch iPhone "đăng ký" và tự cập nhật)
// 2) ?src=<url>   → (cần đăng nhập) lấy hộ tệp .ics từ lịch iCloud / Google / Outlook của chính người dùng (trình duyệt không tự lấy được vì CORS)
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

function toICS(list: any[], cfg: any) {
  const on = cfg.on !== false, def = typeof cfg.def === 'number' ? cfg.def : 15;
  const st = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const from = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//So May//Lich//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Sổ Mây', 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh', 'REFRESH-INTERVAL;VALUE=DURATION:PT15M', 'X-PUBLISHED-TTL:PT15M'];
  for (const e of list) {
    if (!e || e.src === 'imp' || !e.d || !e.t || e.d < from) continue;
    L.push('BEGIN:VEVENT', 'UID:' + e.id + '@so-may', 'DTSTAMP:' + st, 'SUMMARY:' + esc(e.t));
    if (e.s) { const [d2, t2] = e.e ? [e.d, e.e] : plus(e.d, e.s, 60); L.push('DTSTART:' + dt(e.d, e.s), 'DTEND:' + dt(d2, t2)); }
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const u = new URL(req.url);
  const feed = u.searchParams.get('feed');
  if (feed) {
    if (!/^[A-Za-z0-9]{24,64}$/.test(feed)) return say('Mã không hợp lệ');
    const { data: row } = await db.from('kv').select('user_id').eq('k', 'sm.evtok').eq('v', JSON.stringify(feed)).eq('del', false).limit(1).maybeSingle();
    if (!row) return say('Không tìm thấy lịch', 404);
    const { data: rows } = await db.from('kv').select('k,v').eq('user_id', row.user_id).in('k', ['sm.ev', 'sm.evcfg']).eq('del', false);
    const get = (k: string, d: any) => parse((rows || []).find((x: any) => x.k === k)?.v ?? null, d);
    return new Response(toICS(get('sm.ev', []), get('sm.evcfg', {})), { headers: { ...CORS, 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache' } });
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
