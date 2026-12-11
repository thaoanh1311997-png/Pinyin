// Kiểm tra Phòng thi HSK trên WebKit (Safari iPhone): bảng đáp án ghim + giải thích đáp án + từ vựng.
const pw = require('playwright'); const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8765/trasua/';
const rep = []; const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); rep.push(s); };
(async () => {
  const b = await pw.webkit.launch(); let fail = 0;
  const ctx = await b.newContext({ ...pw.devices['iPhone 13'] });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(BASE + '#/exam'); await pg.waitForTimeout(3000);
  fs.mkdirSync('shots', { recursive: true });
  for (const [lv, si, pi, name] of [[1, 1, 3, 'fill1'], [3, 1, 0, 'match3'], [2, 0, 1, 'pm2'], [6, 1, 2, 'ins6']]) {
    await pg.evaluate(() => { location.hash = '#/exam'; }); await pg.waitForTimeout(300);
    await pg.evaluate(([lv, si, pi]) => TS_DEBUG.start('2.0', lv, 'prac', [si, pi]), [lv, si, pi]); await pg.waitForTimeout(800);
    await pg.waitForSelector('.stick'); await pg.waitForTimeout(800);
    for (let k = 0; k < 3; k++) { await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await pg.waitForTimeout(900); if (await pg.evaluate(() => scrollY > 50)) break; }
    const m = await pg.evaluate(() => { const st = [...document.querySelectorAll('.stick')].map(e => Math.round(e.getBoundingClientRect().top)); return { st, eh: Math.round(document.querySelector('.ehead').getBoundingClientRect().bottom), y: Math.round(scrollY) }; });
    const ok = m.st.some(t => Math.abs(t - m.eh) <= 3); if (!ok) fail++;
    log(name, ok ? 'GHIM OK' : 'GHIM LỖI', m);
    await pg.screenshot({ path: 'shots/' + name + '.png' });
  }
  for (const ver of ['2.0', '3.0']) for (let lv = 1; lv <= 6; lv++) {
    await pg.evaluate(() => { location.hash = '#/exam'; }); await pg.waitForTimeout(200);
    await pg.evaluate(([ver, lv]) => { TS_DEBUG.start(ver, lv, 'prac'); TS_DEBUG.all().forEach((x, i) => { const q = x.q; const t = x.p.t; let w; if (t === 'reo') w = '0|1'; else if (t === 'chr') w = '我'; else if (t === 'order') w = q.k === 'ABC' ? 'CBA' : 'ABC'; else if (t === 'pic' || t === 'essay' || t === 'sum') w = '我'; else w = q.k === 0 ? 1 : 0; TS_DEBUG.ex().ans[q.no] = (i % 2 && typeof q.k !== 'object' && t !== 'reo') ? q.k : w; }); TS_DEBUG.finish(); }, [ver, lv]);
    await pg.waitForSelector('.res-top', { timeout: 15000 });
    const r = await pg.evaluate(() => { const qs = TS_DEBUG.all(); let nx = 0, wrong = 0, open = 0; qs.forEach(x => { if (TS_DEBUG.xOf(x.q, x.p)) nx++; if (TS_DEBUG.grade(x.q, x.p) === 0) { wrong++; const d = document.querySelector('#q' + x.q.no + ' > details.xpl.bad'); if (d && d.open) open++; } }); return { n: qs.length, nx, wrong, open, words: document.querySelectorAll('.xw').length }; });
    const ok = r.n === r.nx && r.wrong === r.open && r.words > 0; if (!ok) fail++;
    log('HSK ' + ver + ' cấp ' + lv, ok ? 'OK' : 'LỖI', r);
    if (lv === 3 && ver === '2.0') { await pg.evaluate(() => { const d = document.querySelector('details.xpl.bad'); d.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(300); await pg.screenshot({ path: 'shots/result3.png' }); await pg.tap('details.xpl.bad .xvd > summary'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'shots/vocab3.png' }); await pg.tap('details.xpl.bad .xvd .xw'); await pg.waitForTimeout(1200); await pg.screenshot({ path: 'shots/popup3.png' }); }
  }
  log('page errors', errs); if (errs.length) fail++;
  log(fail ? 'KẾT QUẢ: CÓ LỖI ' + fail : 'KẾT QUẢ: TẤT CẢ ĐỀU ĐẠT');
  fs.writeFileSync('hsk-report.txt', rep.join('\n'));
  await b.close(); process.exit(fail ? 1 : 0);
})();
