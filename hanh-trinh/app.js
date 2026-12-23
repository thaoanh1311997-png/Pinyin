/* Hành Trình Hoa Hạ · khung ứng dụng: bản đồ, ga, hộ chiếu, sổ tay, cài đặt */
(function () {
  'use strict';
  var D = window.HT, C = D.cities, M = window.HT_MAP, ART = window.HT_ART;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var view = $('#view');

  /* ---------- lưu trữ (đồng bộ mọi máy qua tài khoản) ---------- */
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var S = load('ht.set', {}); if (S.py == null) S.py = true; if (S.sfx == null) S.sfx = true;
  function saveS() { save('ht.set', S); }
  function prog(lv) { var p = load('ht.p' + (lv || S.lv), null) || {}; p.at = p.at == null ? -1 : p.at; p.stars = p.stars || {}; p.stamp = p.stamp || {}; p.seen = p.seen || {}; return p; }
  function saveP(p, lv) { save('ht.p' + (lv || S.lv), p); }
  function nb() { return load('ht.nb', {}); }
  function today() { var d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 86400000); }
  function note(zh, vi, kind, city) {
    if (!zh || !vi) return; var n = nb();
    if (!n[zh]) { n[zh] = { v: vi, t: kind || (zh.length > 5 ? 's' : 'w'), c: city || '', b: 0, d: today(), a: Date.now() }; save('ht.nb', n); }
  }
  var LV = { 1: ['Sơ cấp', 'HSK 1–2', '初'], 2: ['Trung cấp', 'HSK 3–4', '中'], 3: ['Cao cấp', 'HSK 5–6', '高'] };
  var GAMES = {
    hoithoai: ['🛂', 'Qua cửa khẩu', 'Nghe nhân viên hỏi, chọn câu đáp đúng', 'Hội thoại'],
    goimon: ['🍜', 'Quán bún bạn già', 'Nghe khách gọi món, mang đúng món ra', 'Nghe · Từ vựng'],
    diemtam: ['🥟', 'Xe đẩy điểm tâm', 'Lật thẻ, ghép chữ Hán với nghĩa', 'Từ vựng'],
    haicha: ['🍃', 'Hái trà Long Tỉnh', 'Hái nhanh chiếc lá có từ đúng', 'Từ vựng'],
    metro: ['🚇', 'Tàu điện ngầm tuyến 2', 'Nghe loa báo ga, xuống đúng ga', 'Nghe'],
    truongthanh: ['🏯', 'Leo Trường Thành', 'Điền từ đúng, leo lên từng tháp canh', 'Ngữ pháp'],
    binhma: ['🗿', 'Xếp đội quân đất nung', 'Chọn lượng từ đúng cho mỗi đồ vật', 'Lượng từ'],
    gautruc: ['🐼', 'Gấu trúc tai thính', 'Nghe và chọn đúng chữ vừa đọc', 'Phát âm · Nghe'],
    lau: ['🍲', 'Lẩu uyên ương', 'Thả từ vào đúng nồi', 'Từ vựng'],
    docHieu: ['🚡', 'Cáp treo Thiên Môn', 'Đọc đoạn văn, trả lời câu hỏi', 'Đọc hiểu'],
    thanhdieu: ['🛶', 'Bè tre sông Ly', 'Nghe từ, chọn đúng thanh điệu', 'Phát âm · Thanh điệu'],
    thachlam: ['🪨', 'Xếp đá Thạch Lâm', 'Xếp các viên đá thành câu đúng', 'Ngữ pháp · Câu'],
    tongon: ['🎓', 'Bài thi về nước', 'Ôn tổng hợp cả hành trình', 'Tổng ôn']
  };

  /* ---------- pinyin + giọng ---------- */
  function rb(t) {
    var p = D.py[t]; if (!p) return esc(t);
    var a = p.split(' '), s = '', i = 0;
    for (var ch of t) { var y = a[i++] || ''; s += y && /[㐀-鿿]/.test(ch) ? '<ruby>' + esc(ch) + '<rt>' + esc(y) + '</rt></ruby>' : esc(ch); }
    return s;
  }
  function pyOf(t) { return (D.py[t] || '').replace(/\s+/g, ' ').trim(); }
  var speakBtn = null;
  function speak(t, who, btn) {
    if (!window.BMVoice || !t) return Promise.resolve(false);
    if (speakBtn) speakBtn.classList.remove('on');
    speakBtn = btn || null; if (btn) btn.classList.add('on');
    return BMVoice.speak(t, { who: who || 'n', rate: 0.9 }).then(function (r) { if (btn) btn.classList.remove('on'); return r; }, function () { if (btn) btn.classList.remove('on'); return false; });
  }
  function stopVoice() { try { window.BMVoice && BMVoice.stop(); } catch (e) {} }
  var AC = null;
  function sfx(kind) {
    if (!S.sfx) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var seq = { ok: [[660, .09], [990, .14]], no: [[220, .18]], star: [[784, .08], [988, .08], [1318, .2]], whistle: [[587, .25], [523, .45]], tap: [[880, .04]] }[kind] || [];
      var t = AC.currentTime + .01;
      seq.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'whistle' ? 'triangle' : 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'tap' ? .05 : .16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + n[1]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[1] + .02); t += n[1] * .9; });
    } catch (e) {}
  }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function stars(n, max) { var s = ''; for (var i = 0; i < (max || 3); i++) s += i < n ? '★' : '<span class="off">★</span>'; return '<span class="stars">' + s + '</span>'; }

  /* ---------- bảng trượt ---------- */
  var sheet = $('#sheet');
  function openSheet(html, onOpen) {
    $('.sheet-box', sheet).innerHTML = html; sheet.hidden = false; document.documentElement.style.overflow = 'hidden';
    $('.sheet-box', sheet).scrollTop = 0;
    if (onOpen) onOpen($('.sheet-box', sheet));
  }
  function closeSheet() { sheet.hidden = true; document.documentElement.style.overflow = ''; stopVoice(); }
  sheet.addEventListener('click', function (e) { if (e.target.classList.contains('sheet-bg') || e.target.closest('.x')) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });

  /* ---------- giao diện chung ---------- */
  function applyUI() {
    document.body.classList.toggle('nopy', !S.py);
    var lv = LV[S.lv || 1]; $('#lvChip').textContent = lv[0];
    $('#themeBtn').textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
    var n = nb(), t = today(), due = 0; for (var k in n) if (n[k].d <= t) due++;
    var b = $('#dueBadge'); b.hidden = !due; b.textContent = due > 99 ? '99+' : due;
  }
  $('#themeBtn').addEventListener('click', function () {
    var d = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', d); try { localStorage.setItem('ht.theme', d); } catch (e) {}
    applyUI(); if (curRoute === 'map') render();
  });
  $('#lvChip').addEventListener('click', function () { levelSheet(); });
  $('#setBtn').addEventListener('click', function () { settings(); });

  function levelSheet() {
    openSheet('<div class="sh-h"><div class="t"><b>Chọn trình độ</b><small>Mỗi trình độ là một chuyến tàu riêng, tiến độ giữ nguyên</small></div><button class="x" type="button">✕</button></div>' + lvPick(S.lv || 1),
      function (box) { $$('.lvpick button', box).forEach(function (b) { b.addEventListener('click', function () { S.lv = +b.dataset.lv; saveS(); closeSheet(); applyUI(); location.hash = '#/'; render(); toast('Đã đổi sang ' + LV[S.lv][0]); }); }); });
  }
  function lvPick(cur) {
    return '<div class="lvpick">' + [1, 2, 3].map(function (l) { var p = prog(l), n = Object.keys(p.stamp).length; return '<button type="button" data-lv="' + l + '" class="' + (cur === l ? 'on' : '') + '"><span class="n lv' + l + '">' + LV[l][2] + '</span><span><b>' + LV[l][0] + ' · ' + LV[l][1] + '</b><small>' + (n ? n + '/13 con dấu' : ['Chào hỏi, gọi món, câu ngắn', 'Câu dài hơn, ngữ pháp chính', 'Thành ngữ, câu phức, đọc hiểu'][l - 1]) + '</small></span></button>'; }).join('') + '</div>';
  }
  var deferredInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
  function settings() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    var syncName = window.BM_SYNC && BM_SYNC.state().auth ? BM_SYNC.state().name : '';
    openSheet('<div class="sh-h"><div class="t"><b>Cài đặt</b></div><button class="x" type="button">✕</button></div>' +
      '<div class="row"><div class="tx"><b>Hiện pinyin</b><small>Phiên âm trên chữ Hán</small></div><button class="sw' + (S.py ? ' on' : '') + '" data-k="py" type="button" aria-label="Pinyin"></button></div>' +
      '<div class="row"><div class="tx"><b>Âm thanh trò chơi</b><small>Tiếng đúng, sai, còi tàu</small></div><button class="sw' + (S.sfx ? ' on' : '') + '" data-k="sfx" type="button" aria-label="Âm thanh"></button></div>' +
      '<div class="row"><div class="tx"><b>Trình độ</b><small>' + LV[S.lv || 1][0] + ' · ' + LV[S.lv || 1][1] + '</small></div><button class="btn ghost" id="sLv" type="button">Đổi</button></div>' +
      '<div class="row"><div class="tx"><b>☁️ Lưu trên mọi máy</b><small>' + (syncName ? 'Đang đăng nhập: ' + esc(syncName) : 'Điện thoại, iPad, máy tính thấy cùng hành trình') + '</small></div><button class="btn ghost" id="sSync" type="button">' + (syncName ? 'Xem' : 'Đăng nhập') + '</button></div>' +
      (standalone ? '' : '<div class="row"><div class="tx"><b>📲 Cài lên màn hình chính</b><small>' + (ios ? 'Safari: bấm nút Chia sẻ ⬆️ → Thêm vào MH chính' : 'Mở như ứng dụng, toàn màn hình') + '</small></div>' + (ios ? '' : '<button class="btn ghost" id="sInst" type="button">Cài</button>') + '</div>') +
      '<div class="row"><div class="tx"><b>Đi lại từ đầu</b><small>Xoá tiến độ trình độ đang chọn (sổ tay giữ nguyên)</small></div><button class="btn ghost" id="sReset" type="button">Đi lại</button></div>',
      function (box) {
        $$('.sw', box).forEach(function (b) { b.addEventListener('click', function () { S[b.dataset.k] = !S[b.dataset.k]; saveS(); b.classList.toggle('on', S[b.dataset.k]); applyUI(); }); });
        $('#sLv', box).addEventListener('click', levelSheet);
        $('#sSync', box).addEventListener('click', function () { closeSheet(); if (window.BM_SYNC) BM_SYNC.open(); else toast('Chưa kết nối được, thử lại sau'); });
        var ib = $('#sInst', box); if (ib) ib.addEventListener('click', function () { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } else toast('Trên máy tính: bấm biểu tượng cài đặt ở thanh địa chỉ'); });
        $('#sReset', box).addEventListener('click', function () {
          var b = this; if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'Chắc chắn?'; b.style.background = 'var(--red)'; b.style.color = '#fff'; return; }
          saveP({ at: -1, stars: {}, stamp: {}, seen: {} }); closeSheet(); location.hash = '#/'; render(); toast('Đã về ga xuất phát');
        });
      });
  }

  /* ---------- định tuyến ---------- */
  var curRoute = '';
  function route() { var h = location.hash.replace(/^#\/?/, '').split('/'); return { r: h[0] || 'map', a: h[1] }; }
  function render() {
    stopVoice(); closeSheet();
    var R = route(); curRoute = R.r;
    document.body.classList.toggle('playing', R.r === 'choi');
    $$('#tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.t === ({ map: 'map', ga: 'map', 'ho-chieu': 'pass', 'so-tay': 'nb', on: 'nb' }[R.r])); });
    applyUI();
    if (!S.lv) return welcome();
    if (R.r === 'ga') return cityView(R.a);
    if (R.r === 'choi') return playView(R.a);
    if (R.r === 'ho-chieu') return passView();
    if (R.r === 'so-tay') return nbView();
    if (R.r === 'on') return reviewView();
    return mapView();
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('bm-sync', function () { S = load('ht.set', S); if (S.py == null) S.py = true; if (curRoute !== 'choi') render(); else applyUI(); });

  /* ---------- màn chào ---------- */
  function welcome() {
    document.body.classList.remove('playing');
    var pick = 1;
    view.innerHTML = '<div class="fade"><div class="hero">' + ART.hero() + '<div class="ht"><h1>Đi tàu quanh Trung Quốc</h1><p>13 ga nổi tiếng · mỗi ga một trò chơi tiếng Trung</p></div></div>' +
      '<div class="sec-h">Bạn đang ở trình độ nào?</div>' + lvPick(pick) +
      '<button class="btn wide gold" id="wGo" type="button">🚆 Lên tàu</button><p class="hint">Đổi trình độ lúc nào cũng được · ⚙ để lưu trên mọi máy</p></div>';
    $$('.lvpick button', view).forEach(function (b) { b.addEventListener('click', function () { pick = +b.dataset.lv; $$('.lvpick button', view).forEach(function (x) { x.classList.toggle('on', x === b); }); sfx('tap'); }); });
    $('#wGo').addEventListener('click', function () { S.lv = pick; saveS(); sfx('whistle'); render(); });
  }

  /* ---------- bản đồ ---------- */
  var LBL = { youyiguan: [-16, -20, 'end'], nanning: [20, 30, 'start'], guangzhou: [22, 10, 'start'], hangzhou: [-20, 32, 'end'], shanghai: [22, 12, 'start'], beijing: [22, 10, 'start'], xian: [22, 10, 'start'],
    chengdu: [-22, 10, 'end'], chongqing: [18, 32, 'start'], zhangjiajie: [22, 10, 'start'], guilin: [22, 10, 'start'], kunming: [0, 50, 'middle'], hekou: [-20, 20, 'end'] };
  function pt(i) { return i < 0 ? M.hn : M.xy[i]; }
  function canGo(p) { return p.at < 0 || (p.at < C.length - 1 && (p.stars[C[p.at].id] || 0) >= 1); }
  var PCOL = ['#CFE8D5', '#F7DDC4', '#E3DAF0', '#F6E8B8', '#D4E6F2', '#F3D3D8', '#DCEBC6'];
  var IMG = { beijing: 1 }; // cảnh vẽ tay (ChatGPT) ở img/<id>.jpg; ga chưa có ảnh dùng tranh SVG cũ
  function art(id) { return IMG[id] ? '<img class="art" src="img/' + id + '.jpg?v=1" alt="" decoding="async">' : ART[id](); }
  function hasImg(id) { return !!IMG[id]; }
  function mapSvg(p, trainAt) {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var land = '<rect x="0" y="0" width="1000" height="1100" fill="' + (dark ? '#102530' : '#CDE5EC') + '"/>';
    for (var k in M.land) if (k !== 'cn') land += '<path d="' + M.land[k] + '" fill="' + (k === 'vn' ? (dark ? '#2C3B2E' : '#F1E2C2') : (dark ? '#1A2A33' : '#EDE8DD')) + '" stroke="' + (dark ? '#22353F' : '#D9D2C2') + '" stroke-width="1.5"/>';
    land += '<path d="' + M.land.cn + '" fill="' + (dark ? '#22343E' : '#FBF6EA') + '"/>';
    var pl = '';
    (M.prov || []).forEach(function (q, i) {
      land += '<path d="' + q.d + '" fill="' + (dark ? ['#1F3B3F', '#2A3540', '#30343F', '#2E3A33', '#263848', '#36313C', '#2B3B35'][i % 7] : PCOL[i % 7]) + '" stroke="' + (dark ? '#0F1E26' : '#fff') + '" stroke-width="2.2" stroke-linejoin="round"/>';
      if (q.c[0] > 150 && q.c[0] < 930 && q.c[1] > 80 && q.c[1] < 980 && q.zh.length < 4 && !M.xy.some(function (z) { return Math.abs(z[0] - q.c[0]) < 75 && Math.abs(z[1] - q.c[1]) < 45; }))
        pl += '<text x="' + q.c[0] + '" y="' + q.c[1] + '" font-size="17" text-anchor="middle" fill="' + (dark ? '#5D7480' : '#9A9180') + '" font-family="Noto Serif SC,serif" letter-spacing="3">' + q.zh + '</text>';
    });
    land += '<path d="' + M.land.cn + '" fill="none" stroke="' + (dark ? '#4B6370' : '#B8AE98') + '" stroke-width="2.5" stroke-linejoin="round"/>';
    var pts = [M.hn].concat(M.xy), all = 'M' + pts.map(function (q) { return q.join(' '); }).join(' L');
    var done = 'M' + pts.slice(0, p.at + 2).map(function (q) { return q.join(' '); }).join(' L');
    var st = C.map(function (c, i) {
      var q = M.xy[i], l = LBL[c.id] || [20, 10, 'start'], s = p.stars[c.id] || 0;
      var cls = i <= p.at ? (i === p.at ? 'cur' : 'done') : (i === p.at + 1 ? 'next' : 'lock');
      var col = i <= p.at ? '#D2462C' : (i === p.at + 1 ? '#E0A526' : (dark ? '#6A7A86' : '#A79F8E'));
      var w = c.zh.length * 27 + 22, x0 = l[2] === 'start' ? q[0] + l[0] - 10 : l[2] === 'end' ? q[0] + l[0] - w + 10 : q[0] + l[0] - w / 2;
      return '<g class="st ' + cls + '" data-i="' + i + '"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="36" fill="transparent"/>' +
        (i === p.at ? '<circle class="ring" cx="' + q[0] + '" cy="' + q[1] + '" r="19" fill="none" stroke="' + col + '" stroke-width="5"/>' : '') +
        '<circle class="dot" cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i === p.at ? 14 : 11) + '" fill="' + (i <= p.at ? col : '#fff') + '" stroke="' + (i <= p.at ? '#fff' : col) + '" stroke-width="5"/>' +
        (s ? '<text x="' + q[0] + '" y="' + (q[1] + 5) + '" font-size="14" text-anchor="middle" fill="#fff">' + s + '</text>' : '') +
        '<rect x="' + x0 + '" y="' + (q[1] + l[1] - 27) + '" width="' + w + '" height="38" rx="19" fill="' + (dark ? '#0E1A21' : '#fff') + '" opacity="' + (cls === 'lock' ? .75 : .96) + '" stroke="' + (cls === 'next' ? '#E0A526' : 'none') + '" stroke-width="3"/>' +
        '<text x="' + (x0 + w / 2) + '" y="' + (q[1] + l[1]) + '" font-size="26" text-anchor="middle" font-weight="700" fill="' + (cls === 'lock' ? (dark ? '#7D8B95' : '#8F8676') : (dark ? '#E7EEF3' : '#1D2A36')) + '">' + c.zh + '</text></g>';
    }).join('');
    var tp = pt(trainAt);
    return '<svg viewBox="110 40 860 975" xmlns="http://www.w3.org/2000/svg"><g class="land">' + land + '</g>' + pl +
      '<text x="262" y="1002" font-size="24" fill="' + (dark ? '#6E8572' : '#B07D45') + '" font-weight="800" letter-spacing="2">VIỆT NAM</text>' +
      '<path d="' + all + '" fill="none" stroke="' + (dark ? '#0E1A21' : '#fff') + '" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + all + '" fill="none" stroke="' + (dark ? '#7A6A3A' : '#F2C45A') + '" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + all + '" fill="none" stroke="' + (dark ? '#0E1A21' : '#fff') + '" stroke-width="2.5" stroke-dasharray="10 10" stroke-linejoin="round" opacity=".8"/>' +
      '<path id="doneLine" d="' + done + '" fill="none" stroke="#D2462C" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<g class="st hn"><circle cx="' + M.hn[0] + '" cy="' + M.hn[1] + '" r="10" fill="#D2462C" stroke="#fff" stroke-width="4"/><text x="' + (M.hn[0] + 18) + '" y="' + (M.hn[1] + 8) + '" font-size="22" fill="' + (dark ? '#E7EEF3' : '#7A3B1E') + '" stroke="' + (dark ? '#0F2A36' : '#fff') + '" stroke-width="6" paint-order="stroke" font-weight="800" style="font-family:var(--ui)">Hà Nội</text></g>' +
      st + '<g id="train" class="trainmk" transform="translate(' + tp[0] + ' ' + (tp[1] - 34) + ')"><circle r="26" fill="#fff" stroke="#D2462C" stroke-width="4"/><text y="12" font-size="32" text-anchor="middle">🚆</text></g></svg>';
  }
  function mapView() {
    var p = prog(), n = Object.keys(p.stamp).length, tot = 0; for (var k in p.stars) tot += p.stars[k];
    var cur = p.at >= 0 ? C[p.at] : null, nx = C[p.at + 1];
    var done = p.at === C.length - 1 && (p.stars[C[p.at].id] || 0) >= 1;
    var bar;
    if (!cur) bar = '<div class="pv">' + ART.hero() + '</div><div class="tx"><small>Ga xuất phát · Hà Nội</small><b>Tàu sắp chạy!</b></div><button class="btn" id="goBtn" type="button">🚆 Xuất phát</button>';
    else if (done) bar = '<div class="pv">' + ART.hekou() + '</div><div class="tx"><small>Đã về đến Việt Nam</small><b>Hoàn thành hành trình 🎉</b></div><a class="btn gold" href="#/ho-chieu">Xem</a>';
    else if (canGo(p)) bar = '<div class="pv">' + art(nx.id) + '</div><div class="tx"><small>Ga tiếp theo</small><b><span class="zh">' + nx.zh + '</span>' + nx.vi + '</b></div><button class="btn" id="goBtn" type="button">🚆 Đi</button>';
    else bar = '<div class="pv">' + art(cur.id) + '</div><div class="tx"><small>Đang ở ga · cần 1 ★ để đi tiếp</small><b><span class="zh">' + cur.zh + '</span>' + cur.vi + '</b></div><a class="btn" href="#/ga/' + cur.id + '">Vào ga</a>';
    view.innerHTML = '<div class="fade"><div class="mapwrap">' + mapSvg(p, p.at) + '</div><div class="card mapbar">' + bar + '</div>' +
      '<div class="prog"><div class="card"><i>🛂</i><div><b>' + n + '/13</b><small>con dấu</small></div></div><div class="card"><i>⭐</i><div><b>' + tot + '/39</b><small>ngôi sao</small></div></div></div></div>';
    var gb = $('#goBtn'); if (gb) gb.addEventListener('click', function () { travel(); });
    $$('.st[data-i]', view).forEach(function (g) {
      g.addEventListener('click', function () {
        var i = +g.dataset.i, c = C[i];
        if (i <= p.at) { location.hash = '#/ga/' + c.id; return; }
        if (i === p.at + 1 && canGo(p)) { travel(); return; }
        stationPeek(c, i === p.at + 1 ? 'Đạt 1 ★ ở ga ' + C[p.at].vi + ' để mở' : 'Ga thứ ' + (i + 1) + ' · đi lần lượt để mở');
      });
    });
  }
  function stationPeek(c, msg) {
    openSheet('<div class="sh-h"><div class="t"><b><span class="zh">' + c.zh + '</span> · ' + esc(c.vi) + '</b><small>' + esc(c.prov) + '</small></div><button class="x" type="button">✕</button></div>' +
      '<div class="poster" style="margin-top:0">' + art(c.id) + '</div><div class="gamecard card"><div class="gi">' + GAMES[c.game][0] + '</div><div class="gt"><b>' + GAMES[c.game][1] + '</b><small>' + GAMES[c.game][2] + '</small></div></div><p class="hint">🔒 ' + esc(msg) + '</p>');
  }
  var traveling = false;
  function travel() {
    if (traveling) return; var p = prog(); if (!canGo(p)) return;
    traveling = true;
    var a = pt(p.at), b = M.xy[p.at + 1], tr = $('#train'), dl = $('#doneLine');
    sfx('whistle');
    var t0 = performance.now(), dur = 1500, pathD = dl ? dl.getAttribute('d') : '';
    var bb = $('.mapbar', view); if (bb) bb.style.opacity = '.5';
    function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e;
      if (tr) tr.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (y - 34).toFixed(1) + ')');
      if (dl) dl.setAttribute('d', pathD + ' L' + x.toFixed(1) + ' ' + y.toFixed(1));
      if (k < 1) requestAnimationFrame(step);
      else { p.at++; saveP(p); traveling = false; location.hash = '#/ga/' + C[p.at].id; }
    }
    requestAnimationFrame(step);
  }

  /* ---------- ga ---------- */
  function cityView(id) {
    var i = C.findIndex(function (c) { return c.id === id; }), c = C[i], p = prog();
    if (!c || i > p.at) { location.replace('#/'); return; }
    var g = GAMES[c.game], s = p.stars[c.id] || 0, nx = C[i + 1];
    var html = '<div class="fade"><div class="poster' + (hasImg(c.id) ? ' tall' : '') + '">' + art(c.id) + '<a class="back" href="#/" aria-label="Bản đồ">←</a><span class="num">Ga ' + (i + 1) + '/13</span>' +
      '<div class="ov"><div><span class="zh">' + c.zh + '</span> <span class="py">' + esc(pyOf(c.zh)) + '</span></div><div class="vi">' + esc(c.vi) + ' <small>· ' + esc(c.prov) + '</small></div></div></div>' +
      '<a class="card gamecard col" href="#/choi/' + c.id + '"><div class="gr"><div class="gi">' + g[0] + '</div><div class="gt"><b>' + g[1] + '</b><small>' + g[2] + '</small><span class="tag">' + g[3] + ' · ' + LV[S.lv][0] + '</span></div>' + stars(s) + '</div><div class="btn wide">' + (s ? '🔁 Chơi lại' : '▶ Chơi') + '</div></a>' +
      '<div class="sec-h">📍 Địa danh <small>chạm để xem, nghe</small></div><div class="spots">' +
      c.spots.map(function (sp, k) { return '<button class="spot" type="button" data-k="' + k + '"><span class="zh">' + sp[0] + '</span><small>' + esc(sp[1]) + '</small>' + (p.seen[c.id + k] ? '<span class="seen">✅</span>' : '') + '</button>'; }).join('') + '</div>';
    if (i === p.at) {
      if (!nx) html += s ? '<div class="go-on"><a class="btn wide gold" href="#/ho-chieu">🎓 Nhận chứng nhận hành trình</a></div>' : '<p class="hint">Đạt 1 ★ ở bài thi để hoàn thành hành trình</p>';
      else html += s ? '<div class="go-on"><button class="btn wide gold" id="nextBtn" type="button">🚆 Lên tàu đến ' + nx.zh + ' · ' + esc(nx.vi) + '</button></div>' : '<p class="hint">🔒 Đạt 1 ★ ở trò chơi để lên tàu đi tiếp</p>';
    }
    view.innerHTML = html + '</div>';
    window.scrollTo(0, 0);
    $$('.spot', view).forEach(function (b) { b.addEventListener('click', function () { spotSheet(c, +b.dataset.k); }); });
    var nb2 = $('#nextBtn'); if (nb2) nb2.addEventListener('click', function () { location.hash = '#/'; setTimeout(travel, 350); });
  }
  function spotSheet(c, k) {
    var sp = c.spots[k], p = prog();
    p.seen[c.id + k] = 1; saveP(p);
    note(sp[3], sp[4], 's', c.id); sp[5].forEach(function (w) { note(w[0], w[1], 'w', c.id); });
    openSheet('<div class="sh-h"><div class="t"><div class="big-zh">' + rb(sp[0]) + '</div><b>' + esc(sp[1]) + '</b></div><button class="x" type="button">✕</button></div>' +
      '<p style="margin:4px 0 8px;color:var(--sub)">' + esc(sp[2]) + '</p>' +
      '<div class="say"><div class="s">' + rb(sp[3]) + '<span class="vi">' + esc(sp[4]) + '</span></div><button class="spk" type="button" data-t="' + esc(sp[3]) + '" aria-label="Nghe">🔊</button></div>' +
      '<div class="sec-h" style="margin-top:12px">Từ mới <small>đã vào sổ tay</small></div><div class="chips">' +
      [[sp[0], sp[1]]].concat(sp[5].filter(function (w) { return w[0] !== sp[0]; })).map(function (w) { return '<button class="wchip" type="button" data-t="' + esc(w[0]) + '"><span class="zh">' + rb(w[0]) + '</span><small>' + esc(w[1]) + '</small> 🔊</button>'; }).join('') + '</div>',
      function (box) {
        $$('[data-t]', box).forEach(function (b) { b.addEventListener('click', function () { speak(b.dataset.t, 'n', b.classList.contains('spk') ? b : null); }); });
        speak(sp[3], 'n', $('.spk', box));
      });
  }

  /* ---------- chơi ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n) { return shuffle(a).slice(0, n); }
  var session = 0;
  function playView(id) {
    var i = C.findIndex(function (c) { return c.id === id; }), c = C[i], p = prog();
    if (!c || i > p.at) { location.replace('#/'); return; }
    var g = GAMES[c.game], my = ++session;
    view.innerHTML = '<div class="game fade"><div class="g-top"><button class="x" id="gx" type="button" aria-label="Thoát">✕</button><div class="tt"><b>' + g[0] + ' ' + g[1] + '</b><small>' + c.zh + ' · ' + esc(c.vi) + ' · ' + LV[S.lv][0] + '</small><div class="bar"><i id="gbar" style="width:0"></i></div></div><span class="g-sc" id="gsc">0</span></div>' +
      '<div class="scene" id="gscene">' + art(c.id) + '<div class="lay" id="glay"></div></div><div class="stage" id="gstage"></div></div><div class="fb" id="gfb"></div>';
    window.scrollTo(0, 0);
    $('#gx').addEventListener('click', function () { session++; stopVoice(); location.hash = '#/ga/' + c.id; });
    var stage = $('#gstage'), fb = $('#gfb'), score = 0;
    var api = {
      lv: S.lv, city: c, D: D.games, gloss: D.gloss, stage: stage, lay: $('#glay'), rb: rb, py: pyOf, esc: esc, speak: speak, stop: stopVoice, sfx: sfx, shuffle: shuffle, pick: pick, $: $, $$: $$,
      alive: function () { return my === session; },
      note: function (zh, vi, kind) { note(zh, vi, kind, c.id); },
      prog: function (k, n) { $('#gbar').style.width = Math.round(k / n * 100) + '%'; },
      add: function (v) { score += v; $('#gsc').textContent = score; },
      feedback: function (ok, html, label) {
        return new Promise(function (res) {
          if (my !== session) return;
          fb.className = 'fb on ' + (ok ? 'good' : 'bad');
          fb.innerHTML = '<div class="fh">' + (ok ? '✅ ' + pickOne(['Chính xác!', 'Giỏi quá!', 'Đúng rồi!', 'Tuyệt!']) : '❌ Chưa đúng') + '</div>' + (html || '') + '<button class="btn wide" type="button" id="fbNext">' + (label || 'Tiếp tục ▶') + '</button>';
          $$('[data-say]', fb).forEach(function (b) { b.addEventListener('click', function () { speak(b.dataset.say, b.dataset.who || 'n', b); }); });
          $('#fbNext').addEventListener('click', function () { fb.className = 'fb'; stopVoice(); res(); }, { once: true });
        });
      },
      sayBtn: function (t, who) { return '<button class="spk sm" type="button" data-say="' + esc(t) + '" data-who="' + (who || 'n') + '" aria-label="Nghe">🔊</button>'; },
      mcq: function (o) { return mcq(api, o); },
      finish: function (ok, total) { if (my === session) finish(c, i, ok, total); }
    };
    var run = window.HT_GAMES && window.HT_GAMES[c.game];
    if (!run) { stage.innerHTML = '<div class="empty"><i>🚧</i>Trò này đang chuẩn bị</div>'; return; }
    run(api);
  }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  // câu hỏi trắc nghiệm dùng chung
  function mcq(api, o) {
    return new Promise(function (res) {
      var st = api.stage, chosen = false;
      st.innerHTML = (o.prompt || '') + '<div class="opts ' + (o.grid ? 'g2' : '') + '" id="opts">' + o.choices.map(function (ch, k) { return '<button class="opt' + (o.center ? ' c' : '') + '" type="button" data-k="' + k + '"' + (window.HT_TEST && ch.ok ? ' data-ok="1"' : '') + '>' + ch.html + '</button>'; }).join('') + '</div>';
      $$('[data-say]', st).forEach(function (b) { b.addEventListener('click', function () { speak(b.dataset.say, b.dataset.who || 'n', b); }); });
      if (o.mount) o.mount(st);
      $$('.opt', st).forEach(function (b) {
        b.addEventListener('click', function () {
          if (chosen) return; chosen = true; api.stop();
          var k = +b.dataset.k, ok = !!o.choices[k].ok;
          $('#opts', st).classList.add('done');
          $$('.opt', st).forEach(function (x, j) { if (o.choices[j].ok) x.classList.add('ok'); else if (j === k) x.classList.add('no'); else x.classList.add('dim'); });
          api.sfx(ok ? 'ok' : 'no'); if (ok) api.add(10);
          if (o.onAnswer) o.onAnswer(ok);
          var html = typeof o.after === 'function' ? o.after(ok) : (o.after || '');
          if (o.quick) setTimeout(function () { res(ok); }, ok ? 650 : 1200);
          else setTimeout(function () { api.feedback(ok, html).then(function () { res(ok); }); }, ok ? 250 : 450);
        });
      });
    });
  }
  function finish(c, i, ok, total) {
    var r = total ? ok / total : 0, s = r >= .95 ? 3 : r >= .75 ? 2 : r >= .5 ? 1 : 0;
    var p = prog(), had = p.stars[c.id] || 0, first = s >= 1 && !p.stamp[c.id];
    if (s > had) p.stars[c.id] = s;
    if (first) { var d = new Date(); p.stamp[c.id] = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
    saveP(p);
    var nx = C[i + 1], canNext = i === p.at && s >= 1 && nx;
    var msg = s === 3 ? 'Xuất sắc!' : s === 2 ? 'Rất tốt!' : s === 1 ? 'Qua ga rồi!' : 'Cố thêm chút nữa nhé';
    var stampHtml = first ? '<div class="stamp new"><div><b>' + c.zh + '</b><small>' + p.stamp[c.id] + '</small></div></div><p>Đã đóng dấu vào hộ chiếu 🛂</p>' : '';
    $('#gstage').innerHTML = '<div class="card result fade"><div class="bigstars">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < s ? '' : 'off') + '">⭐</span>'; }).join('') + '</div><h2>' + msg + '</h2><p>Đúng ' + ok + '/' + total + (had > s ? ' · kỷ lục ' + had + ' ★' : '') + '</p>' + stampHtml +
      '<div class="acts">' + (canNext ? '<button class="btn gold wide" id="rNext" type="button">🚆 Lên tàu đến ' + nx.zh + ' · ' + esc(nx.vi) + '</button>' : '') +
      (!nx && s >= 1 && i === p.at ? '<a class="btn gold wide" href="#/ho-chieu">🎓 Nhận chứng nhận</a>' : '') +
      '<button class="btn ' + (canNext ? 'ghost' : '') + ' wide" id="rAgain" type="button">🔁 Chơi lại</button><a class="btn ghost wide" href="#/ga/' + c.id + '">Về ga ' + c.zh + '</a></div></div>';
    $('#gscene').style.display = 'none'; $('#gbar').style.width = '100%';
    sfx(s ? 'star' : 'no');
    $('#rAgain').addEventListener('click', function () { render(); });
    var rn = $('#rNext'); if (rn) rn.addEventListener('click', function () { location.hash = '#/'; setTimeout(travel, 350); });
  }

  /* ---------- hộ chiếu ---------- */
  function passView() {
    var p = prog(), n = Object.keys(p.stamp).length, tot = 0; for (var k in p.stars) tot += p.stars[k];
    var name = window.BM_SYNC && BM_SYNC.state().auth ? BM_SYNC.state().name : '';
    var done = (p.stars.hekou || 0) >= 1;
    view.innerHTML = '<div class="fade"><div class="pass"><div class="em">旅</div><div><b>Hộ chiếu ' + LV[S.lv][0] + '</b><small>' + n + '/13 con dấu · ' + tot + '/39 ★' + (name ? ' · ' + esc(name) : '') + '</small></div></div>' +
      (done ? '<div class="cert"><div style="font-size:40px">🎓</div><b>Hoàn thành hành trình Hoa Hạ</b><div class="zh" style="font-size:20px;margin:6px 0">' + rb('一路顺风') + '</div><small>Chúc thượng lộ bình an · ' + LV[S.lv][0] + ' (' + LV[S.lv][1] + ')</small>' + (S.lv < 3 ? '<div style="margin-top:12px"><button class="btn" id="upLv" type="button">Đi tiếp trình độ ' + LV[S.lv + 1][0] + '</button></div>' : '') + '</div>' : '') +
      '<div class="stamps">' + C.map(function (c, i) {
        var d = p.stamp[c.id];
        return '<a class="sp ' + (d ? '' : 'lock') + '" href="' + (i <= p.at ? '#/ga/' + c.id : '#/ho-chieu') + '"><div class="stamp" style="transform:rotate(' + (d ? ((i * 37) % 24 - 12) : 0) + 'deg)"><div><b>' + c.zh + '</b><small>' + (d || 'chưa đến') + '</small></div></div><small>' + esc(c.vi) + '<br>' + stars(p.stars[c.id] || 0) + '</small></a>';
      }).join('') + '</div></div>';
    var u = $('#upLv'); if (u) u.addEventListener('click', function () { S.lv++; saveS(); location.hash = '#/'; render(); });
  }

  /* ---------- sổ tay + ôn ---------- */
  var nbTab = 'w';
  function nbView() {
    var n = nb(), t = today(), keys = Object.keys(n), due = keys.filter(function (k) { return n[k].d <= t; });
    var list = keys.filter(function (k) { return n[k].t === nbTab; }).sort(function (a, b) { return (n[b].a || 0) - (n[a].a || 0); });
    view.innerHTML = '<div class="fade"><div class="nbtop"><div class="card"><b>' + keys.length + '</b><small>từ & câu đã gặp</small></div><div class="card"><b>' + due.length + '</b><small>cần ôn hôm nay</small></div></div>' +
      (due.length ? '<a class="btn wide gold" href="#/on">🧠 Ôn hôm nay (' + Math.min(due.length, 20) + ' thẻ)</a>' : '<p class="hint">' + (keys.length ? '✅ Hôm nay ôn xong rồi' : '') + '</p>') +
      '<div class="tabs2" style="margin-top:14px"><button type="button" data-t="w" class="' + (nbTab === 'w' ? 'on' : '') + '">Từ</button><button type="button" data-t="s" class="' + (nbTab === 's' ? 'on' : '') + '">Câu</button></div>' +
      (list.length ? '<div class="card nbl">' + list.map(function (k) { var e = n[k]; return '<div class="nbi"><div class="tx"><div class="zh">' + rb(k) + '</div><small>' + esc(e.v) + '</small></div><span class="box">' + ['Mới', 'Nhớ 1', 'Nhớ 2', 'Nhớ 3', 'Nhớ 4', 'Thuộc'][Math.min(e.b, 5)] + '</span><button class="spk sm" type="button" data-say="' + esc(k) + '">🔊</button></div>'; }).join('') + '</div>'
        : '<div class="empty"><i>📒</i>Chơi trò ở mỗi ga và xem địa danh,<br>từ và câu sẽ tự vào đây</div>') + '</div>';
    $$('.tabs2 button', view).forEach(function (b) { b.addEventListener('click', function () { nbTab = b.dataset.t; nbView(); }); });
    $$('[data-say]', view).forEach(function (b) { b.addEventListener('click', function () { speak(b.dataset.say, 'n', b); }); });
  }
  var GAP = [1, 2, 4, 7, 15, 30];
  function reviewView() {
    var n = nb(), t = today(), q = shuffle(Object.keys(n).filter(function (k) { return n[k].d <= t; })).slice(0, 20), done = 0, total = q.length, again = {};
    if (!total) { location.replace('#/so-tay'); return; }
    function show() {
      if (!q.length) { view.innerHTML = '<div class="fade card result"><div style="font-size:54px">🎉</div><h2>Ôn xong ' + total + ' thẻ</h2><p>Mai quay lại ôn tiếp để nhớ lâu</p><div class="acts"><a class="btn wide" href="#/so-tay">Về sổ tay</a><a class="btn ghost wide" href="#/">Về bản đồ</a></div></div>'; sfx('star'); applyUI(); return; }
      var k = q[0], e = n[k];
      view.innerHTML = '<div class="fade"><div class="g-top"><a class="x" href="#/so-tay" style="display:grid;place-items:center">✕</a><div class="tt"><b>🧠 Ôn hôm nay</b><small>' + done + '/' + total + '</small><div class="bar"><i style="width:' + Math.round(done / total * 100) + '%"></i></div></div></div>' +
        '<div class="flash"><div class="zh">' + esc(k) + '</div><div class="ans" id="fa" hidden><span class="zh" style="font-size:16px;color:var(--sub)">' + esc(pyOf(k)) + '</span><b>' + esc(e.v) + '</b></div><button class="spk" type="button" id="fs">🔊</button></div>' +
        '<div id="fbtn"><button class="btn wide" type="button" id="flip">Lật thẻ</button></div></div>';
      $('#fs').addEventListener('click', function () { speak(k, 'n', this); });
      $('#flip').addEventListener('click', function () {
        $('#fa').hidden = false; speak(k, 'n', $('#fs'));
        $('#fbtn').innerHTML = '<div class="fl-acts"><button class="btn ghost" type="button" id="no">😵 Chưa nhớ</button><button class="btn" type="button" id="yes">😊 Nhớ rồi</button></div>';
        $('#no').addEventListener('click', function () { n = nb(); n[k].b = 0; n[k].d = t + 1; save('ht.nb', n); q.shift(); if (!again[k]) { again[k] = 1; q.push(k); total++; } done++; show(); });
        $('#yes').addEventListener('click', function () { n = nb(); var b = Math.min((n[k].b || 0), GAP.length - 1); n[k].d = t + GAP[b]; n[k].b = b + 1; save('ht.nb', n); q.shift(); done++; sfx('tap'); show(); });
      });
    }
    show();
  }

  window.HT_APP = { render: render, travel: travel, prog: prog, note: note };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(render, 0); }); else setTimeout(render, 0);
})();
