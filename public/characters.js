// Christmas party characters. Plain ES module, no dependencies; works in the browser, Node and Workers.
//   import { CHARACTERS, GROUPS, characterSVG, characterURI } from './characters.js'
//   characterSVG('rudolph', 'happy')  -> '<svg ...>'      see MOODS below
//   characterURI('rudolph')           -> 'data:image/svg+xml,...' for <img src>
// Output is a 200 x 200 square. Inside, drawings use a 240 box with feet on y = 226 and light from the upper left.
// Style: polished sticker. Coloured outlines, big low eyes, a pose for everyone, white cut-out edge.

export const MOODS = ['idle', 'happy', 'sad', 'sleep', 'laugh', 'love', 'wow', 'grr', 'blink', 'wave', 'cheer'];
// The last three are in-between frames for animation: blink and wave go with idle, cheer goes with happy.
const BASE = { laugh: 'happy', love: 'happy', cheer: 'happy', grr: 'sad', wow: 'idle', blink: 'idle', wave: 'idle' };

const K = '#5c2747';                       // outline where one colour has to serve many shapes
const W = '#fffaf2', RED = '#e0313f', GRN = '#2f9e5b', GOLD = '#ffc53d', PINK = '#ff9fb2', ICE = '#bfe6fb', BRN = '#a8673a';
let M = 'idle', X = '', PRE = '', N = 0, GR = {}, SEED = 0;           // state of the drawing in progress; rendering is synchronous

// ---------- drawing helpers ----------
const hex = c => c.length < 7 ? hex('#' + [...c.slice(1)].map(x => x + x).join('')) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .2) => mix(c, '#4a1050', t);
const E = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
const R = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const star = (x, y, r, q = .52, n = 5, rot = -90) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (rot + i * 180 / n) * Math.PI / 180, s = i % 2 ? r * q : r; return (x + s * Math.cos(a)).toFixed(1) + ' ' + (y + s * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
const heart = (x, y, s) => `M${x} ${y + s}C${x - 2 * s} ${y - s * .2} ${x - s} ${y - s * 1.4} ${x} ${y - s * .4}C${x + s} ${y - s * 1.4} ${x + 2 * s} ${y - s * .2} ${x} ${y + s}Z`;
const n = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const edge = c => mix(c, '#4f1545', .64);  // every shape is outlined in a deep version of its own colour
const o = (d, c, w = 4.5) => `<path d="${d}" fill="${c}" stroke="${edge(c)}" stroke-width="${+(w * .85).toFixed(1)}"/>`;
const l = (d, c = K, w = 4.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const clip = (d, inner) => { const id = PRE + (++N); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// shaded form: soft gradient lit from the upper left, a cool shadow on the lower right, then a coloured outline
const grad = c => {
  if (GR[c]) return ['', GR[c]];
  GR[c] = `${PRE}g${Object.keys(GR).length}`;
  return [`<linearGradient id="${GR[c]}" x1=".1" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${mix(c, '#fff3cf', .24)}"/><stop offset="1" stop-color="${mix(c, '#c2408a', .1)}"/></linearGradient>`, GR[c]];
};
const f = (d, c, inner = '', s = 7, w = 4.5) => {
  const id = PRE + (++N).toString(36), u = `<use href="#${id}" `, [def, gid] = grad(c);
  return `${def}<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath>${u}fill="${mix(c, '#7a3fa0', .3)}"/><g clip-path="url(#${id}c)">${u}fill="url(#${gid})" transform="translate(${-s} ${-s * .8})"/>${inner}</g>${u}fill="none" stroke="${edge(c)}" stroke-width="${+(w * .8).toFixed(1)}"/>`;
};
const limb = (x1, y1, x2, y2, c, w = 17) => l(`M${x1} ${y1}L${x2} ${y2}`, edge(c), w + 7) + l(`M${x1} ${y1}L${x2} ${y2}`, c, w);
const bend = (d, c, w = 17) => l(d, edge(c), w + 7) + l(d, c, w);
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const flip = s => g('translate(240 0) scale(-1 1)', s);
const both = s => s + flip(s);
const shine = (x, y, rx = 9, ry = 5, a = -35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(${a} ${x} ${y})"/>`;

// ---------- faces ----------
function face(q = {}) {
  const { x = 120, y = 110, gap = 24, s = 1, white = 0, cheek = '#ff6f91', my = 15, mouth = 1, ink = '#2b1220', iris = '#6b3420', lash = 0, glasses = 0, wink = 0, grin } = q;
  let r = '';
  for (const k of [-1, 1]) {
    const ex = x + k * gap * s, cx = x + k * (gap + 15) * s, cy = y + 17 * s;
    if (cheek) r += n(E(cx, cy, 10 * s, 6.5 * s), cheek, .5) + l(`M${cx - 3 * s} ${cy - 2 * s}l${-2 * s} ${4 * s}M${cx + 3 * s} ${cy - 2 * s}l${-2 * s} ${4 * s}`, mix(cheek, '#e0215a', .45), 1.8 * s);
    if (white) r += n(E(ex, y, 14 * s, 16 * s), '#fff');
    if (X === 'love') r += o(heart(ex, y + s, 10.5 * s), '#ff3b5c', 2.6) + n(E(ex - 5 * s, y - 4 * s, 2.6 * s), '#fff', .85);
    else if (X === 'laugh') r += l(`M${ex + k * 9 * s} ${y - 8 * s}L${ex - k * 7 * s} ${y}L${ex + k * 9 * s} ${y + 7 * s}`, ink, 5 * s) + o(`M${ex + k * 13 * s} ${y - 3 * s}q${k * 13 * s} ${2 * s} ${k * 9 * s} ${11 * s}q${-k * 10 * s} ${-1 * s} ${-k * 9 * s} ${-11 * s}Z`, '#7fd0ff', 2);
    else if (X === 'wow') r += n(E(ex, y - s, 13.5 * s, 16 * s), '#fff') + l(E(ex, y - s, 13.5 * s, 16 * s), ink, 2.6 * s) + n(E(ex, y - s, 7 * s, 8.5 * s), ink) + n(E(ex - 2.4 * s, y - 4 * s, 2.8 * s), '#fff') + l(`M${ex - 8 * s} ${y - 25 * s}Q${ex} ${y - 31 * s} ${ex + 8 * s} ${y - 25 * s}`, ink, 4 * s);
    else if (M === 'happy' || (M === 'idle' && wink && k > 0 && !X)) r += l(`M${ex - 10 * s} ${y + 4 * s}Q${ex} ${y - 12 * s} ${ex + 10 * s} ${y + 4 * s}`, ink, 5 * s);
    else if (M === 'sleep' || X === 'blink') r += l(`M${ex - 10 * s} ${y}Q${ex} ${y + 10 * s} ${ex + 10 * s} ${y}`, ink, 5 * s);
    else {
      r += n(E(ex, y, 10 * s, 12.6 * s), ink) + n(E(ex, y + 4.6 * s, 7 * s, 6.4 * s), iris) + n(E(ex - 3.2 * s, y - 4.6 * s, 4.3 * s, 4.9 * s), '#fff') + n(E(ex + 3.8 * s, y + 5 * s, 2.1 * s), '#fff');
      if (X === 'grr') r += l(`M${ex + k * 11 * s} ${y - 20 * s}L${ex - k * 9 * s} ${y - 10 * s}`, ink, 5.5 * s);
      else if (M === 'sad') r += l(`M${ex - k * 7 * s} ${y - 21 * s}L${ex + k * 9 * s} ${y - 16 * s}`, ink, 4 * s);
    }
    if (lash && M !== 'happy') r += l(`M${ex + k * 9 * s} ${y - (M === 'sleep' ? -4 : 6) * s}l${k * 6 * s} ${(M === 'sleep' ? 3 : -5) * s}`, ink, 3.4 * s);
    if (glasses) r += l(E(ex, y, 17 * s, 17 * s), glasses, 3.6);
  }
  if (glasses) r += l(`M${x - (gap - 17) * s} ${y}h${2 * (gap - 17) * s}`, glasses, 3.6);
  if (M === 'sad' && !X) r += o(`M${x + (gap + 5) * s} ${y + 12 * s}q${10 * s} ${13 * s} 0 ${16 * s}q${-10 * s} ${-3 * s} 0 ${-16 * s}Z`, '#7fd0ff', 2);
  if (mouth) {
    const m = y + my * s, big = M === 'happy' ? 1.15 : .82, open = M === 'happy' || (M === 'idle' && (grin ?? SEED % 4 !== 1));
    const a = 11 * s * big, b = 14 * s * big;
    if (X === 'wow') r += n(E(x, m + 7 * s, 6.5 * s, 8.5 * s), '#9c1f3c');
    else if (open) r += n(`M${x - a} ${m}Q${x} ${m + 3 * s} ${x + a} ${m}Q${x + a * .85} ${m + b} ${x} ${m + b}Q${x - a * .85} ${m + b} ${x - a} ${m}Z`, '#9c1f3c') + n(E(x, m + b * .72, a * .52, b * .24), '#ff8fa3');
    else if (M === 'sad') r += l(`M${x - 8 * s} ${m + 8 * s}Q${x} ${m - 1 * s} ${x + 8 * s} ${m + 8 * s}`, ink, 4 * s);
    else if (M === 'sleep') r += n(E(x, m + 4 * s, 4 * s, 4.8 * s), '#9c1f3c');
    else r += l(`M${x - 8 * s} ${m + s}Q${x} ${m + 10 * s} ${x + 8 * s} ${m + s}`, ink, 4 * s);
  }
  return r;
}
// small mouth for characters whose muzzle carries it
const lips = (y, w = 11) => X === 'wow' ? n(E(120, y + 4, 6, 8), '#9c1f3c') : M === 'happy' ? l(`M${120 - w - 2} ${y - 2}Q120 ${y + 12} ${120 + w + 2} ${y - 2}`, K, 4) : M === 'sad' ? l(`M${120 - w} ${y + 6}Q120 ${y - 3} ${120 + w} ${y + 6}`, K, 4) : M === 'sleep' ? n(E(120, y + 2, 4, 4.6), K) : l(`M${120 - w} ${y}Q120 ${y + 8} ${120 + w} ${y}`, K, 4);
const zzz = () => M === 'sleep' ? g('translate(188 34)', l('M0 0h15L0 17h15', K, 10) + l('M0 0h15L0 17h15', '#fff', 5) + l('M22 -17h10L22 -6h10', K, 8) + l('M22 -17h10L22 -6h10', '#fff', 3.6)) : '';

// ---------- hats (drawn for a head 108 wide, centred on 120, brim on y = 74) ----------
const pom = (x, y, r = 12, c = W) => f(E(x, y, r), c, '', 4);
const HAT = {
  santa: (c = RED, t = W) => f('M76 74Q80 22 124 18Q172 16 190 62Q180 54 168 74Z', c) + pom(190, 66, 12, t) + f(R(68, 62, 104, 22, 11), t, '', 5),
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

// ---------- arms: one waves when idle, both go up when happy, both hang when sad or asleep ----------
const down = (c, hand, w) => bend('M84 168Q62 174 62 188', c, w) + f(E(62, 192, w * .66), hand, '', 4);
const wave = (c, hand, w) => bend('M84 170Q54 160 46 138', c, w) + f(E(44, 131, w * .68), hand, '', 4);
const wave2 = (c, hand, w) => bend('M84 172Q50 172 34 154', c, w) + f(E(29, 149, w * .68), hand, '', 4);
const up = (...a) => (X === 'wave' || X === 'cheer' ? wave2 : wave)(...a);
const arms = (c, hand, w = 17, still = 0) => (M === 'happy' ? up : down)(c, hand, w) + flip((M === 'happy' || (M === 'idle' && !still) ? up : down)(c, hand, w));
const HG = s => s ? g('translate(-14.4 -10) scale(1.12)', s) : '';   // heads are drawn at 1, then enlarged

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
  const { skin = 0, hair, hc = '#6b3b24', hat, coat = RED, trim = W, legs = '#5a3a68', boots = '#5c3a5a', hand, neck, beard, back = '', front = '', top = '', bodyMark = '', belt, held, glasses, lash, skirt, headMark = '', nose, elfEars, bun, pig, hood, still, fc = {} } = q;
  const s = typeof skin === 'number' ? SKIN[skin] : skin, inkOnDark = typeof skin === 'number' && skin > 3 ? { white: 0 } : {};
  const [hb, hf] = hair ? HAIR[hair]() : ['', ''];
  const body = skirt ? 'M90 152Q120 144 150 152L178 204Q120 224 62 204Z' : 'M84 156Q120 142 156 156Q172 184 164 208Q120 220 76 208Q68 184 84 156Z';
  let r = back + HG((hb ? f(hb, hc) : '') + (pig ? both(f(E(56, 122, 17, 25), hc, '', 5) + o(E(66, 103, 6), RED, 3)) : '') + (bun ? f(E(120, 42, 22), hc) : ''));
  r += both(limb(102, 200, 101, 211, legs, 17) + f('M80 223Q77 206 100 206Q117 206 115 223Z', boots, '', 4));
  r += f(body, coat, bodyMark + (trim ? n(skirt ? 'M50 194Q120 214 190 194V230H50Z' : 'M64 197Q120 208 176 197V230H64Z', trim) : ''));
  if (belt) r += clip(body, n('M60 180Q120 190 180 180V193Q120 203 60 193Z', K)) + o(R(109, 181, 22, 18, 4), GOLD, 3.4);
  r += arms(coat, hand || s, 17, still);
  let h = '';
  if (elfEars) h += both(f('M72 100Q42 76 28 84Q38 116 72 118Z', s, n('M66 106Q46 92 38 92Q46 110 66 112Z', '#ff9d9d', .6), 4));
  else if (!hood) h += both(f(E(67, 110, 9, 11), s, '', 3));
  if (hood) h += f(E(120, 104, 64, 58), hood);
  h += f('M66 102Q64 56 120 56Q176 56 174 102Q174 150 120 152Q66 150 66 102Z', s, headMark, 6);
  if (beard) h += f('M66 102Q54 146 80 156Q84 170 100 166Q120 184 140 166Q156 170 160 156Q186 146 174 102Q164 122 146 118Q120 113 94 118Q76 122 66 102Z', beard);
  h += face({ y: beard ? 101 : 109, my: beard ? 29 : 17, glasses, lash, ...inkOnDark, ...(beard && glasses ? { grin: 1 } : {}), ...fc });
  if (beard) h += both(o('M120 124Q102 113 89 127Q104 139 120 130Z', beard, 3.6));
  if (nose || beard) h += f(E(120, 117, 9, 7.5), nose || mix(s, '#ff6b6b', .4), '', 3, 3.6);
  else h += n(E(120, 118, 3.6, 2.8), mix(s, '#d9534a', .45));
  if (hf) h += f(hf, hc, '', 5);
  r += HG(h + call(HAT, hat) + top) + g('translate(0 9)', call(NECK, neck)) + front;
  if (held) r += g(M === 'happy' ? 'translate(-14 -58)' : 'translate(2 2)', prop(held));
  return r;
}
// head outlines, so that each kind of animal keeps its own silhouette
const HEADS = {
  plush: 'M64 104Q62 56 120 56Q178 56 176 104Q174 150 120 152Q66 150 64 104Z',
  deer: 'M68 92Q70 52 120 52Q170 52 172 92Q172 114 162 128Q152 156 120 156Q88 156 78 128Q68 114 68 92Z',
  fox: 'M58 88Q74 54 120 56Q166 54 182 88Q188 116 158 130Q138 154 120 154Q102 154 82 130Q52 116 58 88Z',
  cat: 'M58 106Q58 58 120 58Q182 58 182 106Q180 146 120 150Q60 146 58 106Z',
  wide: 'M50 114Q54 64 120 64Q186 64 190 114Q188 156 120 156Q52 156 50 114Z',
  pear: 'M74 84Q80 50 120 50Q160 50 166 84Q190 98 188 122Q184 156 120 156Q56 156 52 122Q50 98 74 84Z',
  long: 'M74 84Q74 46 120 46Q166 46 166 84Q166 102 170 122Q174 160 120 160Q66 160 70 122Q74 102 74 84Z',
  mouse: 'M66 94Q70 56 120 56Q170 56 174 94Q176 124 150 138Q134 154 120 154Q106 154 90 138Q64 124 66 94Z',
  box: 'M66 82Q70 58 120 58Q170 58 174 82Q180 128 172 142Q160 156 120 156Q80 156 68 142Q60 128 66 82Z',
};
const EARS = {
  round: (c, i) => both(f(E(78, 64, 18), c, '', 4) + n(E(79, 66, 9), i)),
  big: (c, i) => both(f(E(66, 62, 31), c, '', 5) + n(E(67, 64, 20), i)),
  cat: (c, i) => both(f('M62 96Q50 44 62 34Q90 42 110 64Z', c, '', 4) + n('M70 78Q62 54 68 47Q84 54 95 66Z', i)),
  fox: (c, i) => both(f('M66 96Q50 40 62 26Q90 36 108 66Z', c, '', 4) + n('M73 76Q64 50 68 42Q84 50 94 66Z', i)),
  bunny: (c, i) => both(g('rotate(-10 96 60)', f(E(94, 36, 15, 34), c, '', 4) + n(E(94, 38, 7, 23), i))),
  flop: (c) => both(f('M80 66Q48 56 44 98Q46 132 62 128Q78 118 84 82Z', c, '', 5)),
  side: (c, i) => both(f('M76 84Q36 58 24 76Q30 106 72 106Z', c, '', 4) + n('M68 88Q42 74 36 81Q44 98 66 98Z', i)),
  small: (c, i) => both(f(E(80, 64, 14), c, '', 3) + n(E(81, 65, 7), i)),
  none: () => '',
};
const ANT = c => both(bend('M98 62Q93 36 74 22M89 42Q76 45 62 38M80 28Q83 17 79 10', c, 8));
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
  const { fur, belly = W, ears = 'round', inner = PINK, muz = belly, nose = 'dot', hat, hatT = 'translate(31 2) rotate(7 120 60) scale(.74)', neck, back = '', mark = '', bodyMark = '', antlers, tail = '', front = '', low = '', feet, paws, held, held2, over = '', white, cheek, fc = {}, coat, earC, head = 'plush', tall, still, iris } = q;
  const noseName = Array.isArray(nose) ? nose[0] : nose;
  const body = tall ? 'M92 172Q120 158 148 172Q172 188 164 209Q120 222 76 209Q68 188 92 172Z' : 'M84 158Q120 142 156 158Q174 186 162 209Q120 224 78 209Q66 186 84 158Z';
  const T = tall ? s => s ? g('translate(20.4 -8) scale(.83)', s) : '' : HG;
  let r = T(back) + tail + T(antlers ? ANT(antlers) : '');
  r += both(f(E(94, 214, 21, 11.5), feet || fur, '', 4));
  if (tall) r += bend('M120 190V110', fur, 40);
  r += f(body, coat || fur, (coat || !belly ? '' : n(E(120, 194, 29, 30), belly)) + bodyMark);
  r += arms(coat || fur, paws || fur, 17, still);
  let h = EARS[ears](earC || fur, inner) + f(HEADS[head], fur, mark, 6);
  if (muz && noseName !== 'none' && noseName !== 'snout') h += n(E(120, 128, 27, 18), muz);
  h += face({ y: 103, my: 25, white, cheek, iris, ...fc });
  h += (Array.isArray(nose) ? NOSE[nose[0]](...nose.slice(1)) : NOSE[nose]()) + over;
  if (hat) h += hatT ? g(hatT, call(HAT, hat)) : call(HAT, hat);
  const nk = call(NECK, neck);
  r += (tall ? T(h + front) + g('translate(36 40) scale(.7)', nk) : T(h) + g('translate(0 8)', nk) + T(front)) + low;
  const lift = M === 'happy';
  if (held) r += g(lift ? 'translate(-14 -58)' : 'translate(4 2)', prop(held));
  if (held2) r += g(lift ? 'translate(14 -58)' : 'translate(-4 2)', prop(held2));
  return r;
}
// one-piece bodies: birds, seals, sharks, hedgehogs. No neck, face straight on the body.
const EGG = {
  egg: 'M120 52Q186 54 184 142Q186 216 120 217Q54 216 56 142Q54 54 120 52Z',
  tubby: 'M120 58Q178 58 188 130Q202 216 120 217Q38 216 52 130Q62 58 120 58Z',
  slim: 'M120 46Q172 48 170 118Q182 216 120 217Q58 216 70 118Q68 48 120 46Z',
};
const LIFT = () => X === 'wave' || X === 'cheer' ? 'M66 158Q30 154 8 128Q44 116 76 132Z' : 'M68 150Q36 130 22 96Q56 98 78 128Z';
const WING = c => M === 'happy' ? f(LIFT(), c, '', 5) : f('M62 134Q28 152 30 192Q60 188 74 164Z', c, '', 5);
function egg(q) {
  const { shape = 'egg', fur, belly = W, mark, wings, feet = '#ff9f2e', web = 1, nose = 'beak', hat, hatT = 'translate(-4 -6) scale(1.03)', neck, back = '', front = '', over = '', fy = 112, white, cheek, iris, fc = {}, held, still } = q;
  const d = EGG[shape], nm = Array.isArray(nose) ? nose[0] : nose, wc = wings || fur, hi = M === 'idle' && !still;
  let r = back + (feet ? both(web ? f('M72 224Q78 206 102 210Q114 218 108 225Z', feet, '', 4) : f(E(90, 216, 21, 10), feet, '', 4)) : '');
  r += f(d, fur, (mark ?? (belly ? n(E(120, 182, 44, 46), belly) : '')), 9);
  if (wings !== 0) r += WING(wc) + flip(hi ? f(LIFT(), wc, '', 5) : WING(wc));
  r += g(`translate(0 ${fy - 104})`, face({ y: 104, my: 34, mouth: nm === 'beak' || nm === 'bill' ? 0 : 1, white, cheek, iris, ...fc }) + (nm === 'none' ? '' : (nm === 'beak' || nm === 'bill') && M === 'happy' ? n('M107 126Q120 156 133 126Z', '#9c1f3c') + n(E(120, 137, 6, 4), '#ff8fa3') : '') + (Array.isArray(nose) ? NOSE[nose[0]](...nose.slice(1)) : NOSE[nose]()));
  r += over + g('translate(0 12)', call(NECK, neck));
  if (hat) r += hatT ? g(hatT, call(HAT, hat)) : call(HAT, hat);
  r += front;
  if (held) r += g(M === 'happy' ? 'translate(-26 -66)' : 'translate(-8 0)', prop(held));
  return r;
}
// a thing that came alive: noodle arms and little boots around one big shape
function thing(q) {
  const { art, face: fc = {}, y = 150, x = 52, boots = RED, glove = W, hat, hatT, front = '', back = '', legs = 1, foot = 206, held, noArms, still } = q;
  const up = M === 'happy';
  let r = back;
  if (legs) r += both(bend(`M102 ${foot - 14}V${foot + 6}`, '#a8648c', 4) + f(`M84 222Q82 ${foot} 100 ${foot}Q114 ${foot} 112 222Z`, boots, '', 4));
  if (!noArms) {
    const arm = u => bend(u ? (X === 'wave' || X === 'cheer' ? `M${x + 14} ${y + 4}Q${x - 8} ${y + 4} ${x - 22} ${y - 14}` : `M${x + 14} ${y}Q${x - 12} ${y} ${x - 14} ${y - 24}`) : `M${x + 14} ${y}Q${x - 10} ${y + 2} ${x - 12} ${y + 20}`, '#a8648c', 4) + f(E(x - (u ? (X === 'wave' || X === 'cheer' ? 27 : 15) : 12), u ? (X === 'wave' || X === 'cheer' ? y - 19 : y - 31) : y + 26, 11.5), glove, '', 3);
    r += arm(up) + flip(arm(up || (M === 'idle' && !still)));
  }
  r += art + face(fc);
  if (hat) r += g(hatT || '', call(HAT, hat));
  r += front;
  if (held) r += g(`translate(0 ${up ? -56 : 0})`, prop(held));
  return r;
}
const TWIG = () => ['M74 164L36 182M52 174L36 164M46 178L46 194', X === 'wave' || X === 'cheer' ? 'M74 164L30 142M46 150L34 162M42 148L40 128' : 'M74 162L42 126M53 138L36 140M48 133L53 114'];
const snowman = q => {
  const tw = u => bend(TWIG()[+u], '#a5673c', 5), up = M === 'happy', snow = '#eef6ff';
  const h = f('M64 102Q64 56 120 56Q176 56 176 102Q174 150 120 150Q66 150 64 102Z', snow, '', 9) + face({ y: 98, my: 27, lash: q.lash, wink: q.wink, iris: '#4a4f9c', ...q.fc }) + f('M112 106Q121 99 128 107Q148 116 166 116Q142 130 120 122Q108 115 112 106Z', '#ff8f2e', l('M133 110l-3 7M145 115l-3 6', '#d9661a', 2.6), 3);
  return (q.back || '') + tw(up) + flip(tw(up || (M === 'idle'))) + f('M120 134Q186 134 184 182Q180 221 120 221Q60 221 56 182Q54 134 120 134Z', snow, q.bodyMark || '', 10) + (q.buttons === 0 ? '' : [184, 202].map(y => o(E(120, y, 5.5), q.btn || '#5a3a68', 2)).join('')) +
    HG(h) + g('translate(0 7)', call(NECK, q.neck)) + HG(g(q.hatT || '', call(HAT, q.hat)) + (q.front || '')) + (q.held ? g(up ? 'translate(0 -48)' : '', prop(q.held)) : '');
};
const gem = (d, c, inner) => f(d, c, inner, 8);
const spots = (a, c, r = 6) => a.map(p => n(E(p[0], p[1], p[2] || r), c)).join('');
const wingsBack = (c, y = 0) => both(f(`M96 ${168 + y}Q60 ${110 + y} 22 ${128 + y}Q18 ${152 + y} 40 ${160 + y}Q24 ${176 + y} 42 ${188 + y}Q70 ${196 + y} 96 ${184 + y}Z`, c, '', 6));
const cape = c => f('M80 152Q120 140 160 152L194 210Q120 228 46 210Z', c);
const wool = (x, y, rx, ry, k = 11, b = 13) => Array.from({ length: k }, (_, i) => { const a = i / k * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a), b]; });
const fluff = (list, c) => list.map(p => o(E(...p), c, 9)).join('') + list.map(p => n(E(...p), c)).join('');
const stripes = (c, w = 10) => l('M40 20L200 -40M40 60L200 0M40 100L200 40M40 140L200 80M40 180L200 120M40 220L200 160M40 260L200 200M40 300L200 240', c, w);
const deer = q => critter({ head: 'deer', fur: '#b87846', belly: '#f3d9b8', ears: 'side', antlers: '#d9a86c', inner: '#f0b9a0', nose: ['dot', '#4a2a22', 117], neck: 'bell', feet: '#5b3626', paws: '#5b3626', tail: '', ...q });

// ---------- the cast ----------
export const GROUPS = [
  ['santas', 'Santa’s crew'], ['deer', 'Reindeer'], ['snow', 'Snow friends'], ['people', 'Story folk'],
  ['animals', 'Animals'], ['jungle', 'Tropical pals'], ['treats', 'Treats'], ['toys', 'Toys and trimmings'],
];
const C = [];
const add = (group, id, name, draw) => C.push({ id, name, group, draw });

// Santa's crew
add('santas', 'santa', 'Santa Claus', () => person({ hat: 'santa', beard: W, belt: 1, boots: '#33293f', hand: W, legs: RED }));
add('santas', 'mrs-claus', 'Mrs Claus', () => person({ hair: 'curly', hc: '#f2ecf5', bun: 1, glasses: '#c98b2e', skirt: 1, bodyMark: n('M104 160H136L148 214H92Z', W), headMark: '', lash: 1, top: holly(146, 58, .8), held: ['cookie', 58, 186] }));
add('santas', 'elf', 'Jingle the Elf', () => person({ hat: 'elf', coat: GRN, trim: RED, hair: 'short', hc: '#c9682e', elfEars: 1, belt: 1, boots: RED, legs: '#fff1df', neck: 'bell' }));
add('santas', 'elf-girl', 'Jangle the Elf', () => person({ hat: ['elf', RED, GRN], coat: RED, trim: GRN, hair: 'long', hc: '#5a2f25', skin: 2, elfEars: 1, skirt: 1, boots: GRN, lash: 1, held: ['gift', 56, 184, '#7a5cd6'] }));
add('santas', 'toymaker', 'Toymaker Elf', () => person({ hat: 'goggles', coat: '#4a90c2', trim: '#8a5a3c', hair: 'curly', hc: '#3a2420', skin: 3, elfEars: 1, belt: 1, boots: '#8a5a3c', held: ['hammer', 54, 180] }));
add('santas', 'baker-elf', 'Baker Elf', () => person({ hat: 'chef', coat: '#ff9fb2', trim: W, hair: 'side', hc: '#e8b64c', elfEars: 1, bodyMark: n('M98 164H142V214H98Z', W) + n(heart(120, 178, 7), RED), boots: RED, held: ['cookie', 58, 186] }));
add('santas', 'post-elf', 'Post Elf', () => person({ hat: ['cap', RED], coat: '#c93a48', trim: GOLD, hair: 'side', hc: '#2d1d1b', skin: 1, elfEars: 1, held: ['letter', 54, 184], front: l('M92 158L146 208', K, 11) + l('M92 158L146 208', '#c98b52', 5) }));
add('santas', 'baby-santa', 'Baby Santa', () => person({ hat: 'santa', coat: RED, belt: 1, boots: RED, legs: RED, fc: { s: 1.08, y: 111, gap: 22 }, top: l('M112 88q8 -10 14 0q4 8 -4 8', '#a86a3c', 4) }));
add('santas', 'surf-santa', 'Beach Santa', () => person({ hat: 'santa', beard: W, coat: '#ffd166', trim: '#22b5c4', legs: SKIN[0], boots: '#22b5c4', bodyMark: spots([[92, 176], [150, 182], [104, 198], [140, 160]], '#ff6b8a', 7), fc: { cheek: '' }, top: g('translate(0 -7)', o('M80 98H116Q116 122 98 122Q80 122 80 98ZM124 98H160Q160 122 142 122Q124 122 124 98Z', '#2b2338', 4) + l('M116 101H124', K, 5) + l('M88 104l8 10M132 104l8 10', '#8fa7ff', 4)) }));
add('santas', 'ninja-santa', 'Ninja Santa', () => person({ hat: ['santa', '#33293f', RED], coat: '#33293f', trim: '', legs: '#33293f', boots: RED, hand: RED, bodyMark: n('M70 182H170V193H70Z', RED), headMark: n('M60 60H180V92Q120 84 60 92ZM60 120Q120 132 180 120V160H60Z', '#33293f'), fc: { mouth: 0 } }));
add('santas', 'super-santa', 'Super Santa', () => person({ hat: 'santa', beard: W, back: cape(GOLD), belt: 1, boots: GOLD, legs: '#2f56b0', coat: '#2f6fd6', trim: '', bodyMark: '', hand: W, front: f(star(120, 192, 0.1), GOLD, '', 0, 0) }));
add('santas', 'dj-santa', 'DJ Santa', () => person({ hat: 'santa', beard: W, coat: '#7a4fd0', trim: GOLD, legs: '#33293f', boots: W, front: g('translate(0 16)', NECK.chain()), top: both(f(R(52, 86, 20, 36, 10), '#6a5a9c', '', 4)) }));
add('santas', 'space-santa', 'Space Santa', () => person({ hat: 'santa', beard: W, coat: '#eef3fb', trim: RED, legs: '#eef3fb', boots: RED, hand: RED, top: g('translate(-12 2) scale(1.1 1)', HAT.fishbowl()), front: o(R(106, 188, 28, 16, 4), '#8fa7c9', 3) + spots([[113, 196], [121, 196], [129, 196]], RED, 2.6) }));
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
add('deer', 'baby-deer', 'Little Fawn', () => deer({ fur: '#dc9a63', antlers: '', neck: ['bell', GRN], fc: { s: 1.05, y: 104, gap: 22, wink: 1 }, mark: spots([[86, 72], [104, 62], [120, 72], [138, 62], [154, 72]], '#ffeed8', 5), front: both(f(E(100, 50, 8, 12), '#d9a86c', '', 3)) }));
add('deer', 'moose', 'Merry Moose', () => critter({ head: 'long', fur: '#8a5d48', belly: '#dcb99c', ears: 'side', inner: '#f0b9a0', muz: '', nose: 'none', neck: ['scarf', '#3f9f68'], feet: '#5a3a2e', paws: '#5a3a2e', back: both(f('M96 62Q72 66 58 52Q34 62 18 38Q28 40 26 22Q38 32 44 14Q54 30 66 14Q68 34 82 38Q90 50 104 52Z', '#f0cf9c', '', 5)), fc: { y: 86, mouth: 0 }, over: f('M74 126Q78 104 120 104Q162 104 166 126Q166 160 120 160Q74 160 74 126Z', '#dcb99c', both(n(E(104, 118, 5, 6.5), '#6b3f33')), 5) + lips(138, 12) }));

// Snow friends
add('snow', 'snowman', 'Frosty Fred', () => snowman({ hat: 'top', neck: 'scarf' }));
add('snow', 'snow-lady', 'Snow Lady', () => snowman({ hat: ['bow', '#ff6fa5'], hatT: 'translate(-24 6)', neck: ['scarf', '#ff8fb8'], lash: 1, btn: '#ff6fa5', bodyMark: '' }));
add('snow', 'snow-kid', 'Snow Kid', () => snowman({ hat: ['beanie', '#3b82c4', GOLD], hatT: 'translate(5 0) scale(.96)', neck: ['scarf', '#3b82c4', GOLD], held: ['snowball', 40, 178] }));
add('snow', 'beach-snowman', 'Melting Mel', () => snowman({ neck: ['tie', '#ff9f43'], back: n(E(120, 218, 96, 14), '#a9dcf5'), front: o('M80 90H116Q116 114 98 114Q80 114 80 90ZM124 90H160Q160 114 142 114Q124 114 124 90Z', '#2b2338', 4) + l('M116 93H124', K, 5) + l('M88 96l8 10M132 96l8 10', '#ff9fd0', 4) + l('M120 56V40', K, 9) + g('translate(120 34)', f('M-52 6Q-44 -30 0 -30Q44 -30 52 6Q34 -4 18 6Q0 -4 -18 6Q-34 -4 -52 6Z', '#ff6b6b', n('M-18 6Q-14 -20 0 -30Q14 -20 18 6Q0 -4 -18 6Z', W), 4)) }));
add('snow', 'snow-wizard', 'Snow Wizard', () => snowman({ hat: ['party', '#4b3fa0'], hatT: 'translate(-8 -2) scale(1.07)', neck: ['scarf', '#4b3fa0', GOLD], held: ['wand', 38, 172], buttons: 0, bodyMark: n(star(120, 190, 12), '#b9a8f2') }));
add('snow', 'polar-bear', 'Polar Bear', () => critter({ head: 'pear', fur: '#eef5fd', belly: '#fff', muz: '#fff', hat: ['beanie', RED], neck: 'scarf', inner: '#ffc2cc' }));
add('snow', 'penguin', 'Penguin', () => egg({ fur: '#465796', mark: n('M120 96Q94 70 74 98Q58 146 74 186Q90 214 120 214Q150 214 166 186Q182 146 166 98Q146 70 120 96Z', W), hat: 'santa', fc: { my: 0 }, fy: 116, over: n(heart(120, 178, 8), '#ff8fa8') }));
add('snow', 'penguin-chick', 'Penguin Chick', () => egg({ shape: 'tubby', fur: '#a9b8d2', mark: n(E(120, 188, 50, 40), '#eef3fb') + n('M40 40H200V120Q184 74 146 82Q128 86 120 100Q112 86 94 82Q56 74 40 120Z', '#4f5c8a') + n('M120 104Q96 80 74 100Q66 130 84 146Q120 160 156 146Q174 130 166 100Q144 80 120 104Z', W), hat: 'muffs', hatT: 'translate(-20 2) scale(1.17)', fy: 116 }));
add('snow', 'arctic-fox', 'Arctic Fox', () => critter({ head: 'fox', fur: '#edf4fc', belly: '#fff', ears: 'fox', inner: '#b9cdea', nose: ['dot', '#46587a'], iris: '#3f7fc0', neck: ['scarf', '#5aa9e6'], tail: f('M146 208Q216 214 214 154Q204 118 178 136Q184 172 142 184Z', '#dfeafa', n(E(202, 136, 24, 24), '#fff')) }));
add('snow', 'seal', 'Baby Seal', () => egg({ shape: 'tubby', fur: '#e3ebf5', belly: '#fff', wings: '#c9d5e6', nose: ['dot', '#46587a'], fy: 124, feet: '', back: both(f('M108 208Q84 200 58 214Q70 228 108 224Z', '#c9d5e6', '', 4)), fc: { s: 1.15, my: 23 }, over: l('M84 144l-24 -4M84 152l-24 4M156 144l24 -4M156 152l24 4', '#8f9fba', 3), front: g('rotate(-10 120 60)', bow(120, 58, 1.1, '#4a9fe0')) }));
add('snow', 'walrus', 'Walrus', () => egg({ shape: 'tubby', fur: '#b5836a', belly: '#dcb49b', wings: '#a0705a', nose: 'none', feet: '', back: both(f('M108 208Q84 200 58 214Q70 228 108 224Z', '#a0705a', '', 4)), hat: ['top', '#4b4a86', GOLD], hatT: 'translate(38 2) rotate(-6 120 60) scale(.7)', fc: { mouth: 0 }, fy: 104, over: both(o('M100 140L95 180Q106 184 113 144Z', W, 4)) + f('M120 124Q88 114 78 138Q78 158 102 156Q116 153 120 144Q124 153 138 156Q162 158 162 138Q152 114 120 124Z', '#efcfb8', spots([[94, 134], [104, 144], [146, 134], [136, 144]], '#8a5a48', 2.4), 4) + f(E(120, 122, 11, 8), '#5a3a46', '', 2, 3) + g('translate(0 40)', NECK.tie(RED)) }));
add('snow', 'narwhal', 'Narwhal', () => thing({ legs: 0, noArms: 1, art: f('M156 196Q196 190 206 158Q190 148 184 128Q206 124 214 146Q228 128 238 142Q238 166 220 172Q212 212 160 216Z', '#6fa9d8') + f('M108 62L134 2L140 62Z', '#ffe9b8', l('M108 50L148 34M112 34L148 18', '#e0b65c', 5), 3) + f('M36 146Q34 56 116 56Q196 56 196 146Q196 214 116 214Q36 214 36 146Z', '#86c0ee', n(E(116, 212, 66, 46), '#f2faff') + spots([[66, 92], [82, 76], [164, 88], [176, 104, 4]], '#5f97c6', 6)) + g('translate(0 10)', f(M === 'happy' ? 'M58 160Q26 150 14 122Q46 120 74 146Z' : 'M56 164Q22 170 16 198Q48 202 74 184Z', '#6fa9d8', '', 4) + f(M === 'sad' || M === 'sleep' ? 'M176 164Q208 170 214 198Q184 202 160 184Z' : 'M174 160Q206 150 218 122Q186 120 158 146Z', '#6fa9d8', '', 4)), face: { x: 116, y: 132, gap: 32, s: 1.15 } }));
add('snow', 'yeti', 'Yeti', () => critter({ head: 'wide', fur: '#b5e4f7', belly: '#eefaff', ears: 'none', nose: 'none', muz: '', feet: '#5f8fc9', paws: '#5f8fc9', back: both(f('M88 74Q56 64 58 24Q90 30 108 62Z', '#f7e2b8', l('M58 44L84 36', '#dfbd84', 4), 4)) + fluff(wool(120, 110, 62, 46, 14, 15), '#b5e4f7'), mark: n('M120 90Q92 74 72 96Q62 128 84 146Q120 158 156 146Q178 128 168 96Q148 74 120 90Z', '#7fb0e6'), fc: { y: 110, my: 17, grin: 1 }, neck: 'none', over: (M === 'idle' || M === 'happy' ? both(n('M110 128l3 8l4 -7Z', '#fff')) : ''), front: f('M102 66Q100 46 116 56Q120 38 128 54Q142 44 138 66Q120 76 102 66Z', '#eefaff', '', 4) }));
add('snow', 'snowflake', 'Snowflake', () => thing({ x: 56, y: 148, boots: '#5aa9e6', art: (() => { let a = ''; for (let i = 0; i < 6; i++) a += g(`rotate(${i * 60} 120 118)`, l('M120 118V26M120 50L102 34M120 50L138 34', K, 22)); for (let i = 0; i < 6; i++) a += g(`rotate(${i * 60} 120 118)`, l('M120 118V26M120 50L102 34M120 50L138 34', '#c5ecff', 13)); return a + f(star(120, 118, 54, .87, 6), '#e6f7ff'); })(), face: { y: 114, s: 1 } }));
add('snow', 'icicle', 'Icy the Icicle', () => thing({ x: 66, y: 134, boots: '#3b82c4', foot: 208, art: f('M62 44Q120 22 178 44Q176 78 166 82Q164 128 150 136Q144 184 120 212Q96 184 90 136Q76 128 74 82Q64 78 62 44Z', '#a8e0fa', n('M84 50Q82 100 100 140L108 134Q94 98 98 48Z', '#fff', .7)), face: { y: 92 } , hat: ['santa', '#4a74d0'], hatT: 'translate(0 -26)' }));
add('snow', 'igloo', 'Iggy Igloo', () => thing({ x: 34, y: 168, boots: '#3b82c4', art: f('M30 206Q26 62 120 62Q214 62 210 206Z', '#e3f3fd', l('M30 100H210M26 142H214M84 60V100M150 60V100M56 100V142M186 100V142M36 142V206M204 142V206', '#b4d6ea', 4)) + f('M82 206V176Q84 150 120 150Q156 150 158 176V206Z', '#4b6b98', '', 4), face: { y: 112, gap: 28 }, hat: 'santa', hatT: 'translate(26 4) scale(.8)' }));

// Story folk
add('people', 'nutcracker', 'Nutcracker', () => person({ hat: 'shako', coat: RED, trim: '', legs: W, boots: '#33293f', hair: 'curly', hc: '#f7f3ea', bodyMark: l('M120 150V210', GOLD, 6) + l('M100 168H140M98 184H142M100 200H140', GOLD, 5), front: both(f('M70 162H98L96 174Q82 178 68 172Z', GOLD, '', 3)), top: both(o('M120 122Q104 116 92 128Q106 132 120 127Z', '#5a3a68', 2)), nose: '#ff9d8a', fc: { my: 24 } }));
add('people', 'tin-soldier', 'Tin Soldier', () => person({ hat: ['shako', '#33293f', W], coat: '#2f6fd6', trim: '', legs: '#33293f', skin: 3, bodyMark: l('M90 156L152 208M150 156L88 208', W, 8) + n(E(120, 182, 9), GOLD), hand: W, boots: '#33293f' }));
add('people', 'drummer', 'Drummer Kid', () => person({ hat: ['beanie', '#8a5a3c', '#e8c48c'], hair: 'short', hc: '#2d1d1b', skin: 3, coat: '#e0903f', trim: '#8a5a3c', front: f(R(84, 172, 72, 38, 8), RED, l('M84 178L102 206L120 178L138 206L156 178', GOLD, 5), 4) + f(E(120, 174, 37, 9), W, '', 3) + l('M72 166L112 172M168 166L128 172', K, 9) + l('M72 166L112 172M168 166L128 172', '#e8c48c', 4) }));
add('people', 'angel', 'Angel', () => person({ hat: 'halo', hair: 'long', hc: '#f3c95b', coat: '#fff', trim: GOLD, skirt: 1, back: wingsBack('#e9f3ff', -6), lash: 1, boots: GOLD, held: ['star', 54, 178] }));
add('people', 'caroler', 'Caroler', () => person({ hat: ['top', '#5b3a2e', GRN], hair: 'side', hc: '#a3552c', coat: '#5b6fb5', trim: '', neck: ['scarf', RED, GOLD], front: g('translate(120 190)', PROP.book(0, 0)), boots: '#5b3a2e' }));
add('people', 'caroler-girl', 'Carol Singer', () => person({ hat: ['muffs', '#b14fd0'], hair: 'long', hc: '#241a24', skin: 1, coat: '#b14fd0', skirt: 1, lash: 1, neck: ['scarf', '#ffd1ec', '#b14fd0'], front: g('translate(120 192)', PROP.book(0, 0)) }));
add('people', 'jack-frost', 'Jack Frost', () => person({ skin: '#d3ecff', hair: 'curly', hc: '#f3fbff', coat: '#3f7fd0', trim: W, elfEars: 1, hat: ['tiara', '#aee3ff', '#fff'], held: ['wand', 50, 176, '#c5ecff'], boots: '#2c5a9c', fc: { cheek: '#7fb4ff' }, neck: ['ruff', '#eaf8ff'] }));
add('people', 'snow-queen', 'Snow Queen', () => person({ hair: 'long', hc: '#cfe3ff', hat: 'tiara', coat: '#7fc4f0', trim: W, skirt: 1, lash: 1, back: cape('#5a7de0'), neck: ['ruff'], bodyMark: spots([[96, 186], [144, 180], [120, 198], [104, 168]], '#fff', 4), boots: '#5a7de0' }));
add('people', 'sugar-plum', 'Sugar Plum Fairy', () => person({ hair: 'side', hc: '#7a3f8c', bun: 1, hat: ['tiara', '#ffd6f3', '#d05ac0'], coat: '#d678d0', trim: '#ffd6f3', skirt: 1, lash: 1, skin: 2, back: both(f('M98 166Q44 90 24 120Q22 154 60 166Q34 180 48 198Q72 202 98 182Z', '#f6d9ff', '', 5)), held: ['wand', 50, 176, '#ff9fe0'], boots: '#d05ac0' }));
add('people', 'ballerina', 'Ballerina', () => person({ hair: 'side', hc: '#2d1d1b', bun: 1, skin: 4, coat: '#ff9fc0', trim: '', lash: 1, legs: '#ffd1e0', boots: '#ff7fae', front: f('M62 194Q56 180 78 180Q120 170 162 180Q184 180 178 194Q180 206 164 200Q156 210 144 202Q132 212 120 204Q108 212 96 202Q84 210 76 200Q60 206 62 194Z', '#ffd1e0', '', 5), top: g('translate(-18 -20) scale(1)', bow(138, 44, .6, '#ff5f98')) }));
add('people', 'candy-kid', 'Candy Cane Kid', () => person({ hat: ['beanie', W, RED], coat: W, trim: '', hair: 'short', hc: '#e2863c', bodyMark: stripes(RED, 11), legs: RED, boots: RED, hand: RED, held: ['cane', 52, 182] }));
add('people', 'king-gold', 'King of Gold', () => person({ hat: 'crown', beard: '#6b4531', skin: 2, coat: '#8a2f6b', trim: GOLD, back: cape('#c0418f'), held: ['gift', 54, 184, GOLD, RED] }));
add('people', 'king-frank', 'King of Incense', () => person({ hat: ['crown', '#e9eef7', '#2f9e8f'], beard: W, skin: 1, coat: '#1f7f78', trim: '#e9eef7', back: cape('#2fae9f'), held: ['candle', 56, 178] }));
add('people', 'king-myrrh', 'King of Myrrh', () => person({ hat: ['crown', GOLD, '#3b6fd6'], beard: '#241a24', skin: 4, coat: '#2f4fb0', trim: GOLD, back: cape('#4a74e0'), held: ['gift', 54, 184, '#7a5cd6', GOLD] }));
add('people', 'shepherd', 'Shepherd', () => person({ skin: 2, hc: '#3a2420', coat: '#a77b52', trim: '#e8d3ae', hood: '#e8d3ae', bodyMark: l('M96 150V210M144 150V210', '#8a6240', 5), top: bend('M68 78Q120 56 172 78', '#d0684c', 7), held: ['cane', 50, 176] }));
add('people', 'grump', 'Mr Grump', () => critter({ fur: '#8fc63d', belly: '#b9de6b', ears: 'none', nose: ['dot', '#4f7a1c', 116], muz: '#b9de6b', hat: 'santa', hatT: 'translate(12 2) scale(.9)', coat: RED, paws: W, feet: '#33293f', back: fluff([[66, 118, 10], [62, 104, 10], [68, 132, 10], [174, 118, 10], [178, 104, 10], [172, 132, 10]], '#8fc63d'), bodyMark: n('M112 150H128V214H112Z', W), fc: { cheek: '#e6f06b' }, over: M === 'idle' ? l('M88 86L108 94M152 86L132 94', '#33141f', 6) : '' }));
add('people', 'krampus', 'Little Krampus', () => critter({ fur: '#5b3f4f', belly: '#8a6276', ears: 'side', inner: '#c98aa0', nose: ['dot', '#2b1a24', 116], antlers: '', back: both(f('M92 66Q66 50 74 14Q96 24 108 58Z', '#e6c99a', l('M70 40L104 32M74 54L108 46', '#b9925f', 4), 4)), neck: 'chain', white: 1, tail: l('M150 200Q200 206 194 166', K, 13) + l('M150 200Q200 206 194 166', '#5b3f4f', 6) + f('M194 168L182 154L196 140L208 156Z', RED, '', 3) }));
add('people', 'spirit', 'Christmas Spirit', () => thing({ legs: 0, x: 62, y: 142, glove: '#f3efff', art: f('M58 200Q52 48 120 46Q188 48 182 200Q184 222 166 210Q152 200 142 214Q130 226 118 212Q106 200 94 214Q76 224 58 200Z', '#f3efff'), face: { y: 106, s: 1.12 }, hat: 'wreath', hatT: 'translate(0 -10)', held: ['candle', 40, 152] }));
add('people', 'grandma', 'Grandma Joy', () => person({ hair: 'curly', hc: '#cfc4dc', glasses: '#a34fb0', coat: '#c93a48', trim: GRN, skin: 1, skirt: 1, bodyMark: n('M120 158L134 178H128L140 196H100L112 178H106Z', '#3aa864') + spots([[116, 186], [126, 178]], GOLD, 3), held: ['mug', 58, 184], lash: 1 }));
add('people', 'grandpa', 'Grandpa Jolly', () => person({ hat: ['cap', '#6d7f9c'], beard: '#d7d2de', glasses: '#4a3040', coat: '#3f8f5c', trim: RED, skin: 2, held: ['mug', 58, 184] }));
add('people', 'skier', 'Skier', () => person({ hat: ['beanie', '#ff7a45', GOLD], hair: 'side', hc: '#5a2f25', coat: '#ff7a45', trim: '#33405f', legs: '#33405f', back: l('M60 224H116M124 224H180', K, 12), top: HAT.goggles(), front: l('M58 225H112M128 225H182', '#6cc6f5', 6), held: ['ski', 50, 194] }));
add('people', 'skater', 'Ice Skater', () => person({ skin: 2, hood: '#6cc6f5', coat: '#7a5cd6', trim: W, skirt: 1, lash: 1, legs: '#4a3a80', boots: W, headMark: n('M60 50H180V80Q120 58 60 80Z', '#6cc6f5'), neck: ['scarf', '#6cc6f5', W], front: l('M84 226H116M124 226H156', K, 5) }));
add('people', 'pirate', 'Captain Eggnog', () => person({ hat: 'pirate', beard: '#c9682e', coat: '#a32638', trim: GOLD, belt: 1, bodyMark: n('M108 150H132V210H108Z', W), held: ['mug', 58, 184] }));

// Animals
add('animals', 'santa-cat', 'Santa Paws', () => critter({ head: 'cat', fur: '#f9aa58', ears: 'cat', nose: 'heart', hat: 'santa', neck: 'bell', iris: '#4f9a4a', fc: { wink: 1 }, mark: l('M58 104H78M60 118H78M182 104H162M180 118H162', '#d97f2c', 6), tail: bend('M150 206Q212 202 204 148Q200 136 190 142', '#f9aa58', 15) }));
add('animals', 'black-cat', 'Tinsel the Cat', () => critter({ head: 'cat', fur: '#5f5488', belly: '#8d80bd', ears: 'cat', inner: '#ff9fc4', muz: '', nose: 'heart', white: 1, iris: '#e0a020', neck: 'lights', tail: bend('M150 206Q212 202 204 148Q200 136 190 142', '#5f5488', 15), front: l('M66 86Q98 98 128 66Q146 52 168 80', '#3f9f68', 5) + [[78, 92, RED], [104, 88, GOLD], [130, 68, '#4db8ff'], [156, 70, '#ff7fd0']].map(a => o(E(a[0], a[1], 7, 8), a[2], 2.6)).join('') }));
add('animals', 'corgi', 'Corgi', () => critter({ head: 'fox', fur: '#f7ac58', ears: 'fox', inner: '#ffd9b8', muz: W, mark: n('M120 48Q108 72 111 98Q86 108 80 160H160Q154 108 129 98Q132 72 120 48Z', W), neck: ['scarf', GRN], fc: { my: 24, grin: 1 }, tail: f('M156 190Q184 164 190 184Q188 202 160 206Z', W) }));
add('animals', 'husky', 'Husky', () => critter({ head: 'fox', fur: '#7d8fb5', ears: 'cat', inner: '#e3e9f5', iris: '#4db8ff', mark: n('M120 88Q112 66 90 74Q62 90 66 124Q80 160 120 160Q160 160 174 124Q178 90 150 74Q128 66 120 88Z', '#fff'), muz: '#fff', neck: ['bell', RED], tail: f('M148 206Q220 210 206 146Q188 124 172 146Q184 176 144 182Z', '#7d8fb5', n(E(192, 136, 22, 20), '#fff')) }));
add('animals', 'puppy', 'Present Pup', () => critter({ head: 'pear', fur: '#fff3e2', ears: 'flop', earC: '#b87a4a', mark: n(E(150, 96, 28, 30), '#e8b27c'), neck: 'none', front: HAT.bow(RED), coat: '#4a9fe0', bodyMark: n('M112 140H128V226H112ZM60 180H180V194H60Z', GOLD), paws: '#fff3e2', feet: '#fff3e2' }));
add('animals', 'dachshund', 'Sausage Dog', () => critter({ head: 'long', fur: '#a0603c', belly: '#e8b080', ears: 'flop', earC: '#7f452a', muz: '', nose: 'none', hat: 'elf', neck: ['scarf', RED, GRN], fc: { y: 90, mouth: 0 }, mark: both(n(E(100, 68, 6.5), '#e8b080')), over: f('M82 128Q86 106 120 106Q154 106 158 128Q156 160 120 160Q84 160 82 128Z', '#e8b080', '', 5) + f(E(120, 114, 14, 10), '#5a3040', '', 3, 3) + shine(115, 110, 4, 2.4) + lips(136, 11), tail: bend('M156 204Q192 200 204 170', '#a0603c', 11) }));
add('animals', 'bunny', 'Snow Bunny', () => critter({ head: 'pear', fur: '#fff', belly: '#ffe9ef', ears: 'bunny', nose: 'heart', neck: ['scarf', '#ff8fb8'], iris: '#c0416a', fc: { grin: 0 }, over: M === 'idle' ? o(R(114, 132, 12, 11, 2), '#fff', 2.6) : '' }));
add('animals', 'mouse', 'Not a Creature', () => critter({ head: 'mouse', fur: '#c3bcd6', belly: '#efeaf8', ears: 'big', nose: ['dot', '#ff7d93', 119], hat: ['party', '#4a74d0'], hatT: 'translate(48 14) scale(.6)', neck: 'none', held: ['candle', 56, 178], over: l('M88 126l-22 -3M89 133l-21 5M152 126l22 -3M151 133l21 5', '#8d84a8', 3), tail: bend('M150 208Q220 216 210 166Q204 150 196 162', '#ff9fb2', 6) }));
add('animals', 'hamster', 'Hamster', () => egg({ shape: 'tubby', fur: '#f7c680', web: 0, feet: '#ffb0a8', wings: 0, nose: ['dot', '#ff7d93'], fy: 116, still: 1, mark: both(n(E(70, 146, 34, 30), W)) + n(E(120, 192, 46, 36), W) + n('M108 50H132L125 92H115Z', W), back: both(f(E(72, 76, 18), '#f7c680', '', 4) + n(E(73, 78, 9), PINK)), fc: { gap: 28, my: 24 }, over: both(f(E(98, 178, 13, 10), '#f7c680', '', 3)) + f(E(120, 174, 20), '#d9964f', spots([[112, 168], [126, 170], [118, 182]], '#6b3b24', 3.4), 3), front: g('translate(18 6)', holly(142, 60, .9)) }));
add('animals', 'hedgehog', 'Hedgehog', () => critter({ head: 'mouse', fur: '#f3d6b0', belly: '#fdf0da', ears: 'small', earC: '#d9a878', nose: ['dot', '#5a3040', 118], back: f(star(120, 100, 86, .8, 15), '#8d6250') + l(star(120, 100, 62, .84, 13), '#b58871', 4), tail: f(star(120, 176, 62, .84, 13), '#8d6250'), mark: n('M40 40H200V88Q176 70 158 86Q146 70 134 84Q120 68 106 84Q94 70 82 86Q64 70 40 88Z', '#8d6250'), neck: ['bell', RED], front: both(o(E(84, 40, 7), RED, 3)) + holly(120, 50, .9) }));
add('animals', 'squirrel', 'Squirrel', () => critter({ head: 'mouse', fur: '#d47844', ears: 'cat', inner: '#ffd0b0', neck: ['scarf', '#f0b030', W], muz: W, tail: f('M140 212Q236 222 226 128Q216 56 168 72Q148 86 164 102Q192 100 190 134Q184 170 138 184Z', '#e8925c', l('M160 202Q212 200 208 132Q202 88 172 84', '#ffc59a', 8)), held: '', low: f('M100 184Q120 176 140 184Q142 210 120 214Q98 210 100 184Z', '#c98b4a', '', 4) + f('M94 186Q120 164 146 186Q120 196 94 186Z', '#8a5a3c', '', 3) + l('M120 174V166', '#6b3f2c', 5), still: 1 }));
add('animals', 'raccoon', 'Gift Bandit', () => critter({ head: 'fox', fur: '#a9b2c8', belly: '#e8ecf5', ears: 'round', inner: '#5f688a', muz: '#fff', mark: n('M120 88Q92 66 50 98V130Q92 132 114 112H126Q148 132 190 130V98Q148 66 120 88Z', '#5f688a') + l('M50 92Q88 64 114 82M190 92Q152 64 126 82', '#fff', 6), white: 1, neck: 'none', held: ['gift', 54, 184, RED, W], tail: bend('M148 206Q214 212 208 150', '#a9b2c8', 24) + `<path d="M148 206Q214 212 208 150" fill="none" stroke="#5f688a" stroke-width="24" stroke-linecap="butt" stroke-dasharray="11 14"/>` }));
add('animals', 'red-fox', 'Red Fox', () => critter({ head: 'fox', fur: '#f58a48', ears: 'fox', inner: '#7a3a3a', muz: '', mark: both(n('M120 134Q100 98 44 108V170H120Z', W)), nose: ['dot', '#4a2038', 124], iris: '#b8641a', feet: '#7a3a3a', paws: '#7a3a3a', neck: ['scarf', '#2f9e8f', W], tail: f('M146 210Q226 216 218 144Q204 106 178 126Q188 172 142 184Z', '#f58a48', n(E(206, 126, 30, 28), W)) }));
add('animals', 'bear', 'Brown Bear', () => critter({ head: 'pear', fur: '#b8794a', belly: '#f0c9a0', ears: 'round', inner: '#f0c9a0', hat: ['beanie', GRN, W], neck: ['scarf', GRN, W], held: ['mug', 56, 186] }));
add('animals', 'panda', 'Panda', () => critter({ head: 'wide', fur: '#fff', belly: '#fff', ears: 'round', earC: '#4b4466', inner: '#6f6690', paws: '#4b4466', feet: '#4b4466', mark: both(g('rotate(26 94 110)', n(E(94, 111, 19, 24), '#4b4466'))), white: 1, fc: { y: 108, my: 24 }, nose: ['dot', '#4b4466', 122], neck: 'scarf', bodyMark: n('M60 140H180V172Q120 182 60 172Z', '#4b4466') }));
add('animals', 'owl', 'Snowy Owl', () => egg({ fur: '#eef2fb', wings: '#cfdaee', mark: both(n(E(94, 114, 32, 32), '#fff')) + n(E(120, 188, 42, 40), '#fff') + spots([[96, 72], [120, 64], [144, 72], [108, 82], [132, 82]], '#aab9d8', 4) + l('M96 172l7 7l7 -7M130 172l7 7l7 -7M113 190l7 7l7 -7', '#aab9d8', 4), back: both(f('M66 98Q58 56 68 46Q92 56 104 70Z', '#eef2fb', '', 4)), white: 1, iris: '#e0a020', cheek: '', neck: ['tie', '#3b6fd6'] }));
add('animals', 'brown-owl', 'Wise Owl', () => egg({ fur: '#b0774d', wings: '#8f5c39', mark: both(n(E(94, 114, 33, 33), '#ffe9cc')) + n(E(120, 188, 42, 40), '#f3d9b0') + l('M96 172l7 7l7 -7M130 172l7 7l7 -7M113 190l7 7l7 -7', '#c08f62', 4), back: both(f('M66 98Q54 52 64 42Q92 56 104 70Z', '#b0774d', '', 4)), white: 1, cheek: '', fc: { glasses: '#e0a020', s: 1.1 }, hat: 'santa', hatT: 'translate(30 -2) rotate(6 120 60) scale(.76)', front: g('translate(120 184)', PROP.book(0, 0)) }));
add('animals', 'robin', 'Robin', () => egg({ shape: 'tubby', fur: '#b0805c', wings: '#94664a', mark: n('M120 92Q92 78 70 106Q58 150 80 184Q120 206 160 184Q182 150 170 106Q148 78 120 92Z', '#ff7a4a') + n(E(120, 216, 50, 26), W), hat: 'santa', hatT: 'translate(-4 -2) scale(1.03)', fy: 120, cheek: '#ffb03a', back: f('M150 196Q196 200 214 176Q212 214 160 218Z', '#94664a', '', 4) }));
add('animals', 'dove', 'Peace Dove', () => egg({ fur: '#fff', belly: '', wings: '#e3ebfb', hat: 'halo', hatT: 'translate(0 -4)', back: f('M148 188Q196 176 222 188Q204 198 216 210Q190 208 156 216Z', '#e3ebfb', '', 4), front: g('translate(134 140) rotate(24)', l('M0 0Q20 8 42 0', '#3f8f5c', 4) + o(E(14, -5, 9, 5), '#4fbf7c', 2.6) + o(E(28, 11, 9, 5), '#4fbf7c', 2.6) + o(E(40, -5, 9, 5), '#4fbf7c', 2.6)), iris: '#5a7de0' }));
add('animals', 'partridge', 'Partridge', () => egg({ shape: 'tubby', fur: '#d4a878', wings: '#b5845a', mark: n('M30 40H210V124Q176 88 146 104Q130 112 120 100Q110 112 94 104Q64 88 30 124Z', '#9c6a48') + n(E(120, 196, 54, 40), '#f7e6c8') + l('M72 176Q120 192 168 176M66 194Q120 212 174 194', '#d4a878', 5), fy: 122, front: g('translate(118 40) scale(1.1)', f('M4 -22Q14 -20 12 -8Q24 4 14 16Q2 24 -8 14Q-16 2 -4 -8Q-4 -18 4 -22Z', '#d6e252', '', 4) + o('M6 -22Q14 -34 26 -28Q20 -16 6 -22Z', GRN, 3)) }));
add('animals', 'goose', 'Goose a-Laying', () => egg({ shape: 'slim', fur: '#fff', belly: '', wings: '#e3ebfb', nose: 'bill', fy: 92, feet: '#ff9f2e', front: g('translate(0 -8)', HAT.bow('#4a9fe0')) + g('translate(0 6)', NECK.scarf('#4a9fe0', W)), back: f('M150 180Q196 170 210 142Q222 200 156 214Z', '#e3ebfb', '', 4) }));
add('animals', 'turkey', 'Runaway Turkey', () => egg({ shape: 'slim', fur: '#b8794a', belly: '#e8b27c', wings: '#8f5533', fy: 98, back: [-78, -54, -28, 0, 28, 54, 78].map((a, i) => g(`rotate(${a} 120 146)`, f(E(120, 74, 24, 46), [RED, '#ffb62e', '#2fae9f', '#ff8a45', '#2fae9f', '#ffb62e', RED][i], n(E(120, 52, 11, 16), '#fff', .35), 5))).join(''), over: o('M130 124Q146 136 138 156Q124 152 126 130Z', RED, 3) }));
add('animals', 'duck', 'Mr Quackers', () => egg({ shape: 'tubby', fur: '#ffe066', belly: '#fff0a0', wings: '#ffcf3f', nose: ['bill', '#ff8a2b'], fy: 110, hat: 'santa', hatT: 'translate(-4 -2) scale(1.03)', back: f('M158 190Q200 184 208 150Q226 196 170 216Z', '#ffcf3f', '', 4) }));
add('animals', 'sheep', 'Woolly Sheep', () => critter({ head: 'long', fur: '#74607a', belly: '', ears: 'side', earC: '#74607a', inner: '#e8b4c4', white: 1, muz: '', nose: ['heart', '#ff9fb2'], fc: { y: 104 }, back: fluff(wool(120, 96, 56, 48, 12, 19), '#fdf7ee'), tail: fluff(wool(120, 186, 46, 28, 12, 17), '#fdf7ee'), coat: '#fdf7ee', paws: '#74607a', feet: '#74607a', front: fluff([[80, 68, 16], [100, 56, 18], [124, 52, 18], [146, 58, 17], [160, 72, 14], [114, 68, 15], [136, 70, 14]], '#fdf7ee'), neck: 'bell' }));
add('animals', 'goat', 'Billy Goat', () => critter({ head: 'long', fur: '#f1e8dc', ears: 'side', nose: 'heart', fc: { y: 98 }, back: both(f('M100 64Q68 56 58 12Q96 18 116 56Z', '#c9ad8a', l('M62 32L88 26M74 48L100 38', '#a5866a', 4), 4)), over: f('M100 150Q120 204 140 150Q120 162 100 150Z', '#d9c9b6', '', 3), neck: 'none', low: '' }));
add('animals', 'donkey', 'Little Donkey', () => critter({ head: 'long', fur: '#a3abc2', ears: 'bunny', inner: '#f3cfd8', muz: '', nose: 'none', fc: { y: 90, mouth: 0 }, over: f('M74 130Q80 108 120 108Q160 108 166 130Q164 160 120 160Q76 160 74 130Z', '#f1eff6', both(n(E(106, 120, 4, 5.5), '#5a5470')), 5) + lips(138, 11), front: f('M100 66Q96 38 120 26Q144 38 140 66Q120 82 100 66Z', '#5f688a', '', 4), neck: ['lights'], tail: bend('M154 206Q196 208 202 184', '#a3abc2', 8) + f(E(203, 178, 10, 13), '#5f688a', '', 3) }));
add('animals', 'cow', 'Moo-rry Christmas', () => critter({ head: 'long', fur: '#fff', ears: 'side', inner: '#ffc2cc', muz: '', nose: 'none', fc: { y: 90, mouth: 0 }, mark: n(E(82, 76, 32, 34), '#6a5674'), white: 1, over: f('M72 130Q78 108 120 108Q162 108 168 130Q166 160 120 160Q74 160 72 130Z', '#ffc2cc', both(n(E(104, 122, 5, 6.5), '#a34f6a')), 5) + lips(140, 11), bodyMark: n(E(152, 202, 22), '#6a5674') + n(E(82, 172, 14), '#6a5674'), back: both(f('M96 60Q70 54 68 28Q94 32 112 52Z', '#f7e2b8', '', 3)), neck: 'bell', feet: '#6a5674', tail: bend('M154 206Q200 204 206 170', '#fff', 7) + f(E(207, 164, 9, 12), '#6a5674', '', 3) }));
add('animals', 'pig', 'Pig in a Blanket', () => critter({ head: 'wide', fur: '#ffb9ca', belly: '#ffd3dd', ears: 'cat', inner: '#ff8fa8', nose: 'none', muz: '', fc: { y: 104, mouth: 0, gap: 32 }, over: f(E(120, 122, 25, 17), '#ff97b0', both(n(E(111, 122, 4, 6), '#a8385f')), 4) + g('translate(0 8)', lips(136, 9)), coat: '#c9693f', bodyMark: l('M60 176Q120 192 180 176M60 198Q120 214 180 198', '#ffe0c7', 8), paws: '#ffb9ca', feet: '#ff97b0', neck: ['scarf', '#c9693f', '#ffe0c7'] }));
add('animals', 'camel', 'Desert Camel', () => critter({ tall: 1, head: 'long', fur: '#e8b878', belly: '#f7e0b8', ears: 'small', inner: '#ffc2a8', muz: '', nose: 'none', fc: { y: 88, mouth: 0, lash: 1 }, over: f('M74 128Q80 106 120 106Q160 106 166 128Q164 160 120 160Q76 160 74 128Z', '#f7e0b8', both(l('M100 118q6 4 10 0', '#9a6a45', 4)), 5) + lips(136, 12), tail: f('M120 200Q132 116 172 118Q216 120 214 206Q180 222 130 214Z', '#e8b878', '', 9) + f('M142 140Q172 96 204 140Q210 160 212 178Q176 166 138 178Z', '#c0418f', l('M142 166Q176 150 210 164M150 140Q174 128 198 140', GOLD, 5), 5) + spots([[150, 180], [176, 174], [202, 180]], GOLD, 5), front: f('M96 58Q92 30 120 34Q148 26 144 58Q120 72 96 58Z', '#b5824a', '', 4), neck: ['bell', '#c0418f'], still: 1 }));
add('animals', 'llama', 'Fa-la-la Llama', () => critter({ tall: 1, head: 'long', fur: '#fff3e0', belly: '#fff', ears: 'bunny', inner: '#ffc4b8', fc: { lash: 1, y: 98 }, nose: 'heart', front: fluff([[92, 62, 16], [112, 50, 18], [134, 52, 17], [150, 64, 14], [120, 66, 14]], '#fff3e0'), neck: ['wreath'], coat: '#fff3e0', bodyMark: n('M50 178H190V198H50Z', RED) + l('M66 188l9 -7l9 7l9 -7l9 7l9 -7l9 7l9 -7l9 7l9 -7l9 7l9 -7l9 7', GOLD, 4), tail: fluff([[186, 184, 14], [196, 172, 11]], '#fff3e0') }));

// Tropical pals
add('jungle', 'tiger', 'Malayan Tiger', () => critter({ head: 'wide', fur: '#ffa550', ears: 'round', inner: W, muz: W, nose: 'heart', hat: 'santa', neck: 'none', iris: '#c98a10', fc: { y: 108, gap: 28 }, mark: both(n(E(76, 140, 24, 18), W)) + l('M50 100L74 106M50 118L72 118M190 100L166 106M190 118L168 118M96 62L102 78M144 62L138 78', '#6b2f40', 7), bodyMark: l('M66 176L88 181M174 176L152 181M66 196L86 199M174 196L154 199', '#6b2f40', 6), tail: bend('M150 206Q216 202 206 142', '#ffa550', 16) + `<path d="M150 206Q216 202 206 142" fill="none" stroke="#6b2f40" stroke-width="16" stroke-linecap="butt" stroke-dasharray="6 14"/>` }));
add('jungle', 'orangutan', 'Orangutan', () => critter({ head: 'pear', fur: '#e8743c', belly: '#f79a62', ears: 'none', nose: 'none', mark: n('M120 78Q98 62 80 84Q64 112 70 138Q90 160 120 158Q150 160 170 138Q176 112 160 84Q142 62 120 78Z', '#f7cfae'), muz: '', back: fluff([[60, 88, 17], [50, 112, 17], [54, 136, 16], [180, 88, 17], [190, 112, 17], [186, 136, 16], [84, 62, 16], [104, 50, 16], [128, 46, 17], [150, 58, 16]], '#e8743c'), over: both(n(E(114, 118, 3, 4), '#a35a3a')), neck: ['lights'], paws: '#f7cfae', feet: '#f7cfae', fc: { y: 100, my: 27, grin: 1 } }));
add('jungle', 'tapir', 'Malayan Tapir', () => critter({ head: 'long', fur: '#574f70', belly: '', ears: 'round', inner: W, muz: '', nose: 'none', white: 1, coat: '#f6f2fa', paws: '#574f70', feet: '#574f70', fc: { mouth: 0, y: 90 }, over: f('M94 112Q120 94 146 112Q152 148 138 162Q130 170 120 164Q110 170 102 162Q88 148 94 112Z', '#756b96', both(n(E(112, 154, 3.4, 4.4), '#3a3050')) + l('M104 122Q120 116 136 122M103 134Q120 128 137 134', '#574f70', 3), 4), neck: 'none', bodyMark: n('M60 140H180V160Q120 176 60 160Z', '#574f70'), front: HAT.bow(RED) }));
add('jungle', 'hornbill', 'Hornbill', () => egg({ fur: '#4a4568', wings: '#3f3a5c', nose: 'none', white: 1, mark: n(E(120, 200, 44, 40), W), fc: { mouth: 0, gap: 30 }, fy: 110, feet: '#a59cc0', back: f('M150 190Q196 186 214 160Q222 206 160 216Z', '#fff', n('M176 150H196V220H176Z', '#4a4568'), 4), over: f('M84 70Q90 30 142 34Q178 42 166 66Q144 56 122 88Z', '#ff7a45', n('M136 24H186V80H146Z', GOLD), 5) + f('M94 122Q120 98 146 122Q148 170 112 184Q120 154 94 122Z', '#ffc53d', l('M118 116Q132 144 118 176', '#e08a1c', 4), 5) }));
add('jungle', 'sun-bear', 'Sun Bear', () => critter({ head: 'pear', fur: '#5d4a60', belly: '', ears: 'small', inner: '#9a7f9c', muz: '#f0c08a', bodyMark: n('M70 150Q120 216 170 150L158 142Q120 188 82 142Z', GOLD), white: 1, neck: 'none', hat: ['beanie', '#ff7a45', GOLD], fc: { grin: 1 } }));
add('jungle', 'monkey', 'Cheeky Monkey', () => critter({ head: 'plush', fur: '#9c6a48', belly: '#f3cda6', ears: 'none', back: both(f(E(56, 104, 24), '#9c6a48', '', 4) + n(E(55, 105, 14), '#f3cda6')), mark: n('M120 82Q98 62 80 84Q66 112 82 138Q120 162 158 138Q174 112 160 84Q142 62 120 82Z', '#f3cda6'), nose: ['dot', '#7a4a34', 117], hat: ['party', GRN], hatT: 'translate(48 14) scale(.6)', fc: { wink: 1, grin: 1 }, tail: bend('M150 206Q226 210 214 152Q200 126 186 146Q182 160 194 162', '#9c6a48', 9), neck: ['tie', RED], held: '' }));
add('jungle', 'elephant', 'Elephant', () => critter({ head: 'plush', fur: '#a9c0de', belly: '#d3e2f5', ears: 'none', back: both(f('M86 70Q20 32 10 96Q18 156 80 142Z', '#a9c0de', n('M78 84Q36 62 28 98Q34 134 76 128Z', '#ffc2cc'), 6)), muz: '', nose: 'none', fc: { mouth: 0, y: 98, gap: 28 }, over: f('M102 112Q120 100 138 112Q138 144 152 150Q164 152 164 138Q178 140 176 156Q164 178 140 170Q104 158 102 112Z', '#bdd1ec', l('M105 124H136M108 138H138', '#86a0c6', 3), 4), hat: 'santa', neck: 'none', low: '', still: 1 }));
add('jungle', 'crocodile', 'Croc-in-a-Box', () => critter({ head: 'wide', fur: '#6cc566', belly: '#e3f5a8', ears: 'none', nose: 'none', muz: '', back: both(f(E(88, 66, 24), '#6cc566', '', 4)), fc: { y: 72, gap: 32, mouth: 0, white: 1, s: .95, cheek: '' }, over: f('M44 124Q44 98 80 104Q120 90 160 104Q196 98 196 124Q196 152 160 152H80Q44 152 44 124Z', '#86d47c', both(n(E(104, 108, 4.4, 5.4), '#2f6b3a') + n(E(66, 122, 9, 6), '#ff8fa3', .7)), 5) + (M === 'sad' ? l('M60 140Q120 118 180 140', '#2f6b3a', 4) : l('M60 126Q120 146 180 126', '#2f6b3a', 4)) + [74, 94, 114, 134, 154].map(x => o(`M${x} ${M === 'sad' ? 130 : 134}l6 11l7 -10Z`, '#fff', 2.4)).join(''), neck: 'none', tail: f('M146 210Q214 222 226 170Q194 186 152 176Z', '#6cc566', '', 5), low: g('translate(0 14)', NECK.tie(RED)) }));
add('jungle', 'dino', 'Tree Rex', () => critter({ head: 'pear', fur: '#5fd09c', belly: '#e3fbd0', ears: 'none', nose: 'none', muz: '', back: [-66, -40, -14, 12, 38, 64].map((a, i) => g(`rotate(${a} 120 106)`, f('M100 62L120 22L140 62Z', i % 2 ? GOLD : RED, '', 3))).join(''), over: both(n(E(110, 120, 3.4, 4.4), '#2f7a5a')), fc: { my: 27, grin: 1 }, mark: spots([[84, 70, 7], [98, 60, 4], [156, 74, 6]], '#3fb07e'), neck: 'lights', tail: f('M140 212Q216 228 230 164Q194 184 146 172Z', '#5fd09c', '', 6) }));
add('jungle', 'dragon', 'Festive Dragon', () => critter({ head: 'pear', fur: '#f05560', belly: '#ffe0a0', ears: 'side', inner: '#ffc0b0', nose: 'none', muz: '#ff8f88', antlers: GOLD, back: '', tail: wingsBack('#ffb04a', 6) + f('M140 214Q206 226 218 180L204 178L222 156L236 178L226 182Q222 236 140 224Z', '#f05560', '', 4), over: both(n(E(112, 119, 3.4, 4.4), '#8a2038') + bend('M92 124Q70 118 54 134', GOLD, 3)), fc: { my: 25, grin: 1 }, neck: 'bell' }));
add('jungle', 'unicorn', 'Unicorn', () => critter({ head: 'long', fur: '#fff', belly: '#f3e8ff', ears: 'cat', nose: ['heart', '#d678d0'], muz: '#ffe3f3', iris: '#8a4fd0', fc: { lash: 1, y: 98 }, feet: '#c9a5f0', paws: '#c9a5f0', back: f('M146 52Q214 56 196 112Q216 140 188 170Q162 166 158 130Z', '#ff9fd0', l('M170 70Q190 92 178 118Q190 136 180 154', '#8fd0ff', 9), 5), front: f('M104 56L120 10L136 56Z', GOLD, l('M100 48L140 34M106 34L134 22', '#fff1b8', 5), 3) + f('M116 52Q80 40 62 82Q80 70 92 84Q104 66 116 52Z', '#8fd0ff', '', 3) + f('M122 52Q158 40 178 82Q160 70 148 84Q136 66 122 52Z', '#ff9fd0', '', 3), neck: ['wreath'], tail: f('M146 206Q210 214 206 166Q196 150 184 164Q186 184 144 188Z', '#ff9fd0', l('M156 200Q194 200 194 172', '#8fd0ff', 8), 5) }));
add('jungle', 'frog', 'Frosty Frog', () => critter({ head: 'wide', fur: '#8bdc62', belly: '#eefcc8', ears: 'none', nose: 'none', muz: '', back: both(f(E(84, 66, 28), '#8bdc62', '', 5)), fc: { y: 66, gap: 36, mouth: 0, white: 1, cheek: '' }, over: both(n(E(70, 122, 11, 8), '#ff8fa3', .75)) + (M === 'happy' || M === 'idle' ? n('M78 112Q120 124 162 112Q154 150 120 150Q86 150 78 112Z', '#9c1f3c') + n(E(120, 142, 20, 8), '#ff8fa3') : M === 'sad' ? l('M88 138Q120 114 152 138', '#2f6b3a', 5) : l('M82 118Q120 142 158 118', '#2f6b3a', 5)), neck: 'scarf' }));
add('jungle', 'sloth', 'Silent Night Sloth', () => critter({ head: 'wide', fur: '#b8a088', belly: '#e3d3bc', ears: 'none', muz: '', nose: ['dot', '#6b4a3e', 120], mark: n(E(120, 116, 58, 38), '#f7ead6') + both(n('M112 100Q86 92 54 118Q74 134 104 122Z', '#8f7260')), white: 1, fc: { y: 110, my: 24, grin: 0 }, hat: ['santa', '#4a74d0'], neck: 'none', still: 1 }));
add('jungle', 'koala', 'Koala', () => critter({ head: 'plush', fur: '#b3bdd2', belly: '#eef1f8', ears: 'none', back: both(fluff([[50, 58, 15], [66, 42, 15], [84, 46, 14], [44, 78, 14]], '#b3bdd2') + f(E(64, 66, 24), '#b3bdd2', '', 4) + n(E(63, 68, 15), '#ffd3dc')), muz: '', nose: 'none', over: f('M106 112Q106 92 120 92Q134 92 134 112Q134 130 120 130Q106 130 106 112Z', '#5a5578', '', 4) + shine(115, 101, 4, 3), fc: { my: 33, gap: 31 }, neck: ['scarf', '#7a5cd6'] }));
add('jungle', 'capybara', 'Chill Capybara', () => critter({ head: 'box', fur: '#c08f60', belly: '#e0b98a', ears: 'small', inner: '#8a5a45', muz: '', nose: 'none', fc: { y: 86, gap: 34, mouth: 0, cheek: '' }, over: f('M80 128Q82 98 120 98Q158 98 160 128Q158 157 120 157Q82 157 80 128Z', '#a8764c', both(n(E(106, 110, 5, 6), '#5a3630')), 5) + lips(130, 12) + both(n(E(70, 116, 10, 6.5), '#ff6f91', .5)), front: f(E(120, 42, 19, 17), '#ffa53a', '', 4) + o('M120 28Q127 14 140 17Q136 31 120 28Z', GRN, 3), neck: 'none', held: ['mug', 56, 186], still: 1 }));
add('jungle', 'axolotl', 'Axolotl', () => critter({ head: 'wide', fur: '#ffbdd3', belly: '#ffe6ef', ears: 'none', nose: 'none', muz: '', back: both([[-26, 78], [0, 102], [26, 126]].map(a => g(`rotate(${-a[0]} 60 ${a[1]})`, f(`M74 ${a[1] - 9}Q36 ${a[1] - 18} 14 ${a[1]}Q36 ${a[1] + 12} 74 ${a[1] + 9}Z`, '#ff7fae', l(`M66 ${a[1]}H30`, '#ffb0cc', 4), 3))).join('')), fc: { y: 106, gap: 38, my: 14, grin: 1 }, neck: ['wreath'], tail: f('M146 210Q214 220 224 168Q196 178 150 178Z', '#ffbdd3', '', 5) }));
add('jungle', 'shark', 'Santa Jaws', () => egg({ fur: '#7fb0dc', wings: '#6f9fcc', nose: 'none', mark: n('M46 150Q70 128 120 132Q170 128 194 150V230H46Z', '#fff') + l('M60 128v14M70 126v14M180 128v14M170 126v14', '#5d8cba', 3.4), feet: '', back: f('M96 74Q94 24 146 6Q134 42 158 76Z', '#7fb0dc', '', 6) + f('M140 200Q206 214 206 172L190 152Q214 150 220 164Q230 146 240 156Q240 178 226 182Q226 230 140 222Z', '#7fb0dc', '', 4), fc: { mouth: 0, gap: 28 }, fy: 106, over: M === 'sad' ? l('M84 164Q120 134 156 164', '#5d8cba', 5) + [96, 113, 130].map(x => o(`M${x} 152l6 11l7 -10Z`, '#fff', 2.4)).join('') : n('M76 138Q120 152 164 138Q156 178 120 178Q84 178 76 138Z', '#9c1f3c') + n('M80 141L89 156L98 146L108 159L117 148L127 159L137 147L147 157L160 141Q120 152 80 141Z', '#fff') + n(E(120, 170, 18, 6), '#ff8fa3'), hat: 'santa', hatT: 'translate(-2 14) rotate(-14 120 60) scale(.7)', front: '' }));
add('jungle', 'octopus', 'Octo-claus', () => thing({ legs: 0, noArms: 1, x: 60, art: [-1, 1].map(k => [18, 46, 72].map((d, i) => { const x = 120 + k * d, e = 120 + k * (d + 14 + i * 6), yy = M === 'happy' && i === 2 ? 118 : 214 - i * 10; return l(`M${x} 158Q${x + k * 4} 200 ${e} ${yy}`, K, 27) + l(`M${x} 158Q${x + k * 4} 200 ${e} ${yy}`, '#b07fe0', 18); }).join('')).join('') + f('M46 116Q44 50 120 50Q196 50 194 116Q196 178 120 178Q44 178 46 116Z', '#b07fe0', spots([[70, 84], [84, 70], [168, 80]], '#cfa9f2', 7)), face: { y: 118, gap: 28, s: 1.15 }, hat: 'santa', hatT: 'translate(30 0) scale(.76)' }));
add('jungle', 'palm', 'Palmy the Palm', () => thing({ x: 72, y: 154, boots: '#ff7a45', art: f('M98 212Q104 150 96 100H144Q136 150 142 212Z', '#d79a62', l('M90 178H150M90 196H150', '#b0743f', 4)) + [[-78], [-44], [44], [78], [0]].map(a => g(`rotate(${a[0]} 120 84)`, f('M120 92Q92 58 120 8Q148 58 120 92Z', '#3aa864', l('M120 24V84', '#23804a', 4), 5))).join('') + f(R(82, 82, 76, 76, 34), '#d79a62') + [[74, 44, RED], [166, 44, GOLD], [120, 46, '#4db8ff'], [50, 74, '#ff7fd0'], [190, 74, RED]].map(a => o(E(a[0], a[1], 7), a[2], 3)).join('') + f(star(120, 12, 15), GOLD, '', 3), face: { y: 114, gap: 17, s: .92 } }));
add('jungle', 'durian', 'Durian King', () => thing({ x: 46, y: 152, boots: '#8a5a3c', art: f('M112 44V28H130V44Z', '#8a5a3c', '', 3) + f(star(120, 126, 88, .84, 19), '#a8b93c') + spots([[84, 78], [120, 66], [156, 78], [66, 112], [176, 112], [72, 150], [168, 150], [92, 184], [148, 184], [120, 192]], '#d3dc6a', 6), face: { y: 124, s: 1.15, gap: 25 }, hat: 'crown', hatT: 'translate(42 -4) scale(.65)' }));

// Treats
const ginger = (x, extra = {}) => thing({ x: 72, y: 160, legs: 0, noArms: 1, art: (() => { const u = M === 'happy', c = '#c98146'; const arm = l(u ? 'M92 166L48 138' : 'M92 166L52 180', K, 36) + l(u ? 'M92 166L48 138' : 'M92 166L52 180', c, 27) + l(u ? 'M54 134L46 150' : 'M50 170L58 188', W, 4.5); const leg = l('M100 192L88 210', K, 38) + l('M100 192L88 210', c, 29) + l('M78 200L98 210', W, 4.5); return both(arm + leg) + n(R(88, 146, 64, 58, 20), c) + f(E(120, 98, 56, 50), c, '', 7) + n(R(90, 146, 60, 56, 20), c); })() + x, face: { y: 100 }, ...extra });
add('treats', 'gingerbread', 'Gingerbread Man', () => ginger([164, 180, 196].map((y, i) => o(E(120, y, 5.5), [RED, GRN, GOLD][i], 3)).join('') + l('M72 78q8 -10 16 -4q6 -12 18 -6q8 -10 18 -2q10 -8 18 2q12 -4 16 8q8 0 10 8', W, 5), { front: NECK.tie() }));
add('treats', 'gingerbread-girl', 'Gingerbread Girl', () => ginger(f('M90 162Q120 152 150 162L166 196Q120 212 74 196Z', '#ff8fb8', l('M76 190Q120 206 164 190', W, 5), 4), { front: HAT.bow('#ff5f98'), face: { y: 100, lash: 1 } }));
add('treats', 'gingerbread-house', 'Gingerbread House', () => thing({ x: 46, y: 168, boots: GRN, art: f('M120 42L194 114V210H46V114Z', '#d18c50') + f(R(150, 34, 22, 46, 4), '#c98146', '', 3) + f('M120 26L212 112Q212 126 196 122L120 56L44 122Q28 126 28 112Z', W, '', 5) + [[70, 88, RED], [96, 62, GRN], [146, 62, GOLD], [172, 88, '#ff7fd0'], [120, 42, RED]].map(a => o(E(a[0], a[1], 7), a[2], 3)).join('') + f('M102 210V184Q104 170 120 170Q136 170 138 184V210Z', RED, '', 3) + o(E(130, 192, 3), GOLD, 2), face: { y: 130, s: 1.05 } }));
add('treats', 'candy-cane', 'Candy Cane', () => { const d = 'M108 214V92Q108 44 146 44Q184 44 184 86'; return thing({ legs: 0, x: 74, y: 158, art: l(d, K, 57) + l(d, W, 48) + `<path d="${d}" fill="none" stroke="${RED}" stroke-width="48" stroke-linecap="butt" stroke-dasharray="19 25"/>` + l('M92 200V94Q92 32 142 28', '#fff', 5).replace('/>', ' opacity=".55"/>') + f(E(108, 128, 34, 32), W, '', 4), face: { x: 108, y: 124, gap: 16, s: .82 }, front: g('translate(-12 12)', bow(120, 158, 1, GRN)) }); });
add('treats', 'pudding', 'Christmas Pudding', () => thing({ x: 42, y: 150, boots: GRN, art: f(E(120, 134, 82, 76), '#7a4530', spots([[66, 150], [90, 184], [150, 186], [176, 150], [120, 198]], '#4a2420', 6)) + f('M42 112Q46 54 120 54Q194 54 198 112Q194 134 180 122Q172 108 162 124Q150 142 138 124Q126 108 112 126Q98 142 88 122Q76 108 66 124Q46 134 42 112Z', '#fff4dc', '', 6) + holly(120, 54, 1.25), face: { y: 148, s: 1.1, white: 1, my: 19 } }));
add('treats', 'mince-pie', 'Mince Pie', () => thing({ x: 36, y: 156, boots: RED, art: f('M44 130L62 206Q120 220 178 206L196 130Z', '#c0c8d6', l('M66 130L78 210M92 130L98 214M120 130V214M148 130L142 214M174 130L162 210', '#93a0b5', 4)) + f('M32 122q0 -14 14 -14q2 -44 74 -44q72 0 74 44q14 0 14 14q0 14 -14 14q-6 10 -18 4q-8 10 -20 2q-10 10 -22 0q-12 10 -24 0q-12 10 -24 0q-10 8 -20 -2q-12 6 -20 -4q-14 0 -14 -14Z', '#edbb70', '') + n(star(120, 84, 17), '#a8602c'), face: { y: 122, s: .92, my: 14 } }));
add('treats', 'cocoa', 'Hot Cocoa', () => thing({ x: 48, y: 158, boots: '#5b3626', art: l('M180 116Q222 112 218 148Q212 182 176 176', K, 25) + l('M180 116Q222 112 218 148Q212 182 176 176', RED, 16) + f('M52 84H188L180 192Q178 210 160 210H80Q62 210 60 192Z', RED, l('M52 104H190M56 186H184', W, 6)) + f(E(120, 84, 68, 16), '#6b3b24', '', 3) + fluff([[84, 74, 13], [108, 66, 15], [134, 68, 14], [156, 76, 12]], W) + bend('M102 46q-9 -10 0 -18q8 -8 0 -16', '#d3e8fb', 5) + bend('M136 46q-9 -10 0 -18q8 -8 0 -16', '#d3e8fb', 5), face: { y: 140, s: 1.1 } }));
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
add('toys', 'gift', 'Mystery Gift', () => thing({ x: 44, y: 160, boots: GOLD, art: f(R(50, 92, 140, 118, 8), '#4a9fe0', n('M110 80H130V112H110ZM110 190H130V214H110Z', GOLD, .9)) + f(R(40, 74, 160, 32, 8), '#5fb2f0', n('M110 70H130V110H110Z', GOLD)) + bow(120, 62, 1.9, GOLD), face: { y: 150, s: 1.1 } }));
add('toys', 'gift-stack', 'Triple Present', () => thing({ x: 40, y: 178, boots: RED, art: f(R(44, 142, 152, 68, 6), RED, n('M60 130H76V214H60ZM164 130H180V214H164Z', W)) + f(R(62, 76, 116, 68, 6), GRN, spots([[76, 90], [164, 90], [76, 130], [164, 130], [96, 82], [144, 82]], GOLD, 5)) + f(R(84, 32, 72, 46, 6), '#7a5cd6', n('M112 26H128V80H112Z', '#ffd6f3')) + bow(120, 26, .95, '#ffd6f3'), face: { y: 170, s: 1.05 } }));
add('toys', 'bauble', 'Shiny Bauble', () => thing({ x: 44, y: 148, boots: GOLD, art: l('M120 38Q108 14 122 10Q138 12 128 28', K, 5) + f(R(102, 36, 36, 26, 5), GOLD, l('M110 36V62M120 36V62M130 36V62', '#c98b2e', 3), 3) + f(E(120, 134, 78), '#d6336c', l('M36 176q14 -14 28 0t28 0t28 0t28 0t28 0t28 0', GOLD, 7)) + shine(78, 92, 15, 8), face: { y: 134, s: 1.15 } }));
add('toys', 'star', 'Tree-Top Star', () => thing({ x: 58, y: 156, foot: 204, art: f(star(120, 122, 100, .6), GOLD) + shine(108, 62, 10, 4, -65), face: { y: 122, s: 1.12 } }));
add('toys', 'jingle-bell', 'Jingle Bell', () => thing({ x: 44, y: 150, art: f(E(120, 136, 78, 74), GOLD, n('M112 180h16v40h-16Z', K)) + l('M46 172Q120 192 194 172', K, 5) + o(E(120, 180, 11), K, 3) + bow(120, 58, 1.7, RED) + shine(80, 98, 14, 7), face: { y: 128, s: 1.12 } }));
add('toys', 'stocking', 'Stuffed Stocking', () => thing({ legs: 0, x: 70, y: 142, art: g('translate(18 0)', PROP.cane(78, 60)) + g('translate(142 52) scale(1.1)', PROP.gift(0, 0)) + f('M74 82H162V148Q164 160 186 164Q214 172 208 198Q200 220 160 216Q74 214 74 164Z', RED, n(E(208, 194, 32, 36), W) + n(E(80, 216, 26, 28), W)) + f(R(62, 62, 112, 36, 14), W), face: { x: 116, y: 132, gap: 21 } }));
add('toys', 'snow-globe', 'Snow Globe', () => thing({ x: 40, y: 150, legs: 0, noArms: 0, art: f('M58 178H182L196 216Q120 230 44 216Z', '#8a4a36', l('M54 200Q120 212 188 200', GOLD, 5)) + f(E(120, 110, 84, 80), '#a9dcf5', n(E(120, 196, 90, 46), '#fff') + n('M60 172L78 128L96 172Z', '#3aa864') + n('M152 172L166 136L180 172Z', '#3aa864') + spots([[70, 80], [96, 56], [140, 52], [170, 84], [184, 112], [56, 112], [120, 74], [150, 104]], '#fff', 4.4)) + l('M58 78Q72 50 96 42', '#fff', 8), face: { y: 120, s: 1.1 } }));
add('toys', 'wreath', 'Holly Wreath', () => thing({ x: 46, y: 156, boots: RED, art: fluff(wool(120, 122, 64, 62, 15, 21), '#33a35f') + f(E(120, 122, 52, 50), '#e9f7e3', '', 5) + wool(120, 122, 70, 68, 10, 7).map((p, i) => o(E(...p), i % 2 ? GOLD : RED, 3)).join('') + bow(120, 194, 1.35, RED), face: { y: 118 } }));
add('toys', 'candle', 'Cosy Candle', () => thing({ x: 66, y: 156, boots: GOLD, art: f('M120 6Q152 42 142 62Q134 78 120 78Q106 78 98 62Q88 42 120 6Z', '#ff9f2e', n('M120 34Q136 56 128 68Q120 76 112 68Q104 56 120 34Z', '#fff1a8'), 4) + f('M72 92Q74 80 90 82H150Q168 80 168 92V200Q168 210 158 210H82Q72 210 72 200Z', RED) + f('M68 92Q68 78 84 78H156Q172 78 172 92V112Q168 126 160 114Q152 104 146 118V130Q138 140 132 128V112Q122 100 112 114Q104 128 96 114Q86 104 80 118Q70 124 68 110Z', '#fff4dc', '', 4), face: { y: 156 } }));
add('toys', 'light-bulb', 'Fairy Light', () => thing({ x: 52, y: 128, boots: GRN, foot: 208, art: l('M20 34Q70 60 106 34M134 34Q170 60 220 34', '#2b6b45', 7) + f('M120 58Q188 78 184 134Q176 188 120 212Q64 188 56 134Q52 78 120 58Z', '#46b4f5') + f(R(94, 26, 52, 42, 8), GRN, l('M94 40H146M94 54H146', '#1f7a43', 4), 4) + shine(84, 104, 14, 7), face: { y: 130, s: 1.12 } }));
add('toys', 'teddy', 'Teddy Bear', () => critter({ fur: '#e0a96b', belly: '#fff0d6', ears: 'round', inner: '#fff0d6', neck: ['tie', '#c0418f'], bodyMark: l('M120 170V214', '#b9793f', 3) + l('M114 180H126M114 192H126M114 204H126', '#b9793f', 3), mark: '', over: n(heart(150, 126, 0.1), RED), low: g('translate(146 178)', n(heart(0, 0, 7), RED)) }));
add('toys', 'robot', 'Toy Robot', () => thing({ x: 58, y: 170, boots: '#5b6b8a', glove: '#a9b8d0', art: l('M120 44V20', K, 7) + f(E(120, 18, 9), RED, '', 3) + f(R(76, 146, 88, 64, 12), '#d84a55', clip(R(76, 146, 88, 64, 12), '') + n(R(96, 160, 48, 30, 5), '#ffe9b0')) + l('M104 176l8 -8l8 10l8 -12l8 8', RED, 4) + both(f(R(46, 84, 20, 34, 6), GOLD, '', 3)) + f(R(58, 46, 124, 100, 22), '#a9c4e6') + f(R(72, 66, 96, 62, 16), '#e6f7ff', '', 4), face: { y: 92 } }));
add('toys', 'jack-box', 'Jack in the Box', () => thing({ x: 40, y: 180, legs: 0, art: l('M120 158l-16 -8l32 -10l-32 -10l32 -10l-16 -8', K, 13) + l('M120 158l-16 -8l32 -10l-32 -10l32 -10l-16 -8', GOLD, 6) + f(R(54, 152, 132, 70, 6), '#7a5cd6', n(star(120, 188, 24), GOLD) + spots([[74, 170], [166, 170], [74, 204], [166, 204]], '#ffd6f3', 6)) + f(R(44, 142, 152, 20, 6), RED, '', 4) + f(E(120, 82, 46, 42), SKIN[0]) , face: { y: 82, s: .92, nose: 1 }, front: both(f('M118 52Q96 6 58 26Q46 40 52 60Q74 44 84 62Q100 46 118 52Z', GRN, '', 5) + jingle(52, 64, 8)) + NECK.ruff(GOLD).replace(/^/, '<g transform="translate(24 -8) scale(.8)">') + '</g>' + f(E(120, 90, 8, 7), RED, '', 3, 3.4) }));
add('toys', 'rocking-horse', 'Rocking Horse', () => critter({ head: 'long', fur: '#f7ead8', belly: '#f7ead8', ears: 'cat', inner: '#ffc2cc', nose: 'none', muz: '', back: fluff([[176, 66, 13], [184, 88, 13], [182, 112, 13], [172, 134, 12]], RED), fc: { y: 92, mouth: 0 }, over: f('M74 130Q80 108 120 108Q160 108 166 130Q164 160 120 160Q76 160 74 130Z', '#ffd9b8', both(n(E(106, 120, 4, 5.5), '#8a4a3a')), 5) + lips(138, 11), front: f('M100 70Q92 36 122 30Q152 38 140 72Q122 88 100 70Z', RED, '', 4), low: bend('M36 204Q120 246 204 204', RED, 9), coat: '#f3e3cc', bodyMark: n('M70 172H170V194H70Z', '#4a9fe0') + n('M70 190H170V196H70Z', GOLD), neck: ['bell', RED] }));
add('toys', 'train', 'Polar Train', () => thing({ legs: 0, noArms: 1, art: (M === 'sleep' ? '' : fluff([[82, 26, 13], [104, 14, 11], [66, 38, 8]], '#f3f6fb')) + f('M76 74V46H106V74Z', '#33405f', '', 3) + f(R(130, 48, 72, 130, 8), '#2f7f4f', n(R(146, 66, 40, 36, 5), '#fff1a8')) + f(R(122, 38, 88, 18, 7), RED, '', 3) + f(R(34, 70, 126, 108, 42), RED, l('M146 60V190', GOLD, 7)) + f(R(28, 172, 182, 20, 6), GOLD, '', 4) + f('M30 192L12 220H52V192Z', '#33405f', '', 3) + [78, 124, 178].map(x => f(E(x, 204, 20), '#33405f', '', 4) + o(E(x, 204, 8), GOLD, 3)).join(''), face: { x: 90, y: 122, gap: 22, s: 1.05 }, front: g('translate(118 62) scale(.7)', '') }));
add('toys', 'drum', 'Rum-Pum Drum', () => thing({ x: 44, y: 160, boots: '#2f6fd6', art: f('M46 84V186Q48 212 120 212Q192 212 194 186V84Z', '#2f6fd6', l('M46 96L74 200L104 104M194 96L166 200L136 104', W, 5)) + f('M42 176Q120 210 198 176V192Q120 226 42 192Z', GOLD, '', 4) + f(E(120, 84, 78, 26), GOLD, '', 4) + f(E(120, 80, 66, 18), W, '', 4) + l('M84 80L46 30M156 80L194 30', K, 11) + l('M84 80L46 30M156 80L194 30', '#c98b52', 5) + f(E(45, 28, 9), RED, '', 3) + f(E(195, 28, 9), RED, '', 3), face: { y: 142, white: 0 } }));
add('toys', 'mitten', 'Lost Mitten', () => thing({ legs: 0, noArms: 1, art: f('M72 170Q34 158 30 118Q32 96 52 100Q66 106 76 124V82Q80 26 126 26Q176 28 176 84V176H72Z', '#3b9fc9', l('M66 60l14 10l14 -10l14 10l14 -10l14 10l14 -10l14 10l14 -10', W, 5)) + f(R(62, 166, 124, 48, 16), W, l('M86 166V214M106 166V214M126 166V214M146 166V214M166 166V214', '#cfd9e6', 4)), face: { x: 126, y: 112, s: 1.05 }, front: '' }));
add('toys', 'cracker', 'Cracker Jack', () => thing({ x: 72, y: 146, boots: GOLD, art: f('M84 70L64 30L86 40L102 24L120 40L138 24L154 40L176 30L156 70Z', '#ffd98a', '', 4) + f('M84 180L68 214H172L156 180Z', '#ffd98a', '', 4) + f(R(72, 66, 96, 124, 18), '#a32f7f', l('M66 86H176M66 172H176', GOLD, 7) + spots([[86, 100], [154, 100], [86, 158], [154, 158]], '#ff9fd0', 5)), face: { y: 126 } }));
add('toys', 'pinecone', 'Piney Cone', () => thing({ x: 54, y: 152, boots: GRN, art: f('M120 40Q190 74 184 142Q176 210 120 212Q64 210 56 142Q50 74 120 40Z', '#96613c', [66, 92, 118, 144, 170, 196].map((y, i) => l(`M${30 + (i % 2) * 14} ${y}q14 18 28 0t28 0t28 0t28 0t28 0t28 0`, '#6b4026', 5)).join('')) + f(E(120, 130, 44, 36), '#c08a5c', '', 4) + holly(120, 46, 1.2), face: { y: 126 } }));
add('toys', 'poinsettia', 'Poinsettia', () => thing({ x: 58, y: 150, boots: GRN, foot: 206, art: Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60 + 30} 120 116)`, f('M120 116Q84 70 120 14Q156 70 120 116Z', GRN, '', 5))).join('') + Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60} 120 116)`, f('M120 116Q78 74 120 22Q162 74 120 116Z', RED, l('M120 40V100', '#b01f35', 4), 5))).join('') + f(E(120, 116, 42, 38), GOLD, '', 5), face: { y: 114, gap: 18, s: .95 } }));
add('toys', 'coal', 'Lump of Coal', () => thing({ x: 46, y: 152, boots: RED, art: f('M66 92L104 58L150 64L190 104L196 158L164 204L92 210L46 176L44 126Z', '#4b4658', n('M66 92L104 58L112 92L84 116Z', '#6f6982') + n('M150 64L190 104L160 108L138 84Z', '#6f6982')), face: { y: 140, white: 1, s: 1.05, my: 19 }, hat: 'santa', hatT: 'translate(38 10) scale(.7)' }));
add('toys', 'fireplace', 'Cosy Hearth', () => thing({ x: 36, y: 170, boots: '#5b3626', art: f(R(40, 74, 160, 136, 6), '#b8503f', l('M40 100H200M40 126H200M40 152H200M40 178H200M70 74V100M120 74V100M170 74V100M52 100V126M188 100V126M66 152V178M176 152V178', '#e39a83', 4)) + f(R(28, 54, 184, 24, 7), '#8a5a3c', '', 4) + f('M62 210V146Q66 110 120 110Q174 110 178 146V210Z', '#3d2530', n('M70 214Q62 170 88 150Q92 164 104 142Q112 118 124 116Q122 138 138 146Q146 156 150 146Q178 172 168 214Z', '#ff8a2b') + n('M88 214Q82 186 102 170Q118 176 120 152Q144 168 142 178Q156 188 150 214Z', '#ffd34d')), face: { y: 186, gap: 20, my: 12 }, front: both(g('translate(-6 0)', f('M58 70H76V92Q92 94 90 104Q74 112 58 100Z', RED, n('M50 66H90V78H50Z', W), 3))) + holly(120, 62, 1) }));
add('toys', 'sleigh', 'Turbo Sleigh', () => thing({ legs: 0, noArms: 1, art: g('translate(104 62) scale(1.15)', PROP.gift(0, 0, GRN)) + g('translate(146 58) scale(1.2)', PROP.gift(0, 0, '#7a5cd6', '#ffd6f3')) + l('M34 214H190Q222 214 218 184M76 190V212M156 190V212', K, 14) + l('M34 214H190Q222 214 218 184M76 190V212M156 190V212', GOLD, 7) + f('M30 66Q14 66 18 84Q26 98 38 92Q40 192 90 194H160Q212 192 212 122Q212 104 196 106Q176 110 166 92Q152 80 60 84Q50 60 30 66Z', RED, l('M52 104Q60 178 98 180H156Q194 176 198 126', GOLD, 4)), face: { x: 122, y: 130 } }));
add('toys', 'moon', 'Silent Moon', () => thing({ legs: 0, noArms: 1, art: f('M150 30Q60 30 44 116Q44 206 142 214Q176 212 196 194Q136 184 130 122Q132 62 186 46Q170 32 150 30Z', '#ffe08a', spots([[78, 84, 7], [66, 150, 5], [104, 190, 6]], '#f3c65c')), face: { x: 88, y: 122, gap: 19, s: .95 }, front: bend('M196 60V84', '#ffe9a8', 2) + f(star(196, 100, 18), GOLD, '', 2, 3.4) + bend('M168 48V122', '#ffe9a8', 2) + f(star(168, 136, 14), GOLD, '', 2, 3.4) + g('translate(46 -4) scale(.72)', HAT.santa('#4a74d0')) }));

const byId = new Map(C.map(c => [c.id, c]));
export const CHARACTERS = C.map(({ id, name, group }) => ({ id, name, group }));

const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// the sticker: a white cut-out edge around the whole drawing, with a small shadow under it
const STICKER = id => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="320" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="4.6" result="d"/><feGaussianBlur in="d" stdDeviation=".5" result="e"/><feFlood flood-color="#fff"/><feComposite in2="e" operator="in" result="w"/><feOffset in="d" dy="4" result="o"/><feFlood flood-color="#0b1436" flood-opacity=".32"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

export function characterSVG(id, mood = 'idle', { size, prefix = '' } = {}) {
  const c = byId.get(id) || C[0];
  mood = MOODS.includes(mood) ? mood : 'idle'; X = BASE[mood] ? mood : ''; M = BASE[mood] || mood; PRE = `${prefix}${c.id}-${mood}-`; N = 0; GR = {}; SEED = hash(c.id);
  const tilt = M === 'sad' || M === 'sleep' ? 0 : [-4, 3, -2, 4, -3][SEED % 5], art = c.draw();
  const all = `<g transform="rotate(${tilt} 120 150)">${art}</g>${zzz()}`;
  M = 'idle'; X = '';
  const tidy = all.replace(/-?\d+\.\d{2,}/g, v => String(+(+v).toFixed(1))).replaceAll(' stroke-width="4.5"', '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${size ? ` width="${size}" height="${size}"` : ''}>${STICKER(PRE + 'w')}<g transform="translate(8.5 12) scale(.765)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#${PRE}w)">${tidy}</g></svg>`;
}
// Emotes a player can send. `mood` is the drawing that fits if you show a still picture.
// `name` labels the button; `say` goes in a speech bubble.
export const EMOTES = [
  { id: 'wave', name: 'Hello', nameZh: '哈啰', say: 'Hello!', sayZh: '哈啰！', icon: '👋', mood: 'wave' },
  { id: 'cheer', name: 'Cheer', nameZh: '加油', say: 'Jia you!', sayZh: '加油！', icon: '📣', mood: 'cheer' },
  { id: 'dance', name: 'Dance', nameZh: '跳舞', say: 'Huat ah!', sayZh: '发啊！', icon: '💃', mood: 'happy' },
  { id: 'clap', name: 'Clap', nameZh: '鼓掌', say: 'Power lah!', sayZh: '厉害！', icon: '👏', mood: 'cheer' },
  { id: 'laugh', name: 'Haha', nameZh: '笑死', say: 'Hahaha!', sayZh: '笑死！', icon: '😂', mood: 'laugh' },
  { id: 'love', name: 'Love it', nameZh: '爱你', say: 'Love it!', sayZh: '爱你！', icon: '😍', mood: 'love' },
  { id: 'wow', name: 'Wow', nameZh: '哇', say: 'Walao!', sayZh: '哇捞！', icon: '😮', mood: 'wow' },
  { id: 'cry', name: 'Cry', nameZh: '惨了', say: 'Alamak!', sayZh: '惨了！', icon: '😢', mood: 'sad' },
  { id: 'angry', name: 'Grrr', nameZh: '哼', say: 'Grrr!', sayZh: '哼！', icon: '😠', mood: 'grr' },
  { id: 'sleepy', name: 'Sleepy', nameZh: '好累', say: 'Zzz', sayZh: '好累…', icon: '😴', mood: 'sleep' },
];
export const characterURI = (id, mood) => 'data:image/svg+xml,' + encodeURIComponent(characterSVG(id, mood));
