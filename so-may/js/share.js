// Sổ Mây · Gửi link xem trang
// Trang được vẽ thành ảnh, cất trong thư mục riêng của tài khoản (files/<id>/share/<mã>/),
// danh sách link nằm ở sm.sh (đồng bộ). Người nhận mở xem.html?s=<mã>: máy chủ somay-cal
// kiểm mã còn bật rồi trả link ảnh tạm. Tắt link = xoá khỏi sm.sh + xoá ảnh.
import { h, esc, toast, sheet, busy, confirmBox } from './ui.js';
import { renderPageCanvas } from './render.js';

const KEY = 'sm.sh', MAXP = 60;
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpreWNheWt4eGlxend2Y3Z6Y21lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxODA3NTUsImV4cCI6MjExMDc1Njc1NX0.TACnfcXWClp_pp2KDDHua636lDt5edIjwQdNW5GbMM4'; // khoá công khai (giống shared/sync.js)
const list = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const save = a => localStorage.setItem(KEY, JSON.stringify(a));
const S = () => window.BM_SYNC;
export const shareUrl = k => new URL('xem.html?s=' + k, location.href).href.replace(/#.*$/, '');
const newTok = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint8Array(24)); return Array.from(r, x => c[x % c.length]).join(''); };
const uidOf = at => { try { return JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch (e) { return null; } };

async function auth() {
  const s = S(); if (!s) throw new Error('Chưa có đồng bộ');
  const at = await s.token(); const id = uidOf(at); if (!id) throw new Error('Chưa đăng nhập');
  return { at, id, url: s.url, key: (window.BM_SYNC_CFG && window.BM_SYNC_CFG.key) || ANON };
}
function hdr(a, extra) { const o = Object.assign({ Authorization: 'Bearer ' + a.at }, extra || {}); if (a.key) o.apikey = a.key; return o; }
async function put(a, path, blob, type) {
  const r = await fetch(a.url + '/storage/v1/object/files/' + path, { method: 'POST', headers: hdr(a, { 'x-upsert': 'true', 'Content-Type': type, 'Cache-Control': 'no-cache' }), body: blob });
  if (!r.ok) throw new Error('Gửi ảnh lỗi ' + r.status);
}
async function remove(a, paths) {
  if (!paths.length) return;
  await fetch(a.url + '/storage/v1/object/files', { method: 'DELETE', headers: hdr(a, { 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: paths }) }).catch(() => {});
}
const toBlob = cv => new Promise(ok => cv.toBlob(b => ok(b), 'image/jpeg', 0.86));

/** vẽ + gửi các trang; giữ nguyên mã nếu đã có (cập nhật) */
async function publish(nb, pages, ent) {
  const a = await auth();
  const k = ent ? ent.k : newTok(), dir = a.id + '/share/' + k + '/', meta = { t: nb.title || 'Sổ Mây', at: Date.now(), p: [] };
  for (let i = 0; i < pages.length; i++) {
    busy('Đang gửi trang ' + (i + 1) + ' / ' + pages.length);
    const p = pages[i], sc = Math.min(2.2, 1300 / Math.max(p.w, p.h) * (p.w > p.h ? 1.4 : 1));
    const cv = await renderPageCanvas(p, sc, true), b = await toBlob(cv); cv.width = 0;
    await put(a, dir + i + '-' + meta.at.toString(36) + '.jpg', b, 'image/jpeg');
    meta.p.push({ f: i + '-' + meta.at.toString(36) + '.jpg', w: p.w, h: p.h });
  }
  await put(a, dir + 'meta.json', new Blob([JSON.stringify(meta)], { type: 'application/json' }), 'application/json');
  if (ent && ent.f) await remove(a, ent.f.map(f => dir + f));
  const all = list().filter(x => x.k !== k);
  const e2 = { k, nb: nb.id, t: meta.t, n: pages.length, all: ent ? ent.all : pages.length > 1, pg: pages.length === 1 ? pages[0].id : null, at: meta.at, f: meta.p.map(x => x.f) };
  all.unshift(e2); save(all);
  try { S().run && S().run(); } catch (e) {}
  return e2;
}
async function unpublish(ent) {
  const a = await auth(), dir = a.id + '/share/' + ent.k + '/';
  save(list().filter(x => x.k !== ent.k));
  try { S().run && S().run(); } catch (e) {}
  await remove(a, (ent.f || []).map(f => dir + f).concat(dir + 'meta.json'));
}

function linkBox(ent) {
  const u = shareUrl(ent.k), d = new Date(ent.at);
  return `<div class="shl" data-k="${ent.k}">
    <div class="shl-h"><b>${ent.all ? '📚 Cả sổ' : '📄 1 trang'}</b><span>${ent.n} trang · cập nhật ${d.getDate()}/${d.getMonth() + 1} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span></div>
    <input class="inp shl-u" readonly value="${esc(u)}">
    <div class="shl-b"><button class="btn pri" data-a="copy">📋 Chép link</button>${navigator.share ? '<button class="btn" data-a="send">📨 Gửi</button>' : ''}<button class="btn" data-a="open">👀 Xem</button></div>
    <div class="shl-b sm"><button class="btn" data-a="up">🔄 Cập nhật</button><button class="btn dan" data-a="off">🚫 Tắt link</button></div>
  </div>`;
}

/**
 * bảng gửi link cho một sổ
 * @param nb sổ đang mở, pages tất cả trang (đã có dữ liệu), cur chỉ số trang đang xem, flush lưu trước khi vẽ
 */
export async function shareSheet(nb, pages, cur = 0, flush) {
  const st = S() && S().state();
  if (!st || !st.auth) {
    const ok = await confirmBox('🔗 Gửi link xem', 'Cần đăng nhập ☁ để tạo link cho người khác xem. Đăng nhập bây giờ?', 'Đăng nhập');
    if (ok && S()) S().open(); return;
  }
  const body = h('<div class="shs"></div>');
  const s = sheet({ title: '🔗 Gửi link xem', body });
  const paint = () => {
    const mine = list().filter(x => x.nb === nb.id);
    body.innerHTML = `<div class="shs-tip">Người nhận chỉ xem, không sửa được. Không cần tài khoản.</div>
      ${mine.map(linkBox).join('')}
      <div class="shs-new"><div class="tg-h">${mine.length ? 'Tạo thêm link' : 'Chọn phần muốn gửi'}</div>
        <div class="shs-pick"><button class="shp" data-w="1"><span>📄</span><b>Trang này</b><small>Trang ${cur + 1}</small></button>
        <button class="shp" data-w="all"><span>📚</span><b>Cả sổ</b><small>${Math.min(pages.length, MAXP)} trang</small></button></div></div>`;
  };
  paint();
  body.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const box = b.closest('.shl'), ent = box && list().find(x => x.k === box.dataset.k);
    try {
      if (b.dataset.w) {
        if (flush) await flush();
        const ps = b.dataset.w === 'all' ? pages.slice(0, MAXP) : [pages[cur]];
        const e2 = await publish(nb, ps, null); busy(false); paint();
        copy(shareUrl(e2.k), true);
      } else if (!ent) return;
      else if (b.dataset.a === 'copy') copy(shareUrl(ent.k));
      else if (b.dataset.a === 'send') navigator.share({ title: ent.t, text: '📒 ' + ent.t, url: shareUrl(ent.k) }).catch(() => {});
      else if (b.dataset.a === 'open') window.open(shareUrl(ent.k), '_blank');
      else if (b.dataset.a === 'up') {
        if (flush) await flush();
        const ps = ent.all ? pages.slice(0, MAXP) : [pages.find(p => p.id === ent.pg) || pages[cur]];
        await publish(nb, ps, ent); busy(false); paint(); toast('Đã cập nhật, link giữ nguyên');
      } else if (b.dataset.a === 'off') {
        if (!await confirmBox('Tắt link?', 'Người có link sẽ không xem được nữa.', 'Tắt link', true)) return;
        await unpublish(ent); paint(); toast('Đã tắt link');
      }
    } catch (err) { busy(false); toast('Không gửi được: ' + (err.message || err)); }
  });
  return s;
}
function copy(u, made) {
  const done = () => toast(made ? '✅ Đã tạo và chép link' : 'Đã chép link');
  if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, () => toast('Giữ vào ô link để chép'));
  else toast('Giữ vào ô link để chép');
}
