// Sổ Mây: viết bằng bút (pointerType pen) trên WebKit (giống Safari iPad), kiểm tra nét còn sau khi nhấc bút
const pw = require('playwright'), fs = require('fs');
const ENGINE = process.env.ENGINE || 'webkit', BASE = process.env.BASE || 'http://localhost:8765/Pinyin/so-may/', SHOTS = process.env.SHOTS || '/tmp/shots';
const out = []; const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); out.push(s); };
(async () => {
  const b = await pw[ENGINE].launch();
  for (const voc of [false, true]) {
    const ctx = await b.newContext({ ...pw.devices['iPad Pro 11'] }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[T]')) errs.push(m.text()); });
    await p.goto(BASE); await p.waitForTimeout(2500);
    if (voc) { await p.click('.tab[data-tab="voc"]'); await p.waitForTimeout(500); await p.click('[data-vnew]'); await p.waitForTimeout(900); await p.fill('#vtx', '活, 学习, 朋友'); await p.locator('.sh-foot .btn.pri').last().click(); await p.waitForTimeout(4500); }
    else { await p.click('.qk[data-q="new"]'); await p.waitForTimeout(1500); const pri = await p.$('.sh-foot .btn.pri'); if (pri) await pri.click(); await p.waitForTimeout(3000); }
    const r = await p.evaluate(async () => {
      const st = document.getElementById('stage'); let id = 10;
      const f = (t, x, y, pr) => st.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'pen', isPrimary: true, clientX: x, clientY: y, pressure: pr, bubbles: true, cancelable: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 }));
      const sl = ms => new Promise(r => setTimeout(r, ms)); const log = []; const ED = await import('./js/editor.js'); const cnt = () => ED._st().pages[ED._st().cur || 0].items.filter(i => i.t === 's').length;
      const S = [[[300, 450], [240, 480]], [[220, 520], [380, 500]], [[290, 440], [295, 620], [270, 600]], [[220, 600], [340, 540]], [[320, 450], [360, 600], [400, 560]], [[370, 480], [385, 495]], [[400, 520], [330, 610]], [[450, 470], [455, 480]]];
      for (const s of S) { id++; f('pointerdown', s[0][0], s[0][1], 0.3); for (let q = 0; q < s.length - 1; q++) { const [a, c] = [s[q], s[q + 1]]; for (let k = 1; k <= 12; k++) { f('pointermove', a[0] + (c[0] - a[0]) * k / 12, a[1] + (c[1] - a[1]) * k / 12, k % 3 === 0 ? 0 : 0.5); await sl(8); } } await sl(s === S[4] ? 800 : 0); f('pointerup', s[s.length - 1][0], s[s.length - 1][1], 0); await sl(150); log.push(cnt()); }
      await sl(1500); log.push('after', cnt());
      const cv = document.getElementById('main'); const g = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let dk = 0; for (let q = 0; q < g.length; q += 16) if (g[q] < 80 && g[q + 1] < 80 && g[q + 2] < 120 && g[q + 3] > 200) dk++; log.push('dark', dk);
      return log;
    });
    fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/pen-' + (voc ? 'voc' : 'thuong') + '.png' });
    log(ENGINE, voc ? 'tu-vung' : 'trang-thuong', r, errs);
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(process.env.REPORT || 'pen-report.txt', out.join('\n') + '\n');
})().catch(e => { console.error(e); fs.writeFileSync(process.env.REPORT || 'pen-report.txt', 'CRASH ' + e.stack); process.exit(1); });
