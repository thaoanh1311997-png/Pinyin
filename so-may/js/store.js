/* Sổ Mây · lưu trữ trên máy (IndexedDB 'somay'); shared/sync.js tự đưa lên tài khoản ☁ */
import { enc, dec } from './ink.js';

const NAME = 'somay', VER = 1, STORES = ['nb', 'pg', 'file', 'card'];
let dbp = null;
function open() {
  if (dbp) return dbp;
  dbp = new Promise((ok, no) => {
    const r = indexedDB.open(NAME, VER);
    r.onupgradeneeded = () => { const d = r.result; STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); }); };
    r.onsuccess = () => {
      const d = r.result;
      d.onversionchange = () => { d.close(); dbp = null; };
      if (STORES.some(s => !d.objectStoreNames.contains(s))) { // kho tạo từ máy khác thiếu bảng → nâng cấp
        const v = d.version + 1; d.close();
        const r2 = indexedDB.open(NAME, v);
        r2.onupgradeneeded = () => { const d2 = r2.result; STORES.forEach(s => { if (!d2.objectStoreNames.contains(s)) d2.createObjectStore(s, { keyPath: 'id' }); }); };
        r2.onsuccess = () => { r2.result.onversionchange = () => { r2.result.close(); dbp = null; }; ok(r2.result); };
        r2.onerror = () => no(r2.error);
        return;
      }
      ok(d);
    };
    r.onerror = () => no(r.error);
    r.onblocked = () => setTimeout(() => { dbp = null; }, 500);
  });
  return dbp;
}
function tx(st, mode, fn) {
  return open().then(d => new Promise((ok, no) => {
    const t = d.transaction(st, mode), s = t.objectStore(st); let out;
    const q = fn(s); if (q) q.onsuccess = () => { out = q.result; };
    t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(t.error);
  }));
}
export const get = (st, id) => tx(st, 'readonly', s => s.get(id));
export const all = st => tx(st, 'readonly', s => s.getAll());
export const put = (st, v) => tx(st, 'readwrite', s => s.put(v));
export const del = (st, id) => tx(st, 'readwrite', s => s.delete(id));
export function getMany(st, ids) {
  return open().then(d => new Promise((ok, no) => {
    const t = d.transaction(st, 'readonly'), s = t.objectStore(st), out = new Array(ids.length);
    ids.forEach((id, i) => { const q = s.get(id); q.onsuccess = () => { out[i] = q.result; }; });
    t.oncomplete = () => ok(out); t.onerror = () => no(t.error);
  }));
}

/* ---------- trang: chuyển giữa bản lưu (gọn) và bản đang dùng ---------- */
export function pageIn(r) {
  const p = Object.assign({}, r);
  p.items = (r.items || []).map(it => {
    if (it.t === 's') { const o = Object.assign({}, it); o.P = dec(it.z || ''); delete o.z; Object.defineProperty(o, '_z', { value: it.z, writable: true }); return o; }
    return Object.assign({}, it);
  });
  return p;
}
export function pageOut(p) {
  const r = Object.assign({}, p);
  r.items = p.items.map(it => {
    if (it.t !== 's') return it;
    const o = {}; for (const k in it) if (k !== 'P' && k !== 'live') o[k] = it[k];
    o.z = it._z || enc(it.P);
    return o;
  });
  return r;
}
