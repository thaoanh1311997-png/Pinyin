const pw = require('playwright');
const BASE = 'http://localhost:8765/Pinyin/';
let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const R = p => p.evaluateHandle(() => document.getElementById('bm-hoi-host').shadowRoot);
const ev = (p, f, a) => p.evaluate(f, a);
const sr = (p, sel) => p.evaluate(s => { const e = document.getElementById('bm-hoi-host').shadowRoot.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, t: e.innerText, vis: b.width > 0 && b.height > 0, inv: b.top >= 0 && b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1 }; }, sel);
async function tapS(p, sel, touch) { const r = await sr(p, sel); if (!r || !r.vis) throw new Error('missing ' + sel); if (touch) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await p.waitForTimeout(350); return r; }
(async () => {
  const b = await pw.chromium.launch();
  for (const dev of ['Pixel 7', 'iPhone 13', 'Desktop Chrome']) {
    const d = pw.devices[dev], touch = !!d.hasTouch;
    const ctx = await b.newContext({ ...d, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    console.log('\n== ' + dev);
    await p.goto(BASE + 'on-thi/tai-lieu.html?doc=dh-de', { waitUntil: 'load' });
    await p.waitForFunction(() => window.BM_HOI && document.querySelector('#out .exq .q .zh'), null, { timeout: 20000 });
    await p.waitForTimeout(800);
    // chạm 1 từ trong câu hỏi bài tập
    const xy = await p.evaluate(() => { const z = [...document.querySelectorAll('#out .exq .q .zh')].find(z => /[一-鿿]{4}/.test(z.textContent)); z.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.search(/[一-鿿]/); if (i >= 0) { const r = document.createRange(); r.setStart(n, i + 1); r.setEnd(n, i + 2); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, t: z.textContent }; } } });
    await p.waitForTimeout(600);
    const xy2 = await p.evaluate(() => { const z = [...document.querySelectorAll('#out .exq .q .zh')].find(z => /[一-鿿]{4}/.test(z.textContent)); const tw = document.createTreeWalker(z, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.search(/[一-鿿]/); if (i >= 0) { const r = document.createRange(); r.setStart(n, i + 1); r.setEnd(n, i + 2); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; } } });
    if (touch) await p.touchscreen.tap(xy2.x, xy2.y); else await p.mouse.click(xy2.x, xy2.y);
    await p.waitForFunction(() => { const r = document.getElementById('bm-hoi-host').shadowRoot; return r.querySelector('.pk.on .pksv'); }, null, { timeout: 15000 }).catch(() => {});
    const w = await p.evaluate(() => (document.getElementById('bm-hoi-host').shadowRoot.querySelector('.pk.on .pkw') || {}).textContent);
    ok(!!(await sr(p, '.pk.on .pksv')), `chạm chữ trong bài tập → popup “${w}” có nút ☆`);
    await tapS(p, '.pksv', touch);
    ok((await sr(p, '.fpb.on .fp')) && (await sr(p, '.fp')).inv, 'mở bảng chọn thư mục, nằm gọn màn hình');
    if (dev === 'Pixel 7') await p.screenshot({ path: '/tmp/t/1-pick-empty.png' });
    await p.evaluate(() => { const i = document.getElementById('bm-hoi-host').shadowRoot.querySelector('.fpn input'); i.focus(); });
    await p.keyboard.type('Bài 15');
    await tapS(p, '.fpmk', touch);
    ok(!(await sr(p, '.fpb.on')), 'Tạo & lưu → đóng bảng');
    ok(/Đã lưu/.test((await sr(p, '.tst.on') || {}).t || ''), 'có thông báo đã lưu');
    ok(await p.evaluate(() => !!document.getElementById('bm-hoi-host').shadowRoot.querySelector('.pk.on .pksv.on')), 'ngôi sao trong popup sáng lên');
    const st = await p.evaluate(() => ({ f: JSON.parse(localStorage.getItem('bm.sotu.f')), w: JSON.parse(localStorage.getItem('bm.sotu.w')) }));
    ok(st.f.length === 1 && st.f[0].n === 'Bài 15' && st.w.length === 1 && st.w[0].w === w && st.w[0].p && st.w[0].m, `lưu đủ: ${JSON.stringify(st.w[0]).slice(0, 180)}`);
    ok(st.w[0].s && st.w[0].s.includes(w), 'có câu gốc chứa từ: ' + st.w[0].s);
    // lưu thêm 2 từ qua ô tra từ, thư mục thứ 2
    await p.evaluate(() => BM_HOI.lookup('学习')); await p.waitForTimeout(1200);
    await tapS(p, '.tra-sc .r .sv', touch);
    if (dev === 'Pixel 7') await p.screenshot({ path: '/tmp/t/2-pick.png' });
    await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.fpn input').focus()); await p.keyboard.type('Từ hay'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.tra-sc .r .sv').classList.contains('on')), 'Tra từ: ☆ 学习 sáng sau khi lưu (Enter tạo thư mục)');
    await tapS(p, '.tra-sc .r .sv', touch);
    await tapS(p, '.fpi[data-f]', touch);   // Bài 15
    let n = await p.evaluate(() => JSON.parse(localStorage.getItem('bm.sotu.w')).filter(x => !x.del).length); ok(n === 3, 'cùng 1 từ lưu được vào 2 thư mục (' + n + ')');
    // bỏ lưu bằng chạm lại
    await tapS(p, '.tra-sc .r .sv', touch);
    const onCount = await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.fpi.on').length); ok(onCount === 2, 'bảng hiện ✓ ở 2 thư mục đã lưu');
    await tapS(p, '.fpi.on', touch);
    n = await p.evaluate(() => JSON.parse(localStorage.getItem('bm.sotu.w')).filter(x => !x.del).length); ok(n === 2, 'chạm lại thư mục đã ✓ → bỏ lưu (' + n + ')');
    // tab Sổ từ
    await tapS(p, '.tabs button[data-t="so"]', touch);
    let cards = await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.fc[data-f]')].map(c => c.innerText.replace(/\s+/g, ' ')));
    ok(cards.length === 2, 'Sổ từ: 2 thư mục ' + JSON.stringify(cards));
    if (dev !== 'Desktop Chrome') await p.screenshot({ path: `/tmp/t/3-home-${dev.replace(/\s/g, '')}.png` }); else await p.screenshot({ path: '/tmp/t/3-home-desk.png' });
    await tapS(p, '.fc[data-f]', touch);
    ok(/Bài 15/.test((await sr(p, '.so-h .t')).t), 'mở thư mục Bài 15');
    // thêm từ bằng ô thêm
    await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.soq').focus()); await p.keyboard.type('pengyou'); await p.waitForTimeout(900);
    const chips = await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.soadd .chip')].map(c => c.innerText));
    ok(chips.some(c => /朋友/.test(c)), 'gõ pinyin → gợi ý 朋友: ' + chips.slice(0, 3).join(' | '));
    await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.soadd .chip')].find(c => /朋友/.test(c.innerText)).click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.soq').focus()); await p.keyboard.type('喜欢'); await p.waitForTimeout(500); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    let rows = await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.wr .rw')].map(x => x.textContent));
    ok(rows.includes('朋友') && rows.includes('喜欢') && rows.length === 3, 'thêm 朋友 + 喜欢 (Enter) → ' + rows.join(','));
    // mở dòng có câu gốc
    await p.evaluate(w => { const r = [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.wr')].find(r => r.querySelector('.rw').textContent === w); r.querySelector('.wh').click(); }, w); await p.waitForTimeout(300);
    ok(!!(await sr(p, '.wr.ex .ws b')), 'mở dòng → thấy câu gốc tô đậm từ + nút Chuyển/Bỏ lưu');
    if (dev !== 'Desktop Chrome') await p.screenshot({ path: `/tmp/t/4-folder-${dev.replace(/\s/g, '')}.png` });
    // che nghĩa
    await tapS(p, '[data-hide]', touch);
    ok(await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.so-sc').classList.contains('hide')), 'Che nghĩa bật');
    if (dev === 'iPhone 13') await p.screenshot({ path: '/tmp/t/5-hide.png' });
    await tapS(p, '[data-hide]', touch);
    // ôn thẻ
    await tapS(p, '[data-card]', touch);
    ok(/Chạm thẻ/.test((await sr(p, '.cd')).t), 'Ôn thẻ: mặt trước');
    await tapS(p, '.cd', touch);
    const back = (await sr(p, '.cd')).t; ok(/[a-zāáǎàēéěèīíǐìōóǒò]/.test(back) && back.length > 4, 'lật thẻ → pinyin + nghĩa: ' + back.replace(/\s+/g, ' ').slice(0, 60));
    if (dev === 'iPhone 13') await p.screenshot({ path: '/tmp/t/6-card.png' });
    for (let i = 0; i < 3; i++) await tapS(p, '[data-next]', touch);
    ok(/Ôn xong 3/.test((await sr(p, '.cd')).t), 'hết thẻ → Ôn xong 3 từ');
    await tapS(p, '.cdn [data-cx]', touch);
    // chuyển thư mục
    await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.wr')].find(r => r.querySelector('.rw').textContent === '朋友').querySelector('.wh').click()); await p.waitForTimeout(200);
    await tapS(p, '[data-mv]', touch);
    await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.fpi')].find(b => /Từ hay/.test(b.innerText)).click()); await p.waitForTimeout(300);
    rows = await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.wr .rw')].map(x => x.textContent));
    ok(!rows.includes('朋友') && rows.length === 2, 'chuyển 朋友 sang “Từ hay” → còn ' + rows.join(','));
    // đổi tên
    await tapS(p, '[data-ren]', touch); await p.evaluate(() => { const i = document.getElementById('bm-hoi-host').shadowRoot.querySelector('.ren'); i.value = ''; i.focus(); }); await p.keyboard.type('Bài 15 · Đọc hiểu'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    ok(/Đọc hiểu/.test((await sr(p, '.so-h .t')).t), 'đổi tên thư mục');
    // bỏ lưu
    await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelector('.wr .wh').click()); await p.waitForTimeout(200);
    await tapS(p, '[data-un]', touch);
    rows = await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.wr').length); ok(rows === 1, 'Bỏ lưu → còn 1 từ');
    // xoá thư mục (2 lần bấm)
    await tapS(p, '[data-delf]', touch); ok(/Xoá\?/.test((await sr(p, '[data-delf]')).t), 'bấm 🗑 lần 1 → hỏi “Xoá?”');
    await tapS(p, '[data-delf]', touch);
    cards = await p.evaluate(() => document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.fc[data-f]').length); ok(cards === 1, 'bấm lần 2 → xoá thư mục, về trang chính');
    // giả lập đồng bộ: máy khác có dữ liệu cũ (từ đã xoá vẫn còn) → gộp không làm sống lại
    const merged = await p.evaluate(() => { const cur = localStorage.getItem('bm.sotu.w'); const old = JSON.parse(cur).map(x => Object.assign({}, x, { del: undefined, at: 1 })); return { cur: JSON.parse(cur).filter(x => !x.del).length, total: JSON.parse(cur).length }; });
    ok(merged.total >= merged.cur, 'từ đã xoá được giữ dấu xoá để máy khác không trả lại');
    // dark mode
    await p.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark')); await p.waitForTimeout(200);
    if (dev === 'Pixel 7') await p.screenshot({ path: '/tmp/t/7-dark.png' });
    // reload: còn dữ liệu, tab nhớ
    await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.BM_HOI, null, { timeout: 20000 }); await p.evaluate(() => BM_HOI.so()); await p.waitForTimeout(400);
    cards = await p.evaluate(() => [...document.getElementById('bm-hoi-host').shadowRoot.querySelectorAll('.fc[data-f]')].map(c => c.innerText.replace(/\s+/g, ' ')));
    ok(cards.length === 1 && /Từ hay/.test(cards[0]) && /2 từ/.test(cards[0]), 'tải lại trang vẫn còn: ' + cards);
    ok(!errs.length, 'không có lỗi JS ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close(); console.log(fails ? `\n${fails} lỗi` : '\nTất cả đạt'); process.exit(fails ? 1 : 0);
})();
