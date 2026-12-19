/* Bánh Mì · thanh chuyển mục dùng chung cho mọi trang (đặt ngay sau thẻ <body>) */
(function () {
  if (window.__BM_NAV) return; window.__BM_NAV = 1;
  var me = document.currentScript;
  var BASE = new URL('../', me ? me.src : location.href).href; // gốc trang web (…/Pinyin/)
  var SECS = [
    { id: 'home', path: '', name: 'Trang chủ', short: 'Trang chủ', emo: '🏠', c: '#F08A24', c2: '#FFC861', d: 'Về nhà Bánh Mì' },
    { id: 'video', path: 'video/', name: 'Học qua video', short: 'Video', emo: '🎬', c: '#12A66A', c2: '#5CD6A0', d: 'Xem video, nói theo, nghe chép' },
    { id: 'trasua', path: 'trasua/', name: 'Đọc báo & HSK', short: 'Báo · HSK', emo: '🧋', c: '#E8577E', c2: '#FF9DB5', d: 'Tin mỗi ngày, phòng thi HSK, từ vựng' },
    { id: 'onthi', path: 'on-thi/', name: 'Ôn thi trên lớp', short: 'Ôn thi', emo: '📝', c: '#F2643F', c2: '#FFAE8A', d: 'Ra đề, chấm điểm, tài liệu ôn' },
    { id: 'vo', path: 'vo/', name: 'Vở tập viết', short: 'Tập viết', emo: '✍️', c: '#7C5CDB', c2: '#B39DFF', d: 'Tạo vở ô chữ, in hoặc viết trên iPad' },
    { id: 'game', path: 'game/', name: 'Mini game', short: 'Game', emo: '🎮', c: '#2F7BEA', c2: '#7FB6FF', d: 'Nối chữ, dạo phố, đoán chữ, ghép bộ thủ' },
    { id: 'soichu', path: 'tom-tat/', also: ['chu-han/'], name: 'Soi chữ - Tóm ý', short: 'Soi chữ', emo: '🔍', c: '#B4479C', c2: '#E98BD3', d: 'Tra cấu tạo chữ Hán, tóm tắt đoạn văn',
      tabs: [{ path: 'chu-han/', emo: '🔍', name: 'Soi chữ Hán' }, { path: 'tom-tat/', emo: '🪄', name: 'Tóm ý đoạn văn' }] },
    { id: 'sach', path: 'sach/', name: 'Tài liệu miễn phí', short: 'Tài liệu', emo: '📚', c: '#5E9A2B', c2: '#A9D86E', d: 'Đọc sách ngay trong web, đề HSK chính thức' },
    { id: 'pdf', path: 'pdf/', name: 'Đọc PDF có Pinyin', short: 'PDF', emo: '📄', c: '#1593A6', c2: '#6FD0DE', d: 'Mở giáo trình, hiện pinyin từng chữ' }
  ];
  var rel = location.href.indexOf(BASE) === 0 ? location.pathname.slice(new URL(BASE).pathname.length) : '';
  var cur = SECS[0];
  SECS.forEach(function (s) { if (s.path && [s.path].concat(s.also || []).some(function (p) { return rel.indexOf(p) === 0; })) cur = s; });
  if (/^index\.html$/.test(rel) || rel === '') cur = SECS[0];
  window.BM_SECTIONS = SECS; window.BM_BASE = BASE;

  /* ---------- mùa Giáng sinh (1/12 – 1/1): Bánh Mì đội nón Noel, dây đèn, tuyết rơi ở trang chủ; tắt được trong bảng chọn mục (bm.noel=off) ---------- */
  var NOEL = (function () { var d = new Date(), m = d.getMonth(), n = d.getDate(); return m === 11 || (m === 0 && n <= 1); })();
  function noelOn() { if (!NOEL) return false; try { return localStorage.getItem('bm.noel') !== 'off'; } catch (e) { return true; } }
  if (NOEL) document.documentElement.classList.toggle('bm-noel', noelOn());
  window.BM_NOEL = noelOn;
  window.BM_HAT = function (g) { return hat(g || 'bmHx'); };
  function hat(g) {
    return '<defs><linearGradient id="' + g + 'h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6B6B"/><stop offset="1" stop-color="#D32F3F"/></linearGradient></defs><g class="bm-hat">' +
      '<path d="M34 41C36 22 52 9 72 8c14-1 25 6 31 17-5-3-12-3-16 0-4 4-3 10-1 16z" fill="url(#' + g + 'h)" stroke="#9E2330" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M46 30c5-9 14-15 24-16" fill="none" stroke="#FFB3B3" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="104" cy="27" r="7.5" fill="#fff" stroke="#D9CFC6" stroke-width="2"/>' +
      '<rect x="28" y="35" width="64" height="13" rx="6.5" fill="#fff" stroke="#D9CFC6" stroke-width="2.2" transform="rotate(-4 60 41)"/>' +
      '<path d="M36 42.5h3M47 41.5h3M58 41h3M69 40h3M80 39h3" stroke="#E9E1D9" stroke-width="2.2" stroke-linecap="round" transform="rotate(-4 60 41)"/></g>';
  }
  var N = 0;
  function mascot() {
    var g = 'bmNG' + (++N);
    return '<svg class="bm-mascot" viewBox="0 0 120 112" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE6A8"/><stop offset=".5" stop-color="#F7BC62"/><stop offset="1" stop-color="#E29245"/></linearGradient></defs><ellipse cx="60" cy="104" rx="38" ry="4.5" fill="#000" opacity=".13"/><ellipse cx="44" cy="98" rx="7.5" ry="5" fill="#C9772F"/><ellipse cx="76" cy="98" rx="7.5" ry="5" fill="#C9772F"/><g class="bm-leaf"><path d="M58 40c-6-9-3-17 3-19 4 6 2 13-3 19z" fill="#34C27F"/><path d="M62 40c1-10 9-15 16-12-2 8-8 12-16 12z" fill="#22A565"/><path d="M57 41c-8-4-15-2-17 3 6 3 12 2 17-3z" fill="#2EB872"/></g><path d="M14 46C22 38 40 36 60 36s38 2 46 10c8 8 10 26 2 36-8 9-28 12-48 12S20 91 12 82C4 72 6 54 14 46z" fill="url(#' + g + ')" stroke="#B5671F" stroke-width="2.8" stroke-linejoin="round"/><path d="M26 44c-2 3-3 5-3 8M44 40l-4 9M84 40l4 9M98 44c2 3 3 5 3 8" stroke="#FFF1C9" stroke-width="3.4" stroke-linecap="round" opacity=".95"/><path d="M20 86c14 4 66 4 80 0" fill="none" stroke="#D08436" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><g class="bm-eye"><ellipse cx="46" cy="62" rx="6.4" ry="8" fill="#2A2730"/><ellipse cx="74" cy="62" rx="6.4" ry="8" fill="#2A2730"/><circle cx="48.3" cy="58.7" r="2.7" fill="#fff"/><circle cx="76.3" cy="58.7" r="2.7" fill="#fff"/><circle cx="44.3" cy="65.6" r="1.2" fill="#fff"/><circle cx="72.3" cy="65.6" r="1.2" fill="#fff"/></g><ellipse cx="33" cy="74" rx="7" ry="4.2" fill="#FF7F8A" opacity=".55"/><ellipse cx="87" cy="74" rx="7" ry="4.2" fill="#FF7F8A" opacity=".55"/><path d="M53.5 71.5q6.5 2 13 0q-1 9.5-6.5 9.5t-6.5-9.5z" fill="#9B2D2D" stroke="#2A2730" stroke-width="2.2" stroke-linejoin="round"/><path d="M56.3 77.6q3.7-2.8 7.4 0q-1 3-3.7 3t-3.7-3z" fill="#FF8C8C"/><ellipse cx="11" cy="76" rx="6" ry="8" fill="#F2AE5A" stroke="#B5671F" stroke-width="2.4" transform="rotate(-20 11 76)"/><g class="bm-arm"><ellipse cx="110" cy="54" rx="6" ry="9" fill="#F2AE5A" stroke="#B5671F" stroke-width="2.4" transform="rotate(30 110 54)"/></g>' + (NOEL ? hat(g) : '') + '</svg>';
  }
  window.BM_MASCOT = mascot;

  var css = '' +
    '#bm-nav,#bm-nav *,#bm-sheet,#bm-sheet *{box-sizing:border-box}' +
    '#bm-nav{position:relative;z-index:45;font-family:Nunito,"Baloo 2","Be Vietnam Pro",system-ui,-apple-system,sans-serif;background:linear-gradient(90deg,#FFF6E6,#FFEFF3 55%,#EAF8F1);border-bottom:1px solid rgba(181,103,31,.14);padding:env(safe-area-inset-top,0px) max(10px,env(safe-area-inset-right,0px)) 0 max(10px,env(safe-area-inset-left,0px))}' +
    '#bm-nav .bm-in{max-width:1180px;margin:0 auto;height:50px;display:flex;align-items:center;gap:8px}' +
    '#bm-nav a,#bm-nav button{-webkit-tap-highlight-color:transparent;font:inherit}' +
    '#bm-nav .bm-logo{display:flex;align-items:center;gap:6px;text-decoration:none;color:#5B3415;font-weight:900;font-size:19px;letter-spacing:-.2px;flex:none;padding:2px 6px 2px 0;border-radius:14px}' +
    '#bm-nav .bm-logo .bm-mascot{width:40px;height:38px;margin-top:2px;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}' +
    '#bm-nav .bm-logo:hover .bm-mascot,#bm-nav .bm-logo:active .bm-mascot{transform:rotate(-10deg) scale(1.12)}' +
    '#bm-nav .bm-logo span{background:linear-gradient(90deg,#C76A12,#E8577E);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '#bm-nav .bm-sp{flex:1}' +
    '#bm-nav .bm-pills{display:none;gap:4px;align-items:center}' +
    '#bm-nav .bm-pill{display:flex;align-items:center;gap:6px;height:36px;padding:0 13px;border-radius:999px;text-decoration:none;color:#5E4A3C;font-weight:800;font-size:14.5px;white-space:nowrap;transition:background .2s,transform .2s}' +
    '#bm-nav .bm-pill:hover{background:rgba(255,255,255,.75);transform:translateY(-1px)}' +
    '#bm-nav .bm-pill.on{background:var(--bmc);color:#fff;box-shadow:0 4px 12px -4px var(--bmc)}' +
    '#bm-nav .bm-pill i{font-style:normal;font-size:17px;line-height:1}' +
    '#bm-nav .bm-chip{display:flex;align-items:center;gap:6px;height:38px;padding:0 10px 0 12px;border-radius:999px;border:0;background:#fff;color:var(--bmc);font-weight:900;font-size:14.5px;box-shadow:0 2px 0 rgba(0,0,0,.06),0 4px 14px -6px var(--bmc);cursor:pointer;max-width:calc(100vw - 214px);white-space:nowrap;transition:transform .15s}' +
    '#bm-nav .bm-chip:active{transform:scale(.94)}' +
    '#bm-nav .bm-chip i{font-style:normal;font-size:18px;line-height:1}' +
    '#bm-nav .bm-chip span{overflow:hidden;text-overflow:ellipsis}' +
    '#bm-nav .bm-chip b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--bmc);color:#fff;font-size:11px;margin-left:2px}' +
    '#bm-nav .bm-short{display:none}@media (max-width:399px){#bm-nav .bm-full{display:none}#bm-nav .bm-short{display:inline}}' +
    '@media (min-width:1180px){#bm-nav .bm-pills{display:flex}#bm-nav .bm-chip{display:none}}' +
    '#bm-nav .bm-theme{position:relative;flex:none;width:38px;height:38px;border-radius:50%;border:0;padding:0;background:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 2px 0 rgba(0,0,0,.06),0 4px 12px -6px rgba(120,60,20,.5);transition:transform .15s,background .3s}' +
    '#bm-nav .bm-theme:active{transform:scale(.9)}' +
    '#bm-nav .bm-inst{display:none;flex:none;align-items:center;gap:6px;height:38px;padding:0 13px 0 10px;border-radius:999px;border:0;background:linear-gradient(135deg,#F08A24,#E8577E);color:#fff;font-weight:900;font-size:14px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.06),0 6px 14px -6px rgba(232,87,126,.8);transition:transform .15s}' +
    '#bm-nav .bm-inst svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    '#bm-nav .bm-inst:active{transform:scale(.92)}' +
    '@media (min-width:700px){html.bm-can-inst #bm-nav .bm-inst{display:flex}}' +
    '@media (min-width:1180px){html.bm-can-inst #bm-nav .bm-inst{width:38px;padding:0;justify-content:center}html.bm-can-inst #bm-nav .bm-inst span{display:none}html.bm-can-inst #bm-nav .bm-pill{padding:0 9px}}' +
    '#bm-sheet .bm-ins{display:none}html.bm-can-inst #bm-sheet .bm-ins{display:flex}' +
    '#bm-sheet .bm-ins button{height:32px;padding:0 14px;border-radius:99px;border:0;background:linear-gradient(135deg,#F08A24,#E8577E);color:#fff;font-weight:900;font-size:14px;cursor:pointer;flex:none}' +
    '#bm-nav .bm-theme svg{position:absolute;width:22px;height:22px;transition:transform .45s cubic-bezier(.3,1.3,.5,1),opacity .3s}' +
    '#bm-nav .bm-sun{fill:#FFC233;stroke:#F08A24;stroke-width:2;stroke-linecap:round}' +
    '#bm-nav .bm-moon{fill:#8E7CF0;stroke:none;opacity:0;transform:rotate(-90deg) scale(.4)}' +
    'html[data-theme="dark"] #bm-nav .bm-sun{opacity:0;transform:rotate(90deg) scale(.4)}' +
    'html[data-theme="dark"] #bm-nav .bm-moon{opacity:1;transform:none;fill:#FFD86B}' +
    /* thanh + bảng chọn ở chế độ tối */
    'html[data-theme="dark"] #bm-nav{background:linear-gradient(90deg,#2A1E16,#2B1A22 55%,#16261F);border-bottom-color:rgba(255,220,180,.1)}' +
    'html[data-theme="dark"] #bm-nav .bm-logo span{background:linear-gradient(90deg,#FFC27A,#FF9DB5);-webkit-background-clip:text;background-clip:text}' +
    'html[data-theme="dark"] #bm-nav :is(.bm-chip,.bm-theme){background:#342820;box-shadow:0 2px 0 rgba(0,0,0,.3)}' +
    'html[data-theme="dark"] #bm-nav .bm-chip{color:var(--bmc2)}' +
    'html[data-theme="dark"] #bm-nav .bm-pill{color:#E8D6C6}html[data-theme="dark"] #bm-nav .bm-pill:hover{background:rgba(255,255,255,.08)}html[data-theme="dark"] #bm-nav .bm-pill.on{color:#fff}' +
    'html[data-theme="dark"] #bm-sheet .bm-pan{background:#241B15}' +
    'html[data-theme="dark"] #bm-sheet .bm-hd b{color:#F7EBDD}html[data-theme="dark"] #bm-sheet .bm-hd small,html[data-theme="dark"] #bm-sheet .bm-fx{color:#C9B3A2}' +
    'html[data-theme="dark"] #bm-sheet .bm-x{background:#3A2D24;color:#F7EBDD}html[data-theme="dark"] #bm-sheet .bm-grab{background:#4A3A2E}' +
    'html[data-theme="dark"] #bm-sheet .bm-tg{background:#4A3A2E}' +
    'html[data-theme="dark"] #bm-sheet .bm-card.on::before{background:#241B15}' +
    '@media print{#bm-nav,#bm-sheet{display:none!important}}' +
    /* sheet */
    '#bm-sheet{position:fixed;inset:0;z-index:2147482000;font-family:Nunito,"Baloo 2","Be Vietnam Pro",system-ui,-apple-system,sans-serif;visibility:hidden}' +
    '#bm-sheet.open{visibility:visible}' +
    '#bm-sheet .bm-bg{position:absolute;inset:0;background:rgba(60,35,20,.38);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .25s}' +
    '#bm-sheet.open .bm-bg{opacity:1}' +
    '#bm-sheet .bm-pan{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:560px;background:#FFFBF5;border-radius:30px 30px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.3,1);box-shadow:0 -12px 40px rgba(0,0,0,.2)}' +
    '#bm-sheet.open .bm-pan{transform:none}' +
    '#bm-sheet .bm-grab{width:44px;height:5px;border-radius:9px;background:#E8D8C6;margin:0 auto 6px}' +
    '#bm-sheet .bm-hd{display:flex;align-items:center;gap:10px;margin:0 2px 12px}' +
    '#bm-sheet .bm-hd .bm-mascot{width:62px;height:58px;flex:none}' +
    '#bm-sheet .bm-hd b{display:block;font-size:20px;font-weight:900;color:#4A2A12;line-height:1.2}' +
    '#bm-sheet .bm-hd small{display:block;font-size:14px;font-weight:700;color:#8A6F5C}' +
    '#bm-sheet .bm-x{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:#F3E7D9;color:#6B4A33;font-size:20px;font-weight:900;cursor:pointer;flex:none}' +
    '#bm-sheet .bm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#bm-sheet .bm-card{position:relative;display:flex;flex-direction:column;gap:2px;padding:14px 14px 13px;border-radius:22px;text-decoration:none;color:#fff;background:linear-gradient(140deg,var(--bmc),var(--bmc2));box-shadow:0 8px 18px -10px var(--bmc);overflow:hidden;opacity:0;transform:translateY(12px);transition:transform .2s}' +
    '#bm-sheet.open .bm-card{animation:bmPop .35s ease-out forwards}' +
    '#bm-sheet .bm-card:active{transform:scale(.95)!important}' +
    '#bm-sheet .bm-card i{font-style:normal;font-size:30px;line-height:1.1;filter:drop-shadow(0 3px 3px rgba(0,0,0,.15))}' +
    '#bm-sheet .bm-card b{font-size:16.5px;font-weight:900;line-height:1.2;margin-top:4px}' +
    '#bm-sheet .bm-card small{font-size:12.5px;font-weight:700;opacity:.93;line-height:1.3}' +
    '#bm-sheet .bm-card::after{content:"";position:absolute;right:-18px;top:-18px;width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.18)}' +
    '#bm-sheet .bm-card.on::before{content:"Đang ở đây";position:absolute;right:10px;top:10px;font-size:11px;font-weight:900;background:rgba(255,255,255,.95);color:var(--bmc);padding:2px 8px;border-radius:99px;z-index:1}' +
    '#bm-sheet .bm-home{grid-column:1/-1;flex-direction:row;align-items:center;gap:10px;padding:11px 14px}' +
    '#bm-sheet .bm-home b{margin:0}' +
    '#bm-sheet .bm-wide{grid-column:1/-1}' +
    '@keyframes bmPop{to{opacity:1;transform:none}}' +
    '#bm-tabs{padding:10px 16px 0}#bm-tabs .bm-tw{max-width:560px;margin:0 auto;display:flex;gap:6px;padding:5px;border-radius:99px;background:rgba(255,255,255,.75);border:2px solid #F1E2CF}' +
    '#bm-tabs .bm-tab{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 10px;border-radius:99px;text-decoration:none;font:800 15px/1.2 Nunito,system-ui,sans-serif;color:#7A5F4C;white-space:nowrap;transition:background .2s,color .2s}' +
    '#bm-tabs .bm-tab i{font-style:normal}#bm-tabs .bm-tab.on{background:linear-gradient(135deg,var(--bmc),var(--bmc2));color:#fff;box-shadow:0 4px 10px -6px var(--bmc)}' +
    'html[data-theme=dark] #bm-tabs .bm-tw{background:#2A201A;border-color:#45352A}html[data-theme=dark] #bm-tabs .bm-tab{color:#CDB6A3}html[data-theme=dark] #bm-tabs .bm-tab.on{color:#fff}' +
    '@media (max-width:370px){#bm-tabs .bm-tab{font-size:13.5px;padding:8px 6px}}@media print{#bm-tabs{display:none}}' +
    /* chuyển trang nhẹ nhàng: mỗi mục một kiểu trượt/mờ riêng, ngắn ~0.3s */
    '@keyframes bmFade{from{opacity:0}}' +
    'html.bm-fx-in body{animation:bmFade .32s ease-out both}' +
    'html.bm-leaving body{transition:opacity .16s ease-in;opacity:.35}' +
    '#bm-sheet .bm-fx{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px;padding:10px 6px 0;color:#8A6F5C;font-size:14px;font-weight:800}' +
    '#bm-sheet .bm-tg{position:relative;width:50px;height:30px;border-radius:99px;border:0;background:#E5D6C6;cursor:pointer;flex:none;transition:background .2s}' +
    '#bm-sheet .bm-tg::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s}' +
    '#bm-sheet .bm-tg[aria-checked=true]{background:#12A66A}#bm-sheet .bm-tg[aria-checked=true]::after{transform:translateX(20px)}' +
    'html{scroll-behavior:smooth}' +
    '.bm-rv{opacity:0;transform:translateY(16px);transition:opacity .5s ease-out,transform .5s ease-out}.bm-rv.bm-seen{opacity:1;transform:none}' +
    '@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.bm-rv{opacity:1;transform:none;transition:none}}' +
    '.bm-mascot .bm-arm{transform-box:fill-box;transform-origin:15% 85%;animation:bmWave 2.8s ease-in-out infinite}' +
    '.bm-mascot .bm-eye{transform-box:fill-box;transform-origin:50% 50%;animation:bmBlink 4.4s infinite}' +
    '@keyframes bmWave{0%,55%,100%{transform:rotate(0)}65%{transform:rotate(-24deg)}75%{transform:rotate(6deg)}85%{transform:rotate(-18deg)}}' +
    '@keyframes bmBlink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '@media (prefers-reduced-motion:reduce){#bm-sheet *,.bm-mascot *{animation:none!important;transition:none!important}#bm-sheet.open .bm-card{opacity:1;transform:none}}';
  if (NOEL) css += '' +
    'html:not(.bm-noel) .bm-hat{display:none}html.bm-noel .bm-leaf{display:none}' +
    '#bm-nav .bm-lights{position:absolute;left:0;right:0;top:100%;height:18px;pointer-events:none;z-index:2;display:none}' +
    'html.bm-noel #bm-nav .bm-lights{display:block}' +
    '#bm-nav .bm-lights i{position:absolute;inset:0;background:url(\"data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'18\'><path d=\'M0 3Q20 11 40 3Q60 11 80 3Q100 11 120 3Q140 11 160 3\' fill=\'none\' stroke=\'%236B4A2F\' stroke-width=\'1.3\' opacity=\'.7\'/><rect x=\'18.4\' y=\'6.2\' width=\'3.2\' height=\'2.8\' rx=\'.6\' fill=\'%237A5A3A\'/><ellipse cx=\'20\' cy=\'12.4\' rx=\'2.9\' ry=\'3.9\' fill=\'%23FF4F5A\'/><ellipse cx=\'19.1\' cy=\'11.2\' rx=\'.9\' ry=\'1.3\' fill=\'%23fff\' opacity=\'.75\'/><rect x=\'98.4\' y=\'6.2\' width=\'3.2\' height=\'2.8\' rx=\'.6\' fill=\'%237A5A3A\'/><ellipse cx=\'100\' cy=\'12.4\' rx=\'2.9\' ry=\'3.9\' fill=\'%2333C27A\'/><ellipse cx=\'99.1\' cy=\'11.2\' rx=\'.9\' ry=\'1.3\' fill=\'%23fff\' opacity=\'.75\'/></svg>\") repeat-x 0 0/160px 18px}' +
    '#bm-nav .bm-lights i+i{background-image:url(\"data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'18\'><rect x=\'58.4\' y=\'6.2\' width=\'3.2\' height=\'2.8\' rx=\'.6\' fill=\'%237A5A3A\'/><ellipse cx=\'60\' cy=\'12.4\' rx=\'2.9\' ry=\'3.9\' fill=\'%23FFC233\'/><ellipse cx=\'59.1\' cy=\'11.2\' rx=\'.9\' ry=\'1.3\' fill=\'%23fff\' opacity=\'.75\'/><rect x=\'138.4\' y=\'6.2\' width=\'3.2\' height=\'2.8\' rx=\'.6\' fill=\'%237A5A3A\'/><ellipse cx=\'140\' cy=\'12.4\' rx=\'2.9\' ry=\'3.9\' fill=\'%233C9BFF\'/><ellipse cx=\'139.1\' cy=\'11.2\' rx=\'.9\' ry=\'1.3\' fill=\'%23fff\' opacity=\'.75\'/></svg>\");animation:bmTw 2.6s ease-in-out infinite alternate}' +
    '#bm-nav .bm-lights i:first-child{animation:bmTw2 2.6s ease-in-out infinite alternate}' +
    '@keyframes bmTw{from{opacity:1}to{opacity:.35}}@keyframes bmTw2{from{opacity:.75}to{opacity:1}}' +
    '#bm-noel-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}' +
    '@media print{#bm-nav .bm-lights,#bm-noel-snow{display:none!important}}' +
    '@media (prefers-reduced-motion:reduce){#bm-nav .bm-lights i{animation:none!important}}';
  var st = document.createElement('style'); st.id = 'bm-nav-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  if (!document.querySelector('link[href*="family=Nunito"]')) {
    var fl = document.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap';
    document.head.appendChild(fl);
  }

  function url(s) { return BASE + s.path; }
  /* trang mới chưa đưa lên thì ẩn link tới nó (kiểm tra 1 lần mỗi phiên) */
  window.BM_LIVE = function (path, cb) {
    var k = 'bm.live.' + path, v = null;
    try { v = sessionStorage.getItem(k); } catch (e) {}
    if (v) { cb(v === '1'); return; }
    if (!window.fetch || !/^https?:/.test(location.protocol)) { cb(true); return; }
    fetch(BASE + path, { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.ok; }, function () { return true; }).then(function (ok) {
      try { sessionStorage.setItem(k, ok ? '1' : '0'); } catch (e) {}
      cb(ok);
    });
  };
  function vars(el, s) { el.style.setProperty('--bmc', s.c); el.style.setProperty('--bmc2', s.c2); }

  /* ---------- thanh trên cùng ---------- */
  var nav = document.createElement('header'); nav.id = 'bm-nav'; vars(nav, cur);
  var pills = SECS.map(function (s) {
    return '<a class="bm-pill' + (s === cur ? ' on' : '') + '" data-bm-go="' + s.id + '" href="' + url(s) + '"' + (s === cur ? ' aria-current="page"' : '') + '><i>' + s.emo + '</i>' + s.short + '</a>';
  }).join('');
  nav.innerHTML = '<div class="bm-in"><a class="bm-logo" data-bm-go="home" href="' + BASE + '" aria-label="Bánh Mì – trang chủ">' + mascot() + '<span>Bánh Mì</span></a><div class="bm-sp"></div>' +
    '<nav class="bm-pills" aria-label="Các mục">' + pills + '</nav>' +
    '<button class="bm-chip" type="button" aria-haspopup="dialog" aria-label="Chuyển mục học"><i>' + cur.emo + '</i><span class="bm-full">' + (cur.id === 'home' ? 'Chọn mục học' : cur.name) + '</span><span class="bm-short">' + (cur.id === 'home' ? 'Chọn mục' : cur.short) + '</span><b>▼</b></button>' +
    '<button class="bm-inst" type="button" aria-label="Cài Bánh Mì thành app" title="Cài Bánh Mì thành app trên máy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg><span>Cài app</span></button>' +
    '<button class="bm-theme" type="button" aria-label="Đổi giao diện sáng / tối" title="Sáng / tối"><svg class="bm-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><path d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M5.1 5.1l1.7 1.7M17.2 17.2l1.7 1.7M5.1 18.9l1.7-1.7M17.2 6.8l1.7-1.7"/></svg><svg class="bm-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z"/><circle cx="16.6" cy="5.4" r="1"/><circle cx="19.6" cy="9" r=".7"/></svg></button></div>';
  if (NOEL) { var lt = document.createElement('div'); lt.className = 'bm-lights'; lt.setAttribute('aria-hidden', 'true'); lt.innerHTML = '<i></i><i></i>'; nav.appendChild(lt); }
  var b = document.body;
  if (b) {
    b.insertBefore(nav, b.firstChild);
    // trang có padding ở body (vd. PDF): kéo thanh ra sát mép màn hình
    var bleed = function () {
      var cs = getComputedStyle(b), pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0;
      nav.style.marginLeft = pl ? -pl + 'px' : ''; nav.style.marginRight = pr ? -pr + 'px' : ''; nav.style.marginTop = pt ? -pt + 'px' : '';
    };
    bleed(); addEventListener('resize', bleed);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bleed);
    /* mục gộp nhiều trang (vd. Soi chữ - Tóm ý): thanh chuyển trang nhỏ ngay dưới thanh trên cùng */
    if (cur.tabs) {
      var tb = document.createElement('div'); tb.id = 'bm-tabs'; vars(tb, cur);
      tb.innerHTML = '<div class="bm-tw">' + cur.tabs.map(function (t) {
        var on = rel.indexOf(t.path) === 0;
        return '<a class="bm-tab' + (on ? ' on' : '') + '" data-bm-go="' + cur.id + '" data-p="' + t.path + '" href="' + BASE + t.path + '"' + (on ? ' aria-current="page"' : '') + '><i>' + t.emo + '</i>' + t.name + '</a>';
      }).join('') + '</div>';
      nav.parentNode.insertBefore(tb, nav.nextSibling);
      // chỉ hiện thanh khi có từ 2 trang đã đưa lên trở lên
      tb.style.display = 'none';
      var tabs = [].slice.call(tb.querySelectorAll('.bm-tab')), left = tabs.length, live = 0;
      tabs.forEach(function (a) {
        var done = function (ok) { if (!ok) a.style.display = 'none'; else live++; if (--left === 0 && live > 1) tb.style.display = ''; };
        if (a.classList.contains('on')) done(true); else window.BM_LIVE(a.getAttribute('data-p'), done);
      });
    }
  }

  /* ---------- bảng chọn mục ---------- */
  var sheet = null;
  function buildSheet() {
    sheet = document.createElement('div'); sheet.id = 'bm-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Chuyển mục học');
    var odd = (SECS.length - 1) % 2;
    var cards = SECS.slice(1).map(function (s, i) {
      return '<a class="bm-card' + (s === cur ? ' on' : '') + (odd && i === SECS.length - 2 ? ' bm-wide' : '') + '" data-bm-go="' + s.id + '" href="' + url(s) + '" style="--bmc:' + s.c + ';--bmc2:' + s.c2 + ';animation-delay:' + (0.06 + i * 0.06) + 's"><i>' + s.emo + '</i><b>' + s.name + '</b><small>' + s.d + '</small></a>';
    }).join('');
    var h = SECS[0];
    cards += '<a class="bm-card bm-home' + (cur === h ? ' on' : '') + '" data-bm-go="home" href="' + BASE + '" style="--bmc:' + h.c + ';--bmc2:' + h.c2 + ';animation-delay:.32s"><i>🏠</i><b>Về trang chủ Bánh Mì</b></a>';
    sheet.innerHTML = '<div class="bm-bg"></div><div class="bm-pan"><div class="bm-grab"></div><div class="bm-hd">' + mascot() + '<div><b>Học gì tiếp nè?</b><small>Chạm vào một món để chuyển nha</small></div><button class="bm-x" type="button" aria-label="Đóng">✕</button></div><div class="bm-grid">' + cards + '<div class="bm-fx bm-ins"><span>📲 Cài Bánh Mì thành app</span><button type="button" class="bm-ins-go">Cài</button></div><div class="bm-fx"><span>✨ Hiệu ứng chuyển trang</span><button class="bm-tg" type="button" role="switch" aria-label="Hiệu ứng chuyển trang" aria-checked="' + fxOn() + '"></button></div>' + (NOEL ? '<div class="bm-fx"><span>🎄 Trang trí Giáng sinh</span><button class="bm-tg bm-tg-noel" type="button" role="switch" aria-label="Trang trí Giáng sinh" aria-checked="' + noelOn() + '"></button></div>' : '') + '</div></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('.bm-bg').onclick = closeSheet;
    sheet.querySelector('.bm-x').onclick = closeSheet;
    var tg = sheet.querySelector('.bm-tg');
    sheet.querySelector('.bm-ins-go').onclick = function () { closeSheet(); doInst(); };
    var tn = sheet.querySelector('.bm-tg-noel');
    if (tn) tn.onclick = function () { var v = !noelOn(); try { localStorage.setItem('bm.noel', v ? 'on' : 'off'); } catch (e) {} tn.setAttribute('aria-checked', String(noelOn())); noelApply(); };
    tg.onclick = function () { var v = tg.getAttribute('aria-checked') !== 'true'; window.BM_FX.set(v); tg.setAttribute('aria-checked', String(fxOn())); };
    var y0 = null, pan = sheet.querySelector('.bm-pan');
    pan.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    pan.addEventListener('touchend', function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 70) closeSheet(); y0 = null; }, { passive: true });
  }
  function openSheet() {
    if (!sheet) buildSheet();
    sheet.offsetWidth; sheet.classList.add('open');
  }
  function closeSheet() { if (sheet) sheet.classList.remove('open'); }
  window.BM_OPEN_MENU = openSheet;
  nav.querySelector('.bm-chip').onclick = openSheet;
  nav.querySelector('.bm-theme').onclick = function () {
    var now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (window.BM_THEME) window.BM_THEME(now);
    else { document.documentElement.setAttribute('data-theme', now); try { localStorage.setItem('bm.theme', now); } catch (e) {} }
    try { window.dispatchEvent(new CustomEvent('bm-theme', { detail: now })); } catch (e) {}
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  /* ---------- Giáng sinh: bật/tắt trang trí, tuyết rơi nhẹ ở trang chủ ---------- */
  var snowCv = null, snowRaf = 0;
  function noelApply() {
    var on = noelOn();
    document.documentElement.classList.toggle('bm-noel', on);
    // biểu tượng tab + biểu tượng khi thêm vào màn hình chính iPhone
    [].forEach.call(document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]'), function (l) {
      var h = l.getAttribute('href') || '', n = on ? h.replace(/banhmi(-180)?\.(svg|png)/, 'banhmi-noel$1.$2') : h.replace(/banhmi-noel(-180)?\./, 'banhmi$1.');
      if (n !== h && /banhmi/.test(h)) l.setAttribute('href', n);
    });
    if (on && cur.id === 'home') snowStart(); else snowStop();
  }
  function snowStop() { if (snowRaf) cancelAnimationFrame(snowRaf); snowRaf = 0; if (snowCv) { snowCv.remove(); snowCv = null; } }
  function snowStart() {
    if (snowCv || !document.body || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var cv = snowCv = document.createElement('canvas'); cv.id = 'bm-noel-snow'; cv.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(cv, nav.nextSibling);
    var cx = cv.getContext('2d'), W = 0, H = 0, R = 1, F = [], last = 0;
    function size() {
      R = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * R; cv.height = H * R; cx.setTransform(R, 0, 0, R, 0, 0);
      var n = Math.round(Math.min(46, Math.max(18, W * H / 26000)));
      while (F.length < n) F.push(flake(true)); F.length = n;
    }
    function flake(any) { var r = 1.4 + Math.random() * 2.6; return { x: Math.random() * W, y: any ? Math.random() * H : -8, r: r, v: 12 + r * 7 + Math.random() * 8, s: Math.random() * 6.28, w: .4 + Math.random() * .8, star: r > 3.2 }; }
    function draw(t) {
      snowRaf = requestAnimationFrame(draw);
      if (document.hidden) { last = t; return; }
      var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = cx.strokeStyle = dark ? 'rgba(255,255,255,.72)' : 'rgba(120,165,212,.7)';
      cx.lineWidth = 1.2; cx.lineCap = 'round';
      for (var i = 0; i < F.length; i++) {
        var f = F[i]; f.y += f.v * dt; f.s += f.w * dt; var x = f.x + Math.sin(f.s) * 14;
        if (f.y > H + 8) { F[i] = flake(false); continue; }
        if (f.star) {
          cx.beginPath();
          for (var k = 0; k < 3; k++) { var a = f.s * .6 + k * Math.PI / 3, dx = Math.cos(a) * f.r * 1.5, dy = Math.sin(a) * f.r * 1.5; cx.moveTo(x - dx, f.y - dy); cx.lineTo(x + dx, f.y + dy); }
          cx.stroke();
        } else { cx.beginPath(); cx.arc(x, f.y, f.r, 0, 6.283); cx.fill(); }
      }
    }
    size(); addEventListener('resize', function () { if (snowCv) size(); });
    snowRaf = requestAnimationFrame(draw);
  }
  if (NOEL) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', noelApply); else noelApply(); }

  /* ---------- cài Bánh Mì thành app (Chrome / Edge / Android); nút chỉ hiện khi trình duyệt cho cài ---------- */
  var instEv = window.__BM_INST || null;
  function canInst(v) { document.documentElement.classList.toggle('bm-can-inst', !!v); }
  canInst(instEv);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instEv = window.__BM_INST = e; canInst(true); });
  window.addEventListener('appinstalled', function () { instEv = window.__BM_INST = null; canInst(false); });
  nav.querySelector('.bm-inst').onclick = doInst;
  function doInst() {
    if (!instEv) return;
    var ev = instEv; instEv = window.__BM_INST = null; canInst(false);
    try { ev.prompt(); } catch (e) {}
  }

  /* ---------- hiệu ứng chuyển mục (nhẹ, có thể tắt) ---------- */
  var FXK = 'bm.fx';
  function fxOn() {
    try { if (localStorage.getItem(FXK) === 'off') return false; } catch (e) {}
    return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function setVT() {
    if (!window.BM_VT) { // trang chưa có nav-head.js
      var sc = document.createElement('script'); sc.src = BASE + 'shared/nav-head.js'; document.head.appendChild(sc); return;
    }
    window.BM_VT();
  }
  if (!window.BM_VT) setVT();
  var hasVT = 'PageRevealEvent' in window;
  // trình duyệt cũ (không có view transition): chỉ mờ nhẹ
  if (!hasVT && fxOn()) {
    var ref = '';
    try { ref = document.referrer && new URL(document.referrer).origin === location.origin ? document.referrer : ''; } catch (e) {}
    if (ref && ref.indexOf(BASE) === 0) {
      document.documentElement.classList.add('bm-fx-in');
      setTimeout(function () { document.documentElement.classList.remove('bm-fx-in'); }, 500);
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-bm-go]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.href;
    if (href.split('#')[0] === location.href.split('#')[0] && !/#/.test(href)) { e.preventDefault(); closeSheet(); return; }
    if (hasVT || !fxOn()) return; // để trình duyệt tự chuyển (có view transition)
    e.preventDefault();
    document.documentElement.classList.add('bm-leaving');
    setTimeout(function () { location.href = href; }, 150);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { document.documentElement.classList.remove('bm-leaving'); closeSheet(); }
  });
  window.BM_FX = { on: fxOn, set: function (v) { try { localStorage.setItem(FXK, v ? 'on' : 'off'); } catch (e) {} setVT(); } };

  /* ---------- hiện dần khi cuộn tới (thêm class bm-rv vào phần tử) ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.bm-rv');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || !fxOn()) { els.forEach(function (x) { x.classList.add('bm-seen'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('bm-seen'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (x) { io.observe(x); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReveal); else initReveal();

  /* ---------- ghi lại ngày học ---------- */
  try {
    var d = new Date(); var today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    var days = JSON.parse(localStorage.getItem('bm.days') || '[]');
    if (days[days.length - 1] !== today) { days.push(today); if (days.length > 120) days = days.slice(-120); localStorage.setItem('bm.days', JSON.stringify(days)); }
    var tv = JSON.parse(localStorage.getItem('bm.today') || '{}');
    if (tv.d !== today) tv = { d: today };
    if (cur.id !== 'home') { tv[cur.id] = 1; localStorage.setItem('bm.today', JSON.stringify(tv)); }
  } catch (e) {}
  // giữ màn hình sáng khi đang nghe (shared/awake.js)
  if (!window.BMAwake) { var aw = document.createElement('script'); aw.src = BASE + 'shared/awake.js?v=1'; aw.async = true; document.head.appendChild(aw); }
})();

/* ---------- nút góc: tra từ nhanh + hỏi đáp (shared/hoi.js) ---------- */
(function () {
  var me = document.currentScript; if (!me || window.__BM_HOI) return;
  function go() { var s = document.createElement('script'); s.src = new URL('hoi.js?v=9', me.src).href; s.async = true; document.head.appendChild(s); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* ---------- tự cập nhật bản mới (nhất là khi mở từ biểu tượng ngoài màn hình chính) ---------- */
(function () {
  if (!window.fetch || location.protocol.indexOf('http') !== 0) return;
  var key = 'bm.vh:' + location.pathname, last = 0, touched = false, shown = false;
  try { localStorage.removeItem('bm.ver:' + location.pathname); } catch (e) {}
  ['pointerdown', 'keydown', 'input'].forEach(function (t) { document.addEventListener(t, function () { touched = true; }, { capture: true, passive: true }); });
  function offer() {
    if (shown || !document.body) return; shown = true;
    var b = document.createElement('button'); b.type = 'button';
    b.textContent = '✨ Web có bản mới · bấm để cập nhật';
    b.style.cssText = 'position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147482100;border:0;border-radius:999px;padding:9px 16px;font:800 14px Nunito,system-ui,sans-serif;background:#3B2414;color:#fff;box-shadow:0 8px 22px -8px rgba(0,0,0,.45);cursor:pointer;max-width:92vw';
    b.onclick = function () {
      var busy = false; try { busy = !!(window.BM_BUSY && window.BM_BUSY()); } catch (e) {}
      if (busy && !confirm('Bài đang làm đã được lưu, cập nhật xong sẽ mở lại đúng chỗ. Cập nhật nhé?')) return;
      location.reload();
    };
    document.body.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.remove(); shown = false; }, 12000);
  }
  // So nội dung trang (không so ETag): mỗi lần web build lại (tin Trà Sữa mỗi 3 giờ…) ETag của MỌI trang đều đổi
  // dù trang không đổi gì, nên trước đây cứ báo "bản mới" hoài. Giờ chỉ báo khi chính trang này thật sự khác,
  // và nhớ vài bản đã gặp để máy chủ trả lẫn bản cũ/mới lúc vừa đăng cũng không báo đi báo lại.
  function hash(t) { var h = 5381, i = t.length; while (i) h = (h * 33) ^ t.charCodeAt(--i); return (h >>> 0).toString(36) + '.' + t.length.toString(36); }
  function check() {
    var now = Date.now(); if (now - last < 60000) return; last = now;
    fetch(location.pathname, { cache: 'reload' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (t) {
      if (!t) return;
      var v = hash(t), seen = [];
      try { seen = JSON.parse(localStorage.getItem(key) || '[]'); if (!Array.isArray(seen)) seen = []; } catch (e) { seen = []; }
      if (seen.indexOf(v) >= 0) return;
      var first = !seen.length;
      seen.push(v); if (seen.length > 6) seen = seen.slice(-6);
      try { localStorage.setItem(key, JSON.stringify(seen)); } catch (e) { return; }
      if (first) return;
      // chỉ tự tải lại khi chưa đụng vào trang; đang làm bài / đang gõ thì hỏi trước, không bao giờ làm mất bài
      var busy = false; try { busy = !!(window.BM_BUSY && window.BM_BUSY()); } catch (e) {}
      if (!touched && !busy) location.reload(); else offer();
    }).catch(function () {});
  }
  check();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) check(); });
})();
