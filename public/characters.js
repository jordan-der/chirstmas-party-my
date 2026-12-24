// Christmas party characters. Plain ES module, no dependencies; works in the browser, Node and Workers.
//   import { CHARACTERS, GROUPS, characterSVG, characterURI } from './characters.js'
//   characterSVG('rudolph', 'happy')  -> '<svg ...>'      moods: idle | happy | sad | sleep
//   characterURI('rudolph')           -> 'data:image/svg+xml,...' for <img src>
// Output is a 200 x 200 square. Inside, drawings use a 240 box with feet on y = 226 and light from the upper left.

export const MOODS = ['idle', 'happy', 'sad', 'sleep'];

const K = '#43202f';                       // outline
const W = '#fffaf2', RED = '#e0313f', GRN = '#2f9e5b', GOLD = '#ffc53d', PINK = '#ff9fb2', ICE = '#bfe6fb', BRN = '#a8673a';
let M = 'idle', PRE = '', N = 0;           // state of the drawing in progress; rendering is synchronous

// ---------- drawing helpers ----------
const hex = c => c.length < 7 ? hex('#' + [...c.slice(1)].map(x => x + x).join('')) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .2) => mix(c, '#4a1050', t);
const E = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
const R = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const star = (x, y, r, q = .52, n = 5, rot = -90) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (rot + i * 180 / n) * Math.PI / 180, s = i % 2 ? r * q : r; return (x + s * Math.cos(a)).toFixed(1) + ' ' + (y + s * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
const heart = (x, y, s) => `M${x} ${y + s}C${x - 2 * s} ${y - s * .2} ${x - s} ${y - s * 1.4} ${x} ${y - s * .4}C${x + s} ${y - s * 1.4} ${x + 2 * s} ${y - s * .2} ${x} ${y + s}Z`;
const n = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const o = (d, c, w = 4.5) => `<path d="${d}" fill="${c}" stroke="${K}" stroke-width="${w}"/>`;
const l = (d, c = K, w = 4.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const clip = (d, inner) => { const id = PRE + (++N); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// shaded form: darker base, lit plane shifted to the light, optional markings, then the outline
const f = (d, c, inner = '', s = 7, w = 4.5) => {
  const id = PRE + (++N).toString(36), u = `<use href="#${id}" `;
  return `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath>${u}fill="${dk(c)}"/><g clip-path="url(#${id}c)">${u}fill="${c}" transform="translate(${-s} ${-s * .8})"/>${inner}</g>${u}fill="none" stroke="${K}" stroke-width="${w}"/>`;
};
const limb = (x1, y1, x2, y2, c, w = 17) => l(`M${x1} ${y1}L${x2} ${y2}`, K, w + 8) + l(`M${x1} ${y1}L${x2} ${y2}`, c, w);
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const flip = s => g('translate(240 0) scale(-1 1)', s);
const both = s => s + flip(s);
const shine = (x, y, rx = 9, ry = 5, a = -35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(${a} ${x} ${y})"/>`;

// ---------- faces ----------
function face(q = {}) {
  const { x = 120, y = 110, gap = 23, s = 1, white = 0, cheek = '#ff7d93', my = 15, mouth = 1, ink = '#33141f', lash = 0, glasses = 0 } = q;
  let r = '';
  for (const k of [-1, 1]) {
    const ex = x + k * gap * s;
    if (cheek) r += `<ellipse cx="${x + k * (gap + 13) * s}" cy="${y + 13 * s}" rx="${9 * s}" ry="${6 * s}" fill="${cheek}" opacity=".6"/>`;
    if (white) r += n(E(ex, y, 13 * s, 14 * s), '#fff');
    if (M === 'happy') r += l(`M${ex - 9 * s} ${y + 4 * s}Q${ex} ${y - 12 * s} ${ex + 9 * s} ${y + 4 * s}`, ink, 5 * s);
    else if (M === 'sleep') r += l(`M${ex - 9 * s} ${y}Q${ex} ${y + 9 * s} ${ex + 9 * s} ${y}`, ink, 5 * s);
    else {
      r += n(E(ex, y, 7.5 * s, 9.5 * s), ink) + n(E(ex - 2.3 * s, y - 3.4 * s, 3.1 * s), '#fff') + n(E(ex + 2.6 * s, y + 4 * s, 1.6 * s), '#fff');
      if (M === 'sad') r += l(`M${ex - k * 7 * s} ${y - 17 * s}L${ex + k * 8 * s} ${y - 13 * s}`, ink, 4 * s);
      if (lash) r += l(`M${ex + k * 6 * s} ${y - 6 * s}l${k * 7 * s} ${-5 * s}`, ink, 3.4 * s);
    }
    if (glasses) r += l(E(ex, y, 15 * s, 14 * s), glasses, 3.6);
  }
  if (glasses) r += l(`M${x - (gap - 15) * s} ${y}h${2 * (gap - 15) * s}`, glasses, 3.6);
  if (M === 'sad') r += o(`M${x + (gap + 4) * s} ${y + 10 * s}q${9 * s} ${12 * s} 0 ${15 * s}q${-9 * s} ${-3 * s} 0 ${-15 * s}Z`, '#7fd0ff', 2);
  if (mouth) {
    const m = y + my * s;
    if (M === 'happy') r += o(`M${x - 11 * s} ${m - 3 * s}Q${x} ${m} ${x + 11 * s} ${m - 3 * s}Q${x + 9 * s} ${m + 13 * s} ${x} ${m + 13 * s}Q${x - 9 * s} ${m + 13 * s} ${x - 11 * s} ${m - 3 * s}Z`, '#a3223c', 3.4 * s) + n(E(x, m + 8.5 * s, 5 * s, 3 * s), '#ff8fa3');
    else if (M === 'sad') r += l(`M${x - 8 * s} ${m + 6 * s}Q${x} ${m - 3 * s} ${x + 8 * s} ${m + 6 * s}`, ink, 4 * s);
    else if (M === 'sleep') r += n(E(x, m + 2 * s, 4 * s, 4.6 * s), ink);
    else r += l(`M${x - 8 * s} ${m}Q${x} ${m + 9 * s} ${x + 8 * s} ${m}`, ink, 4 * s);
  }
  return r;
}
// small mouth for characters whose muzzle carries it
const lips = (y, w = 11) => M === 'happy' ? l(`M${120 - w - 2} ${y - 2}Q120 ${y + 12} ${120 + w + 2} ${y - 2}`, K, 4) : M === 'sad' ? l(`M${120 - w} ${y + 6}Q120 ${y - 3} ${120 + w} ${y + 6}`, K, 4) : M === 'sleep' ? n(E(120, y + 2, 4, 4.6), K) : l(`M${120 - w} ${y}Q120 ${y + 8} ${120 + w} ${y}`, K, 4);
const zzz = () => M === 'sleep' ? g('translate(188 34)', l('M0 0h15L0 17h15', K, 10) + l('M0 0h15L0 17h15', '#fff', 5) + l('M22 -17h10L22 -6h10', K, 8) + l('M22 -17h10L22 -6h10', '#fff', 3.6)) : '';

// ---------- hats (drawn for a head 108 wide, centred on 120, brim on y = 74) ----------
const pom = (x, y, r = 12, c = W) => f(E(x, y, r), c, '', 4);
const HAT = {
  santa: (c = RED, t = W) => f('M76 74Q80 22 124 18Q172 16 190 62Q172 46 156 50Q164 60 164 74Z', c) + pom(190, 66, 12, t) + f(R(68, 62, 104, 22, 11), t, '', 5),
  elf: (c = GRN, t = RED) => f('M76 74Q86 36 140 10Q138 44 164 74Z', c) + f(E(141, 13, 8), GOLD, '', 3) + f('M70 80L68 62L84 70L94 58L106 70L120 58L134 70L146 58L156 70L172 62L170 80Q120 90 70 80Z', t, '', 4),
  beanie: (c = '#3b82c4', t = W) => pom(120, 28, 15, t) + f('M74 76Q74 34 120 34Q166 34 166 76Z', c, l('M96 34Q88 54 90 76M120 34V76M144 34Q152 54 150 76', dk(c, .25), 4)) + f(R(68, 64, 104, 20, 9), t, '', 5),
  top: (c = '#3a3350', b = RED) => f('M84 72L80 20Q120 12 160 20L156 72Z', c, n('M70 52H170V72H70Z', b)) + f(E(120, 74, 60, 10), c, '', 4) + holly(146, 58, .7),
  crown: (c = GOLD, j = RED) => f('M74 78L68 34L94 54L120 24L146 54L172 34L166 78Q120 88 74 78Z', c) + o(E(120, 62, 7), j, 3) + o(E(95, 66, 4.5), ICE, 2.6) + o(E(145, 66, 4.5), ICE, 2.6) + o(E(120, 23, 5), j, 3),
  tiara: (c = '#d9f1ff', j = '#6cc6f5') => f('M80 74Q88 58 98 60L104 44L112 56L120 30L128 56L136 44L142 60Q152 58 160 74Q120 62 80 74Z', c, '', 4) + o(E(120, 53, 5), j, 2.6),
  chef: () => f('M84 60Q62 56 68 36Q76 20 94 26Q104 8 122 12Q142 8 150 26Q172 22 174 42Q172 58 156 60Z', W) + f(R(78, 56, 84, 22, 5), W, '', 5),
  halo: () => l(E(120, 34, 32, 9), K, 13) + l(E(120, 34, 32, 9), GOLD, 6),
  muffs: (c = '#ff7fa0') => l('M68 104Q62 46 120 46Q178 46 172 104', K, 13) + l('M68 104Q62 46 120 46Q178 46 172 104', W, 5) + both(f(E(66, 106, 14, 18), c, '', 4)),
  bow: (c = RED) => g('translate(38 -4) rotate(14 120 60)', bow(120, 58, 1.25, c)),
  party: (c = '#7a5cd6') => f('M88 74L120 8L152 74Q120 86 88 74Z', c, l('M80 60L150 36M84 84L160 58', GOLD, 7)) + pom(120, 12, 10, GOLD),
  wreath: () => l('M72 76Q120 54 168 76', K, 22) + l('M72 76Q120 54 168 76', '#3aa864', 14) + [80, 100, 120, 140, 160].map((x, i) => o(E(x, [73, 67, 65, 67, 73][i], 5), i % 2 ? GOLD : RED, 2.6)).join(''),
  tree: () => f('M120 6L142 34H132L156 58H144L166 78Q120 88 74 78L96 58H84L108 34H98Z', GRN) + n(star(120, 9, 12), K) + n(star(120, 9, 8), GOLD) + [[104, 66, RED], [134, 62, GOLD], [120, 44, ICE], [150, 74, RED]].map(a => o(E(a[0], a[1], 4.5), a[2], 2.4)).join(''),
  cap: (c = '#3b82c4') => f('M74 76Q74 32 120 32Q166 32 166 76Z', c) + f('M66 76Q120 60 174 76Q182 88 164 86Q120 74 76 86Q58 88 66 76Z', dk(c, .1), '', 4),
  shako: (c = '#2f3b78', t = GOLD) => l('M120 26V4', K, 14) + l('M120 26V6', RED, 7) + f('M78 74L74 24Q120 14 166 24L162 74Z', c, l('M74 34L120 48L166 34', t, 5)) + f(R(72, 64, 96, 16, 7), '#33293f', '', 4) + o(star(120, 48, 11), t, 3),
  pirate: () => g('translate(0 16)', f('M52 74Q66 22 120 18Q174 22 188 74Q152 58 120 62Q88 58 52 74Z', '#3a3350') + n(E(120, 38, 8, 7), W) + l('M106 51L134 45M106 45L134 51', W, 4)),
  fishbowl: () => `<ellipse cx="120" cy="104" rx="68" ry="62" fill="#d6f1ff" opacity=".35"/>` + l(E(120, 104, 68, 62), K, 5) + l('M70 76Q82 56 104 50', '#fff', 7),
  goggles: () => l('M68 82Q120 62 172 82', K, 12) + f(R(76, 56, 88, 30, 14), '#ff9f43', clip(R(76, 56, 88, 30, 14), n('M92 50h14l-16 40H76ZM120 50h8l-16 40h-8Z', '#fff', .6)), 4),
};
const bow = (x, y, s = 1, c = RED) => g(`translate(${x} ${y}) scale(${s})`, f('M0 0L-24 -14Q-30 0 -24 14Z', c, '', 3) + f('M0 0L24 -14Q30 0 24 14Z', c, '', 3) + f(E(0, 0, 7), c, '', 2));
const holly = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, o('M0 0Q-8 -14 -24 -12Q-20 -4 -26 4Q-12 8 0 0Z', GRN, 3.6) + o('M0 0Q8 -14 24 -12Q20 -4 26 4Q12 8 0 0Z', GRN, 3.6) + o(E(-5, 2, 5.5), RED, 3) + o(E(5, 2, 5.5), RED, 3) + o(E(0, -6, 5.5), RED, 3));
const jingle = (x, y, r = 9) => f(E(x, y, r), GOLD, '', 3, 3.6) + l(`M${x - r * .6} ${y + r * .2}H${x + r * .6}M${x} ${y + r * .2}v${r * .6}`, K, 2.6);

// ---------- neckwear ----------
const NECK = {
  scarf: (c = RED, t = W) => f('M136 154L154 152L160 190L140 194Z', c, l('M138 176L164 172', t, 6), 4) + f(R(80, 144, 80, 19, 9.5), c, l('M98 140l-6 26M120 140l-6 26M142 140l-6 26', t, 6), 4),
  bell: (c = RED) => f(R(84, 146, 72, 13, 6.5), c, '', 3) + jingle(120, 164, 10),
  tie: (c = RED) => bow(120, 156, .95, c),
  medal: () => l('M96 150L120 180L144 150', K, 11) + l('M96 150L120 180L144 150', RED, 5) + f(E(120, 186, 12), GOLD, '', 3) + n(star(120, 186, 7), W),
  lights: () => l('M82 152Q120 180 158 152', '#2b6b45', 5) + [[88, 158, RED], [104, 166, GOLD], [120, 169, '#4db8ff'], [136, 166, '#ff7fd0'], [152, 158, GRN]].map(a => o(E(a[0], a[1] + 4, 5, 7), a[2], 2.6)).join(''),
  chain: () => l('M92 152Q120 200 148 152', K, 10) + l('M92 152Q120 200 148 152', GOLD, 5) + f(star(120, 184, 14), GOLD, '', 3),
  ruff: (c = W) => f('M78 154q7 -12 14 -4q7 -10 14 -2q7 -10 14 0q7 -10 14 2q7 -8 14 4q0 14 -14 10q-7 8 -14 2q-7 8 -14 0q-7 6 -14 -2q-14 4 -14 -10Z', c, '', 3),
  wreath: () => l('M88 150Q120 192 152 150', K, 19) + l('M88 150Q120 192 152 150', '#3aa864', 12) + [[95, 160, RED], [109, 169, GOLD], [131, 169, RED], [145, 160, GOLD]].map(a => o(E(a[0], a[1], 4.4), a[2], 2.4)).join('') + bow(120, 174, .7),
  none: () => '',
};
const call = (T, v) => !v ? '' : Array.isArray(v) ? T[v[0]](...v.slice(1)) : T[v] ? T[v]() : v;

// ---------- props ----------
const PROP = {
  cane: (x, y) => g(`translate(${x} ${y})`, l('M0 24V-24Q0 -40 13 -40Q26 -40 26 -26', K, 15) + l('M0 24V-24Q0 -40 13 -40Q26 -40 26 -26', W, 8) + `<path d="M0 24V-24Q0 -40 13 -40Q26 -40 26 -26" fill="none" stroke="${RED}" stroke-width="8" stroke-linecap="butt" stroke-dasharray="8 9"/>`),
  gift: (x, y, c = '#4a9fe0', r = GOLD) => g(`translate(${x} ${y})`, f(R(-19, -14, 38, 32, 4), c, n('M-4 -14h8v34h-8Z', r), 4) + bow(0, -18, .6, r)),
  mug: (x, y) => g(`translate(${x} ${y})`, l('M14 -4q16 2 0 16', K, 11) + l('M14 -4q16 2 0 16', RED, 4) + f(R(-17, -14, 32, 30, 6), RED, '', 4) + o('M-14 -14q0 -10 7 -8q6 -8 11 0q9 -2 8 8Z', W, 3.4)),
  wand: (x, y, c = GOLD) => l(`M${x} ${y + 22}L${x + 8} ${y - 16}`, K, 8) + l(`M${x} ${y + 22}L${x + 8} ${y - 16}`, W, 3.4) + f(star(x + 10, y - 26, 16), c, '', 3),
  book: (x, y) => g(`translate(${x} ${y})`, f('M0 -12Q-14 -20 -30 -14V14Q-14 8 0 16Q14 8 30 14V-14Q14 -20 0 -12Z', W, '', 3) + l('M0 -12V16M-22 -6l14 2M-22 2l14 2M22 -6l-14 2M22 2l-14 2', K, 3)),
  hammer: (x, y) => l(`M${x} ${y + 20}V${y - 20}`, K, 12) + l(`M${x} ${y + 20}V${y - 20}`, '#c98b52', 5) + f(R(x - 18, y - 34, 36, 18, 5), '#a9b4c6', '', 3),
  bell: (x, y) => g(`translate(${x} ${y})`, o(E(0, 16, 6), '#b9791c', 3.4) + f('M-19 14Q-12 8 -12 -6Q-10 -20 0 -20Q10 -20 12 -6Q12 8 19 14Z', GOLD, '', 4)),
  candle: (x, y) => o(R(x - 7, y - 20, 14, 40, 4), W, 3.6) + o(`M${x} ${y - 44}Q${x + 13} ${y - 27} ${x} ${y - 21}Q${x - 13} ${y - 27} ${x} ${y - 44}Z`, '#ffab2e', 3.4),
  letter: (x, y) => o(R(x - 22, y - 15, 44, 30, 4), W, 4) + l(`M${x - 20} ${y - 12}L${x} ${y + 4}L${x + 20} ${y - 12}`, K, 3.4) + o(heart(x, y + 3, 5), RED, 2.6),
  cookie: (x, y) => f(E(x, y, 17), '#d9964f', '', 3) + [[-6, -5], [6, -3], [-1, 7]].map(a => n(E(x + a[0], y + a[1], 3), '#5b2f1b')).join(''),
  snowball: (x, y) => f(E(x, y, 15), '#eaf6ff', '', 4),
  star: (x, y) => f(star(x, y, 22), GOLD, '', 4),
  ski: (x, y) => l(`M${x} ${y + 30}V${y - 60}`, K, 10) + l(`M${x} ${y + 30}V${y - 60}`, '#6cc6f5', 4),
};
const prop = v => v ? PROP[v[0]](...v.slice(1)) : '';

// ---------- arms: down when idle, up when happy ----------
const arms = (c, hand, w = 16, y = 168, spread = 36) => {
  const up = M === 'happy';
  const one = limb(120 - spread + 4, y, 120 - spread - 18, up ? y - 26 : y + 20, c, w) + f(E(120 - spread - 20, up ? y - 30 : y + 23, w * .62), hand, '', 3);
  return both(one);
};

// ---------- builders ----------
const HEAD = E(120, 104, 54, 48);
const SKIN = ['#ffe0c7', '#fbcfa4', '#e8ae7c', '#c68556', '#8d5836'];
const HAIR = {
  none: ['', ''],
  short: c => ['', 'M66 108Q58 46 120 48Q182 46 174 108Q170 88 158 82Q124 94 100 78Q74 82 66 108Z'],
  side: c => ['', 'M66 108Q58 46 120 48Q182 46 174 108Q172 90 160 88Q110 92 92 74Q76 88 66 108Z'],
  long: c => ['M62 90Q60 44 120 46Q180 44 178 90L186 166Q170 178 154 164H86Q70 178 54 166Z', 'M66 108Q58 46 120 48Q182 46 174 108Q168 84 138 74Q112 92 88 84Q72 88 66 108Z'],
  curly: c => ['M58 112q-14 -14 0 -26q-8 -20 14 -26q6 -20 26 -14q20 -16 38 -2q22 -6 28 14q20 8 12 28q14 14 0 26q4 20 -16 22H76q-22 -2 -18 -22Z', 'M68 98Q64 56 120 52Q176 56 172 98Q162 100 158 86Q146 94 138 80Q126 92 114 80Q104 92 94 82Q84 98 68 98Z'],
};
function person(q) {
  const { skin = 0, hair, hc = '#6b3b24', hat, coat = RED, trim = W, legs = '#3d2a45', boots = '#4a3040', hand, neck, beard, back = '', front = '', bodyMark = '', belt, held, held2, glasses, lash, skirt, headMark = '', nose, elfEars, bun, pig, hood, fc = {} } = q;
  const s = typeof skin === 'number' ? SKIN[skin] : skin;
  const [hb, hf] = hair ? HAIR[hair]() : ['', ''];
  const body = skirt ? 'M96 154Q120 146 144 154L172 204Q120 222 68 204Z' : 'M92 156Q120 146 148 156Q160 182 158 206Q120 216 82 206Q80 182 92 156Z';
  let r = back;
  if (hb) r += f(hb, hc);
  if (pig) r += both(f(E(56, 122, 17, 25), hc, '', 5) + o(E(66, 103, 6), RED, 3));
  if (bun) r += f(E(120, 42, 22), hc);
  r += both(limb(104, 200, 103, 212, legs, 15) + f('M84 222Q82 206 102 206Q118 206 116 222Z', boots, '', 4));
  r += f(body, coat, bodyMark + (trim ? n(skirt ? 'M60 194Q120 212 180 194V230H60Z' : 'M74 196Q120 206 166 196V230H74Z', trim) : ''));
  if (belt) r += clip(body, n('M70 180H170V192H70Z', K)) + o(R(111, 178, 18, 16, 3), GOLD, 3.4);
  r += arms(coat, hand || s);
  if (elfEars) r += both(f('M72 100Q44 78 36 92Q44 116 72 118Z', s, '', 4));
  else if (!hood) r += both(f(E(67, 110, 9, 11), s, '', 3));
  if (hood) r += f(E(120, 104, 64, 58), hood);
  r += f(HEAD, s, headMark, 6);
  if (beard) r += f('M66 104Q58 162 120 182Q182 162 174 104Q164 124 146 120Q120 114 94 120Q76 124 66 104Z', beard);
  r += face({ y: beard ? 104 : 108, my: beard ? 32 : 17, glasses, lash, ...fc });
  if (beard) r += both(o('M120 124Q104 114 90 130Q104 140 120 130Z', beard, 3.6));
  if (nose || beard) r += f(E(120, 118, 8, 7), nose || mix(s, '#ff6b6b', .35), '', 3, 3.6);
  if (hf) r += f(hf, hc, '', 5);
  r += call(NECK, neck) + call(HAT, hat) + front;
  const lift = M === 'happy' ? -48 : 0;
  if (held) r += g(`translate(0 ${lift})`, prop(held));
  if (held2) r += g(`translate(0 ${lift})`, prop(held2));
  return r;
}
const EARS = {
  round: (c, i) => both(f(E(78, 64, 18), c, '', 4) + n(E(79, 66, 9), i)),
  big: (c, i) => both(f(E(70, 62, 28), c, '', 5) + n(E(71, 64, 17), i)),
  cat: (c, i) => both(f('M70 92Q62 46 70 38Q92 44 108 64Z', c, '', 4) + n('M77 76Q72 56 76 50Q88 56 96 66Z', i)),
  fox: (c, i) => both(f('M66 96Q50 40 62 26Q90 36 108 66Z', c, '', 4) + n('M73 76Q64 50 68 42Q84 50 94 66Z', i)),
  bunny: (c, i) => both(g('rotate(-10 96 60)', f(E(94, 36, 15, 34), c, '', 4) + n(E(94, 38, 7, 23), i))),
  flop: (c) => both(f('M80 66Q48 56 44 98Q46 132 62 128Q78 118 84 82Z', c, '', 5)),
  side: (c, i) => both(f('M74 88Q40 66 32 82Q36 108 70 108Z', c, '', 4) + n('M66 92Q48 82 43 87Q48 100 66 101Z', i)),
  small: (c) => both(f(E(82, 62, 11), c, '', 3)),
  none: () => '',
};
const ANT = c => both(l('M98 62Q92 38 76 24M89 42Q78 44 66 40M80 28Q82 18 78 10', K, 15) + l('M98 62Q92 38 76 24M89 42Q78 44 66 40M80 28Q82 18 78 10', c, 7));
const NOSE = {
  dot: (c = K, y = 118) => f(E(120, y, 8, 6), c, '', 2, 3) + shine(117, y - 2, 2.5, 1.6),
  heart: (c = '#ff7d93', y = 117) => o(heart(120, y, 5), c, 3),
  big: (c = RED, y = 117) => f(E(120, y, 14, 12), c, '', 4) + shine(115, y - 5, 4.5, 3),
  beak: (c = '#ffa62e') => f('M104 116Q120 106 136 116Q122 134 120 134Q118 134 104 116Z', c, '', 3) + (M === 'happy' ? '' : l('M108 118Q120 122 132 118', K, 2.8)),
  bill: (c = '#ffb62e') => f('M92 122Q96 110 120 112Q144 110 148 122Q146 136 120 136Q94 136 92 122Z', c, '', 4) + l('M98 124Q120 131 142 124', K, 3),
  snout: (c = '#ffb0c0') => f(E(120, 121, 19, 13), c, '', 3) + both(n(E(113, 121, 3, 4.5), K)),
  none: () => '',
};
function critter(q) {
  const { fur, belly = W, ears = 'round', inner = PINK, muz = belly, nose = 'dot', hat, hatT = 'translate(47 8) scale(.61)', neck, back = '', mark = '', bodyMark = '', antlers, tail = '', front = '', wings, feet, paws, held, held2, over = '', white, cheek, fc = {}, coat, earC } = q;
  const noseName = Array.isArray(nose) ? nose[0] : nose, beak = noseName === 'beak' || noseName === 'bill';
  const body = 'M88 158Q120 142 152 158Q168 186 156 208Q120 224 84 208Q72 186 88 158Z';
  let r = back + tail;
  if (antlers) r += ANT(antlers);
  r += both(f(beak ? 'M80 222Q86 208 98 210Q112 208 114 222Z' : E(98, 214, 19, 11), feet || (beak ? '#ffa62e' : fur), '', 4));
  r += f(body, coat || fur, (coat || !belly ? '' : n(E(120, 192, 26, 30), belly)) + bodyMark);
  if (wings) { const u = M === 'happy'; r += both(f(u ? 'M86 166Q50 150 40 118Q66 124 92 150Z' : 'M88 160Q58 172 52 206Q80 202 94 180Z', wings === true ? fur : wings, '', 5)); }
  else r += arms(coat || fur, paws || fur, 16, 170, 34);
  r += EARS[ears](earC || fur, inner) + f(E(120, 104, 56, 48), fur, mark, 6);
  if (muz && !beak && noseName !== 'none' && noseName !== 'snout') r += n(E(120, 126, 25, 17), muz);
  r += face({ y: 104, my: beak ? 27 : 24, mouth: beak ? 0 : 1, white, cheek, ...fc });
  if (beak && M === 'happy') r += o('M108 122Q120 146 132 122Z', '#a3223c', 3.4);
  r += (Array.isArray(nose) ? NOSE[nose[0]](...nose.slice(1)) : NOSE[nose]()) + over;
  r += call(NECK, neck);
  if (hat) { const h = call(HAT, hat); r += hatT ? g(hatT, h) : h; }
  r += front;
  const lift = M === 'happy' ? -48 : 0;
  if (held) r += g(`translate(0 ${lift})`, prop(held));
  if (held2) r += g(`translate(0 ${lift})`, prop(held2));
  return r;
}
// a thing that came alive: noodle arms and little boots around one big shape
function thing(q) {
  const { art, face: fc = {}, y = 150, x = 52, boots = RED, glove = W, hat, hatT, front = '', back = '', legs = 1, foot = 206, held, noArms } = q;
  const up = M === 'happy';
  let r = back;
  if (legs) r += both(l(`M102 ${foot - 14}V${foot + 6}`, K, 7) + f(`M84 222Q82 ${foot} 100 ${foot}Q114 ${foot} 112 222Z`, boots, '', 4));
  if (!noArms) r += both(l(up ? `M${x + 14} ${y}Q${x - 12} ${y} ${x - 14} ${y - 26}` : `M${x + 14} ${y}Q${x - 10} ${y + 2} ${x - 12} ${y + 22}`, K, 7) + f(E(x - (up ? 15 : 12), up ? y - 32 : y + 27, 10), glove, '', 3));
  r += art + face(fc);
  if (hat) r += g(hatT || '', call(HAT, hat));
  r += front;
  if (held) r += g(`translate(0 ${up ? -56 : 0})`, prop(held));
  return r;
}
const snowBody = (inner = '') => f(E(120, 176, 56, 46), '#f2f9ff', inner, 10);
const snowman = q => {
  const up = M === 'happy';
  const twig = 'M74 164L' + (up ? '44 128M54 140L38 142M50 135L54 116' : '36 182M52 174L36 164M46 178L46 194');
  return (q.back || '') + both(l(twig, K, 10) + l(twig, '#9a5f35', 4)) + snowBody(q.bodyMark) + (q.buttons === 0 ? '' : [176, 194].map(y => o(E(120, y, 5), q.btn || K, 2)).join('')) +
    f(E(120, 102, 52, 47), '#f2f9ff', '', 8) + face({ y: 98, my: 25, lash: q.lash, glasses: q.glasses }) + f('M114 108Q120 102 126 108Q142 116 160 118Q138 126 120 122Q110 116 114 108Z', '#ff8a2b', '', 3) +
    call(NECK, q.neck) + g(q.hatT || '', call(HAT, q.hat)) + (q.front || '') + (q.held ? g(`translate(0 ${up ? -48 : 0})`, prop(q.held)) : '');
};
const gem = (d, c, inner) => f(d, c, inner, 8);
const spots = (a, c, r = 6) => a.map(p => n(E(p[0], p[1], p[2] || r), c)).join('');
const wingsBack = (c, y = 0) => both(f(`M96 ${168 + y}Q60 ${110 + y} 22 ${128 + y}Q18 ${152 + y} 40 ${160 + y}Q24 ${176 + y} 42 ${188 + y}Q70 ${196 + y} 96 ${184 + y}Z`, c, '', 6));
const cape = c => f('M84 152Q120 142 156 152L186 212Q120 226 54 212Z', c);
const wool = (x, y, rx, ry, k = 11, b = 13) => Array.from({ length: k }, (_, i) => { const a = i / k * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a), b]; });
const fluff = (list, c) => list.map(p => o(E(...p), c, 9)).join('') + list.map(p => n(E(...p), c)).join('');
const stripes = (c, w = 10) => l('M40 20L200 -40M40 60L200 0M40 100L200 40M40 140L200 80M40 180L200 120M40 220L200 160M40 260L200 200M40 300L200 240', c, w);
const deer = q => critter({ fur: '#b87846', belly: '#f3d9b8', ears: 'side', antlers: '#7d4e2d', inner: '#f0b9a0', nose: ['dot', '#4a2a22', 117], neck: 'bell', feet: '#5b3626', paws: '#5b3626', tail: '', ...q });

// ---------- the cast ----------
export const GROUPS = [
  ['santas', 'Santa’s crew'], ['deer', 'Reindeer'], ['snow', 'Snow friends'], ['people', 'Story folk'],
  ['animals', 'Animals'], ['jungle', 'Tropical pals'], ['treats', 'Treats'], ['toys', 'Toys and trimmings'],
];
const C = [];
const add = (group, id, name, draw) => C.push({ id, name, group, draw });

// Santa's crew
add('santas', 'santa', 'Santa Claus', () => person({ hat: 'santa', beard: W, belt: 1, boots: '#33293f', hand: W, legs: RED }));
add('santas', 'mrs-claus', 'Mrs Claus', () => person({ hair: 'curly', hc: '#f2ecf5', bun: 1, glasses: '#c98b2e', skirt: 1, bodyMark: n('M104 160H136L148 214H92Z', W), headMark: '', lash: 1, front: holly(146, 58, .8), held: ['cookie', 58, 186] }));
add('santas', 'elf', 'Jingle the Elf', () => person({ hat: 'elf', coat: GRN, trim: RED, hair: 'short', hc: '#c9682e', elfEars: 1, belt: 1, boots: RED, legs: '#fff1df', neck: 'bell' }));
add('santas', 'elf-girl', 'Jangle the Elf', () => person({ hat: ['elf', RED, GRN], coat: RED, trim: GRN, hair: 'long', hc: '#5a2f25', skin: 2, elfEars: 1, skirt: 1, boots: GRN, lash: 1, held: ['gift', 56, 184, '#7a5cd6'] }));
add('santas', 'toymaker', 'Toymaker Elf', () => person({ hat: 'goggles', coat: '#4a90c2', trim: '#8a5a3c', hair: 'curly', hc: '#3a2420', skin: 3, elfEars: 1, belt: 1, boots: '#8a5a3c', held: ['hammer', 54, 180] }));
add('santas', 'baker-elf', 'Baker Elf', () => person({ hat: 'chef', coat: '#ff9fb2', trim: W, hair: 'side', hc: '#e8b64c', elfEars: 1, bodyMark: n('M98 164H142V214H98Z', W) + n(heart(120, 178, 7), RED), boots: RED, held: ['cookie', 58, 186] }));
add('santas', 'post-elf', 'Post Elf', () => person({ hat: ['cap', RED], coat: '#c93a48', trim: GOLD, hair: 'side', hc: '#2d1d1b', skin: 1, elfEars: 1, held: ['letter', 54, 184], front: l('M92 158L146 208', K, 11) + l('M92 158L146 208', '#c98b52', 5) }));
add('santas', 'baby-santa', 'Baby Santa', () => person({ hat: 'santa', coat: RED, belt: 1, boots: RED, legs: RED, fc: { s: 1.18, y: 112 }, front: n(E(120, 86, 0), W) + l('M112 88q8 -10 14 0q4 8 -4 8', '#a86a3c', 4) }));
add('santas', 'surf-santa', 'Beach Santa', () => person({ hat: 'santa', beard: W, coat: '#ffd166', trim: '#22b5c4', legs: SKIN[0], boots: '#22b5c4', bodyMark: spots([[92, 176], [150, 182], [104, 198], [140, 160]], '#ff6b8a', 7), front: g('translate(0 -4)', o('M80 98H116Q116 122 98 122Q80 122 80 98ZM124 98H160Q160 122 142 122Q124 122 124 98Z', '#2b2338', 4) + l('M116 101H124', K, 5) + l('M88 104l8 10M132 104l8 10', '#8fa7ff', 4)) }));
add('santas', 'ninja-santa', 'Ninja Santa', () => person({ hat: ['santa', '#33293f', RED], coat: '#33293f', trim: '', legs: '#33293f', boots: RED, hand: RED, bodyMark: n('M70 182H170V193H70Z', RED), headMark: n('M60 60H180V92Q120 84 60 92ZM60 120Q120 132 180 120V160H60Z', '#33293f'), fc: { mouth: 0 } }));
add('santas', 'super-santa', 'Super Santa', () => person({ hat: 'santa', beard: W, back: cape(GOLD), belt: 1, boots: GOLD, legs: '#2f56b0', coat: '#2f6fd6', trim: '', bodyMark: '', hand: W, front: f(star(120, 192, 0.1), GOLD, '', 0, 0) }));
add('santas', 'dj-santa', 'DJ Santa', () => person({ hat: 'santa', beard: W, coat: '#7a4fd0', trim: GOLD, legs: '#33293f', boots: W, front: NECK.chain() + both(f(R(52, 92, 20, 36, 10), '#33293f', '', 4)) }));
add('santas', 'space-santa', 'Space Santa', () => person({ hat: 'santa', beard: W, coat: '#eef3fb', trim: RED, legs: '#eef3fb', boots: RED, hand: RED, front: g('translate(-12 2) scale(1.1 1)', HAT.fishbowl()) + o(R(106, 188, 28, 16, 4), '#8fa7c9', 3) + spots([[113, 196], [121, 196], [129, 196]], RED, 2.6) }));
add('santas', 'green-santa', 'Father Christmas', () => person({ hat: 'wreath', beard: '#e9dfd4', coat: '#22774a', trim: '#fff1df', legs: '#22774a', hair: 'long', hc: '#e9dfd4', held: ['candle', 58, 178], bodyMark: n('M112 150H128V212H112Z', '#fff1df') }));

// Reindeer
add('deer', 'rudolph', 'Rudolph', () => deer({ nose: ['big', '#ff2f42'], neck: 'scarf', back: '', over: `<circle cx="120" cy="117" r="24" fill="#ff5a5a" opacity=".22"/>` }));
add('deer', 'dasher', 'Dasher', () => deer({ fur: '#c98a4f', neck: ['medal'], over: l('M66 82Q120 62 174 82', K, 15) + l('M66 82Q120 62 174 82', RED, 8) }));
add('deer', 'dancer', 'Dancer', () => deer({ fur: '#d9a06b', neck: ['ruff', '#ffc2d8'], fc: { lash: 1 }, front: HAT.bow('#ff7fb0') }));
add('deer', 'prancer', 'Prancer', () => deer({ fur: '#8f5a3a', belly: '#e6bf98', neck: ['tie', '#7a5cd6'], hat: ['top', '#5a3fa8', GOLD], hatT: 'translate(56 14) scale(.53)' }));
add('deer', 'vixen', 'Vixen', () => deer({ fur: '#c4683a', fc: { lash: 1 }, neck: ['scarf', '#2f9e8f'], front: g('translate(24 34) scale(.8)', holly(170, 38, 1.1)) }));
add('deer', 'comet', 'Comet', () => deer({ fur: '#6d5a86', belly: '#d9cdea', antlers: '#ffc53d', inner: '#c3a8e0', feet: '#43355e', paws: '#43355e', neck: ['scarf', '#2c3f8f', GOLD], mark: n(star(120, 76, 13), GOLD) + spots([[84, 84], [156, 88], [98, 68], [146, 68]], '#fff', 3) }));
add('deer', 'cupid', 'Cupid', () => deer({ fur: '#e39a8f', belly: '#ffe5dd', antlers: '#a35a4e', inner: '#ffc9c4', feet: '#a35a4e', paws: '#a35a4e', nose: 'heart', neck: 'bell', back: both(f('M92 164Q56 132 34 150Q36 164 48 168Q42 180 56 184Q76 190 94 182Z', W, '', 4)), mark: n(heart(120, 74, 9), RED) }));
add('deer', 'donner', 'Donner', () => deer({ fur: '#6b4531', belly: '#cfa783', antlers: '#e6c99a', feet: '#3d2520', paws: '#3d2520', neck: ['scarf', '#e0a020', K], mark: n('M126 52L104 82H118L112 104L138 74H124L132 52Z', GOLD) }));
add('deer', 'blitzen', 'Blitzen', () => deer({ fur: '#dfe6f2', belly: '#fff', antlers: '#7fa2cf', inner: '#ffc9d6', feet: '#7487a8', paws: '#7487a8', nose: ['dot', '#46587a', 117], neck: ['lights'], mark: spots([[82, 80], [100, 66], [142, 66], [160, 82]], '#fff', 6) }));
add('deer', 'baby-deer', 'Little Fawn', () => deer({ fur: '#d08c55', antlers: '', neck: ['bell', GRN], fc: { s: 1.15, y: 104 }, mark: spots([[86, 78], [102, 66], [120, 74], [140, 64], [156, 80]], '#ffeed8', 5), front: both(f(E(100, 52, 7, 11), '#7d4e2d', '', 3)) }));
add('deer', 'moose', 'Merry Moose', () => deer({ fur: '#7a5240', belly: '#c9a184', antlers: '', nose: 'none', neck: ['scarf', '#3f8f5c'], back: both(f('M96 66Q70 66 58 50Q36 58 26 38Q34 40 34 26Q44 34 48 18Q56 32 66 18Q68 36 80 40Q88 52 102 54Z', '#dcb98c', '', 5)), fc: { y: 92, mouth: 0 }, over: f(E(120, 122, 34, 23), '#c9a184', both(n(E(108, 115, 4, 5), K)), 5) + lips(131) }));

// Snow friends
add('snow', 'snowman', 'Frosty Fred', () => snowman({ hat: 'top', neck: 'scarf' }));
add('snow', 'snow-lady', 'Snow Lady', () => snowman({ hat: ['bow', '#ff6fa5'], hatT: 'translate(-24 6)', neck: ['scarf', '#ff8fb8'], lash: 1, btn: '#ff6fa5', bodyMark: '' }));
add('snow', 'snow-kid', 'Snow Kid', () => snowman({ hat: ['beanie', '#3b82c4', GOLD], hatT: 'translate(5 0) scale(.96)', neck: ['scarf', '#3b82c4', GOLD], held: ['snowball', 40, 178] }));
add('snow', 'beach-snowman', 'Melting Mel', () => snowman({ neck: ['tie', '#ff9f43'], back: n(E(120, 218, 96, 14), '#a9dcf5'), front: o('M80 90H116Q116 114 98 114Q80 114 80 90ZM124 90H160Q160 114 142 114Q124 114 124 90Z', '#2b2338', 4) + l('M116 93H124', K, 5) + l('M88 96l8 10M132 96l8 10', '#ff9fd0', 4) + l('M120 56V40', K, 9) + g('translate(120 34)', f('M-52 6Q-44 -30 0 -30Q44 -30 52 6Q34 -4 18 6Q0 -4 -18 6Q-34 -4 -52 6Z', '#ff6b6b', n('M-18 6Q-14 -20 0 -30Q14 -20 18 6Q0 -4 -18 6Z', W), 4)) }));
add('snow', 'snow-wizard', 'Snow Wizard', () => snowman({ hat: ['party', '#4b3fa0'], hatT: 'translate(-8 -2) scale(1.07)', neck: ['scarf', '#4b3fa0', GOLD], held: ['wand', 38, 172], buttons: 0, bodyMark: n(star(120, 190, 12), '#b9a8f2') }));
add('snow', 'polar-bear', 'Polar Bear', () => critter({ fur: '#f4f8fd', belly: '#fff', muz: '#e6eef8', hat: ['beanie', RED], neck: 'scarf', inner: '#ffc2cc' }));
add('snow', 'penguin', 'Penguin', () => critter({ fur: '#33405f', belly: W, ears: 'none', nose: 'beak', wings: true, mark: n('M120 84Q100 62 82 82Q68 104 86 134Q120 160 154 134Q172 104 158 82Q140 62 120 84Z', W), hat: 'santa', hatT: 'translate(26 10) scale(.78)', neck: 'none' }));
add('snow', 'penguin-chick', 'Penguin Chick', () => critter({ fur: '#9aa8bd', belly: '#e8eef6', ears: 'none', nose: 'beak', wings: true, mark: n('M120 84Q100 62 82 82Q68 104 86 134Q120 160 154 134Q172 104 158 82Q140 62 120 84Z', W) + n('M50 40H190V78Q120 66 50 78Z', '#4a5573'), hat: 'muffs', hatT: 'translate(0 0)', fc: { s: 1.1 } }));
add('snow', 'arctic-fox', 'Arctic Fox', () => critter({ fur: '#eef4fb', belly: '#fff', ears: 'fox', inner: '#c7d6ea', nose: 'dot', neck: ['scarf', '#5aa9e6'], tail: f('M150 206Q206 210 204 160Q196 130 176 146Q180 176 146 182Z', '#eef4fb') }));
add('snow', 'seal', 'Baby Seal', () => critter({ fur: '#dfe7f0', ears: 'none', nose: ['dot', '#33405f', 116], muz: '#fff', neck: ['bell', '#3b82c4'], feet: '#b7c4d6', fc: { s: 1.15 }, over: l('M92 120l-22 -3M92 127l-22 4M148 120l22 -3M148 127l22 4', '#8494ac', 3) }));
add('snow', 'walrus', 'Walrus', () => critter({ fur: '#a9785f', belly: '#cfa288', ears: 'none', muz: '', nose: 'none', hat: ['top', '#33405f', GOLD], hatT: 'translate(49 14) scale(.59)', neck: ['tie', RED], fc: { y: 94, mouth: 0 }, over: both(o('M100 128L96 162Q106 164 112 130Z', W, 4)) + f('M120 112Q92 104 84 124Q84 142 104 140Q116 138 120 130Q124 138 136 140Q156 142 156 124Q148 104 120 112Z', '#dcb49b', spots([[98, 122], [106, 130], [142, 122], [134, 130]], K, 2), 4) + f(E(120, 110, 9, 7), K, '', 2, 3) }));
add('snow', 'narwhal', 'Narwhal', () => thing({ legs: 0, noArms: 1, art: f('M150 190Q196 190 204 156Q222 168 218 140Q200 146 194 150Q180 138 176 152Q190 166 168 172Z', '#6fa9d8') + f('M112 58L128 4L136 58Z', '#ffe9b8', l('M108 48L140 34M110 34L140 20', '#e0b65c', 5), 3) + f('M44 146Q42 54 120 54Q196 54 196 146Q196 214 120 214Q44 214 44 146Z', '#7fb9e6', n(E(120, 206, 60, 44), '#eaf6ff') + spots([[72, 92], [88, 76], [164, 84]], '#5f97c6', 6)) + both(f('M58 172Q26 176 22 204Q50 208 72 192Z', '#6fa9d8', '', 4)), face: { y: 130, gap: 30, s: 1.15 }, front: g('translate(0 64)', '') }));
add('snow', 'yeti', 'Yeti', () => critter({ fur: '#a7dcf2', belly: '#e9f8ff', ears: 'none', nose: 'none', feet: '#5f8fc9', paws: '#5f8fc9', antlers: '', back: both(f('M88 72Q60 60 66 28Q90 34 104 62Z', '#f3dcae', '', 4)) + fluff(wool(120, 104, 50, 44, 14, 14), '#a7dcf2'), mark: n(E(120, 112, 42, 34), '#5f8fc9'), white: 1, fc: { my: 20 }, neck: 'none', over: M === 'idle' ? both(o('M110 126L113 136L117 128Z', '#fff', 2)) : '' }));
add('snow', 'snowflake', 'Snowflake', () => thing({ x: 56, y: 148, boots: '#5aa9e6', art: (() => { let a = ''; for (let i = 0; i < 6; i++) a += g(`rotate(${i * 60} 120 118)`, l('M120 118V26M120 50L102 34M120 50L138 34', K, 22)); for (let i = 0; i < 6; i++) a += g(`rotate(${i * 60} 120 118)`, l('M120 118V26M120 50L102 34M120 50L138 34', '#c5ecff', 13)); return a + f(star(120, 118, 54, .87, 6), '#e6f7ff'); })(), face: { y: 114, s: 1 } }));
add('snow', 'icicle', 'Icy the Icicle', () => thing({ x: 66, y: 134, boots: '#3b82c4', foot: 208, art: f('M62 44Q120 22 178 44Q176 78 166 82Q164 128 150 136Q144 184 120 212Q96 184 90 136Q76 128 74 82Q64 78 62 44Z', '#a8e0fa', n('M84 50Q82 100 100 140L108 134Q94 98 98 48Z', '#fff', .7)), face: { y: 92 } , hat: ['muffs', '#5a7de0'], hatT: 'translate(0 -14)' }));
add('snow', 'igloo', 'Iggy Igloo', () => thing({ x: 34, y: 168, boots: '#3b82c4', art: f('M30 206Q26 62 120 62Q214 62 210 206Z', '#e3f3fd', l('M30 100H210M26 142H214M84 60V100M150 60V100M56 100V142M186 100V142M36 142V206M204 142V206', '#b4d6ea', 4)) + f('M82 206V176Q84 150 120 150Q156 150 158 176V206Z', '#4b6b98', '', 4), face: { y: 112, gap: 28 }, hat: 'santa', hatT: 'translate(26 4) scale(.8)' }));

// Story folk
add('people', 'nutcracker', 'Nutcracker', () => person({ hat: 'shako', coat: RED, trim: '', legs: W, boots: '#33293f', hair: 'curly', hc: '#f7f3ea', bodyMark: l('M120 150V210', GOLD, 6) + l('M100 168H140M98 184H142M100 200H140', GOLD, 5), front: both(f('M76 152H108L104 166Q86 170 74 164Z', GOLD, '', 3)) + both(o('M120 122Q104 116 92 128Q106 132 120 127Z', '#33293f', 2)), nose: '#ff9d8a', fc: { my: 24 } }));
add('people', 'tin-soldier', 'Tin Soldier', () => person({ hat: ['shako', '#33293f', W], coat: '#2f6fd6', trim: '', legs: '#33293f', skin: 3, bodyMark: l('M90 156L152 208M150 156L88 208', W, 8) + n(E(120, 182, 9), GOLD), hand: W, boots: '#33293f' }));
add('people', 'drummer', 'Drummer Kid', () => person({ hat: ['beanie', '#8a5a3c', '#e8c48c'], hair: 'short', hc: '#2d1d1b', skin: 3, coat: '#e0903f', trim: '#8a5a3c', front: f(R(84, 172, 72, 38, 8), RED, l('M84 178L102 206L120 178L138 206L156 178', GOLD, 5), 4) + f(E(120, 174, 37, 9), W, '', 3) + l('M72 166L112 172M168 166L128 172', K, 9) + l('M72 166L112 172M168 166L128 172', '#e8c48c', 4) }));
add('people', 'angel', 'Angel', () => person({ hat: 'halo', hair: 'long', hc: '#f3c95b', coat: '#fff', trim: GOLD, skirt: 1, back: wingsBack('#e9f3ff', -6), lash: 1, boots: GOLD, held: ['star', 54, 178] }));
add('people', 'caroler', 'Caroler', () => person({ hat: ['top', '#5b3a2e', GRN], hair: 'side', hc: '#a3552c', coat: '#5b6fb5', trim: '', neck: ['scarf', RED, GOLD], front: g('translate(120 190)', PROP.book(0, 0)), boots: '#5b3a2e' }));
add('people', 'caroler-girl', 'Carol Singer', () => person({ hat: ['muffs', '#b14fd0'], hair: 'long', hc: '#241a24', skin: 1, coat: '#b14fd0', skirt: 1, lash: 1, neck: ['scarf', '#ffd1ec', '#b14fd0'], front: g('translate(120 192)', PROP.book(0, 0)) }));
add('people', 'jack-frost', 'Jack Frost', () => person({ skin: '#d3ecff', hair: 'curly', hc: '#f3fbff', coat: '#3f7fd0', trim: W, elfEars: 1, hat: ['tiara', '#aee3ff', '#fff'], held: ['wand', 50, 176, '#c5ecff'], boots: '#2c5a9c', fc: { cheek: '#7fb4ff' }, neck: ['ruff', '#eaf8ff'] }));
add('people', 'snow-queen', 'Snow Queen', () => person({ hair: 'long', hc: '#cfe3ff', hat: 'tiara', coat: '#7fc4f0', trim: W, skirt: 1, lash: 1, back: cape('#5a7de0'), neck: ['ruff'], bodyMark: spots([[96, 186], [144, 180], [120, 198], [104, 168]], '#fff', 4), boots: '#5a7de0' }));
add('people', 'sugar-plum', 'Sugar Plum Fairy', () => person({ hair: 'side', hc: '#7a3f8c', bun: 1, hat: ['tiara', '#ffd6f3', '#d05ac0'], coat: '#d678d0', trim: '#ffd6f3', skirt: 1, lash: 1, skin: 2, back: both(f('M98 166Q44 90 24 120Q22 154 60 166Q34 180 48 198Q72 202 98 182Z', '#f6d9ff', '', 5)), held: ['wand', 50, 176, '#ff9fe0'], boots: '#d05ac0' }));
add('people', 'ballerina', 'Ballerina', () => person({ hair: 'side', hc: '#2d1d1b', bun: 1, skin: 4, coat: '#ff9fc0', trim: '', lash: 1, legs: '#ffd1e0', boots: '#ff7fae', front: f('M62 194Q56 180 78 180Q120 170 162 180Q184 180 178 194Q180 206 164 200Q156 210 144 202Q132 212 120 204Q108 212 96 202Q84 210 76 200Q60 206 62 194Z', '#ffd1e0', '', 5) + g('translate(-18 -20) scale(1)', bow(138, 44, .6, '#ff5f98')) }));
add('people', 'candy-kid', 'Candy Cane Kid', () => person({ hat: ['beanie', W, RED], coat: W, trim: '', hair: 'short', hc: '#e2863c', bodyMark: stripes(RED, 11), legs: RED, boots: RED, hand: RED, held: ['cane', 52, 182] }));
add('people', 'king-gold', 'King of Gold', () => person({ hat: 'crown', beard: '#6b4531', skin: 2, coat: '#8a2f6b', trim: GOLD, back: cape('#c0418f'), held: ['gift', 54, 184, GOLD, RED] }));
add('people', 'king-frank', 'King of Incense', () => person({ hat: ['crown', '#e9eef7', '#2f9e8f'], beard: W, skin: 1, coat: '#1f7f78', trim: '#e9eef7', back: cape('#2fae9f'), held: ['candle', 56, 178] }));
add('people', 'king-myrrh', 'King of Myrrh', () => person({ hat: ['crown', GOLD, '#3b6fd6'], beard: '#241a24', skin: 4, coat: '#2f4fb0', trim: GOLD, back: cape('#4a74e0'), held: ['gift', 54, 184, '#7a5cd6', GOLD] }));
add('people', 'shepherd', 'Shepherd', () => person({ skin: 2, hc: '#3a2420', coat: '#a77b52', trim: '#e8d3ae', hood: '#e8d3ae', bodyMark: l('M96 150V210M144 150V210', '#8a6240', 5), front: l('M68 78Q120 56 172 78', K, 12) + l('M68 78Q120 56 172 78', '#c0583f', 6), held: ['cane', 50, 176] }));
add('people', 'grump', 'Mr Grump', () => critter({ fur: '#8fc63d', belly: '#b9de6b', ears: 'none', nose: ['dot', '#4f7a1c', 116], muz: '#b9de6b', hat: 'santa', hatT: 'translate(12 2) scale(.9)', coat: RED, paws: W, feet: '#33293f', back: fluff([[66, 118, 10], [62, 104, 10], [68, 132, 10], [174, 118, 10], [178, 104, 10], [172, 132, 10]], '#8fc63d'), bodyMark: n('M112 150H128V214H112Z', W), fc: { cheek: '#e6f06b' }, over: M === 'idle' ? l('M88 86L108 94M152 86L132 94', '#33141f', 6) : '' }));
add('people', 'krampus', 'Little Krampus', () => critter({ fur: '#5b3f4f', belly: '#8a6276', ears: 'side', inner: '#c98aa0', nose: ['dot', '#2b1a24', 116], antlers: '', back: both(f('M92 66Q66 50 74 14Q96 24 108 58Z', '#e6c99a', l('M70 40L104 32M74 54L108 46', '#b9925f', 4), 4)), neck: 'chain', white: 1, tail: l('M150 200Q200 206 194 166', K, 13) + l('M150 200Q200 206 194 166', '#5b3f4f', 6) + f('M194 168L182 154L196 140L208 156Z', RED, '', 3) }));
add('people', 'spirit', 'Christmas Spirit', () => thing({ legs: 0, x: 62, y: 142, glove: '#f3efff', back: `<circle cx="120" cy="122" r="104" fill="#d9ccff" opacity=".25"/>`, art: f('M58 200Q52 48 120 46Q188 48 182 200Q184 222 166 210Q152 200 142 214Q130 226 118 212Q106 200 94 214Q76 224 58 200Z', '#f3efff'), face: { y: 106, s: 1.12 }, hat: 'wreath', hatT: 'translate(0 -10)', held: ['candle', 40, 152] }));
add('people', 'grandma', 'Grandma Joy', () => person({ hair: 'curly', hc: '#cfc4dc', glasses: '#a34fb0', coat: '#c93a48', trim: GRN, skin: 1, skirt: 1, bodyMark: n('M120 158L134 178H128L140 196H100L112 178H106Z', '#3aa864') + spots([[116, 186], [126, 178]], GOLD, 3), held: ['mug', 58, 184], lash: 1 }));
add('people', 'grandpa', 'Grandpa Jolly', () => person({ hat: ['cap', '#6d7f9c'], beard: '#d7d2de', glasses: '#4a3040', coat: '#3f8f5c', trim: RED, skin: 2, held: ['mug', 58, 184] }));
add('people', 'skier', 'Skier', () => person({ hat: ['beanie', '#ff7a45', GOLD], hair: 'side', hc: '#5a2f25', coat: '#ff7a45', trim: '#33405f', legs: '#33405f', back: l('M60 224H116M124 224H180', K, 12), front: HAT.goggles() + l('M58 225H112M128 225H182', '#6cc6f5', 6), held: ['ski', 50, 194] }));
add('people', 'skater', 'Ice Skater', () => person({ skin: 2, hood: '#6cc6f5', coat: '#7a5cd6', trim: W, skirt: 1, lash: 1, legs: '#4a3a80', boots: W, headMark: n('M60 50H180V80Q120 58 60 80Z', '#6cc6f5'), neck: ['scarf', '#6cc6f5', W], front: l('M84 226H116M124 226H156', K, 5) }));
add('people', 'pirate', 'Captain Eggnog', () => person({ hat: 'pirate', beard: '#c9682e', coat: '#a32638', trim: GOLD, belt: 1, bodyMark: n('M108 150H132V210H108Z', W), held: ['mug', 58, 184] }));

// Animals
add('animals', 'santa-cat', 'Santa Paws', () => critter({ fur: '#f5a04c', ears: 'cat', nose: 'heart', hat: 'santa', neck: 'bell', mark: l('M120 52V72M104 54L108 70M136 54L132 70M62 104H78M64 116H80M178 104H162M176 116H160', '#d0762a', 6), tail: l('M152 204Q204 200 194 150', K, 22) + l('M152 204Q204 200 194 150', '#f5a04c', 14) }));
add('animals', 'black-cat', 'Tinsel the Cat', () => critter({ fur: '#4a4163', belly: '#6d6190', ears: 'cat', nose: 'heart', white: 1, neck: 'lights', tail: l('M152 204Q204 200 194 150', K, 22) + l('M152 204Q204 200 194 150', '#4a4163', 14), front: l('M74 78Q104 92 130 60Q146 50 164 74', '#2b6b45', 5) + [[84, 84, RED], [108, 82, GOLD], [130, 64, '#4db8ff'], [154, 66, '#ff7fd0']].map(a => o(E(a[0], a[1], 6, 7), a[2], 2.6)).join('') }));
add('animals', 'corgi', 'Corgi', () => critter({ fur: '#f0a04b', ears: 'fox', inner: '#ffd9b8', muz: W, mark: n('M120 48Q106 70 110 100Q92 108 84 156H156Q148 108 130 100Q134 70 120 48Z', W), neck: ['scarf', GRN], fc: { my: 23 }, over: M === 'idle' ? o('M114 133h12v8a6 6 0 0 1 -12 0Z', '#ff8fa3', 3) : '' }));
add('animals', 'husky', 'Husky', () => critter({ fur: '#6f7f9c', ears: 'cat', inner: '#d3dbe8', mark: n('M120 92Q112 74 94 78Q66 88 70 124Q80 156 120 156Q160 156 170 124Q174 88 146 78Q128 74 120 92Z', '#fff'), muz: '#fff', neck: ['bell', RED], tail: f('M150 202Q208 206 198 156Q186 140 172 156Q178 178 146 180Z', '#6f7f9c') }));
add('animals', 'puppy', 'Present Pup', () => critter({ fur: '#fff0dc', ears: 'flop', earC: '#a8673a', mark: n(E(152, 96, 26, 28), '#d79a62'), neck: 'none', front: HAT.bow(RED), coat: '#4a9fe0', bodyMark: n('M112 140H128V220H112Z', GOLD), paws: '#fff0dc', feet: '#fff0dc' }));
add('animals', 'dachshund', 'Sausage Dog', () => critter({ fur: '#8a4f30', belly: '#d99a68', ears: 'flop', earC: '#6b3a24', hat: 'elf', neck: ['scarf', RED, GRN], mark: both(n(E(98, 84, 6), '#d99a68')) }));
add('animals', 'bunny', 'Snow Bunny', () => critter({ fur: '#fff', belly: '#ffe9ef', ears: 'bunny', nose: 'heart', neck: ['scarf', '#ff8fb8'], over: M === 'idle' ? o(R(115, 131, 10, 9, 2), '#fff', 2.6) : '' }));
add('animals', 'mouse', 'Not a Creature', () => critter({ fur: '#b9b3c6', belly: '#e9e5f0', ears: 'big', nose: ['dot', '#ff7d93', 117], hat: ['party', '#4a74d0'], hatT: 'translate(56 20) scale(.53)', neck: 'none', held: ['candle', 56, 178], tail: l('M150 206Q210 214 200 172', K, 11) + l('M150 206Q210 214 200 172', '#ff9fb2', 5) }));
add('animals', 'hamster', 'Hamster', () => critter({ fur: '#f3bd74', ears: 'small', muz: W, nose: ['dot', '#ff7d93', 117], mark: both(n(E(80, 130, 26, 24), W)) + n('M112 50H128L124 84H116Z', W), held: ['cookie', 62, 190], held2: ['cookie', 178, 190], neck: ['tie', RED], fc: { gap: 25 } }));
add('animals', 'hedgehog', 'Hedgehog', () => critter({ fur: '#e8c79c', belly: '#f8e6cc', ears: 'none', nose: ['dot', K, 117], back: f(star(120, 104, 78, .8, 17), '#7a5240') + f(star(120, 170, 50, .8, 15), '#7a5240'), mark: n('M50 40H190V76Q170 66 156 82Q146 66 134 80Q120 64 106 80Q94 66 84 82Q70 66 50 76Z', '#7a5240'), neck: ['bell', RED], front: holly(150, 62, .8) }));
add('animals', 'squirrel', 'Squirrel', () => critter({ fur: '#c4683a', ears: 'cat', inner: '#f0b08c', neck: ['scarf', '#e0a020', W], tail: f('M146 208Q220 214 218 144Q214 78 172 86Q196 112 182 140Q172 170 142 176Z', '#d47c48') }));
add('animals', 'raccoon', 'Gift Bandit', () => critter({ fur: '#98a0b3', belly: '#dfe3ec', ears: 'round', inner: '#4f566b', muz: '#fff', mark: n('M120 94Q92 78 62 100V124Q92 128 112 114H128Q148 128 178 124V100Q148 78 120 94Z', '#4f566b'), white: 1, neck: 'none', held: ['gift', 54, 184, RED, W], tail: l('M150 200Q206 206 200 152', K, 30) + l('M150 200Q206 206 200 152', '#98a0b3', 21) + `<path d="M150 200Q206 206 200 152" fill="none" stroke="#4f566b" stroke-width="21" stroke-linecap="butt" stroke-dasharray="10 13"/>` }));
add('animals', 'red-fox', 'Red Fox', () => critter({ fur: '#ee7a3a', ears: 'fox', inner: '#5b2f2a', muz: W, mark: both(n('M120 132Q104 104 60 112V160H120Z', W)), feet: '#5b2f2a', paws: '#5b2f2a', neck: ['scarf', '#2f7f78', W], tail: f('M150 206Q212 210 208 156Q198 128 178 144Q180 176 146 182Z', '#ee7a3a', n(E(200, 142, 24, 22), W)) }));
add('animals', 'bear', 'Brown Bear', () => critter({ fur: '#a8673a', belly: '#e0b387', ears: 'round', inner: '#e0b387', hat: ['beanie', GRN, W], neck: ['scarf', GRN, W], held: ['mug', 56, 186] }));
add('animals', 'panda', 'Panda', () => critter({ fur: '#fff', belly: '#fff', ears: 'round', earC: '#3a3447', inner: '#5a5368', paws: '#3a3447', feet: '#3a3447', mark: both(g('rotate(24 95 106)', n(E(95, 106, 18, 22), '#3a3447'))), white: 1, fc: { cheek: '#ff9fb2' }, neck: 'scarf', bodyMark: n('M80 140H160V168Q120 176 80 168Z', '#3a3447') }));
add('animals', 'owl', 'Snowy Owl', () => critter({ fur: '#eef1f7', belly: '#fff', ears: 'cat', inner: '#cfd6e4', nose: 'beak', wings: '#d5dcea', mark: both(n(E(96, 104, 28, 28), '#fff')) + spots([[100, 66], [120, 60], [140, 66], [110, 76], [130, 76]], '#aab4c8', 3.4), white: 1, fc: { cheek: '' }, bodyMark: l('M104 176l6 6l6 -6M124 176l6 6l6 -6M112 192l6 6l6 -6', '#aab4c8', 3.6), neck: ['tie', '#3b6fd6'] }));
add('animals', 'brown-owl', 'Wise Owl', () => critter({ fur: '#a06a43', belly: '#e8c79c', ears: 'cat', inner: '#e8c79c', nose: 'beak', wings: '#86532f', mark: both(n(E(96, 104, 27, 27), '#f3dfc0')), white: 1, fc: { cheek: '', glasses: GOLD }, neck: 'none', hat: 'santa' }));
add('animals', 'robin', 'Robin', () => critter({ fur: '#a47350', belly: '#ff6a3d', ears: 'none', nose: 'beak', wings: '#855636', mark: n(E(120, 134, 46, 44), '#ff6a3d'), neck: 'none', hat: 'santa', fc: { cheek: '#ffd0a8' }, front: '' }));
add('animals', 'dove', 'Peace Dove', () => critter({ fur: '#fff', belly: '#fff', ears: 'none', nose: 'beak', wings: '#e9eefb', neck: 'none', mark: '', hat: 'halo', hatT: 'translate(0 4)', held: '', front: g('translate(148 134) rotate(20)', l('M0 0Q18 6 34 0', '#2b6b45', 4) + o(E(12, -4, 7, 4), '#3aa864', 2.6) + o(E(24, 9, 7, 4), '#3aa864', 2.6) + o(E(32, -4, 7, 4), '#3aa864', 2.6)) }));
add('animals', 'partridge', 'Partridge', () => critter({ fur: '#c79a6b', belly: '#f3dfc0', ears: 'none', nose: 'beak', wings: '#a5774c', mark: n('M60 96Q90 72 120 92Q150 72 180 96V80Q120 30 60 80Z', '#8a5a3c'), neck: 'none', bodyMark: l('M92 176H148M88 190H152M92 204H148', '#c79a6b', 4), back: l('M120 60Q118 30 134 22', K, 8), front: g('translate(132 30)', f('M4 -22Q14 -20 12 -8Q24 4 14 16Q2 24 -8 14Q-16 2 -4 -8Q-4 -18 4 -22Z', '#c9d94a', '', 4) + o('M6 -22Q14 -36 26 -30Q20 -18 6 -22Z', GRN, 3)) }));
add('animals', 'goose', 'Goose a-Laying', () => critter({ fur: '#fff', belly: '#fff', ears: 'none', nose: 'bill', wings: '#eef1f7', neck: ['scarf', '#4a9fe0', W], front: HAT.bow('#4a9fe0') }));
add('animals', 'turkey', 'Runaway Turkey', () => critter({ fur: '#a8673a', belly: '#d79a62', ears: 'none', nose: 'beak', wings: '#7f4a2a', back: [-62, -40, -16, 16, 40, 62].map((a, i) => g(`rotate(${a} 120 150)`, f(E(120, 76, 19, 42), [RED, '#ffb62e', '#2f9e8f', '#ff7a45', GOLD, '#c0418f'][i], '', 5))).join(''), over: o('M130 126Q142 134 136 148Q126 146 128 130Z', RED, 3), neck: 'none' }));
add('animals', 'duck', 'Mr Quackers', () => critter({ fur: '#ffd84d', belly: '#ffe88a', ears: 'none', nose: ['bill', '#ff8a2b'], wings: true, hat: 'santa', hatT: 'translate(30 6) scale(.75)', neck: 'none', feet: '#ff8a2b' }));
add('animals', 'sheep', 'Woolly Sheep', () => critter({ fur: '#5a4a5c', belly: '', ears: 'side', earC: '#5a4a5c', inner: '#c99aa8', white: 1, muz: '', nose: ['heart', '#ff9fb2'], tail: fluff(wool(120, 182, 36, 28, 10, 15), '#fdf7ee'), coat: '#fdf7ee', paws: '#5a4a5c', feet: '#5a4a5c', front: fluff([[84, 72, 15], [104, 60, 17], [128, 58, 17], [150, 68, 16], [118, 72, 16]], '#fdf7ee'), neck: 'bell' }));
add('animals', 'goat', 'Billy Goat', () => critter({ fur: '#ece4da', ears: 'side', nose: 'heart', back: both(f('M98 66Q78 54 78 20Q98 30 110 58Z', '#b9a184', '', 4)), over: f('M108 144Q120 180 132 144Z', '#cfc2b2', '', 3), neck: 'bell' }));
add('animals', 'donkey', 'Little Donkey', () => critter({ fur: '#9298a8', ears: 'bunny', inner: '#e6c9cf', muz: '#e6e4ea', nose: 'none', over: both(n(E(112, 120, 3, 4), K)), front: f('M106 66Q104 42 120 34Q138 42 134 68Q120 78 106 66Z', '#4f566b', '', 4), neck: ['lights'] }));
add('animals', 'cow', 'Moo-rry Christmas', () => critter({ fur: '#fff', ears: 'side', inner: '#ffc2cc', muz: '', nose: 'snout', mark: n(E(80, 84, 30, 26), '#4a3a44') + n(E(170, 136, 22, 24), '#4a3a44'), bodyMark: n(E(150, 200, 18), '#4a3a44'), back: both(f('M96 66Q80 56 82 36Q100 42 108 60Z', '#f3dcae', '', 3)), neck: 'bell', fc: { my: 34, y: 100, white: 1 }, feet: '#4a3a44' }));
add('animals', 'pig', 'Pig in a Blanket', () => critter({ fur: '#ffb3c4', belly: '#ffd3dd', ears: 'cat', inner: '#ff8fa8', nose: ['snout', '#ff8fa8'], muz: '', fc: { my: 34, y: 100 }, coat: '#c0583f', bodyMark: l('M70 170Q120 186 170 170M70 192Q120 208 170 192', '#ffe0c7', 7), paws: '#ffb3c4', feet: '#ff8fa8', neck: ['scarf', '#c0583f', '#ffe0c7'] }));
add('animals', 'camel', 'Desert Camel', () => critter({ fur: '#dda968', belly: '#f3d9ae', ears: 'small', muz: '#f3d9ae', fc: { lash: 1 }, nose: 'none', over: both(n(E(113, 119, 3, 4), K)), tail: f('M130 200Q136 130 172 132Q214 136 206 186Q200 206 170 204Z', '#dda968') + f('M150 150Q172 116 200 146Q206 158 208 170Q180 160 150 172Z', '#c0418f', l('M150 162Q180 146 206 160', GOLD, 4), 4), front: f('M100 62Q104 40 120 46Q138 38 140 62Q120 74 100 62Z', '#a87437', '', 4), neck: ['bell', '#c0418f'] }));
add('animals', 'llama', 'Fa-la-la Llama', () => critter({ fur: '#fdf2e0', belly: '#fff', ears: 'bunny', inner: '#f3c4b8', fc: { lash: 1 }, nose: 'heart', front: fluff([[100, 64, 13], [120, 56, 15], [140, 64, 13]], '#fdf2e0'), neck: ['ruff', '#ff8fb8'], coat: '#fdf2e0', bodyMark: n('M70 176H170V192H70Z', RED) + l('M84 184l8 -6l8 6l8 -6l8 6l8 -6l8 6l8 -6l8 6', GOLD, 4) }));

// Tropical pals
add('jungle', 'tiger', 'Malayan Tiger', () => critter({ fur: '#ff9a3c', ears: 'round', inner: W, muz: W, nose: 'heart', hat: 'santa', neck: 'none', mark: l('M120 54V76M104 58L110 76M136 58L130 76M60 96L80 102M62 114L80 114M180 96L160 102M178 114L160 114', K, 7), bodyMark: l('M78 176L94 180M162 176L146 180M78 194L92 196M162 194L148 196', K, 6), tail: l('M152 204Q204 200 194 150', K, 22) + l('M152 204Q204 200 194 150', '#ff9a3c', 14) + `<path d="M152 204Q204 200 194 150" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="butt" stroke-dasharray="6 14"/>` }));
add('jungle', 'orangutan', 'Orangutan', () => critter({ fur: '#d9622b', belly: '#e88a50', ears: 'none', nose: 'none', mark: n('M120 82Q98 64 82 86Q74 112 88 138Q120 158 152 138Q166 112 158 86Q142 64 120 82Z', '#f0c09a'), muz: '#f7d5b5', back: fluff([[70, 82, 13], [66, 104, 13], [72, 126, 13], [170, 82, 13], [174, 104, 13], [168, 126, 13], [100, 60, 13], [120, 54, 14], [140, 60, 13]], '#d9622b'), over: both(n(E(115, 119, 2.6, 3.4), K)), neck: ['lights'], paws: '#f0c09a', feet: '#f0c09a' }));
add('jungle', 'tapir', 'Malayan Tapir', () => critter({ fur: '#3f3a4b', belly: '', ears: 'round', inner: W, muz: '', nose: 'none', white: 1, coat: '#f3f0f6', paws: '#3f3a4b', feet: '#3f3a4b', over: f('M100 112Q120 98 140 112Q146 140 130 148Q120 152 110 148Q94 140 100 112Z', '#5a5368', both(n(E(114, 140, 3, 4), K)), 4), fc: { mouth: 0, y: 98 }, neck: ['scarf', RED] }));
add('jungle', 'hornbill', 'Hornbill', () => critter({ fur: '#33303f', belly: W, ears: 'none', nose: 'none', wings: true, white: 1, fc: { mouth: 0, y: 100 }, neck: 'none', over: f('M92 74Q96 42 140 46Q170 52 160 70Q140 62 120 84Z', '#ff6b35', n('M130 40H176V80H140Z', GOLD), 4) + f('M100 116Q120 98 140 116Q138 156 112 164Q116 140 100 116Z', '#ffc53d', '', 4), feet: '#8a8398' }));
add('jungle', 'sun-bear', 'Sun Bear', () => critter({ fur: '#3f3340', belly: '', ears: 'small', muz: '#e6b27a', bodyMark: n('M88 156Q120 206 152 156Q146 146 140 156Q120 184 100 156Q94 146 88 156Z', GOLD), white: 1, neck: 'none', hat: ['beanie', '#ff7a45', GOLD] }));
add('jungle', 'monkey', 'Cheeky Monkey', () => critter({ fur: '#8a5a3c', belly: '#e8bf95', ears: 'none', back: both(f(E(62, 106, 20), '#8a5a3c', '', 4) + n(E(62, 107, 11), '#e8bf95')), mark: n('M120 84Q100 66 84 86Q74 112 90 138Q120 158 150 138Q166 112 156 86Q140 66 120 84Z', '#e8bf95'), nose: ['dot', '#5b3626', 117], hat: ['party', GRN], hatT: 'translate(56 20) scale(.53)', tail: l('M152 204Q214 206 200 160Q190 142 180 156', K, 15) + l('M152 204Q214 206 200 160Q190 142 180 156', '#8a5a3c', 8), neck: ['tie', RED] }));
add('jungle', 'elephant', 'Elephant', () => critter({ fur: '#9fb4cf', belly: '#c9d8ea', ears: 'none', back: both(f('M82 78Q34 46 24 98Q30 146 76 138Z', '#9fb4cf', n(E(54, 104, 18, 26), '#ffc2cc'), 6)), muz: '', nose: 'none', fc: { mouth: 0, y: 98 }, over: f('M106 112Q120 104 134 112Q134 146 146 152Q158 156 158 144Q168 146 166 158Q156 172 138 166Q108 156 106 112Z', '#b1c5de', l('M108 124H130M110 136H132', '#8199b8', 3), 4), hat: 'santa', hatT: 'translate(52 6) scale(.58)', neck: 'none' }));
add('jungle', 'crocodile', 'Croc-in-a-Box', () => critter({ fur: '#5fb85a', belly: '#d9efa0', ears: 'none', nose: 'none', muz: '', back: both(f(E(94, 62, 17), '#5fb85a', '', 4)), fc: { y: 84, mouth: 0, white: 1 }, over: f('M66 124Q64 106 90 108H150Q176 106 174 124Q174 146 150 146H90Q66 146 66 124Z', '#79cc6f', both(n(E(106, 116, 3.4, 4.4), K)), 5) + l('M74 130Q120 142 166 130', K, 3.6) + [88, 106, 124, 142].map(x => o(`M${x} 133l5 10l6 -9Z`, '#fff', 2.4)).join(''), neck: ['tie', RED] }));
add('jungle', 'dino', 'Tree Rex', () => critter({ fur: '#4fc08a', belly: '#d8f5c4', ears: 'none', nose: 'none', back: [[-58], [-34], [-10], [14], [38], [62]].map((a, i) => g(`rotate(${a[0]} 120 106)`, f('M108 58L120 34L132 58Z', i % 2 ? GOLD : RED, '', 3))).join(''), muz: '#8fe0b4', over: both(n(E(113, 119, 2.6, 3.4), K)), neck: 'lights', tail: f('M146 208Q206 222 216 178Q186 190 150 172Z', '#4fc08a') }));
add('jungle', 'dragon', 'Festive Dragon', () => critter({ fur: '#e0454f', belly: '#ffd98a', ears: 'side', inner: '#ffb3a0', nose: 'none', muz: '#f27a72', antlers: GOLD, back: wingsBack('#ff9f43', 6), over: both(n(E(113, 119, 3, 4), K) + l('M94 122Q74 118 62 130', K, 7) + l('M94 122Q74 118 62 130', GOLD, 3)), neck: 'bell' }));
add('jungle', 'unicorn', 'Unicorn', () => critter({ fur: '#fff', belly: '#f6ecff', ears: 'cat', nose: ['heart', '#d678d0'], fc: { lash: 1 }, feet: '#c9a5f0', paws: '#c9a5f0', back: f('M150 62Q200 70 186 120Q200 140 180 164Q160 160 160 130Z', '#ff9fd0', '', 5), front: f('M110 58L120 8L130 58Z', GOLD, l('M106 46L134 34M108 32L132 20', '#fff1b8', 4), 3) + f('M112 62Q84 50 66 82Q84 74 96 84Q104 70 112 62Z', '#8fd0ff', '', 3) + f('M128 62Q156 50 174 82Q156 74 144 84Q136 70 128 62Z', '#ff9fd0', '', 3), neck: ['wreath'] }));
add('jungle', 'frog', 'Frosty Frog', () => critter({ fur: '#7ccf52', belly: '#e6f7b8', ears: 'none', nose: 'none', muz: '', back: both(f(E(92, 66, 22), '#7ccf52', '', 5)), fc: { y: 68, gap: 28, mouth: 0, white: 1, cheek: '' }, over: both(n(E(78, 116, 10, 7), '#ff8fa3', .7)) + (M === 'happy' ? o('M84 110Q120 122 156 110Q150 142 120 142Q90 142 84 110Z', '#a3223c', 4) : M === 'sad' ? l('M92 128Q120 108 148 128', K, 5) : l('M86 112Q120 138 154 112', K, 5)), neck: 'scarf' }));
add('jungle', 'sloth', 'Silent Night Sloth', () => critter({ fur: '#a99078', belly: '#d9c6ae', ears: 'none', muz: '', nose: ['dot', '#4a332a', 114], mark: n(E(120, 110, 46, 38), '#f0e2cc') + both(g('rotate(20 92 108)', n(E(90, 108, 20, 11), '#7a5f4c'))), white: 0, fc: { my: 20, cheek: '#ff9fb2' }, hat: ['santa', '#4a74d0'], neck: 'none' }));
add('jungle', 'koala', 'Koala', () => critter({ fur: '#a9b2c2', belly: '#e6e9ef', ears: 'big', inner: '#f3d3dc', muz: '', nose: 'none', over: f(E(120, 114, 12, 16), '#4a4a5c', '', 4) + shine(116, 106, 3.5, 2.4), fc: { my: 30, gap: 27 }, neck: ['scarf', '#7a5cd6'] }));
add('jungle', 'capybara', 'Chill Capybara', () => critter({ fur: '#b07f50', belly: '#d2a677', ears: 'small', muz: '', nose: 'none', over: f(E(120, 122, 27, 21), '#96673e', both(n(E(111, 113, 4, 5), K)), 4) + lips(128, 8), fc: { y: 94, my: 0, mouth: 0 }, front: f(E(120, 46, 17, 15), '#ff9a2e', '', 4) + o('M120 32Q126 20 138 22Q134 34 120 32Z', GRN, 3), neck: 'none', held: ['mug', 56, 186] }));
add('jungle', 'axolotl', 'Axolotl', () => critter({ fur: '#ffb3cc', belly: '#ffe0ea', ears: 'none', nose: 'none', muz: '', back: both([[-24, 74], [0, 96], [24, 118]].map(a => g(`rotate(${-a[0]} 70 ${a[1]})`, f(`M80 ${a[1] - 9}Q44 ${a[1] - 16} 28 ${a[1]}Q44 ${a[1] + 10} 80 ${a[1] + 9}Z`, '#ff6f9f', '', 3))).join('')), fc: { gap: 30, my: 12 }, neck: ['wreath'] }));
add('jungle', 'shark', 'Santa Jaws', () => critter({ fur: '#6f9bc4', belly: '#fff', ears: 'none', nose: 'none', muz: '', mark: n(E(120, 146, 50, 36), '#fff'), back: f('M104 62Q108 24 146 14Q136 40 150 64Z', '#6f9bc4', '', 5), fc: { mouth: 0, y: 96 }, over: o('M88 122Q120 134 152 122Q146 148 120 148Q94 148 88 122Z', '#a3223c', 4) + n('M93 126L100 137L107 128L114 139L121 129L128 139L134 128L141 137L147 126Q120 134 93 126Z', '#fff'), neck: ['scarf', RED], tail: f('M146 208Q190 216 198 176L212 196L226 184Q222 224 150 220Z', '#6f9bc4'), hat: 'santa', hatT: 'translate(8 26) scale(.56)' }));
add('jungle', 'octopus', 'Octo-claus', () => thing({ legs: 0, noArms: 1, x: 60, art: [-1, 1].map(k => [18, 46, 72].map((d, i) => { const x = 120 + k * d, e = 120 + k * (d + 14 + i * 6), yy = M === 'happy' && i === 2 ? 118 : 214 - i * 10; return l(`M${x} 158Q${x + k * 4} 200 ${e} ${yy}`, K, 27) + l(`M${x} 158Q${x + k * 4} 200 ${e} ${yy}`, '#b07fe0', 18); }).join('')).join('') + f('M46 116Q44 50 120 50Q196 50 194 116Q196 178 120 178Q44 178 46 116Z', '#b07fe0', spots([[70, 84], [84, 70], [168, 80]], '#cfa9f2', 7)), face: { y: 118, gap: 28, s: 1.15 }, hat: 'santa', hatT: 'translate(30 0) scale(.76)' }));
add('jungle', 'palm', 'Palmy the Palm', () => thing({ x: 72, y: 154, boots: '#ff7a45', art: f('M98 212Q104 150 96 100H144Q136 150 142 212Z', '#d79a62', l('M90 178H150M90 196H150', '#b0743f', 4)) + [[-78], [-44], [44], [78], [0]].map(a => g(`rotate(${a[0]} 120 84)`, f('M120 92Q92 58 120 8Q148 58 120 92Z', '#3aa864', l('M120 24V84', '#23804a', 4), 5))).join('') + f(R(82, 82, 76, 76, 34), '#d79a62') + [[74, 44, RED], [166, 44, GOLD], [120, 46, '#4db8ff'], [50, 74, '#ff7fd0'], [190, 74, RED]].map(a => o(E(a[0], a[1], 7), a[2], 3)).join('') + f(star(120, 12, 15), GOLD, '', 3), face: { y: 116, gap: 20 } }));
add('jungle', 'durian', 'Durian King', () => thing({ x: 46, y: 152, boots: '#8a5a3c', art: f('M112 44V28H130V44Z', '#8a5a3c', '', 3) + f(star(120, 126, 88, .84, 19), '#a8b93c') + spots([[84, 78], [120, 66], [156, 78], [66, 112], [176, 112], [72, 150], [168, 150], [92, 184], [148, 184], [120, 192]], '#d3dc6a', 6), face: { y: 124, s: 1.15, gap: 25 }, hat: 'crown', hatT: 'translate(42 -4) scale(.65)' }));

// Treats
const ginger = (x, extra = {}) => thing({ x: 72, y: 160, legs: 0, noArms: 1, art: (() => { const u = M === 'happy', c = '#c98146'; const arm = l(u ? 'M92 166L48 138' : 'M92 166L52 180', K, 36) + l(u ? 'M92 166L48 138' : 'M92 166L52 180', c, 27) + l(u ? 'M54 134L46 150' : 'M50 170L58 188', W, 4.5); const leg = l('M100 192L88 210', K, 38) + l('M100 192L88 210', c, 29) + l('M78 200L98 210', W, 4.5); return both(arm + leg) + n(R(88, 146, 64, 58, 20), c) + f(E(120, 98, 56, 50), c, '', 7) + n(R(90, 146, 60, 56, 20), c); })() + x, face: { y: 100 }, ...extra });
add('treats', 'gingerbread', 'Gingerbread Man', () => ginger([164, 180, 196].map((y, i) => o(E(120, y, 5.5), [RED, GRN, GOLD][i], 3)).join('') + l('M72 78q8 -10 16 -4q6 -12 18 -6q8 -10 18 -2q10 -8 18 2q12 -4 16 8q8 0 10 8', W, 5), { front: NECK.tie() }));
add('treats', 'gingerbread-girl', 'Gingerbread Girl', () => ginger(f('M90 162Q120 152 150 162L166 196Q120 212 74 196Z', '#ff8fb8', l('M76 190Q120 206 164 190', W, 5), 4), { front: HAT.bow('#ff5f98'), face: { y: 100, lash: 1 } }));
add('treats', 'gingerbread-house', 'Gingerbread House', () => thing({ x: 46, y: 168, boots: GRN, art: o('M120 44L186 110H54Z', '#c98146') + f(R(46, 104, 148, 106, 6), '#c98146') + n('M120 52L178 114H62Z', '#c98146') + f(R(150, 34, 22, 46, 4), '#c98146', '', 3) + f('M120 26L212 112Q212 126 196 122L120 56L44 122Q28 126 28 112Z', W, '', 5) + [[70, 88, RED], [96, 62, GRN], [146, 62, GOLD], [172, 88, '#ff7fd0'], [120, 42, RED]].map(a => o(E(a[0], a[1], 7), a[2], 3)).join('') + f('M102 210V184Q104 170 120 170Q136 170 138 184V210Z', RED, '', 3) + o(E(130, 192, 3), GOLD, 2), face: { y: 130, s: 1.05 } }));
add('treats', 'candy-cane', 'Candy Cane', () => { const d = 'M108 214V92Q108 44 146 44Q184 44 184 86'; return thing({ legs: 0, x: 74, y: 158, art: l(d, K, 57) + l(d, W, 48) + `<path d="${d}" fill="none" stroke="${RED}" stroke-width="48" stroke-linecap="butt" stroke-dasharray="19 25"/>` + l('M92 200V94Q92 32 142 28', '#fff', 5).replace('/>', ' opacity=".55"/>') + f(E(108, 128, 34, 32), W, '', 4), face: { x: 108, y: 124, gap: 16, s: .82 }, front: g('translate(-12 12)', bow(120, 158, 1, GRN)) }); });
add('treats', 'pudding', 'Christmas Pudding', () => thing({ x: 42, y: 150, boots: GRN, art: f(E(120, 134, 82, 76), '#7a4530', spots([[66, 150], [90, 184], [150, 186], [176, 150], [120, 198]], '#4a2420', 6)) + f('M42 112Q46 54 120 54Q194 54 198 112Q194 134 180 122Q172 108 162 124Q150 142 138 124Q126 108 112 126Q98 142 88 122Q76 108 66 124Q46 134 42 112Z', '#fff4dc', '', 6) + holly(120, 54, 1.25), face: { y: 148, s: 1.1, white: 1, my: 19 } }));
add('treats', 'mince-pie', 'Mince Pie', () => thing({ x: 36, y: 156, boots: RED, art: f('M44 130L62 206Q120 220 178 206L196 130Z', '#c0c8d6', l('M66 130L78 210M92 130L98 214M120 130V214M148 130L142 214M174 130L162 210', '#93a0b5', 4)) + f('M32 122q0 -14 14 -14q2 -44 74 -44q72 0 74 44q14 0 14 14q0 14 -14 14q-6 10 -18 4q-8 10 -20 2q-10 10 -22 0q-12 10 -24 0q-12 10 -24 0q-10 8 -20 -2q-12 6 -20 -4q-14 0 -14 -14Z', '#edbb70', '') + n(star(120, 84, 17), '#a8602c'), face: { y: 122, s: .92, my: 14 } }));
add('treats', 'cocoa', 'Hot Cocoa', () => thing({ x: 48, y: 158, boots: '#5b3626', art: l('M180 116Q222 112 218 148Q212 182 176 176', K, 25) + l('M180 116Q222 112 218 148Q212 182 176 176', RED, 16) + f('M52 84H188L180 192Q178 210 160 210H80Q62 210 60 192Z', RED, l('M52 104H190M56 186H184', W, 6)) + f(E(120, 84, 68, 16), '#6b3b24', '', 3) + fluff([[84, 74, 13], [108, 66, 15], [134, 68, 14], [156, 76, 12]], W) + (l('M100 44q-8 -10 0 -18q8 -8 0 -16M138 44q-8 -10 0 -18q8 -8 0 -16', '#fff', 6)), face: { y: 140, s: 1.1 } }));
add('treats', 'eggnog', 'Eggy Nog', () => thing({ x: 60, y: 146, boots: GRN, art: f('M66 70H174L164 176Q160 210 120 210Q80 210 76 176Z', '#ffe9b0', n('M56 60H190V88H56Z', W)) + l('M150 74L170 18', K, 14) + l('M150 74L170 18', W, 7) + `<path d="M150 74L170 18" stroke="${RED}" stroke-width="7" stroke-linecap="butt" stroke-dasharray="8 8"/>` + f(E(120, 72, 56, 13), W, spots([[98, 72], [116, 68], [130, 76], [142, 70]], '#b9793f', 2.4), 3), face: { y: 128 }, front: holly(88, 72, .9) }));
add('treats', 'star-cookie', 'Star Cookie', () => thing({ x: 58, y: 156, boots: RED, foot: 204, art: f(star(120, 126, 96, .62), '#edbb70') + g('translate(120 126) scale(.8) translate(-120 -126)', f(star(120, 126, 96, .62), '#ff9fc0', [[120, 56, 20], [66, 106, -30], [172, 108, 50], [92, 176, 10], [150, 178, 70], [98, 86, 60], [144, 88, -20]].map((a, i) => g(`rotate(${a[2]} ${a[0]} ${a[1]})`, n(R(a[0] - 7, a[1] - 2.5, 14, 5, 2.5), [W, GOLD, '#8fe0ff'][i % 3]))).join(''))), face: { y: 124 } }));
add('treats', 'cupcake', 'Cupcake', () => thing({ x: 44, y: 166, boots: '#ff5f98', art: f('M56 126H184L168 210H72Z', '#4fb8c9', l('M80 126L88 210M104 126L107 210M136 126L133 210M160 126L152 210', '#2f93a5', 4)) + f('M42 126Q36 98 66 94Q62 66 92 64Q98 34 124 34Q152 36 150 64Q180 66 176 94Q204 98 198 126Q180 142 162 130Q142 144 120 132Q98 144 78 130Q58 142 42 126Z', '#ffb3d0', [[86, 82, 30], [126, 54, -40], [160, 84, 60], [70, 114, 10], [106, 74, 80], [150, 116, -20]].map((a, i) => g(`rotate(${a[2]} ${a[0]} ${a[1]})`, n(R(a[0] - 7, a[1] - 2.5, 14, 5, 2.5), [RED, GRN, W][i % 3]))).join('')) + f(E(126, 30, 13), RED, '', 4) + shine(122, 25, 4, 2.6), face: { y: 104 } }));
add('treats', 'lollipop', 'Peppermint Pop', () => thing({ x: 60, y: 124, legs: 0, art: l('M120 160V222', K, 18) + l('M120 160V222', W, 10) + f(E(120, 100, 76), W, Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60} 120 100)`, n('M120 100Q150 70 128 18H176Q176 74 120 100Z', RED))).join('')) + f(E(120, 100, 44, 40), W, '', 5), face: { y: 98, gap: 19, s: .95 }, front: g('translate(0 26)', bow(120, 162, 1.2, GRN)) }));
add('treats', 'marshmallow', 'Marsh Mallow', () => thing({ x: 52, y: 154, boots: '#8a5a3c', art: f(R(52, 66, 136, 146, 42), '#fff') + f(E(120, 82, 60, 20), '#fff3f6', '', 3), face: { y: 134, s: 1.15 }, hat: ['beanie', '#ff8fb8', W], hatT: 'translate(12 -6) scale(.9)', front: g('translate(0 24)', NECK.tie('#ff8fb8')) }));
add('treats', 'yule-log', 'Yule Log', () => thing({ x: 30, y: 164, boots: GRN, art: f('M60 88H176Q210 88 210 144Q210 206 176 206H60Z', '#6b3b24', l('M130 104H190M140 124H204M134 190H190', '#8a5236', 5)) + f(E(78, 147, 54, 60), '#e8b57c', l('M78 147q8 -8 12 2q2 16 -14 16q-20 -2 -18 -24q6 -22 30 -18q24 8 20 34q-8 28 -36 24', '#8a5236', 0.1)) + l(E(78, 147, 42, 47), '#8a5236', 5) + f('M58 92Q70 70 118 74Q180 66 198 96Q190 112 176 100Q160 116 146 100Q128 112 114 98Q98 104 84 94Q66 100 58 92Z', W, '', 4) + holly(150, 76, 1.1), face: { x: 78, y: 142, gap: 18, s: .95 } }));
add('treats', 'fruitcake', 'Fruitcake', () => thing({ x: 40, y: 166, boots: GOLD, art: f('M44 112H196V194Q196 210 180 210H60Q44 210 44 194Z', '#a8602c', [[64, 132, RED], [176, 134, GRN], [62, 176, GOLD], [178, 178, RED], [92, 196, GRN], [146, 198, GOLD]].map(a => n(R(a[0] - 7, a[1] - 6, 14, 12, 4), a[2])).join('')) + f('M38 108Q38 78 66 78H174Q202 78 202 108Q202 130 188 126Q178 114 168 128Q156 142 146 126Q134 112 122 126Q110 140 98 126Q86 114 74 128Q60 140 52 124Q38 126 38 108Z', W, '', 6) + [88, 120, 152].map((x, i) => f(E(x, 74, 11), [RED, GRN, RED][i], '', 4)).join(''), face: { y: 158, s: 1.05 } }));
add('treats', 'orange', 'Little Orange', () => thing({ x: 44, y: 150, boots: GRN, art: f(E(120, 132, 80, 76), '#ff9a2e', spots([[70, 108], [82, 176], [166, 170], [174, 116], [146, 190]], '#ffbf73', 3.4)) + l('M120 62V48', K, 12) + f('M122 58Q136 22 178 30Q170 66 122 58Z', GRN, l('M126 56Q146 44 168 36', '#1f7a43', 3), 4), face: { y: 134, s: 1.15 } }));
add('treats', 'milk', 'Milk for Santa', () => thing({ x: 60, y: 150, boots: '#4a9fe0', art: f('M66 92L88 48H152L174 92V210H66Z', '#eef6ff', n('M60 166H180V214H60Z', '#4a9fe0') + n('M60 166q10 -14 20 0t20 0t20 0t20 0t20 0t20 0v10H60Z', '#4a9fe0')) + l('M66 92H174', K, 4) + f(R(84, 34, 72, 20, 5), '#4a9fe0', '', 3), face: { y: 124 }, held: ['cookie', 46, 170] }));
add('treats', 'boba', 'Bubble Tea', () => thing({ x: 60, y: 154, boots: '#5b3626', art: l('M132 72L146 10', K, 20) + l('M132 72L146 10', '#ff7fa0', 12) + f('M64 84H176L162 200Q160 210 150 210H90Q80 210 78 200Z', '#e3ae78', n('M50 80H190V102H50Z', '#f7dcb8') + spots([[92, 200], [108, 192], [124, 202], [140, 192], [152, 202], [100, 184], [134, 180]], '#43202f', 7)) + f('M60 84Q64 50 120 50Q176 50 180 84Z', '#fff', '', 4) + f(R(54, 78, 132, 14, 7), RED, '', 3), face: { y: 136 } }));

// Toys and trimmings
add('toys', 'tree', 'Christmas Tree', () => thing({ x: 58, y: 160, boots: '#8a5a3c', art: f(R(104, 190, 32, 26, 4), '#8a5a3c', '', 3) + f('M120 22Q136 56 164 76Q156 84 146 82Q160 116 188 134Q178 144 166 140Q182 172 204 188Q168 208 120 206Q72 208 36 188Q58 172 74 140Q62 144 52 134Q80 116 94 82Q84 84 76 76Q104 56 120 22Z', '#33a35f') + l('M86 100Q120 122 158 100M60 182Q120 212 182 180', GOLD, 5) + [[78, 158, RED], [164, 156, '#4db8ff'], [120, 190, '#ff7fd0'], [120, 74, RED], [64, 184, GOLD], [178, 184, RED]].map(a => o(E(a[0], a[1], 7), a[2], 3)).join('') + f(star(120, 26, 22), GOLD, '', 4), face: { y: 138 } }));
add('toys', 'gift', 'Mystery Gift', () => thing({ x: 44, y: 160, boots: GOLD, art: f(R(50, 92, 140, 118, 8), '#4a9fe0', n('M110 80H130V214H110Z', GOLD, .9)) + f(R(40, 74, 160, 32, 8), '#5fb2f0', n('M110 70H130V110H110Z', GOLD)) + bow(120, 62, 1.9, GOLD) + n(E(120, 154, 50, 38), '#4a9fe0'), face: { y: 150, s: 1.1 } }));
add('toys', 'gift-stack', 'Triple Present', () => thing({ x: 40, y: 178, boots: RED, art: f(R(44, 142, 152, 68, 6), RED, n('M60 130H76V214H60ZM164 130H180V214H164Z', W)) + f(R(62, 76, 116, 68, 6), GRN, spots([[76, 90], [164, 90], [76, 130], [164, 130], [96, 82], [144, 82]], GOLD, 5)) + f(R(84, 32, 72, 46, 6), '#7a5cd6', n('M112 26H128V80H112Z', '#ffd6f3')) + bow(120, 26, .95, '#ffd6f3'), face: { y: 170, s: 1.05 } }));
add('toys', 'bauble', 'Shiny Bauble', () => thing({ x: 44, y: 148, boots: GOLD, art: l('M120 38Q108 14 122 10Q138 12 128 28', K, 5) + f(R(102, 36, 36, 26, 5), GOLD, l('M110 36V62M120 36V62M130 36V62', '#c98b2e', 3), 3) + f(E(120, 134, 78), '#d6336c', l('M36 176q14 -14 28 0t28 0t28 0t28 0t28 0t28 0', GOLD, 7)) + shine(78, 92, 15, 8), face: { y: 134, s: 1.15 } }));
add('toys', 'star', 'Tree-Top Star', () => thing({ x: 58, y: 156, foot: 204, art: f(star(120, 122, 100, .6), GOLD) + shine(108, 62, 10, 4, -65), face: { y: 122, s: 1.12 } }));
add('toys', 'jingle-bell', 'Jingle Bell', () => thing({ x: 44, y: 150, art: f(E(120, 136, 78, 74), GOLD, n('M112 180h16v40h-16Z', K)) + l('M46 172Q120 192 194 172', K, 5) + o(E(120, 180, 11), K, 3) + bow(120, 58, 1.7, RED) + shine(80, 98, 14, 7), face: { y: 128, s: 1.12 } }));
add('toys', 'stocking', 'Stuffed Stocking', () => thing({ legs: 0, x: 70, y: 142, art: g('translate(18 0)', PROP.cane(78, 60)) + g('translate(142 52) scale(1.1)', PROP.gift(0, 0)) + f('M74 82H162V148Q164 160 186 164Q214 172 208 198Q200 220 160 216Q74 214 74 164Z', RED, n(E(208, 194, 32, 36), W) + n(E(80, 216, 26, 28), W)) + f(R(62, 62, 112, 36, 14), W), face: { x: 116, y: 132, gap: 21 } }));
add('toys', 'snow-globe', 'Snow Globe', () => thing({ x: 40, y: 150, legs: 0, noArms: 0, art: f('M58 178H182L196 216Q120 230 44 216Z', '#8a4a36', l('M54 200Q120 212 188 200', GOLD, 5)) + f(E(120, 110, 84, 80), '#a9dcf5', n(E(120, 196, 90, 46), '#fff') + n('M60 172L78 128L96 172Z', '#3aa864') + n('M152 172L166 136L180 172Z', '#3aa864') + spots([[70, 80], [96, 56], [140, 52], [170, 84], [184, 112], [56, 112], [120, 74], [150, 104]], '#fff', 4.4)) + l('M58 78Q72 50 96 42', '#fff', 8), face: { y: 120, s: 1.1 } }));
add('toys', 'wreath', 'Holly Wreath', () => thing({ x: 46, y: 156, boots: RED, art: fluff(wool(120, 122, 64, 62, 15, 21), '#33a35f') + f(E(120, 122, 52, 50), '#e9f7e3', '', 5) + wool(120, 122, 70, 68, 10, 7).map((p, i) => o(E(...p), i % 2 ? GOLD : RED, 3)).join('') + bow(120, 194, 1.35, RED), face: { y: 118 } }));
add('toys', 'candle', 'Cosy Candle', () => thing({ x: 66, y: 156, boots: GOLD, art: `<circle cx="120" cy="44" r="42" fill="#ffd98a" opacity=".35"/>` + f('M120 6Q152 42 142 62Q134 78 120 78Q106 78 98 62Q88 42 120 6Z', '#ff9f2e', n('M120 34Q136 56 128 68Q120 76 112 68Q104 56 120 34Z', '#fff1a8'), 4) + f('M72 92Q74 80 90 82H150Q168 80 168 92V200Q168 210 158 210H82Q72 210 72 200Z', RED) + f('M68 92Q68 78 84 78H156Q172 78 172 92V112Q168 126 160 114Q152 104 146 118V130Q138 140 132 128V112Q122 100 112 114Q104 128 96 114Q86 104 80 118Q70 124 68 110Z', '#fff4dc', '', 4), face: { y: 156 } }));
add('toys', 'light-bulb', 'Fairy Light', () => thing({ x: 52, y: 128, boots: GRN, foot: 208, back: `<ellipse cx="120" cy="122" rx="104" ry="100" fill="#8fe3ff" opacity=".22"/>`, art: l('M20 34Q70 60 106 34M134 34Q170 60 220 34', '#2b6b45', 7) + f('M120 58Q188 78 184 134Q176 188 120 212Q64 188 56 134Q52 78 120 58Z', '#46b4f5') + f(R(94, 26, 52, 42, 8), GRN, l('M94 40H146M94 54H146', '#1f7a43', 4), 4) + shine(84, 104, 14, 7), face: { y: 130, s: 1.12 } }));
add('toys', 'teddy', 'Teddy Bear', () => critter({ fur: '#e0a96b', belly: '#fff0d6', ears: 'round', inner: '#fff0d6', neck: ['tie', '#c0418f'], bodyMark: l('M120 170V214', '#b9793f', 3) + l('M114 180H126M114 192H126M114 204H126', '#b9793f', 3), mark: '', over: n(heart(150, 126, 0.1), RED), front: g('translate(150 186)', n(heart(0, 0, 7), RED)) }));
add('toys', 'robot', 'Toy Robot', () => thing({ x: 58, y: 170, boots: '#5b6b8a', glove: '#a9b8d0', art: l('M120 44V20', K, 7) + f(E(120, 18, 9), RED, '', 3) + f(R(76, 146, 88, 64, 12), '#d84a55', clip(R(76, 146, 88, 64, 12), '') + n(R(96, 160, 48, 30, 5), '#ffe9b0')) + l('M104 176l8 -8l8 10l8 -12l8 8', RED, 4) + both(f(R(46, 84, 20, 34, 6), GOLD, '', 3)) + f(R(58, 46, 124, 100, 22), '#a9c4e6') + f(R(72, 66, 96, 62, 16), '#e6f7ff', '', 4), face: { y: 92 } }));
add('toys', 'jack-box', 'Jack in the Box', () => thing({ x: 40, y: 180, legs: 0, art: l('M120 158l-16 -8l32 -10l-32 -10l32 -10l-16 -8', K, 13) + l('M120 158l-16 -8l32 -10l-32 -10l32 -10l-16 -8', GOLD, 6) + f(R(54, 152, 132, 70, 6), '#7a5cd6', n(star(120, 188, 24), GOLD) + spots([[74, 170], [166, 170], [74, 204], [166, 204]], '#ffd6f3', 6)) + f(R(44, 142, 152, 20, 6), RED, '', 4) + f(E(120, 82, 46, 42), SKIN[0]) , face: { y: 82, s: .92, nose: 1 }, front: both(f('M118 52Q96 6 58 26Q46 40 52 60Q74 44 84 62Q100 46 118 52Z', GRN, '', 5) + jingle(52, 64, 8)) + NECK.ruff(GOLD).replace(/^/, '<g transform="translate(24 -8) scale(.8)">') + '</g>' + f(E(120, 90, 8, 7), RED, '', 3, 3.4) }));
add('toys', 'rocking-horse', 'Rocking Horse', () => critter({ fur: '#f3e3cc', belly: '#f3e3cc', ears: 'small', inner: '#ffc2cc', nose: 'none', muz: '', back: fluff([[176, 66, 13], [184, 88, 13], [182, 112, 13], [172, 134, 12]], RED), fc: { y: 92, mouth: 0 }, over: f(E(120, 128, 32, 22), '#fff', both(n(E(109, 121, 4, 5), K)), 4) + lips(135), front: f('M100 70Q92 36 122 30Q152 38 140 72Q122 88 100 70Z', RED, '', 4) + l('M36 200Q120 250 204 200', K, 17) + l('M36 200Q120 250 204 200', RED, 8), coat: '#f3e3cc', bodyMark: n('M70 172H170V194H70Z', '#4a9fe0') + n('M70 190H170V196H70Z', GOLD), neck: ['bell', RED] }));
add('toys', 'train', 'Polar Train', () => thing({ legs: 0, noArms: 1, art: (M === 'sleep' ? '' : fluff([[82, 26, 13], [104, 14, 11], [66, 38, 8]], '#f3f6fb')) + f('M76 74V46H106V74Z', '#33405f', '', 3) + f(R(130, 48, 72, 130, 8), '#2f7f4f', n(R(146, 66, 40, 36, 5), '#fff1a8')) + f(R(122, 38, 88, 18, 7), RED, '', 3) + f(R(34, 70, 126, 108, 42), RED, l('M146 60V190', GOLD, 7)) + f(R(28, 172, 182, 20, 6), GOLD, '', 4) + f('M30 192L12 220H52V192Z', '#33405f', '', 3) + [78, 124, 178].map(x => f(E(x, 204, 20), '#33405f', '', 4) + o(E(x, 204, 8), GOLD, 3)).join(''), face: { x: 90, y: 122, gap: 22, s: 1.05 }, front: g('translate(118 62) scale(.7)', '') }));
add('toys', 'drum', 'Rum-Pum Drum', () => thing({ x: 44, y: 160, boots: '#2f6fd6', art: f('M46 84V186Q48 212 120 212Q192 212 194 186V84Z', '#2f6fd6', l('M46 96L74 200L104 104M194 96L166 200L136 104', W, 5)) + f('M42 176Q120 210 198 176V192Q120 226 42 192Z', GOLD, '', 4) + f(E(120, 84, 78, 26), GOLD, '', 4) + f(E(120, 80, 66, 18), W, '', 4) + l('M84 80L46 30M156 80L194 30', K, 11) + l('M84 80L46 30M156 80L194 30', '#c98b52', 5) + f(E(45, 28, 9), RED, '', 3) + f(E(195, 28, 9), RED, '', 3), face: { y: 142, white: 0 } }));
add('toys', 'mitten', 'Lost Mitten', () => thing({ legs: 0, noArms: 1, art: f('M72 170Q34 158 30 118Q32 96 52 100Q66 106 76 124V82Q80 26 126 26Q176 28 176 84V176H72Z', '#3b9fc9', l('M66 60l14 10l14 -10l14 10l14 -10l14 10l14 -10l14 10l14 -10', W, 5)) + f(R(62, 166, 124, 48, 16), W, l('M86 166V214M106 166V214M126 166V214M146 166V214M166 166V214', '#cfd9e6', 4)), face: { x: 126, y: 112, s: 1.05 }, front: '' }));
add('toys', 'cracker', 'Cracker Jack', () => thing({ x: 72, y: 146, boots: GOLD, art: f('M84 70L64 30L86 40L102 24L120 40L138 24L154 40L176 30L156 70Z', '#ffd98a', '', 4) + f('M84 180L68 214H172L156 180Z', '#ffd98a', '', 4) + f(R(72, 66, 96, 124, 18), '#a32f7f', l('M66 86H176M66 172H176', GOLD, 7) + spots([[86, 100], [154, 100], [86, 158], [154, 158]], '#ff9fd0', 5)), face: { y: 126 } }));
add('toys', 'pinecone', 'Piney Cone', () => thing({ x: 54, y: 152, boots: GRN, art: f('M120 40Q190 74 184 142Q176 210 120 212Q64 210 56 142Q50 74 120 40Z', '#96613c', [66, 92, 118, 144, 170, 196].map((y, i) => l(`M${30 + (i % 2) * 14} ${y}q14 18 28 0t28 0t28 0t28 0t28 0t28 0`, '#6b4026', 5)).join('')) + f(E(120, 130, 44, 36), '#c08a5c', '', 4) + holly(120, 46, 1.2), face: { y: 126 } }));
add('toys', 'poinsettia', 'Poinsettia', () => thing({ x: 58, y: 150, boots: GRN, foot: 206, art: Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60 + 30} 120 116)`, f('M120 116Q84 70 120 14Q156 70 120 116Z', GRN, '', 5))).join('') + Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60} 120 116)`, f('M120 116Q78 74 120 22Q162 74 120 116Z', RED, l('M120 40V100', '#b01f35', 4), 5))).join('') + f(E(120, 116, 42, 38), GOLD, '', 5), face: { y: 114, gap: 18, s: .95 } }));
add('toys', 'coal', 'Lump of Coal', () => thing({ x: 46, y: 152, boots: RED, art: f('M66 92L104 58L150 64L190 104L196 158L164 204L92 210L46 176L44 126Z', '#4b4658', n('M66 92L104 58L112 92L84 116Z', '#6f6982') + n('M150 64L190 104L160 108L138 84Z', '#6f6982')), face: { y: 140, white: 1, s: 1.05, my: 19 }, hat: 'santa', hatT: 'translate(38 10) scale(.7)' }));
add('toys', 'fireplace', 'Cosy Hearth', () => thing({ x: 36, y: 170, boots: '#5b3626', art: f(R(40, 74, 160, 136, 6), '#b8503f', l('M40 100H200M40 126H200M40 152H200M40 178H200M70 74V100M120 74V100M170 74V100M52 100V126M188 100V126M66 152V178M176 152V178', '#e39a83', 4)) + f(R(28, 54, 184, 24, 7), '#8a5a3c', '', 4) + f('M62 210V146Q66 110 120 110Q174 110 178 146V210Z', '#3d2530', n('M70 214Q62 170 88 150Q92 164 104 142Q112 118 124 116Q122 138 138 146Q146 156 150 146Q178 172 168 214Z', '#ff8a2b') + n('M88 214Q82 186 102 170Q118 176 120 152Q144 168 142 178Q156 188 150 214Z', '#ffd34d')), face: { y: 186, gap: 20, my: 12 }, front: both(g('translate(-6 0)', f('M58 70H76V92Q92 94 90 104Q74 112 58 100Z', RED, n('M50 66H90V78H50Z', W), 3))) + holly(120, 62, 1) }));
add('toys', 'sleigh', 'Turbo Sleigh', () => thing({ legs: 0, noArms: 1, art: g('translate(104 62) scale(1.15)', PROP.gift(0, 0, GRN)) + g('translate(146 58) scale(1.2)', PROP.gift(0, 0, '#7a5cd6', '#ffd6f3')) + l('M34 214H190Q222 214 218 184M76 190V212M156 190V212', K, 14) + l('M34 214H190Q222 214 218 184M76 190V212M156 190V212', GOLD, 7) + f('M30 66Q14 66 18 84Q26 98 38 92Q40 192 90 194H160Q212 192 212 122Q212 104 196 106Q176 110 166 92Q152 80 60 84Q50 60 30 66Z', RED, l('M52 104Q60 178 98 180H156Q194 176 198 126', GOLD, 4)), face: { x: 122, y: 130 } }));
add('toys', 'moon', 'Silent Moon', () => thing({ legs: 0, noArms: 1, art: `<circle cx="120" cy="122" r="106" fill="#fff1a8" opacity=".2"/>` + f('M150 30Q60 30 44 116Q44 206 142 214Q176 212 196 194Q136 184 130 122Q132 62 186 46Q170 32 150 30Z', '#ffe08a', spots([[78, 84, 7], [66, 150, 5], [104, 190, 6]], '#f3c65c')), face: { x: 88, y: 122, gap: 19, s: .95 }, front: [[196, 88, 13], [174, 126, 9], [206, 142, 8]].map(a => f(star(...a), GOLD, '', 2, 3.4)).join('') + g('translate(46 -4) scale(.72)', HAT.santa('#4a74d0')) }));

const byId = new Map(C.map(c => [c.id, c]));
export const CHARACTERS = C.map(({ id, name, group }) => ({ id, name, group }));

export function characterSVG(id, mood = 'idle', { size, prefix = '' } = {}) {
  const c = byId.get(id) || C[0];
  M = MOODS.includes(mood) ? mood : 'idle'; PRE = `${prefix}${c.id}-${M}-`; N = 0;
  const art = c.draw() + zzz();
  M = 'idle';
  const tidy = art.replace(/-?\d+\.\d{2,}/g, v => String(+(+v).toFixed(1))).replaceAll(' stroke-width="4.5"', '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${size ? ` width="${size}" height="${size}"` : ''}><g transform="scale(.8333)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">${tidy}</g></svg>`;
}
export const characterURI = (id, mood) => 'data:image/svg+xml,' + encodeURIComponent(characterSVG(id, mood));
