/* Sổ Mây · service worker: mở app ngay từ bộ nhớ máy, chỉ tải lại phần đã đổi.
   - Trang chính: lấy bản mới trên mạng nếu có trong 1,5 giây, chậm hơn thì dùng bản đã lưu (lần sau sẽ là bản mới).
   - Tệp có ?v= (js, css, sync.js) và hình, phông chữ: dùng bản đã lưu, không tải lại.
   - Dữ liệu đồng bộ (Supabase) và mọi thứ khác: luôn đi thẳng lên mạng. */
const C = 'somay-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const put = (req, res) => { if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) { const cp = res.clone(); caches.open(C).then(c => c.put(req, cp)); } return res; };

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === location.origin && u.pathname.startsWith(new URL('./', location).pathname)) {
    const net = fetch(r).then(res => put(new Request(u.origin + u.pathname), res));
    e.respondWith(caches.match(u.origin + u.pathname).then(hit => {
      if (!hit) return net;
      return Promise.race([net.catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 1500))]);
    }));
    return;
  }
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  const same = u.origin === location.origin;
  const fixed = same && (u.searchParams.has('v') || /\/(img|lib)\//.test(u.pathname) || /\.(png|webp|jpg|svg|woff2?)$/.test(u.pathname));
  if (!font && !fixed) return;
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => put(r, res))));
});
