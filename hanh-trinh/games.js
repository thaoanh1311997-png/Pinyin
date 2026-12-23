/* Hành Trình Hoa Hạ · 13 trò chơi của 13 ga */
(function () {
  'use strict';
  var G = {};
  function seq(api, items, one, done) { // chạy lần lượt từng câu
    var k = 0, ok = 0;
    (function next() {
      if (!api.alive()) return;
      api.prog(k, items.length);
      if (k >= items.length) return done ? done(ok, items.length) : api.finish(ok, items.length);
      Promise.resolve(one(items[k], k)).then(function (r) { if (r) ok++; k++; next(); });
    })();
  }
  function lane(api, n, icon) { api.lay.innerHTML = '<div class="lane">' + Array.apply(null, Array(n)).map(function () { return '<span>' + icon + '</span>'; }).join('') + '</div>'; }
  function laneOn(api, k) { var s = api.lay.querySelectorAll('.lane span')[k]; if (s) s.classList.add('on'); }
  function blankify(html) { return html.replace('＿', '<span class="blank">＿＿</span>'); }
  function nopyZh(t, api) { return '<span class="zh">' + api.esc(t) + '</span>'; }

  /* ---- câu hỏi dùng chung (cũng dùng cho Bài thi về nước) ---- */
  var Q = {};
  Q.hoithoai = function (api, q) {
    var ch = api.shuffle([{ html: api.rb(q[2]), ok: 1 }, { html: api.rb(q[4]) }, { html: api.rb(q[5]) }]);
    api.note(q[0], q[1], 's'); api.note(q[2], q[3], 's');
    return api.mcq({
      prompt: '<div class="prompt"><div class="who"><i>🧑‍✈️</i>Nhân viên nói</div><div class="line"><div class="s">' + api.rb(q[0]) + '</div>' + api.sayBtn(q[0], 'm') + '</div></div><div class="q" style="margin:2px 4px 0;color:var(--sub);font-weight:700;font-size:13px">Bạn đáp:</div>',
      choices: ch, mount: function () { api.speak(q[0], 'm', api.$('.spk', api.stage)); },
      after: '<div class="fx">' + api.rb(q[0]) + '</div><div class="fv">' + api.esc(q[1]) + '</div><div class="fx">👉 ' + api.rb(q[2]) + ' ' + api.sayBtn(q[2], 'f') + '</div><div class="fv">' + api.esc(q[3]) + '</div>'
    });
  };
  Q.truongthanh = function (api, q) {
    var full = q[0].replace('＿', q[1]);
    api.note(full, q[5], 's');
    return api.mcq({
      prompt: '<div class="prompt"><div class="q">Chọn từ điền vào chỗ trống</div><div class="line"><div class="s">' + blankify(api.rb(q[0])) + '</div></div></div>',
      choices: api.shuffle([1, 2, 3, 4]).map(function (j) { return { html: api.rb(q[j]), ok: j === 1 }; }), grid: true, center: true,
      after: '<div class="fx">' + api.rb(full) + ' ' + api.sayBtn(full) + '</div><div class="fv">' + api.esc(q[5]) + '</div><div class="why">💡 ' + api.esc(q[6]) + '</div>'
    });
  };
  Q.binhma = function (api, q) {
    var ph = '一' + q[3] + q[0];
    api.note(ph, 'một ' + q[2], 'w');
    return api.mcq({
      prompt: '<div class="prompt" style="text-align:center"><div style="font-size:64px;line-height:1.1">' + q[1] + '</div><div class="s zh" style="font-size:30px;line-height:2">' + api.rb('一') + '<span class="blank">＿＿</span>' + api.rb(q[0]) + '</div><div style="color:var(--sub);font-weight:600">một … ' + api.esc(q[2]) + '</div></div>',
      choices: api.shuffle([3, 4, 5, 6]).map(function (j) { return { html: api.rb(q[j]), ok: j === 3 }; }), grid: true, center: true,
      after: '<div class="fx">' + api.rb(ph) + ' ' + api.sayBtn(ph) + '</div><div class="fv">một ' + api.esc(q[2]) + '</div>'
    });
  };
  Q.gautruc = function (api, set) {
    var t = set[Math.floor(Math.random() * set.length)];
    set.forEach(function (w) { api.note(w, api.gloss[w], 'w'); });
    return api.mcq({
      prompt: '<div class="bigspk">' + api.sayBtn(t).replace('spk sm', 'spk') + '<small>Gấu trúc nghe thấy từ nào?</small></div>',
      choices: api.shuffle(set).map(function (w) { return { html: '<span class="zh" style="font-size:30px;display:block;line-height:1.3">' + api.esc(w) + '</span><small>' + api.esc(api.py(w)) + '</small>', ok: w === t }; }), grid: set.length === 4, center: true,
      mount: function (st) { api.speak(t, 'n', api.$('.spk', st)); },
      after: set.map(function (w) { return '<div class="fx" style="display:flex;align-items:center;gap:8px">' + (w === t ? '👉 ' : '') + api.rb(w) + ' ' + api.sayBtn(w) + ' <small style="font-family:var(--ui);color:var(--sub);font-size:14px">' + api.esc(api.gloss[w]) + '</small></div>'; }).join('')
    });
  };

  /* 1 · Hữu Nghị Quan */
  G.hoithoai = function (api) { lane(api, 8, '🛂'); seq(api, api.pick(api.D.hoithoai[api.lv], 8), function (q, k) { return Q.hoithoai(api, q).then(function (ok) { if (ok) laneOn(api, k); return ok; }); }); };

  /* 2 · Nam Ninh: nghe gọi món */
  G.goimon = function (api) {
    var M = api.D.menu, names = Object.keys(M);
    lane(api, 8, '🍜');
    seq(api, api.pick(api.D.goimon[api.lv], 8), function (q, k) {
      var opts = [q[2]]; if (q[3]) opts.push(q[3]);
      api.shuffle(names).forEach(function (n) { if (opts.length < 4 && opts.indexOf(n) < 0) opts.push(n); });
      api.note(q[0], q[1], 's');
      return api.mcq({
        prompt: '<div class="bigspk">' + api.sayBtn(q[0], 'f').replace('spk sm', 'spk') + '<small>Khách gọi món gì?</small><button class="peek" type="button" id="peek">👁 Xem chữ</button><div id="peekT" class="zh" style="font-size:19px;line-height:1.9;text-align:center" hidden>' + api.rb(q[0]) + '</div></div>',
        choices: api.shuffle(opts).map(function (n) { return { html: '<span class="em">' + M[n][0] + '</span>' + api.rb(n) + (api.lv === 1 ? '<small>' + api.esc(M[n][1]) + '</small>' : ''), ok: n === q[2] }; }), grid: true, center: true,
        mount: function (st) { api.speak(q[0], 'f', api.$('.spk', st)); api.$('#peek', st).addEventListener('click', function () { api.$('#peekT', st).hidden = false; this.hidden = true; }); },
        after: '<div class="fx">' + api.rb(q[0]) + ' ' + api.sayBtn(q[0], 'f') + '</div><div class="fv">' + api.esc(q[1]) + '</div><div class="fx">👉 ' + M[q[2]][0] + ' ' + api.rb(q[2]) + ' <small style="font-family:var(--ui);color:var(--sub);font-size:14px">' + api.esc(M[q[2]][1]) + '</small></div>',
        onAnswer: function (ok) { if (ok) laneOn(api, k); }
      });
    });
  };

  /* 3 · Quảng Châu: lật thẻ ghép đôi */
  G.diemtam = function (api) {
    var ws = api.pick(api.D.diemtam[api.lv], 6), cards = [], up = [], got = 0, miss = 0, lock = false;
    ws.forEach(function (w, i) { cards.push({ i: i, zh: 1 }, { i: i, zh: 0 }); api.note(w[0], w[1], 'w'); });
    cards = api.shuffle(cards);
    lane(api, 6, '🥟');
    api.stage.innerHTML = '<div class="prompt" style="padding:10px 14px"><div class="q" style="margin:0">Lật 2 thẻ: chữ Hán + nghĩa đúng là ăn được 🥟 · <span id="miss">lật sai: 0</span></div></div><div class="memo">' +
      cards.map(function (c, k) { var w = ws[c.i]; return '<button class="mc" type="button" data-k="' + k + '" data-pair="' + (window.HT_TEST ? c.i : '') + '"><div class="in"><div class="f">🥢</div><div class="b">' + (c.zh ? '<span class="zh">' + api.rb(w[0]) + '</span>' : '<span class="vi">' + api.esc(w[1]) + '</span>') + '</div></div></button>'; }).join('') + '</div>';
    api.$$('.mc', api.stage).forEach(function (b) {
      b.addEventListener('click', function () {
        if (lock || b.classList.contains('up') || b.classList.contains('got')) return;
        var c = cards[+b.dataset.k]; b.classList.add('up'); up.push([b, c]); api.sfx('tap');
        if (c.zh) api.speak(ws[c.i][0]);
        if (up.length < 2) return;
        var a = up[0], z = up[1]; up = [];
        if (a[1].i === z[1].i) {
          a[0].classList.add('got'); z[0].classList.add('got'); got++; api.add(10); api.sfx('ok'); laneOn(api, got - 1); api.prog(got, 6);
          if (got === 6) { var ok = miss <= 6 ? 6 : miss <= 8 ? 5 : miss <= 10 ? 4 : miss <= 13 ? 3 : 2; setTimeout(function () { api.finish(ok, 6); }, 900); }
        } else {
          miss++; lock = true; api.$('#miss').textContent = 'lật sai: ' + miss;
          a[0].classList.add('bad'); z[0].classList.add('bad');
          setTimeout(function () { a[0].classList.remove('up', 'bad'); z[0].classList.remove('up', 'bad'); lock = false; }, 900);
        }
      });
    });
  };

  /* 4 · Hàng Châu: hái trà */
  var LEAF = '<svg viewBox="0 0 100 110"><path d="M50 4 C86 22 96 62 74 92 C64 104 36 104 26 92 C4 62 14 22 50 4Z" fill="#4E9A57"/><path d="M50 4 C86 22 96 62 74 92 C64 104 36 104 26 92 C4 62 14 22 50 4Z" fill="none" stroke="#2F6B3A" stroke-width="3"/><path d="M50 14 V100" stroke="#83C38A" stroke-width="3" opacity=".7"/></svg>';
  G.haicha = function (api) {
    var L3 = api.lv === 3, pool = api.D.haicha[api.lv], T = api.lv === 1 ? 15 : 12;
    lane(api, 8, '🍃');
    seq(api, api.pick(pool, 8), function (t, k) {
      return new Promise(function (res) {
        var others = api.pick(pool.filter(function (x) { return x !== t; }), 5), all = api.shuffle([t].concat(others));
        var show = function (x) { return L3 ? x[1] : x[0]; };
        api.note(L3 ? t[0] : t[0], L3 ? t[2] + ' (= ' + t[1] + ')' : t[1], 'w');
        api.stage.innerHTML = '<div class="prompt" style="text-align:center"><div class="q">' + (L3 ? 'Hái lá có từ ĐỒNG NGHĨA với' : 'Hái lá có nghĩa là') + '</div><div style="font-size:' + (L3 ? 30 : 26) + 'px;font-weight:800;line-height:1.6" class="' + (L3 ? 'zh' : '') + '">' + (L3 ? api.rb(t[0]) : api.esc(t[1])) + '</div><div class="timer"><i id="tm"></i></div></div>' +
          '<div class="leaves">' + all.map(function (x, j) { return '<button class="leaf" type="button" data-j="' + j + '"' + (window.HT_TEST && x === t ? ' data-ok="1"' : '') + '>' + LEAF + '<span>' + api.rb(show(x)) + '</span></button>'; }).join('') + '</div>';
        var done = false, t0 = Date.now(), tm = api.$('#tm');
        var iv = setInterval(function () { if (!api.alive()) return clearInterval(iv); var r = 1 - (Date.now() - t0) / (T * 1000); tm.style.width = Math.max(0, r * 100) + '%'; if (r <= 0) end(-1); }, 100);
        function end(j) {
          if (done) return; done = true; clearInterval(iv);
          var ok = j >= 0 && all[j] === t;
          api.$$('.leaf', api.stage).forEach(function (b, x) { if (all[x] === t) b.classList.add('ok'); else if (x === j) b.classList.add('no'); else b.classList.add('dim'); });
          api.sfx(ok ? 'ok' : 'no'); if (ok) { api.add(10); laneOn(api, k); }
          api.speak(show(t));
          var why = L3 ? t[0] + ' = ' + t[1] + ' · ' + t[2] : t[0] + ' · ' + t[1];
          setTimeout(function () { if (ok) res(true); else api.feedback(false, '<div class="fx">' + api.rb(L3 ? t[0] : t[0]) + (L3 ? ' = ' + api.rb(t[1]) : '') + ' ' + api.sayBtn(show(t)) + '</div><div class="fv">' + api.esc(L3 ? t[2] : t[1]) + (j < 0 ? ' · ⏰ hết giờ' : '') + '</div>').then(function () { res(false); }); }, ok ? 800 : 700);
          void why;
        }
        api.$$('.leaf', api.stage).forEach(function (b) { b.addEventListener('click', function () { end(+b.dataset.j); }); });
      });
    });
  };

  /* 5 · Thượng Hải: tàu điện ngầm */
  G.metro = function (api) {
    var line = api.D.metroLine, xf = api.D.metroXfer, lv = api.lv, trips = [];
    var clues = api.pick(api.D.metroClue, 5);
    for (var n = 0; n < 5; n++) {
      var tg, dir, d, s;
      if (lv === 3) tg = line.findIndex(function (x) { return x[0] === clues[n][2]; }); else tg = Math.floor(Math.random() * line.length);
      do { dir = Math.random() < .5 ? 1 : -1; d = 2 + Math.floor(Math.random() * 3); s = tg - dir * d; } while (s < 0 || s >= line.length);
      trips.push({ tg: tg, s: s, dir: dir, clue: clues[n] });
    }
    lane(api, 5, '🚇');
    seq(api, trips, function (tr, k) {
      return new Promise(function (res) {
        var cur = tr.s, T = line[tr.tg], fin = false;
        var goal = lv === 1 ? '<span class="zh">' + api.rb(T[0]) + '</span><small style="color:var(--sub);margin-left:8px">' + api.esc(T[1]) + '</small>'
          : lv === 2 ? '<span class="zh">' + api.esc(T[0]) + '</span>'
            : '<span class="zh" style="font-size:19px;line-height:1.9">' + api.rb(tr.clue[0]) + '</span>' + api.sayBtn(tr.clue[0], 'm');
        api.stage.innerHTML = '<div class="goal"><span style="font-size:24px">🎯</span><div style="flex:1">' + (lv === 3 ? '<div style="font-size:12px;color:var(--sub);font-weight:700">Hành khách cần xuống ga nào?</div>' : '<div style="font-size:12px;color:var(--sub);font-weight:700">Xuống ở ga</div>') + goal + '</div></div>' +
          '<div class="metro"><div class="disp"><span class="l2">2号线</span><div class="nx" id="nx"></div></div><div class="line2" id="ln">' +
          line.map(function (x, j) { return '<div class="s' + (lv > 1 ? ' hid' : '') + (j === tr.tg && lv === 1 ? ' tg' : '') + '" data-j="' + j + '"><i></i><b>' + (lv === 1 ? api.esc(x[0]) : '· · ·') + '</b></div>'; }).join('') + '</div></div>' +
          '<div class="doors" id="doors"></div>';
        api.$$('[data-say]', api.stage).forEach(function (b) { b.addEventListener('click', function () { api.speak(b.dataset.say, b.dataset.who, b); }); });
        function mark() { api.$$('#ln .s', api.stage).forEach(function (e, j) { e.classList.toggle('here', j === cur); }); if (window.HT_TEST) { api.stage.dataset.cur = cur; api.stage.dataset.tg = tr.tg; } }
        function result(ok, why) {
          if (fin) return; fin = true; api.sfx(ok ? 'ok' : 'no'); if (ok) { api.add(10); laneOn(api, k); }
          api.feedback(ok, '<div class="fx">' + api.rb(T[0]) + ' ' + api.sayBtn(T[0], 'f') + '</div><div class="fv">' + api.esc(T[1]) + (why ? ' · ' + why : '') + '</div>' + (lv === 3 ? '<div class="fx" style="font-size:16px">' + api.rb(tr.clue[0]) + '</div><div class="fv">' + api.esc(tr.clue[1]) + '</div>' : '')).then(function () { res(ok); });
          api.note(T[0], T[1], 'w'); if (lv === 3) api.note(tr.clue[0], tr.clue[1], 's');
        }
        function hop() {
          if (!api.alive() || fin) return;
          var nx = cur + tr.dir;
          if (nx < 0 || nx >= line.length) return result(false, 'tàu đã đến ga cuối');
          var name = line[nx][0], ann = '下一站，' + name + (lv === 3 && xf[name] ? '，' + xf[name] : '') + '。';
          api.$('#nx').innerHTML = '<small>下一站 · Ga tiếp theo</small>' + (lv === 1 ? api.rb(name) : lv === 2 ? api.esc(name) : '🔊 …');
          api.$('#doors').innerHTML = '<button class="btn ghost" type="button" disabled>🚆 Tàu đang chạy…</button>';
          api.speak(ann, 'f').then(function () {
            if (!api.alive() || fin) return;
            setTimeout(function () {
              cur = nx; mark();
              api.$('#nx').innerHTML = '<small>到了 · Đã đến ga</small>' + (lv === 1 ? api.rb(name) : lv === 2 ? api.esc(name) : '🔊 …');
              api.speak(name + '到了。', 'f');
              api.$('#doors').innerHTML = '<button class="btn gold" type="button" id="dOut">🚪 Xuống tàu</button><button class="btn ghost" type="button" id="dStay">Ở lại ▶</button>';
              api.$('#dOut').addEventListener('click', function () { api.stop(); result(cur === tr.tg, cur === tr.tg ? '' : 'bạn xuống ở ' + line[cur][0] + ' (' + line[cur][1] + ')'); });
              api.$('#dStay').addEventListener('click', function () { api.stop(); if (cur === tr.tg) return result(false, 'lỡ ga rồi'); hop(); });
            }, 500);
          });
        }
        mark();
        api.$('#doors').innerHTML = '<button class="btn wide" type="button" id="dGo">🚆 Lên tàu</button>';
        api.$('#dGo').addEventListener('click', function () { api.sfx('tap'); hop(); });
        if (lv === 3) api.speak(tr.clue[0], 'm');
      });
    });
  };

  /* 6 · Bắc Kinh: Trường Thành */
  G.truongthanh = function (api) { lane(api, 8, '🏯'); seq(api, api.pick(api.D.truongthanh[api.lv], 8), function (q, k) { return Q.truongthanh(api, q).then(function (ok) { if (ok) laneOn(api, k); return ok; }); }); };
  /* 7 · Tây An: lượng từ */
  G.binhma = function (api) { lane(api, 8, '🗿'); seq(api, api.pick(api.D.binhma[api.lv], 8), function (q, k) { return Q.binhma(api, q).then(function (ok) { if (ok) laneOn(api, k); return ok; }); }); };
  /* 8 · Thành Đô: nghe chọn chữ */
  G.gautruc = function (api) { lane(api, 8, '🎋'); seq(api, api.pick(api.D.gautruc[api.lv], 8), function (q, k) { return Q.gautruc(api, q).then(function (ok) { if (ok) laneOn(api, k); return ok; }); }); };

  /* 9 · Trùng Khánh: lẩu phân loại */
  G.lau = function (api) {
    var set = api.pick(api.D.lau[api.lv], 1)[0], L = set[0], R = set[1];
    var words = api.shuffle(api.pick(set[2], 4).map(function (w) { return [w, 0]; }).concat(api.pick(set[3], 4).map(function (w) { return [w, 1]; })));
    lane(api, 8, '🌶️');
    api.stage.innerHTML = '<div class="prompt" style="padding:10px 14px"><div class="q" style="margin:0">Thả mỗi từ vào đúng nồi lẩu</div></div><div class="word" id="wd"></div>' +
      '<div class="pots"><button class="pot l" type="button" data-p="0"><span class="ic2">🍲</span><b>' + api.rb(L[0]) + '</b><small>' + api.esc(L[1]) + '</small></button><button class="pot r" type="button" data-p="1"><span class="ic2">🥘</span><b>' + api.rb(R[0]) + '</b><small>' + api.esc(R[1]) + '</small></button></div><div id="lres" class="fv" style="text-align:center;min-height:2.6em"></div>';
    var k = 0, ok = 0, busy = false, wd = api.$('#wd');
    function show() { api.prog(k, 8); if (k >= words.length) return setTimeout(function () { api.finish(ok, 8); }, 500); wd.className = 'word'; wd.innerHTML = api.rb(words[k][0]); if (window.HT_TEST) wd.dataset.p = words[k][1]; api.speak(words[k][0]); busy = false; }
    api.$$('.pot', api.stage).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy || k >= words.length) return; busy = true;
        var w = words[k], p = +b.dataset.p, good = p === w[1];
        api.note(w[0], api.gloss[w[0]], 'w');
        wd.className = 'word ' + (w[1] ? 'go-r' : 'go-l');
        api.sfx(good ? 'ok' : 'no'); if (good) { ok++; api.add(10); laneOn(api, k); b.classList.add('ok'); setTimeout(function () { b.classList.remove('ok'); }, 500); }
        api.$('#lres').innerHTML = (good ? '✅ ' : '❌ thuộc nồi <b>' + api.esc((w[1] ? R : L)[1]) + '</b> · ') + '<span class="zh">' + api.esc(w[0]) + '</span> ' + api.esc(api.py(w[0])) + ' = ' + api.esc(api.gloss[w[0]]);
        k++; setTimeout(show, good ? 700 : 1600);
      });
    });
    show();
  };

  /* 10 · Trương Gia Giới: đọc hiểu */
  G.docHieu = function (api) {
    lane(api, 6, '🚡');
    seq(api, api.pick(api.D.docHieu[api.lv], 6), function (q, k) {
      api.note(q[2], q[3], 's');
      return api.mcq({
        prompt: '<div class="prompt"><div class="q">📖 Đọc đoạn văn ' + api.sayBtn(q[0]).replace('spk sm', 'spk sm" style="display:inline-grid;vertical-align:middle;margin-left:6px') + '</div><div class="passage">' + api.rb(q[0]) + '</div></div><div class="prompt"><div class="q">❓ Câu hỏi</div><div class="line"><div class="s" style="font-size:20px">' + api.rb(q[2]) + '</div></div></div>',
        choices: api.shuffle([4, 5, 6, 7]).map(function (j) { return { html: api.rb(q[j]), ok: j === 4 }; }),
        after: '<div class="fx">👉 ' + api.rb(q[4]) + '</div><div class="fv"><b>Câu hỏi:</b> ' + api.esc(q[3]) + '</div><div class="why">📖 ' + api.esc(q[1]) + '</div>',
        onAnswer: function (ok) { if (ok) laneOn(api, k); }
      });
    });
  };

  /* 11 · Quế Lâm: thanh điệu */
  var MK = ['\u0304', '\u0301', '\u030c', '\u0300'];
  function toneOf(s) { var m = s.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/); return m ? MK.indexOf(m[0]) + 1 : 5; }
  function setTone(s, t) {
    var b = s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC');
    if (t === 5) return b;
    var i = b.search(/[ae]/); if (i < 0) i = b.indexOf('ou'); if (i < 0) { var m = b.match(/[iouü](?!.*[iouü])/); i = m ? m.index : -1; }
    if (i < 0) return b;
    return (b.slice(0, i + 1) + MK[t - 1]).normalize('NFC') + b.slice(i + 1);
  }
  G.thanhdieu = function (api) {
    var pos = 0;
    api.lay.innerHTML = '<div class="mover" id="raft" style="left:4%">🛶</div>';
    seq(api, api.pick(api.D.thanhdieu[api.lv], 8), function (w, k) {
      var syl = api.py(w).split(' '), right = syl.join(' '), set = {}; set[right] = 1;
      var opts = [right], guard = 0;
      while (opts.length < 4 && guard++ < 60) {
        var j = Math.floor(Math.random() * syl.length), t0 = toneOf(syl[j]), nt = 1 + Math.floor(Math.random() * 4); if (nt === t0) continue;
        var c = syl.slice(); c[j] = setTone(c[j], nt); var s = c.join(' ');
        if (!set[s]) { set[s] = 1; opts.push(s); }
      }
      api.note(w, api.gloss[w], 'w');
      return api.mcq({
        prompt: '<div class="bigspk"><div class="zh" style="font-size:44px;font-weight:700;line-height:1.3">' + api.esc(w) + '</div>' + api.sayBtn(w).replace('spk sm', 'spk') + '<small>Nghe và chọn đúng thanh điệu</small></div>',
        choices: api.shuffle(opts).map(function (s) { return { html: '<span style="font-family:var(--ui);font-size:22px;font-weight:600">' + api.esc(s) + '</span>', ok: s === right }; }), grid: true, center: true,
        mount: function (st) { api.speak(w, 'n', api.$('.spk', st)); },
        after: '<div class="fx">' + api.esc(w) + ' · <b style="font-family:var(--ui)">' + api.esc(right) + '</b> ' + api.sayBtn(w) + '</div><div class="fv">' + api.esc(api.gloss[w]) + '</div>',
        onAnswer: function (ok) { if (ok) { pos++; var r = api.$('#raft'); if (r) r.style.left = (4 + pos * 10.5) + '%'; } }
      });
    });
  };

  /* 12 · Côn Minh: xếp câu */
  G.thachlam = function (api) {
    lane(api, 6, '🪨');
    seq(api, api.pick(api.D.thachlam[api.lv], 6), function (q, k) {
      return new Promise(function (res) {
        var parts = q[0], full = api.D.thachlamFull[parts.join('')], order = [], idx;
        do { idx = api.shuffle(parts.map(function (_, i) { return i; })); } while (idx.join() === parts.map(function (_, i) { return i; }).join());
        api.note(full, q[1], 's');
        api.stage.innerHTML = '<div class="prompt"><div class="q">Xếp đá thành câu có nghĩa</div><div style="font-size:18px;font-weight:700">' + api.esc(q[1]) + '</div></div><div class="slot" id="slot"></div><div class="pool" id="pool"></div><button class="btn wide" id="chk" type="button" disabled>Kiểm tra</button>';
        function draw() {
          api.$('#slot').innerHTML = order.map(function (i, x) { return '<button class="stone" type="button" data-x="' + x + '">' + api.rb(parts[i]) + '</button>'; }).join('');
          api.$('#pool').innerHTML = idx.filter(function (i) { return order.indexOf(i) < 0; }).map(function (i) { return '<button class="stone" type="button" data-i="' + i + '">' + api.rb(parts[i]) + '</button>'; }).join('');
          api.$('#chk').disabled = order.length !== parts.length;
          api.$$('#slot .stone').forEach(function (b) { b.addEventListener('click', function () { order.splice(+b.dataset.x, 1); api.sfx('tap'); draw(); }); });
          api.$$('#pool .stone').forEach(function (b) { b.addEventListener('click', function () { order.push(+b.dataset.i); api.sfx('tap'); draw(); }); });
        }
        draw();
        api.$('#chk').addEventListener('click', function () {
          var got = order.join(), ok = got === parts.map(function (_, i) { return i; }).join() || (q[2] || []).some(function (a) { return a.join() === got; });
          api.sfx(ok ? 'ok' : 'no'); if (ok) { api.add(10); laneOn(api, k); }
          api.speak(full);
          api.feedback(ok, (ok ? '' : '<div class="fv">Câu đúng:</div>') + '<div class="fx">' + api.rb(full) + ' ' + api.sayBtn(full) + '</div><div class="fv">' + api.esc(q[1]) + '</div>').then(function () { res(ok); });
        });
      });
    });
  };

  /* 13 · Hà Khẩu: bài thi về nước (tổng ôn) */
  G.tongon = function (api) {
    var D = api.D, lv = api.lv;
    var qs = [].concat(
      api.pick(D.hoithoai[lv], 3).map(function (q) { return ['hoithoai', q]; }),
      api.pick(D.truongthanh[lv], 3).map(function (q) { return ['truongthanh', q]; }),
      api.pick(D.binhma[lv], 2).map(function (q) { return ['binhma', q]; }),
      api.pick(D.gautruc[lv], 2).map(function (q) { return ['gautruc', q]; }));
    lane(api, 10, '🎓');
    seq(api, api.shuffle(qs), function (x, k) { return Q[x[0]](api, x[1]).then(function (ok) { if (ok) laneOn(api, k); return ok; }); });
  };

  window.HT_GAMES = G;
  window.HT_TONE = { setTone: setTone, toneOf: toneOf };
})();
