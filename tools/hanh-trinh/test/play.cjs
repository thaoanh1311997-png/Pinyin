// tự chơi hết 13 ga × 3 trình độ, chọn đúng hết (hoặc sai hết với WRONG=1)
const PW = require(process.env.PW || 'playwright'), ENG = process.env.ENGINE || 'chromium', BASE = process.env.BASE || 'http://localhost:8123/Pinyin/hanh-trinh/';
const W = process.env.WRONG === '1', LVS = (process.env.LVS || '1,2,3').split(',').map(Number), SHOT = process.env.SHOT;
(async () => { const b = await PW[ENG].launch(ENG === 'chromium' && process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
 const ctx = await b.newContext({ viewport: { width: +(process.env.VW||390), height: +(process.env.VH||844) }, deviceScaleFactor: 1, hasTouch: true, isMobile: !process.env.DESK });
 await ctx.addInitScript(() => { window.HT_TEST = 1; window.__spoken = []; document.addEventListener('DOMContentLoaded', () => { if (window.BMVoice) { BMVoice.speak = (t, o) => { window.__spoken.push((o && o.who || 'n') + '|' + t); return new Promise(r => setTimeout(() => r(true), 30)); }; BMVoice.stop = () => {}; } }); });
 const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('ERR', e.message); });
 p.on('response', r => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
 await p.goto(BASE); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
 const report = [];
 for (const lv of LVS) {
  await p.evaluate(lv => { localStorage.setItem('ht.set', JSON.stringify({ lv, py: true, sfx: false })); }, lv); await p.reload(); await p.waitForTimeout(300);
  for (let st = 0; st < 13; st++) {
   // đi tàu đến ga tiếp theo từ bản đồ
   await p.evaluate(() => location.hash = '#/'); await p.waitForTimeout(200);
   const go = await p.$('#goBtn'); if (!go) { console.log('lv', lv, 'st', st, 'no go button'); break; }
   await go.click(); await p.waitForTimeout(1800);
   const id = await p.evaluate(() => location.hash.split('/')[2]);
   // xem 1 địa danh
   await p.click('.spot'); await p.waitForTimeout(200); await p.click('.sheet .x'); await p.waitForTimeout(100);
   await p.click('.gamecard'); await p.waitForTimeout(300);
   if (SHOT) await p.screenshot({ path: SHOT + '/g-' + lv + '-' + id + '.png' });
   let guard = 0, shots = 0;
   while (guard++ < 400) {
    if (await p.$('.result')) break;
    if (await p.$('.fb.on')) { if (SHOT && shots++ === 0) await p.screenshot({ path: SHOT + '/f-' + lv + '-' + id + '.png' }); await p.click('#fbNext'); await p.waitForTimeout(120); continue; }
    if (await p.$('.opts:not(.done) .opt')) { await p.click(W ? '.opt:not([data-ok])' : '.opt[data-ok]'); await p.waitForTimeout(350); continue; }
    if (await p.$('.leaf:not(.ok):not(.dim):not(.no)')) { await p.click(W ? '.leaf:not([data-ok])' : '.leaf[data-ok]'); await p.waitForTimeout(1100); continue; }
    if (await p.$('.mc:not(.up):not(.got)')) { // lật đúng từng đôi
     const pairs = await p.$$eval('.mc:not(.got)', bs => bs.map(b => [b.dataset.k, b.dataset.pair]));
     if (!pairs.length) { await p.waitForTimeout(300); continue; }
     const a = pairs[0], z = W ? pairs.find(x => x[1] !== a[1]) : pairs.find(x => x !== a && x[1] === a[1]);
     await p.click('.mc[data-k="' + a[0] + '"]'); await p.waitForTimeout(80); await p.click('.mc[data-k="' + (z||pairs[1])[0] + '"]'); await p.waitForTimeout(1000);
     if (W) { const g = await p.$$eval('.mc:not(.got)', bs => bs.length); if (g && guard > 30) { // sau vài lần sai thì ghép đúng để xong
       const pr = await p.$$eval('.mc:not(.got)', bs => bs.map(b => [b.dataset.k, b.dataset.pair])); const x = pr[0], y = pr.find(q => q !== x && q[1] === x[1]); await p.click('.mc[data-k="' + x[0] + '"]'); await p.waitForTimeout(80); await p.click('.mc[data-k="' + y[0] + '"]'); await p.waitForTimeout(900); } }
     continue; }
    if (await p.$('.pot') && await p.$('#wd')) { const pp = await p.$eval('#wd', e => e.dataset.p); if (pp !== undefined && !(await p.$('#wd.go-l, #wd.go-r'))) { await p.click('.pot[data-p="' + (W ? 1 - pp : pp) + '"]'); } await p.waitForTimeout(W ? 1700 : 800); continue; }
    if (await p.$('#dGo')) { await p.click('#dGo'); await p.waitForTimeout(700); continue; }
    if (await p.$('#dOut')) { const s = await p.$eval('#gstage', e => [e.dataset.cur, e.dataset.tg]); if ((s[0] === s[1]) !== W) await p.click('#dOut'); else await p.click('#dStay'); await p.waitForTimeout(700); continue; }
    if (await p.$('#pool .stone') || await p.$('#chk:not([disabled])')) {
     if (await p.$('#chk:not([disabled])')) { await p.click('#chk'); await p.waitForTimeout(300); continue; }
     const n = await p.$$eval('#slot .stone', x => x.length); const want = W ? (await p.$$eval('#pool .stone', x => x[x.length-1].dataset.i)) : String(n);
     await p.click('#pool .stone[data-i="' + want + '"]'); await p.waitForTimeout(60); continue; }
    await p.waitForTimeout(250);
   }
   const res = await p.$eval('.result', e => e.innerText.replace(/\s+/g, ' ')).catch(() => 'NO RESULT');
   report.push(lv + ' ' + id + ' ' + res.slice(0, 60));
   if (SHOT && st % 4 === 0) await p.screenshot({ path: SHOT + '/r-' + lv + '-' + id + '.png' });
   if (W) break;
  }
 }
 const sp = await p.evaluate(() => window.__spoken);
 if (process.env.SPOKEN) require('fs').writeFileSync(process.env.SPOKEN, JSON.stringify([...new Set(sp)]));
 console.log(report.join('\n')); console.log('errors', errs.length, 'spoken', new Set(sp).size);
 await p.evaluate(() => location.hash = '#/ho-chieu'); await p.waitForTimeout(400); if (SHOT) await p.screenshot({ path: SHOT + '/pass.png', fullPage: true });
 await p.evaluate(() => location.hash = '#/so-tay'); await p.waitForTimeout(400); if (SHOT) await p.screenshot({ path: SHOT + '/nb.png', fullPage: false });
 // ôn sổ tay: lật, lần lượt "chưa nhớ" rồi "nhớ rồi" đến hết
 await p.evaluate(() => location.hash = '#/on'); await p.waitForTimeout(400); let rv = 0;
 while (rv < 80 && await p.$('#flip')) { await p.click('#flip'); await p.waitForTimeout(60); await p.click(rv % 3 ? '#yes' : '#no'); await p.waitForTimeout(60); rv++; }
 console.log('review', rv, (await p.$eval('#view', e => e.innerText.replace(/\s+/g, ' ').slice(0, 40)).catch(() => '?')));
 // cài đặt: tắt pinyin, đổi giao diện, mở bảng trình độ
 await p.evaluate(() => location.hash = '#/'); await p.waitForTimeout(300);
 await p.click('#themeBtn'); await p.click('#setBtn'); await p.waitForTimeout(300);
 console.log('settings', (await p.$eval('#sheet', e => e.innerText.replace(/\s+/g, ' ').slice(0, 60))));
 if (errs.length) process.exitCode = 1;
 await b.close(); })();
