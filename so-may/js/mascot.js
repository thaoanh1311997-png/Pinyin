/* Linh vật "Mây": đám mây tròn trịa cầm bút chì, nhún nhảy, chớp mắt, vẫy tay */
const BASE_SVG = (anim = true) => `<svg class="mascot${anim ? ' live' : ''}" viewBox="0 0 140 122" aria-hidden="true"${anim ? '' : ' xmlns="http://www.w3.org/2000/svg"'}><defs>
<linearGradient id="smG" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#EEF3FF"/><stop offset="1" stop-color="#D9D2FF"/></linearGradient>
<radialGradient id="smC" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF7E9D" stop-opacity=".85"/><stop offset="1" stop-color="#FF7E9D" stop-opacity="0"/></radialGradient>
<linearGradient id="smP" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFC94D"/><stop offset="1" stop-color="#FF8A5B"/></linearGradient></defs>
<ellipse class="smSh" cx="68" cy="116" rx="38" ry="4.5" fill="#3B4A8A" opacity=".14"/>
<g class="smSp"><path d="M14 30l2.2 5.3 5.3 2.2-5.3 2.2L14 45l-2.2-5.3-5.3-2.2 5.3-2.2z" fill="#FFC94D"/><path d="M122 10l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5z" fill="#FF8FB1"/><circle cx="28" cy="14" r="2.6" fill="#8FB2FF"/></g>
<g class="smBody">
<ellipse cx="52" cy="106" rx="7.5" ry="5" fill="#7C9FE8" stroke="#5B7FD6" stroke-width="2"/><ellipse cx="82" cy="106" rx="7.5" ry="5" fill="#7C9FE8" stroke="#5B7FD6" stroke-width="2"/>
<path d="M66 34c-2-8 4-14 10-12-5 1-6 6-3 9" fill="none" stroke="#5B7FD6" stroke-width="2.6" stroke-linecap="round"/>
<path d="M33 101c-13 0-22-9-22-21 0-10 7-18 17-19 1-15 13-27 29-27 11 0 21 6 26 15 3-2 7-3 11-3 13 0 24 10 24 24v1c7 2 11 8 11 15 0 9-7 15-16 15z" fill="url(#smG)" stroke="#5B7FD6" stroke-width="2.8" stroke-linejoin="round"/>
<path d="M40 46c5-5 12-7 19-7" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
<path d="M49 55q5-4 10 0M77 55q5-4 10 0" fill="none" stroke="#26324A" stroke-width="2.2" stroke-linecap="round"/>
<g class="smEye"><ellipse cx="54" cy="67" rx="6.4" ry="7.8" fill="#26324A"/><ellipse cx="82" cy="67" rx="6.4" ry="7.8" fill="#26324A"/><circle cx="56.6" cy="63.6" r="2.7" fill="#fff"/><circle cx="84.6" cy="63.6" r="2.7" fill="#fff"/><circle cx="52" cy="70.5" r="1.3" fill="#fff"/><circle cx="80" cy="70.5" r="1.3" fill="#fff"/></g>
<ellipse cx="42" cy="79" rx="8" ry="5" fill="url(#smC)"/><ellipse cx="94" cy="79" rx="8" ry="5" fill="url(#smC)"/>
<path d="M60 77q8 3 16 0q-1.2 10-8 10t-8-10z" fill="#A8324A" stroke="#26324A" stroke-width="2" stroke-linejoin="round"/><path d="M63.5 83.5q4.5-3 9 0q-1.6 2.6-4.5 2.6t-4.5-2.6z" fill="#FF8FA3"/>
<g class="smWave"><path d="M22 74q-9-4-11-14" fill="none" stroke="#5B7FD6" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="10.5" cy="57" rx="5.6" ry="5" fill="#EEF3FF" stroke="#5B7FD6" stroke-width="2.4"/></g>
<g class="smArm"><g transform="rotate(-38 116 58)"><rect x="108" y="22" width="9" height="35" rx="2.5" fill="url(#smP)" stroke="#B5592E" stroke-width="1.8"/><path d="M108.5 30h8" stroke="#FFE08A" stroke-width="2"/><path d="M108 57l4.5 9 4.5-9z" fill="#FFE2B8" stroke="#B5592E" stroke-width="1.8" stroke-linejoin="round"/><path d="M111.3 63.4l1.2 2.6 1.2-2.6z" fill="#3A3A3A"/><rect x="108" y="19" width="9" height="6.5" rx="2" fill="#FF9BB0" stroke="#B5592E" stroke-width="1.8"/></g>
<ellipse cx="114" cy="70" rx="6.4" ry="5.6" fill="#EEF3FF" stroke="#5B7FD6" stroke-width="2.4"/></g>
</g></svg>`;
/* Giáng sinh (1–27/12): Mây đeo cài tóc tuần lộc + nhánh tầm gửi; icon trang cũng đổi theo */
const A='M47 42C44 31 38 23 33 11M41 28C36 27 31 24 27 19M44 35C40 34 37 32 35 30';
const B='M86 44C88 33 91 25 95 13M89 30C94 29 98 26 101 21M87 37C91 37 94 36 96 34';
const ANT_BACK = `<g class="smXmas" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${A}" stroke="#6B3E1E" stroke-width="7.4"/><path d="${A}" stroke="#C98A55" stroke-width="4.2"/><path d="${B}" stroke="#6B3E1E" stroke-width="7.4"/><path d="${B}" stroke="#C98A55" stroke-width="4.2"/><path d="M35 15c1 2 2 4 3 7M94 17c-.6 2-1.2 4-2 6" stroke="#E6B78A" stroke-width="1.6" opacity=".8"/></g>`;
const ANT_FRONT = `<g class="smXmas"><path d="M44 40c-6-4-12-3-15 1 5 3 11 3 15-1z" fill="#2FA36B" stroke="#1E7A4E" stroke-width="1.6" stroke-linejoin="round"/><path d="M46 40c3-6 9-8 14-6-2 5-8 7-14 6z" fill="#3CC37A" stroke="#1E7A4E" stroke-width="1.6" stroke-linejoin="round"/><circle cx="44" cy="42" r="3.2" fill="#E8394D" stroke="#9E2330" stroke-width="1.3"/><circle cx="48.5" cy="43" r="2.8" fill="#FF5470" stroke="#9E2330" stroke-width="1.3"/><circle cx="46" cy="38.6" r="2.6" fill="#E8394D" stroke="#9E2330" stroke-width="1.3"/><circle cx="43" cy="41" r=".9" fill="#fff" opacity=".8"/></g>`;
/* Tết (28/12 → mùng 10 Tết âm lịch): Mây cài cành mai vàng + hoa đào, cầm bao lì xì; icon trang + lời chào đổi theo.
   Ngày mùng 1 Tết (giờ VN) tính sẵn bằng lịch âm của shared/le.js. */
const TET1 = { 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-02', 2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28', 2037: '02-15', 2038: '02-04', 2039: '01-24', 2040: '02-12', 2041: '02-01', 2042: '01-22', 2043: '02-10', 2044: '01-30', 2045: '02-17' };
export const isTet = (d = new Date()) => {
  const y = d.getFullYear(), m = d.getMonth(), t = TET1[m === 11 ? y + 1 : y];
  if (!t) return false;
  if (m === 11) return d.getDate() >= 28;
  const [tm, td] = t.split('-').map(Number), end = new Date(y, tm - 1, td + 9, 23, 59, 59);
  return d <= end;
};
const fl = (cx, cy, r, pe, ce, rot = 0) => { let o = ''; for (let i = 0; i < 5; i++) { const a = (rot + i * 72) * Math.PI / 180; o += `<circle cx="${(cx + Math.cos(a) * r * .62).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .62).toFixed(1)}" r="${(r * .5).toFixed(1)}" fill="${pe}"/>`; }
  return `<g stroke="#B06A1C" stroke-opacity=".45" stroke-width=".7">${o}</g><circle cx="${cx}" cy="${cy}" r="${(r * .3).toFixed(1)}" fill="${ce}"/><g stroke="${ce}" stroke-width=".8" stroke-linecap="round"><path d="M${cx} ${cy}l${(r*.5).toFixed(1)} -${(r*.2).toFixed(1)}M${cx} ${cy}l-${(r*.15).toFixed(1)} -${(r*.5).toFixed(1)}"/></g>`; };
const TET_BACK = `<g class="smTet"><path d="M47 37C38 35 29 32 19 24M31 33c-1-5 0-9 3-12M40 35.5c2-4 6-6 10-6" fill="none" stroke="#7A4A2A" stroke-width="2.4" stroke-linecap="round"/>${fl(21, 26, 8, '#FFD23F', '#E07B00', -18)}${fl(35, 22, 6, '#FFE27A', '#E07B00', 12)}${fl(41, 35, 6.6, '#FFD23F', '#E07B00', 30)}<circle cx="50" cy="29" r="2.3" fill="#FFC21A" stroke="#B06A1C" stroke-opacity=".5" stroke-width=".7"/><circle cx="29" cy="31" r="1.9" fill="#FFC21A" stroke="#B06A1C" stroke-opacity=".5" stroke-width=".7"/>${fl(83, 44, 6, '#FF9EC0', '#D9416F', 0)}<circle cx="91" cy="41" r="1.9" fill="#FFB8D2" stroke="#D9416F" stroke-opacity=".5" stroke-width=".7"/></g>`;
const TET_FRONT = `<g class="smTet" transform="rotate(-8 11 48)"><rect x="4.5" y="36" width="13" height="18" rx="2.2" fill="#E8312F" stroke="#A3171A" stroke-width="1.5"/><path d="M4.5 40.5l6.5 3.5 6.5-3.5" fill="none" stroke="#A3171A" stroke-width="1.1" opacity=".7"/><circle cx="11" cy="47" r="4" fill="#FFD23F" stroke="#C98A00" stroke-width=".9"/><text x="11" y="49.1" font-size="5.6" font-weight="700" text-anchor="middle" fill="#C21A1A" font-family="'Noto Serif SC','Songti SC',serif">福</text></g>`;
const _d = new Date();
export const TET = isTet(_d);
export const XMAS = !TET && _d.getMonth() === 11 && _d.getDate() <= 27;
export const MASCOT_SVG = (anim = true, dip = TET ? 'tet' : XMAS ? 'xmas' : '') => {
  const s = BASE_SVG(anim);
  if (dip === true) dip = 'xmas';
  if (dip === 'xmas') return s.replace('<path d="M33 101c', ANT_BACK + '<path d="M33 101c').replace('<path d="M49 55q5-4', ANT_FRONT + '<path d="M49 55q5-4');
  if (dip === 'tet') return s.replace('<path d="M14 30l2.2', '<path opacity="0" d="M14 30l2.2').replace('<path d="M33 101c', TET_BACK + '<path d="M33 101c').replace('<ellipse cx="10.5" cy="57"', TET_FRONT + '<ellipse cx="10.5" cy="57"');
  return s;
};
export const MASCOT = MASCOT_SVG(true);
export const BUBBLE = TET ? '新年快乐!' : '写写画画!';
const DIP = TET ? 'tet' : XMAS ? 'xmas' : '';
if (DIP && typeof document !== 'undefined') {
  document.documentElement.classList.add('dip-' + DIP);
  document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(l => {
    const h = l.getAttribute('href') || '';
    if (/^(icon-(32|192)|icon|apple-touch-icon)\.(png|svg)/.test(h)) l.setAttribute('href', h.replace(/^(icon|apple-touch-icon)/, '$1-' + DIP));
  });
}
