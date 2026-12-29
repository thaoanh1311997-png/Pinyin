// Chạy lúc đưa web lên (pages.yml, TZ=Asia/Ho_Chi_Minh): nếu hôm nay là dịp lễ tết thì icon app trong manifest đổi sang hình của dịp đó.
// Chỉ sửa bản sẽ đưa lên, không commit → hết dịp, lần đưa lên kế tiếp (3 tiếng/lần) tự về icon thường.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), F = path.join(ROOT, 'manifest.webmanifest');
// Sổ Mây (web riêng): Giáng sinh → icon Mây đeo cài tóc tuần lộc; 28/12 → mùng 10 Tết → icon Mây cài hoa mai (ngày tính trong so-may/js/mascot.js)
const soMay = dip => {
  const SF = path.join(ROOT, 'so-may/manifest.json'), sm = JSON.parse(fs.readFileSync(SF, 'utf8'));
  sm.icons.forEach(i => { const n = i.src.replace(/^(icon|apple-touch-icon)/, '$1-' + dip); if (fs.existsSync(path.join(ROOT, 'so-may', n.split('?')[0]))) i.src = n; });
  fs.writeFileSync(SF, JSON.stringify(sm, null, 1) + '\n');
  console.log('Icon Sổ Mây dịp', dip);
};
const t = require(path.join(ROOT, 'shared/le.js')).at(new Date());
import(require('url').pathToFileURL(path.join(ROOT, 'so-may/js/mascot.js')).href).then(M => { if (M.TET) soMay('tet'); else if (M.XMAS) soMay('xmas'); }).catch(e => console.log('Sổ Mây icon: bỏ qua', e.message)).finally(() => main());
function main() {
if (!t) { console.log('Không có dịp lễ: giữ icon thường'); return; }
const m = JSON.parse(fs.readFileSync(F, 'utf8'));
const map = { 'shared/app-192.png': '-192', 'shared/app-512.png': '-512', 'shared/app-maskable-192.png': '-m192', 'shared/app-maskable-512.png': '-m512' };
const fix = i => { if (map[i.src] && fs.existsSync(path.join(ROOT, 'shared/le', t.id + map[i.src] + '.png'))) i.src = 'shared/le/' + t.id + map[i.src] + '.png'; };
(m.icons || []).forEach(fix); (m.shortcuts || []).forEach(s => (s.icons || []).forEach(fix));
fs.writeFileSync(F, JSON.stringify(m, null, 2) + '\n');
console.log('Icon app dịp', t.name, '→', m.icons.map(i => i.src).join(', '));
}
