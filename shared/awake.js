/* Bánh Mì · giữ màn hình sáng khi đang nghe (dùng chung mọi trang, nav.js tự nạp)
   - Bất kỳ <audio>/<video>/new Audio() đang phát có tiếng, giọng đọc máy (speechSynthesis),
     hoặc trang tự báo BMAwake.hold(key, true/false) (vd. YouTube) => giữ màn hình sáng.
   - Dừng nghe => thả ra sau GRACE ms (để còn đọc/làm bài giữa các lần nghe).
   - Screen Wake Lock API; máy iPhone cũ / app ngoài màn hình chính iOS < 18.4 => video câm chạy lặp. */
(function () {
  var W = window, D = document;
  if (W.BMAwake) return;
  var GRACE = W.BM_AWAKE_GRACE || 120000;
  var media = new Set(), keys = {}, ttsOn = false, ttsTimer = 0;
  var lock = null, asking = false, relTimer = 0, want = false, vid = null, useVid = false;
  var nav = W.navigator, ua = nav.userAgent || '';
  var iOS = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  var standalone = nav.standalone === true || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches);
  function iosVer() { var m = ua.match(/OS (\d+)_(\d+)/) || ua.match(/Version\/(\d+)\.(\d+)/); return m ? +m[1] + (+m[2]) / 100 : 0; }
  // iOS app ngoài màn hình chính: Wake Lock chỉ chạy từ iOS 18.4 (WebKit bug 254545)
  if (!('wakeLock' in nav) || (iOS && standalone && iosVer() && iosVer() < 18.04)) useVid = true;

  function active() {
    if (ttsOn) return true;
    for (var k in keys) if (keys[k]) return true;
    var any = false;
    media.forEach(function (a) { if (!a.isConnected && a.paused) media.delete(a); else if (!a.paused && !a.ended && !a.muted) any = true; });
    return any;
  }
  function getLock() {
    if (useVid) return vidOn();
    if (lock || asking || D.visibilityState !== 'visible') return;
    asking = true;
    nav.wakeLock.request('screen').then(function (l) {
      asking = false;
      if (!want) { l.release().catch(function () {}); return; }
      lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; });
    }).catch(function () { asking = false; if (iOS && want) { useVid = true; vidOn(); } });
  }
  function dropLock() {
    if (lock) { var l = lock; lock = null; l.release().catch(function () {}); }
    if (vid && !vid.paused) vid.pause();
  }
  function vidOn() {
    if (!vid) {
      vid = D.createElement('video');
      vid.setAttribute('playsinline', ''); vid.setAttribute('webkit-playsinline', ''); vid.setAttribute('muted', '');
      vid.muted = true; vid.loop = true; vid.preload = 'auto'; vid.setAttribute('aria-hidden', 'true'); vid.tabIndex = -1;
      vid.__bmAwake = 1;
      vid.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';
      vid.src = 'data:video/mp4;base64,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';
      (D.body || D.documentElement).appendChild(vid);
    }
    if (vid.paused) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function update() {
    var on = active();
    if (on) {
      clearTimeout(relTimer); relTimer = 0;
      if (!want) { want = true; }
      getLock();
    } else if (want && !relTimer) {
      relTimer = setTimeout(function () { relTimer = 0; if (active()) return; want = false; dropLock(); }, GRACE);
    }
  }
  function watch(a) {
    if (!a || a.__bmAwake || media.has(a)) return;
    media.add(a);
    ['play', 'playing', 'pause', 'ended', 'emptied', 'abort', 'error'].forEach(function (ev) { a.addEventListener(ev, update); });
  }
  // phần tử trong trang (kể cả bấm nút ▶ có sẵn của trình phát)
  D.addEventListener('play', function (e) { var t = e.target; if (t && t.tagName && !t.__bmAwake) { watch(t); update(); } }, true);
  // new Audio() không gắn vào trang
  var MP = W.HTMLMediaElement && HTMLMediaElement.prototype, op = MP && MP.play;
  if (op) MP.play = function () { if (!this.__bmAwake) watch(this); var r = op.apply(this, arguments); setTimeout(update, 0); return r; };
  // giọng đọc máy
  var SS = W.speechSynthesis;
  if (SS && SS.speak) {
    var os = SS.speak;
    SS.speak = function () {
      var r = os.apply(SS, arguments);
      ttsOn = true; update();
      clearInterval(ttsTimer);
      ttsTimer = setInterval(function () { if (!SS.speaking && !SS.pending) { clearInterval(ttsTimer); ttsOn = false; update(); } }, 1000);
      return r;
    };
  }
  // màn hình tắt / đổi tab thì trình duyệt tự thả: quay lại thì xin lại
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible' && want) getLock(); });
  W.addEventListener('pageshow', function () { if (want) getLock(); });

  W.BMAwake = {
    hold: function (key, on) { keys[key] = !!on; update(); },
    _lost: function () { if (lock) lock.release().catch(function () {}); }, // thử: giả trình duyệt tự thả
    state: function () { return { want: want, active: active(), lock: !!lock, video: !!(vid && !vid.paused), useVid: useVid }; }
  };
})();
