// The game browser, the heart after a game, and "You might like". Used on phones and in the host's controls.
import { h as plain, data } from "./common.js";
import { h, gameName, gameTag, icon, btn } from "./kit.js";
import { shelves, search, fits, EXTRA } from "./shelves.js";
import { suggestions } from "./suggest.js";

const heart = () => { const t = document.createElement("template"); t.innerHTML = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 20.500C2 13.500 2.500 4.500 7.800 4.500c2.200 0 4.200 2 4.200 3.300 0-1.300 2-3.300 4.200-3.300 5.300 0 5.800 9-4.200 16z"/></svg>'; return t.content.firstChild; };

/** Category and tag names, from the games' own files. */
export const LISTS = await fetch("/shelves.json").then((r) => r.json()).catch(() => ({ categories: [], tags: [] }));
const FILTERS = [...EXTRA, ...LISTS.tags], FIRST = ["loved", "new"], AFTER = ["quick", "bare"];
/** English and Chinese together. A text node, so kit.js does not add its own Chinese a second time. */
export const two = (en, zh) => [document.createTextNode(en), zh && plain("span.zh", { lang: "zh-Hans" }, zh)];
const button = (cls, on, onClick, ...kids) => h(`button.${cls}`, { type: "button", "aria-pressed": on == null ? null : String(on), onClick }, ...kids);

/** The small line under each game: how long, how many people, what it needs, and whether it was played or loved. */
function facts(g, s) {
  const n = s?.loves?.[g.id]?.length, out = [
    n > 0 && h("i.love", {}, heart(), n), s?.played?.includes(g.id) && h("i", {}, two("Played", "玩过")), g.duel && h("i.duel", {}, two("One-on-one", "单挑")),
    g.minutes && h("i", {}, two(`${g.minutes} min`, "")), !g.duel && g.minPlayers > 2 && h("i", {}, two(`${g.minPlayers}+ players`, `${g.minPlayers} 人起`)), g.options?.needs?.length > 0 && h("i", {}, two("Needs items", "要准备东西"))].filter(Boolean);
  return out.length > 0 && h("div.facts", {}, out);
}

/**
 * Search box, moods, category shelves and results. Replaces gameFinder in kit.js.
 * find: an object the page keeps, so the search survives a redraw. row(game): draws one button. keep(game): false hides it.
 * more.top: anything to show first, above the categories.
 * more.s: the party's state. more.open(id): opens a game from "You might like". more.mine: suggest from this guest's own hearts.
 */
export function gameFinder(find, row, keep, more = {}) {
  // A search remembered from before may name a category or filter that is gone.
  find.on = (find.on ?? []).filter((id) => FILTERS.some((f) => f.id === id));
  if (find.cat && !LISTS.categories.some((c) => c.id === find.cat) && find.cat !== "other") find.cat = "";
  const { s, open, mine } = more, chips = h("div.chips.moods"), body = h("div.finder"), kinds = h("div.kinds");
  const input = h("input.field", { type: "search", id: "gq", enterKeyHint: "search", "aria-label": "Search games", placeholder: `Search ${data.games.size} games`, value: find.q ?? "", onInput: (e) => { find.q = e.target.value; fill(); } });
  const scroller = () => body.closest(".main") ?? body.closest("#panel");
  const top = () => { const m = scroller(); if (m) m.scrollTop = 0; };
  const set = (change) => { Object.assign(find, change); fill(); top(); };
  const flip = (id) => { set({ on: find.on.includes(id) ? find.on.filter((f) => f !== id) : [...find.on, id] }); chips.scrollLeft = 0; }; // chosen ones move to the front
  const chip = (f) => button("pill", find.on.includes(f.id), () => flip(f.id), h("span", {}, f.icon), two(f.name, f.nameZh));
  const line = (g) => { const el = row(g), f = facts(g, s); if (f) el.querySelector(".t")?.append(f); el.addEventListener("click", () => { find.y = scroller()?.scrollTop; }, true); return el; };

  function fill() {
    const all = [...data.games.values()].filter((g) => !keep || keep(g)), both = all.some((g) => g.duel) && all.some((g) => !g.duel);
    const side = all.filter((g) => !both || !find.side || (find.side === "duel") === !!g.duel), typed = (find.q ?? "").trim();
    const passing = side.filter((g) => fits(g, find.on, s)), groups = shelves(passing, LISTS.categories);
    // A filter that would leave nothing is not offered.
    const pool = find.cat && !typed ? passing.filter((g) => shelfOf(groups, g.id) === find.cat) : passing;
    const useful = (f) => find.on.includes(f.id) || pool.some((g) => fits(g, [f.id], s) ) && !(f.id === "new" && !s?.played?.length);
    const by = (ids) => FILTERS.filter((f) => ids.includes(f.id) && useful(f)), kind = (k) => LISTS.tags.filter((t) => t.kind === k && useful(t));
    kinds.hidden = !both;
    kinds.replaceChildren(...[["", "All", "全部"], ["group", "Everyone", "大家一起"], ["duel", "One-on-one", "单挑"]].map(([v, en, zh]) => button("kind", (find.side ?? "") === v, () => set({ side: v }), two(en, zh))));
    const home = !typed && !find.cat && !find.on.length && !find.all;
    const about = [...kind("about"), ...kind("how")], row1 = [...by(FIRST), ...kind("mood"), ...by(AFTER), ...(home ? [] : about)];
    const picked = row1.filter((f) => find.on.includes(f.id));
    chips.replaceChildren(...[...picked, ...row1.filter((f) => !picked.includes(f))].map(chip));

    if (home) {
      const like = open && (mine ? forYou(s, keep) : s?.suggest ?? []);
      return void body.replaceChildren(...[
        more.top,
        like?.length > 0 && likeStrip(like, open),
        h("h3", {}, two("What kind of game?", "想玩哪一类？")),
        h("div.shelves", {}, groups.map((c) => button("shelf", null, () => set({ cat: c.id }), h("span.gi", {}, c.icon), h("b", {}, two(c.en, c.zh)), h("em", {}, c.games.length)))),
        about.length > 0 && [h("h3", {}, two("Or pick a theme", "或选一个主题")), h("div.wrap", {}, about.map(chip))],
        btn(two(`See all ${side.length} games`, "全部游戏"), "sm plain", () => set({ all: true }))].flat(3).filter(Boolean));
    }
    const found = typed ? search(passing, typed, LISTS) : pool, shelf = !typed && find.cat && LISTS.categories.find((c) => c.id === find.cat);
    if (find.on.includes("loved")) found.sort((a, b) => (s?.loves?.[b.id]?.length ?? 0) - (s?.loves?.[a.id]?.length ?? 0));
    const clear = () => { input.value = ""; set({ q: "", cat: "", on: [], all: false }); };
    const flatList = typed || shelf || find.on.includes("loved") || found.length < 9;
    body.replaceChildren(...[
      h("div.found", {}, btn([icon("back"), h("span", {}, two("All kinds", "分类"))], "sm plain", clear), h("p", {}, shelf ? h("b", {}, `${shelf.icon} `, two(shelf.name, shelf.nameZh)) : null, two(found.length === 1 ? "1 game" : `${found.length} games`, `${found.length} 个游戏`))),
      !found.length ? h("div.card", {}, h("p.centre", {}, two("Nothing fits. Try fewer filters or another word.", "找不到。试试少选一些，或换一个词。")), btn(two("Clear everything", "全部清除"), "", clear))
        : flatList ? h("div.list", {}, found.map(line))
          : shelves(found, LISTS.categories).map((c) => [h("h3.shelfname", {}, h("span", {}, c.icon), " ", two(c.en, c.zh)), h("div.list", {}, c.games.map((id) => line(data.games.get(id))))])].flat(2).filter(Boolean));
  }
  fill();
  // Coming back from a game's page lands where the list was.
  if (find.y != null) { const y = find.y; find.y = null; requestAnimationFrame(() => { const m = scroller(); if (m) m.scrollTop = y; }); }
  return [input, kinds, chips, body];
}
const shelfOf = (groups, id) => groups.find((c) => c.games.includes(id))?.id;

/** Ideas for one guest's own Games tab, from the hearts they gave. Nothing is about to start here, so no waiting is needed. */
export function forYou(s, keep) {
  if (!s?.me || !s.loves) return [];
  const loves = Object.fromEntries(Object.entries(s.loves).filter(([, who]) => who.includes(s.me))), all = [...data.games.values()];
  return suggestions({ all, pool: all.filter((g) => !g.duel && (!keep || keep(g))), played: s.played ?? [], loves, gap: 0 });
}
const likeStrip = (list, open) => h("section.like", {}, h("h3", {}, two("You might like", "你可能喜欢")), h("div.likes", {}, list.map(({ id, because }) => {
  const g = data.games.get(id), from = data.games.get(because);
  return g && h("button.likecard", { type: "button", onClick: () => open(id) }, h("span.gi", {}, g.icon), h("b", {}, gameName(g)), from && h("small", {}, heart(), h("span", {}, two(from.name, from.nameZh))));
})));
/** The party's suggestions, for the host. Null when nothing is due yet. */
export const suggestStrip = (s, open) => { const list = (s?.suggest ?? []).filter((x) => data.games.has(x.id)); return list.length ? likeStrip(list, open) : null; };

/** One big heart for the game that just ended. Everyone may give one, also those who only watched. Null when there is nothing to love. */
export function loveCard(s, send, id = s?.last) {
  const g = id && data.games.get(id);
  if (!g || !s.me || !s.loves || !s.played?.includes(id)) return null;
  const who = s.loves[id] ?? [], on = who.includes(s.me);
  return h("div.lovecard", { class: on ? "on" : "" },
    h("button.lovebtn", { type: "button", "aria-pressed": String(on), "aria-label": on ? "Take back your heart" : `Give ${g.name} a heart`, onClick: (e) => { navigator.vibrate?.(on ? 15 : [20, 40, 40]); if (!on) e.currentTarget.classList.add("beat"); send({ t: "love", id, on: !on }); } }, heart()),
    h("div", {}, h("b", {}, on ? two("You loved this one!", "你喜欢这个游戏！") : two("Did you like it?", "喜欢这个游戏吗？")), h("small", {}, g.icon, " ", gameName(g)), who.length > 0 && h("small", {}, two(who.length === 1 ? "1 heart so far" : `${who.length} hearts so far`, `${who.length} 颗爱心`))));
}
