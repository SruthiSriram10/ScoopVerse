/*
  Photo-style flavour pictures, generated as SVG.

  Each flavour is served in its own way (cone, sundae glass, bowl, cup, cookie
  sandwich, dipped bar, kulfi, soft-serve swirl or jar) and shot on a studio
  backdrop. Scoops get a creamy texture (SVG lighting filter), soft shading,
  glossy highlights and real-looking toppings. Nothing is downloaded, so the
  pictures always match their names and never break.

  flavourImage(spec) -> data URI usable as <img src>
*/

/* ---------------- colour helpers ---------------- */

const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
const toRgb = (h) => {
  let x = h.replace("#", "");
  if (x.length === 3) x = x.split("").map((c) => c + c).join("");
  const n = parseInt(x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a, b, t) => {
  const [r, g, bl] = toRgb(a);
  const [R, G, B] = toRgb(b);
  return "#" + [r + (R - r) * t, g + (G - g) * t, bl + (B - bl) * t].map((v) => clamp(v).toString(16).padStart(2, "0")).join("");
};
const light = (c, t) => mix(c, "#ffffff", t);
const dark = (c, t) => mix(c, "#000000", t);

/* ---------------- shared defs ---------------- */

const defs = () => `<defs>
  <radialGradient id='spot' cx='50%' cy='46%' r='55%'><stop offset='0' stop-color='#fff' stop-opacity='.75'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>
  <radialGradient id='vig' cx='50%' cy='50%' r='75%'><stop offset='.55' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.24'/></radialGradient>
  <radialGradient id='hl' cx='33%' cy='27%' r='72%'><stop offset='0' stop-color='#fff' stop-opacity='.6'/><stop offset='.5' stop-color='#fff' stop-opacity='0'/></radialGradient>
  <radialGradient id='sd' cx='68%' cy='74%' r='62%'><stop offset='.38' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.34'/></radialGradient>
  <linearGradient id='tbl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.3'/><stop offset='1' stop-color='#000' stop-opacity='.2'/></linearGradient>
  <linearGradient id='cone' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#B97A2E'/><stop offset='.42' stop-color='#F2C77E'/><stop offset='1' stop-color='#A86A25'/></linearGradient>
  <linearGradient id='glass' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#fff' stop-opacity='.6'/><stop offset='.22' stop-color='#fff' stop-opacity='.12'/><stop offset='.78' stop-color='#fff' stop-opacity='.14'/><stop offset='1' stop-color='#fff' stop-opacity='.55'/></linearGradient>
  <linearGradient id='cyl' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#000' stop-opacity='.3'/><stop offset='.3' stop-color='#fff' stop-opacity='.3'/><stop offset='.55' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.38'/></linearGradient>
  <linearGradient id='gloss' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.5'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></linearGradient>
  <radialGradient id='cherry' cx='34%' cy='30%' r='75%'><stop offset='0' stop-color='#FF6B7D'/><stop offset='.55' stop-color='#C8102E'/><stop offset='1' stop-color='#6E0A1A'/></radialGradient>
  <radialGradient id='berry' cx='34%' cy='30%' r='75%'><stop offset='0' stop-color='#6F7DE0'/><stop offset='.55' stop-color='#2B3A9E'/><stop offset='1' stop-color='#141B56'/></radialGradient>
  <radialGradient id='straw' cx='36%' cy='30%' r='78%'><stop offset='0' stop-color='#FF6A6A'/><stop offset='.55' stop-color='#E0213B'/><stop offset='1' stop-color='#8F1226'/></radialGradient>
  <linearGradient id='leaf' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#6FCB6A'/><stop offset='1' stop-color='#2E8B3D'/></linearGradient>
  <linearGradient id='mango' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#FFD45A'/><stop offset='1' stop-color='#F28C1B'/></linearGradient>
  <filter id='fx' x='-20%' y='-20%' width='140%' height='140%' color-interpolation-filters='sRGB'>
    <feTurbulence type='turbulence' baseFrequency='.021' numOctaves='2' seed='3' result='w'/>
    <feDisplacementMap in='SourceGraphic' in2='w' scale='10' xChannelSelector='R' yChannelSelector='G' result='d'/>
    <feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' seed='7' result='n'/>
    <feDiffuseLighting in='n' surfaceScale='1.5' lighting-color='#fff' result='l'><feDistantLight azimuth='225' elevation='64'/></feDiffuseLighting>
    <feBlend in='d' in2='l' mode='multiply' result='m'/>
    <feComposite in='m' in2='d' operator='in' result='c'/>
    <feComponentTransfer in='c'><feFuncR type='linear' slope='1.28'/><feFuncG type='linear' slope='1.28'/><feFuncB type='linear' slope='1.28'/></feComponentTransfer>
  </filter>
  <filter id='tx' x='-5%' y='-5%' width='110%' height='110%' color-interpolation-filters='sRGB'>
    <feTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='3' seed='11' result='n'/>
    <feDiffuseLighting in='n' surfaceScale='1.3' lighting-color='#fff' result='l'><feDistantLight azimuth='230' elevation='66'/></feDiffuseLighting>
    <feBlend in='SourceGraphic' in2='l' mode='multiply' result='m'/>
    <feComposite in='m' in2='SourceGraphic' operator='in' result='c'/>
    <feComponentTransfer in='c'><feFuncR type='linear' slope='1.15'/><feFuncG type='linear' slope='1.15'/><feFuncB type='linear' slope='1.15'/></feComponentTransfer>
  </filter>
  <filter id='blur6' x='-40%' y='-40%' width='180%' height='180%'><feGaussianBlur stdDeviation='6'/></filter>
  <filter id='blur14' x='-40%' y='-60%' width='180%' height='220%'><feGaussianBlur stdDeviation='13'/></filter>
</defs>`;

/* ---------------- backdrop ---------------- */

const backdrop = (bg, table, accent) => {
  const bokeh = [[90, 90, 58], [205, 58, 32], [335, 36, 24], [626, 72, 50], [724, 152, 36], [706, 326, 62], [108, 300, 44], [566, 30, 22], [764, 58, 28]]
    .map(([x, y, r], i) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${i % 2 ? light(accent, 0.55) : "#fff"}' opacity='.38' filter='url(#blur6)'/>`)
    .join("");
  return `<rect width='800' height='480' fill='${bg}'/>
    <rect width='800' height='480' fill='url(#spot)'/>
    ${bokeh}
    <rect y='392' width='800' height='88' fill='${table}'/>
    <rect y='392' width='800' height='88' fill='url(#tbl)'/>
    <rect y='388' width='800' height='10' fill='${table}' opacity='.6' filter='url(#blur6)'/>`;
};

const shadow = (cx, cy, rx, ry) => `<ellipse cx='${cx}' cy='${cy}' rx='${rx}' ry='${ry}' fill='#000' opacity='.3' filter='url(#blur14)'/>`;

/* ---------------- building blocks ---------------- */

// A creamy scoop: wobbly edge, ruffled foot, texture, soft shading and a wet highlight.
const scoop = (cx, cy, r, col) => `
  <g filter='url(#fx)'>
    <ellipse cx='${cx}' cy='${cy + r * 0.72}' rx='${r * 1.1}' ry='${r * 0.3}' fill='${dark(col, 0.2)}'/>
    <circle cx='${cx}' cy='${cy}' r='${r}' fill='${col}'/>
    <circle cx='${cx}' cy='${cy}' r='${r}' fill='url(#hl)'/>
    <circle cx='${cx}' cy='${cy}' r='${r}' fill='url(#sd)'/>
  </g>
  <ellipse cx='${cx - r * 0.38}' cy='${cy - r * 0.44}' rx='${r * 0.2}' ry='${r * 0.1}' fill='#fff' opacity='.6' transform='rotate(-35 ${cx - r * 0.38} ${cy - r * 0.44})'/>`;

const melt = (x, y, w, len, col) => `
  <rect x='${x - w / 2}' y='${y}' width='${w}' height='${len}' rx='${w / 2}' fill='${col}'/>
  <circle cx='${x}' cy='${y + len}' r='${w * 0.72}' fill='${col}'/>
  <rect x='${x - w * 0.22}' y='${y + 2}' width='${w * 0.16}' height='${len}' rx='${w * 0.08}' fill='#fff' opacity='.35'/>`;

const cherry = (x, y, s = 1) => `<g transform='translate(${x} ${y}) scale(${s})'>
  <path d='M0 -6 Q10 -34 34 -42' stroke='#3F6E2C' stroke-width='4.5' fill='none' stroke-linecap='round'/>
  <circle r='20' fill='url(#cherry)'/><ellipse cx='-7' cy='-8' rx='6' ry='3.4' fill='#fff' opacity='.7' transform='rotate(-30 -7 -8)'/></g>`;

const strawberry = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <path d='M0 -22 C16 -25 28 -11 25 6 C22 24 9 36 0 41 C-9 36 -22 24 -25 6 C-28 -11 -16 -25 0 -22Z' fill='url(#straw)'/>
  ${[[-12, -6], [4, -12], [14, 0], [-4, 6], [8, 14], [-14, 12], [0, 24], [-7, 24]].map(([a, b]) => `<ellipse cx='${a}' cy='${b}' rx='1.8' ry='2.8' fill='#FFE28A'/>`).join("")}
  <path d='M-16 -22 Q-8 -34 0 -24 Q8 -36 16 -22 Q8 -18 0 -16 Q-8 -18 -16 -22Z' fill='url(#leaf)'/>
  <ellipse cx='-12' cy='-8' rx='5' ry='9' fill='#fff' opacity='.28' transform='rotate(20 -12 -8)'/></g>`;

const blueberry = (x, y, s = 1) => `<g transform='translate(${x} ${y}) scale(${s})'>
  <circle r='14' fill='url(#berry)'/><circle cx='0' cy='-6' r='3.4' fill='#0E1340'/>
  <ellipse cx='-5' cy='-5' rx='4' ry='2.2' fill='#fff' opacity='.55' transform='rotate(-30 -5 -5)'/></g>`;

const mint = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <path d='M0 0 C14 -16 36 -16 50 0 C36 16 14 16 0 0Z' fill='url(#leaf)'/>
  <path d='M2 0 L46 0' stroke='#1E6B2B' stroke-width='1.6' opacity='.7'/>
  <path d='M12 -1 L24 -8 M12 1 L24 8 M26 0 L36 -6 M26 0 L36 6' stroke='#1E6B2B' stroke-width='1.1' opacity='.55' fill='none'/></g>`;

const mangoCube = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <polygon points='0,-16 20,-6 0,4 -20,-6' fill='#FFD45A'/><polygon points='-20,-6 0,4 0,26 -20,16' fill='url(#mango)'/>
  <polygon points='20,-6 0,4 0,26 20,16' fill='#E27D0E'/><polygon points='-8,-10 6,-8 0,-4 -12,-6' fill='#fff' opacity='.5'/></g>`;

const pistachio = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <ellipse rx='11' ry='7' fill='#9DBE57'/><ellipse rx='9' ry='5.2' fill='#B8D56E'/>
  <path d='M-9 0 Q0 -4 9 0' stroke='#6B8A34' stroke-width='1.2' fill='none'/><ellipse cx='-3' cy='-2' rx='3.4' ry='1.6' fill='#fff' opacity='.5'/></g>`;

const bean = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <ellipse rx='13' ry='9' fill='#4A2A1B'/><ellipse rx='13' ry='9' fill='url(#hl)'/>
  <path d='M-11 0 Q0 -7 11 1' stroke='#1F0F08' stroke-width='2.2' fill='none' stroke-linecap='round'/></g>`;

const pecan = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <path d='M-15 0 C-12 -11 12 -11 15 0 C12 11 -12 11 -15 0Z' fill='#B5733A'/>
  <path d='M0 -8 L0 8 M-8 -6 L-6 6 M8 -6 L6 6' stroke='#7A4A1F' stroke-width='1.8' fill='none' stroke-linecap='round'/>
  <ellipse cx='-6' cy='-4' rx='5' ry='2' fill='#fff' opacity='.35'/></g>`;

const chunk = (x, y, s = 1, rot = 0, col = "#3A1F17") => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <polygon points='-12,-6 8,-9 13,3 -2,9 -13,5' fill='${col}'/><polygon points='-12,-6 8,-9 4,-5 -9,-3' fill='#fff' opacity='.28'/></g>`;

const crumb = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <polygon points='-9,-4 4,-8 10,0 3,7 -8,5' fill='#2A1912'/><polygon points='-9,-4 4,-8 1,-3 -6,-1' fill='#7A5A48' opacity='.7'/></g>`;

const marshmallow = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <rect x='-11' y='-9' width='22' height='18' rx='6' fill='#FFF4F6'/><rect x='-11' y='-9' width='22' height='18' rx='6' fill='url(#sd)'/>
  <rect x='-8' y='-7' width='9' height='4' rx='2' fill='#fff'/></g>`;

const saffron = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})' stroke='#E8481C' stroke-width='2.4' fill='none' stroke-linecap='round'>
  <path d='M0 0 q14 -10 30 -4'/><path d='M2 6 q16 -6 30 4'/><path d='M-2 -6 q12 -14 28 -10'/></g>`;

const flower = (x, y, s = 1) => `<g transform='translate(${x} ${y}) scale(${s})'>
  ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx='0' cy='-17' rx='9' ry='17' fill='#FFF8EC' stroke='#EAD9B8' stroke-width='1' transform='rotate(${a})'/>`).join("")}
  <circle r='6' fill='#F4C542'/></g>`;

const pod = (x, y, s = 1, rot = 0) => `<g transform='translate(${x} ${y}) rotate(${rot}) scale(${s})'>
  <path d='M-60 0 Q-20 -14 0 -2 T64 -6' stroke='#2B1810' stroke-width='9' fill='none' stroke-linecap='round'/>
  <path d='M-58 -2 Q-20 -16 0 -4 T60 -8' stroke='#7A5A48' stroke-width='2' fill='none' opacity='.6' stroke-linecap='round'/></g>`;

const cookieWhole = (x, y, s = 1) => `<g transform='translate(${x} ${y}) scale(${s})'>
  <circle r='34' fill='#D9A25B'/><circle r='34' fill='url(#hl)'/><circle r='34' fill='url(#sd)'/>
  ${[[-12, -10], [10, -14], [14, 8], [-8, 12], [0, -2], [-20, 6]].map(([a, b], i) => `<polygon points='${a - 6},${b - 4} ${a + 5},${b - 6} ${a + 7},${b + 4} ${a - 4},${b + 6}' fill='#3A1F17' transform='rotate(${i * 31} ${a} ${b})'/>`).join("")}</g>`;

const spoon = (x, y, rot) => `<g transform='translate(${x} ${y}) rotate(${rot})'>
  <rect x='-6' y='0' width='12' height='120' rx='6' fill='#E2BC82'/><ellipse cx='0' cy='-2' rx='22' ry='15' fill='#E2BC82'/>
  <rect x='-3' y='8' width='3' height='100' fill='#fff' opacity='.3'/></g>`;

const drizzle = (d, col, w = 7) => `<path d='${d}' stroke='${col}' stroke-width='${w}' fill='none' stroke-linecap='round'/>
  <path d='${d}' stroke='#fff' stroke-opacity='.4' stroke-width='${Math.max(1.5, w / 4)}' fill='none' stroke-linecap='round' transform='translate(-1 -1.5)'/>`;

const whipped = (cx, cy, s = 1) => `<g transform='translate(${cx} ${cy}) scale(${s})'>
  <ellipse cx='0' cy='6' rx='50' ry='18' fill='#F3ECE6'/>
  <ellipse cx='0' cy='-6' rx='40' ry='16' fill='#FFFDFB'/>
  <ellipse cx='0' cy='-18' rx='28' ry='13' fill='#fff'/>
  <path d='M-10 -26 Q0 -52 12 -28 Q4 -26 -10 -26Z' fill='#fff'/>
  <ellipse cx='-14' cy='-16' rx='8' ry='3' fill='#fff' opacity='.9'/>
  <ellipse cx='0' cy='0' rx='50' ry='18' fill='url(#sd)'/></g>`;

const sprinkles = (cx, cy, r, cols, n = 16) => Array.from({ length: n }, (_, i) => {
  const t = i * 2.399;
  const rad = r * 0.78 * Math.sqrt((i + 1) / n);
  const x = cx + rad * Math.cos(t);
  const y = cy - r * 0.18 + rad * Math.sin(t) * 0.62;
  return `<rect x='${x - 6}' y='${y - 1.6}' width='12' height='3.4' rx='1.7' fill='${cols[i % cols.length]}' transform='rotate(${(i * 53) % 180} ${x} ${y})'/>`;
}).join("");

const scatter = (draw, cx, cy, r, n = 7, s = 0.8) => Array.from({ length: n }, (_, i) => {
  const t = i * 2.399 + 0.6;
  const rad = r * 0.72 * Math.sqrt((i + 1) / n);
  return draw(cx + rad * Math.cos(t), cy - r * 0.22 + rad * Math.sin(t) * 0.6, s, (i * 47) % 180);
}).join("");

const waffleCone = (cx, topY, w, tipY) => {
  const l = cx - w / 2;
  const r = cx + w / 2;
  const h = tipY - topY;
  const a = Array.from({ length: 11 }, (_, i) => `<line x1='${l - 90 + i * 26}' y1='${topY}' x2='${l - 90 + i * 26 + h * 0.62}' y2='${tipY}'/>`).join("");
  const b = Array.from({ length: 11 }, (_, i) => `<line x1='${r + 90 - i * 26}' y1='${topY}' x2='${r + 90 - i * 26 - h * 0.62}' y2='${tipY}'/>`).join("");
  return `<g filter='url(#tx)'><polygon points='${l},${topY} ${r},${topY} ${cx},${tipY}' fill='url(#cone)'/></g>
    <clipPath id='cc'><polygon points='${l},${topY} ${r},${topY} ${cx},${tipY}'/></clipPath>
    <g clip-path='url(#cc)'><g stroke='#8A5A1F' stroke-width='3' opacity='.55'>${a}${b}</g><g stroke='#FFE6B4' stroke-width='1.3' opacity='.55' transform='translate(1.5 1.5)'>${a}${b}</g></g>
    <rect x='${l - 7}' y='${topY - 6}' width='${w + 14}' height='24' rx='12' fill='#D9A04E'/>
    <rect x='${l - 7}' y='${topY - 6}' width='${w + 14}' height='24' rx='12' fill='url(#cyl)'/>
    <rect x='${l}' y='${topY - 3}' width='${w}' height='5' rx='2.5' fill='#fff' opacity='.35'/>`;
};

/* ---------------- toppings and props ---------------- */

const topping = (kind, cx, cy, r, s) => {
  const cols = s.sprinkles || ["#FF6B9D", "#FFD166", "#4ECDC4", "#fff", "#8E7DFF"];
  switch (kind) {
    case "cherry": return cherry(cx + 2, cy - r - 2, 1);
    case "sprinkles": return sprinkles(cx, cy, r, cols);
    case "chips": return scatter(chunk, cx, cy, r, 8, 0.7);
    case "crumbs": return scatter(crumb, cx, cy, r, 9, 0.9);
    case "pecan": return scatter(pecan, cx, cy, r, 6, 0.8);
    case "pistachio": return scatter(pistachio, cx, cy, r, 9, 0.9);
    case "berries": return [[-18, -r + 2], [8, -r - 6], [26, -r + 4]].map(([a, b]) => blueberry(cx + a, cy + b, 0.9)).join("");
    case "strawberry": return strawberry(cx, cy - r + 4, 0.8, 8);
    case "mint": return mint(cx - 4, cy - r + 8, 0.85, -30) + mint(cx + 4, cy - r + 8, 0.7, -150);
    case "mango": return scatter(mangoCube, cx, cy, r, 5, 0.55);
    case "beans": return scatter(bean, cx, cy, r, 5, 0.7);
    case "saffron": return saffron(cx - 24, cy - r + 14, 0.9, -10) + scatter(pistachio, cx, cy, r, 6, 0.7);
    default: return "";
  }
};

const prop = (kind, x, y, sc = 1, rot = 0) => {
  const map = {
    strawberry: () => strawberry(x, y, sc, rot),
    blueberry: () => blueberry(x, y, sc),
    mint: () => mint(x, y, sc, rot),
    mango: () => mangoCube(x, y, sc * 1.4, rot),
    pistachio: () => pistachio(x, y, sc * 1.4, rot),
    bean: () => bean(x, y, sc * 1.3, rot),
    pecan: () => pecan(x, y, sc * 1.3, rot),
    chunk: () => chunk(x, y, sc * 1.4, rot),
    crumb: () => crumb(x, y, sc * 1.3, rot),
    marshmallow: () => marshmallow(x, y, sc, rot),
    flower: () => flower(x, y, sc),
    pod: () => pod(x, y, sc, rot),
    cherry: () => cherry(x, y, sc * 0.8),
    cookie: () => cookieWhole(x, y, sc),
    saffron: () => saffron(x, y, sc, rot)
  };
  return map[kind] ? map[kind]() : "";
};

const SLOTS = [[196, 372, 1.15, -10], [606, 378, 1.1, 14], [136, 330, 0.9, 30], [668, 332, 0.9, -20], [250, 418, 0.8, 70], [560, 424, 0.8, 120], [150, 150, 0.9, 20], [660, 160, 0.9, -30]];
const props = (list = []) => list.map((k, i) => (SLOTS[i] ? prop(k, ...SLOTS[i]) : "")).join("");

/* ---------------- serving styles ---------------- */

const SERVE = {
  // Two scoops on a waffle cone, slightly tilted
  cone2: (s) => `${shadow(404, 462, 74, 9)}
    <g transform='rotate(-6 400 300)'>
      ${scoop(400, 262, 68, s.colour)}
      ${waffleCone(400, 292, 124, 442)}
      ${melt(368, 296, 15, 36, s.colour)}${melt(432, 296, 14, 24, s.colour)}
      ${scoop(402, 188, 60, s.colour2 || s.colour)}
      ${s.sauce ? drizzle("M352 196 Q380 168 408 200 T452 186", s.sauce, 7) : ""}
      ${topping(s.top, 402, 188, 60, s)}
    </g>`,

  // Soft-serve style swirl on a cone
  swirl: (s) => `${shadow(404, 462, 74, 9)}
    <g transform='rotate(5 400 300)'>
      ${waffleCone(400, 296, 128, 444)}
      ${[[400, 286, 84, 36], [400, 252, 72, 34], [402, 220, 58, 32], [404, 192, 42, 28]].map(([cx, cy, w, h], i) => `
        <g filter='url(#fx)'><ellipse cx='${cx}' cy='${cy}' rx='${w}' ry='${h}' fill='${i % 2 ? light(s.colour, 0.08) : s.colour}'/>
        <ellipse cx='${cx}' cy='${cy}' rx='${w}' ry='${h}' fill='url(#hl)'/><ellipse cx='${cx}' cy='${cy}' rx='${w}' ry='${h}' fill='url(#sd)'/></g>`).join("")}
      <g filter='url(#fx)'><path d='M372 172 Q404 98 440 176 Q404 190 372 172Z' fill='${s.colour}'/><path d='M372 172 Q404 98 440 176' fill='url(#hl)'/></g>
      ${s.sauce ? drizzle("M330 262 Q380 240 440 270 T478 252", s.sauce, 8) + drizzle("M352 214 Q400 196 452 220", s.sauce, 6) : ""}
      ${topping(s.top, 404, 214, 70, s)}
    </g>`,

  // Tall sundae glass with three scoops, cream, cherry and wafer
  sundae: (s) => `${shadow(400, 418, 112, 12)}
    <ellipse cx='400' cy='410' rx='68' ry='12' fill='url(#glass)' stroke='#fff' stroke-opacity='.7' stroke-width='2'/>
    <rect x='390' y='346' width='20' height='62' fill='url(#glass)' stroke='#fff' stroke-opacity='.5'/>
    <clipPath id='bowl'><path d='M304 246 Q304 348 400 360 Q496 348 496 246 Z'/></clipPath>
    <g clip-path='url(#bowl)'>
      <rect x='300' y='240' width='200' height='130' fill='${s.colour}'/>
      <path d='M300 292 Q340 280 380 294 T460 290 T500 294 V326 H300Z' fill='${s.layer || dark(s.colour, 0.28)}'/>
      <rect x='300' y='326' width='200' height='40' fill='${s.colour2 || light(s.colour, 0.3)}'/>
      <rect x='300' y='240' width='200' height='130' fill='url(#cyl)'/>
    </g>
    <path d='M304 246 Q304 348 400 360 Q496 348 496 246 Z' fill='url(#glass)' stroke='#fff' stroke-opacity='.8' stroke-width='2'/>
    <ellipse cx='400' cy='246' rx='96' ry='14' fill='${dark(s.colour, 0.1)}' stroke='#fff' stroke-opacity='.7' stroke-width='2'/>
    ${scoop(348, 232, 46, s.colour)}${scoop(452, 232, 46, s.colour2 || s.colour)}${scoop(400, 196, 52, s.colour)}
    ${s.sauce ? drizzle("M346 190 Q380 168 400 196 T458 188", s.sauce, 9) + melt(372, 214, 14, 30, s.sauce) + melt(436, 218, 13, 22, s.sauce) : ""}
    ${whipped(400, 150, 0.78)}
    ${cherry(404, 126, 0.95)}
    <g transform='rotate(24 480 150)'><rect x='468' y='96' width='28' height='124' rx='3' fill='#E9CD94'/>
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1='468' y1='${106 + i * 16}' x2='496' y2='${106 + i * 16}' stroke='#C49A55' stroke-width='1.5' opacity='.7'/>`).join("")}</g>
    ${topping(s.top, 400, 196, 52, s)}`,

  // Ceramic bowl with three scoops and a spoon
  bowl: (s) => `${shadow(400, 414, 168, 14)}
    <path d='M244 300 Q250 392 400 402 Q550 392 556 300 Z' fill='${s.bowl || "#F8F4EF"}'/>
    <path d='M244 300 Q250 392 400 402 Q550 392 556 300 Z' fill='url(#cyl)'/>
    <ellipse cx='400' cy='402' rx='70' ry='8' fill='${dark(s.bowl || "#F8F4EF", 0.2)}'/>
    ${scoop(334, 268, 54, s.colour)}${scoop(466, 268, 54, s.colour2 || s.colour)}${scoop(400, 226, 58, s.colour)}
    <ellipse cx='400' cy='300' rx='156' ry='30' fill='${s.bowl || "#F8F4EF"}' opacity='.0'/>
    <path d='M244 300 Q400 346 556 300 L556 308 Q400 356 244 308 Z' fill='${light(s.bowl || "#F8F4EF", 0.4)}'/>
    ${topping(s.top, 400, 226, 58, s)}
    ${s.sauce ? drizzle("M350 222 Q390 196 430 226 T470 214", s.sauce, 6) : ""}
    ${spoon(540, 262, 32)}`,

  // Glass / paper cup with a big scoop and a spoon
  cup: (s) => `${shadow(400, 414, 100, 11)}
    <path d='M326 262 L474 262 L452 404 Q400 414 348 404 Z' fill='${s.cupCol || "#fff"}' opacity='.95'/>
    <path d='M326 262 L474 262 L452 404 Q400 414 348 404 Z' fill='url(#cyl)'/>
    ${s.cupStripe ? `<path d='M333 300 L467 300 L460 330 L340 330 Z' fill='${s.cupStripe}' opacity='.9'/>` : ""}
    <rect x='318' y='252' width='164' height='16' rx='8' fill='${dark(s.cupCol || "#fff", 0.06)}'/>
    <rect x='318' y='252' width='164' height='16' rx='8' fill='url(#cyl)'/>
    ${scoop(400, 214, 78, s.colour)}
    ${s.sauce ? drizzle("M338 206 Q378 168 408 214 T464 196", s.sauce, 9) + melt(360, 226, 14, 28, s.sauce) : ""}
    ${topping(s.top, 400, 214, 78, s)}
    ${spoon(478, 150, 18)}`,

  // Ice-cream sandwich between two cookies, with milk
  sandwich: (s) => `${shadow(400, 418, 168, 14)}
    <g transform='rotate(-4 400 320)'>
      <g filter='url(#tx)'><rect x='238' y='342' width='324' height='42' rx='20' fill='#2E1B14'/></g>
      <rect x='238' y='342' width='324' height='42' rx='20' fill='url(#hl)'/>
      <g filter='url(#fx)'><rect x='246' y='290' width='308' height='58' rx='18' fill='${s.colour}'/><rect x='246' y='290' width='308' height='58' rx='18' fill='url(#sd)'/></g>
      ${melt(300, 340, 18, 22, s.colour)}${melt(470, 340, 16, 16, s.colour)}
      ${scatter(crumb, 400, 318, 150, 12, 0.7)}
      <g filter='url(#tx)'><rect x='238' y='246' width='324' height='48' rx='22' fill='#2E1B14'/></g>
      <rect x='238' y='246' width='324' height='48' rx='22' fill='url(#hl)'/>
      ${[[290, 266], [340, 258], [400, 270], [452, 258], [508, 268], [372, 282], [430, 284]].map(([a, b], i) => `<circle cx='${a}' cy='${b}' r='${3 + (i % 3)}' fill='#5A4036' opacity='.8'/>`).join("")}
      <path d='M262 258 Q400 244 540 258' stroke='#fff' stroke-opacity='.25' stroke-width='4' fill='none' stroke-linecap='round'/>
    </g>
    <path d='M598 292 L660 292 L652 394 L606 394 Z' fill='#fff' opacity='.95'/><path d='M598 292 L660 292 L658 312 L600 312 Z' fill='#fff'/>
    <path d='M600 318 L658 318 L652 394 L606 394 Z' fill='#F4F1EE'/><path d='M598 292 L660 292 L652 394 L606 394 Z' fill='url(#glass)' stroke='#fff' stroke-opacity='.7'/>`,

  // Chocolate dipped bar on a stick, tilted, with a bite
  bar: (s) => `${shadow(404, 458, 70, 9)}
    <g transform='rotate(-10 400 300)'>
      <rect x='392' y='340' width='18' height='112' rx='9' fill='#E4C38A'/><rect x='396' y='346' width='4' height='100' fill='#fff' opacity='.35'/>
      <g filter='url(#fx)'>
        <path d='M340 340 L340 170 Q340 112 400 112 Q460 112 460 170 L460 340 Q400 354 340 340Z' fill='${s.coat || s.colour}'/>
        <path d='M340 340 L340 170 Q340 112 400 112 Q460 112 460 170 L460 340 Q400 354 340 340Z' fill='url(#cyl)'/>
      </g>
      <path d='M460 140 q-26 8 -22 30 q4 22 22 24Z' fill='${s.colour}'/><path d='M460 150 q-18 6 -15 22 q3 14 15 16Z' fill='${light(s.colour, 0.25)}'/>
      <path d='M354 150 Q352 220 356 330' stroke='#fff' stroke-opacity='.45' stroke-width='9' fill='none' stroke-linecap='round'/>
      ${s.sauce ? drizzle("M346 200 Q400 176 454 216 M346 262 Q400 238 454 276", s.sauce, 7) : ""}
      ${scatter(s.top === "pecan" ? pecan : s.top === "pistachio" ? pistachio : chunk, 398, 230, 110, 11, 0.7)}
      ${s.top === "marshmallow" ? [[372, 160], [420, 190], [380, 250], [430, 300]].map(([a, b], i) => marshmallow(a, b, 0.9, i * 20)).join("") : ""}
    </g>`,

  // Kulfi on a stick, on a brass plate
  kulfi: (s) => `${shadow(400, 424, 160, 13)}
    <ellipse cx='400' cy='410' rx='170' ry='28' fill='#C9953B'/><ellipse cx='400' cy='404' rx='160' ry='24' fill='#E8BE6B'/><ellipse cx='400' cy='404' rx='128' ry='17' fill='#D4A24A'/>
    <rect x='392' y='338' width='18' height='62' rx='9' fill='#E4C38A'/>
    <g transform='rotate(-8 400 300)'>
      <g filter='url(#fx)'>
        <path d='M322 176 Q322 112 400 112 Q478 112 478 176 L450 346 Q400 366 350 346 Z' fill='${s.colour}'/>
        <path d='M322 176 Q322 112 400 112 Q478 112 478 176 L450 346 Q400 366 350 346 Z' fill='url(#cyl)'/>
      </g>
      <path d='M340 170 Q344 250 362 336' stroke='#fff' stroke-opacity='.45' stroke-width='8' fill='none' stroke-linecap='round'/>
      ${scatter(pistachio, 400, 240, 100, 14, 0.8)}
      ${saffron(372, 156, 1.1, -6)}${saffron(398, 290, 1, 12)}
    </g>
    ${[[250, 400, 20], [548, 398, -30], [300, 418, 60]].map(([a, b, r]) => `<ellipse cx='${a}' cy='${b}' rx='16' ry='8' fill='#F28AA8' transform='rotate(${r} ${a} ${b})'/>`).join("")}`,

  // Mason jar parfait: crumb, cream, compote
  jar: (s) => `${shadow(400, 414, 110, 12)}
    <clipPath id='jar'><path d='M318 176 Q318 164 330 164 L470 164 Q482 164 482 176 L488 378 Q488 404 462 404 L338 404 Q312 404 312 378 Z'/></clipPath>
    <g clip-path='url(#jar)'>
      <rect x='300' y='150' width='200' height='270' fill='#FFFDFB'/>
      <path d='M300 360 Q340 350 380 362 T460 358 T500 364 V420 H300Z' fill='${s.base || "#C79657"}'/>
      <path d='M300 292 Q340 282 380 294 T460 290 T500 296 V362 H300Z' fill='${s.colour}'/>
      <path d='M300 228 Q340 220 380 230 T460 226 T500 232 V294 H300Z' fill='${s.colour2 || light(s.colour, 0.4)}'/>
      <path d='M300 172 Q340 166 380 176 T460 172 T500 178 V232 H300Z' fill='${s.layer || dark(s.colour, 0.15)}'/>
      <rect x='300' y='150' width='200' height='270' fill='url(#cyl)'/>
      ${scatter(blueberry, 400, 330, 70, 5, 0.55)}
    </g>
    <path d='M318 176 Q318 164 330 164 L470 164 Q482 164 482 176 L488 378 Q488 404 462 404 L338 404 Q312 404 312 378 Z' fill='url(#glass)' stroke='#fff' stroke-opacity='.8' stroke-width='2.5'/>
    <rect x='322' y='140' width='156' height='28' rx='5' fill='#D9D9D9'/><rect x='322' y='140' width='156' height='28' rx='5' fill='url(#cyl)'/>
    ${scoop(400, 138, 44, s.colour2 || light(s.colour, 0.4))}
    ${topping(s.top, 400, 138, 44, s)}`
};

/* ---------------- public API ---------------- */

// How much to enlarge each serving so it fills the picture.
const FILL = { cone2: 1.22, swirl: 1.2, sundae: 1.16, bowl: 1.14, cup: 1.2, sandwich: 1.04, bar: 1.2, kulfi: 1.1, jar: 1.16 };

export const flavourImage = (s) => {
  const draw = SERVE[s.type] || SERVE.cone2;
  const k = FILL[s.type] || 1.1;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 480'>
    ${defs()}
    ${backdrop(s.bg, s.table || dark(s.bg, 0.12), s.accent || s.colour)}
    ${props(s.props)}
    <g transform='translate(400 446) scale(${k}) translate(-400 -446)'>${draw(s)}</g>
    <rect width='800' height='480' fill='url(#vig)'/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};
