// Brings a character picture to life: emotes, a winning celebration, a sad reaction, blinking.
// Works on any <img> that shows a character. Nothing to wrap, no CSS needed.
//
//   import { emote, alive } from './stickers.js'
//   emote(img, 'rudolph', 'dance')               one emote, about 2 seconds, then back to normal
//   const stop = emote(img, 'santa', 'win', { loop: true })   celebrates until stop()
//   emote(img, 'penguin', 'lose')                slumps under a snow cloud and stays sad until stop()
//   const stop = alive(img, 'santa')             blinks and breathes while nothing else happens
//
// Names: every id in EMOTES (characters.js), plus 'win' and 'lose'. Options: loop, small (fewer bits, for crowds),
// after (the mood to end on, 'idle' by default). emote() returns stop(); stop.done resolves when it is over.
import { characterURI } from './characters.js';

const uris = new Map(), kept = [];
const pic = (id, mood) => {
  const k = id + '/' + mood;
  if (!uris.has(k)) { const u = characterURI(id, mood), im = new Image(); im.src = u; kept.push(im); uris.set(k, u); }
  return uris.get(k);
};
/** Draw the pictures an emote needs ahead of time, so the first play is smooth. */
export const preload = (id, name) => Promise.all([...new Set((ACTS[name]?.faces ?? ['idle', 'blink']).flat())].map(m => { const im = new Image(); im.src = pic(id, m); return im.decode().catch(() => {}); }));
const calm = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
const T = (y = 0, r = 0, sx = 1, sy = 1, x = 0) => `translate(${x}%, ${y}%) rotate(${r}deg) scale(${sx}, ${sy})`;
const K = (...f) => f.map(([offset, ...t]) => ({ offset, transform: T(...t), easing: 'ease-in-out' }));

// ---------- little sticker bits that fly around ----------
const S = (d, c, e, w = 34) => `<svg viewBox="-20 -20 40 40" width="100%" height="100%" style="overflow:visible;display:block"><g stroke-linejoin="round" stroke-linecap="round"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="9"/><path d="${d}" fill="${c}" stroke="${e}" stroke-width="2.4"/></g></svg>`;
const BIT = {
  heart: c => S('M0 14C-24 -2 -14 -18 0 -7C14 -18 24 -2 0 14Z', c || '#ff4d6d', '#a3173f'),
  star: c => S('M0 -15L4.5 -5L15 -4L7 3.5L9.500 14L0 8.500L-9.500 14L-7 3.500L-15 -4L-4.500 -5Z', c || '#ffd043', '#a8641a'),
  note: c => S('M-5 11a5 4 0 1 1 -1 -5V-13L11 -16V7a5 4 0 1 1 -3 -4V-9L-3 -7V9Z', c || '#8a6cf0', '#40277f'),
  tear: () => S('M0 -13Q11 3 7 9Q0 16 -7 9Q-11 3 0 -13Z', '#7fd0ff', '#2f6fb0'),
  puff: () => S('M-12 6a7 7 0 0 1 2 -13a9 9 0 0 1 17 1a7 7 0 0 1 3 12Z', '#e9eef9', '#8a93b8'),
  snow: () => '<svg viewBox="-20 -20 40 40" width="100%" height="100%"><circle r="9" fill="#fff" stroke="#b9cdea" stroke-width="2"/></svg>',
  spark: () => S('M-2 -14H2V4H-2ZM-2 10H2V14H-2Z', '#ffb02e', '#a8541a'),
  zed: () => S('M-9 -11H9L-3 9H9V12H-9L4 -8H-9Z', '#8fa8f5', '#3a4a9c'),
  ha: () => '<svg viewBox="-20 -20 40 40" width="100%" height="100%" style="overflow:visible"><text text-anchor="middle" y="8" font-size="24" font-family="Lilita One, Arial Rounded MT Bold, sans-serif" fill="#ffd043" stroke="#fff" stroke-width="7" paint-order="stroke">Ha!</text><text text-anchor="middle" y="8" font-size="24" font-family="Lilita One, Arial Rounded MT Bold, sans-serif" fill="#e0457b">Ha!</text></svg>',
  paper: c => `<svg viewBox="-20 -20 40 40" width="100%" height="100%"><rect x="-9" y="-6" width="18" height="12" rx="3" fill="${c || any(['#ff5a6e', '#ffd043', '#4fc98a', '#5ab4ff', '#c98cff', '#fff'])}"/></svg>`,
  cloud: () => S('M-15 9a8 8 0 0 1 0 -15a11 11 0 0 1 20 -5a9 9 0 0 1 11 9a6 6 0 0 1 -1 11Z', '#b7c3e0', '#5a6690'),
};

// a layer the size of the picture, above it, that carries the bits
function layer(img) {
  const r = img.getBoundingClientRect(), el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:2147483000`;
  document.body.append(el);
  return el;
}
// x, y, dx, dy and size are in percent of the picture
function fly(box, kind, { x = 50, y = 50, dx = 0, dy = -60, size = 22, ms = 1200, delay = 0, spin = 0, drop = 0, colour, keep } = {}) {
  const el = document.createElement('div'), w = box.clientWidth / 100;
  el.style.cssText = `position:absolute;left:${x - size / 2}%;top:${y - size / 2}%;width:${size}%;height:${size}%;opacity:0`;
  el.innerHTML = BIT[kind](colour);
  box.append(el);
  const at = (px, py, s, r) => `translate(${px * w}px, ${py * w}px) scale(${s}) rotate(${r}deg)`;
  el.animate([
    { opacity: 0, transform: at(0, 0, .2, 0) },
    { opacity: 1, transform: at(dx * .55, dy * .8, 1.1, spin * .4), offset: .3, easing: 'ease-in' },
    { opacity: 1, transform: at(dx * .9, dy + drop * .6, 1, spin * .8), offset: .8 },
    { opacity: keep ? 1 : 0, transform: at(dx, dy + drop, keep ? 1 : .7, spin) },
  ], { duration: ms, delay, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' });
}
const confetti = (b, n) => { for (let i = 0; i < n; i++) fly(b, i % 5 ? 'paper' : 'star', { x: 50, y: 45, dx: rnd(-110, 110), dy: rnd(-95, -35), drop: rnd(70, 150), size: i % 5 ? rnd(9, 15) : rnd(14, 20), spin: rnd(-720, 720), ms: rnd(1300, 2100), delay: rnd(0, 160) }); };

// ---------- the acts: faces to flip between, how the body moves, what flies ----------
export const ACTS = {
  wave: { ms: 1800, faces: ['wave', 'idle', 'wave', 'idle', 'wave', 'idle', 'wave', 'idle'], move: K([0], [.15, 0, 5], [.4, 0, -3], [.65, 0, 5], [.85, 0, -2], [1]) },
  dance: { ms: 2400, faces: ['happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer'],
    move: K([0], [.125, -10, -11, 1, 1, -9], [.25, 0, -5, 1.07, .92, -5], [.375, -10, 11, 1, 1, 9], [.5, 0, 5, 1.07, .92, 5], [.625, -10, -11, 1, 1, -9], [.75, 0, -5, 1.07, .92, -5], [.875, -10, 11, 1, 1, 9], [1]),
    bits: b => { for (let i = 0; i < 6; i++) fly(b, 'note', { x: i % 2 ? 84 : 16, y: 40, dx: (i % 2 ? 1 : -1) * rnd(8, 26), dy: rnd(-60, -35), size: 20, spin: rnd(-30, 30), delay: i * 330, colour: any(['#8a6cf0', '#ff6f91', '#3fb8a8', '#ffb02e']) }); } },
  cheer: { ms: 2100, faces: ['idle', 'cheer', 'happy', 'idle', 'cheer', 'happy', 'idle', 'cheer', 'happy'],
    move: K([0], [.07, 0, 0, 1.12, .84], [.18, -24, -4, .94, 1.08], [.3, 0, 0, 1.12, .84], [.42, -24, 4, .94, 1.08], [.54, 0, 0, 1.12, .84], [.7, -32, 0, .92, 1.1], [.86, 0, 0, 1.12, .86], [1]),
    bits: b => { for (let i = 0; i < 6; i++) fly(b, 'star', { x: 50, y: 30, dx: (i % 2 ? 1 : -1) * rnd(45, 75), dy: rnd(-55, -15), size: 18, spin: 160, delay: 300 + i * 240 }); } },
  clap: { ms: 1800, faces: ['cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy'], move: K([0], ...Array.from({ length: 9 }, (_, i) => [(i + 1) / 10, i % 2 ? 0 : -4, 0, i % 2 ? 1.05 : .97, i % 2 ? .95 : 1.04]), [1]),
    bits: b => { for (let i = 0; i < 8; i++) { const k = i % 2 ? 1 : -1; fly(b, 'spark', { x: 50 + k * 42, y: 38, dx: k * 22, dy: rnd(-34, -8), size: 17, spin: k * 50, ms: 700, delay: 80 + i * 180 }); } } },
  laugh: { ms: 2000, faces: ['laugh'], move: K([0], ...Array.from({ length: 11 }, (_, i) => [(i + 1) / 12, i % 2 ? 0 : -5, i % 4 < 2 ? 3 : -3, i % 2 ? 1.05 : .98, i % 2 ? .94 : 1.03]), [1]),
    bits: b => { fly(b, 'ha', { x: 10, y: 25, dx: -12, dy: -25, size: 26, ms: 1100 }); fly(b, 'ha', { x: 90, y: 20, dx: 12, dy: -25, size: 30, ms: 1100, delay: 450 }); fly(b, 'ha', { x: 15, y: 15, dx: -8, dy: -25, size: 24, ms: 1100, delay: 900 }); } },
  love: { ms: 2200, faces: ['love'], move: K([0], [.15, 0, 0, 1.08, 1.08], [.3], [.45, 0, 0, 1.08, 1.08], [.6, 0, 4], [.8, 0, -4], [1]),
    bits: b => { for (let i = 0; i < 9; i++) fly(b, 'heart', { x: rnd(20, 80), y: 45, dx: rnd(-35, 35), dy: rnd(-90, -50), size: rnd(14, 26), spin: rnd(-25, 25), delay: i * 150, ms: 1300 }); } },
  wow: { ms: 1700, faces: ['wow'], move: K([0], [.08, 0, 0, 1.12, .84], [.2, -16, 0, .92, 1.12], [.34, 0, 0, 1.06, .94], [.42, 0, 0, .98, 1.03], [.5], [1]),
    bits: b => { for (const [i, a] of [-70, -35, 0, 35, 70].entries()) fly(b, 'spark', { x: 50 + 44 * Math.sin(a * Math.PI / 180), y: 48 - 46 * Math.cos(a * Math.PI / 180), dx: 18 * Math.sin(a * Math.PI / 180), dy: -18 * Math.cos(a * Math.PI / 180), size: 20, ms: 900, delay: 150 + i * 30 }); } },
  cry: { ms: 2400, faces: ['sad'], move: K([0], [.12, 2, 0, 1.05, .93], ...Array.from({ length: 8 }, (_, i) => [.2 + i * .09, 2, i % 2 ? 2 : -2, 1.05, i % 2 ? .95 : .92]), [1]),
    bits: b => { for (let i = 0; i < 10; i++) fly(b, 'tear', { x: i % 2 ? 66 : 34, y: 45, dx: (i % 2 ? 1 : -1) * rnd(14, 38), dy: -14, drop: 60, size: 13, ms: 850, delay: i * 170 }); } },
  angry: { ms: 1900, faces: ['grr'], move: K([0], [.1, 0, 0, 1.08, .92], ...Array.from({ length: 9 }, (_, i) => [.18 + i * .07, -1, 0, 1.03, 1.03, i % 2 ? 3 : -3]), [.88, -9], [.94, 0, 0, 1.1, .9], [1]),
    bits: b => { for (let i = 0; i < 6; i++) fly(b, 'puff', { x: i % 2 ? 78 : 22, y: 14, dx: (i % 2 ? 1 : -1) * 26, dy: -20, size: 22, ms: 800, delay: 150 + i * 220 }); } },
  sleepy: { ms: 2800, faces: ['sleep'], move: K([0], [.25, 1, 5, 1.03, .97], [.5, 0, 7], [.75, 1, 5, 1.03, .97], [1]),
    bits: b => { for (let i = 0; i < 4; i++) fly(b, 'zed', { x: 80, y: 18, dx: 20 + i * 4, dy: -50, size: 14 + i * 3, ms: 1700, delay: i * 420, spin: 14 }); } },
  win: { ms: 2600, again: 'dance', faces: ['idle', 'happy', 'happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy', 'cheer', 'happy'],
    move: K([0], [.08, 0, 0, 1.18, .76], [.16, -30, 0, .15, 1.08], [.23, -40, 0, -1, 1.08], [.3, -30, 0, .15, 1.08], [.38, 0, 0, 1.16, .8], [.46, 0, 0, .97, 1.05], [.58, -14, -10, 1, 1, -6], [.68, 0, 0, 1.08, .92], [.8, -14, 10, 1, 1, 6], [.9, 0, 0, 1.08, .92], [1]),
    bits: (b, few) => { confetti(b, few ? 10 : 34); if (!few) setTimeout(() => confetti(b, 18), 950); fly(b, 'star', { x: 14, y: 25, dx: -18, dy: -25, size: 26, spin: 200, delay: 500 }); fly(b, 'star', { x: 86, y: 25, dx: 18, dy: -25, size: 26, spin: -200, delay: 620 }); } },
  lose: { ms: 2800, hold: 'sad', faces: ['wow', 'sad', 'sad', 'sad', 'sad', 'sad', 'sad', 'sad'],
    move: K([0], [.1, -4, 0, .97, 1.05], [.24, 3, -3, 1.14, .8], [.36, 2, -3, 1.05, .93], [.5, 2, 3, 1.05, .93], [.64, 2, -3, 1.05, .93], [.78, 2, 3, 1.05, .93], [1, 2, 0, 1.05, .93]),
    bits: (b, few) => { fly(b, 'cloud', { x: 50, y: 8, dy: -14, size: 58, ms: 2700, delay: 300 }); for (let i = 0; i < (few ? 6 : 14); i++) fly(b, 'snow', { x: rnd(28, 72), y: 2, dx: rnd(-8, 8), dy: 10, drop: 75, size: rnd(5, 9), ms: 1100, delay: 700 + i * 110 }); } },
};

const busy = new WeakMap();
export function emote(img, id, name, { loop = false, small = false, after = 'idle' } = {}) {
  busy.get(img)?.(false);
  const act = ACTS[name] ?? ACTS.wave, still = calm();
  let anim, timer, over = false, layers = [], finish;
  const done = new Promise(r => { finish = r; });
  const show = m => { if (img.isConnected) img.src = pic(id, m); };
  const run = a => {
    if (over || !img.isConnected) return end();
    const step = a.ms / a.faces.length; let i = 0;
    show(still && a.hold ? a.hold : still ? a.faces[a.faces.length - 1] : a.faces[0]);
    clearInterval(timer);
    if (!still && a.faces.length > 1) timer = setInterval(() => { if (++i < a.faces.length) show(a.faces[i]); else clearInterval(timer); }, step);
    if (!still) {
      img.style.transformOrigin = '50% 92%';
      anim = img.animate(a.move, { duration: a.ms, fill: a.hold ? 'forwards' : 'none' });
      if (a.bits) { const b = layer(img); layers.push(b); a.bits(b, small); setTimeout(() => b.remove(), a.ms + 1600); }
    }
    clearTimeout(run.t);
    run.t = setTimeout(() => {
      if (a.hold) { show(a.hold); finish(); return; }          // stays sad until stop()
      if (loop) run(ACTS[a.again ?? name]); else end();
    }, a.ms);
  };
  const end = (restore = true) => {
    if (over) return;
    over = true; clearInterval(timer); clearTimeout(run.t); anim?.cancel();
    if (!restore) layers.forEach(b => b.remove());
    if (restore) show(after);
    if (busy.get(img) === end) busy.delete(img);
    finish();
  };
  busy.set(img, end);
  preload(id, name).then(() => { if (!over) run(act); });
  const stop = () => end();
  stop.done = done;
  return stop;
}

/** Blinks now and then, and breathes. Pauses by itself while an emote plays. */
export function alive(img, id) {
  let t, off = false;
  preload(id);
  const breathe = calm() ? null : img.animate(K([0], [.5, 0, 0, 1.025, .975], [1]), { duration: rnd(2200, 2900), iterations: Infinity });
  img.style.transformOrigin = '50% 92%';
  const next = () => { t = setTimeout(() => {
    if (off || !img.isConnected) return breathe?.cancel();
    if (!busy.has(img)) { img.src = pic(id, 'blink'); setTimeout(() => { if (!off && !busy.has(img)) img.src = pic(id, 'idle'); }, 140); }
    next();
  }, rnd(2200, 5200)); };
  next();
  return () => { off = true; clearTimeout(t); breathe?.cancel(); };
}
