/* Sổ Mây · service worker: mở app ngay từ bộ nhớ máy, chỉ tải lại phần đã đổi.
   - Trang chính: hiện NGAY bản đã lưu trong máy, đồng thời tải bản mới về để lần mở sau dùng
     (trước đây chờ mạng tới 1,5 giây nên mở app trên iPhone thấy chậm).
   - Tệp có ?v= (js, css, sync.js) và hình, phông chữ: dùng bản đã lưu, không tải lại.
     Lưu bản ?v= mới thì xoá bản cũ cùng tên để bộ nhớ không phình (iPhone xoá cả kho khi đầy).
   - Dữ liệu đồng bộ (Supabase) và mọi thứ khác: luôn đi thẳng lên mạng. */
const C = 'somay-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function prune(c, req) {
  const u = new URL(req.url); if (!u.searchParams.has('v')) return;
  const v = u.searchParams.get('v');
  for (const k of await c.keys()) { const x = new URL(k.url); if (x.pathname === u.pathname && x.searchParams.has('v') && x.searchParams.get('v') !== v) c.delete(k); }
}
const put = (req, res) => {
  if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) { const cp = res.clone(); caches.open(C).then(async c => { await c.put(req, cp); prune(c, req); }); }
  return res;
};

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === location.origin && u.pathname.startsWith(new URL('./', location).pathname)) {
    const key = u.origin + u.pathname;
    const old = caches.match(key);
    const net = fetch(r, { cache: 'no-store' }).then(res => put(new Request(key), res));
    e.respondWith(old.then(hit => hit || net));
    // bản mới khác bản đang hiện → báo trang (trang tự tải lại nếu chưa đụng gì, không thì hiện nút)
    e.waitUntil(Promise.all([old, net]).then(async ([o, n]) => {
      if (!o || !n || !n.ok) return;
      const [a, b] = await Promise.all([o.clone().text(), n.clone().text()]);
      if (a !== b) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage('somay-new'));
    }).catch(() => {}));
    return;
  }
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  const same = u.origin === location.origin;
  const fixed = same && (u.searchParams.has('v') || /\/(img|lib)\//.test(u.pathname) || /\.(png|webp|jpg|svg|woff2?)$/.test(u.pathname));
  if (!font && !fixed) return;
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => put(r, res))));
});
