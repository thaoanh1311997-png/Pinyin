/* Bảng viết tay chữ Hán dùng chung cho ô điền (input).
   BM_HWPAD.open(input)  → hiện bảng ở đáy màn hình, chữ chọn được gắn vào ô đó
   BM_HWPAD.close()      → ẩn bảng
   BM_HWPAD.el           → khung bảng (để trang tính chỗ cho thanh nghe)
   Nhận dạng: Google Input Tools (nhanh, chính xác) + HanziLookupJS chạy trên máy làm dự phòng (shared/hw/). */
(function () {
  if (window.BM_HWPAD) return;
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/shared\/hwpad\.js.*$/, '') : '../'; })();
  var css = '#hwpad{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:70;width:min(calc(100vw - 16px),560px);background:var(--card,#fff);border:1px solid var(--line,#e6dccd);border-radius:20px;box-shadow:0 12px 36px rgba(60,30,10,.22);padding:8px;display:none;flex-direction:column;gap:6px;-webkit-user-select:none;user-select:none;touch-action:manipulation}' +
    '#hwpad.on{display:flex}' +
    '#hwpad .hc{display:flex;gap:6px;overflow-x:auto;min-height:46px;align-items:center;padding:0 2px;scrollbar-width:none}#hwpad .hc::-webkit-scrollbar{display:none}' +
    '#hwpad .hc button{flex:none;min-width:46px;height:46px;border-radius:12px;font-size:26px;font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;background:var(--bg,#fbf6ee);border:1px solid var(--line,#e6dccd);color:var(--ink,#3b2414);padding:0 6px}' +
    '#hwpad .hc button:first-child{border-color:var(--pri,#c4502f);box-shadow:0 0 0 2px color-mix(in srgb,var(--pri,#c4502f) 25%,transparent)}' +
    '#hwpad .hn{font-size:13px;color:var(--mut,#8a7a6a);padding:0 6px}' +
    '#hwpad .hb{display:flex;gap:8px;align-items:stretch}' +
    '#hwpad .hp{position:relative;flex:1;height:min(200px,30vh);min-height:150px;border-radius:14px;background:var(--bg,#fbf6ee);border:1px dashed var(--line,#e0d2bf);overflow:hidden}' +
    '#hwpad .hp:before,#hwpad .hp:after{content:"";position:absolute;background:var(--line,#eadfce);opacity:.7;pointer-events:none}#hwpad .hp:before{left:50%;top:8px;bottom:8px;width:1px}#hwpad .hp:after{top:50%;left:8px;right:8px;height:1px}' +
    '#hwpad canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}' +
    '#hwpad .ph{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:13px;color:var(--mut,#a89886);pointer-events:none;line-height:1.5}' +
    '#hwpad .hs{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:136px;flex:none}' +
    '#hwpad .hs button{border-radius:12px;font-size:13px;white-space:nowrap;font-weight:700;background:var(--bg,#fbf6ee);border:1px solid var(--line,#e6dccd);color:var(--ink,#3b2414);min-height:40px;padding:0 4px;line-height:1.15}' +
    '#hwpad .hs .nx{background:var(--pri,#c4502f);border-color:transparent;color:#fff}' +
    '#hwpad .tg{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--mut,#8a7a6a);padding:0 4px}' +
    '#hwpad .tg b{color:var(--ink,#3b2414);font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;font-size:15px;letter-spacing:1px}' +
    '.czi.hwact{outline:2.5px solid var(--pri,#c4502f);outline-offset:1px}' +
    '@media (max-width:520px){#hwpad .tg span:first-child{display:none}#hwpad .tg{justify-content:flex-end}#hwpad .hp{height:150px;min-height:0}#hwpad .hs button{min-height:0}}' +
    '@media print{#hwpad{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var el = document.createElement('div'); el.id = 'hwpad'; el.className = 'noprint';
  el.innerHTML = '<div class="tg"><span>✍️ Viết 1 chữ → chạm chữ đúng ở hàng trên</span><span>Ô đang điền: <b class="cv"></b></span></div>' +
    '<div class="hc"></div><div class="hb"><div class="hp"><div class="ph">Viết chữ Hán ở đây<br>(ngón tay hoặc bút)</div><canvas></canvas></div>' +
    '<div class="hs"><button type="button" class="u" aria-label="Bỏ nét vừa viết">↶ Nét</button><button type="button" class="x" aria-label="Xóa hết nét">✕ Nét</button>' +
    '<button type="button" class="d" aria-label="Xóa 1 chữ trong ô">⌫ Chữ</button><button type="button" class="pv" aria-label="Ô trước">← Ô</button>' +
    '<button type="button" class="nx" aria-label="Ô kế tiếp">Ô kế →</button><button type="button" class="cl" aria-label="Đóng bảng viết">⌄ Đóng</button></div></div>';
  document.body.appendChild(el);
  var $ = function (s) { return el.querySelector(s); };
  var cv = $('canvas'), hc = $('.hc'), ph = $('.ph'), cvv = $('.cv');
  var tgt = null, strokes = [], curS = null, c2 = null, hwT = 0, seq = 0, hlP = null, onChange = null;
  var HINT = '<span class="hn">Gợi ý chữ hiện ở đây</span>';
  hc.innerHTML = HINT;
  function dark() { var r = document.documentElement; return r.dataset.theme === 'dark' || r.classList.contains('dark') || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); }
  function size() { var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return; var w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c2 = cv.getContext('2d'); draw(); }
  function draw() {
    ph.style.display = strokes.length || curS ? 'none' : '';
    if (!c2) return; var d = window.devicePixelRatio || 1; c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, cv.width, cv.height);
    c2.lineCap = 'round'; c2.lineJoin = 'round'; c2.lineWidth = 5.5; c2.strokeStyle = dark() ? '#F6E9DA' : '#3B2414';
    strokes.concat(curS ? [curS] : []).forEach(function (s) { c2.beginPath(); s.forEach(function (p, i) { if (i) c2.lineTo(p[0], p[1]); else c2.moveTo(p[0], p[1]); }); if (s.length === 1) c2.lineTo(s[0][0] + 0.1, s[0][1] + 0.1); c2.stroke(); });
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10, Date.now()]; }
  // giữ con trỏ trong ô điền: chạm vào bảng không làm ô mất focus (iPad không bật bàn phím)
  el.addEventListener('pointerdown', function (e) { if (e.target.closest('.hc')) return; e.preventDefault(); });
  el.addEventListener('mousedown', function (e) { e.preventDefault(); });
  cv.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (!c2 || !cv.width) size(); clearTimeout(hwT); curS = [pt(e)]; draw(); });
  cv.addEventListener('pointermove', function (e) { if (!curS) return; e.preventDefault(); var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e]; evs.forEach(function (x) { var p = pt(x), l = curS[curS.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) >= 1.5) curS.push(p); }); draw(); });
  function up() { if (!curS) return; strokes.push(curS); curS = null; draw(); recog(); }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
  ['touchstart', 'touchmove'].forEach(function (t) { cv.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function offLib() {
    if (!hlP) hlP = (window.HanziLookup ? Promise.resolve() : load(BASE + 'shared/hw/hanzilookup.min.js?v=1')).then(function () {
      return new Promise(function (ok) { window.HanziLookup.init('mmah', BASE + 'shared/hw/mmah.json?v=1', function (r) { ok(r ? window.HanziLookup : null); }); });
    }).then(function (H) { if (!H) hlP = null; return H; }, function () { hlP = null; return null; });
    return hlP;
  }
  function offline(sts) { return offLib().then(function (H) { if (!H) return []; return new Promise(function (ok) { try { var ac = new H.AnalyzedCharacter(sts.map(function (s) { return s.map(function (p) { return [p[0], p[1]]; }); })); new H.Matcher('mmah').match(ac, 14, function (m) { ok((m || []).map(function (x) { return x.character; })); }); } catch (e) { ok([]); } }); }); }
  function google(sts) {
    var r = cv.getBoundingClientRect(), ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000), t0 = sts[0][0][2];
    var body = { options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: Math.round(r.width), writing_area_height: Math.round(r.height) }, ink: sts.map(function (s) { return [s.map(function (p) { return p[0]; }), s.map(function (p) { return p[1]; }), s.map(function (p) { return p[2] - t0; })]; }), language: 'zh_CN' }] };
    return fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (x) { clearTimeout(to); return x.json(); })
      .then(function (j) { if (!j || j[0] !== 'SUCCESS') return null; return ((j[1] && j[1][0] && j[1][0][1]) || []).filter(function (c) { return /^[㐀-鿿]{1,4}$/.test(c); }); })
      .catch(function () { clearTimeout(to); return null; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function show(list) { if (!strokes.length) { hc.innerHTML = HINT; return; } hc.innerHTML = list.length ? list.slice(0, 16).map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') : '<span class="hn">Chưa đoán ra, viết rõ thêm chút nha</span>'; hc.scrollLeft = 0; }
  function merge(a, b) { var o = []; (a || []).concat(b || []).forEach(function (c) { if (o.indexOf(c) < 0) o.push(c); }); return o; }
  function recog() {
    clearTimeout(hwT); if (!strokes.length) { show([]); return; }
    hwT = setTimeout(function () {
      var my = ++seq, sts = strokes.slice(), g = null, o = null, gd = false;
      var put = function () { if (my === seq) show(merge(g, o)); };
      offline(sts).then(function (r) { o = r; if (gd || !g) setTimeout(put, gd ? 0 : 700); });
      google(sts).then(function (r) { gd = true; g = r; if ((r && r.length) || o) put(); });
    }, 160);
  }
  function clearInk() { strokes = []; curS = null; ++seq; draw(); show([]); }
  function fire() { if (!tgt) return; tgt.dispatchEvent(new Event('input', { bubbles: true })); cvv.textContent = tgt.value || '—'; }
  hc.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
  hc.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (!b || !tgt) return; tgt.value = tgt.value.replace(/\s+$/, '') + b.dataset.c; clearInk(); fire(); keep(); });
  $('.u').onclick = function () { strokes.pop(); draw(); recog(); };
  $('.x').onclick = clearInk;
  $('.d').onclick = function () { if (!tgt) return; var a = Array.from(tgt.value); a.pop(); tgt.value = a.join(''); fire(); keep(); };
  function step(dir) { if (!tgt) return; var all = [].slice.call(document.querySelectorAll('input.czi')), i = all.indexOf(tgt), n = all[i + dir]; clearInk(); if (n) { open(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  $('.nx').onclick = function () { step(1); };
  $('.pv').onclick = function () { step(-1); };
  $('.cl').onclick = function () { close(true); };
  function keep() { if (tgt && document.activeElement !== tgt) try { tgt.focus({ preventScroll: true }); } catch (e) {} }
  function open(inp) {
    if (tgt && tgt !== inp) tgt.classList.remove('hwact');
    tgt = inp; inp.classList.add('hwact'); cvv.textContent = inp.value || '—';
    if (!el.classList.contains('on')) { el.classList.add('on'); clearInk(); }
    requestAnimationFrame(size); offLib(); if (onChange) onChange(true);
    // ô bị bảng che → cuộn lên
    setTimeout(function () { var r = inp.getBoundingClientRect(), top = el.getBoundingClientRect().top, ap = document.getElementById('apl'); if (ap && ap.offsetHeight && getComputedStyle(ap).display !== 'none') top = Math.min(top, ap.getBoundingClientRect().top); if (r.bottom > top - 12) window.scrollBy({ top: r.bottom - top + 60, behavior: 'smooth' }); }, 60);
  }
  function close(blur) { if (tgt) { tgt.classList.remove('hwact'); if (blur) try { tgt.blur(); } catch (e) {} } tgt = null; el.classList.remove('on'); clearInk(); if (onChange) onChange(false); }
  addEventListener('resize', function () { if (el.classList.contains('on')) requestAnimationFrame(size); });
  window.BM_HWPAD = { open: open, close: close, el: el, get target() { return tgt; }, set onchange(f) { onChange = f; } };
})();
