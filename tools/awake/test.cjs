// Kiểm tra shared/awake.js (giữ màn hình sáng khi đang nghe). Chạy: BROWSER=chromium|webkit node tools/awake/test.cjs
// Cần server tĩnh phục vụ repo ở http://localhost:8765/Pinyin/
const pw = require('playwright');
const BASE = 'http://localhost:8765/Pinyin/';
const PAGES = ['', 'video/', 'trasua/', 'on-thi/', 'on-thi/tai-lieu.html', 'on-thi/on-nhanh.html', 'on-thi/khau-ngu.html', 'on-thi/ngu-phap.html', 'vo/', 'game/', 'tom-tat/', 'chu-han/', 'sach/', 'sach/doc.html', 'pdf/'];
const WAV = BASE + 'tools/awake/t.wav';
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const kind = process.env.BROWSER || 'chromium';
  const opt = kind === 'chromium' ? { args: ['--autoplay-policy=no-user-gesture-required'], executablePath: process.env.CHROME || undefined } : {};
  const br = await pw[kind].launch(opt);
  async function page(initJs, ua) {
    const ctx = await br.newContext(ua ? { userAgent: ua } : {});
    await ctx.addInitScript('window.BM_AWAKE_GRACE=1500;' + (initJs || ''));
    const p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    return p;
  }
  // 1) mọi trang có thanh Bánh Mì đều nạp awake.js, không lỗi
  const p0 = await page();
  for (const u of PAGES) {
    p0.errs = [];
    await p0.goto(BASE + u, { waitUntil: 'load' });
    const has = await p0.waitForFunction(() => window.BMAwake, null, { timeout: 8000 }).then(() => true, () => false);
    ok(has && !p0.errs.some(e => /awake|BMAwake/i.test(e)), 'nạp awake.js: /' + u + (p0.errs.length ? '  (lỗi trang: ' + p0.errs.join(' | ').slice(0, 120) + ')' : ''));
  }
  // 2) hành vi
  const p = await page();
  await p.goto(BASE + 'on-thi/tai-lieu.html'); await p.waitForFunction(() => window.BMAwake);
  const st = () => p.evaluate(() => BMAwake.state());
  // trình duyệt thử nghiệm không cho Wake Lock (vd. chrome-headless-shell) => chỉ kiểm phần theo dõi phát/dừng
  const hasWL = await p.evaluate(() => 'wakeLock' in navigator && navigator.wakeLock.request('screen').then(l => (l.release(), true), () => false));
  if (!hasWL) console.log('(trình duyệt này không cấp Wake Lock: bỏ qua kiểm khoá màn hình)');
  const lockOk = s => hasWL ? (s.lock || s.video) : true;
  // new Audio()
  await p.evaluate(w => { window.A1 = new Audio(w); window.A1.loop = true; return window.A1.play(); }, WAV);
  await sleep(600); let s = await st();
  ok(s.want && s.active && lockOk(s), 'new Audio() đang phát => giữ sáng ' + JSON.stringify(s));
  await p.evaluate(() => A1.pause()); await sleep(400); s = await st();
  ok(s.want && !s.active, 'vừa dừng => còn giữ (thời gian chờ) ' + JSON.stringify(s));
  await sleep(1800); s = await st();
  ok(!s.want && !s.lock && !s.video, 'dừng quá thời gian chờ => thả ' + JSON.stringify(s));
  // play lại trong thời gian chờ thì không thả
  await p.evaluate(() => A1.play()); await sleep(300); await p.evaluate(() => A1.pause()); await sleep(700);
  await p.evaluate(() => A1.play()); await sleep(1500); s = await st();
  ok(s.want && s.active && lockOk(s), 'phát lại trong lúc chờ => vẫn giữ ' + JSON.stringify(s));
  if (hasWL) {
    await p.evaluate(() => BMAwake._lost()); await sleep(300); s = await st(); ok(!s.lock, 'trình duyệt tự thả (tắt màn hình/đổi tab)');
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await sleep(500); s = await st(); ok(s.lock, 'mở lại trang => xin giữ sáng lại ' + JSON.stringify(s));
  }
  await p.evaluate(() => { A1.pause(); A1.src = ''; }); await sleep(2200); s = await st();
  ok(!s.want, 'thả sau khi dừng hẳn');
  // <audio> trong trang, bấm qua controls (không qua .play() của JS): giả bằng sự kiện play thật
  await p.evaluate(w => { const a = document.createElement('audio'); a.id = 'au2'; a.src = w; a.loop = true; document.body.appendChild(a); return HTMLMediaElement.prototype.play.call(a); }, WAV);
  await sleep(600); s = await st(); ok(s.want && lockOk(s), '<audio> trong trang => giữ sáng');
  await p.evaluate(() => document.getElementById('au2').remove()); await sleep(2300); s = await st();
  ok(!s.want, '<audio> bị gỡ khỏi trang => thả ' + JSON.stringify(s));
  // âm thanh tắt tiếng (video trang trí) không giữ
  await p.evaluate(w => { window.A3 = new Audio(w); A3.muted = true; A3.loop = true; return A3.play(); }, WAV);
  await sleep(2300); s = await st(); ok(!s.want, 'phát tắt tiếng => không giữ ' + JSON.stringify(s));
  await p.evaluate(() => A3.pause());
  // giữ theo khoá (YouTube)
  await p.evaluate(() => BMAwake.hold('yt', true)); await sleep(300); s = await st();
  ok(s.want && lockOk(s), 'BMAwake.hold(yt) => giữ');
  await p.evaluate(() => BMAwake.hold('yt', false)); await sleep(2000); s = await st(); ok(!s.want, 'hold false => thả');
  // giọng đọc máy
  const hasSS = await p.evaluate(() => !!window.speechSynthesis);
  if (hasSS) { await p.evaluate(() => speechSynthesis.speak(new SpeechSynthesisUtterance('你好'))); await sleep(200); s = await st(); ok(s.want, 'speechSynthesis.speak => giữ'); }
  // giọng đọc chung BMVoice (file thu sẵn)
  const hasV = await p.evaluate(() => !!(window.BMVoice && BMVoice.speak));
  if (hasV) {
    await sleep(2500); s = await st(); ok(!s.want, 'trước khi đọc: chưa giữ');
    const pre = await p.evaluate(async () => { await BMVoice.ready(); const h = BMVoice.has('你好'); BMVoice.speak('你好'); return h; });
    await sleep(400); s = await st(); ok(s.want, 'BMVoice.speak (' + (pre ? 'giọng thu sẵn' : 'giọng máy') + ') => giữ ' + JSON.stringify(s));
  }
  ok(!p.errs.length, 'không lỗi JS: ' + p.errs.join(' | '));
  // 3) máy không có Wake Lock (iPhone cũ) => video câm chạy lặp
  const iosUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.1 Mobile/15E148 Safari/604.1';
  const q = await page('try{delete Navigator.prototype.wakeLock}catch(e){}', iosUA);
  await q.goto(BASE + 'video/'); await q.waitForFunction(() => window.BMAwake);
  await q.evaluate(w => { window.A1 = new Audio(w); A1.loop = true; return A1.play(); }, WAV);
  await sleep(1200); s = await q.evaluate(() => BMAwake.state());
  ok(s.useVid && s.video && s.want, 'không có Wake Lock => dùng video câm ' + JSON.stringify(s));
  const vstate = await q.evaluate(() => { const v = [...document.querySelectorAll('video')].find(x => x.__bmAwake); return v && { muted: v.muted, loop: v.loop, err: v.error && v.error.code, t: v.currentTime }; });
  ok(vstate && vstate.muted && vstate.loop && !vstate.err, 'video câm hợp lệ ' + JSON.stringify(vstate));
  const stillPlaying = await q.evaluate(() => !A1.paused);
  ok(stillPlaying, 'video câm không làm dừng tiếng đang nghe');
  await q.evaluate(() => A1.pause()); await sleep(2200); s = await q.evaluate(() => BMAwake.state());
  ok(!s.want && !s.video, 'dừng => tắt video câm ' + JSON.stringify(s));
  await br.close();
  console.log(fails ? fails + ' lỗi' : 'TẤT CẢ ĐẠT'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
