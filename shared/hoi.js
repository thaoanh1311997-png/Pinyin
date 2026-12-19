/* Bánh Mì · nút góc màn hình trên mọi trang: 🔍 Tra từ nhanh + 💬 Hỏi đáp tiếng Trung (AI).
   Được nav.js gắn vào. Dữ liệu: ../dict.txt (CVDICT, đủ mọi cách đọc) + trasua/data/vocab.json (cấp HSK).
   Phát âm: chữ đơn = file người đọc đúng thanh (audio/py), từ/câu = shared/voice.js. Pinyin trong câu trả lời AI
   do pinyin-pro (trasua/lib) tự thêm, không để AI tự viết. Lưu trên máy: bm.hoi.chat, bm.tra.recent, bm.hoi.tab, bm.fab.pos. */
(function () {
  if (window.__BM_HOI || !document.body) return; window.__BM_HOI = 1;
  var me = document.currentScript;
  var BASE = window.BM_BASE || new URL('../', me ? me.src : location.href).href;
  var HAN = /[\u3400-\u9fff\uf900-\ufaff]/, HANS = /[\u3400-\u9fff\uf900-\ufaff]+/g;
  function $(s, r) { return (r || root).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lg(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function ls(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sg(k, d) { try { var v = sessionStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function loadScript(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }

  /* ======================= giao diện ======================= */
  var CSS = '' +
    '#bm-hoi{--h-bg:#FFF7EC;--h-card:#fff;--h-ink:#3B2414;--h-mut:#8A6A55;--h-line:#F0E1CF;--h-acc:#F08A24;--h-acc2:#FFC861;--h-soft:#FFF0DC;--h-u:#FFE2C2;--h-red:#D9443A;--h-zh:"Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Heiti SC",sans-serif;font-family:Nunito,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--h-ink);-webkit-text-size-adjust:100%;line-height:1.45}' +
    '#bm-hoi.dark{--h-bg:#1B1410;--h-card:#2A201A;--h-ink:#F6E9DA;--h-mut:#C4A992;--h-line:#3F3128;--h-soft:#33271F;--h-u:#4A3424;--h-red:#FF7B6E}' +
    '#bm-hoi *{box-sizing:border-box}' +
    '#bm-hoi button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}' +
    /* nút tròn */
    '#bm-hoi .hf{position:fixed;z-index:48;right:16px;bottom:18px;width:58px;height:58px;border-radius:50%;border:0;padding:0;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;' +
    'background:radial-gradient(circle at 35% 30%,#FFE3A8,#FFB65C 55%,#F08A24);box-shadow:0 3px 0 rgba(160,80,10,.25),0 10px 24px -8px rgba(150,70,10,.55);display:grid;place-items:center;transition:bottom .28s cubic-bezier(.3,1.2,.5,1),left .2s,right .2s,transform .15s,opacity .2s}' +
    '#bm-hoi .hf:active{transform:scale(.92)}' +
    '#bm-hoi .hf.drag{transition:none;transform:scale(1.08);box-shadow:0 14px 30px -8px rgba(150,70,10,.6)}' +
    '#bm-hoi .hf img{width:46px;height:43px;margin-top:4px;pointer-events:none}' +
    '#bm-hoi .hf .bd{position:absolute;right:-3px;top:-3px;width:24px;height:24px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 2px 6px rgba(120,60,20,.35)}' +
    '#bm-hoi .hf .bd svg{width:14px;height:14px;stroke:#E4572E;stroke-width:3;fill:none;stroke-linecap:round}' +
    '#bm-hoi .hf.gone{opacity:0;pointer-events:none;transform:scale(.6)}' +
    '#bm-hoi .tip{position:fixed;z-index:48;background:#3B2414;color:#fff;font-weight:800;font-size:13px;padding:7px 12px;border-radius:12px;white-space:nowrap;box-shadow:0 6px 16px -6px rgba(0,0,0,.4);opacity:0;transform:translateY(6px);transition:.3s;pointer-events:none}' +
    '#bm-hoi .tip.on{opacity:1;transform:none}' +
    /* khung */
    '#bm-hoi .bk{position:fixed;inset:0;z-index:2147481000;background:rgba(40,20,5,.32);opacity:0;transition:opacity .2s;display:none}' +
    '#bm-hoi .pn{position:fixed;z-index:2147481001;display:none;flex-direction:column;background:var(--h-bg);overflow:hidden;box-shadow:0 20px 60px -14px rgba(80,35,5,.5),0 0 0 1px var(--h-line)}' +
    '#bm-hoi.open .pn{display:flex;animation:bmHoiIn .26s cubic-bezier(.2,.9,.3,1.1)}' +
    '@keyframes bmHoiIn{from{opacity:0;transform:translateY(24px) scale(.98)}}' +
    '@media (max-width:699px){#bm-hoi.open .bk{display:block;opacity:1}#bm-hoi .pn{left:0;right:0;bottom:0;height:82vh;border-radius:24px 24px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}}' +
    '@media (min-width:700px){#bm-hoi .pn{width:410px;height:min(660px,calc(100vh - 96px));bottom:18px;right:18px;border-radius:24px}#bm-hoi .pn.l{right:auto;left:18px}}' +
    '#bm-hoi .hd{flex:none;display:flex;align-items:center;gap:8px;padding:10px 10px 8px 12px;background:linear-gradient(180deg,var(--h-soft),var(--h-bg))}' +
    '#bm-hoi .hd img{width:34px;height:32px;flex:none}' +
    '#bm-hoi .tabs{flex:1;display:flex;background:var(--h-card);border-radius:999px;padding:3px;box-shadow:inset 0 0 0 1px var(--h-line);min-width:0}' +
    '#bm-hoi .tabs button{flex:1;border:0;background:none;border-radius:999px;padding:8px 6px;font-weight:800;font-size:14.5px;cursor:pointer;white-space:nowrap;color:var(--h-mut);transition:.2s}' +
    '#bm-hoi .tabs button.on{background:linear-gradient(135deg,var(--h-acc),#F5A443);color:#fff;box-shadow:0 2px 8px -3px rgba(200,90,10,.7)}' +
    '#bm-hoi .x{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--h-card);cursor:pointer;font-size:20px;line-height:1;box-shadow:inset 0 0 0 1px var(--h-line);display:grid;place-items:center}' +
    '#bm-hoi .bd2{flex:1;min-height:0;display:flex;flex-direction:column}' +
    '#bm-hoi .pg{flex:1;min-height:0;display:none;flex-direction:column}#bm-hoi .pg.on{display:flex}' +
    '#bm-hoi .sb{flex:none;padding:4px 12px 8px;position:relative}' +
    '#bm-hoi input.q,#bm-hoi textarea{width:100%;font:inherit;font-size:16px;color:var(--h-ink);background:var(--h-card);border:2px solid var(--h-line);border-radius:16px;padding:11px 40px 11px 14px;outline:none;transition:border-color .2s}' +
    '#bm-hoi input.q:focus,#bm-hoi textarea:focus{border-color:var(--h-acc)}' +
    '#bm-hoi .clr{position:absolute;right:62px;top:9px;width:32px;height:32px;border:0;background:none;color:var(--h-mut);font-size:18px;cursor:pointer;display:none}' +
    '#bm-hoi input.q{padding-right:100px}' +
    '#bm-hoi .pen{position:absolute;right:17px;top:7px;height:36px;min-width:42px;border:0;border-radius:12px;background:var(--h-soft);font-size:19px;cursor:pointer;display:grid;place-items:center;padding:0 6px}' +
    '#bm-hoi .pen.on{background:linear-gradient(135deg,var(--h-acc),#F5A443);box-shadow:0 2px 8px -3px rgba(200,90,10,.7)}' +
    '#bm-hoi .hw{flex:none;display:none;padding:0 12px 8px}#bm-hoi .hw.on{display:block}' +
    '#bm-hoi .hwc{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:3px 3px 8px;min-height:52px;align-items:center;scrollbar-width:none}#bm-hoi .hwc::-webkit-scrollbar{display:none}' +
    '#bm-hoi .hwc button{flex:none;min-width:46px;height:46px;border:0;border-radius:14px;background:var(--h-card);box-shadow:0 0 0 1.5px var(--h-line);font-family:var(--h-zh);font-size:26px;cursor:pointer;padding:0 6px;line-height:1}' +
    '#bm-hoi .hwc button:first-child{box-shadow:0 0 0 2px var(--h-acc)}' +
    '#bm-hoi .hwc .hwn{font-size:13px;color:var(--h-mut);font-weight:700;padding:0 4px}' +
    '#bm-hoi .hwb{display:flex;gap:8px;align-items:stretch}' +
    '#bm-hoi .hwp{position:relative;flex:1;height:min(210px,30vh);min-height:150px;border-radius:18px;background:var(--h-card);box-shadow:inset 0 0 0 2px var(--h-line);overflow:hidden;touch-action:none}' +
    '#bm-hoi .hwp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}' +
    '#bm-hoi .hwp .gd{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--h-line),var(--h-line)) center/100% 1px no-repeat,linear-gradient(var(--h-line),var(--h-line)) center/1px 100% no-repeat;opacity:.8}' +
    '#bm-hoi .hwp .ph{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;color:var(--h-mut);font-weight:800;font-size:14px;opacity:.75;text-align:center;padding:10px}' +
    '#bm-hoi .hwk{flex:none;display:flex;flex-direction:column;gap:8px;width:54px}' +
    '#bm-hoi .hwk button{flex:1;border:0;border-radius:14px;background:var(--h-soft);font-weight:900;font-size:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:var(--h-ink);line-height:1.1}' +
    '#bm-hoi .hwk button b{font-size:18px}' +
    '#bm-hoi .sb.has .clr{display:block}' +
    '#bm-hoi .sc{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:2px 12px 14px}' +
    '#bm-hoi .st{font-size:12.5px;color:var(--h-mut);font-weight:700;padding:2px 4px 6px}' +
    '#bm-hoi .gh{font-size:12.5px;font-weight:900;color:var(--h-mut);text-transform:uppercase;letter-spacing:.04em;margin:10px 4px 6px}' +
    '#bm-hoi .r{background:var(--h-card);border-radius:16px;margin-bottom:8px;box-shadow:0 1px 0 var(--h-line),0 0 0 1px var(--h-line);overflow:hidden}' +
    '#bm-hoi .rh{display:flex;align-items:center;gap:10px;padding:10px 8px 10px 12px;cursor:pointer}' +
    '#bm-hoi .zh{font-family:var(--h-zh)}' +
    '#bm-hoi .rw{font-family:var(--h-zh);font-size:26px;font-weight:600;line-height:1.15;flex:none;max-width:52%;word-break:break-all}' +
    '#bm-hoi .ri{flex:1;min-width:0}' +
    '#bm-hoi .rp{font-family:Inter,system-ui,sans-serif;font-weight:700;color:#D2551F;font-size:15px}' +
    '#bm-hoi.dark .rp{color:#FFA36B}' +
    '#bm-hoi .rv{font-size:13px;color:var(--h-mut);font-weight:700}' +
    '#bm-hoi .lv{display:inline-block;font-size:11px;font-weight:900;padding:1px 7px;border-radius:999px;background:#E9F6EC;color:#1E7A45;margin-left:4px;vertical-align:1px}' +
    '#bm-hoi.dark .lv{background:#1F3A2A;color:#8FE0AE}' +
    '#bm-hoi .rm{font-size:14px;margin-top:2px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    '#bm-hoi .r.ex .rm{display:none}' +
    '#bm-hoi .sp{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:var(--h-soft);cursor:pointer;font-size:18px;display:grid;place-items:center;transition:transform .15s}' +
    '#bm-hoi .sp:active{transform:scale(.88)}#bm-hoi .sp.on{background:var(--h-acc);animation:bmHoiP 1s infinite}' +
    '@keyframes bmHoiP{50%{transform:scale(1.08)}}' +
    '#bm-hoi .rd{display:none;padding:0 12px 12px;border-top:1px dashed var(--h-line)}#bm-hoi .r.ex .rd{display:block}' +
    '#bm-hoi .rr{display:flex;gap:8px;align-items:flex-start;padding:9px 0 2px}' +
    '#bm-hoi .rr .sp{width:34px;height:34px;font-size:15px}' +
    '#bm-hoi .rr .ri div{font-size:14.5px}' +
    '#bm-hoi .ac{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '#bm-hoi .ac a,#bm-hoi .ac button,#bm-hoi .chip{border:0;border-radius:999px;background:var(--h-soft);color:var(--h-ink);font-weight:800;font-size:13.5px;padding:7px 12px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}' +
    '#bm-hoi .chips{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 10px}' +
    '#bm-hoi .chip.zh{font-size:17px;font-weight:600;padding:5px 13px}' +
    '#bm-hoi .more{display:block;width:100%;border:0;background:none;color:var(--h-acc);font-weight:900;padding:10px;cursor:pointer}' +
    '#bm-hoi .empty{text-align:center;color:var(--h-mut);padding:22px 12px 8px;font-weight:700}' +
    '#bm-hoi .empty b{color:var(--h-ink)}' +
    '#bm-hoi .hint{font-size:13.5px;color:var(--h-mut);margin:6px 4px 10px;line-height:1.55}' +
    /* hỏi đáp */
    '#bm-hoi .ms{display:flex;flex-direction:column;gap:10px;padding-top:4px}' +
    '#bm-hoi .mu{align-self:flex-end;max-width:86%;background:var(--h-u);border-radius:18px 18px 4px 18px;padding:9px 13px;font-weight:700;white-space:pre-wrap;word-break:break-word}' +
    '#bm-hoi .ma{align-self:stretch;background:var(--h-card);border-radius:4px 18px 18px 18px;padding:11px 14px;box-shadow:0 0 0 1px var(--h-line);font-size:15px;word-break:break-word}' +
    '#bm-hoi .ma p{margin:0 0 8px}#bm-hoi .ma p:last-child{margin-bottom:0}' +
    '#bm-hoi .ma h4{margin:10px 0 6px;font-size:15.5px;font-weight:900;color:#C2501C}#bm-hoi.dark .ma h4{color:#FFA36B}' +
    '#bm-hoi .ma ul,#bm-hoi .ma ol{margin:4px 0 8px;padding-left:20px}#bm-hoi .ma li{margin:3px 0}' +
    '#bm-hoi .ma code{font-family:inherit;background:var(--h-soft);padding:0 5px;border-radius:6px}' +
    '#bm-hoi .ma table{border-collapse:collapse;margin:6px 0 10px;font-size:14px;display:block;overflow-x:auto}#bm-hoi .ma td,#bm-hoi .ma th{border:1px solid var(--h-line);padding:4px 7px;text-align:left;vertical-align:top}' +
    '#bm-hoi .ma .zh,#bm-hoi .ma ruby{font-family:var(--h-zh)}' +
    '#bm-hoi ruby{display:inline-flex;flex-direction:column-reverse;align-items:center;vertical-align:bottom;line-height:1.25;margin:0 .04em;text-indent:0}#bm-hoi rt{display:block;font-family:Inter,system-ui,sans-serif;font-size:.56em;line-height:1.15;color:var(--h-mut);font-weight:600;letter-spacing:0;text-align:center;white-space:nowrap}' +
    '#bm-hoi .ma{line-height:1.6}#bm-hoi.nopy rt{display:none}' +
    '#bm-hoi .eg{display:flex;gap:8px;align-items:flex-start;background:var(--h-soft);border-radius:14px;padding:6px 8px 6px 12px;margin:6px 0}' +
    '#bm-hoi .eg .zh{flex:1;font-size:17.5px;line-height:1.5;padding:2px 0}' +
    '#bm-hoi .eg .sp{width:34px;height:34px;font-size:15px;background:var(--h-card);margin-top:4px}' +
    '#bm-hoi .eg.bad{background:rgba(217,68,58,.1)}#bm-hoi .eg.bad .zh{color:var(--h-red)}' +
    '#bm-hoi .tr{color:var(--h-mut);font-weight:700;margin:-2px 0 8px 12px;font-size:14px;line-height:1.5}' +
    '#bm-hoi .wait{display:inline-flex;gap:4px;padding:4px 0}#bm-hoi .wait i{width:8px;height:8px;border-radius:50%;background:var(--h-acc);animation:bmHoiD 1s infinite}' +
    '#bm-hoi .wait i:nth-child(2){animation-delay:.15s}#bm-hoi .wait i:nth-child(3){animation-delay:.3s}@keyframes bmHoiD{50%{transform:translateY(-5px);opacity:.5}}' +
    '#bm-hoi .err{color:var(--h-red);font-weight:800}' +
    '#bm-hoi .mt{font-size:12px;color:var(--h-mut);margin-top:6px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;line-height:1.3}' +
    '#bm-hoi .mt button{border:0;background:none;color:var(--h-acc);font-weight:900;padding:2px 0;cursor:pointer;font-size:12.5px}' +
    '#bm-hoi .cb{flex:none;display:flex;gap:8px;align-items:flex-end;padding:8px 12px 10px;border-top:1px solid var(--h-line);background:var(--h-bg)}' +
    '#bm-hoi .cb textarea{resize:none;max-height:120px;min-height:46px;padding:11px 14px;line-height:1.35;display:block}' +
    '#bm-hoi .go{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(135deg,var(--h-acc),#F5A443);color:#fff;font-size:20px;cursor:pointer;display:grid;place-items:center;box-shadow:0 3px 10px -4px rgba(200,90,10,.8)}' +
    '#bm-hoi .go:disabled{opacity:.45}' +
    '#bm-hoi .go svg{width:20px;height:20px;fill:#fff}' +
    '#bm-hoi .tb{flex:none;display:flex;gap:6px;justify-content:flex-end;padding:0 12px 4px}' +
    '#bm-hoi .tb button{border:0;background:var(--h-card);box-shadow:inset 0 0 0 1px var(--h-line);border-radius:999px;font-size:12.5px;font-weight:800;padding:5px 10px;cursor:pointer;color:var(--h-mut)}' +
    '#bm-hoi .tb button.on{color:#fff;background:#E58A3A;box-shadow:none}' +
    '#bm-hoi .key{background:var(--h-card);border-radius:16px;padding:12px 14px;box-shadow:0 0 0 1px var(--h-line);margin:6px 0 10px;font-size:14px}' +
    '#bm-hoi .key input{width:100%;font:inherit;font-size:16px;margin:8px 0;padding:9px 12px;border-radius:12px;border:2px solid var(--h-line);background:var(--h-bg);color:var(--h-ink)}' +
    '#bm-hoi .key a{color:var(--h-acc);font-weight:900}' +
    '#bm-hoi .key button{border:0;border-radius:999px;background:var(--h-acc);color:#fff;font-weight:900;padding:8px 16px;cursor:pointer}' +
    '' +
    '#bm-hoi .hlb i{position:fixed;z-index:2147480998;pointer-events:none;border-radius:6px;background:rgba(240,138,36,.22);box-shadow:inset 0 -2px 0 rgba(240,138,36,.85)}' +
    '#bm-hoi .pk{position:fixed;z-index:2147480999;display:none;background:var(--h-card);border-radius:18px;padding:12px 12px 8px 14px;box-shadow:0 14px 40px -10px rgba(80,35,5,.45),0 0 0 1px var(--h-line);max-height:min(60vh,420px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}' +
    '#bm-hoi .pk.on{display:block;animation:bmPk .18s ease-out}#bm-hoi .pk.up.on{animation-name:bmPkU}' +
    '@keyframes bmPk{from{opacity:0;transform:translateY(-6px)}}@keyframes bmPkU{from{opacity:0;transform:translateY(6px)}}' +
    '#bm-hoi .pkh{display:flex;align-items:center;gap:10px}' +
    '#bm-hoi .pkw{font-size:30px;font-weight:600;line-height:1.1;flex:none;max-width:60%;word-break:break-all}' +
    '#bm-hoi .pki{flex:1;min-width:0}' +
    '#bm-hoi .pkp{font-family:Inter,system-ui,sans-serif;font-weight:800;color:#D2551F;font-size:16px}#bm-hoi.dark .pkp{color:#FFA36B}' +
    '#bm-hoi .pkv{font-size:12.5px;color:var(--h-mut);font-weight:700;margin-top:1px}#bm-hoi .pkv b{color:var(--h-ink);font-weight:800}' +
    '#bm-hoi .pkv .lv{margin-left:6px}' +
    '#bm-hoi .pkm{font-size:15px;margin:8px 0 2px;line-height:1.45}' +
    '#bm-hoi .pkr{display:flex;gap:8px;align-items:baseline;font-size:14.5px;line-height:1.45;padding:7px 0 1px;border-top:1px dashed var(--h-line);margin-top:7px}#bm-hoi .pkr+.pkr{margin-top:0}' +
    '#bm-hoi .pkr .pkp{flex:none;font-size:15px}' +
    '#bm-hoi .pkc{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
    '#bm-hoi .pkch{border:0;border-radius:12px;background:var(--h-soft);padding:4px 10px;cursor:pointer;display:inline-flex;align-items:baseline;gap:5px}' +
    '#bm-hoi .pkch b{font-size:19px;font-weight:600}#bm-hoi .pkch span{font-size:12.5px;font-weight:700;color:var(--h-mut)}' +
    '#bm-hoi .pkf{display:flex;justify-content:flex-end;margin-top:4px}' +
    '#bm-hoi .pkx{border:0;background:none;color:var(--h-acc);font-weight:900;font-size:13.5px;padding:6px 2px;cursor:pointer}' +
    '#bm-hoi .selchip{position:fixed;z-index:2147480999;display:none;border:0;border-radius:999px;padding:9px 16px;font-weight:900;font-size:14.5px;color:#fff;background:linear-gradient(135deg,var(--h-acc),#F5A443);box-shadow:0 6px 18px -6px rgba(200,90,10,.8);cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;white-space:nowrap}' +
    '#bm-hoi .selchip.on{display:block;animation:bmPk .18s ease-out}' +
    '#bm-hoi .selchip.dc{background:linear-gradient(135deg,#1E9E8A,#2BB673);box-shadow:0 6px 18px -6px rgba(20,130,110,.8)}' +
    '#bm-hoi .dcz{font-size:19px;line-height:1.55;font-weight:500}#bm-hoi .dcp{font-family:Inter,system-ui,sans-serif;font-weight:700;color:#D2551F;font-size:13.5px;line-height:1.45;margin-top:3px}#bm-hoi.dark .dcp{color:#FFA36B}' +
    '#bm-hoi .dcv{font-size:15.5px;line-height:1.5;margin-top:8px;padding-top:8px;border-top:1px dashed var(--h-line);font-weight:600}#bm-hoi .dcv.w{color:var(--h-mut);font-weight:600}' +
    '#bm-hoi .dcf{display:flex;justify-content:space-between;align-items:center;margin-top:6px}#bm-hoi .dcf button{border:0;background:var(--h-soft);border-radius:999px;padding:5px 12px;font-weight:800;font-size:13px;cursor:pointer;color:var(--h-ink)}' +
    '#bm-hoi .tapt{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:47;transform:translate(-50%,8px);background:#3B2414;color:#fff;font-weight:800;font-size:13.5px;padding:9px 14px;border-radius:14px;white-space:nowrap;box-shadow:0 8px 20px -8px rgba(0,0,0,.45);opacity:0;transition:.3s;pointer-events:none}' +
    '#bm-hoi .tapt.on{opacity:1;transform:translate(-50%,0)}' +
    /* ⭐ sổ từ */
    '#bm-hoi .sv{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:var(--h-soft);cursor:pointer;display:grid;place-items:center;color:var(--h-mut);transition:transform .15s}' +
    '#bm-hoi .sv:active{transform:scale(.86)}#bm-hoi .sv svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}' +
    '#bm-hoi .sv.on{background:#FFF1B8;color:#E0A100}#bm-hoi .sv.on svg{fill:currentColor}#bm-hoi.dark .sv.on{background:#4A3B12;color:#FFD54A}' +
    '#bm-hoi .pkh .sv,#bm-hoi .pkh .sp{width:40px;height:40px}' +
    '#bm-hoi .fpb{position:fixed;inset:0;z-index:2147481002;background:rgba(40,20,5,.36);display:none;align-items:flex-end;justify-content:center}#bm-hoi .fpb.on{display:flex}' +
    '#bm-hoi .fp{width:min(430px,100%);max-height:82vh;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--h-bg);border-radius:24px 24px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px -12px rgba(80,35,5,.45);animation:bmHoiIn .22s cubic-bezier(.2,.9,.3,1.1)}' +
    '@media (min-width:700px){#bm-hoi .fpb{align-items:center}#bm-hoi .fp{border-radius:24px;padding-bottom:16px}}' +
    '#bm-hoi .fph{display:flex;align-items:center;gap:12px;margin:0 0 12px}#bm-hoi .fpt{font-weight:900;font-size:16px}' +
    '#bm-hoi .fpl{display:flex;flex-direction:column;gap:7px}' +
    '#bm-hoi .fpi{display:flex;align-items:center;gap:10px;width:100%;border:0;background:var(--h-card);border-radius:14px;padding:12px;box-shadow:inset 0 0 0 1.5px var(--h-line);cursor:pointer;text-align:left;font-weight:800;font-size:15px;min-height:48px}' +
    '#bm-hoi .fpi.on{box-shadow:inset 0 0 0 2px var(--fc-c);background:var(--fc-bg)}' +
    '#bm-hoi .fpi .dot{flex:none;width:14px;height:14px;border-radius:5px;background:var(--fc-c)}#bm-hoi .fpi .n{flex:1;min-width:0;word-break:break-word}#bm-hoi .fpi .c{font-size:12.5px;color:var(--h-mut);font-weight:700}#bm-hoi .fpi .ck{width:18px;color:var(--fc-c);font-weight:900;font-size:17px;text-align:center}' +
    '#bm-hoi .fpn{display:flex;gap:8px;margin-top:10px}#bm-hoi .fpn input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:14px;border:2px solid var(--h-line);background:var(--h-card);color:var(--h-ink);outline:none}#bm-hoi .fpn input:focus{border-color:var(--h-acc)}' +
    '#bm-hoi .btn{flex:none;border:0;border-radius:14px;background:linear-gradient(135deg,var(--h-acc),#F5A443);color:#fff;font-weight:900;padding:0 16px;cursor:pointer;font-size:14.5px;min-height:44px}#bm-hoi .btn.g{background:var(--h-card);color:var(--h-ink);box-shadow:inset 0 0 0 1.5px var(--h-line)}' +
    '#bm-hoi .tst{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));z-index:2147481003;transform:translate(-50%,10px);background:#3B2414;color:#fff;font-weight:800;font-size:14px;padding:10px 16px;border-radius:14px;opacity:0;transition:.25s;pointer-events:none;max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 8px 20px -8px rgba(0,0,0,.45)}#bm-hoi .tst.on{opacity:1;transform:translate(-50%,0)}' +
    '#bm-hoi .k0{--fc-bg:#FFE9CF;--fc-c:#E9791A}#bm-hoi .k1{--fc-bg:#DDF3E4;--fc-c:#1F9D5C}#bm-hoi .k2{--fc-bg:#DDEBFF;--fc-c:#2F7BEA}#bm-hoi .k3{--fc-bg:#FBE1EC;--fc-c:#D9487F}#bm-hoi .k4{--fc-bg:#ECE5FF;--fc-c:#7B5CE6}#bm-hoi .k5{--fc-bg:#FFF2B8;--fc-c:#C98F00}' +
    '#bm-hoi.dark .k0{--fc-bg:#4A3420;--fc-c:#FFA45C}#bm-hoi.dark .k1{--fc-bg:#1F3A2B;--fc-c:#6FDDA0}#bm-hoi.dark .k2{--fc-bg:#1F2F48;--fc-c:#86B6FF}#bm-hoi.dark .k3{--fc-bg:#47253A;--fc-c:#FF8DB8}#bm-hoi.dark .k4{--fc-bg:#33284A;--fc-c:#B9A4FF}#bm-hoi.dark .k5{--fc-bg:#463D16;--fc-c:#FFD54A}' +
    '#bm-hoi .so-h{display:flex;align-items:center;gap:8px;margin:2px 0 10px;min-height:40px}#bm-hoi .so-h .t{flex:1;min-width:0;font-weight:900;font-size:17.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#bm-hoi .ib{flex:none;min-width:40px;height:40px;border-radius:13px;border:0;background:var(--h-card);box-shadow:inset 0 0 0 1px var(--h-line);cursor:pointer;font-size:17px;font-weight:900;display:grid;place-items:center;padding:0 8px}#bm-hoi .ib.bk2{font-size:24px;line-height:1}#bm-hoi .ib.del{background:var(--h-red);color:#fff;box-shadow:none;font-size:13.5px}' +
    '#bm-hoi .fg{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '#bm-hoi .fc{border:0;border-radius:18px;padding:12px 12px 11px;text-align:left;cursor:pointer;background:var(--fc-bg);min-height:108px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;transition:transform .15s}#bm-hoi .fc:active{transform:scale(.97)}' +
    '#bm-hoi .fc .pv{font-family:var(--h-zh);font-size:22px;font-weight:600;color:var(--fc-c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:30px}' +
    '#bm-hoi .fc .fn{font-weight:900;font-size:15px;line-height:1.25;word-break:break-word}#bm-hoi .fc .fk{font-size:12.5px;font-weight:800;color:var(--h-mut);margin-top:1px}' +
    '#bm-hoi .fc.add{background:none;border:2px dashed var(--h-line);align-items:center;justify-content:center;color:var(--h-mut);font-weight:900;font-size:14.5px}' +
    '#bm-hoi .so-t{display:flex;gap:8px;align-items:center;margin:0 0 10px;flex-wrap:wrap}#bm-hoi .so-t .st{margin-left:auto;padding:0 4px}' +
    '#bm-hoi .tg{border:0;border-radius:999px;background:var(--h-card);box-shadow:inset 0 0 0 1.5px var(--h-line);font-weight:900;font-size:14px;padding:9px 14px;cursor:pointer;color:var(--h-ink)}#bm-hoi .tg.on{background:var(--h-ink);color:var(--h-bg);box-shadow:none}#bm-hoi .tg.go2{background:linear-gradient(135deg,var(--h-acc),#F5A443);color:#fff;box-shadow:0 3px 10px -4px rgba(200,90,10,.8)}#bm-hoi .tg:disabled{opacity:.45}' +
    '#bm-hoi .so-a{position:relative;margin:0 0 10px}#bm-hoi .so-a input{width:100%;font:inherit;font-size:16px;padding:10px 14px;border-radius:14px;border:2px dashed var(--h-line);background:transparent;color:var(--h-ink);outline:none}#bm-hoi .so-a input:focus{border-style:solid;border-color:var(--h-acc);background:var(--h-card)}' +
    '#bm-hoi .soadd{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}#bm-hoi .soadd:empty{display:none}#bm-hoi .soadd .chip span{font-family:Inter,system-ui,sans-serif;font-size:12px;color:var(--h-mut);font-weight:700}#bm-hoi .soadd .chip.ok{opacity:.55}' +
    '#bm-hoi .wr{background:var(--h-card);border-radius:16px;margin-bottom:8px;box-shadow:0 0 0 1px var(--h-line);overflow:hidden}' +
    '#bm-hoi .wh{display:flex;align-items:center;gap:10px;padding:9px 8px 9px 12px;cursor:pointer}#bm-hoi .wr .rm{-webkit-line-clamp:2}' +
    '#bm-hoi .wm{transition:filter .2s,opacity .2s}#bm-hoi .so-sc.hide .wr:not(.ex) .wm{filter:blur(7px);opacity:.55}' +
    '#bm-hoi .wx{padding:0 12px 12px;border-top:1px dashed var(--h-line)}#bm-hoi .wx .rm{display:block;-webkit-line-clamp:unset;font-size:14.5px;margin-top:8px}' +
    '#bm-hoi .ws{display:flex;gap:8px;align-items:flex-start;background:var(--h-soft);border-radius:12px;padding:7px 8px 7px 12px;margin-top:9px;font-size:16.5px;line-height:1.5}#bm-hoi .ws>span{flex:1;padding-top:2px}#bm-hoi .ws b{color:#D2551F}#bm-hoi.dark .ws b{color:#FFA36B}#bm-hoi .ws .sp{width:32px;height:32px;font-size:14px;background:var(--h-card)}' +
    '#bm-hoi .cd{position:relative;background:var(--h-card);border-radius:24px;box-shadow:0 0 0 1px var(--h-line),0 12px 30px -16px rgba(120,60,20,.45);min-height:min(300px,42vh);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:22px 18px;cursor:pointer;user-select:none;-webkit-user-select:none}' +
    '#bm-hoi .cdw{font-family:var(--h-zh);font-size:58px;font-weight:600;line-height:1.15;word-break:break-all}#bm-hoi .cd .rp{font-size:20px;margin-top:10px}#bm-hoi .cdm{font-size:16px;font-weight:700;margin-top:6px;line-height:1.45}#bm-hoi .cd .ws{text-align:left;width:100%}#bm-hoi .cd .st{margin-top:14px}' +
    '#bm-hoi .cd .bar{position:absolute;left:0;right:0;top:0;height:5px;border-radius:24px 24px 0 0;background:var(--fc-c);opacity:.85}' +
    '#bm-hoi .cdn{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:14px}#bm-hoi .cdn .btn{min-width:64px;font-size:20px}#bm-hoi .cdn .sp{width:46px;height:46px}' +
    '@media (max-width:430px){#bm-hoi .hd>img{display:none}#bm-hoi .tabs button{font-size:13.5px;padding:8px 2px}}' +
    '@media (prefers-reduced-motion:reduce){#bm-hoi *{animation:none!important;transition:none!important}}';
  // khung nằm trong Shadow DOM để CSS của từng trang không lọt vào (và ngược lại)
  var host = document.createElement('div'); host.id = 'bm-hoi-host';
  var hs = document.createElement('style'); hs.textContent = '@media print{#bm-hoi-host{display:none!important}}#bm-hoi-host{all:initial}'; document.head.appendChild(hs);
  var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

  var LEc = window.BM_LE && window.BM_LE(), MASCOT = BASE + 'shared/' + (LEc ? 'le/' + LEc.id : 'banhmi') + '.svg';
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>';
  var root = document.createElement('div'); root.id = 'bm-hoi';
  var stl = document.createElement('style'); stl.textContent = shadow === host ? CSS : CSS.replace(/#bm-hoi \*\{box-sizing:border-box\}/, '#bm-hoi *,#bm-hoi{box-sizing:border-box}');
  shadow.appendChild(stl);
  root.innerHTML =
    '<button class="hf" type="button" aria-label="Tra từ nhanh và hỏi đáp tiếng Trung" title="Tra từ · Hỏi đáp"><img src="' + MASCOT + '" alt=""><span class="bd"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg></span></button>' +
    '<div class="tip">🔍 Tra từ · 💬 Hỏi đáp</div>' +
    '<div class="bk"></div>' +
    '<div class="pn" role="dialog" aria-label="Tra từ và hỏi đáp">' +
      '<div class="hd"><img src="' + MASCOT + '" alt=""><div class="tabs" role="tablist"><button type="button" data-t="tra">🔍 Tra từ</button><button type="button" data-t="so">⭐ Sổ từ</button><button type="button" data-t="hoi">💬 Hỏi đáp</button></div><button class="x" type="button" aria-label="Đóng">×</button></div>' +
      '<div class="bd2">' +
        '<div class="pg" data-p="tra"><div class="sb"><input class="q" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Chữ Hán, pinyin, Hán Việt hoặc tiếng Việt"><button class="clr" type="button" aria-label="Xoá">✕</button><button class="pen" type="button" aria-label="Viết tay" title="Viết tay chữ Hán">✍️</button></div>' +
          '<div class="hw"><div class="hwc"><span class="hwn">Viết 1 chữ vào ô bên dưới, rồi chạm chữ đúng ở đây</span></div><div class="hwb"><div class="hwp"><div class="gd"></div><div class="ph">✍️ Viết chữ Hán ở đây<br>(ngón tay, chuột hoặc bút)</div><canvas></canvas></div>' +
          '<div class="hwk"><button type="button" class="hwu"><b>↶</b>Xoá nét</button><button type="button" class="hwx"><b>🗑</b>Viết lại</button><button type="button" class="hwd"><b>⌫</b>Xoá chữ</button></div></div></div>' +
          '<div class="sc tra-sc"></div></div>' +
        '<div class="pg" data-p="so"><div class="sc so-sc"></div></div>' +
        '<div class="pg" data-p="hoi"><div class="tb"><button type="button" class="pyb">拼 Pinyin</button><button type="button" class="newc">🧹 Hỏi chuyện mới</button></div><div class="sc hoi-sc"><div class="ms"></div></div>' +
          '<div class="cb"><textarea rows="1" enterkeyhint="send" placeholder="Hỏi về ngữ pháp, từ vựng…"></textarea><button class="go" type="button" aria-label="Gửi">' + SEND + '</button></div></div>' +
      '</div>' +
    '</div>';
  shadow.appendChild(root); document.body.appendChild(host);
  function syncTheme() { root.classList.toggle('dark', document.documentElement.getAttribute('data-theme') === 'dark'); if (window.__bmHwRedraw) window.__bmHwRedraw(); }
  syncTheme(); addEventListener('bm-theme', function () { setTimeout(syncTheme, 0); });
  if (window.MutationObserver) new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  var fab = $('.hf'), tip = $('.tip'), pn = $('.pn'), bk = $('.bk'), qIn = $('input.q'), traSc = $('.tra-sc'), msBox = $('.ms'), hoiSc = $('.hoi-sc'), ta = $('.cb textarea'), goB = $('.go');
  // gõ trong khung không làm phím tắt của trang chạy (video, bài thi…)
  ['keydown', 'keyup', 'keypress'].forEach(function (t) { pn.addEventListener(t, function (e) { if (e.key === 'Escape' && t === 'keydown') close(); e.stopPropagation(); }); });

  /* ======================= vị trí nút: tránh che thanh nút cố định của trang ======================= */
  var pos = lg('bm.fab.pos2', null) || { s: 'r', b: 18 };   // pos2: bỏ chỗ cũ lỡ bị kéo lung tung (12/2026), về lại góc phải dưới
  var SAFE = 0;
  (function () { var p = document.createElement('div'); p.style.cssText = 'position:fixed;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden'; document.body.appendChild(p); SAFE = p.offsetHeight || 0; p.remove(); })();
  var curB = -1, kbHide = false;
  function vh() { return window.innerHeight || document.documentElement.clientHeight; }
  function own(el) { return !!el && (el === host || el === root || root.contains(el)); }
  function obstacleAt(x, y) {
    if (!document.elementsFromPoint) return null;
    var els = document.elementsFromPoint(x, y), H = vh();
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (own(el) || el === document.body || el === document.documentElement) continue;
      for (var a = el; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
        if (own(a)) break;
        var cs = getComputedStyle(a);
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          var r = a.getBoundingClientRect();
          if (cs.position === 'sticky' && r.bottom < H - 4) break;
          if (r.height > H * 0.45 || cs.visibility === 'hidden' || +cs.opacity < 0.5) break;
          if (r.top > H - 2 || r.bottom < 0) break;
          return r;
        }
      }
    }
    return null;
  }
  function place(force) {
    if (root.classList.contains('open') && !force) return;
    var H = vh(), W = document.documentElement.clientWidth || innerWidth, S = 58, m = 16;
    var b = Math.max(8, pos.b || 18) + SAFE, x0 = pos.s === 'l' ? m : W - m - S;
    for (var k = 0; k < 5; k++) {
      var top = H - b - S, pts = [[x0 + S / 2, top + 4], [x0 + S / 2, top + S - 4], [x0 + 4, top + S / 2], [x0 + S - 4, top + S / 2], [x0 + S / 2, top + S / 2]], hit = null;
      for (var i = 0; i < pts.length && !hit; i++) if (pts[i][1] > 0 && pts[i][1] < H) hit = obstacleAt(pts[i][0], pts[i][1]);
      if (!hit) break;
      b = H - hit.top + 10;
    }
    b = Math.min(b, H - S - 70);
    // iPad/iPhone app màn hình chính: gõ phím xong khung trang có lúc kẹt ngắn hơn màn hình → hạ nút xuống đúng đáy chỗ đang nhìn
    var v = window.visualViewport, off = v && !kbHide ? Math.round(v.offsetTop + v.height - H) : 0;
    if (off > 0) b -= off;
    if (b !== curB) { curB = b; fab.style.bottom = b + 'px'; }
    fab.style.left = pos.s === 'l' ? m + 'px' : ''; fab.style.right = pos.s === 'l' ? 'auto' : '';
    var hide = !!(document.fullscreenElement || document.webkitFullscreenElement) || kbHide;
    fab.classList.toggle('gone', hide || root.classList.contains('open'));
  }
  var plT = 0;
  function placeSoon() { if (plT) return; plT = setTimeout(function () { plT = 0; place(); }, 120); }
  addEventListener('resize', placeSoon); addEventListener('scroll', placeSoon, { passive: true });
  document.addEventListener('fullscreenchange', placeSoon); document.addEventListener('webkitfullscreenchange', placeSoon);
  setInterval(function () { if (document.visibilityState === 'visible') place(); }, 1200);
  // bàn phím điện thoại đang mở để gõ vào trang → giấu nút cho đỡ vướng
  if (window.visualViewport) visualViewport.addEventListener('resize', function () {
    var a = document.activeElement, typing = a && !own(a) && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    var k = typing && visualViewport.height < vh() * 0.78;
    if (k !== kbHide) { kbHide = k; place(); } else placeSoon();
  });
  document.addEventListener('focusout', function () { setTimeout(function () { if (kbHide) { kbHide = false; place(); } }, 300); });

  /* kéo nút sang chỗ khác (giữ và kéo), bấm nhẹ = mở */
  var drag = null;
  fab.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    var r = fab.getBoundingClientRect();
    // phải GIỮ ~0,4 giây mới kéo được → lướt trang lỡ chạm vào nút cũng không làm nút chạy lung tung
    drag = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, on: false, ok: false, id: e.pointerId };
    var me = drag; drag.tm = setTimeout(function () { if (drag === me) { me.ok = true; fab.classList.add('drag'); } }, 400);
  });
  fab.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var mv = Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y);
    if (!drag.ok) { if (mv > 10) { clearTimeout(drag.tm); drag = null; fab.__noclick = Date.now(); } return; }
    if (!drag.on && mv > 4) {
      drag.on = true; try { fab.setPointerCapture(drag.id); } catch (x) {}
      tip.classList.remove('on');
    }
    if (drag.on) {
      e.preventDefault();
      fab.style.left = Math.max(4, Math.min(innerWidth - 62, e.clientX - drag.dx)) + 'px'; fab.style.right = 'auto';
      fab.style.bottom = Math.max(4, vh() - (e.clientY - drag.dy) - 58) + 'px';
    }
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag; drag = null; clearTimeout(d.tm);
    if (!d.on) { fab.classList.remove('drag'); return; }
    fab.classList.remove('drag');
    var r = fab.getBoundingClientRect();
    pos = { s: r.left + 29 < (document.documentElement.clientWidth || innerWidth) / 2 ? 'l' : 'r', b: Math.round(Math.max(8, vh() - r.bottom - SAFE)) };
    ls('bm.fab.pos2', pos); curB = -1; place();
    fab.__noclick = Date.now();
  }
  fab.addEventListener('pointerup', endDrag); fab.addEventListener('pointercancel', endDrag);
  fab.addEventListener('click', function () { if (fab.__noclick && Date.now() - fab.__noclick < 400) return; open(); });

  // lời nhắc nhỏ cho mấy lần đầu
  (function () {
    var n = lg('bm.fab.seen', 0); if (n >= 3) return; ls('bm.fab.seen', n + 1);
    setTimeout(function () {
      if (root.classList.contains('open') || fab.classList.contains('gone')) return;
      var r = fab.getBoundingClientRect();
      tip.style.bottom = (vh() - r.top + 8) + 'px';
      if (pos.s === 'l') { tip.style.left = '12px'; tip.style.right = 'auto'; } else { tip.style.right = '12px'; tip.style.left = 'auto'; }
      tip.classList.add('on'); setTimeout(function () { tip.classList.remove('on'); }, 4200);
    }, 1500);
  })();

  /* ======================= mở / đóng ======================= */
  var tab = { hoi: 'hoi', so: 'so' }[lg('bm.hoi.tab', 'tra')] || 'tra', opened = false;
  function phone() { return (document.documentElement.clientWidth || innerWidth) < 700; }
  function fit() {
    if (!root.classList.contains('open')) return;
    if (!phone()) { var pb = Math.max(18, curB > 0 ? curB : 18); pn.style.top = ''; pn.style.bottom = pb + 'px'; pn.style.height = Math.min(660, vh() - pb - 78) + 'px'; return; }
    var v = window.visualViewport, H = v ? v.height : innerHeight, T = v ? v.offsetTop : 0;
    var kb = v && v.height < innerHeight * 0.78;
    var h = kb ? H - 6 : Math.round(H * 0.84);
    pn.style.height = h + 'px'; pn.style.top = (T + H - h) + 'px'; pn.style.bottom = 'auto';
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  addEventListener('resize', fit);
  function selText() {
    try { var s = String(window.getSelection() || '').trim(); if (s && HAN.test(s) && s.length <= 30) return s.replace(/\s+/g, ''); } catch (e) {}
    return '';
  }
  var lastSel = null;   // chữ Hán vừa bôi đen (điện thoại: chạm nút góc là bỏ chọn mất, nên nhớ lại 20 giây)
  function open(t, q) {
    var sel = q || selText() || (lastSel && Date.now() - lastSel.at < 20000 ? lastSel.t : '');
    lastSel = null;
    if (sel) { t = 'tra'; qIn.value = sel; }
    if (t) tab = t;
    root.classList.add('open'); pn.classList.toggle('l', pos.s === 'l');
    place(true); fit(); setTab(tab);
    if (!opened) { opened = true; }
    if (tab === 'tra') { runSearch(); if (hwOn) hwShow(); else if (!phone() || !qIn.value) focusLater(qIn); }
    else if (tab === 'so') drawSo();
    else { renderChat(); scrollChat(); if (!phone()) focusLater(ta); }
    loadData();
  }
  function focusLater(el) { setTimeout(function () { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }, 60); }
  function close() {
    root.classList.remove('open'); stopSay();
    try { var ae = (shadow.activeElement) || (own(document.activeElement) && document.activeElement); if (ae && ae.blur) ae.blur(); } catch (e) {}
    curB = -1; place();
  }
  window.BM_HOI = { open: open, close: close, lookup: function (w) { if (w) open('tra', w); else { qIn.value = ''; open('tra'); } }, ask: function (q) { open('hoi'); if (q) send(q); }, so: function () { open('so'); } };
  $('.x').onclick = close; bk.onclick = close;
  bk.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  function setTab(t) {
    tab = t; ls('bm.hoi.tab', t);
    $$('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-selected', b.dataset.t === t); });
    $$('.pg').forEach(function (p) { p.classList.toggle('on', p.dataset.p === t); });
  }
  $$('.tabs button').forEach(function (b) {
    b.onclick = function () { setTab(b.dataset.t); if (b.dataset.t === 'so') { soCard = null; drawSo(); return; } if (b.dataset.t === 'hoi') { renderChat(); scrollChat(); if (!phone()) focusLater(ta); } else { runSearch(); if (hwOn) hwShow(); else if (!phone()) focusLater(qIn); } };
  });
  // đang mở khung trên máy tính: bôi đen chữ Hán trên trang → tự tra
  var selT = 0;
  document.addEventListener('selectionchange', function () {
    if (!root.classList.contains('open') || tab !== 'tra' || phone()) return;
    clearTimeout(selT); selT = setTimeout(function () {
      var s = window.getSelection(); if (!s || !s.anchorNode || own(s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode)) return;
      var t = selText(); if (t && t !== qIn.value) { qIn.value = t; runSearch(); }
    }, 350);
  });

  /* ======================= phát âm ======================= */
  var AU = null, playBtn = null;
  function mark(btn) { if (playBtn) playBtn.classList.remove('on'); playBtn = btn || null; if (playBtn) playBtn.classList.add('on'); }
  function stopSay() { try { if (AU) AU.pause(); } catch (e) {} try { if (window.BMVoice) BMVoice.stop(); } catch (e) {} mark(null); }
  var voiceP = null;
  function voice() {
    if (window.BMVoice) return Promise.resolve(window.BMVoice);
    if (!voiceP) voiceP = loadScript(BASE + 'shared/voice.js?v=2').then(function () { return window.BMVoice; }, function () { voiceP = null; return null; });
    return voiceP;
  }
  var TONE = {}; 'āáǎà|ēéěè|īíǐì|ōóǒò|ūúǔù|ǖǘǚǜ'.split('|').forEach(function (g, i) { for (var k = 0; k < 4; k++) TONE[g[k]] = ['a', 'e', 'i', 'o', 'u', 'v'][i] + (k + 1); });
  function tone3(p) {
    var t = '5', o = String(p || '').trim().toLowerCase().replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, function (c) { t = TONE[c][1]; return TONE[c][0]; }).replace(/ü/g, 'v');
    return /^[a-z]+$/.test(o) ? o + t : '';
  }
  function sayText(text, btn) {
    stopSay(); mark(btn);
    voice().then(function (V) {
      if (!V || playBtn !== btn) { mark(null); return; }
      V.speak(text, { rate: 0.9 }).then(function () { if (playBtn === btn) mark(null); }, function () { mark(null); });
    });
  }
  function sayChar(ch, py, btn) {
    var f = tone3(py);
    if (!f || ch.length !== 1) return sayText(ch, btn);
    stopSay(); mark(btn);
    if (!AU) { AU = new Audio(); AU.preload = 'auto'; }
    AU.onended = function () { if (playBtn === btn) mark(null); };
    AU.onerror = function () { if (playBtn === btn) sayText(ch, btn); };
    AU.src = BASE + 'audio/py/' + f + '.mp3';
    var pr = AU.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name !== 'AbortError' && playBtn === btn) sayText(ch, btn); });
  }

  /* ======================= từ điển ======================= */
  var IDX = new Map(), LIST = null, vocP = null, dictP = null, dictOK = false, prepped = 0;
  function minL(n) { if (!n) return 0; var s = String(n), m = 9; for (var i = 0; i < s.length; i++) { var d = +s[i]; if (d && d < m) m = d; } return m === 9 ? 0 : m; }
  function ent(w) { var e = IDX.get(w); if (!e) { e = { w: w, raw: null, v: null, lv: 0 }; IDX.set(w, e); LIST = null; } return e; }
  function loadData() {
    if (!vocP) vocP = fetch(BASE + 'trasua/data/vocab.json?v=20261120c').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
      a.forEach(function (x) { var e = ent(x[0]); if (!e.v) { e.v = x; e.lv = minL(x[4]) || minL(x[6]) || minL(x[5]) || 0; } });
      LIST = null; prepped = 0; if (root.classList.contains('open') && tab === 'tra') runSearch();
    }).catch(function () { vocP = null; });
    if (!dictP) dictP = fetch(BASE + 'dict.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
      var i = 0, n = txt.length;
      while (i < n) {
        var j = txt.indexOf('\n', i); if (j < 0) j = n;
        var t = txt.indexOf('\t', i);
        if (t > i && t < j) { var e = ent(txt.slice(i, t)); e.raw = txt.slice(t + 1, j).replace(/\r$/, ''); e._r = null; }
        i = j + 1;
      }
      dictOK = true; LIST = null; prepped = 0;
      if (root.classList.contains('open') && tab === 'tra') runSearch();
    }).catch(function () { dictP = null; });
    return Promise.all([vocP, dictP]);
  }
  // các cách đọc: [{p, hv, m}]
  function reads(e) {
    if (e._r) return e._r;
    var out = [];
    if (e.raw) e.raw.split('\t').forEach(function (s) { var a = s.split('|'); if (a.length >= 3) out.push({ p: a[0], hv: a[1] === '_' ? '' : a[1].replace(/_/g, '…'), m: a.slice(2).join('|') }); });
    if (!out.length && e.v) out.push({ p: e.v[1], hv: e.v[2], m: e.v[3] });
    e._r = out; return out;
  }
  function fold(s) { return String(s).toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); }
  // pinyin → phần chữ (không dấu, ü = v) + dãy thanh (1–5)
  function pyKey(p) {
    var base = '', tones = '';
    String(p).toLowerCase().split(/[\s·,，'’\-]+/).forEach(function (syl) {
      if (!syl) return;
      var t = 0;
      syl = syl.replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, function (c) { t = +TONE[c][1]; return TONE[c][0]; }).replace(/ü|u:/g, 'v');
      var dm = syl.match(/([1-5])$/); if (dm) { t = +dm[1]; syl = syl.slice(0, -1); }
      syl = syl.replace(/[^a-z]/g, ''); if (!syl) return;
      base += syl; tones += t || 5;
    });
    return { b: base, t: tones };
  }
  function list() {
    if (!LIST) { LIST = []; IDX.forEach(function (e) { if (e.raw || e.v) LIST.push(e); }); prepped = 0; }
    return LIST;
  }
  function prep() {
    var L = list(); if (prepped === L.length) return L;
    for (var i = 0; i < L.length; i++) {
      var e = L[i]; if (e._k) continue;
      e._k = reads(e).map(function (r) { var k = pyKey(r.p); return { b: k.b, bu: k.b.replace(/v/g, 'u'), t: k.t, hv: r.hv.toLowerCase(), hvf: fold(r.hv), m: r.m.toLowerCase() }; });
    }
    prepped = L.length; return L;
  }
  function rank(e) { return (e.lv || 10) * 100 + Math.min(e.w.length, 9) * 10 + (e.v ? 0 : 5); }
  var VIET = /[ăâêôơưđảãạẻẽẹỉĩịỏõọủũụỳỷỹỵýằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữự]/i, PYONLY = /[āēīōūǎěǐǒǔǖǘǚǜü1-5]/i;
  function segment(t) {
    var out = [], i = 0;
    while (i < t.length) {
      if (!HAN.test(t[i])) { i++; continue; }
      var L = Math.min(8, t.length - i), got = 0;
      for (; L >= 1; L--) { var s = t.substr(i, L), e = IDX.get(s); if (e && (e.raw || e.v)) { out.push(e); got = L; break; } }
      i += got || 1;
    }
    return out;
  }
  function search(q) {
    q = q.trim(); if (!q) return { items: [] };
    if (HAN.test(q)) {
      var h = (q.match(HANS) || []).join(''), ex = IDX.get(h), res = [], seen = {};
      var add = function (e, s) { if (!e || seen[e.w] || !(e.raw || e.v)) return; seen[e.w] = 1; res.push({ e: e, s: s }); };
      if (ex) add(ex, 0);
      if (h.length >= 3 && !(ex && (ex.raw || ex.v))) {
        var sg = segment(h); if (sg.length > 1) return { seg: sg, items: [] };
        sg.forEach(function (e) { add(e, 0); });
      }
      var L = list(), pre = [], con = [];
      if (h.length <= 4) for (var i = 0; i < L.length; i++) {
        var w = L[i].w; if (w === h || w.length > 12) continue;
        if (w.indexOf(h) === 0) pre.push(L[i]); else if (w.indexOf(h) > 0) con.push(L[i]);
      }
      pre.sort(function (a, b) { return rank(a) - rank(b); }); con.sort(function (a, b) { return rank(a) - rank(b); });
      pre.forEach(function (e) { add(e, 1); }); con.forEach(function (e) { add(e, 2); });
      return { items: res };
    }
    var L2 = prep(), ql = q.toLowerCase().normalize('NFC').replace(/\s+/g, ' '), viet = VIET.test(ql), pyOnly = !viet && PYONLY.test(ql);
    var ascii = !/[^\x00-\x7f]/.test(ql), k = pyKey(ql), qb = k.b, hasT = /[1-5]/.test(ql) || /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(ql);
    var qtm = '', qf = fold(ql), best = new Map();
    for (var c0 = 0; c0 < ql.length; c0++) { var ch0 = ql[c0]; if (TONE[ch0]) qtm += TONE[ch0][1]; else if (/[1-4]/.test(ch0)) qtm += ch0; }
    function put(e, s) { var o = best.get(e); if (o == null || s < o) best.set(e, s); }
    var doPy = !viet && qb.length >= 1, doHv = !pyOnly, doM = !pyOnly && !ascii && ql.length >= 2;
    for (var j = 0; j < L2.length; j++) {
      var e = L2[j], ks = e._k;
      for (var r = 0; r < ks.length; r++) {
        var x = ks[r];
        if (doPy && (x.b === qb || x.bu === qb)) {
          if (!hasT || x.t.replace(/5/g, '') === qtm) put(e, 0);
        } else if (doPy && !hasT && qb.length >= 3 && x.b.indexOf(qb) === 0 && x.b.length <= qb.length + 6) put(e, 4);
        if (doHv && x.hv) {
          if (x.hv === ql || (x.hv.indexOf(',') > 0 && x.hv.split(/,\s*/).indexOf(ql) >= 0)) put(e, 1);
          else if (ascii && (x.hvf === qf || (x.hvf.indexOf(',') > 0 && x.hvf.split(/,\s*/).indexOf(qf) >= 0))) put(e, 2);
        }
        if (doM && x.m.indexOf(ql) >= 0) {
          var segs = x.m.split(/[;；]/), sc = 9;
          for (var g = 0; g < segs.length && sc > 1.5; g++) {
            var sgm = segs[g].replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
            if (sgm === ql) sc = 1.5;
            else if ((' ' + sgm + ' ').indexOf(' ' + ql + ' ') >= 0) sc = Math.min(sc, sgm.indexOf(ql) === 0 ? 3 : 5);
          }
          if (sc < 9) put(e, sc);
        }
      }
    }
    var arr = []; best.forEach(function (s, e) { arr.push({ e: e, s: s }); });
    arr.sort(function (a, b) { return a.s - b.s || rank(a.e) - rank(b.e); });
    return { items: arr };
  }

  /* ---------- hiện kết quả ---------- */
  var shown = 40, lastQ = null, lastRes = null, srT = 0;
  function lvTag(e) { return e.lv ? '<span class="lv">HSK ' + (e.lv >= 7 ? '7–9' : e.lv) + '</span>' : ''; }
  function uniq(a) { var o = []; a.forEach(function (x) { if (x && o.indexOf(x) < 0) o.push(x); }); return o; }
  function rowHTML(e, i, exp) {
    var rs = reads(e), ps = uniq(rs.map(function (r) { return r.p; })), hv = uniq(rs.map(function (r) { return r.hv; }));
    var h = '<div class="r' + (exp ? ' ex' : '') + '" data-i="' + i + '"><div class="rh"><div class="rw">' + esc(e.w) + '</div><div class="ri"><div class="rp">' + esc(ps.join(' / ')) + '</div>' +
      '<div class="rv">' + (hv.length ? esc(hv.join(' / ')) : '') + lvTag(e) + '</div><div class="rm">' + esc(rs.map(function (r) { return r.m; }).join(' · ')) + '</div></div>' +
      '<button class="sv' + (isSaved(e.w) ? ' on' : '') + '" type="button" data-sv="' + i + '" aria-label="Lưu vào sổ từ" title="Lưu vào sổ từ">' + STAR + '</button>' +
      '<button class="sp" type="button" data-say="' + i + '" aria-label="Nghe đọc">🔊</button></div><div class="rd">';
    rs.forEach(function (r, k) {
      h += '<div class="rr">' + (rs.length > 1 ? '<button class="sp" type="button" data-say="' + i + '" data-k="' + k + '" aria-label="Nghe">🔊</button>' : '') +
        '<div class="ri"><span class="rp">' + esc(r.p) + '</span>' + (r.hv ? ' <span class="rv">· ' + esc(r.hv) + '</span>' : '') + '<div>' + esc(r.m) + '</div></div></div>';
    });
    h += '<div class="ac"><a href="' + BASE + 'chu-han/?c=' + encodeURIComponent(e.w) + '" data-bm-go="soichu">🔍 Soi chữ</a><button type="button" data-ask="' + i + '">💬 Hỏi cách dùng</button></div></div></div>';
    return h;
  }
  var CUR = [];
  function runSearch() {
    var q = qIn.value; ss('bm.tra.q', q);
    $('.sb').classList.toggle('has', !!q);
    if (q === lastQ && lastRes && LIST && prepped) { draw(); return; }
    var r = search(q); lastQ = q; lastRes = r; shown = 40; draw();
  }
  function loadingNote() { return !dictOK ? '<div class="st">⏳ Đang tải từ điển đầy đủ (lần đầu hơi lâu một chút)…</div>' : ''; }
  function draw() {
    var q = qIn.value.trim(), r = lastRes || { items: [] }, h = '';
    if (!q) {
      var rec = lg('bm.tra.recent', []);
      h += '<div class="hint">Gõ <b>chữ Hán</b> (爱), <b>pinyin</b> (ai, ài, ai4), <b>Hán Việt</b> (ái) hoặc <b>tiếng Việt</b> (yêu). Dán cả câu tiếng Trung để tách từ. Không biết cách đọc thì bấm <b>✍️</b> để viết tay.' + (phone() ? '' : ' Bôi đen chữ Hán trên trang cũng tự tra.') + '</div>';
      if (rec.length) h += '<div class="gh">Vừa tra</div><div class="chips">' + rec.map(function (w) { return '<button type="button" class="chip zh" data-w="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>';
      else h += '<div class="gh">Thử tra</div><div class="chips">' + ['爱', 'xuexi', 'hạnh phúc', 'liǎojiě', '把'].map(function (w) { return '<button type="button" class="chip' + (HAN.test(w) ? ' zh' : '') + '" data-w="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>';
      traSc.innerHTML = h + (vocP || dictP ? '' : '');
      CUR = []; return;
    }
    if (!LIST && !vocP && !dictP) { loadData(); }
    if (r.seg) {
      CUR = r.seg;
      h += loadingNote() + '<div class="gh">Tách từ trong câu (' + r.seg.length + ' từ)</div>' + r.seg.map(function (e, i) { return rowHTML(e, i, false); }).join('');
      traSc.innerHTML = h; return;
    }
    CUR = r.items.slice(0, shown).map(function (x) { return x.e; });
    if (!CUR.length) {
      traSc.innerHTML = (dictOK ? '<div class="empty">Chưa tìm thấy “<b>' + esc(q) + '</b>”.<br>Thử gõ cách khác, hoặc hỏi Bánh Mì nhé.</div><div class="chips" style="justify-content:center"><button type="button" class="chip" data-askq="1">💬 Hỏi Bánh Mì về “' + esc(q) + '”</button></div>' : '<div class="empty">⏳ Đang tải từ điển…</div>');
      return;
    }
    h += loadingNote();
    CUR.forEach(function (e, i) { h += rowHTML(e, i, i === 0 && (r.items[0].s === 0 || CUR.length === 1)); });
    if (r.items.length > shown) h += '<button class="more" type="button">Xem thêm (' + (r.items.length - shown) + ')</button>';
    traSc.innerHTML = h;
  }
  function remember(w) {
    var a = lg('bm.tra.recent', []).filter(function (x) { return x !== w; }); a.unshift(w); ls('bm.tra.recent', a.slice(0, 14));
  }
  qIn.addEventListener('input', function () { clearTimeout(srT); srT = setTimeout(runSearch, qIn.value.length < 2 && !HAN.test(qIn.value) ? 260 : 140); });
  qIn.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { clearTimeout(srT); runSearch(); qIn.blur(); } });
  $('.clr').onclick = function () { qIn.value = ''; runSearch(); qIn.focus(); };
  traSc.addEventListener('click', function (e) {
    var t = e.target.closest('button,a,.rh'); if (!t) return;
    if (t.dataset.w != null) { qIn.value = t.dataset.w; runSearch(); return; }
    if (t.dataset.askq) { var q = qIn.value.trim(); setTab('hoi'); renderChat(); send('Giải thích giúp mình: ' + q); return; }
    if (t.classList.contains('more')) { shown += 40; draw(); return; }
    var row = t.closest('.r'); if (!row) return;
    var e2 = CUR[+row.dataset.i]; if (!e2) return;
    if (t.dataset.sv != null) { e.stopPropagation(); remember(e2.w); openPick({ w: e2.w }); return; }
    if (t.dataset.say != null) {
      e.stopPropagation(); remember(e2.w);
      var rs = reads(e2), k = t.dataset.k != null ? +t.dataset.k : 0;
      if (e2.w.length === 1) sayChar(e2.w, (rs[k] || rs[0] || {}).p, t); else sayText(e2.w, t);
      return;
    }
    if (t.dataset.ask != null) { remember(e2.w); setTab('hoi'); renderChat(); send('Giải thích cách dùng của “' + e2.w + '”, kèm vài ví dụ thông dụng.'); return; }
    if (t.tagName === 'A') { remember(e2.w); return; }
    if (t.classList.contains('rh')) { row.classList.toggle('ex'); if (row.classList.contains('ex')) remember(e2.w); }
  });

  /* ======================= viết tay ======================= */
  // Nhận dạng: Google Input Tools (miễn phí, chính xác, không cần cài) + HanziLookupJS chạy ngay trên máy làm dự phòng
  var hw = $('.hw'), penB = $('.pen'), cv = $('.hwp canvas'), hwc = $('.hwc'), ph = $('.hwp .ph');
  var strokes = [], curS = null, c2 = null, hwOn = lg('bm.tra.hw', false) === true, hwT = 0, hwSeq = 0, hlP = null;
  var HWHINT = '<span class="hwn">Viết 1 chữ vào ô bên dưới, rồi chạm chữ đúng ở đây</span>';
  function hwSize() {
    var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1; if (!r.width) return;
    var w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c2 = cv.getContext('2d'); redraw();
  }
  function redraw() {
    ph.style.display = strokes.length || curS ? 'none' : '';
    if (!c2) return;
    var d = window.devicePixelRatio || 1; c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, cv.width, cv.height);
    c2.lineCap = 'round'; c2.lineJoin = 'round'; c2.lineWidth = 5.5; c2.strokeStyle = root.classList.contains('dark') ? '#F6E9DA' : '#3B2414';
    strokes.concat(curS ? [curS] : []).forEach(function (st) {
      c2.beginPath(); st.forEach(function (p, i) { if (i) c2.lineTo(p[0], p[1]); else c2.moveTo(p[0], p[1]); });
      if (st.length === 1) c2.lineTo(st[0][0] + 0.1, st[0][1] + 0.1); c2.stroke();
    });
  }
  window.__bmHwRedraw = redraw;
  function pt(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10, Date.now()]; }
  cv.addEventListener('pointerdown', function (e) {
    if (e.button) return; e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (!c2 || !cv.width) hwSize();
    clearTimeout(hwT); curS = [pt(e)]; redraw();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!curS) return; e.preventDefault();
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e];
    evs.forEach(function (x) { var p = pt(x), l = curS[curS.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) >= 1.5) curS.push(p); });
    redraw();
  });
  function penUp() { if (!curS) return; strokes.push(curS); curS = null; redraw(); recog(); }
  cv.addEventListener('pointerup', penUp); cv.addEventListener('pointercancel', penUp); cv.addEventListener('lostpointercapture', penUp);
  ['touchstart', 'touchmove'].forEach(function (t) { cv.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  function offlineLib() {
    if (!hlP) hlP = loadScript(BASE + 'shared/hw/hanzilookup.min.js?v=1').then(function () {
      return new Promise(function (ok) { window.HanziLookup.init('mmah', BASE + 'shared/hw/mmah.json?v=1', function (r) { ok(r ? window.HanziLookup : null); }); });
    }).then(function (H) { if (!H) hlP = null; return H; }, function () { hlP = null; return null; });
    return hlP;
  }
  function offline(sts) {
    return offlineLib().then(function (H) {
      if (!H) return [];
      return new Promise(function (ok) {
        try {
          var ac = new H.AnalyzedCharacter(sts.map(function (s) { return s.map(function (p) { return [p[0], p[1]]; }); }));
          new H.Matcher('mmah').match(ac, 14, function (m) { ok(common((m || []).map(function (x) { return x.character; }))); });
        } catch (e) { ok([]); }
      });
    });
  }
  // chữ thông dụng (có trong HSK) lên trước trong 8 gợi ý đầu, chữ hiếm (囗, 冂…) lùi sau
  function common(a) {
    var head = a.slice(0, 8), lvOf = function (c) { var e = IDX.get(c); return e && e.lv ? 1 : 0; };
    var h2 = head.filter(lvOf).concat(head.filter(function (c) { return !lvOf(c); }));
    return h2.concat(a.slice(8));
  }
  function google(sts) {
    var r = cv.getBoundingClientRect();
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    var body = { options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: Math.round(r.width), writing_area_height: Math.round(r.height) }, ink: sts.map(function (s) { var t0 = sts[0][0][2]; return [s.map(function (p) { return p[0]; }), s.map(function (p) { return p[1]; }), s.map(function (p) { return p[2] - t0; })]; }), language: 'zh_CN' }] };
    return fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (x) { clearTimeout(to); return x.json(); })
      .then(function (j) { if (!j || j[0] !== 'SUCCESS') return null; return ((j[1] && j[1][0] && j[1][0][1]) || []).filter(function (c) { return /^[㐀-鿿]{1,4}$/.test(c); }); })
      .catch(function () { clearTimeout(to); return null; });
  }
  var hwTapped = 0;
  function showCands(list) {
    if (!strokes.length) { hwc.innerHTML = HWHINT; return; }
    hwc.innerHTML = list.length ? list.slice(0, 16).map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') : '<span class="hwn">Chưa đoán ra, viết rõ thêm chút nha</span>';
    hwc.scrollLeft = 0;
  }
  function merge(g, o) { var out = []; (g || []).concat(o || []).forEach(function (c) { if (out.indexOf(c) < 0) out.push(c); }); return out; }
  function recog() {
    clearTimeout(hwT);
    if (!strokes.length) { showCands([]); return; }
    hwT = setTimeout(function () {
      var my = ++hwSeq, sts = strokes.slice(), g = null, o = null, gd = false, shownG = false, tap0 = hwTapped;
      var draw = function () { if (my !== hwSeq || tap0 !== hwTapped) return; showCands(merge(g, o)); };
      offline(sts).then(function (r) { o = r; if (gd || !g) setTimeout(draw, gd ? 0 : 700); });
      google(sts).then(function (r) { gd = true; g = r; if (r && r.length) { shownG = true; draw(); } else if (o) draw(); });
    }, 160);
  }
  hwc.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-c]'); if (!b) return;
    hwTapped++; ++hwSeq;
    qIn.value = (qIn.value.replace(/\s+$/, '') + b.dataset.c);
    strokes = []; curS = null; redraw(); showCands([]);
    clearTimeout(srT); runSearch();
  });
  $('.hwu').onclick = function () { strokes.pop(); redraw(); recog(); };
  $('.hwx').onclick = function () { strokes = []; curS = null; ++hwSeq; redraw(); showCands([]); };
  $('.hwd').onclick = function () { var a = Array.from(qIn.value); a.pop(); qIn.value = a.join(''); runSearch(); };
  function hwShow() {
    hw.classList.toggle('on', hwOn); penB.classList.toggle('on', hwOn);
    if (!hwOn) return;
    try { if (shadow.activeElement === qIn) qIn.blur(); } catch (e) {}
    requestAnimationFrame(hwSize); offlineLib(); loadData();
  }
  penB.onclick = function () { hwOn = !hwOn; ls('bm.tra.hw', hwOn); hwShow(); if (!hwOn && !phone()) qIn.focus(); };
  addEventListener('resize', function () { if (hwOn && root.classList.contains('open')) requestAnimationFrame(hwSize); });
  hwShow();

  /* ======================= hỏi đáp (AI Groq) ======================= */
  var chat = lg('bm.hoi.chat', []); if (!Array.isArray(chat)) chat = [];
  var busy = null; // {ctl, el}
  var pyOn = lg('bm.hoi.py', true) !== false;
  function syncPy() { root.classList.toggle('nopy', !pyOn); $('.pyb').classList.toggle('on', pyOn); }
  syncPy();
  $('.pyb').onclick = function () { pyOn = !pyOn; ls('bm.hoi.py', pyOn); syncPy(); if (pyOn) ensurePy().then(function () { renderChat(); }); };
  $('.newc').onclick = function () { if (busy) stopAI(); chat = []; saveChat(); renderChat(); ta.focus(); };
  function saveChat() { var c = chat.slice(-40); while (c.length) { try { localStorage.setItem('bm.hoi.chat', JSON.stringify(c)); break; } catch (e) { c = c.slice(2); } } }
  var pyP = null;
  function ensurePy() {
    if (window.pinyinPro) return Promise.resolve(window.pinyinPro);
    if (!pyP) pyP = loadScript(BASE + 'trasua/lib/pinyin-pro.js').then(function () { return window.pinyinPro; }, function () { pyP = null; return null; });
    return pyP;
  }
  // chữ đứng một mình khi giảng ngữ pháp gần như luôn là trợ từ (了 le chứ không phải liǎo)
  var PART = { '了': 'le', '着': 'zhe', '的': 'de', '地': 'de', '得': 'de', '吗': 'ma', '呢': 'ne', '吧': 'ba' };
  function ruby(s) { // s: chuỗi đã escape, không chứa thẻ
    if (!HAN.test(s)) return s;
    var P = window.pinyinPro;
    if (!P || !pyOn) return s.replace(HANS, function (m) { return '<span class="zh">' + m + '</span>'; });
    return s.replace(/[\u3400-\u9fff\uf900-\ufaff][\u3400-\u9fff\uf900-\ufaff，。！？、；：“”‘’（）《》…—·\s0-9a-zA-Z]*/g, function (run) {
      var bare = (run.match(HANS) || []).join('');
      if (bare.length === 1 && PART[bare]) return run.replace(bare, '<ruby>' + bare + '<rt>' + PART[bare] + '</rt></ruby>');
      var items; try { items = P.pinyin(run, { type: 'all', toneSandhi: true }); } catch (e) { return run; }
      var out = '';
      items.forEach(function (it) { out += it.isZh ? '<ruby>' + it.origin + '<rt>' + it.pinyin + '</rt></ruby>' : it.origin; });
      return out;
    });
  }
  function inline(s) {
    var h = esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
    return h.split(/(<[^>]+>)/).map(function (p) { return p.charAt(0) === '<' ? p : ruby(p); }).join('');
  }
  function md(t) {
    var L = String(t || '').replace(/\r/g, '').split('\n'), h = '', list = null, para = [], i = 0;
    function flushP() { if (para.length) { h += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } }
    function flushL() { if (list) { h += '</' + list + '>'; list = null; } }
    for (; i < L.length; i++) {
      var ln = L[i], s = ln.trim(), m;
      if (!s) { flushP(); flushL(); continue; }
      if ((m = s.match(/^#{1,4}\s+(.*)$/))) { flushP(); flushL(); h += '<h4>' + inline(m[1].replace(/\*\*/g, '')) + '</h4>'; continue; }
      if ((m = s.match(/^>\s?(.*)$/))) {
        flushP(); flushL();
        var zh = m[1].trim(), bad = /^[✗×❌]|^\(?sai\)?\s*[:：]/i.test(zh), tr = '';
        if (L[i + 1] && /^\s*(→|->|=>)/.test(L[i + 1])) { tr = L[i + 1].trim().replace(/^(→|->|=>)\s*/, ''); i++; }
        var say = zh.replace(/^[✗×❌✓✔✅]\s*/, '').replace(/\*\*/g, '');
        h += '<div class="eg' + (bad ? ' bad' : '') + '"><div class="zh">' + inline(zh) + '</div>' + (HAN.test(say) && !bad ? '<button class="sp" type="button" data-say="' + esc(say) + '" aria-label="Nghe">🔊</button>' : '') + '</div>' + (tr ? '<div class="tr">→ ' + inline(tr) + '</div>' : '');
        continue;
      }
      if (/^(→|->|=>)/.test(s)) { flushP(); flushL(); h += '<div class="tr">→ ' + inline(s.replace(/^(→|->|=>)\s*/, '')) + '</div>'; continue; }
      if (/^\|.*\|$/.test(s)) {
        flushP(); flushL(); var rows = [];
        while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { var c = L[i].trim().slice(1, -1).split('|'); if (!c.every(function (x) { return /^\s*:?-{2,}:?\s*$/.test(x); })) rows.push(c); i++; }
        i--; h += '<table>' + rows.map(function (r, k) { return '<tr>' + r.map(function (x) { return k ? '<td>' + inline(x.trim()) + '</td>' : '<th>' + inline(x.trim()) + '</th>'; }).join('') + '</tr>'; }).join('') + '</table>';
        continue;
      }
      if ((m = s.match(/^[-*•]\s+(.*)$/))) { flushP(); if (list !== 'ul') { flushL(); h += '<ul>'; list = 'ul'; } h += '<li>' + inline(m[1]) + '</li>'; continue; }
      if ((m = s.match(/^(\d+)[.)]\s+(.*)$/))) { flushP(); if (list !== 'ol') { flushL(); h += '<ol>'; list = 'ol'; } h += '<li>' + inline(m[2]) + '</li>'; continue; }
      flushL(); para.push(s);
    }
    flushP(); flushL();
    return h;
  }
  var SUGG = ['了 và 过 khác nhau thế nào?', 'Câu chữ 把 dùng khi nào?', 'Bổ ngữ khả năng: 听得懂 / 听不懂', 'Phân biệt 以为 và 认为', 'Cách dùng 越来越 và 越…越…', '的、地、得 khác nhau ra sao?'];
  function keyBox() {
    return '<div class="key"><b>🔑 Cần key AI Groq (miễn phí) để hỏi đáp</b><br>Máy này chưa có key. Lấy key ở <a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a> rồi dán vào đây, chỉ cần 1 lần.<input type="password" class="kin" autocomplete="off" placeholder="gsk_…"><button type="button" class="ksv">Lưu key</button></div>';
  }
  function groqKey() { try { return localStorage.getItem('bb.groq') || ''; } catch (e) { return ''; } }
  function renderChat() {
    var h = '';
    if (!chat.length) {
      h += '<div class="ma"><p>Chào bạn! Mình là <b>Bánh Mì</b> 🥖. Hỏi mình bất cứ điều gì về <b>ngữ pháp, từ vựng, cách dùng từ</b> tiếng Trung nhé. Câu ví dụ có pinyin và 🔊 để nghe.</p></div>';
      h += '<div class="chips">' + SUGG.map(function (s) { return '<button type="button" class="chip" data-q="' + esc(s) + '">' + ruby(esc(s)) + '</button>'; }).join('') + '</div>';
    }
    chat.forEach(function (m, i) {
      if (m.r === 'u') h += '<div class="mu">' + ruby(esc(m.t)) + '</div>';
      else h += '<div class="ma" data-i="' + i + '">' + (m.err ? '<div class="err">' + esc(m.t) + '</div><div class="mt"><button type="button" data-retry="1">↻ Hỏi lại</button></div>' : md(m.t)) + '</div>';
    });
    if (!groqKey()) h += keyBox();
    msBox.innerHTML = h;
    if (pyOn && !window.pinyinPro && /[\u3400-\u9fff]/.test(h)) ensurePy().then(function (P) { if (P) renderChat(); });
    goB.disabled = false; goB.innerHTML = busy ? '■' : SEND;
  }
  function scrollChat(smooth) { requestAnimationFrame(function () { hoiSc.scrollTo({ top: hoiSc.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }); }
  msBox.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.q) { send(b.dataset.q); return; }
    if (b.dataset.say) { sayText(b.dataset.say, b); return; }
    if (b.dataset.retry) { var last = null; for (var i = chat.length - 1; i >= 0; i--) if (chat[i].r === 'u') { last = chat[i].t; chat = chat.slice(0, i); break; } if (last) send(last); return; }
    if (b.classList.contains('ksv')) {
      var v = ($('.kin').value || '').trim(); if (v.length < 20) { $('.kin').focus(); return; }
      if (window.BM_saveKey) BM_saveKey('bb.groq', v); else try { localStorage.setItem('bb.groq', v); } catch (x) {}
      renderChat(); var lu = chat.length && chat[chat.length - 1]; if (lu && lu.r === 'a' && lu.err) { b.dataset.retry = 1; msBox.querySelector('[data-retry]') && msBox.querySelector('[data-retry]').click(); }
    }
  });
  function autoGrow() { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight + 2) + 'px'; }
  ta.value = sg('bm.hoi.draft', '');
  ta.addEventListener('input', function () { autoGrow(); ss('bm.hoi.draft', ta.value); });
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && !phone()) { e.preventDefault(); goB.click(); }
  });
  goB.onclick = function () { if (busy) { stopAI(); return; } var q = ta.value.trim(); if (!q) { ta.focus(); return; } send(q); };
  function stopAI() { if (busy && busy.ctl) try { busy.ctl.abort(); } catch (e) {} }

  var SYS = [
    'Bạn là "Bánh Mì", gia sư tiếng Trung thân thiện cho người Việt (đang học giáo trình Hán ngữ 汉语教程, trình độ khoảng HSK 3–4).',
    'Nhiệm vụ: giải đáp mọi câu hỏi về ngữ pháp, cấu trúc câu, từ vựng, cách dùng từ, phân biệt từ gần nghĩa, sửa câu sai, dịch, phát âm tiếng Trung phổ thông.',
    'QUY TẮC BẮT BUỘC:',
    '1. Trả lời bằng tiếng Việt có dấu, giọng gần gũi, ngắn gọn rõ ràng (thường 100–250 chữ), đi thẳng vào ý chính.',
    '2. CHÍNH XÁC tuyệt đối theo ngữ pháp chuẩn 普通话. Chỉ nói điều chắc chắn đúng; nếu có nhiều cách hiểu hoặc chưa chắc thì nói rõ. Không bịa ví dụ lạ, không bịa thành ngữ hay nguồn.',
    '3. Chỉ dùng chữ Hán giản thể. KHÔNG tự viết pinyin sau chữ Hán (trang web tự thêm pinyin chuẩn phía trên chữ). Chỉ viết pinyin có dấu thanh khi câu hỏi là về cách đọc/thanh điệu.',
    '4. Mỗi câu ví dụ tiếng Trung đặt riêng một dòng bắt đầu bằng "> ", và dòng ngay dưới bắt đầu bằng "→ " là nghĩa tiếng Việt. Câu SAI thì viết "> ✗ câu sai" (không cần dịch), rồi đưa câu đúng.',
    '5. Cấu trúc ngữ pháp viết in đậm, ví dụ: **主语 + 把 + 宾语 + 动词 + 其他成分**. Dùng gạch đầu dòng "- " cho các ý. Có thể dùng tiêu đề ngắn "### ". Không dùng bảng.',
    '6. Ví dụ phải tự nhiên, thông dụng, đúng trình độ người học; 2–4 ví dụ là đủ.',
    '7. Nếu câu hỏi không liên quan tiếng Trung, vẫn trả lời ngắn gọn, lịch sự.'
  ].join('\n');
  function dictCtx(q) {
    var hs = (q.match(HANS) || []).join('，'); if (!hs || !IDX.size) return '';
    var seen = {}, lines = [];
    segment(hs).forEach(function (e) {
      if (seen[e.w] || lines.length >= 10) return; seen[e.w] = 1;
      var rs = reads(e); if (!rs.length) return;
      lines.push('- ' + e.w + ': ' + rs.slice(0, 4).map(function (r) { return r.p + ' — ' + r.m.slice(0, 140); }).join(' | '));
    });
    return lines.length ? '\n\nTỪ ĐIỂN THAM KHẢO (CVDICT) cho các từ trong câu hỏi, dùng để kiểm tra nghĩa/cách đọc:\n' + lines.join('\n') : '';
  }
  var MODELS = [
    { id: 'moonshotai/kimi-k2-instruct-0905' },
    { id: 'openai/gpt-oss-120b', x: { reasoning_effort: 'low' } },
    { id: 'qwen/qwen3-32b', x: { reasoning_effort: 'none' } },
    { id: 'llama-3.3-70b-versatile' }
  ];
  var MST = {};
  function retryIn(t) {
    var m = String(t).match(/try again in\s*((?:[\d.]+h)?(?:[\d.]+m(?!s))?(?:[\d.]+s)?(?:[\d.]+ms)?)/i); if (!m || !m[1]) return 0;
    var s = 0, x; if ((x = m[1].match(/([\d.]+)h/))) s += x[1] * 3600; if ((x = m[1].match(/([\d.]+)m(?!s)/))) s += x[1] * 60; if ((x = m[1].match(/([\d.]+)s/)) && !/ms$/.test(m[1])) s += +x[1]; if ((x = m[1].match(/([\d.]+)ms/))) s += x[1] / 1000; return s;
  }
  function clean(t) { return t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^\s+/, ''); }
  function aiStream(messages, onText, ctl) {
    var key = groqKey(), net = 0, srv = 0;
    function pick() {
      var now = Date.now(), best = null;
      MODELS.forEach(function (m) { var s = MST[m.id] = MST[m.id] || {}; if (s.dead) return; var w = Math.max(0, (s.until || 0) - now); if (!best || w < best.w) best = { m: m, w: w }; });
      return best;
    }
    function go() {
      if (ctl.signal.aborted) return Promise.reject(new Error('STOP'));
      var pk = pick(); if (!pk) return Promise.reject(new Error('AI miễn phí đang bận, lát nữa hỏi lại nha'));
      if (pk.w > 1500) {
        if (pk.w > 5 * 60 * 1000) return Promise.reject(new Error('Hết lượt AI miễn phí lúc này, lát nữa (hoặc mai) hỏi lại nha'));
        onText('', 'Đang chờ AI rảnh (' + Math.ceil(pk.w / 1000) + ' giây)…');
        return new Promise(function (r) { setTimeout(r, Math.min(pk.w, 15000)); }).then(go);
      }
      var m = pk.m, st = MST[m.id];
      var body = { model: m.id, messages: messages, temperature: 0.25, max_tokens: 1500, stream: true }; for (var k in (m.x || {})) body[k] = m.x[k];
      var full = '';
      return fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key }, body: JSON.stringify(body), signal: ctl.signal })
        .then(function (r) {
          net = 0;
          if (r.status === 401) throw new Error('KEY');
          if (r.status === 429 || r.status === 413) return r.text().then(function (t) {
            var ra = parseFloat(r.headers.get('retry-after')) || 0, day = /per day|TPD|RPD/i.test(t);
            st.until = Date.now() + Math.max(retryIn(t), ra, day ? 900 : 6) * 1000 + 400; return go();
          });
          if (r.status >= 500) { srv++; if (srv > 5) throw new Error('Máy chủ AI đang lỗi, lát nữa hỏi lại nha'); st.until = Date.now() + 3000 * srv; return go(); }
          if (r.status === 400 || r.status === 404 || r.status === 403) { st.dead = true; return go(); }
          if (!r.ok) throw new Error('AI lỗi ' + r.status);
          var buf = '';
          function eat(chunk, end) {
            buf += chunk; var lines = buf.split('\n'); buf = end ? '' : lines.pop();
            lines.forEach(function (l) {
              l = l.trim(); if (l.indexOf('data:') !== 0) return; var d = l.slice(5).trim(); if (!d || d === '[DONE]') return;
              try { var j = JSON.parse(d), c = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (c) { full += c; onText(clean(full)); } } catch (e) {}
            });
          }
          var done = function () { var out = clean(full).trim(); if (!out) { st.until = Date.now() + 5000; return go(); } return { text: out, model: m.id }; };
          if (r.body && r.body.getReader && window.TextDecoder) {
            var rd = r.body.getReader(), dec = new TextDecoder();
            var pump = function () { return rd.read().then(function (x) { if (x.done) { eat(dec.decode(), true); return done(); } eat(dec.decode(x.value, { stream: true })); return pump(); }); };
            return pump();
          }
          return r.text().then(function (t) { eat(t, true); return done(); });
        }, function (e) {
          if (ctl.signal.aborted) throw new Error('STOP');
          net++; if (net > 3) throw new Error('Mạng chập chờn, kiểm tra mạng rồi hỏi lại nha');
          onText('', 'Mạng chập chờn, đang thử lại…');
          return new Promise(function (r) { setTimeout(r, 2500 * net); }).then(go);
        });
    }
    return go();
  }
  function send(q) {
    q = String(q || '').trim(); if (!q) return;
    if (busy) stopAI();
    if (tab !== 'hoi') setTab('hoi');
    if (!root.classList.contains('open')) open('hoi');
    ta.value = ''; ss('bm.hoi.draft', ''); autoGrow();
    chat.push({ r: 'u', t: q }); saveChat();
    if (!groqKey()) { chat.push({ r: 'a', t: 'Cần dán key AI Groq ở ô bên dưới trước nha.', err: 1 }); saveChat(); renderChat(); scrollChat(true); return; }
    renderChat();
    var el = document.createElement('div'); el.className = 'ma'; el.innerHTML = '<span class="wait"><i></i><i></i><i></i></span>'; msBox.appendChild(el); scrollChat(true);
    var ctl = window.AbortController ? new AbortController() : { abort: function () {}, signal: {} };
    var my = busy = { ctl: ctl, el: el }; goB.innerHTML = '■';
    var hist = chat.slice(-9, -1).filter(function (m) { return !m.err; }).map(function (m) { return { role: m.r === 'u' ? 'user' : 'assistant', content: m.t.slice(0, 2500) }; });
    var msgs = [{ role: 'system', content: SYS + dictCtx(q) }].concat(hist, [{ role: 'user', content: q }]);
    var tm = 0, latest = '', stick = true;
    hoiSc.onscroll = function () { stick = hoiSc.scrollHeight - hoiSc.scrollTop - hoiSc.clientHeight < 60; };
    var p = (pyOn ? ensurePy() : Promise.resolve()).then(function () { return loadData().catch(function () {}); });
    // không chờ từ điển quá lâu
    Promise.race([p, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () {
      msgs[0].content = SYS + dictCtx(q);
      return aiStream(msgs, function (t, note) {
        if (busy !== my) return;
        if (note && !t) { el.innerHTML = '<span class="wait"><i></i><i></i><i></i></span> <span class="st">' + esc(note) + '</span>'; return; }
        latest = t; if (tm) return;
        tm = setTimeout(function () { tm = 0; if (busy !== my) return; el.innerHTML = md(latest); if (stick) hoiSc.scrollTop = hoiSc.scrollHeight; }, 90);
      }, ctl);
    }).then(function (res) {
      if (busy !== my) return;
      clearTimeout(tm); busy = null;
      chat.push({ r: 'a', t: res.text, m: res.model }); saveChat(); renderChat(); if (stick) scrollChat();
    }, function (err) {
      clearTimeout(tm); if (busy === my) busy = null;
      var msg = err && err.message || 'Có lỗi, hỏi lại nha';
      if (msg === 'STOP') { if (latest) { chat.push({ r: 'a', t: latest + '\n\n*(đã dừng)*' }); saveChat(); } renderChat(); return; }
      if (msg === 'KEY') { if (window.BM_dropKey) BM_dropKey('bb.groq'); else try { localStorage.removeItem('bb.groq'); } catch (e) {} msg = 'Key AI không đúng hoặc đã hết hạn, dán key mới ở dưới nha.'; }
      chat.push({ r: 'a', t: msg, err: 1 }); saveChat(); renderChat(); scrollChat(true);
    });
  }


  /* ======================= chạm chữ Hán → pinyin + nghĩa (trang khai báo window.BM_TAPZH = 'selector') ======================= */
  /* + điện thoại / iPad: bôi đen chữ Hán → hiện nút "🔍 Tra" ngay dưới chỗ chọn (đưa chữ vào ô tra từ) */
  var pk = document.createElement('div'); pk.className = 'pk'; pk.setAttribute('role', 'dialog'); pk.setAttribute('aria-label', 'Nghĩa của từ');
  var hlBox = document.createElement('div'); hlBox.className = 'hlb';
  var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'selchip'; chip.innerHTML = '🔍 Tra từ';
  var chip2 = document.createElement('button'); chip2.type = 'button'; chip2.className = 'selchip dc'; chip2.innerHTML = '🌐 Dịch câu';
  root.appendChild(hlBox); root.appendChild(pk); root.appendChild(chip); root.appendChild(chip2);
  var TOUCH = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
  var pkCur = null;   // {zone, text, a, b, w}
  var zoneCss = null;
  function zoneSel() {
    var s = window.BM_TAPZH; s = typeof s === 'string' && s ? s : '';
    // vùng chạm: bỏ chạm-đúp-phóng-to của iPhone (chạm 2 lần vào cùng chữ để đóng không bị zoom)
    if (s && (!zoneCss || zoneCss.__s !== s)) {
      if (!zoneCss) { zoneCss = document.createElement('style'); document.head.appendChild(zoneCss); }
      zoneCss.__s = s; zoneCss.textContent = s.split(',').map(function (x) { return x.trim() + '{touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer}'; }).join('');   // cursor:pointer: iPhone/iPad mới chịu báo 'click' khi chạm vào chữ thường
    }
    return s;
  }
  // các node chữ trong vùng (bỏ qua nút bấm 🔊…)
  function zoneNodes(zone) {
    var out = [], pos = 0, tw = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var skip = false; for (var a = n.parentNode; a && a !== zone; a = a.parentNode) if (/^(BUTTON|A|INPUT|TEXTAREA|SELECT|RT|RP|SCRIPT|STYLE)$/.test(a.nodeName)) { skip = true; break; }
      if (skip) continue;
      out.push({ n: n, s: pos }); pos += n.data.length;
    }
    return out;
  }
  function caretAt(x, y) {
    try {
      if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (p && p.offsetNode) return { n: p.offsetNode, o: p.offset }; }
      if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (r) return { n: r.startContainer, o: r.startOffset }; }
    } catch (e) {}
    return null;
  }
  function charRect(n, i) { var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); }
  // chữ Hán nằm đúng dưới ngón tay (caret rơi vào giữa 2 chữ nên thử cả 2 bên)
  function hitChar(x, y) {
    var c = caretAt(x, y); if (!c || !c.n || c.n.nodeType !== 3) return null;
    var best = null, bd = 1e9;
    for (var k = c.o - 1; k <= c.o; k++) {
      if (k < 0 || k >= c.n.data.length || !HAN.test(c.n.data[k])) continue;
      var r = charRect(c.n, k), dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0, dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, d = dx + dy;
      if (d < bd) { bd = d; best = { n: c.n, o: k }; }
    }
    return best && bd <= 8 ? best : null;
  }
  function inDict(w) { var e = IDX.get(w); return !!(e && (e.raw || e.v)); }
  // tách từ cả cụm chữ Hán: ít đoạn nhất, ưu tiên từ có trong HSK
  function segRun(t) {
    var n = t.length, best = [0], from = [0];
    for (var i = 1; i <= n; i++) {
      best[i] = 1e9;
      for (var L = 1; L <= Math.min(6, i); L++) {
        var w = t.slice(i - L, i);
        if (L > 1 && !inDict(w)) continue;
        if (w === '的话' && i < n && t[i] !== '就') continue;   // "说的话" ≠ 的话 (nếu)
        var e = IDX.get(w), c = best[i - L] + 10 - (L > 1 && e && e.v ? 2 : 0);
        if (c < best[i]) { best[i] = c; from[i] = i - L; }
      }
    }
    var cuts = []; for (var j = n; j > 0; j = from[j]) cuts.unshift([from[j], j]);
    return cuts;
  }
  function wordAround(text, i) {
    var a = i, b = i + 1;
    while (a > 0 && HAN.test(text[a - 1])) a--;
    while (b < text.length && HAN.test(text[b])) b++;
    var cuts = segRun(text.slice(a, b));
    for (var k = 0; k < cuts.length; k++) if (a + cuts[k][0] <= i && i < a + cuts[k][1]) return [a + cuts[k][0], a + cuts[k][1]];
    return [i, i + 1];
  }
  function rangeOf(nodes, a, b) {
    var r = document.createRange(), sa = false;
    for (var k = 0; k < nodes.length; k++) {
      var x = nodes[k], end = x.s + x.n.data.length;
      if (!sa && a < end) { r.setStart(x.n, a - x.s); sa = true; }
      if (sa && b <= end) { r.setEnd(x.n, b - x.s); return r; }
    }
    return null;
  }
  function drawHl() {
    hlBox.innerHTML = '';
    if (!pkCur || !pkCur.zone) return;
    var r = rangeOf(zoneNodes(pkCur.zone), pkCur.a, pkCur.b); if (!r) return;
    Array.prototype.forEach.call(r.getClientRects(), function (q) {
      var d = document.createElement('i'); d.style.cssText = 'left:' + (q.left - 2) + 'px;top:' + (q.top - 1) + 'px;width:' + (q.width + 4) + 'px;height:' + (q.height + 2) + 'px'; hlBox.appendChild(d);
    });
  }
  function anchorRect() {
    var ii = hlBox.children, L = 1e9, T = 1e9, R = -1e9, B = -1e9;
    for (var k = 0; k < ii.length; k++) { var q = ii[k].getBoundingClientRect(); L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); }
    return ii.length ? { left: L, top: T, right: R, bottom: B } : null;
  }
  function placePk() {
    var a = anchorRect(); if (!a) return;
    var W = document.documentElement.clientWidth || innerWidth, H = vh(), w = Math.min(340, W - 20);
    pk.style.width = w + 'px';
    var h = pk.offsetHeight, x = Math.max(10, Math.min(W - w - 10, (a.left + a.right) / 2 - w / 2));
    var below = H - a.bottom - 10, above = a.top - 10, y;
    if (below >= h || below >= above) { y = a.bottom + 8; pk.classList.remove('up'); } else { y = a.top - 8 - h; pk.classList.add('up'); }
    y = Math.max(8, Math.min(H - h - 8, y));
    pk.style.left = x + 'px'; pk.style.top = y + 'px';
  }
  function cleanM(m) { return String(m || '').replace(/\[[^\]]*\]/g, '').replace(/\s+([;,)])/g, '$1').replace(/\s{2,}/g, ' ').trim(); }
  function pyN(p) { return String(p || '').toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, ''); }
  // pinyin theo ngữ cảnh (pinyin-pro) chỉ để xếp cách đọc đúng lên đầu; vẫn hiện đủ các cách đọc chính
  function ctxPy(cur) {
    var P = window.pinyinPro; if (!P) return '';
    try { var arr = P.pinyin(cur.text, { type: 'array', toneType: 'symbol' }); return pyN(arr.slice(cur.a, cur.b).join('')); } catch (e) { return ''; }
  }
  function readsFor(w, cur) {
    var e = IDX.get(w); if (!e || !(e.raw || e.v)) return [];
    var rs = reads(e).filter(function (r) { return r.m; });
    var main = rs.filter(function (r) { return !/^(biến thể|dùng trong|thành phần trong chữ)/i.test(cleanM(r.m)); });
    if (main.length) rs = main;
    // gộp các dòng cùng pinyin
    var seen = {}, out = [];
    rs.forEach(function (r) { var k = r.p.toLowerCase(); if (seen[k]) { seen[k].m += '; ' + r.m; return; } seen[k] = { p: r.p, hv: r.hv, m: r.m }; out.push(seen[k]); });
    var cp = cur ? ctxPy(cur) : '';
    if (cp && out.length > 1) out.sort(function (x, y) { return (pyN(y.p) === cp) - (pyN(x.p) === cp); });
    return out.slice(0, 4);
  }
  function shortM(m) { var s = cleanM(m).split(/;\s*/).filter(Boolean); return s.slice(0, 4).join('; '); }
  function renderPk() {
    var c = pkCur; if (!c) return;
    var ld = c.wait || (!dictOK && !c.fail), w = c.w, rs = ld ? [] : readsFor(w, c), e = IDX.get(w), lv = e && e.lv, h = '';
    var hv = (rs[0] && rs[0].hv) || '';
    h += '<div class="pkh"><div class="pkw zh">' + esc(w) + '</div><div class="pki">' +
      (rs.length === 1 ? '<div class="pkp">' + esc(rs[0].p) + '</div>' : '') +
      '<div class="pkv">' + (hv ? 'Hán Việt: <b>' + esc(hv) + '</b>' : '') + (lv ? '<span class="lv">HSK ' + lv + '</span>' : '') + '</div></div>' +
      (!ld && rs.length ? '<button class="sv pksv' + (isSaved(w) ? ' on' : '') + '" type="button" aria-label="Lưu vào sổ từ" title="Lưu vào sổ từ">' + STAR + '</button>' : '') +
      '<button class="sp pks" type="button" aria-label="Nghe">🔊</button></div>';
    if (ld) h += '<div class="pkm"><span class="wait"><i></i><i></i><i></i></span> <span class="st">Đang tải từ điển…</span></div>';
    else if (!rs.length) h += '<div class="pkm st">' + (dictOK ? 'Chưa có từ này trong từ điển.' : 'Chưa tải được từ điển, kiểm tra mạng rồi chạm lại nha.') + '</div>';
    else if (rs.length === 1) h += '<div class="pkm">' + esc(shortM(rs[0].m)) + '</div>';
    else h += rs.map(function (r) { return '<div class="pkr"><b class="pkp">' + esc(r.p) + '</b><span>' + esc(shortM(r.m)) + '</span></div>'; }).join('');
    if (w.length > 1 && !ld) {
      h += '<div class="pkc">' + Array.prototype.map.call(w, function (ch) {
        var r = readsFor(ch, null)[0]; return '<button type="button" class="pkch" data-c="' + esc(ch) + '"><b class="zh">' + esc(ch) + '</b>' + (r ? '<span>' + esc(r.p) + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }
    h += '<div class="pkf"><button type="button" class="pkx">Xem đầy đủ ›</button></div>';
    pk.innerHTML = h;
    pk.classList.add('on'); placePk();
    $('.pks', pk).onclick = function () { var r0 = rs[0]; if (w.length === 1 && r0) sayChar(w, r0.p, this); else sayText(w, this); };
    $('.pkx', pk).onclick = function () { var t = c.w; closePk(); open('tra', t); };
    var svb = $('.pksv', pk); if (svb) svb.onclick = function () { openPick({ w: w, p: rs[0] && rs[0].p, s: sentOf(c.text, c.a, c.b) }); };
    $$('.pkch', pk).forEach(function (b) { b.onclick = function () { c.w = b.dataset.c; c.sub = 1; renderPk(); }; });
  }
  function closePk() { if (!pkCur) return; if (pkCur.sentence && dcCtl) { try { dcCtl.abort(); } catch (e) {} dcCtl = null; } pkCur = null; pk.classList.remove('on', 'up'); hlBox.innerHTML = ''; stopSay(); }
  var pkReady = false;
  function showPk(zone, nodes, text, i) {
    var ok = pkReady && dictOK, ab = ok ? wordAround(text, i) : [i, i + 1];
    pkCur = { zone: zone, text: text, i: i, a: ab[0], b: ab[1], w: text.slice(ab[0], ab[1]), y: scrollY, wait: !ok };
    drawHl(); renderPk();
    if (ok) return;
    // lần đầu: chờ từ điển + pinyin theo ngữ cảnh (tối đa ~2 giây cho pinyin) rồi mới hiện, khỏi nhảy thứ tự
    var my = pkCur, py = ensurePy().catch(function () {});
    Promise.all([loadData(), Promise.race([py, new Promise(function (r) { setTimeout(r, 2000); })])]).then(function () {
      if (!dictOK) { if (pkCur === my) { my.wait = false; my.fail = 1; renderPk(); } return; }
      pkReady = true; if (pkCur !== my) return;
      var ab2 = wordAround(text, i); my.a = ab2[0]; my.b = ab2[1]; my.w = text.slice(ab2[0], ab2[1]); my.wait = false; drawHl(); renderPk();
    });
  }
  document.addEventListener('click', function (e) {
    var sel = zoneSel(); if (!sel || e.defaultPrevented || root.classList.contains('open')) return;
    var t = e.target; if (!t || !t.closest || own(t)) return;
    var bt = t.closest('button,a,input,textarea,select,label,[contenteditable="true"]');   // nút bấm thì thôi, trừ nút trang cho phép (window.BM_TAPBTN, vd. đáp án đã chọn xong)
    if (bt) { var ok = false; try { ok = !!(window.BM_TAPBTN && bt.matches(window.BM_TAPBTN)); } catch (er) {} if (!ok) return; }
    var zone; try { zone = t.closest(sel); } catch (er) { return; }
    if (!zone) return;
    try { var s = window.getSelection(); if (s && !s.isCollapsed && String(s).trim()) return; } catch (er) {}
    var hc = hitChar(e.clientX, e.clientY); if (!hc || !zone.contains(hc.n)) { closePk(); return; }
    var nodes = zoneNodes(zone), text = '', idx = -1;
    nodes.forEach(function (x) { if (x.n === hc.n) idx = x.s + hc.o; text += x.n.data; });
    if (idx < 0) return;
    if (pkCur && pkCur.zone === zone && idx >= pkCur.a && idx < pkCur.b && !pkCur.sub) { closePk(); return; }
    showPk(zone, nodes, text, idx);
  });
  // chạm ra ngoài / cuộn trang / đổi cỡ → đóng
  document.addEventListener('pointerdown', function (e) {
    if (!pkCur || own(e.target)) return;
    var sel = zoneSel(), z = null; try { z = sel && e.target.closest && e.target.closest(sel); } catch (er) {}
    if (!z) closePk();
  }, true);
  addEventListener('scroll', function () { if (pkCur && Math.abs(scrollY - pkCur.y) > 30) closePk(); else if (pkCur) { drawHl(); placePk(); } }, { passive: true });
  addEventListener('resize', function () { closePk(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closePk(); });
  // gợi ý nhỏ 2 lần đầu khi trang có chữ chạm được
  (function () {
    var tries = 0, tm = setInterval(function () {
      if (++tries > 20) { clearInterval(tm); return; }
      var sel = zoneSel(), z = null; if (!sel) return; try { z = document.querySelector(sel); } catch (e) { clearInterval(tm); return; }
      if (!z) return; clearInterval(tm);
      var n = lg('bm.tap.seen', 0); if (n >= 2) return; ls('bm.tap.seen', n + 1);
      var t = document.createElement('div'); t.className = 'tapt'; t.textContent = '👆 Chạm vào chữ Hán để xem pinyin + nghĩa';
      root.appendChild(t); setTimeout(function () { t.classList.add('on'); }, 30);
      setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 4200);
    }, 1500);
  })();

  /* ----- bôi đen trên điện thoại / iPad: nút "Tra từ" + nhớ chữ vừa chọn cho nút góc ----- */
  var chipT = 0, chipText = '', chipDown = 0;
  function selInfo() {
    try {
      var s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount || !s.anchorNode) return null;
      var an = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode;
      if (own(an) || (an && an.closest && an.closest('input,textarea,[contenteditable="true"]'))) return null;
      var t = selText(); if (!t) return null;
      var r = s.getRangeAt(0).getBoundingClientRect(); if (!r || (!r.width && !r.height)) return null;
      return { t: t, r: r };
    } catch (e) { return null; }
  }
  function placeChip(r) {
    var W = document.documentElement.clientWidth || innerWidth, H = vh(), cw = chip.offsetWidth || 96, ch = chip.offsetHeight || 38;
    var x = Math.max(10, Math.min(W - cw - 10, (r.left + r.right) / 2 - cw / 2));
    chip.style.visibility = r.bottom < 0 || r.top > H ? 'hidden' : '';   // chỗ chọn đã cuộn khuất
    var y = r.bottom + 30;                       // dưới tay cầm bôi đen
    if (y + ch > H - 10) y = Math.max(10, r.top - ch - 58);  // sát đáy thì đặt trên (né menu Copy của máy)
    chip.style.left = x + 'px'; chip.style.top = y + 'px';
  }
  function hideChip() { chip.classList.remove('on'); chip2.classList.remove('on'); }
  /* bôi đen cả câu (từ 4 chữ Hán) → nút "🌐 Dịch câu": dịch cả câu bằng AI (key Groq của máy), có pinyin + 🔊; điện thoại lẫn máy tính */
  var dcText = '';
  function selFull() {
    try {
      var s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount || !s.anchorNode) return null;
      var an = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode;
      if (own(an) || (an && an.closest && an.closest('input,textarea,[contenteditable="true"]'))) return null;
      var t = String(s).replace(/\s+/g, ' ').trim(), n = (t.match(HANS) || []).join('').length; if (n < 4 || t.length > 400) return null;
      var r = s.getRangeAt(0).getBoundingClientRect(); if (!r || (!r.width && !r.height)) return null;
      return { t: t.replace(/\s+(?=[\u3400-\u9fff，。！？、；：“”])|([\u3400-\u9fff，。！？、；：“”])\s+/g, '$1'), r: r };
    } catch (e) { return null; }
  }
  function placeChips(r) {
    var W = document.documentElement.clientWidth || innerWidth, H = vh(), on1 = chip.classList.contains('on');
    var c1 = on1 ? (chip.offsetWidth || 96) : 0, c2 = chip2.offsetWidth || 110, gap = on1 ? 8 : 0, tw = c1 + gap + c2, ch = chip2.offsetHeight || 38;
    var x = Math.max(10, Math.min(W - tw - 10, (r.left + r.right) / 2 - tw / 2));
    var y = r.bottom + (TOUCH ? 30 : 10);
    if (y + ch > H - 10) y = Math.max(10, r.top - ch - (TOUCH ? 58 : 10));
    var vis = r.bottom < 0 || r.top > H ? 'hidden' : '';
    chip.style.visibility = chip2.style.visibility = vis;
    if (on1) { chip.style.left = x + 'px'; chip.style.top = y + 'px'; }
    chip2.style.left = (x + c1 + gap) + 'px'; chip2.style.top = y + 'px';
  }
  document.addEventListener('selectionchange', function () {
    var info = selInfo();
    if (info) { lastSel = { t: info.t, at: Date.now() }; }
    clearTimeout(chipT);
    if (!info && !selFull()) { if (!chipDown) chipT = setTimeout(hideChip, 200); return; }
    chipT = setTimeout(function () {
      if (root.classList.contains('open')) { hideChip(); return; }
      var i2 = TOUCH ? selInfo() : null, f = selFull();
      if (!i2 && !f) { hideChip(); return; }
      closePk();
      chip.classList.toggle('on', !!i2); if (i2) chipText = i2.t;
      chip2.classList.toggle('on', !!f); if (f) dcText = f.t;
      var r = (f || i2).r; if (f) placeChips(r); else placeChip(r);
    }, TOUCH ? 380 : 250);
  });
  addEventListener('scroll', function () { if (!chip.classList.contains('on') && !chip2.classList.contains('on')) return; var f = selFull(), i = selInfo(); if (f) placeChips(f.r); else if (i && TOUCH) placeChip(i.r); else hideChip(); }, { passive: true });
  function dcCache(t, v) { var m = {}; try { m = JSON.parse(localStorage.getItem('bm.dich') || '{}') || {}; } catch (e) {} if (v === undefined) return m[t]; m[t] = v; var k = Object.keys(m); if (k.length > 150) k.slice(0, k.length - 150).forEach(function (x) { delete m[x]; }); try { localStorage.setItem('bm.dich', JSON.stringify(m)); } catch (e) {} }
  var dcCtl = null;
  function dcShow(t, rect) {
    if (dcCtl) { try { dcCtl.abort(); } catch (e) {} dcCtl = null; }
    closePk(); pkCur = { zone: null, y: scrollY, sentence: 1 };
    pk.innerHTML = '<div class="dcz zh">' + esc(t) + '</div><div class="dcv w">Đang dịch…</div><div class="dcf"><button type="button" class="dcs">🔊 Nghe</button><button type="button" class="dcx">Tra từng từ ›</button></div>';
    pk.classList.add('on');
    var W = document.documentElement.clientWidth || innerWidth, H = vh(), w = Math.min(380, W - 20);
    pk.style.width = w + 'px';
    var place = function () { if (!pkCur || !pkCur.sentence) return; var h = pk.offsetHeight, x = Math.max(10, Math.min(W - w - 10, (rect.left + rect.right) / 2 - w / 2)), y;
      if (H - rect.bottom - 10 >= h || H - rect.bottom >= rect.top) { y = rect.bottom + 8; pk.classList.remove('up'); } else { y = rect.top - 8 - h; pk.classList.add('up'); }
      pk.style.left = x + 'px'; pk.style.top = Math.max(8, Math.min(H - h - 8, y)) + 'px'; };
    place();
    $('.dcs', pk).onclick = function () { sayText(t, this); };
    $('.dcx', pk).onclick = function () { closePk(); open('tra', t.replace(/\s+/g, '').slice(0, 60)); };
    var vEl = $('.dcv', pk), hit = dcCache(t);
    if (hit) { vEl.textContent = hit; vEl.classList.remove('w'); place(); return; }
    if (!groqKey()) { vEl.innerHTML = 'Cần key AI (miễn phí) để dịch câu. <a href="#" class="dck">Dán key ›</a>'; $('.dck', pk).onclick = function (e) { e.preventDefault(); closePk(); open('hoi'); }; place(); return; }
    var ctl = dcCtl = new AbortController();
    aiStream([{ role: 'system', content: 'Bạn là giáo viên tiếng Trung dạy người Việt. Dịch câu/đoạn tiếng Trung người dùng gửi sang tiếng Việt tự nhiên, chính xác, đủ ý, không thêm không bớt, giữ đúng số từ/lượng từ. Chỉ trả lời bản dịch tiếng Việt, không pinyin, không giải thích. Nếu có chỗ trống ____ hoặc (  ) thì giữ nguyên chỗ trống đó.' }, { role: 'user', content: t }], function (txt, note) {
      if (ctl !== dcCtl || !pkCur || !pkCur.sentence) return; if (note) { vEl.textContent = note; return; } if (txt) { vEl.textContent = txt; vEl.classList.remove('w'); place(); }
    }, ctl).then(function (r) { if (ctl !== dcCtl) return; dcCtl = null; var v = r && r.text ? r.text.replace(/^["“]|["”]$/g, '').trim() : ''; if (v) { dcCache(t, v); if (pkCur && pkCur.sentence) { vEl.textContent = v; vEl.classList.remove('w'); place(); } } },
      function (e) { if (ctl !== dcCtl) return; dcCtl = null; if (!pkCur || !pkCur.sentence) return; var m = e && e.message || 'AI lỗi'; if (m === 'STOP') return; vEl.textContent = m === 'KEY' ? 'Key AI không đúng hoặc hết hạn, dán key mới ở mục Hỏi đáp nha.' : m; vEl.classList.add('w'); });
  }
  function dcGo(e) { if (e) { e.preventDefault(); e.stopPropagation(); } chipDown = 0; var t = dcText, f = selFull(), r = f ? f.r : chip2.getBoundingClientRect(); hideChip(); if (!t) return; lastSel = null; try { window.getSelection().removeAllRanges(); } catch (er) {} dcShow(t, { left: r.left, right: r.right, top: r.top, bottom: r.bottom }); }
  chip2.addEventListener('pointerdown', function (e) { chipDown = 1; e.preventDefault(); });
  chip2.addEventListener('touchstart', function () { chipDown = 1; }, { passive: true });
  chip2.addEventListener('click', dcGo);
  chip2.addEventListener('pointercancel', function () { chipDown = 0; });
  function chipGo(e) { if (e) { e.preventDefault(); e.stopPropagation(); } var t = chipText; chipDown = 0; hideChip(); if (!t) return; lastSel = null; try { window.getSelection().removeAllRanges(); } catch (er) {} open('tra', t); }
  chip.addEventListener('pointerdown', function (e) { chipDown = 1; e.preventDefault(); });
  chip.addEventListener('touchstart', function (e) { chipDown = 1; }, { passive: true });
  chip.addEventListener('click', chipGo);
  chip.addEventListener('pointercancel', function () { chipDown = 0; });

  /* ======================= ⭐ Sổ từ: lưu từ theo thư mục =======================
     bm.sotu.f = [{id, n (tên), k (màu), c (tạo lúc), at, del}] · bm.sotu.w = [{id: thư mục|từ, f, w, p, hv, m, s (câu gốc), c, at, del}]
     Tự ☁ đồng bộ (sync.js gộp theo id, giữ bản sửa sau cùng); xoá = đánh dấu del để máy khác không trả từ cũ về. */
  var SF = 'bm.sotu.f', SW = 'bm.sotu.w';
  function arr(k) { var a = lg(k, []); return Array.isArray(a) ? a.filter(function (x) { return x && x.id; }) : []; }
  function liveF() { return arr(SF).filter(function (x) { return !x.del; }).sort(function (a, b) { return (a.c || 0) - (b.c || 0); }); }
  function liveW(fid) {
    var fs = {}; liveF().forEach(function (f) { fs[f.id] = 1; });
    return arr(SW).filter(function (x) { return !x.del && fs[x.f] && (!fid || x.f === fid); }).sort(function (a, b) { return (b.c || 0) - (a.c || 0); });
  }
  function getF(id) { return liveF().filter(function (x) { return x.id === id; })[0] || null; }
  function upsert(k, list) {
    var a = arr(k), pos = {}, t = Date.now(); a.forEach(function (x, j) { pos[x.id] = j; });
    list.forEach(function (x) { x.at = t; if (pos[x.id] != null) a[pos[x.id]] = x; else { pos[x.id] = a.length; a.push(x); } });
    var cut = t - 90 * 864e5; ls(k, a.filter(function (x) { return !x.del || (x.at || 0) > cut; }));
  }
  function newFolder(n) {
    var fs = arr(SF), f = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: String(n).trim().slice(0, 40), k: fs.length % 6, c: Date.now() };
    upsert(SF, [f]); return f;
  }
  function savedIn(w) { var o = {}; liveW().forEach(function (x) { if (x.w === w) o[x.f] = 1; }); return o; }
  function isSaved(w) { return liveW().some(function (x) { return x.w === w; }); }
  function wordData(w, p) {
    var rs = readsFor(w, null).slice(); if (p) rs.sort(function (x, y) { return (pyN(y.p) === pyN(p)) - (pyN(x.p) === pyN(p)); });
    var r = rs[0] || {}; return { p: r.p || p || '', hv: r.hv || '', m: shortM(r.m || '') };
  }
  function saveWord(fid, info) {
    var id = fid + '|' + info.w, old = arr(SW).filter(function (x) { return x.id === id; })[0], d = wordData(info.w, info.p);
    upsert(SW, [{ id: id, f: fid, w: info.w, p: d.p, hv: d.hv, m: d.m, s: info.s || (old && old.s) || '', c: old && !old.del ? old.c : Date.now() }]);
  }
  function unsave(id) { var o = arr(SW).filter(function (x) { return x.id === id; })[0]; if (o) { o.del = 1; upsert(SW, [o]); } }
  // câu chứa từ (để xem lại từ học ở câu nào)
  function sentOf(text, a, b) {
    if (!text || a == null) return '';
    var s = a, e = b, P = /[。！？!?；;\n]/;
    while (s > 0 && !P.test(text[s - 1]) && a - s < 40) s--;
    while (e < text.length && !P.test(text[e]) && e - b < 40) e++;
    if (e < text.length && /[。！？!?]/.test(text[e])) e++;
    var t = text.slice(s, e).replace(/\s+/g, '').replace(/^[^㐀-鿿“‘《（(]+/, '');
    return t.length > b - a + 1 ? t : '';
  }
  function meanOf(x) { if (x.m) return x.m; var d = inDict(x.w) ? wordData(x.w, x.p) : null; if (d) { x.p = x.p || d.p; x.hv = x.hv || d.hv; return d.m; } return ''; }
  function hlW(s, w) { return esc(s).split(esc(w)).join('<b>' + esc(w) + '</b>'); }

  /* ---- bảng chọn thư mục ---- */
  var fpb = document.createElement('div'); fpb.className = 'fpb'; fpb.innerHTML = '<div class="fp" role="dialog" aria-label="Lưu vào thư mục"></div>';
  var tst = document.createElement('div'); tst.className = 'tst';
  root.appendChild(fpb); root.appendChild(tst);
  var fp = fpb.firstChild, fpCur = null, tstT = 0;
  ['keydown', 'keyup', 'keypress'].forEach(function (t) { fpb.addEventListener(t, function (e) { if (e.key === 'Escape' && t === 'keydown') closePick(); e.stopPropagation(); }); });
  function toast(t) { tst.textContent = t; tst.classList.add('on'); clearTimeout(tstT); tstT = setTimeout(function () { tst.classList.remove('on'); }, 2300); }
  function openPick(info, word) {
    if (!info || !info.w) return;
    clearTimeout(tstT); tst.classList.remove('on');
    fpCur = { info: info, word: word || null }; drawPick(); fpb.classList.add('on');
    if (!liveF().length) focusLater($('.fpn input', fp));
  }
  function closePick() { fpb.classList.remove('on'); fpCur = null; }
  function drawPick() {
    var c = fpCur, fs = liveF(), mv = !!c.word, inF = mv ? {} : savedIn(c.info.w), h = '';
    if (mv) inF[c.word.f] = 1;
    h += '<div class="fph"><div class="pkw zh">' + esc(c.info.w) + '</div><div class="pki"><div class="fpt">' + (mv ? '📁 Chuyển sang thư mục' : '⭐ Lưu vào sổ từ') + '</div><div class="st">' +
      (!fs.length ? 'Đặt tên thư mục đầu tiên, vd. “Bài 15”' : mv ? 'Chạm thư mục mới' : 'Chạm thư mục để lưu · chạm lại để bỏ') + '</div></div><button class="x fpx" type="button" aria-label="Đóng">×</button></div>';
    h += '<div class="fpl">' + fs.map(function (f) {
      var on = !!inF[f.id];
      return '<button type="button" class="fpi k' + (f.k % 6) + (on ? ' on' : '') + '" data-f="' + esc(f.id) + '"><i class="dot"></i><span class="n">' + esc(f.n) + '</span><span class="c">' + liveW(f.id).length + ' từ</span><span class="ck">' + (on ? '✓' : '') + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="fpn"><input type="text" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="＋ Thư mục mới…"><button type="button" class="btn fpmk">' + (mv ? 'Tạo' : 'Tạo & lưu') + '</button></div>';
    fp.innerHTML = h;
  }
  function pickF(fid) {
    var c = fpCur, f = getF(fid); if (!c || !f) return;
    if (c.word) {
      var o = c.word;
      if (fid !== o.f) {
        var nw = JSON.parse(JSON.stringify(o)); nw.id = fid + '|' + o.w; nw.f = fid; delete nw.del;
        o.del = 1; upsert(SW, [o, nw]); toast('📁 Đã chuyển “' + o.w + '” sang “' + f.n + '”');
      }
    } else if (savedIn(c.info.w)[fid]) { unsave(fid + '|' + c.info.w); toast('Đã bỏ “' + c.info.w + '” khỏi “' + f.n + '”'); }
    else { saveWord(fid, c.info); toast('⭐ Đã lưu “' + c.info.w + '” vào “' + f.n + '”'); }
    closePick(); soChanged();
  }
  function mkFromPick() {
    var inp = $('.fpn input', fp), n = inp.value.trim(); if (!n) { inp.focus(); return; }
    try { inp.blur(); } catch (e) {}
    pickF(newFolder(n).id);
  }
  fp.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !fpCur) return;
    if (b.classList.contains('fpx')) closePick();
    else if (b.classList.contains('fpmk')) mkFromPick();
    else if (b.dataset.f) pickF(b.dataset.f);
  });
  fp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.target.tagName === 'INPUT') { e.preventDefault(); mkFromPick(); } });
  fpb.addEventListener('click', function (e) { if (e.target === fpb) closePick(); });
  fpb.addEventListener('touchmove', function (e) { if (e.target === fpb) e.preventDefault(); }, { passive: false });
  // cập nhật ngôi sao + trang sổ từ sau khi lưu / bỏ / có dữ liệu từ máy khác
  function soChanged() {
    if (pkCur && !pkCur.sentence) { var sb = $('.pksv', pk); if (sb) sb.classList.toggle('on', isSaved(pkCur.w)); }
    if (!root.classList.contains('open')) return;
    if (tab === 'tra') $$('.tra-sc .sv').forEach(function (b) { var e2 = CUR[+b.dataset.sv]; if (e2) b.classList.toggle('on', isSaved(e2.w)); });
    else if (tab === 'so' && !(shadow.activeElement && shadow.activeElement.classList && shadow.activeElement.classList.contains('soq'))) drawSo();
  }
  addEventListener('bm-sync', function () { setTimeout(soChanged, 0); });
  addEventListener('storage', function (e) { if (e.key === SF || e.key === SW) soChanged(); });

  /* ---- trang ⭐ Sổ từ ---- */
  var soSc = $('.so-sc'), soF = sg('bm.sotu.cur', '') || null, soHide = lg('bm.sotu.hide', false) === true, soCard = null, soEx = null, soDel = 0, soRen = false, soMk = false, soAddT = 0;
  function drawSo() {
    if (soF && !getF(soF)) { soF = null; soCard = null; }
    ss('bm.sotu.cur', soF || '');
    soSc.classList.toggle('hide', soHide && !!soF && !soCard);
    if (soCard) { drawCard(); return; }
    var h = '';
    if (!soF) {
      var fs = liveF(), tot = liveW().length;
      h += '<div class="so-h"><div class="t">⭐ Sổ từ của bạn</div><span class="st">' + (tot ? tot + ' từ' : '') + '</span></div>';
      if (!fs.length && !soMk) h += '<div class="empty" style="padding-top:8px">📒 Chưa có từ nào.<br>Chạm <b>☆</b> cạnh từ khi tra từ, hoặc chạm chữ Hán trong bài rồi chạm <b>☆</b>, để lưu vào thư mục.</div>';
      if (soMk) h += '<div class="fpn so-mk" style="margin:0 0 12px"><input type="text" class="mkn" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="Tên thư mục, vd. Bài 15"><button type="button" class="btn" data-mkok="1">Tạo</button><button type="button" class="btn g" data-mkx="1">✕</button></div>';
      h += '<div class="fg">' + fs.map(function (f) {
        var ws = liveW(f.id);
        return '<button type="button" class="fc k' + (f.k % 6) + '" data-f="' + esc(f.id) + '"><div class="pv">' + (ws.length ? esc(ws.slice(0, 5).map(function (x) { return x.w; }).join(' ')) : '…') + '</div><div><div class="fn">' + esc(f.n) + '</div><div class="fk">' + ws.length + ' từ</div></div></button>';
      }).join('') + '<button type="button" class="fc add" data-new="1">＋ Thư mục mới</button></div>';
      soSc.innerHTML = h;
      if (soMk) focusLater($('.mkn', soSc));
      return;
    }
    var f = getF(soF), ws = liveW(soF);
    h += '<div class="so-h k' + (f.k % 6) + '"><button class="ib bk2" type="button" data-back="1" aria-label="Quay lại">‹</button>';
    if (soRen) h += '<div class="fpn" style="flex:1;margin:0;min-width:0"><input type="text" class="ren" maxlength="40" enterkeyhint="done" autocomplete="off" value="' + esc(f.n) + '"><button type="button" class="btn" data-renok="1">Lưu</button></div>';
    else h += '<div class="t">' + esc(f.n) + '</div><button class="ib" type="button" data-ren="1" aria-label="Đổi tên thư mục" title="Đổi tên">✏️</button><button class="ib' + (soDel ? ' del' : '') + '" type="button" data-delf="1" aria-label="Xoá thư mục" title="Xoá thư mục">' + (soDel ? 'Xoá?' : '🗑') + '</button>';
    h += '</div>';
    h += '<div class="so-t"><button type="button" class="tg go2" data-card="1"' + (ws.length ? '' : ' disabled') + '>🃏 Ôn thẻ</button><button type="button" class="tg' + (soHide ? ' on' : '') + '" data-hide="1">🙈 Che nghĩa</button><span class="st">' + ws.length + ' từ</span></div>';
    h += '<div class="so-a"><input type="text" class="soq" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="＋ Thêm từ: chữ Hán, pinyin hoặc nghĩa"><div class="soadd"></div></div>';
    if (!ws.length) h += '<div class="empty" style="padding-top:6px">Thư mục trống. Gõ từ ở ô trên, hoặc chạm <b>☆</b> khi tra từ / chạm chữ trong bài.</div>';
    ws.forEach(function (x) {
      var ex = soEx === x.id, m = meanOf(x);
      h += '<div class="wr' + (ex ? ' ex' : '') + '" data-id="' + esc(x.id) + '"><div class="wh"><div class="rw">' + esc(x.w) + '</div><div class="ri wm"><div class="rp">' + esc(x.p) + (x.hv ? ' <span class="rv">· ' + esc(x.hv) + '</span>' : '') + '</div>' + (ex ? '' : '<div class="rm">' + esc(m) + '</div>') + '</div>' +
        '<button class="sp" type="button" data-say="1" aria-label="Nghe">🔊</button></div>';
      if (ex) h += '<div class="wx"><div class="rm">' + esc(m) + '</div>' + (x.s ? '<div class="ws"><span class="zh">' + hlW(x.s, x.w) + '</span><button class="sp" type="button" data-says="1" aria-label="Nghe câu">🔊</button></div>' : '') +
        '<div class="ac"><button type="button" data-look="1">🔍 Tra đầy đủ</button><button type="button" data-mv="1">📁 Chuyển</button><button type="button" data-un="1">🗑 Bỏ lưu</button></div></div>';
      h += '</div>';
    });
    soSc.innerHTML = h;
    if (soRen) { var ri = $('.ren', soSc); focusLater(ri); }
  }
  function drawCard() {
    var c = soCard, f = getF(soF), h = '';
    h += '<div class="so-h"><button class="ib" type="button" data-cx="1" aria-label="Thoát ôn thẻ">✕</button><div class="t">🃏 ' + esc(f.n) + '</div><span class="st">' + (c.i < c.list.length ? (c.i + 1) + ' / ' + c.list.length : '') + '</span></div>';
    if (c.i >= c.list.length) {
      h += '<div class="cd k' + (f.k % 6) + '" style="cursor:default"><i class="bar"></i><div style="font-size:52px">🎉</div><div class="fpt" style="margin-top:8px">Ôn xong ' + c.list.length + ' từ!</div></div>' +
        '<div class="cdn"><button type="button" class="btn g" data-again="1">↺ Ôn lại</button><button type="button" class="btn" data-cx="1">Về thư mục</button></div>';
      soSc.innerHTML = h; return;
    }
    var x = c.list[c.i], m = meanOf(x);
    h += '<div class="cd k' + (f.k % 6) + '" data-flip="1"><i class="bar"></i><div class="cdw">' + esc(x.w) + '</div>' +
      (c.flip ? '<div class="rp">' + esc(x.p) + '</div>' + (x.hv ? '<div class="rv">' + esc(x.hv) + '</div>' : '') + '<div class="cdm">' + esc(m) + '</div>' + (x.s ? '<div class="ws"><span class="zh">' + hlW(x.s, x.w) + '</span></div>' : '') : '<div class="st">Chạm thẻ để xem nghĩa</div>') + '</div>';
    h += '<div class="cdn"><button type="button" class="btn g" data-prev="1" aria-label="Thẻ trước"' + (c.i ? '' : ' disabled style="opacity:.4"') + '>‹</button><button class="sp" type="button" data-csay="1" aria-label="Nghe">🔊</button><button type="button" class="btn g" data-shuf="1" aria-label="Trộn thẻ" title="Trộn thẻ">🔀</button><button type="button" class="btn" data-next="1" aria-label="Thẻ sau">›</button></div>';
    soSc.innerHTML = h;
  }
  function sayW(x, btn) { if (x.w.length === 1) sayChar(x.w, x.p, btn); else sayText(x.w, btn); }
  function cardGo(d) { if (!soCard) return; stopSay(); soCard.i = Math.max(0, Math.min(soCard.list.length, soCard.i + d)); soCard.flip = false; drawCard(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function addRes() {
    var box = $('.soadd', soSc), inp = $('.soq', soSc); if (!box || !inp) return;
    var q = inp.value.trim(); if (!q) { box.innerHTML = ''; return; }
    if (!dictOK) { box.innerHTML = '<span class="st">⏳ Đang tải từ điển…</span>'; loadData().then(function () { if ($('.soq', soSc) === inp) addRes(); }); return; }
    var r = search(q), es = (r.seg || r.items.map(function (x) { return x.e; })).slice(0, 8), inF = {};
    liveW(soF).forEach(function (x) { inF[x.w] = 1; });
    box.innerHTML = es.length ? es.map(function (e) { var p = (reads(e)[0] || {}).p || ''; return '<button type="button" class="chip zh' + (inF[e.w] ? ' ok' : '') + '" data-add="' + esc(e.w) + '">' + (inF[e.w] ? '✓ ' : '＋ ') + esc(e.w) + ' <span>' + esc(p) + '</span></button>'; }).join('') : '<span class="st">Chưa tìm thấy “' + esc(q) + '”</span>';
  }
  soSc.addEventListener('input', function (e) { if (e.target.classList.contains('soq')) { clearTimeout(soAddT); soAddT = setTimeout(addRes, 160); } });
  soSc.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing) return;
    var t = e.target;
    if (t.classList.contains('soq')) { e.preventDefault(); clearTimeout(soAddT); addRes(); var b = $('.soadd .chip:not(.ok)', soSc); if (b && t.value.trim() && HAN.test(t.value) && b.dataset.add === (t.value.match(HANS) || []).join('')) b.click(); }
    else if (t.classList.contains('mkn')) { e.preventDefault(); $('[data-mkok]', soSc).click(); }
    else if (t.classList.contains('ren')) { e.preventDefault(); $('[data-renok]', soSc).click(); }
  });
  soSc.addEventListener('click', function (e) {
    var b = e.target.closest('button,.wh,.cd'); if (!b) return;
    var d = b.dataset;
    if (d.delf == null && soDel) { soDel = 0; }
    if (d.f) { soF = d.f; soEx = null; soRen = false; soDel = 0; drawSo(); soSc.scrollTop = 0; return; }
    if (d.new) { soMk = true; drawSo(); return; }
    if (d.mkx) { soMk = false; drawSo(); return; }
    if (d.mkok) { var n = ($('.mkn', soSc).value || '').trim(); if (!n) { $('.mkn', soSc).focus(); return; } var nf = newFolder(n); soMk = false; soF = nf.id; drawSo(); toast('📁 Đã tạo “' + nf.n + '”'); return; }
    if (d.back) { soF = null; soEx = null; soRen = false; drawSo(); soSc.scrollTop = 0; return; }
    if (d.ren) { soRen = true; drawSo(); return; }
    if (d.renok) { var f = getF(soF), nn = ($('.ren', soSc).value || '').trim(); if (f && nn) { f.n = nn.slice(0, 40); upsert(SF, [f]); } soRen = false; drawSo(); return; }
    if (d.delf != null) {
      if (!soDel || Date.now() - soDel > 5000) { soDel = Date.now(); drawSo(); toast('Bấm “Xoá?” lần nữa để xoá thư mục và các từ trong đó'); return; }
      var f2 = getF(soF); soDel = 0;
      if (f2) { var ws = liveW(soF); ws.forEach(function (x) { x.del = 1; }); if (ws.length) upsert(SW, ws); f2.del = 1; upsert(SF, [f2]); toast('🗑 Đã xoá thư mục “' + f2.n + '”'); }
      soF = null; drawSo(); return;
    }
    if (d.hide) { soHide = !soHide; ls('bm.sotu.hide', soHide); soEx = null; drawSo(); return; }
    if (d.card) { var L = liveW(soF); if (!L.length) return; soCard = { list: L, i: 0, flip: false }; drawSo(); soSc.scrollTop = 0; return; }
    if (d.add) {
      saveWord(soF, { w: d.add }); toast('⭐ Đã thêm “' + d.add + '”');
      var q0 = $('.soq', soSc), keep = q0 ? q0.value : ''; drawSo(); var q1 = $('.soq', soSc); if (q1 && keep && !HAN.test(keep)) { q1.value = keep; addRes(); }
      return;
    }
    if (soCard) {
      var x0 = soCard.list[soCard.i];
      if (d.cx) { soCard = null; stopSay(); drawSo(); return; }
      if (d.again) { soCard.i = 0; soCard.flip = false; drawCard(); return; }
      if (d.flip) { soCard.flip = !soCard.flip; drawCard(); if (soCard.flip && x0) sayW(x0, null); return; }
      if (d.prev) { cardGo(-1); return; }
      if (d.next) { cardGo(1); return; }
      if (d.shuf) { soCard.list = shuffle(liveW(soF)); soCard.i = 0; soCard.flip = false; drawCard(); toast('🔀 Đã trộn thẻ'); return; }
      if (d.csay && x0) { sayW(x0, b); return; }
      return;
    }
    var row = b.closest('.wr'); if (!row) return;
    var x = liveW(soF).filter(function (y) { return y.id === row.dataset.id; })[0]; if (!x) return;
    if (d.say) { e.stopPropagation(); meanOf(x); sayW(x, b); return; }
    if (d.says) { sayText(x.s, b); return; }
    if (d.look) { open('tra', x.w); return; }
    if (d.mv) { openPick({ w: x.w }, x); return; }
    if (d.un) { unsave(x.id); soEx = null; drawSo(); toast('Đã bỏ “' + x.w + '” khỏi sổ từ'); return; }
    if (b.classList.contains('wh')) { soEx = soEx === x.id ? null : x.id; drawSo(); }
  });
  // phím tắt khi ôn thẻ trên máy tính: ← → lật bằng phím cách
  pn.addEventListener('keydown', function (e) {
    if (tab !== 'so' || !soCard || /^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return;
    if (e.key === 'ArrowRight') cardGo(1); else if (e.key === 'ArrowLeft') cardGo(-1);
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); var cd = $('.cd[data-flip]', soSc); if (cd) cd.click(); }
  });

  /* ======================= khởi động ======================= */
  qIn.value = sg('bm.tra.q', '');
  setTab(tab);
  place();
  setTimeout(place, 400); setTimeout(place, 1500);
})();
