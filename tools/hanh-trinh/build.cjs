// Hành Trình Hoa Hạ · ghép nội dung + pinyin → hanh-trinh/data.js
// Chạy: node tools/hanh-trinh/build.cjs   (in ra soat-pinyin.txt để soát tay chữ đa âm)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const PY = require(path.join(ROOT, 'trasua/lib/pinyin-pro.js'));
const app = fs.readFileSync(path.join(ROOT, 'trasua/app.js'), 'utf8');
PY.customPinyin(vm.runInNewContext('(' + app.match(/PY\.customPinyin\((\{[\s\S]*?\})\);/)[1] + ')'));
const ctx = { isCJK: c => /[㐀-鿿]/.test(c) }; vm.createContext(ctx);
vm.runInContext(app.slice(app.indexOf('var DE_NEXT'), app.indexOf('function pyAll')), ctx);
const { FIX, NEUTRAL } = require('./py-fix.cjs');
const bare = p => p.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC');

const EXACT = { 了: 'le', 地: 'de', 得: 'de', 的: 'de', 着: 'zhe' }; // lựa chọn 1 chữ trong bài ngữ pháp
const THFULL = { 虽然很累但是大家很开心: '虽然很累，但是大家很开心。', 长城不仅是中国的象征而且是世界遗产: '长城不仅是中国的象征，而且是世界遗产。', 为了赶上火车他天没亮就出门了: '为了赶上火车，他天没亮就出门了。', 即使下大雨我们也要去看兵马俑: '即使下大雨，我们也要去看兵马俑。', 与其在家睡觉不如出去走走: '与其在家睡觉，不如出去走走。', 只有亲自来一趟才能感受到它的美: '只有亲自来一趟，才能感受到它的美。' };
const cities = require('./src-cities.cjs'), games = require('./src-games.cjs'), gloss = require('./src-gloss.cjs');
const CJK = /[㐀-鿿]/;
const py = {};
function pyOf(t) {
  const r = ctx.fixPy(PY.pinyin(t, { type: 'all', toneSandhi: true }));
  const out = [...t].map((c, i) => (r[i] && r[i].isZh ? r[i].pinyin : ''));
  for (const [frag, at, re] of NEUTRAL) { let i = -1; while ((i = t.indexOf(frag, i + 1)) >= 0) if (!re || re.test(t.slice(i))) out[i + at] = bare(out[i + at]); }
  for (const [frag, at, p] of FIX) { let i = -1; while ((i = t.indexOf(frag, i + 1)) >= 0) out[i + at] = p; }
  // 儿 hoá: 一点儿, 哪儿… → viết liền 'r'
  [...t].forEach((c, i) => { if (c === '儿' && i > 0 && /[点会块哪这那边玩空事下好]/.test(t[i - 1]) && out[i] === 'ér') out[i] = 'r'; });
  if (EXACT[t]) return EXACT[t];
  return out.join(' ');
}
function walk(o) {
  if (typeof o === 'string') { if (CJK.test(o) && !/[A-Za-zÀ-ỹ]/.test(o) && !py[o]) py[o] = pyOf(o); return; }
  if (Array.isArray(o)) return o.forEach(walk);
  if (o && typeof o === 'object') for (const k in o) { if (CJK.test(k)) walk(k); walk(o[k]); }
}
walk(cities); walk(games); walk(gloss);
// câu hoàn chỉnh sinh ra lúc chơi (điền ngữ pháp, xếp câu, lượng từ, thông báo tàu) cũng cần pinyin + giọng đọc
const extra = [];
for (const lv of [1, 2, 3]) {
  games.truongthanh[lv].forEach(q => extra.push(q[0].replace('＿', q[1])));
  games.thachlamFull = games.thachlamFull || {};
  games.thachlam[lv].forEach(q => { const j = q[0].join(''); const f = THFULL[j] || (j + (/^(你叫|请问)/.test(j) ? '？' : '。')); games.thachlamFull[j] = f; extra.push(f); });
  games.binhma[lv].forEach(q => extra.push('一' + q[3] + q[0]));
}
games.metroLine.forEach(([s]) => { extra.push('下一站，' + s + '。'); extra.push(s + '到了。'); if (games.metroXfer[s]) extra.push('下一站，' + s + '，' + games.metroXfer[s] + '。'); });
extra.forEach(walk);

// kiểm tra
const errs = [];
const tones = s => s.split(' ').map(x => { const m = x.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/); return m ? '\u0304\u0301\u030c\u0300'.indexOf(m[0]) + 1 : 5; });
for (const lv of [1, 2, 3]) {
  for (const w of games.thanhdieu[lv]) {
    const t = tones(pyOf(w));
    if (t.includes(5)) errs.push('thanh điệu: có thanh nhẹ ' + w + ' ' + pyOf(w));
    for (let i = 1; i < t.length; i++) if (t[i] === 3 && t[i - 1] === 3) errs.push('thanh điệu: 3-3 ' + w);
    if (/[一不]/.test(w)) errs.push('thanh điệu: có 一/不 ' + w);
    if (!gloss[w]) errs.push('thiếu nghĩa ' + w);
  }
  for (const set of games.gautruc[lv]) {
    const ps = set.map(w => pyOf(w).replace(/ /g, ''));
    if (new Set(ps).size !== ps.length) errs.push('nghe chọn chữ: trùng pinyin ' + set.join(' ') + ' ' + ps.join(' '));
    set.forEach(w => { if (!gloss[w]) errs.push('thiếu nghĩa ' + w); });
  }
  for (const s of games.lau[lv]) [...s[2], ...s[3]].forEach(w => { if (!gloss[w]) errs.push('thiếu nghĩa ' + w); });
  for (const q of games.truongthanh[lv]) { if ((q[0].match(/＿/g) || []).length !== 1) errs.push('ngữ pháp: số chỗ trống ' + q[0]); if (new Set(q.slice(1, 5)).size !== 4) errs.push('ngữ pháp: trùng lựa chọn ' + q[0]); }
  for (const q of games.binhma[lv]) if (new Set(q.slice(3, 7)).size !== 4) errs.push('lượng từ: trùng ' + q[0]);
  for (const q of games.goimon[lv]) { if (!games.menu[q[2]]) errs.push('gọi món: thiếu món ' + q[2]); if (q[3] && !games.menu[q[3]]) errs.push('gọi món: thiếu bẫy ' + q[3]); if (!q[0].includes(q[2]) && !(q[2] === '米粉' && q[0].includes('粉'))) errs.push('gọi món: câu không có món ' + q[0]); }
  for (const q of games.hoithoai[lv]) if (q.length !== 6) errs.push('hội thoại: thiếu ô ' + q[0]);
  for (const q of games.docHieu[lv]) if (q.length !== 8) errs.push('đọc hiểu: thiếu ô ' + q[0]);
}
games.metroClue.forEach(c => { if (!games.metroLine.some(s => s[0] === c[2])) errs.push('metro: ga lạ ' + c[2]); });
if (errs.length) { console.log(errs.join('\n')); process.exitCode = 1; }

// báo cáo soát pinyin: mọi chuỗi có chữ đa âm
const POLY = '了得地着还行长重都觉好只为数便乐调处少种大漂塞薄落倒尽兴夹曾骑降横看教相空当差分发干几假间将解卷累量难切亲任散似藏会和要正中朝传弹奇系应转作参称冲答担的度恶给更供号华划济尽禁据卡扎模宁泊仆铺曲圈强壳色舍省似宿提吐为鲜血压咽';
const rep = Object.keys(py).filter(t => [...t].some(c => POLY.includes(c))).map(t => t + '\n   ' + py[t]);
fs.writeFileSync(path.join(__dirname, 'soat-pinyin.txt'), rep.join('\n'));

const data = { cities, games, gloss, py };
const out = '/* Hành Trình Hoa Hạ · dữ liệu (tạo bởi tools/hanh-trinh/build.cjs, đừng sửa tay) */\nwindow.HT = ' + JSON.stringify(data) + ';\n';
fs.writeFileSync(path.join(ROOT, 'hanh-trinh/data.js'), out);
console.log('chuỗi có pinyin:', Object.keys(py).length, '· cần soát:', rep.length, '· lỗi:', errs.length);
