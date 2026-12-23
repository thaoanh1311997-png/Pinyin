/* Hành Trình Hoa Hạ · tranh từng ga (SVG tự vẽ, khung 400×240) */
(function () {
  'use strict';
  function sky(id, a, b, c) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/>' + (c ? '<stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/>' : '<stop offset="1" stop-color="' + b + '"/>') + '</linearGradient></defs><rect width="400" height="240" fill="url(#' + id + ')"/>'; }
  function wrap(s) { return '<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + s + '</svg>'; }
  function cloud(x, y, s, o) { return '<g fill="#fff" opacity="' + (o || .85) + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="0" rx="22" ry="9"/><ellipse cx="14" cy="-6" rx="14" ry="10"/><ellipse cx="-12" cy="-4" rx="11" ry="8"/></g>'; }
  // mái cong kiểu Trung Hoa: tâm x, đáy y, rộng w, cao h
  function roof(x, y, w, h, c) { var l = x - w / 2, r = x + w / 2; return '<path d="M' + (l - 8) + ' ' + (y - 6) + ' Q' + (l + 4) + ' ' + y + ' ' + (l + 10) + ' ' + (y - 3) + ' L' + (x - w * .3) + ' ' + (y - h) + ' L' + (x + w * .3) + ' ' + (y - h) + ' L' + (r - 10) + ' ' + (y - 3) + ' Q' + (r - 4) + ' ' + y + ' ' + (r + 8) + ' ' + (y - 6) + ' L' + (r - 2) + ' ' + (y + 2) + ' L' + (l + 2) + ' ' + (y + 2) + 'Z" fill="' + c + '"/>'; }
  function pagoda(x, y, s, c, wall) { // tháp nhiều tầng
    var g = '', w = 44, yy = y;
    for (var i = 0; i < 5; i++) { g += '<rect x="' + (x - w * .32) + '" y="' + (yy - 14) + '" width="' + (w * .64) + '" height="14" fill="' + wall + '"/>' + roof(x, yy - 12, w, 9, c); yy -= 20; w -= 6; }
    g += '<path d="M' + x + ' ' + (yy - 14) + 'v-12" stroke="' + c + '" stroke-width="2"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') translate(' + (-x) + ' ' + (-y) + ')">' + g + '</g>';
  }
  function hills(d, c, o) { return '<path d="' + d + '" fill="' + c + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function karst(x, base, w, h, c) { return '<path d="M' + (x - w / 2) + ' ' + base + ' C' + (x - w / 2) + ' ' + (base - h * .7) + ' ' + (x - w * .3) + ' ' + (base - h) + ' ' + x + ' ' + (base - h) + ' C' + (x + w * .3) + ' ' + (base - h) + ' ' + (x + w / 2) + ' ' + (base - h * .7) + ' ' + (x + w / 2) + ' ' + base + 'Z" fill="' + c + '"/>'; }
  function water(y, c1, c2) { return '<rect y="' + y + '" width="400" height="' + (240 - y) + '" fill="' + c1 + '"/><g stroke="' + c2 + '" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M40 ' + (y + 14) + 'h40M150 ' + (y + 22) + 'h60M280 ' + (y + 12) + 'h50M90 ' + (y + 34) + 'h30M230 ' + (y + 40) + 'h44M330 ' + (y + 30) + 'h30"/></g>'; }
  function windowsGrid(x, y, w, h, c) { var s = ''; for (var yy = y + 6; yy < y + h - 4; yy += 9) for (var xx = x + 4; xx < x + w - 4; xx += 7) if (((xx * 7 + yy * 3) % 5) > 1) s += '<rect x="' + xx + '" y="' + yy + '" width="3" height="4" fill="' + c + '"/>'; return s; }

  var A = {};
  A.youyiguan = function () {
    return wrap(sky('s1', '#FBD9B0', '#BFE3EC') +
      '<circle cx="320" cy="70" r="26" fill="#FFF3D6"/>' + cloud(90, 50, 1.1) + cloud(250, 36, .8) +
      hills('M0 170 Q60 120 120 150 T240 140 T400 150 V240 H0Z', '#9CCB9A') +
      hills('M0 190 Q80 160 160 185 T320 175 T400 185 V240 H0Z', '#74B07A') +
      '<path d="M170 240 L190 186 H210 L230 240Z" fill="#D8C7A6"/>' +
      '<rect x="110" y="140" width="180" height="52" fill="#B9A385"/><path d="M110 140h180" stroke="#8E7A5E" stroke-width="4"/>' +
      '<g fill="#8E7A5E">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<rect x="' + (112 + i * 20) + '" y="132" width="12" height="9"/>'; }).join('') + '</g>' +
      '<path d="M182 192 V168 a18 18 0 0 1 36 0 V192Z" fill="#5B4A36"/>' +
      '<rect x="140" y="100" width="120" height="34" fill="#C8432E"/><g fill="#7E2316"><rect x="148" y="104" width="6" height="30"/><rect x="246" y="104" width="6" height="30"/><rect x="180" y="104" width="6" height="30"/><rect x="214" y="104" width="6" height="30"/></g>' +
      roof(200, 102, 150, 16, '#2F4F4F') + '<rect x="160" y="74" width="80" height="14" fill="#C8432E"/>' + roof(200, 76, 110, 14, '#2F4F4F') +
      '<rect x="178" y="146" width="44" height="16" rx="2" fill="#2F4F4F"/><text x="200" y="158.5" font-size="11" text-anchor="middle" fill="#F6D27A" font-family="Noto Serif SC,Noto Sans SC,serif" font-weight="700">友谊关</text>');
  };
  A.nanning = function () {
    return wrap(sky('s2', '#CDEFE6', '#F4F9EC') + cloud(310, 44, 1) + cloud(70, 34, .7) +
      hills('M0 150 Q70 70 150 110 Q200 60 260 100 Q330 80 400 120 V240 H0Z', '#7FC29B') +
      pagoda(205, 118, .72, '#7A3B2E', '#E9D9BF') +
      hills('M0 175 Q100 140 200 165 T400 160 V240 H0Z', '#4E9E6E') +
      '<g fill="#3B7D55"><path d="M40 240 V170" stroke="#6B4F3A" stroke-width="5"/><path d="M40 168 q-30 4 -40 20 q24 -16 40 -14 q-14 10 -20 30 q16 -26 22 -30 q10 12 12 30 q0 -22 -8 -32 q24 0 36 14 q-12 -20 -42 -18z"/>' +
      '<path d="M360 240 V160" stroke="#6B4F3A" stroke-width="5"/><path d="M360 158 q-30 4 -40 20 q24 -16 40 -14 q-14 10 -20 30 q16 -26 22 -30 q10 12 12 30 q0 -22 -8 -32 q24 0 36 14 q-12 -20 -42 -18z"/></g>' +
      '<g transform="translate(120 192)"><path d="M0 0 h110 q-6 40 -55 40 q-49 0 -55 -40z" fill="#F2F2EE"/><path d="M6 6 h98" stroke="#2E7D6B" stroke-width="3"/><ellipse cx="55" cy="2" rx="52" ry="7" fill="#E7B65A"/>' +
      '<g stroke="#F6E8C3" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M20 2 q10 -6 20 0 t20 0 t20 0"/><path d="M26 -1 q10 -6 20 0 t20 0 t18 0"/></g><circle cx="38" cy="-1" r="3" fill="#D9482B"/><circle cx="70" cy="1" r="3" fill="#6FAE4F"/>' +
      '<g stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"><path d="M40 -10 q-6 -10 0 -20"/><path d="M60 -12 q6 -10 0 -20"/></g><path d="M86 -30 l26 30" stroke="#8B5E3C" stroke-width="3"/><path d="M92 -32 l26 30" stroke="#8B5E3C" stroke-width="3"/></g>');
  };
  A.guangzhou = function () {
    return wrap(sky('s3', '#2B2A5E', '#C46A8A', '#F6B26B') + '<circle cx="80" cy="60" r="18" fill="#FFE7B3" opacity=".9"/>' +
      '<g fill="#3A3766" opacity=".85"><rect x="0" y="150" width="40" height="60"/><rect x="44" y="130" width="26" height="80"/><rect x="74" y="140" width="34" height="70"/><rect x="260" y="128" width="30" height="82"/><rect x="294" y="146" width="40" height="64"/><rect x="338" y="120" width="24" height="90"/><rect x="366" y="150" width="34" height="60"/></g>' +
      '<g>' + '<path d="M182 210 C190 150 196 120 188 70 L212 70 C204 120 210 150 218 210Z" fill="#2A2850"/>' +
      '<g stroke="#FF8FB1" stroke-width="1.4" opacity=".9"><path d="M184 200 L216 80M190 205 L210 75M216 200 L184 80M210 205 L190 75"/></g>' +
      '<path d="M188 70 h24 l-4 -8 h-16z" fill="#2A2850"/><path d="M200 62 V16" stroke="#2A2850" stroke-width="3"/><circle cx="200" cy="18" r="2.5" fill="#FF4D6D"/></g>' +
      water(200, '#2F3A6B', '#F6B26B') + '<path d="M150 214 h100" stroke="#FF8FB1" stroke-width="3" opacity=".6"/>' +
      '<g transform="translate(300 178)"><ellipse cx="40" cy="34" rx="44" ry="10" fill="#000" opacity=".2"/><rect x="0" y="8" width="80" height="26" rx="6" fill="#D9A55B"/><path d="M0 16 h80M0 26 h80" stroke="#B27E3A" stroke-width="2"/><ellipse cx="40" cy="8" rx="40" ry="8" fill="#E9BE78"/>' +
      '<circle cx="24" cy="6" r="8" fill="#FBEFE0"/><circle cx="42" cy="4" r="8" fill="#FBEFE0"/><circle cx="58" cy="7" r="8" fill="#FBEFE0"/><g stroke="#fff" stroke-width="2" fill="none" opacity=".7"><path d="M30 -6 q-4 -8 0 -14"/><path d="M50 -6 q4 -8 0 -14"/></g></g>');
  };
  A.hangzhou = function () {
    return wrap(sky('s4', '#D7ECEC', '#F3F6EE') + cloud(300, 40, .9, .7) +
      hills('M0 140 Q80 100 160 130 Q240 90 320 120 Q370 104 400 118 V240 H0Z', '#A9CDBE') +
      pagoda(285, 136, .8, '#7A3B2E', '#E8DCC4') +
      water(150, '#BFE0E0', '#FFFFFF') +
      '<path d="M40 176 Q120 140 200 176" fill="none" stroke="#8C9C93" stroke-width="7"/><path d="M40 176 Q120 140 200 176" fill="none" stroke="#C9D5CE" stroke-width="3"/>' +
      '<g stroke="#5E9F6B" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M0 0 Q30 60 20 120"/><path d="M12 0 Q40 50 34 104"/><path d="M26 0 Q52 40 50 90"/><path d="M40 0 Q64 30 66 70"/><path d="M56 0 Q76 26 80 54"/></g>' +
      '<g fill="#5E9F6B">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<ellipse cx="' + (16 + i * 9) + '" cy="' + (30 + (i % 3) * 22) + '" rx="2" ry="5" transform="rotate(20 ' + (16 + i * 9) + ' ' + (30 + (i % 3) * 22) + ')"/>'; }).join('') + '</g>' +
      hills('M0 240 V206 Q100 190 200 204 T400 196 V240Z', '#5E9F6B') +
      '<g fill="#3F7F51">' + [20, 70, 120, 170, 220, 270, 320, 370].map(function (x) { return '<ellipse cx="' + x + '" cy="' + (214 + (x % 3) * 4) + '" rx="22" ry="9"/>'; }).join('') + '</g>');
  };
  A.shanghai = function () {
    return wrap(sky('s5', '#0E1B3D', '#28406E') + '<g fill="#fff">' + [[40, 30], [120, 18], [220, 40], [350, 24], [300, 60], [70, 70]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.3"/>'; }).join('') + '</g>' +
      '<path d="M310 190 L318 40 Q324 30 330 40 L338 190Z" fill="#33507E"/>' + '<path d="M250 190 V60 h28 V190Z" fill="#2B456F"/><rect x="258" y="70" width="12" height="10" rx="3" fill="#0E1B3D"/>' +
      '<rect x="350" y="110" width="36" height="80" fill="#26406A"/><rect x="214" y="120" width="30" height="70" fill="#26406A"/><rect x="0" y="130" width="60" height="60" fill="#22395F"/>' +
      windowsGrid(350, 110, 36, 80, '#FFD98A') + windowsGrid(214, 120, 30, 70, '#FFD98A') +
      '<g><path d="M140 190 L156 120 M188 190 L172 120 M164 190 V120" stroke="#9AA9C9" stroke-width="5"/><circle cx="164" cy="116" r="18" fill="#E85D8A"/><circle cx="164" cy="116" r="18" fill="none" stroke="#FF9FC0" stroke-width="2"/>' +
      '<rect x="160" y="70" width="8" height="30" fill="#9AA9C9"/><circle cx="164" cy="66" r="10" fill="#E85D8A"/><path d="M164 56 V18" stroke="#9AA9C9" stroke-width="3"/><circle cx="164" cy="18" r="2" fill="#FF4D6D"/></g>' +
      water(188, '#152A52', '#E85D8A') + '<path d="M150 196 v26M164 200 v30M332 196 v20" stroke="#FFD98A" stroke-width="3" opacity=".5"/>' +
      '<g fill="#0B1530"><rect x="0" y="214" width="400" height="26"/><path d="M20 214 v-14 h40 v14M80 214 v-20 h30 l6 -6 l6 6 h20 v20M170 214 v-12 h60 v12M250 214 v-18 h44 v18M310 214 v-10 h70 v10"/></g>');
  };
  A.beijing = function () {
    var towers = [[70, 150], [190, 104], [300, 132], [370, 92]];
    return wrap(sky('s6', '#BFD8F0', '#FDEBD3') + cloud(110, 40, 1) + cloud(320, 30, .8) +
      hills('M0 150 L60 110 L120 140 L190 80 L250 130 L320 90 L400 120 V240 H0Z', '#A7B9C9') +
      hills('M0 190 L70 140 L140 175 L200 120 L270 160 L340 118 L400 150 V240 H0Z', '#7E9A6F') +
      '<path d="M0 200 L70 152 L130 182 L190 108 L250 152 L300 136 L370 96 L400 110" fill="none" stroke="#B89B72" stroke-width="12" stroke-linejoin="round"/>' +
      '<path d="M0 200 L70 152 L130 182 L190 108 L250 152 L300 136 L370 96 L400 110" fill="none" stroke="#D9C29C" stroke-width="5" stroke-dasharray="5 4" stroke-linejoin="round" transform="translate(0 -6)"/>' +
      towers.map(function (t) { return '<g transform="translate(' + t[0] + ' ' + t[1] + ')"><rect x="-13" y="-24" width="26" height="24" fill="#C9AE84"/><rect x="-6" y="-14" width="12" height="14" rx="6" fill="#6E5A40"/><g fill="#B89B72"><rect x="-13" y="-29" width="6" height="6"/><rect x="-3" y="-29" width="6" height="6"/><rect x="7" y="-29" width="6" height="6"/></g></g>'; }).join('') +
      hills('M0 240 V214 Q100 196 200 210 T400 204 V240Z', '#5F7F4E') +
      '<g fill="#D9612B">' + [30, 90, 330, 380].map(function (x) { return '<circle cx="' + x + '" cy="216" r="12"/><circle cx="' + (x + 10) + '" cy="210" r="9"/>'; }).join('') + '</g>');
  };
  A.xian = function () {
    function man(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#B07A4F"><circle cx="0" cy="-46" r="7"/><circle cx="0" cy="-55" r="3.5"/><path d="M-11 -38 h22 l4 30 h-30z"/><path d="M-14 -8 h28 l-2 10 h-24z" fill="#9A6842"/><rect x="-9" y="2" width="7" height="16" fill="#9A6842"/><rect x="2" y="2" width="7" height="16" fill="#9A6842"/><path d="M-11 -36 l-6 22 M11 -36 l6 22" stroke="#9A6842" stroke-width="6" stroke-linecap="round"/></g>'; }
    var rows = '';
    [[150, .7, 10], [180, .85, 8], [214, 1, 6]].forEach(function (r) { for (var i = 0; i < r[2]; i++) rows += man(30 + i * (360 / (r[2] - 1)) * .95, r[0], r[1]); });
    return wrap(sky('s7', '#F4D9B5', '#E9C597') + '<rect x="0" y="40" width="400" height="80" fill="#C99A6A"/>' +
      '<rect x="120" y="46" width="160" height="30" fill="#9C6B43"/>' + roof(200, 48, 190, 16, '#5A3B26') + '<rect x="150" y="28" width="100" height="10" fill="#9C6B43"/>' + roof(200, 30, 130, 12, '#5A3B26') +
      '<rect x="0" y="110" width="400" height="130" fill="#D7AE82"/><path d="M0 120 h400" stroke="#B88A5C" stroke-width="3"/>' + rows);
  };
  A.chengdu = function () {
    var bamboo = function (x, h, c) { return '<g><rect x="' + x + '" y="' + (240 - h) + '" width="9" height="' + h + '" fill="' + c + '"/>' + [1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (x - 1) + '" y="' + (240 - i * h / 5) + '" width="11" height="3" fill="#2F6B3A"/>'; }).join('') + '<path d="M' + (x + 9) + ' ' + (240 - h * .7) + ' q20 -6 30 -20 q-18 4 -30 12z" fill="#4F9A57"/><path d="M' + x + ' ' + (240 - h * .5) + ' q-20 -4 -28 -18 q18 4 28 10z" fill="#4F9A57"/></g>'; };
    return wrap(sky('s8', '#E3F3DC', '#F7FBEF') + bamboo(20, 220, '#6DB36A') + bamboo(60, 180, '#5CA35B') + bamboo(330, 230, '#6DB36A') + bamboo(370, 190, '#5CA35B') + bamboo(300, 150, '#7CC176') +
      hills('M0 240 V200 Q200 180 400 200 V240Z', '#8CC57F') +
      '<g transform="translate(200 160)"><ellipse cx="0" cy="58" rx="70" ry="10" fill="#000" opacity=".12"/>' +
      '<ellipse cx="0" cy="22" rx="52" ry="44" fill="#FBFBF7"/><ellipse cx="-34" cy="50" rx="18" ry="12" fill="#22252A"/><ellipse cx="34" cy="50" rx="18" ry="12" fill="#22252A"/>' +
      '<path d="M-40 0 q-20 20 -6 34 q14 4 22 -10z" fill="#22252A"/><path d="M40 0 q24 10 14 30 q-14 6 -22 -8z" fill="#22252A"/>' +
      '<circle cx="0" cy="-34" r="36" fill="#FBFBF7"/><circle cx="-28" cy="-62" r="12" fill="#22252A"/><circle cx="28" cy="-62" r="12" fill="#22252A"/>' +
      '<ellipse cx="-13" cy="-36" rx="9" ry="11" fill="#22252A" transform="rotate(-20 -13 -36)"/><ellipse cx="13" cy="-36" rx="9" ry="11" fill="#22252A" transform="rotate(20 13 -36)"/>' +
      '<circle cx="-12" cy="-37" r="3" fill="#fff"/><circle cx="12" cy="-37" r="3" fill="#fff"/><ellipse cx="0" cy="-22" rx="5" ry="3.5" fill="#22252A"/><path d="M-5 -15 q5 4 10 0" stroke="#22252A" stroke-width="2" fill="none"/>' +
      '<circle cx="-24" cy="-22" r="5" fill="#FFB3B3" opacity=".6"/><circle cx="24" cy="-22" r="5" fill="#FFB3B3" opacity=".6"/>' +
      '<path d="M44 -10 L70 -60" stroke="#6DB36A" stroke-width="6" stroke-linecap="round"/><path d="M66 -54 q16 -8 24 -24 q-16 6 -24 18z" fill="#4F9A57"/></g>');
  };
  A.chongqing = function () {
    var houses = '';
    for (var r = 0; r < 5; r++) for (var i = 0; i < 4 - (r > 2 ? 1 : 0); i++) { var x = 70 + i * 52 + (r % 2) * 18, y = 186 - r * 30; houses += '<rect x="' + x + '" y="' + (y - 24) + '" width="46" height="24" fill="#5A2F2A"/>' + roof(x + 23, y - 22, 54, 8, '#2A1A1E') + '<rect x="' + (x + 6) + '" y="' + (y - 18) + '" width="34" height="10" fill="#FFB547"/><path d="M' + (x + 6) + ' ' + (y - 13) + 'h34" stroke="#E07A2E" stroke-width="1"/>'; }
    return wrap(sky('s9', '#141433', '#3B2A55') + '<circle cx="340" cy="46" r="14" fill="#FFF1C9"/>' +
      '<path d="M40 240 L40 40 Q120 20 200 34 Q260 20 300 40 L300 240Z" fill="#2B2340"/>' + houses +
      water(196, '#1B1838', '#FFB547') + '<path d="M60 210 h220" stroke="#FFB547" stroke-width="4" opacity=".35"/>' +
      '<path d="M300 150 Q350 120 400 150" fill="none" stroke="#7B6EA8" stroke-width="3"/><path d="M300 150 L400 150" stroke="#7B6EA8" stroke-width="4"/><g stroke="#7B6EA8" stroke-width="1.5">' + [310, 325, 340, 350, 360, 375, 390].map(function (x) { return '<path d="M' + x + ' 150 V' + (150 - Math.round(30 * Math.sin((x - 300) / 100 * Math.PI))) + '"/>'; }).join('') + '</g>' +
      '<g fill="#FFD98A">' + [305, 320, 335, 350, 365, 380, 395].map(function (x) { return '<circle cx="' + x + '" cy="150" r="1.6"/>'; }).join('') + '</g>');
  };
  A.zhangjiajie = function () {
    function pillar(x, w, top, c, g) { return '<path d="M' + x + ' 240 V' + (top + 10) + ' q' + (w * .2) + ' -12 ' + (w * .5) + ' -10 q' + (w * .3) + ' -4 ' + (w * .5) + ' 8 V240Z" fill="' + c + '"/><ellipse cx="' + (x + w / 2) + '" cy="' + (top + 2) + '" rx="' + (w * .6) + '" ry="8" fill="' + g + '"/>'; }
    return wrap(sky('s10', '#CFE3E8', '#F2F5F0') +
      pillar(20, 40, 90, '#A9B7B4', '#86A98A') + pillar(80, 30, 120, '#9AAAA7', '#7FA382') + pillar(300, 46, 70, '#A9B7B4', '#86A98A') + pillar(360, 34, 110, '#9AAAA7', '#7FA382') +
      pillar(130, 50, 60, '#8E9E9B', '#6F9673') + pillar(210, 56, 50, '#8E9E9B', '#6F9673') +
      '<path d="M0 112 Q200 70 400 96" stroke="#2C3E50" stroke-width="1.2" fill="none"/><g transform="translate(268 82)"><path d="M0 0 v8" stroke="#2C3E50" stroke-width="1.5"/><rect x="-9" y="8" width="18" height="14" rx="3" fill="#D9482B"/><rect x="-6" y="11" width="12" height="6" fill="#BEE3F8"/></g>' +
      '<path d="M180 150 h30" stroke="#BEE3F8" stroke-width="4"/><path d="M180 152 h30" stroke="#5B7A8C" stroke-width="1"/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="60" cy="200" rx="90" ry="22"/><ellipse cx="200" cy="214" rx="120" ry="26"/><ellipse cx="360" cy="196" rx="80" ry="20"/></g>' + cloud(120, 40, 1.2, .8) + cloud(300, 30, .9, .8));
  };
  A.guilin = function () {
    return wrap(sky('s11', '#DCEFF2', '#FDF3E2') + '<circle cx="300" cy="56" r="20" fill="#FFF0C9"/>' +
      karst(40, 160, 70, 90, '#B5D3C7') + karst(110, 160, 60, 110, '#A8CBBE') + karst(180, 160, 80, 80, '#B5D3C7') + karst(270, 160, 70, 100, '#A8CBBE') + karst(360, 160, 90, 76, '#B5D3C7') +
      karst(70, 170, 80, 70, '#7FB09B') + karst(230, 172, 90, 60, '#7FB09B') +
      '<path d="M310 172 C310 120 330 100 360 100 C392 100 400 130 400 172 Z" fill="#6E9F8A"/><path d="M332 172 C332 150 342 140 352 140 C362 140 368 152 368 172Z" fill="#CFE6E8"/>' +
      water(168, '#9FD0D4', '#FFFFFF') +
      '<g transform="translate(150 196)"><path d="M0 0 h86 l-6 8 h-74z" fill="#C79A55"/><path d="M0 2 h86" stroke="#9C7436" stroke-width="2"/>' +
      '<path d="M40 -26 l-8 26 M44 -26 l6 26" stroke="#3A3A3A" stroke-width="3"/><circle cx="42" cy="-30" r="5" fill="#E3B48A"/><path d="M28 -32 L42 -42 L56 -32Z" fill="#D9B46A"/>' +
      '<path d="M52 -20 L96 -44" stroke="#6B4F3A" stroke-width="2"/></g>');
  };
  A.kunming = function () {
    function rock(x, h, w, c) { return '<path d="M' + x + ' 240 L' + (x + 4) + ' ' + (240 - h * .6) + ' L' + (x + w * .3) + ' ' + (240 - h) + ' L' + (x + w * .5) + ' ' + (240 - h * .85) + ' L' + (x + w * .7) + ' ' + (240 - h * .98) + ' L' + (x + w - 4) + ' ' + (240 - h * .5) + ' L' + (x + w) + ' 240Z" fill="' + c + '"/>'; }
    function gull(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M-12 0 q6 -8 12 0 q6 -8 12 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }
    return wrap(sky('s12', '#9ED3F2', '#E8F6FC') + cloud(80, 50, 1) + gull(240, 50, 1.2) + gull(280, 70, .9) + gull(200, 80, .8) + gull(320, 40, 1) +
      rock(10, 160, 50, '#9AA3A6') + rock(60, 190, 60, '#8A9396') + rock(130, 140, 46, '#A3ABAE') + rock(250, 200, 64, '#8A9396') + rock(320, 150, 50, '#9AA3A6') + rock(360, 120, 40, '#A3ABAE') +
      rock(180, 110, 60, '#7D868A') +
      hills('M0 240 V214 Q200 200 400 214 V240Z', '#7DBB6A') +
      '<g>' + [[30, 222, '#F2A7C3'], [70, 228, '#FFD166'], [110, 224, '#F28CA6'], [200, 228, '#FFD166'], [240, 222, '#F2A7C3'], [300, 228, '#F28CA6'], [350, 224, '#FFD166'], [380, 230, '#F2A7C3']].map(function (f) { return '<g fill="' + f[2] + '"><circle cx="' + f[0] + '" cy="' + f[1] + '" r="5"/><circle cx="' + (f[0] + 8) + '" cy="' + (f[1] + 3) + '" r="4"/><circle cx="' + (f[0] - 7) + '" cy="' + (f[1] + 4) + '" r="4"/></g>'; }).join('') + '</g>');
  };
  A.hekou = function () {
    return wrap(sky('s13', '#F7B267', '#F79D84', '#F4E3C1') + '<circle cx="200" cy="120" r="34" fill="#FFE2A8"/>' +
      hills('M0 140 L60 90 L120 130 L180 70 L240 120 L300 80 L360 110 L400 90 V240 H0Z', '#B5706B', .7) +
      hills('M0 170 Q100 130 200 160 T400 150 V240 H0Z', '#8E5A5A') +
      water(180, '#D98B6E', '#FFE2A8') +
      '<path d="M0 170 h400" stroke="#5B3A3A" stroke-width="6"/><g stroke="#5B3A3A" stroke-width="3">' + [40, 100, 160, 220, 280, 340].map(function (x) { return '<path d="M' + x + ' 170 V200"/>'; }).join('') + '</g>' +
      '<g transform="translate(120 146)"><rect x="0" y="4" width="54" height="18" rx="5" fill="#0F766E"/><rect x="58" y="4" width="50" height="18" rx="3" fill="#13958A"/><rect x="112" y="4" width="50" height="18" rx="3" fill="#13958A"/>' +
      '<g fill="#E8F6F3"><rect x="10" y="8" width="10" height="6" rx="1"/><rect x="64" y="8" width="10" height="6"/><rect x="80" y="8" width="10" height="6"/><rect x="118" y="8" width="10" height="6"/><rect x="134" y="8" width="10" height="6"/></g><path d="M0 22 h162" stroke="#E0A526" stroke-width="2"/></g>' +
      '<g fill="#6B3F3F"><rect x="10" y="196" width="30" height="20"/><rect x="44" y="190" width="24" height="26"/><rect x="340" y="194" width="28" height="22"/><rect x="372" y="188" width="24" height="28"/></g>');
  };
  // tranh mở đầu: tàu chạy qua cầu giữa núi
  A.hero = function () {
    return wrap(sky('s0', '#BFE3E0', '#FCEFD9') + '<circle cx="310" cy="64" r="26" fill="#FFF3D6"/>' + cloud(80, 46, 1.1) + cloud(230, 34, .7) +
      karst(40, 170, 80, 110, '#A8CBBE') + karst(120, 170, 70, 90, '#B5D3C7') + karst(330, 170, 90, 100, '#A8CBBE') + karst(390, 170, 60, 80, '#B5D3C7') +
      water(170, '#A6D6D3', '#FFFFFF') +
      '<path d="M0 150 H400" stroke="#6B5A4A" stroke-width="7"/><g fill="none" stroke="#6B5A4A" stroke-width="5">' + [0, 1, 2, 3].map(function (i) { return '<path d="M' + (i * 100) + ' 152 Q' + (i * 100 + 50) + ' 196 ' + (i * 100 + 100) + ' 152"/>'; }).join('') + '</g>' +
      '<g transform="translate(110 118)"><rect x="0" y="6" width="70" height="26" rx="10" fill="#0F766E"/><rect x="74" y="6" width="64" height="26" rx="4" fill="#13958A"/><rect x="142" y="6" width="64" height="26" rx="4" fill="#13958A"/>' +
      '<g fill="#E8F6F3"><rect x="16" y="11" width="14" height="9" rx="2"/><rect x="36" y="11" width="14" height="9" rx="2"/>' + [82, 100, 118, 150, 168, 186].map(function (x) { return '<rect x="' + x + '" y="11" width="12" height="9" rx="2"/>'; }).join('') + '</g>' +
      '<path d="M0 32 h206" stroke="#E0A526" stroke-width="3"/><circle cx="6" cy="22" r="3" fill="#FFE2A8"/></g>');
  };
  window.HT_ART = A;
})();
