// Kiểm tra "chạm chữ Hán → pinyin + nghĩa" và "bôi đen → Tra từ" (shared/hoi.js) trên máy tính, Android, iPhone, iPad.
// ENGINE=webkit để chạy lõi Safari (GitHub Actions: .github/workflows/tap-webkit-test.yml).
const pw = require('playwright');
const ENGINE = process.env.ENGINE || 'chromium', BASE = process.env.BASE || 'http://localhost:8765/Pinyin/';
const OUT = []; const say = (...a) => { const s = a.join(' '); console.log(s); OUT.push(s); };
let fails = 0; const ok = (c, m) => { if (!c) fails++; say((c ? '  ✓ ' : '  ✗ ') + m); };
const DEVS = ENGINE === 'webkit' ? ['iPhone 13', 'iPad Pro 11', 'Desktop Safari'] : ['Desktop Chrome', 'Pixel 7', 'iPhone 13'];
const shot = process.env.SHOTS;
// toạ độ giữa chữ thứ k (theo chuỗi chữ của ô) trong phần tử thứ idx khớp selector
const charXY = (p, sel, idx, ch) => p.evaluate(([sel, idx, ch]) => {
  const z = document.querySelectorAll(sel)[idx]; if (!z) return null;
  const tw = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { let i = n.data.indexOf(ch); if (i >= 0) { if (ch.length > 1) i += 1; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, text: z.textContent }; } }
  return null;
}, [sel, idx, ch]);
const pkState = p => p.evaluate(() => { const r = document.getElementById('bm-hoi-host').shadowRoot; const pk = r.querySelector('.pk'); const on = pk.classList.contains('on'); const b = pk.getBoundingClientRect();
  return { on, w: on ? (r.querySelector('.pkw') || {}).textContent : '', txt: on ? pk.innerText.replace(/\s+/g, ' ') : '', hl: r.querySelectorAll('.hlb i').length, inView: b.left >= 0 && b.right <= innerWidth + 1 && b.top >= 0 && b.bottom <= innerHeight + 1 }; });
const waitPk = async (p, fn, ms = 15000) => { const t = Date.now(); let s; while (Date.now() - t < ms) { s = await pkState(p); if (fn(s)) return s; await p.waitForTimeout(150); } return s; };
async function tap(p, x, y, touch) { await p.waitForTimeout(450); if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); }
(async () => {
  const b = await pw[ENGINE].launch();
  for (const dev of DEVS) {
    const d = pw.devices[dev]; const touch = !!d.hasTouch;
    const ctx = await b.newContext({ ...d, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    say(`\n== ${ENGINE} · ${dev} (${touch ? 'cảm ứng' : 'chuột'})`);
    await p.goto(BASE + 'on-thi/tai-lieu.html', { waitUntil: 'load' });
    await p.waitForFunction(() => window.BM_HOI && document.querySelector('#out table.bi td.c-zh'), null, { timeout: 20000 });
    await p.evaluate(() => { const c = [...document.querySelectorAll('#out table.bi td.c-zh')].find(c => /[一-鿿]{6}/.test(c.textContent)); c.id = 'T1'; c.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(900);
    // 1) chạm 1 chữ ở giữa câu
    const txt = await p.evaluate(() => document.getElementById('T1').textContent);
    const k = [...txt].findIndex((c, i) => i > 1 && /[一-鿿]/.test(c));
    const xy = await charXY(p, '#T1', 0, txt[k]);
    await tap(p, xy.x, xy.y, touch);
    let s = await waitPk(p, s => s.on && !/Đang tải/.test(s.txt));
    ok(s.on && s.w && s.w.includes(txt[k]), `chạm “${txt[k]}” trong “${txt.slice(0, 24)}…” → hiện “${s.w}”: ${s.txt.slice(0, 110)}`);
    ok(s.hl > 0, 'tô sáng đúng chữ đã chạm'); ok(s.inView, 'khung nghĩa nằm gọn trong màn hình');
    ok(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]|[a-z]/.test(s.txt), 'có pinyin');
    if (shot) await p.screenshot({ path: `${shot}/tap-${ENGINE}-${dev.replace(/\s/g, '')}.png` });
    // 2) chạm lại đúng từ đó → đóng; chạm ra ngoài → đóng
    await tap(p, xy.x, xy.y, touch); s = await pkState(p); ok(!s.on, 'chạm lại cùng từ → đóng');
    await tap(p, xy.x, xy.y, touch); await waitPk(p, s => s.on);
    const vi = await p.evaluate(() => { const r = document.querySelector('#T1').nextElementSibling.getBoundingClientRect(); return { x: r.left + 10, y: r.top + 8 }; });
    await tap(p, vi.x, vi.y, touch); s = await pkState(p); ok(!s.on && s.hl === 0, 'chạm cột tiếng Việt → đóng, không mở gì thêm');
    // 3) cuộn trang không bật khung
    if (touch) { await p.evaluate(() => window.scrollBy(0, 200)); await p.waitForTimeout(300); s = await pkState(p); ok(!s.on, 'cuộn trang không bật khung'); }
    // 4) từ nhiều chữ: tìm từ 2 chữ có trong từ điển
    await p.evaluate(() => document.getElementById('T1').scrollIntoView({ block: 'center' })); await p.waitForTimeout(900);
    const wds = ['我们', '老师', '中国', '时候', '已经', '朋友', '学习', '喜欢', '因为', '可以', '现在', '东西', '知道', '觉得', '时间', '大家', '问题', '自己', '一起', '工作'];
    const hit = await p.evaluate(wds => { for (const c of document.querySelectorAll('#out table.bi td.c-zh')) for (const w of wds) if (c.textContent.includes(w)) { c.id = 'T2'; c.scrollIntoView({ block: 'center' }); return w; } return null; }, wds);
    if (hit) { await p.waitForTimeout(900); const xy2 = await charXY(p, '#T2', 0, hit);  xy2.x += 0; await tap(p, xy2.x, xy2.y, touch); s = await waitPk(p, s => s.on && !/Đang tải/.test(s.txt)); ok(s.w === hit || (s.w || '').includes(hit), `chạm chữ thứ 2 của “${hit}” → ra cả từ “${s.w}” (${s.txt.slice(0, 80)})`);
      const chips = await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.pkch').length); ok(chips === s.w.length, 'có nút từng chữ');
      // bấm "Xem đầy đủ" → mở khung tra với từ đó
      await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.pkx').click()); await p.waitForTimeout(400);
      const q = await p.evaluate(() => { const r = document.getElementById('bm-hoi-host').shadowRoot; return { open: r.querySelector('#bm-hoi').classList.contains('open'), q: r.querySelector('input.q').value }; });
      ok(q.open && q.q === s.w, `Xem đầy đủ → mở ô tra từ “${q.q}”`);
      await p.evaluate(() => BM_HOI.close()); }
    // 5) bôi đen → nút Tra từ (cảm ứng) / nút góc nhận chữ
    await p.evaluate(() => document.getElementById('T1').scrollIntoView({ block: 'center' })); await p.waitForTimeout(900);
    await p.evaluate(() => { const c = document.getElementById('T1'); const r = document.createRange(); const n = c.firstChild; const i = [...n.data].findIndex(ch => /[一-鿿]/.test(ch)); r.setStart(n, i); r.setEnd(n, i + 2); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    const selT = await p.evaluate(() => String(getSelection()));
    await p.waitForTimeout(700);
    const ch = await p.evaluate(() => { const c = document.getElementById('bm-hoi-host').shadowRoot.querySelector('.selchip'); const b = c.getBoundingClientRect(); return { on: c.classList.contains('on'), x: b.left + b.width / 2, y: b.top + b.height / 2, vis: b.top >= 0 && b.bottom <= innerHeight && getComputedStyle(c).visibility !== 'hidden' }; });
    if (touch) {
      ok(ch.on && ch.vis, 'bôi đen → hiện nút “🔍 Tra từ”' + (ch.on && ch.vis ? '' : ' ' + JSON.stringify(ch) + ' ' + JSON.stringify(await p.evaluate(() => { const r = document.getElementById('bm-hoi-host').shadowRoot; return [r.querySelector('#bm-hoi').className, String(getSelection()), getSelection().rangeCount && getSelection().getRangeAt(0).getBoundingClientRect().top, innerHeight]; }))));
      await tap(p, ch.x, ch.y, true); await p.waitForTimeout(500);
      const q = await p.evaluate(() => { const r = document.getElementById('bm-hoi-host').shadowRoot; return { open: r.querySelector('#bm-hoi').classList.contains('open'), q: r.querySelector('input.q').value, res: r.querySelectorAll('.tra-sc .r').length }; });
      ok(q.open && q.q === selT, `bấm Tra từ → ô tra có “${q.q}” (chọn “${selT}”), ${q.res} kết quả`);
      if (shot) await p.screenshot({ path: `${shot}/chip-${ENGINE}-${dev.replace(/\s/g, '')}.png` });
      await p.evaluate(() => BM_HOI.close());
    } else ok(!ch.on, 'máy tính: không hiện nút thừa');
    // bỏ chọn rồi bấm nút góc (giống iPhone: chạm là mất vùng chọn) → vẫn nhận chữ vừa chọn
    await p.evaluate(() => { const c = document.getElementById('T1'); const r = document.createRange(); const n = c.firstChild; const i = [...n.data].findIndex(ch => /[一-鿿]/.test(ch)); r.setStart(n, i); r.setEnd(n, i + 2); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
    await p.waitForTimeout(500); await p.evaluate(() => getSelection().removeAllRanges()); await p.waitForTimeout(300);
    const fab = await p.evaluate(() => { const b = document.getElementById('bm-hoi-host').shadowRoot.querySelector('.hf').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    await tap(p, fab.x, fab.y, touch); await p.waitForTimeout(500);
    const q2 = await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('input.q').value);
    ok(q2 === selT, `chọn chữ rồi bấm nút góc → ô tra có “${q2}”`);
    await p.evaluate(() => BM_HOI.close());
    // 6) trang Ngữ pháp (câu trọng tâm)
    await p.goto(BASE + 'on-thi/ngu-phap.html', { waitUntil: 'load' });
    const z = await p.waitForFunction(() => window.BM_HOI && document.querySelector('#out .gex .z, #out .cs .z'), null, { timeout: 20000 }).then(() => true, () => false);
    if (z) { const sel = '#T3'; await p.evaluate(() => { const e = [...document.querySelectorAll(window.BM_TAPZH)].find(e => e.getClientRects().length && /[\u4e00-\u9fff]/.test(e.textContent)); e.id = 'T3'; e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(900);
      const t3 = await p.evaluate(sel => document.querySelector(sel).textContent, sel); const c3 = [...t3].find(c => /[一-鿿]/.test(c));
      const xy3 = await charXY(p, sel, 0, c3); await tap(p, xy3.x, xy3.y, touch); s = await waitPk(p, s => s.on && !/Đang tải/.test(s.txt)); ok(s.on, `Ngữ pháp: chạm “${c3}” → “${s.w}” ${s.txt.slice(0, 60)}`); }
    else ok(false, 'Ngữ pháp: không thấy câu');
    // trang không khai báo: chạm chữ không làm gì
    await p.goto(BASE + 'trasua/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    ok(!(await p.evaluate(() => window.BM_TAPZH)), 'trang khác không bị ảnh hưởng');
    ok(!errs.length, 'không có lỗi JS' + (errs.length ? ': ' + errs.join(' | ').slice(0, 200) : ''));
    await ctx.close();
  }
  await b.close();
  say(`\nKết quả: ${fails ? fails + ' lỗi' : 'tất cả đạt'}`);
  require('fs').writeFileSync(process.env.REPORT || 'tap-report.txt', OUT.join('\n'));
  process.exit(fails ? 1 : 0);
})();
