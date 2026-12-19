// Vẽ icon app + favicon cho từng dịp lễ (shared/le/<id>-*.png, <id>.svg) từ mascot trong shared/nav.js + phụ kiện trong shared/le.js.
// Chạy: node tools/le/icons.cjs   (cần playwright + chromium)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'shared/le');
const LE = require(path.join(ROOT, 'shared/le.js'));
const nav = fs.readFileSync(path.join(ROOT, 'shared/nav.js'), 'utf8');
const base = nav.match(/function mascot\(\) \{\s*var g = [^;]+;\s*return ('[\s\S]*?) \+ \(LE \?/)[1];
const mascot = (t, g) => { let s = eval(base.replace(/' \+ g \+ '/g, g)) ; if (t.hide) s = s.replace(/<g class="bm-leaf">[\s\S]*?<\/g><\/g>|<g class="bm-leaf">(?:<path[^>]*\/>){3}<\/g>/, ''); return s + t.acc(g + 'a') + '</svg>'; };
const fav = fs.readFileSync(path.join(ROOT, 'shared/banhmi.svg'), 'utf8');
const DOTS = [[14, 18, 1.6], [30, 8, 1], [86, 10, 1.3], [90, 30, .9], [8, 40, 1], [93, 52, 1.4], [10, 70, 1.2], [22, 88, .9], [80, 90, 1.1], [55, 6, .8]];
function page(t, round, scale) {
  const cols = t.fx && t.fx[1] ? t.fx[1] : ['#fff'];
  const dots = DOTS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.id === 'noel' ? '#fff' : cols[i % cols.length]}" opacity="${t.id === 'noel' ? .85 : .6}"/>`).join('');
  return `<html><body style="margin:0;background:transparent"><div style="position:relative;width:100vw;height:100vh;overflow:hidden;border-radius:${round ? '19.5%' : '0'};background:linear-gradient(135deg,#FFE3A4 0%,#FFD2B4 45%,#FFB5C6 100%)">
  <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%">${dots}</svg>
  <div style="position:absolute;left:50%;top:49%;width:${scale}%;transform:translate(-50%,-50%)">${mascot(t, 'i').replace('class="bm-mascot"', 'style="width:100%;height:auto;display:block;overflow:visible"')}</div></div></body></html>`;
}
(async () => {
  const { chromium } = require(process.env.PW || '/opt/node22/lib/node_modules/playwright');
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const t of LE.LIST) {
    let f = fav;
    if (t.hide) f = f.replace(/<path d="M58 40[^>]*\/><path d="M62 40[^>]*\/><path d="M57 41[^>]*\/>/, '');
    fs.writeFileSync(path.join(OUT, t.id + '.svg'), f.replace('</svg>', t.acc('f') + '</svg>'));
    for (const [suf, round, scale, sz] of [['-512', 1, 80, 512], ['-192', 1, 80, 192], ['-m512', 0, 64, 512], ['-m192', 0, 64, 192], ['-180', 0, 78, 180]]) {
      const p = await b.newPage({ viewport: { width: sz, height: sz } });
      await p.setContent(page(t, round, scale));
      await p.screenshot({ path: path.join(OUT, t.id + suf + '.png'), omitBackground: true });
      await p.close();
    }
    console.log('ok', t.id);
  }
  await b.close();
})();
