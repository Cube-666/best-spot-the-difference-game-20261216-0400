// scenes.js — four hand-drawn vector scenes. Each draw(alt, uid) renders the
// original (alt=false) or its twin (alt=true); the twin quietly changes exactly
// the spots listed in that level's diffs, hidden inside busy detail.
const R = (x, y, w, h, fill, rx = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const P = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const L = (x1, y1, x2, y2, stroke, w = 3, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const T = (x, y, text, size, fill, anchor = 'middle', weight = 800) =>
  `<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;

function starPoints(cx, cy, r, rot = -90) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = ((rot + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}
const star = (x, y, r, fill) => P(starPoints(x, y, r), fill);

function skyStars(seed, n, ymax = 190) {
  let s = seed, out = '';
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const x = 8 + rnd() * 624, y = 8 + rnd() * ymax, r = 1 + rnd() * 1.9;
    out += C(x.toFixed(0), y.toFixed(0), r.toFixed(1), '#ffffff', `opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"`);
  }
  return out;
}

function lantern(x, y, color, s = 1) {
  return `<g>
    ${L(x, y - 26 * s, x, y - 14 * s, '#2b1c10', 2.4)}
    ${E(x, y, 15 * s, 18 * s, color)}
    ${E(x, y, 8.5 * s, 18 * s, '#ffffff33')}
    ${R(x - 6 * s, y - 20 * s, 12 * s, 5 * s, '#7a4a16', 2)}
    ${R(x - 6 * s, y + 15 * s, 12 * s, 5 * s, '#7a4a16', 2)}
    ${L(x, y + 20 * s, x, y + 30 * s, '#e8b13c', 2.6)}
    ${C(x, y, 5.5 * s, '#fff3c4', 'opacity="0.9"')}
  </g>`;
}

function person(x, y, coat, skin = '#e8b48c', s = 1) {
  return `<g>
    ${C(x, y - 52 * s, 11 * s, skin)}
    ${P(`${x - 13 * s},${y} ${x - 8 * s},${y - 42 * s} ${x + 8 * s},${y - 42 * s} ${x + 13 * s},${y}`, coat)}
    ${R(x - 12 * s, y - 66 * s, 24 * s, 6 * s, '#33241a', 3)}
    ${R(x - 8 * s, y - 76 * s, 16 * s, 12 * s, '#33241a', 4)}
  </g>`;
}

function cat(x, y, body = '#2e2a3a', s = 1) {
  return `<g>
    ${E(x, y, 20 * s, 13 * s, body)}
    ${C(x + 17 * s, y - 11 * s, 10.5 * s, body)}
    ${P(`${x + 9 * s},${y - 18 * s} ${x + 12 * s},${y - 29 * s} ${x + 16 * s},${y - 19 * s}`, body)}
    ${P(`${x + 19 * s},${y - 20 * s} ${x + 24 * s},${y - 29 * s} ${x + 26 * s},${y - 17 * s}`, body)}
    <path d="M ${x - 18 * s} ${y - 2 * s} Q ${x - 34 * s} ${y - 16 * s} ${x - 27 * s} ${y - 30 * s}" fill="none" stroke="${body}" stroke-width="${6 * s}" stroke-linecap="round"/>
    ${C(x + 20 * s, y - 12 * s, 1.8 * s, '#ffd166')}${C(x + 25 * s, y - 12 * s, 1.8 * s, '#ffd166')}
  </g>`;
}

function pine(x, y, s, color = '#14532d') {
  return `<g>${R(x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#4a2f1b')}
    ${P(`${x - 30 * s},${y - 10 * s} ${x + 30 * s},${y - 10 * s} ${x},${y - 58 * s}`, color)}
    ${P(`${x - 24 * s},${y - 40 * s} ${x + 24 * s},${y - 40 * s} ${x},${y - 84 * s}`, color)}
    ${P(`${x - 17 * s},${y - 68 * s} ${x + 17 * s},${y - 68 * s} ${x},${y - 106 * s}`, color)}</g>`;
}

function windowLit(x, y, w, h, lit, frame = '#3a2a1a') {
  return `${R(x - 3, y - 3, w + 6, h + 6, frame, 3)}${R(x, y, w, h, lit ? '#ffd98a' : '#26324e', 2)}
    ${L(x + w / 2, y, x + w / 2, y + h, frame, 3)}${L(x, y + h / 2, x + w, y + h / 2, frame, 3)}`;
}

function awning(x, y, w, c1, c2, drop = 30) {
  let out = '', n = 7, sw = w / n;
  for (let i = 0; i < n; i++) {
    out += P(`${x + i * sw},${y} ${x + (i + 1) * sw},${y} ${x + (i + 1) * sw - 5},${y + drop} ${x + i * sw + 5},${y + drop}`, i % 2 ? c2 : c1);
    out += C(x + i * sw + sw / 2, y + drop, sw / 2 - 4, i % 2 ? c2 : c1);
  }
  return out;
}

/* ---------------- Level 1 · Lantern Night Market ---------------- */
function drawMarket(alt, uid) {
  const jars = ['#e4572e', alt ? '#7c4dff' : '#2ea86b', '#f2b134', '#3e92cc'];
  return `
  <defs><linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1b1440"/><stop offset=".62" stop-color="#40235e"/><stop offset="1" stop-color="#7a3555"/>
  </linearGradient></defs>
  ${R(0, 0, 640, 480, `url(#sky${uid})`)}${skyStars(41, 46)}
  ${alt ? C(558, 60, 27, '#f7e8b0') + C(548, 52, 5, '#e3d194') + C(566, 70, 4, '#e3d194')
        : C(558, 60, 27, '#f7e8b0') + C(571, 50, 23, '#241a4a')}
  ${P('0,210 90,150 180,210', '#2a1c44')}${P('430,205 540,138 640,205', '#2a1c44')}
  ${R(18, 196, 150, 150, '#3c2757')}${R(472, 190, 150, 156, '#3c2757')}
  ${windowLit(42, 222, 30, 38, true)}${windowLit(96, 222, 30, 38, !alt)}
  ${windowLit(500, 216, 30, 38, true)}${windowLit(556, 216, 30, 38, true)}
  <path d="M0 92 Q 320 168 640 84" fill="none" stroke="#1d1230" stroke-width="3"/>
  ${lantern(72, 116, '#ff6b5e')}${lantern(140, 132, '#ffc94d')}${lantern(208, 140, alt ? '#2ee6c8' : '#ff8fab')}
  ${lantern(278, 144, '#f2b134')}${lantern(348, 140, '#ff6b5e')}${lantern(418, 130, '#ffc94d')}${lantern(486, 114, '#ff8fab')}
  ${R(0, 346, 640, 134, '#4a2c3d')}${P('210,480 300,346 360,346 470,480', '#6b4258')}
  ${[368, 398, 432].map((y, i) => L(238 - i * 22, y, 442 + i * 22, y, '#59364a', 4)).join('')}
  ${R(28, 300, 196, 104, '#6e3b2a')}${awning(16, 262, 220, '#c73e3a', '#f6ead2')}
  ${R(416, 300, 196, 104, '#5d4a2f')}${awning(404, 262, 220, '#147d74', '#f6ead2')}
  ${R(66, 358, 92, 40, '#2b1c10', 6)}${alt ? P('100,390 112,368 124,390 112,382', '#ffd98a') : star(112, 378, 15, '#ffd98a')}
  ${[52, 92, 132, 172].map((x, i) => C(x, 330, 15, ['#e4572e', '#f2b134', '#7fb069', '#bc4749'][i]) + L(x, 316, x + 4, 306, '#386641', 3)).join('')}
  ${R(36, 344, 180, 12, '#4a2a1a')}
  ${jars.map((c, i) => R(448 + i * 42, 316, 30, 34, c, 7) + R(452 + i * 42, 308, 22, 9, '#2b1c10', 3)).join('')}
  ${R(432, 350, 168, 12, '#3d2c18')}
  ${person(282, 424, '#147d74')}${person(338, 438, '#c73e3a', '#c98a5e', 0.92)}${person(392, 420, '#e8a13c', '#8a5a3b', 0.85)}
  ${L(350, 300, 338, 392, '#f6ead2', 2)}
  ${C(350, 272, 25, '#ff8fab')}${C(322, 288, 20, '#ffc94d')}${alt ? '' : C(379, 289, 20, '#2ee6c8')}
  ${R(448, 388, 58, 44, '#8a5a33')}${L(448, 388, 506, 432, '#6e4525', 4)}${L(506, 388, 448, 432, '#6e4525', 4)}
  ${alt ? R(458, 366, 38, 24, '#a9713f', 3) : cat(472, 374)}
  ${R(120, 412, 52, 40, '#7a4a26')}${C(146, 404, 17, '#e4572e')}${C(128, 410, 13, '#f2b134')}${C(164, 410, 13, '#7fb069')}
  ${lantern(238, 330, '#ffc94d', 0.8)}${lantern(402, 330, '#ff6b5e', 0.8)}`;
}

/* ---------------- Level 2 · Harbor at Dawn ---------------- */
function drawHarbor(alt, uid) {
  const gull = (x, y, s = 1) =>
    `<path d="M ${x - 15 * s} ${y} Q ${x - 6 * s} ${y - 9 * s} ${x} ${y} Q ${x + 6 * s} ${y - 9 * s} ${x + 15 * s} ${y}" fill="none" stroke="#33415c" stroke-width="3" stroke-linecap="round"/>`;
  const boat = (x, y, hull, sail, stripe) => `<g>
    ${L(x, y - 96, x, y - 6, '#5a3d22', 5)}
    ${P(`${x + 5},${y - 94} ${x + 5},${y - 14} ${x + 52},${y - 14}`, sail)}
    ${stripe ? P(`${x + 5},${y - 62} ${x + 5},${y - 44} ${x + 32},${y - 44} ${x + 40},${y - 62}`, stripe) : ''}
    ${P(`${x - 5},${y - 86} ${x - 5},${y - 14} ${x - 38},${y - 14}`, '#f6ead2')}
    ${P(`${x - 58},${y} ${x + 62},${y} ${x + 44},${y + 26} ${x - 40},${y + 26}`, hull)}
    ${R(x - 58, y - 7, 120, 9, '#3d2c18', 3)}</g>`;
  return `
  <defs><linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7fb2d9"/><stop offset=".55" stop-color="#f2c48d"/><stop offset="1" stop-color="#ffb59e"/>
  </linearGradient><linearGradient id="sea${uid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2e7fa8"/><stop offset="1" stop-color="#174a6b"/>
  </linearGradient></defs>
  ${R(0, 0, 640, 300, `url(#sky${uid})`)}
  ${C(320, 252, 44, '#ffdf8e')}${C(320, 252, 58, '#ffdf8e', 'opacity="0.35"')}
  ${E(110, 84, 62, 20, '#ffffffcc')}${E(150, 70, 44, 17, '#ffffffcc')}${alt ? E(84, 62, 30, 15, '#ffffffcc') : ''}
  ${E(492, 66, 56, 18, '#ffffffb8')}${E(528, 54, 38, 15, '#ffffffb8')}
  ${gull(196, 120)}${gull(248, 96, 0.8)}${alt ? '' : gull(428, 112)}${gull(470, 140, 0.75)}
  ${P('0,300 130,238 268,300', '#5d7a8c')}${P('392,300 520,246 640,300', '#4c6a7d')}
  ${R(0, 296, 640, 184, `url(#sea${uid})`)}
  ${[318, 348, 382, 420, 452].map((y, i) => E(320, y, 58 - i * 6, 5, '#ffd98a', 'opacity="0.55"')).join('')}
  ${[60, 150, 470, 560, 110, 520].map((x, i) => `<path d="M ${x} ${330 + i * 22} q 16 -8 32 0 q 16 8 32 0" fill="none" stroke="#bfe6f5" stroke-width="3" opacity="0.7"/>`).join('')}
  ${P('66,330 96,196 128,330', '#8c8f96')}
  ${P('76,286 118,286 124,330 70,330', alt ? '#147d74' : '#c73e3a')}
  ${P('83,240 111,240 116,272 78,272', '#f6ead2')}
  ${P('89,204 105,204 109,228 85,228', '#c73e3a')}
  ${R(82, 172, 30, 26, '#ffd98a')}${R(78, 164, 38, 10, '#33415c', 3)}${P('74,164 120,164 97,142', '#33415c')}
  ${windowLit(90, 252, 14, 18, true, '#33415c')}
  ${boat(238, 352, '#8a4b2a', '#fff7e6', alt ? null : '#c73e3a')}
  ${boat(452, 372, '#147d74', '#ffe3ec', '#147d74')}
  ${P('452,276 452,258 478,267', alt ? '#2ee6c8' : '#ffc94d')}
  ${P('238,256 238,240 260,248', '#c73e3a')}
  ${R(0, 428, 640, 52, '#6e4a2f')}
  ${[0, 80, 160, 240, 320, 400, 480, 560].map((x) => L(x, 428, x, 480, '#593a22', 5)).join('')}
  ${R(52, 392, 56, 38, '#a9713f')}${L(52, 392, 108, 430, '#7d5228', 4)}${L(108, 392, 52, 430, '#7d5228', 4)}
  ${R(528, 388, 60, 42, '#8a5a33')}${C(558, 380, 16, '#c9ced6')}${C(542, 386, 12, '#9fb3c8')}${C(574, 386, 12, '#9fb3c8')}
  ${alt ? cat(160, 420, '#5a4632', 0.9) : ''}
  ${person(356, 446, '#33415c', '#e8b48c', 0.95)}
  ${L(368, 398, 428, 356, '#5a3d22', 3.4)}${L(428, 356, 428, 402, '#f6ead2', 1.8)}${C(428, 406, 4, '#c73e3a')}
  <g>${P('596,404 620,404 614,436 602,436', alt ? '#ffc94d' : '#e4572e')}
  ${R(599, 416, 18, 8, '#f6ead2')}${C(608, 398, 7, '#33415c')}</g>
  ${R(238, 434, 82, 30, '#33415c', 6)}${T(279, 456, alt ? 'FISH!' : 'FISH', 19, '#f6ead2')}`;
}

/* ---------------- Level 3 · Observatory Hill ---------------- */
function drawObservatory(alt, uid) {
  const lamp = (x, y, on = true) => `${L(x, y, x, y - 34, '#1c2438', 4)}${C(x, y - 40, 8, on ? '#ffd98a' : '#3c4a66')}${on ? C(x, y - 40, 15, '#ffd98a', 'opacity="0.28"') : ''}`;
  return `
  <defs><linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1026"/><stop offset=".7" stop-color="#1d2a52"/><stop offset="1" stop-color="#33507a"/>
  </linearGradient></defs>
  ${R(0, 0, 640, 480, `url(#sky${uid})`)}${skyStars(97, 90, 280)}
  ${C(96, 74, 30, '#f4ecd8')}${C(86, 66, 6, '#ddd2b4')}${C(106, 84, 4.5, '#ddd2b4')}
  <g stroke="#8fb7ff" stroke-width="1.6" opacity="0.75">
    ${L(430, 60, 470, 92, '#8fb7ff', 1.6)}${L(470, 92, 512, 76, '#8fb7ff', 1.6)}${L(512, 76, 548, 112, '#8fb7ff', 1.6)}
  </g>
  ${star(430, 60, 8, '#cfe4ff')}${star(470, 92, 7, '#cfe4ff')}${star(512, 76, 8, '#cfe4ff')}
  ${alt ? C(548, 112, 4, '#5a6f96') : star(548, 112, 9, '#ffe9a8')}
  ${P('0,480 0,330 200,282 430,318 640,272 640,480', '#1d3a2e')}
  ${P('0,480 0,392 260,348 640,386 640,480', '#16301f')}
  ${pine(52, 392, 1.15)}${pine(112, 412, 0.9, '#1b4d33')}${pine(566, 398, 1.1)}${pine(616, 424, 0.85, '#1b4d33')}
  ${pine(196, 372, 0.7, '#1b4d33')}${alt ? pine(452, 366, 0.72, '#1b4d33') : pine(452, 366, 0.72, '#7a4a1e')}
  ${R(238, 252, 164, 118, '#cbb99a')}${R(238, 252, 164, 14, '#a89372')}
  <path d="M 232 254 A 88 88 0 0 1 408 254 Z" fill="#8fa3b8"/>
  <path d="M 320 166 A 88 88 0 0 1 408 254 L 356 254 A 60 60 0 0 0 320 196 Z" fill="#74879e"/>
  ${R(352, 182, 22, 72, '#10182c', 6)}
  <g transform="rotate(-38 392 196)">${R(392, 186, 96, 21, alt ? '#c73e3a' : '#e8e2d2', 9)}${R(478, 182, 16, 29, '#33415c', 5)}</g>
  ${C(392, 208, 13, '#33415c')}
  ${R(300, 306, 40, 64, '#5a3d22', 5)}${C(331, 340, 3.6, '#ffd166')}
  ${windowLit(258, 282, 28, 34, true, '#5a4a30')}${windowLit(356, 282, 28, 34, !alt, '#5a4a30')}
  ${R(452, 316, 104, 66, '#7a5230')}${P('442,318 504,278 566,318', '#4a2f1b')}
  ${R(516, 288, 16, 30, '#8c8f96')}${E(524, 276, 9, 13, '#ffffff', 'opacity="0.75"')}${E(532, 256, 12, 16, '#ffffff', 'opacity="0.5"')}
  ${windowLit(468, 332, 26, 30, true, '#3a2a1a')}
  ${R(516, 334, 26, 48, '#4a2f1b', 4)}
  ${alt ? '' : `<g>${E(504, 282, 10, 13, '#8a6a45')}${C(500, 274, 3.4, '#ffd166')}${C(508, 274, 3.4, '#ffd166')}${P('496,264 500,254 503,264', '#8a6a45')}${P('505,264 509,254 512,264', '#8a6a45')}</g>`}
  ${P('300,480 318,372 344,372 392,480', '#c9b896')}
  ${lamp(268, 428)}${lamp(392, 446, !alt)}${lamp(196, 452)}
  ${person(330, 442, '#7c4dff', '#e8b48c', 0.8)}
  ${C(150, 452, 7, '#e4572e')}${C(172, 460, 6, '#f2b134')}${C(486, 452, 7, '#ff8fab')}${C(508, 460, 6, '#f6ead2')}
  ${alt ? C(120, 300, 12, '#f2b134') : C(120, 300, 12, '#e4572e')}
  ${L(120, 312, 120, 344, '#1c2438', 4)}
  ${T(292, 240, alt ? 'OBSERVATORY' : 'OBSERVATRY', 12.5, '#5a4a30')}`;
}

/* ---------------- Level 4 · Rainy Bookshop Lane ---------------- */
function drawBookshop(alt, uid) {
  const bookRow = (x, y, colors) => colors.map((c, i) =>
    R(x + i * 17, y - [34, 28, 38, 30, 35, 27][i % 6], 14, [34, 28, 38, 30, 35, 27][i % 6], c, 2)).join('');
  const umbrella = (x, y, c, s = 1) => `<g>
    <path d="M ${x - 46 * s} ${y} A ${46 * s} ${34 * s} 0 0 1 ${x + 46 * s} ${y} Z" fill="${c}"/>
    ${L(x, y - 34 * s, x, y + 44 * s, '#2b2118', 3.4)}
    <path d="M ${x} ${y + 44 * s} q 0 12 -12 10" fill="none" stroke="#2b2118" stroke-width="3.4"/></g>`;
  const rain = Array.from({ length: 42 }, (_, i) => {
    const x = (i * 149) % 640, y = (i * 83) % 430;
    return L(x, y, x - 7, y + 20, '#bcd8f5', 2, 'opacity="0.5"');
  }).join('');
  return `
  <defs><linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3d4a66"/><stop offset="1" stop-color="#7a8aa8"/>
  </linearGradient></defs>
  ${R(0, 0, 640, 480, `url(#sky${uid})`)}
  ${E(120, 58, 92, 30, '#2e3a52')}${E(330, 40, 110, 34, '#35445f')}${E(540, 62, 96, 30, '#2e3a52')}
  ${R(24, 120, 120, 268, '#5a4638')}${R(496, 108, 120, 280, '#4c3e52')}
  ${windowLit(48, 146, 30, 40, true, '#2e2118')}${windowLit(92, 146, 30, 40, false, '#2e2118')}
  ${windowLit(48, 212, 30, 40, false, '#2e2118')}${windowLit(92, 212, 30, 40, true, '#2e2118')}
  ${windowLit(522, 136, 30, 40, true, '#241a2e')}${windowLit(566, 136, 30, 40, !alt, '#241a2e')}
  ${windowLit(522, 202, 30, 40, false, '#241a2e')}${windowLit(566, 202, 30, 40, true, '#241a2e')}
  ${R(168, 128, 304, 260, '#8a4b3a')}${P('156,130 320,74 484,130', '#3a2a33')}
  ${R(196, 150, 248, 46, '#2b2118', 8)}${T(320, 182, alt ? 'THE OLD BOOKSHOP' : 'THE OWL BOOKSHOP', 25, '#ffd98a')}
  ${R(192, 222, 118, 118, '#ffd98a')}${R(330, 222, 118, 118, '#ffe4ae')}
  ${R(186, 216, 130, 130, 'none', 6, 'stroke="#2b2118" stroke-width="7"')}
  ${R(324, 216, 130, 130, 'none', 6, 'stroke="#2b2118" stroke-width="7"')}
  ${bookRow(204, 282, ['#c73e3a', '#147d74', '#f2b134', '#7c4dff', '#3e92cc', '#e4572e'])}
  ${bookRow(204, 332, ['#3e92cc', alt ? '#2ea86b' : '#c73e3a', '#7c4dff', '#f2b134', '#147d74', '#bc4749'])}
  ${bookRow(342, 282, ['#f2b134', '#7c4dff', '#147d74', '#c73e3a', '#e4572e', '#3e92cc'])}
  ${alt ? cat(392, 322, '#3a3a4a', 0.85) : bookRow(342, 332, ['#147d74', '#e4572e', '#3e92cc', '#bc4749', '#f2b134', '#7c4dff'])}
  ${awning(182, 196, 276, '#147d74', '#f6ead2', 22)}
  ${C(320, 352, 21, '#f6ead2')}${C(320, 352, 21, 'none', 'stroke="#2b2118" stroke-width="4"')}
  ${L(320, 352, 320, 338, '#2b2118', 3.4)}${L(320, 352, alt ? 332 : 310, alt ? 358 : 360, '#2b2118', 3.4)}
  ${R(0, 388, 640, 92, '#3c4457')}
  ${[404, 432, 460].map((y) => L(0, y, 640, y, '#333b4c', 3)).join('')}
  ${E(150, 442, 74, 13, '#8fb7d9', 'opacity="0.8"')}${E(470, 456, 88, 14, '#8fb7d9', 'opacity="0.8"')}
  ${E(150, 442, 40, 7, '#cfe6f7', 'opacity="0.8"')}
  ${alt ? '' : E(470, 456, 44, 7, '#ffd98a', 'opacity="0.75"')}
  ${person(140, 452, '#c73e3a', '#e8b48c', 0.98)}${umbrella(140, 372, alt ? '#7c4dff' : '#e4572e')}
  ${person(512, 458, '#147d74', '#8a5a3b', 0.92)}${umbrella(512, 384, '#f2b134', 0.92)}
  <g stroke="#1c2438" stroke-width="4" fill="none">
    ${C(258, 446, 21, 'none', 'stroke="#1c2438" stroke-width="4"')}
    ${C(322, 446, 21, 'none', 'stroke="#1c2438" stroke-width="4"')}
    ${L(258, 446, 288, 410, alt ? '#c73e3a' : '#1c2438', 4.6)}${L(288, 410, 322, 446, alt ? '#c73e3a' : '#1c2438', 4.6)}
    ${L(288, 410, 258, 446, alt ? '#c73e3a' : '#1c2438', 4.6)}${L(312, 404, 322, 446, '#1c2438', 4)}
  </g>
  ${L(66, 388, 66, 300, '#1c2438', 5)}${C(66, 290, 11, '#ffd98a')}${C(66, 290, 20, '#ffd98a', 'opacity="0.3"')}
  ${L(584, 388, 584, 300, '#1c2438', 5)}${C(584, 290, 11, alt ? '#3c4a66' : '#ffd98a')}
  ${rain}`;
}

export const LEVELS = [
  {
    id: 'market', title: 'Lantern Night Market', tag: 'Warm-up', seconds: 150, draw: drawMarket,
    diffs: [
      { x: 558, y: 60, r: 36, label: 'The moon lost its crescent shadow' },
      { x: 208, y: 140, r: 34, label: 'One lantern changed colour' },
      { x: 379, y: 289, r: 32, label: 'A balloon vanished' },
      { x: 111, y: 241, r: 30, label: 'A window went dark' },
      { x: 112, y: 378, r: 34, label: 'The stall sign swapped its star' },
      { x: 493, y: 333, r: 32, label: 'A spice jar changed colour' },
      { x: 472, y: 368, r: 36, label: 'The crate cat was replaced' },
    ],
  },
  {
    id: 'harbor', title: 'Harbor at Dawn', tag: 'Easy', seconds: 150, draw: drawHarbor,
    diffs: [
      { x: 428, y: 112, r: 30, label: 'A gull flew away' },
      { x: 97, y: 300, r: 36, label: 'The lighthouse stripes changed' },
      { x: 262, y: 300, r: 34, label: 'A sail lost its red band' },
      { x: 465, y: 267, r: 28, label: 'The pennant changed colour' },
      { x: 160, y: 414, r: 34, label: 'A cat appeared on the dock' },
      { x: 608, y: 418, r: 30, label: 'The buoy changed colour' },
      { x: 84, y: 66, r: 32, label: 'A cloud grew a new puff' },
      { x: 279, y: 449, r: 36, label: 'The fish sign got excited' },
    ],
  },
  {
    id: 'observatory', title: 'Observatory Hill', tag: 'Tricky', seconds: 140, draw: drawObservatory,
    diffs: [
      { x: 548, y: 112, r: 28, label: 'A constellation star dimmed' },
      { x: 452, y: 330, r: 34, label: 'A pine changed colour' },
      { x: 440, y: 178, r: 38, label: 'The telescope changed colour' },
      { x: 370, y: 299, r: 30, label: 'A window went dark' },
      { x: 504, y: 272, r: 28, label: 'The owl left the roof' },
      { x: 392, y: 412, r: 30, label: 'A path lamp went out' },
      { x: 120, y: 300, r: 28, label: 'The signpost ball changed' },
      { x: 292, y: 234, r: 40, label: 'The painted name was fixed' },
    ],
  },
  {
    id: 'bookshop', title: 'Rainy Bookshop Lane', tag: 'Expert', seconds: 140, draw: drawBookshop,
    diffs: [
      { x: 581, y: 156, r: 30, label: 'A window lit up' },
      { x: 320, y: 172, r: 52, label: 'The shop name changed' },
      { x: 228, y: 316, r: 28, label: 'A book changed colour' },
      { x: 392, y: 318, r: 36, label: 'A cat moved into the window' },
      { x: 320, y: 352, r: 28, label: 'The clock tells a new time' },
      { x: 140, y: 356, r: 40, label: 'An umbrella changed colour' },
      { x: 290, y: 430, r: 38, label: 'The bicycle turned red' },
      { x: 584, y: 290, r: 28, label: 'A street lamp went out' },
      { x: 470, y: 456, r: 42, label: 'The puddle lost its reflection' },
    ],
  },
];
