const topo = require('/tmp/ht-tools/node_modules/topojson-client');
const d3 = require('/tmp/ht-tools/node_modules/d3-geo');
const w = require('/tmp/ht-tools/node_modules/world-atlas/countries-50m.json');
const fs = require('fs');
const cities = require('/home/user/pinyin/tools/hanh-trinh/src-cities.cjs');
const all = topo.feature(w, w.objects.countries).features;
const W = 1000, H = 1000;
const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: [[99.0, 20.2], [123.6, 41.2]] } };
const proj = d3.geoMercator().fitExtent([[40, 40], [W - 40, H - 40]], box);
const path = d3.geoPath(proj).digits(1);
const clip = d3.geoClipRectangle(-20, -20, W + 20, H + 20);
const pathC = d3.geoPath({ stream: s => proj.stream(clip(s)) }).digits(1);
function drop(f, minArea) { // bỏ đảo quá nhỏ (cũng loại các đảo tranh chấp trên biển Đông)
  const g = f.geometry; if (g.type !== 'MultiPolygon') return f;
  const polys = g.coordinates.filter(p => { const a = d3.geoArea({ type: 'Polygon', coordinates: p }); const c = d3.geoCentroid({ type: 'Polygon', coordinates: p }); return a > minArea && !(c[1] < 18 && c[0] > 108.5); });
  return { ...f, geometry: { ...g, coordinates: polys } };
}
const ID = { 156: 'cn', 704: 'vn', 418: 'la', 104: 'mm', 496: 'mn', 408: 'kp', 410: 'kr', 158: 'tw', 764: 'th', 116: 'kh', 392: 'jp', 356: 'in', 50: 'bd', 64: 'bt', 524: 'np' };
const out = {};
for (const f of all) { const k = ID[+f.id]; if (!k) continue; const d = pathC(drop(f, 2e-5)); if (d) out[k] = d; }
const xy = cities.map(c => proj([c.lon, c.lat]).map(v => Math.round(v)));
const hn = proj([105.85, 21.03]).map(v => Math.round(v));
fs.writeFileSync('/home/user/pinyin/hanh-trinh/map.js', '/* bản đồ (Natural Earth qua world-atlas, ISC) — tạo bởi tools/hanh-trinh/map.cjs */\nwindow.HT_MAP=' + JSON.stringify({ W, H, land: out, xy, hn }) + ';\n');
console.log(xy, hn, Object.keys(out), fs.statSync('/home/user/pinyin/hanh-trinh/map.js').size);
