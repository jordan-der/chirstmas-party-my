// Small pieces shared by the phone screens and the host's controls.
import { h as plain, data, toast as say } from "./common.js";
import { zh, both } from "./zh.js";
import { CHARACTERS, characterURI } from "./characters.js";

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
  play: '<path d="M12 2 5 11h3l-5 7h18l-5-7h3zM12 18v4"/>', board: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8"/>',
  games: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C6 9 6 3 9 3s3 6 3 6 0-6 3-6 3 6-3 6"/>', me: '<circle cx="12" cy="8" r="4.500"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  host: '<path d="M4 17C5 9 9 4 14 4c4 0 5 4 6 8M3 17h15v4H3z"/><circle cx="20" cy="14" r="2"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', back: '<path d="m15 4-8 8 8 8"/>', dice: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01"/>',
  check: '<path d="m4 13 5 5L20 6"/>', pause: '<path d="M8 4v16M16 4v16"/>', go: '<path d="m7 4 13 8-13 8z"/>', plus: '<path d="M12 4v16M4 12h16"/>', minus: '<path d="M4 12h16"/>', stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
  del: '<path d="M21 5H9l-6 7 6 7h12zM12 9l6 6M18 9l-6 6"/>', heart: '<path d="M12 20C2 13 3 5 8 5c2 0 4 2 4 3 0-1 2-3 4-3 5 0 6 8-4 15z"/>', up: '<path d="m5 15 7-7 7 7"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2M20 14v6h-6v-2"/>',
  eye: '<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0z"/><circle cx="12" cy="12" r="3"/>', blind: '<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0zM4 21 20 3"/>', vote: '<path d="M4 11h16v10H4zM8 11l2-8h7l-1 8M8 15h8"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
};
/* The same six shapes and colours sit beside the answers on the TV: star, tree, bauble, gift, moon, heart. */
const SHAPE = ['<path d="m12 1 3.200 7 7.800.900-5.800 5.200 1.600 7.700L12 17.900l-6.800 3.900 1.600-7.700L1 8.900 8.800 8z"/>', '<path d="M12 1 5 9h3l-5 8h7v5h4v-5h7l-5-8h3z"/>', '<circle cx="12" cy="14" r="8.500"/><rect x="9.300" y="1" width="5.400" height="5" rx="1"/>',
  '<path d="M2 8h9v5H2zM13 8h9v5h-9zM3.500 14.500H11V23H3.500zM13 14.500h7.500V23H13zM12 7C5 8 4 1 8 1c3 0 4 3 4 6 0-3 1-6 4-6 4 0 3 7-4 6z"/>', '<path d="M15 1.500A11 11 0 1 0 22.500 17 9.500 9.500 0 0 1 15 1.500z"/>', '<path d="M12 22C-3 12 1 2 7 2c3 0 5 2.500 5 4 0-1.500 2-4 5-4 6 0 10 10-5 20z"/>'];
const svg = (inner, cls) => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${inner}</svg>`; return t.content.firstChild; };
export const icon = (n) => svg(ICON[n], "ic");
export const shape = (i) => svg(SHAPE[i % 6], "");

const names = new Map(CHARACTERS.map((c) => [c.id, c.name])), cache = {};
export { CHARACTERS };
export const charName = (id) => names.get(id) ?? "Someone festive";
/** Moods: idle, happy, sad, sleep. */
export const pic = (id, mood = "idle", cls = "") => h("img.pic", { class: cls, alt: "", draggable: false, src: cache[id + mood] ??= characterURI(id, mood) });
/** Icons first, then the words as one block, so Chinese sits beside the English or drops under it. */
export const face = (label) => { const all = [label].flat(9), pics = all.filter((x) => x?.nodeName === "svg"); return [pics, h("span", {}, all.filter((x) => !pics.includes(x)))]; };
export const btn = (label, cls, onClick, more = {}) => h("button.btn", { type: "button", class: cls, onClick, ...more }, face(label));
export const ib = (name, label, onClick, more = {}) => h("button.ib", { type: "button", "aria-label": label, onClick, ...more }, icon(name));
export const nth = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
export const num = (n) => Number(n).toLocaleString("en");
const KIND = [["", "All"], ["mash react timing hot", "Fast fingers"], ["choice guess number", "Quiz"], ["bluff draw caption", "Make it up"], ["vote imposter spot", "Votes and secrets"], ["room", "In the room"]];
/** Search box, filter chips and a list that updates without losing the keyboard. */
export function gameFinder(find, row, keep) {
  const list = h("div.list"), chips = h("div.chips");
  const fill = () => {
    const q = (find.q ?? "").toLowerCase(), hits = [...data.games.values()].filter((g) => (!find.kind || find.kind.split(" ").includes(g.type)) && `${g.name} ${g.tagline} ${g.nameZh ?? ""}`.toLowerCase().includes(q) && (!keep || keep(g)));
    list.replaceChildren(...(hits.length ? hits.map(row) : [h("p", { style: { padding: "18px" } }, "No game matches that. Try another word.")]));
    chips.replaceChildren(...KIND.map(([v, l]) => h("button.pill", { type: "button", "aria-pressed": String((find.kind ?? "") === v), onClick: () => { find.kind = v; const x = chips.scrollLeft; fill(); chips.scrollLeft = x; } }, l)));
  };
  fill();
  return [h("input.field", { type: "search", "aria-label": "Search games", placeholder: `Search ${data.games.size} games`, value: find.q ?? "", onInput: (e) => { find.q = e.target.value; fill(); } }), chips, list];
}
