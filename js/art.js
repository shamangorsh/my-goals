import { state } from './store.js'; // Settings → Look → Icons: color mix or close-up petals
// Thin icons for buttons
const thin = {
  left: '<path d="M19 12H5M10.500 6.500 5 12l5.500 5.500"/>',
  right: '<path d="M5 12h14M13.500 6.500 19 12l-5.500 5.500"/>',
  check: '<path d="m5.500 12.500 4.200 4.200 8.800-9.200"/>',
  plus: '<path d="M12 5.500v13M5.500 12h13"/>',
  minus: '<path d="M5.500 12h13"/>',
  close: '<path d="m7 7 10 10M17 7 7 17"/>',
  more: '<path d="m9.500 6.500 5.500 5.500-5.500 5.500"/>',
  up: '<path d="M12 15V4.500M7.500 8.500 12 4l4.500 4.500M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  down: '<path d="M12 4v10.500M7.500 10.500 12 15l4.500-4.500M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  settings: '<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.800"/><circle cx="9" cy="16" r="2.800"/>',
};

// Solid, round icons.
// "shape" is the solid part, "cut" is what we cut out of it.
const line = (d, w) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const solid = {
  today: { shape: '<circle cx="11" cy="13" r="5"/>' + line('M11 4.300v.6M11 21.100v.6M2.300 13h.6M19.100 13h.6M4.900 6.900l.4.400M4.900 19.100l.4-.4M17.100 19.100l-.4-.4M17.100 6.900l-.4.400', 2.6) },
  health: { shape: '<path d="M11 21.500C6.500 18.500 2 14.900 2 10.300 2 7.300 4.200 5 7 5c1.600 0 3 .7 4 2 1-1.300 2.400-2 4-2 2.800 0 5 2.300 5 5.300 0 4.600-4.500 8.200-9 11.200Z"/>',
    cut: line('M5.500 13h2.300l1.600-2.800 2.600 5.400 1.500-2.600h2.700', 1.7) },
  blog: { shape: '<path d="M10.500 4.500c6.300 0 8.500 2.200 8.500 8.500s-2.200 8.500-8.500 8.500S2 19.300 2 13s2.200-8.500 8.500-8.500Z"/>',
    cut: '<path d="M8.800 10.200v5.600l4.900-2.800Z" stroke-width="1.8"/>' },
  studies: { shape: '<path d="M10.200 8.200C8 6.400 5.600 5.700 3.200 5.700 2.500 5.700 2 6.200 2 6.900v11c0 .7.500 1.200 1.200 1.200 2.500 0 4.800.6 7 2.300ZM11.800 8.200C14 6.400 16.400 5.700 18.800 5.700c.7 0 1.200.5 1.200 1.200v11c0 .7-.5 1.200-1.200 1.200-2.500 0-4.800.6-7 2.300Z"/>' },
  later: { shape: '<path d="M10.500 3.500a7.300 7.300 0 0 1 4.200 13.300c-.6.4-.9 1-.9 1.700H7.200c0-.7-.3-1.300-.9-1.700A7.300 7.300 0 0 1 10.500 3.500Z"/>' + line('M8.700 21.700h3.600', 1.9),
    cut: line('M7.300 10.800a3.200 3.200 0 0 1 3.200-3.200', 1.6) },
  gym: { shape: line('M7 14.500h8', 3) + '<rect x="4.300" y="8.500" width="4.200" height="12" rx="2"/><rect x="13.500" y="8.500" width="4.200" height="12" rx="2"/><rect x="1.300" y="11.200" width="2.200" height="6.600" rx="1.100"/><rect x="18.500" y="11.200" width="2.200" height="6.600" rx="1.100"/>' },
  languages: { shape: '<path d="M10.500 4.500c6 0 9 2 9 7.500s-3 7.500-9 7.500h-1L6.200 22c-.5.4-1.200 0-1.200-.6v-3c-2.300-1.200-3.500-3.200-3.500-6.400 0-5.500 3-7.500 9-7.500Z"/>',
    cut: line('m7.300 15.300 3.200-7 3.200 7M8.500 13h4', 1.7) },
  walk: { shape: '<path d="M6 5.200c2.600 0 3.900 2 3.700 4.600-.1 1.700-.5 2.800-.3 4.600.4 3.600-.6 7.100-3.400 7.100s-3.800-3.500-3.400-7.100c.2-1.800-.2-2.900-.3-4.600C2.100 7.200 3.400 5.200 6 5.200ZM15.500 5.200c2.600 0 3.900 2 3.700 4.600-.1 1.700-.5 2.800-.3 4.600.4 3.600-.6 7.100-3.400 7.100s-3.800-3.500-3.400-7.100c.2-1.800-.2-2.900-.3-4.600-.200-2.600 1.100-4.600 3.700-4.600Z"/>',
    cut: line('M4.100 13.200C5.200 12.300 5.800 10.700 6 8.700c.2 2 .8 3.600 1.900 4.500M13.600 13.200c1.100-.9 1.700-2.500 1.900-4.500.2 2 .8 3.600 1.900 4.500', 1.3) },
  reading: { shape: '<path d="M7 4h9a3 3 0 0 1 3 3v13.300c0 .7-.5 1.200-1.200 1.200H6.500A3.500 3.500 0 0 1 3 18V8a4 4 0 0 1 4-4Z"/>',
    cut: line('M6.800 17.800h13', 1.6) + line('M7.500 8.500v5.500', 1.6) },
  sleep: { shape: '<path d="M10.300 4.200c.8-.1 1.200.8.700 1.400a6.700 6.700 0 0 0 8.900 9.700c.7-.4 1.500.200 1.200 1A9.300 9.300 0 1 1 10.300 4.200Z"/>' },
};

// The cut-outs are shared by all icons, so they are added to the page once
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${Object.entries(solid).map(([name, { cut = '' }]) => `<mask id="cut-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
    <rect width="24" height="24" fill="#fff"/>
    <g fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round">${cut}</g></mask>`).join('')}
</defs></svg>`);

const solidIcon = (name, css, color) => `<svg class="${css}" viewBox="-1 1 24 24" aria-hidden="true">
  <g fill="${color}" stroke="${color}" stroke-width="0" stroke-linecap="round" stroke-linejoin="round"><g mask="url(#cut-${name})">${solid[name].shape}</g></g></svg>`;

export const icon = name => solid[name]
  ? solidIcon(name, 'icon-solid', 'currentColor')
  : `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${thin[name]}</svg>`;

// ---------- Habit icons: bold shapes with a soft flowing gradient (48 x 48) ----------
// "shape" is white (visible), "cut" is black (a hole)
const pen = (d, w) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const hexagon = '<path d="M41 24 32.500 38.700h-17L7 24 15.500 9.300h17Z" stroke-width="8"/>';
const square = '<rect x="4" y="4" width="40" height="40" rx="12"/>';
const circle = '<circle cx="24" cy="24" r="21"/>';
const flower = '<circle cx="15" cy="15" r="11.500"/><circle cx="33" cy="15" r="11.500"/><circle cx="15" cy="33" r="11.500"/><circle cx="33" cy="33" r="11.500"/><path d="M15 15h18v18H15Z"/>';
const letter = (x, size = 23) => `<text x="24" y="${24 + size * .36}" font-size="${size}" font-weight="800" text-anchor="middle" font-family="Manrope, 'Hiragino Sans', 'Yu Gothic', sans-serif">${x}</text>`;
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="3.400"/>`;
const badges = {
  pullups: { turn: 0, shape: square, cut: pen('M12 13h24M18 14v7l6 5 6-5v-7M24 26v10', 3.6) + head(24, 19) },
  pushups: { turn: 170, shape: circle, cut: pen('M11.500 31.500 30 23.500M29 24.500V32M11.500 32h25', 3.6) + head(34.500, 20) },
  handstand: { turn: 230, shape: hexagon, cut: pen('M18 36v-7l6-5 6 5v7M24 24V11', 3.6) + head(24, 31.500) },
  lsit: { turn: 320, shape: square, cut: pen('M19 21v9h17M19 22l-5 4v9', 3.6) + head(19, 14) },
  japanese: { turn: 30, petal: 2, shape: circle, cut: letter('あ') },
  english: { turn: 210, shape: square, cut: letter('A', 27) },
  vietnamese: { turn: 120, shape: flower, cut: letter('Đ', 25) },
  piano: { turn: 80, shape: square, cut: pen('M17.500 5v38M30.500 5v38', 2) + pen('M17.500 7v18M30.500 7v18', 6) },
  europe: { turn: 260, shape: circle, cut: pen('M4 24h40M24 4c-13 12-13 28 0 40M24 4c13 12 13 28 0 40', 2.6) },
  shop: { turn: 150, shape: '<path d="M10 14h28l3 26H7Z" stroke-width="7"/>', cut: pen('M17 19c0 10 14 10 14 0', 3.6) },
  course: { turn: 20, shape: flower, cut: '<path d="M20 17v14l12-7Z" stroke-width="3.500"/>' },
  idea: { turn: 280, shape: flower, cut: '<circle cx="24" cy="24" r="6"/>' },
  gym: { turn: 0, petal: 4, shape: '<path d="M41 24 32.500 38.700h-17L7 24 15.500 9.300h17Z" stroke-width="8"/>',
    cut: pen('M17 24h14', 3.6) + pen('M17.500 18.300v11.400M30.500 18.300v11.400', 4.4) + pen('M11.800 21.600v4.800M36.200 21.600v4.800', 3.4) },
  blog: { turn: 95, shape: '<rect x="4" y="4" width="40" height="40" rx="11"/>',
    cut: '<path d="M19.500 17v14l12-7Z" stroke-width="3.500"/>' },
  languages: { turn: 200, shape: '<path d="M24 4c13 0 20.500 6 20.500 17S37 38 24 38c-1.300 0-2.600-.1-3.800-.2l-7.600 6c-1 .8-2.400.1-2.400-1.200v-7.200C5.800 32.500 3.500 27.500 3.500 21 3.500 10 11 4 24 4Z"/>',
    cut: pen('m17 28.500 7-15.500 7 15.500M19.800 23.500h8.400', 3.6) },
  walk: { turn: 300, shape: '<circle cx="24" cy="24" r="21"/>',
    cut: pen('M12 20c3 0 3-3.500 6-3.500s3 3.500 6 3.500 3-3.500 6-3.500 3 3.500 6 3.500M12 30.500c3 0 3-3.500 6-3.500s3 3.500 6 3.500 3-3.500 6-3.500 3 3.500 6 3.500', 3.6) },
  reading: { turn: 140, shape: '<rect x="4" y="4" width="40" height="40" rx="11"/>',
    cut: '<path d="M22.300 17.200c-2.700-1.900-5.800-2.700-9.300-2.700v16.300c3.500 0 6.600.8 9.300 2.700ZM25.700 17.200c2.700-1.900 5.800-2.700 9.300-2.700v16.300c-3.500 0-6.600.8-9.300 2.700Z" stroke-width="1.500"/>' },
  // a box with a white moon inside, like the other habits
  sleep: { turn: 250, shape: flower,
    cut: '<path transform="translate(24.500 23.500) scale(.56) translate(-23.500 -24.500)" d="M21.500 6.500C18.500 17.500 28 31 41 28.500 38.500 37 31.500 42 23.500 42 13.500 42 6 34.200 6 24.300 6 15.500 12.500 8 21.500 6.500Z" stroke-width="3"/>' },
};

document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${['warm', 'cool', 'light', 'pink'].map(c => `<radialGradient id="mix-${c}">
    <stop offset=".25" style="stop-color:var(--mix-${c})"/><stop offset="1" style="stop-color:var(--mix-${c});stop-opacity:0"/></radialGradient>`).join('')}
  <g id="mix">
    <rect x="-20" y="-20" width="88" height="88" style="fill:var(--mix-main)"/>
    <ellipse cx="25" cy="16" rx="30" ry="10" fill="url(#mix-warm)" transform="rotate(28 25 16)"/>
    <ellipse cx="42" cy="8" rx="13" ry="20" fill="url(#mix-pink)"/>
    <ellipse cx="4" cy="44" rx="20" ry="12" fill="url(#mix-pink)"/>
    <ellipse cx="13" cy="33" rx="26" ry="11" fill="url(#mix-cool)" transform="rotate(28 13 33)"/>
    <ellipse cx="7" cy="33" rx="13" ry="6" fill="url(#mix-light)" transform="rotate(28 7 33)"/>
    <ellipse cx="38" cy="41" rx="18" ry="7" fill="url(#mix-warm)" transform="rotate(28 38 41)"/>
    <ellipse cx="30" cy="-1" rx="20" ry="8" fill="url(#mix-cool)" transform="rotate(20 30 -1)"/>
    <ellipse cx="50" cy="28" rx="8" ry="13" fill="url(#mix-cool)"/>
  </g>
  ${Object.entries(badges).map(([name, { shape, cut = '' }]) => `<mask id="badge-${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
    <g stroke-linecap="round" stroke-linejoin="round" stroke-width="0"><g fill="#fff" stroke="#fff">${shape}</g><g fill="#000" stroke="#000">${cut}</g></g></mask>`).join('')}
</defs></svg>`);

export const hasBigIcon = name => Object.hasOwn(badges, name);

// A name without a picture (a habit you added yourself) gets the "idea" flower
export const bigIcon = (name, spare = 'idea') => (hasBigIcon(name) ? `<svg class="big-icon" viewBox="0 0 48 48" aria-hidden="true">
  <g mask="url(#badge-${name})">${state.icons === 'petals'
    ? `<image href="img/petal-${badges[name].petal ?? Object.keys(badges).indexOf(name) % 8 + 1}.webp" width="48" height="48" preserveAspectRatio="xMidYMid slice"/>`
    : `<use href="#mix" transform="rotate(${badges[name].turn} 24 24)"/>`}<rect class="flat" width="48" height="48"/></g></svg>` : bigIcon(spare));
