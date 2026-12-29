/* Bánh Mì · dịp lễ tết: tính ngày (cả âm lịch Việt Nam, múi giờ +7) → chủ đề trang trí đang dùng.
   Dùng: BM_LE_AT(date) → { id, name, ... } hoặc null. Cũng chạy được trong Node (tools/le/manifest.cjs). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else { root.BM_LE_API = api; }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  /* Âm lịch Việt Nam — thuật toán của Hồ Ngọc Đức (timezone 7) */
  var F = Math.floor, PI = Math.PI;
  function jd(d, m, y) {
    var a = F((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    var j = d + F((153 * mm + 2) / 5) + 365 * yy + F(yy / 4) - F(yy / 100) + F(yy / 400) - 32045;
    if (j < 2299161) j = d + F((153 * mm + 2) / 5) + 365 * yy + F(yy / 4) - 32083;
    return j;
  }
  function newMoon(k, tz) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    J += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var Fm = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C -= 0.4068 * Math.sin(Mp * dr) + 0.0161 * Math.sin(dr * 2 * Mp);
    C -= 0.0004 * Math.sin(dr * 3 * Mp);
    C += 0.0104 * Math.sin(dr * 2 * Fm) - 0.0051 * Math.sin(dr * (M + Mp));
    C -= 0.0074 * Math.sin(dr * (M - Mp)) + 0.0004 * Math.sin(dr * (2 * Fm + M));
    C -= 0.0004 * Math.sin(dr * (2 * Fm - M)) - 0.0006 * Math.sin(dr * (2 * Fm + Mp));
    C += 0.0010 * Math.sin(dr * (2 * Fm - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return F(J + C - dt + 0.5 + tz / 24);
  }
  function sunLong(j, tz) {
    var T = (j - 2451545.5 - tz / 24) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr; L = L - PI * 2 * F(L / (PI * 2));
    return F(L / PI * 6);
  }
  function month11(y, tz) {
    var k = F((jd(31, 12, y) - 2415021) / 29.530588853), nm = newMoon(k, tz);
    return sunLong(nm, tz) >= 9 ? newMoon(k - 1, tz) : nm;
  }
  function leapOff(a11, tz) {
    var k = F((a11 - 2415021.076998695) / 29.530588853 + 0.5), last = 0, i = 1, arc = sunLong(newMoon(k + i, tz), tz);
    do { last = arc; i++; arc = sunLong(newMoon(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function lunar(d, m, y) {
    var tz = 7, n = jd(d, m, y), k = F((n - 2415021.076998695) / 29.530588853), ms = newMoon(k + 1, tz);
    if (ms > n) ms = newMoon(k, tz);
    var a11 = month11(y, tz), b11 = a11, ly;
    if (a11 >= ms) { ly = y; a11 = month11(y - 1, tz); } else { ly = y + 1; b11 = month11(y + 1, tz); }
    var ld = n - ms + 1, diff = F((ms - a11) / 29), leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) { var lo = leapOff(a11, tz); if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = 1; } }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: ld, m: lm, y: ly, leap: leap };
  }

  /* Các dịp (ưu tiên từ trên xuống). zh = câu Bánh Mì nói ở trang chủ (đã thu giọng sẵn). */
  var LIST = [
    { id: 'tet', name: 'Tết Nguyên Đán', emo: '🧧', zh: '新年快乐！', vi: 'Chúc mừng năm mới!', zh2: '恭喜发财！', vi2: 'Chúc phát tài!',
      // từ 28/12 dương lịch (gộp luôn dịp Năm mới) tới hết mùng 10 Tết — người dùng muốn đồ Tết mặc sớm
      when: function (s, l) { return (s.m === 12 && s.d >= 28) || (s.m <= 2 && (l.m === 11 || l.m === 12)) || (!l.leap && l.m === 1 && l.d <= 10); } },
    { id: 'trungthu', name: 'Trung thu', emo: '🏮', zh: '中秋节快乐！', vi: 'Trung thu vui vẻ!',
      when: function (s, l) { return !l.leap && l.m === 8 && l.d >= 8 && l.d <= 15; } },
    // dịp Năm mới (nón tiệc) nay nằm trong khoảng Tết ở trên nên không hiện; giữ lại hình để dùng sau
    { id: 'newyear', name: 'Năm mới', emo: '🎉', zh: '新年快乐！', vi: 'Chúc mừng năm mới!',
      when: function (s) { return (s.m === 12 && s.d >= 28) || (s.m === 1 && s.d <= 2); } },
    { id: 'noel', name: 'Giáng sinh', emo: '🎄', zh: '圣诞节快乐！', vi: 'Giáng sinh vui vẻ!',
      when: function (s) { return s.m === 12 && s.d <= 27; } },
    { id: 'valentine', name: 'Valentine', emo: '💝', zh: '情人节快乐！', vi: 'Valentine vui vẻ!',
      when: function (s) { return s.m === 2 && s.d >= 12 && s.d <= 14; } },
    { id: 'phunu83', name: 'Quốc tế Phụ nữ 8/3', emo: '🌷', zh: '妇女节快乐！', vi: 'Chúc mừng ngày 8/3!',
      when: function (s) { return s.m === 3 && s.d >= 6 && s.d <= 8; } },
    { id: 'thieunhi', name: 'Quốc tế Thiếu nhi 1/6', emo: '🎈', zh: '儿童节快乐！', vi: 'Chúc mừng ngày 1/6!',
      when: function (s) { return (s.m === 5 && s.d >= 30) || (s.m === 6 && s.d === 1); } },
    { id: 'phunu2010', name: 'Phụ nữ Việt Nam 20/10', emo: '💐', zh: '节日快乐！', vi: 'Chúc mừng ngày 20/10!',
      when: function (s) { return s.m === 10 && s.d >= 18 && s.d <= 20; } },
    { id: 'nhagiao', name: 'Nhà giáo Việt Nam 20/11', emo: '🌹', zh: '老师，您辛苦了！', vi: 'Thầy cô vất vả rồi ạ!',
      when: function (s) { return s.m === 11 && s.d >= 17 && s.d <= 20; } }
  ];

  /* ---- hình vẽ: phụ kiện đội trên đầu Bánh Mì (khung 0 0 120 112), dây treo dưới thanh trên cùng, hiệu ứng rơi ở trang chủ ---- */
// accessories: function(g) -> svg string; viewBox 0 0 120 112
  function flower(cx,cy,r,petal,center,rot){var s='';for(var i=0;i<5;i++){var a=(rot||0)+i*72,rad=a*Math.PI/180,px=cx+Math.cos(rad)*r*.62,py=cy+Math.sin(rad)*r*.62;s+='<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="'+(r*.52).toFixed(1)+'" fill="'+petal+'"/>';}return '<g stroke="rgba(120,60,30,.35)" stroke-width=".8">'+s+'</g><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.34).toFixed(1)+'" fill="'+center+'"/>';}
  function heart(cx,cy,s,fill,stroke){return '<path transform="translate('+cx+' '+cy+') scale('+s+')" d="M0 3.6C-1.6 2-6 -.6-6-3.6c0-2 1.5-3.4 3.2-3.4 1.3 0 2.3.8 2.8 1.8.5-1 1.5-1.8 2.8-1.8C4.5-7 6-5.6 6-3.6 6-.6 1.6 2 0 3.6z" fill="'+fill+'" stroke="'+(stroke||'#B3304E')+'" stroke-width="'+(1.6/s).toFixed(2)+'" stroke-linejoin="round"/>';}
  var ACC={
  noel:{hide:1,svg:function(g){return '<defs><linearGradient id="'+g+'h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6B6B"/><stop offset="1" stop-color="#D32F3F"/></linearGradient></defs><g class="bm-acc"><path d="M34 41C36 22 52 9 72 8c14-1 25 6 31 17-5-3-12-3-16 0-4 4-3 10-1 16z" fill="url(#'+g+'h)" stroke="#9E2330" stroke-width="2.6" stroke-linejoin="round"/><path d="M46 30c5-9 14-15 24-16" fill="none" stroke="#FFB3B3" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle cx="104" cy="27" r="7.5" fill="#fff" stroke="#D9CFC6" stroke-width="2"/><rect x="28" y="35" width="64" height="13" rx="6.5" fill="#fff" stroke="#D9CFC6" stroke-width="2.2" transform="rotate(-4 60 41)"/><path d="M36 42.5h3M47 41.5h3M58 41h3M69 40h3M80 39h3" stroke="#E9E1D9" stroke-width="2.2" stroke-linecap="round" transform="rotate(-4 60 41)"/></g>';}},
  newyear:{hide:1,svg:function(g){return '<g transform="translate(0 5)"><defs><clipPath id="'+g+'c"><path d="M40 40L53 4L73 38Q56 44 40 40Z"/></clipPath></defs><g class="bm-acc"><path d="M40 40L53 4L73 38Q56 44 40 40Z" fill="#8E6CF0"/><g clip-path="url(#'+g+'c)" stroke="#FFC93C" stroke-width="5"><path d="M30 30L80 14M30 44L84 26M28 58L88 40"/></g><g clip-path="url(#'+g+'c)" fill="#FF7FA8"><circle cx="52" cy="17" r="1.8"/><circle cx="58" cy="28" r="1.8"/><circle cx="47" cy="33" r="1.8"/><circle cx="66" cy="35" r="1.8"/></g><path d="M40 40L53 4L73 38Q56 44 40 40Z" fill="none" stroke="#5B3FB5" stroke-width="2.4" stroke-linejoin="round"/><circle cx="53" cy="5" r="5.6" fill="#FF7FA8" stroke="#C2466F" stroke-width="2"/><path d="M84 18l2-5M90 26l5-2M80 10l-1-5" stroke="#FFC93C" stroke-width="2.4" stroke-linecap="round"/><circle cx="92" cy="15" r="1.8" fill="#4FC3F7"/><circle cx="28" cy="20" r="1.8" fill="#FF7FA8"/><path d="M26 30l-4-3M33 24l-2-4" stroke="#4FC3F7" stroke-width="2.2" stroke-linecap="round"/></g></g>';}},
  tet:{hide:0,svg:function(g){return '<g class="bm-acc"><path d="M14 36c6-6 14-8 22-6" fill="none" stroke="#7A4A2A" stroke-width="2" stroke-linecap="round"/>'+flower(31,37,9,'#FFD23F','#E07B00',-18)+flower(18,35,6.5,'#FFD23F','#E07B00',10)+flower(42,30,5.5,'#FFE27A','#E07B00',30)+flower(90,37,8,'#FF9EC0','#D9416F',0)+flower(100,30,5,'#FFB8D2','#D9416F',20)+'</g>';}},
  trungthu:{hide:1,svg:function(g){return '<g class="bm-acc" stroke="#C9B9AC" stroke-width="2.2"><ellipse cx="44" cy="20" rx="8" ry="18" fill="#fff" transform="rotate(-16 44 20)"/><ellipse cx="44" cy="22" rx="3.8" ry="12" fill="#FFB3C6" stroke="none" transform="rotate(-16 44 22)"/><ellipse cx="76" cy="20" rx="8" ry="18" fill="#fff" transform="rotate(16 76 20)"/><ellipse cx="76" cy="22" rx="3.8" ry="12" fill="#FFB3C6" stroke="none" transform="rotate(16 76 22)"/></g>';}},
  valentine:{hide:0,svg:function(g){return '<g class="bm-acc">'+heart(88,36,1.45,'#FF6F91')+'<ellipse cx="85.5" cy="32" rx="1.6" ry="1.2" fill="#fff" opacity=".8"/>'+heart(100,20,.9,'#FF9EB5')+heart(30,22,.7,'#FF9EB5')+'</g>';}},
  phunu83:{hide:1,svg:function(g){var f=[[20,47,'#FF7FA8'],[31,41,'#fff'],[43,38,'#FF5470'],[55,36.5,'#FFB3CC'],[67,36.5,'#fff'],[79,38,'#FF7FA8'],[90,41,'#FF5470'],[100,47,'#fff']];var s='<path d="M16 50Q24 40 40 37T60 35T82 37T104 50" fill="none" stroke="#3CB371" stroke-width="2.4" stroke-linecap="round"/>';f.forEach(function(p,i){s+='<ellipse cx="'+(p[0]+5)+'" cy="'+(p[1]+2)+'" rx="3.2" ry="1.6" fill="#3CB371" transform="rotate(30 '+(p[0]+5)+' '+(p[1]+2)+')"/>'+flower(p[0],p[1],7,p[2],'#FFC93C',i*20);});return '<g class="bm-acc">'+s+'</g>';}},
  phunu2010:{hide:0,svg:function(g){return '<g class="bm-acc"><ellipse cx="38" cy="39" rx="5.5" ry="2.6" fill="#3CB371" transform="rotate(-30 38 39)"/><ellipse cx="14" cy="45" rx="5.5" ry="2.6" fill="#3CB371" transform="rotate(40 14 45)"/>'+flower(26,38,13,'#FF7FA8','#FFC93C',-15)+flower(26,38,7.5,'#FFB3CC','#FFC93C',20)+flower(96,36,6.5,'#FFD6E5','#FF7FA8',0)+'</g>';}},
  nhagiao:{hide:0,svg:function(g){return '<g class="bm-acc"><g fill="none" stroke="#5A3A22" stroke-width="2.2"><circle cx="46" cy="62" r="10.5"/><circle cx="74" cy="62" r="10.5"/></g><path d="M40 55.5q3-2.5 6-2.5M68 55.5q3-2.5 6-2.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M56.5 61q3.5-2.5 7 0M35.5 60l-8-3.5M84.5 60l8-3.5" fill="none" stroke="#5A3A22" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="33" cy="38" rx="5" ry="2.4" fill="#3CB371" transform="rotate(-35 33 38)"/>'+flower(23,40,10,'#E8394D','#FFC93C',-10)+flower(23,40,5.5,'#FF6B7E','#FFC93C',25)+'</g>';}},
  thieunhi:{hide:0,svg:function(g){return '<g class="bm-acc"><path d="M12 70C8 56 16 44 14 32M14 70C20 56 26 40 30 26" fill="none" stroke="#8A6F5C" stroke-width="1.4"/><ellipse cx="14" cy="22" rx="8.5" ry="10.5" fill="#FF6B6B" stroke="#C2404A" stroke-width="2"/><path d="M12 32.5l2 1.6 2-1.6z" fill="#C2404A"/><ellipse cx="11" cy="18" rx="2" ry="3" fill="#fff" opacity=".6"/><ellipse cx="31" cy="15" rx="8" ry="10" fill="#4FB3FF" stroke="#2C7FC8" stroke-width="2"/><path d="M29 25l2 1.6 2-1.6z" fill="#2C7FC8"/><ellipse cx="28" cy="11" rx="2" ry="3" fill="#fff" opacity=".6"/></g>';}}
  };
  var GAR = { noel: ['bulb', ['#FF4F5A', '#FFC233', '#33C27A', '#3C9BFF']], newyear: ['flag', ['#8E6CF0', '#FFC93C', '#FF7FA8', '#4FB3FF']],
    tet: ['lantern', ['#E8312F', '#E8312F', '#E8312F', '#E8312F']], trungthu: ['lantern', ['#FF8A3D', '#FFC233', '#E8312F', '#FF7FA8']],
    valentine: ['heart', ['#FF5470', '#FF9EB5', '#FF5470', '#FF9EB5']], phunu83: ['flower', ['#FF7FA8', '#FFFFFF', '#FF5470', '#FFB3CC']],
    phunu2010: ['flower', ['#FF7FA8', '#FFD6E5', '#C77DFF', '#FFB3CC']], nhagiao: ['flower', ['#E8394D', '#FFFFFF', '#FF7FA8', '#FFC93C']],
    thieunhi: ['flag', ['#FF6B6B', '#FFC93C', '#4FB3FF', '#3CC37A']] };
  var FX = { noel: ['snow'], newyear: ['confetti', ['#8E6CF0', '#FFC93C', '#FF7FA8', '#4FB3FF', '#3CC37A']], tet: ['petal', ['#FFD23F', '#FFC21A', '#FFB8D2']],
    trungthu: ['lantern', ['#FF8A3D', '#FFB23D', '#FF6A4D']], valentine: ['heart', ['#FF5470', '#FF9EB5', '#FF7FA8']], phunu83: ['petal', ['#FF9EC0', '#FFC2D6', '#FF7FA8']],
    phunu2010: ['petal', ['#FF9EC0', '#E0B3FF', '#FFC2D6']], nhagiao: ['petal', ['#FF6B7E', '#FFC2D6', '#FF9EC0']], thieunhi: ['balloon', ['#FF6B6B', '#FFC93C', '#4FB3FF', '#3CC37A', '#C77DFF']] };
  function enc(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  function item(t, x, c) {
    if (t === 'bulb') return '<rect x="' + (x - 1.6) + '" y="6.2" width="3.2" height="2.8" rx=".6" fill="#7A5A3A"/><ellipse cx="' + x + '" cy="12.4" rx="2.9" ry="3.9" fill="' + c + '"/><ellipse cx="' + (x - .9) + '" cy="11.2" rx=".9" ry="1.3" fill="#fff" opacity=".75"/>';
    if (t === 'lantern') return '<path d="M' + x + ' 6.5V9" stroke="#7A5A3A" stroke-width="1"/><rect x="' + (x - 2.6) + '" y="8.6" width="5.2" height="1.8" rx=".6" fill="#F2B233"/><ellipse cx="' + x + '" cy="14" rx="4.6" ry="4.4" fill="' + c + '"/><path d="M' + x + ' 9.8V18.2" stroke="rgba(0,0,0,.18)" stroke-width="1"/><rect x="' + (x - 2.6) + '" y="17.6" width="5.2" height="1.8" rx=".6" fill="#F2B233"/><path d="M' + x + ' 19.4v2.4" stroke="#F2B233" stroke-width="1.2" stroke-linecap="round"/>';
    if (t === 'flag') return '<path d="M' + (x - 8) + ' 5.6L' + (x + 8) + ' 5.6L' + x + ' 18z" fill="' + c + '" stroke="rgba(0,0,0,.12)" stroke-width=".8" stroke-linejoin="round"/>';
    if (t === 'heart') return '<path d="M' + x + ' 6.5V9" stroke="#7A5A3A" stroke-width="1"/>' + heart(x, 14.5, .78, c, 'rgba(160,40,70,.55)');
    return '<path d="M' + x + ' 6.5V9" stroke="#3CB371" stroke-width="1.2"/>' + flower(x, 13.5, 6, c, '#FFC93C', x);
  }
  function garland(id) {
    var g = GAR[id]; if (!g) return null;
    var wire = g[0] === 'flag' ? '<path d="M0 5Q20 8 40 5Q60 8 80 5Q100 8 120 5Q140 8 160 5" fill="none" stroke="#6B4A2F" stroke-width="1.2" opacity=".6"/>' : '<path d="M0 3Q20 11 40 3Q60 11 80 3Q100 11 120 3Q140 11 160 3" fill="none" stroke="#6B4A2F" stroke-width="1.3" opacity=".7"/>';
    var o = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="24">';
    return [enc(o + wire + item(g[0], 20, g[1][0]) + item(g[0], 100, g[1][2]) + '</svg>'), enc(o + item(g[0], 60, g[1][1]) + item(g[0], 140, g[1][3]) + '</svg>'), g[0] === 'bulb'];
  }
  LIST.forEach(function (t) { t.acc = ACC[t.id].svg; t.hide = !!ACC[t.id].hide; t.fx = FX[t.id]; });
  function at(date) {
    var t = date || new Date(), s = { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() };
    var l = lunar(s.d, s.m, s.y);
    for (var i = 0; i < LIST.length; i++) if (LIST[i].when(s, l)) return LIST[i];
    return null;
  }
  return { at: at, LIST: LIST, lunar: lunar, garland: garland, ACC: ACC };
});
