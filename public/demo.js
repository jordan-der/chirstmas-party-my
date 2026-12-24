// How-to-play animation: a drawn phone and TV acting out each kind of game. No video files needed.
import { h } from "./common.js";
const S = "http://www.w3.org/2000/svg";
const svg = (markup) => { const el = document.createElementNS(S, "svg"); el.setAttribute("viewBox", "0 0 600 420"); el.setAttribute("class", "demo"); el.setAttribute("aria-hidden", "true"); el.innerHTML = markup; return el; };
const loop = (attr, values, dur, times) => `<animate attributeName="${attr}" values="${values}" dur="${dur}s" repeatCount="indefinite"${times ? ` keyTimes="${times}"` : ""}/>`;
const move = (values, dur, times) => `<animateTransform attributeName="transform" type="translate" values="${values}" dur="${dur}s" repeatCount="indefinite"${times ? ` keyTimes="${times}"` : ""}/>`;
const T = (x, y, size, text, more = "") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="700" ${more}>${text}</text>`;
const esc = (t) => String(t).replace(/[<>&"]/g, (c) => `&#${c.charCodeAt(0)};`);
const tv = (inside) => `<rect x="20" y="30" width="360" height="230" rx="18" fill="#12264f" stroke="#fff" stroke-width="6"/><path d="M150 285h100" stroke="#fff" stroke-width="10" stroke-linecap="round"/>${inside}`;
const phone = (inside, shake) => `<g>${shake ? move("0 0;10 -8;-10 8;0 0", 0.35) : ""}<rect x="430" y="130" width="140" height="250" rx="22" fill="#f7fbff" stroke="#ffc94d" stroke-width="6"/>${inside}</g>`;
const finger = (values, dur, times) => `<g>${move(values, dur, times)}<text x="0" y="0" font-size="58">👆</text></g>`;
const row = (y, on) => `<rect x="446" y="${y}" width="108" height="42" rx="12" fill="${on ? "#1f8a4c" : "#c9d6ea"}"/>`;
const typing = `<rect x="446" y="220" width="108" height="42" rx="10" fill="#fff" stroke="#1b2440" stroke-width="3"/><rect x="456" y="236" width="0" height="10" rx="5" fill="#1b2440">${loop("width", "0;86;86;0", 3, "0;.6;.9;1")}</rect>`;
const line = (y, w) => `<rect x="70" y="${y}" width="${w}" height="16" rx="8" fill="#fff" opacity=".75"/>`;

const race = (icon, extra = "") => tv([80, 145, 210].map((y, i) => `<g>${move(`0 0;${[230, 180, 150][i]} 0;0 0`, 3, "0;.92;1")}<text x="40" y="${y + 20}" font-size="44">${icon}</text></g>`).join("") + extra);
const pickOne = tv(line(70, 250) + [0, 1, 2, 3].map((i) => `<rect x="${50 + (i % 2) * 155}" y="${120 + (i >> 1) * 62}" width="145" height="48" rx="12" fill="${["#c8243c", "#17733f", "#2d5fc4", "#a65f00"][i]}"/>`).join("")) + phone(row(160) + row(212, true) + row(264) + row(316)) + finger("540 420;480 262;480 262;540 420", 2.4, "0;.4;.7;1");
const write = (shown) => tv(shown) + phone(T(500, 195, 34, "✏️") + typing);

const SCENES = {
  choice: () => pickOne, spot: () => pickOne,
  vote: () => tv(["🎅", "⛄", "🧝"].map((f, i) => T(95 + i * 105, 150, 60, f) + `<rect x="${65 + i * 105}" y="${[185, 205, 215][i]}" width="60" height="${[55, 35, 25][i]}" rx="8" fill="#ffc94d"/>`).join("")) + phone(row(170) + row(224, true) + row(278)) + finger("540 420;480 274;480 274;540 420", 2.4, "0;.4;.7;1"),
  guess: () => write(T(200, 165, 70, "🔔🔔🎶")), number: () => tv(T(200, 120, 60, "🎄") + T(200, 215, 60, "?", 'fill="#ffc94d"')) + phone(T(500, 195, 32, "123") + typing),
  bluff: () => write(line(80, 260) + line(110, 180) + T(200, 215, 60, "🤥")), caption: () => write(T(200, 165, 90, "😂")),
  draw: () => { const p = "M90 190 L200 70 L310 190 Z"; const d = (path, t) => `<path d="${path}" ${t} fill="none" stroke="#1f8a4c" stroke-width="9" stroke-linejoin="round" stroke-dasharray="560" stroke-dashoffset="560">${loop("stroke-dashoffset", "560;0;0", 3, "0;.8;1")}</path>`; return tv(`<rect x="45" y="50" width="310" height="190" rx="10" fill="#fff"/>` + d(p, "")) + phone(`<rect x="444" y="170" width="112" height="150" rx="8" fill="#fff" stroke="#c9d6ea" stroke-width="3"/>` + d(p, 'transform="translate(428 160) scale(.36)"')) + finger("452 275;496 210;540 275;452 275", 3, "0;.3;.6;1"); },
  mash: (g) => { const o = g.options ?? {}, shake = o.gesture === "shake"; return race(esc(o.runner ?? "🛷")) + phone(shake ? T(500, 275, 60, "📳") : `<circle cx="500" cy="255" r="48" fill="#c8243c"/>`, shake) + (shake ? "" : finger("475 345;475 310;475 345", 0.35)); },
  react: (g) => tv(T(200, 185, 110, esc(g.options?.decoys?.[0] ?? "⛄")).replace("<text", '<text opacity="0"').replace("</text>", loop("opacity", "1;0;0;0", 4, "0;.3;.5;1") + "</text>") + T(200, 185, 110, esc(g.options?.target ?? "🎅")).replace("</text>", loop("opacity", "0;0;1;1", 4, "0;.5;.55;1") + "</text>")) + phone(`<circle cx="500" cy="255" r="48" fill="#c8243c"/>`) + finger("530 420;530 420;475 310;530 420", 4, "0;.55;.65;1"),
  timing: () => tv(`<circle cx="200" cy="145" r="80" fill="none" stroke="#fff" stroke-width="10"/><path d="M200 145V80" stroke="#ffc94d" stroke-width="10" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 200 145" to="360 200 145" dur="3s" repeatCount="indefinite"/></path>`) + phone(`<circle cx="500" cy="255" r="48" fill="#c8243c"/>` + T(500, 265, 28, "STOP", 'fill="#fff"')) + finger("530 420;475 310;530 420", 3, "0;.5;1"),
  imposter: () => tv(["🎅", "⛄", "🧝", "🐧"].map((f, i) => T(85 + i * 77, 150, 56, f)).join("") + T(200, 225, 44, "💬 🤔 💬")) + phone(T(500, 215, 30, "🤫") + `<rect x="446" y="235" width="108" height="50" rx="12" fill="#ffc94d"/>` + T(500, 268, 24, "word", 'fill="#1b2440"')),
  hot: (g) => { const i = esc(g.options?.item ?? "🍮"); return tv(["🎅", "⛄", "🧝"].map((f, k) => T(95 + k * 105, 200, 60, f)).join("") + `<g>${move("0 0;105 0;210 0;105 0;0 0", 3)}${T(95, 125, 50, i)}</g>`) + phone(`<rect x="446" y="180" width="108" height="150" rx="16" fill="#c8243c"/>` + T(500, 275, 60, i)) + finger("530 420;475 320;530 420", 0.75); },
  room: () => tv(T(200, 150, 90, "⏱️") + line(190, 260)) + `<g>${move("0 0;0 -18;0 0", 0.8)}${T(445, 330, 80, "🕺")}</g><g>${move("0 -18;0 0;0 -18", 0.8)}${T(540, 330, 80, "💃")}</g>`,
};

/** Shows the rules one at a time beside the animation. */
export function howTo(game, seconds) {
  const items = game.rules.map((r) => h("li", {}, r));
  const list = h("ol.steps", {}, items);
  let i = 0;
  const next = () => { items.forEach((el, k) => el.classList.toggle("on", k === i)); i = (i + 1) % items.length; };
  next();
  const timer = setInterval(() => (list.isConnected ? next() : clearInterval(timer)), Math.max(2500, seconds * 1000 / Math.max(1, items.length)));
  return h("div.how", {}, svg((SCENES[game.type] ?? SCENES.choice)(game)), list);
}
