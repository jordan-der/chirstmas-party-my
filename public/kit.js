// Small pieces shared by the phone screens and the host's controls.
import { h as plain, data, toast as say } from "./common.js";
import { zh, both } from "./zh.js";
import { CHARACTERS, EMOTES, characterURI } from "./characters.js";
import { emote, alive } from "./stickers.js";

/** Same as common.js h(), but any English text found in zh.js gets its Chinese beside it. */
export function h(tag, props = {}, ...kids) {
  const p = { ...props };
  for (const k of ["placeholder", "aria-label"]) if (p[k]) p[k] = both(p[k]);
  return plain(tag, p, ...lines(kids));
}
const MIXED = /^(\P{sc=Latin}*\p{sc=Han}\P{sc=Latin}*?)\s+([A-Z][^\p{sc=Han}]*)$/u; // the engine writes "中文 English" on one line
export const lines = (...kids) => kids.flat(9).flatMap((k) => { const m = typeof k === "string" && k.match(MIXED); if (m) return [m[2], plain("span.zh", { lang: "zh-Hans" }, m[1])]; const z = typeof k === "string" && zh(k); return z ? [k, plain("span.zh", { lang: "zh-Hans" }, z)] : [k]; }).filter((x) => x != null && x !== false && x !== true);
export const toast = (t) => say(both(t));
/** A game's own text with its Chinese, taken from the game or from the catalogue. */
const own = (g, key) => { const z = g[key + "Zh"] ?? data.games.get(g.id)?.[key + "Zh"]; return [g[key], z && plain("span.zh", { lang: "zh-Hans" }, z)]; };
export const gameName = (g) => own(g, "name");
export const gameTag = (g) => own(g, "tagline");
export const gameRules = (g) => h("ol.steps", {}, g.rules.map((r, i) => { const z = (g.rulesZh ?? data.games.get(g.id)?.rulesZh)?.[i]; return h("li", {}, h("div", {}, r, z && plain("span.zh", { lang: "zh-Hans" }, z))); }));

const ICON = {
  voice: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.3a8 8 0 0 1 0 11.4"/>',
  play: '<path d="M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4"/>', board: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8"/>',
  cam: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.500" r="3.500"/>',
  games: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C6 9 6 3 9 3s3 6 3 6 0-6 3-6 3 6-3 6"/>', me: '<circle cx="12" cy="8" r="4.500"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  host: '<path d="M4 17C5 9 9 4 14 4c4 0 5 4 6 8M3 17h15v4H3z"/><circle cx="20" cy="14" r="2"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', back: '<path d="m15 4-8 8 8 8"/>', dice: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', mute: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6"/>', skip: '<path d="m5 4 10 8-10 8zM19 5v14"/>',
  check: '<path d="m4 13 5 5L20 6"/>', pause: '<path d="M8 4v16M16 4v16"/>', go: '<path d="m7 4 13 8-13 8z"/>', plus: '<path d="M12 4v16M4 12h16"/>', minus: '<path d="M4 12h16"/>', stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
  del: '<path d="M21 5H9l-6 7 6 7h12zM12 9l6 6M18 9l-6 6"/>', hand: '<path d="M7 12V6a1.6 1.6 0 0 1 3.200 0v5V4a1.6 1.6 0 0 1 3.200 0v7V5.500a1.6 1.6 0 0 1 3.200 0V13l1.400-2a1.700 1.700 0 0 1 3 1.600L18 18c-1 2-2.500 3-5 3-4 0-6-2.500-6-6z"/>', up: '<path d="m5 15 7-7 7 7"/>', down: '<path d="m5 9 7 7 7-7"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v6h-6v-2"/>',
  duel: '<path d="M4 3l11 11M20 3 9 14M4 3v3l9 9M20 3v3l-9 9M6 13l5 5M18 13l-5 5M7 17l-4 4M17 17l4 4"/>', undo: '<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>', cal: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>',
  eye: '<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0z"/><circle cx="12" cy="12" r="3"/>', blind: '<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0zM4 21 20 3"/>', vote: '<path d="M4 11h16v10H4zM8 11l2-8h7l-1 8M8 15h8"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
};
/* The same six shapes and colours sit beside the answers on the TV: star, tree, bauble, gift, moon, heart. */
const SHAPE = ['<path d="m12 1 3.200 7 7.800.900-5.800 5.200 1.600 7.700L12 17.900l-6.800 3.900 1.600-7.700L1 8.900 8.800 8z"/>', '<path d="M12 1 5 9h3l-5 8h7v5h4v-5h7l-5-8h3z"/>', '<circle cx="12" cy="14" r="8.500"/><rect x="9.300" y="1" width="5.400" height="5" rx="1"/>',
  '<path d="M2 8h9v5H2zM13 8h9v5h-9zM3.500 14.500H11V23H3.500zM13 14.500h7.500V23H13zM12 7C5 8 4 1 8 1c3 0 4 3 4 6 0-3 1-6 4-6 4 0 3 7-4 6z"/>', '<path d="M15 1.500A11 11 0 1 0 22.500 17 9.500 9.500 0 0 1 15 1.500z"/>', '<path d="M12 22C-3 12 1 2 7 2c3 0 5 2.500 5 4 0-1.500 2-4 5-4 6 0 10 10-5 20z"/>'];
const svg = (inner, cls) => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${inner}</svg>`; return t.content.firstChild; };
export const icon = (n) => svg(ICON[n], "ic");
export const shape = (i) => svg(SHAPE[i % 6], "");

const names = new Map(CHARACTERS.map((c) => [c.id, c.name])), cache = {};
export { EMOTES, CHARACTERS };
export const charName = (id) => names.get(id) ?? "Someone festive";
/** Moods: idle, happy, sad, sleep. */
export const pic = (id, mood = "idle", cls = "") => h("img.pic", { class: cls, alt: "", draggable: false, "data-char": id, src: cache[id + mood] ??= characterURI(id, mood) });
/** Icons first, then the words as one block, so Chinese sits beside the English or drops under it. */
export const face = (label) => { const all = [label].flat(9), pics = all.filter((x) => x?.nodeName === "svg"); return [pics, h("span", {}, all.filter((x) => !pics.includes(x)))]; };
export const btn = (label, cls, onClick, more = {}) => h("button.btn", { type: "button", class: cls, onClick, ...more }, face(label));
export const ib = (name, label, onClick, more = {}) => h("button.ib", { type: "button", "aria-label": label, onClick, ...more }, icon(name));
export const nth = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
export const num = (n) => Number(n).toLocaleString("en");
/** A character with feelings: "win" celebrates, "lose" slumps under a snow cloud, "idle" blinks and breathes, any other mood is a still picture that bobs. */
export function feel(id, mood, cls = "", small = false) {
  const big = mood === "win" || mood === "lose", img = pic(id, big ? "idle" : mood, `${cls} ${big || mood === "idle" ? "" : "bob"}`);
  if (big) img.act = () => emote(img, id, mood, { loop: mood === "win", small });
  requestAnimationFrame(() => { if (!img.isConnected) return; if (mood === "idle") alive(img, id); img.act?.(); });
  img.mood = big ? "idle" : mood;
  return img;
}
/** Plays an emote, then goes back to celebrating or slumping if that is what it was doing. */
export function playEmote(img, name) {
  if (!img) return;
  const turn = img.turn = (img.turn ?? 0) + 1;
  emote(img, img.dataset.char, name, { after: img.mood ?? "happy" }).done.then(() => { if (img.isConnected && img.turn === turn) img.act?.(); });
}
/** 1st, 2nd and 3rd places as medals with a count. */
export const medal = (place, label = place) => h("i.medal", { class: `m${place}` }, String(label));
export const medals = (p) => h("span.medals", { "aria-label": `${p.first} first, ${p.second} second, ${p.third} third` }, [[1, p.first], [2, p.second], [3, p.third]].map(([k, n]) => h("span", { class: n ? "" : "none" }, medal(k), String(n))));
/** Record between two people as [mine, theirs, draws]. */
export const between = (s, a, b) => { const r = s.rivals.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a)); return !r ? [0, 0, 0] : r.a === a ? [...r.wins, r.draws] : [r.wins[1], r.wins[0], r.draws]; };
export const faceOff = (s, a, b, mid = "VS", mood = () => "idle") => { const one = (id) => { const p = s.players.find((x) => x.id === id); return h("div", {}, feel(p?.char, mood(id), id === s.me ? "star" : "", id !== s.me), h("b", {}, p?.name ?? "?")); }; return h("div.faceoff", {}, one(a), h("strong", {}, mid), one(b)); };
export const BEST = [[1, "1 round"], [3, "Best of 3"], [5, "Best of 5"]];
/** Pick a one-on-one game (or a surprise) and how long the match is. `m` is { game, bestOf }. */
export function matchSetup(s, m, find) {
  const list = h("div.list"), seg = h("div.seg.dark");
  const fill = () => {
    seg.replaceChildren(...BEST.map(([n, l]) => h("button", { type: "button", "aria-pressed": String(m.bestOf === n), onClick: () => { m.bestOf = n; fill(); } }, l)));
    const row = (id, ic, name, text) => h("button.row", { type: "button", class: m.game === id ? "mine" : "", "aria-pressed": String(m.game === id), onClick: () => { m.game = id; fill(); } }, h("span.gi", {}, ic), h("span.t", {}, h("b", {}, name), h("small", {}, text)), m.game === id && icon("check"));
    list.replaceChildren(row(null, "🎲", "Surprise us", "The TV picks a game"), ...s.duelGames.map((id) => data.games.get(id)).filter(Boolean).map((g) => row(g.id, g.icon, gameName(g), gameTag(g))));
  };
  fill();
  return [h("h3", {}, "How long?"), seg, h("h3", {}, "Which game?"), list];
}
