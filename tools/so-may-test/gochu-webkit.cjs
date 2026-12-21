// Sổ Mây: công cụ Gõ chữ trên WebKit (giống Safari iPad): chạm mở khung gõ, giao diện không bị cuộn lệch, viết tay 话 说 (có nét chấm) ra chữ
const pw = require('playwright'), fs = require('fs');
const ENGINE = process.env.ENGINE || 'webkit', BASE = process.env.BASE || 'http://localhost:8765/Pinyin/so-may/', SHOTS = process.env.SHOTS || '/tmp/shots';
const out = []; const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); out.push(s); };
(async () => {
  const b = await pw[ENGINE].launch();
  for (const dn of ['iPad Pro 11', 'iPhone 13']) {
    const ctx = await b.newContext({ ...pw.devices[dn], serviceWorkers: 'block' }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push('pageerror ' + e.message));
    const ans = ['话', '说'], seen = [];
    await p.route('https://inputtools.google.com/**', r => { const n = JSON.parse(r.request().postData()).requests[0].ink.length; seen.push(n); r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(['SUCCESS', [['', [ans.shift() || '?']]]]) }); });
    await p.goto(BASE); await p.waitForTimeout(2500);
    await p.evaluate(async () => { const A = await import('./js/app.js'); const nb = await A.createNb('T', { c: 0, p: 0, e: '📓' }, [{ tpl: 'grid' }]); A.go(nb.id); });
    await p.waitForTimeout(2500);
    await p.click('[data-t="text"]'); await p.waitForTimeout(300); await p.evaluate(async () => { const E = (await import('./js/editor.js'))._st(); E.T.text.hl = 'zh'; });
    const st = () => p.evaluate(async () => { const ed = document.getElementById('ed'), ta = document.getElementById('txted'), r = ed.getBoundingClientRect(), E = (await import('./js/editor.js'))._st(); return { sl: ed.scrollLeft, st: ed.scrollTop, wx: scrollX, edL: Math.round(r.left), edW: Math.round(r.width), vw: innerWidth, ta: !!ta, foc: document.activeElement === ta, taR: ta ? Math.round(ta.getBoundingClientRect().right) : 0, txt: E.pages[0].items.filter(i => i.t === 'x').map(i => i.v), ink: E.pages[0].items.filter(i => i.t === 's').length }; });
    const res = {};
    // phóng to + lệch phải như ảnh người dùng, chạm bằng ngón tay ở bên phải
    await p.evaluate(async () => { const E = (await import('./js/editor.js'))._st(); E.z = 3.2; E.ox = E.vw * 0.9; E.oy = -300; E.penSeen = true; E.penOnly = 'auto'; });
    const W = await p.evaluate(() => innerWidth);
    await p.touchscreen.tap(Math.round(W * 0.75), 500); await p.waitForTimeout(700); res.fingerTap = await st();
    await p.keyboard.type('Xin chào'); await p.waitForTimeout(300); res.typed = await st();
    // viết tay 话 (讠: chấm + gập; 舌) bằng bút, rồi 说 viết tiếp
    const write = (x0, y0) => p.evaluate(async ([x0, y0]) => {
      const s = document.getElementById('stage'); let id = 50 + Math.round(x0); const sl = ms => new Promise(r => setTimeout(r, ms));
      const S = [[[0, 0], [3, 3]], [[-8, 25], [0, 30], [0, 80], [10, 70]], [[60, 5], [30, 15]], [[30, 30], [100, 30]], [[65, 15], [65, 60]], [[45, 55], [45, 90]], [[45, 55], [90, 55], [90, 90]], [[45, 88], [90, 88]]];
      for (const st of S) { id++; const f = (t, x, y) => s.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'pen', isPrimary: true, clientX: x0 + x, clientY: y0 + y, pressure: t === 'pointerup' ? 0 : 0.5, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 }));
        f('pointerdown', st[0][0], st[0][1]); for (let q = 0; q < st.length - 1; q++) for (let k = 1; k <= 6; k++) { f('pointermove', st[q][0] + (st[q + 1][0] - st[q][0]) * k / 6, st[q][1] + (st[q + 1][1] - st[q][1]) * k / 6); await sl(10); }
        const e = st[st.length - 1]; f('pointerup', e[0], e[1]); await sl(250); }
    }, [x0, y0]);
    await p.evaluate(async () => { const E = (await import('./js/editor.js'))._st(); E.z = 1.2; E.ox = E.vw / 2; E.oy = 120; })
    await write(80, 700); await p.waitForTimeout(2200); res.hua = await st();
    res.huaBox = await p.evaluate(async () => { const E = (await import("./js/editor.js"))._st(); return E.pages[0].items.filter(i => i.t === "x").map(i => [i.v, Math.round(E.ox + (E.lay[0].x + i.x) * E.z), Math.round(i.w * E.z), i.s]); });
    await write(200, 700); await p.touchscreen.tap(Math.round(W * 0.6), 900); await p.waitForTimeout(2200); res.shuo = await st(); /* tay lỡ chạm lúc vừa viết: không mở khung gõ */ res.strokesPerReq = seen.slice();
    await p.evaluate(() => { const s = document.getElementById('stage'); const f = t => s.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'pen', isPrimary: true, clientX: 150, clientY: 950, pressure: .5, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 })); f('pointerdown'); f('pointerup'); });
    await p.waitForTimeout(1000); res.penTap = await st();
    await p.setViewportSize({ width: ctx._options && 0 || (await p.evaluate(() => innerHeight)), height: W }); await p.waitForTimeout(800); res.rot = await st();
    fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: SHOTS + '/gochu-' + dn.replace(/ /g, '') + '.png' });
    const ok = [res.fingerTap, res.typed, res.hua, res.shuo, res.rot].every(r => !r.sl && !r.st && !r.wx && r.edL === 0 && r.edW === r.vw) && res.fingerTap.ta && res.fingerTap.taR <= res.fingerTap.vw && !res.shuo.ta && res.shuo.txt.join('|').includes('话说') && res.strokesPerReq.join() === '8,8' && res.penTap.ta && res.penTap.ink === 0;
    log(ENGINE, dn, ok ? 'OK' : 'LOI', res, errs);
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(process.env.REPORT2 || 'gochu-report.txt', out.join('\n') + '\n');
})().catch(e => { console.error(e); fs.writeFileSync(process.env.REPORT2 || 'gochu-report.txt', 'CRASH ' + e.stack); process.exit(1); });
