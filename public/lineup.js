// The line-up on phones and in the host's controls: which games are coming, who asked, and the buttons for asking and managing.
import { h, icon, pic, btn, ib, gameName, gameTag, nth } from "./kit.js";
import { data } from "./common.js";
import { two } from "./finder.js";

const person = (s, id) => s.players.find((p) => p.id === id);
/** The waiting games this page knows. The TV and server send ids only. */
export const waiting = (s) => (s.lineup ?? []).filter((e) => data.games.has(e.id));
export const placeOf = (s, id) => waiting(s).findIndex((e) => e.id === id) + 1;
export const askers = (s, ids) => ids.map((id) => (id === s.me ? null : person(s, id)?.name)).filter(Boolean);
/** "you 你, Mei Ling, Ah Hock +2" */
export function names(s, ids) { const all = [...(ids.includes(s.me) ? ["you 你"] : []), ...askers(s, ids)]; return all.slice(0, 3).join(", ") + (all.length > 3 ? ` +${all.length - 3}` : ""); }
const wanted = (s, e) => h("small.asked", {}, e.by.length ? [icon("hand"), h("span", {}, document.createTextNode(names(s, e.by)))] : two("Added by the host", "主持人加的"));
const faces = (s, ids) => ids.length > 0 && h("span.lfaces", {}, ids.slice(0, 5).map((id) => person(s, id) && pic(person(s, id).char)));

/** Guests: the games coming up, with a raised hand on each to join in or take it back. */
export function lineList(s, send, open, limit = 99) {
  const all = waiting(s);
  return h("div.list.lineup", {}, all.slice(0, limit).map((e, i) => {
    const g = data.games.get(e.id), on = e.by.includes(s.me);
    return h("div.row.split", { class: on ? "mine" : "" }, h("button", { type: "button", onClick: () => open(e.id) }, h("span.n.pos", {}, String(i + 1)), h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), wanted(s, e), faces(s, e.by))), hand(s, send, g, open));
  }), all.length > limit && h("div.row", {}, h("p", {}, two(`+${all.length - limit} more`, `还有 ${all.length - limit} 个`))));
}
const own = (s) => waiting(s).find((e) => e.from === s.me);
/** The small raised hand beside a game. Opens the game's page instead when asking would mean giving up an earlier request. */
export function hand(s, send, g, open) {
  if (g.duel || s.requests === false && !placeOf(s, g.id)) return null;
  const e = waiting(s).find((x) => x.id === g.id), on = !!e?.by.includes(s.me);
  return ib("hand", on ? `Take back your request for ${g.name}` : `Ask to play ${g.name}`, () => { if (!on && !e && own(s)) return open(g.id); navigator.vibrate?.(20); send({ t: "ask", id: g.id, on: !on }); }, { class: on ? "on" : "", "aria-pressed": String(on) });
}
/** On a game's page: ask for it, see its place in the line, or swap an earlier request for it. */
export function askBox(s, send, g) {
  const n = placeOf(s, g.id), e = waiting(s)[n - 1], on = !!e?.by.includes(s.me), mine = own(s), say = (more) => () => { navigator.vibrate?.(20); send({ t: "ask", id: g.id, ...more }); };
  if (s.requests === false && !n) return h("p.centre", {}, two("The host is picking the games right now.", "现在由主持人选游戏。"));
  const where = n > 0 && h("div.note", { class: on ? "good" : "" }, h("span", {}, two(n === 1 ? "Next in line!" : `${nth(n)} in line`, n === 1 ? "下一个就是！" : `排第 ${n}`), wanted(s, e)));
  if (on) return [where, btn(two("I changed my mind", "不想玩了"), "sm plain", say({ on: false }))];
  if (e) return [where, btn([icon("hand"), h("span", {}, two("Me too!", "我也要玩！"))], "berry", say({ on: true }))];
  if (mine) { const old = data.games.get(mine.id); return [h("div.note.long", {}, h("span", {}, two(`You're already waiting for “${old.name}”. Everyone gets one request at a time.`, `你已经在等「${old.nameZh ?? old.name}」。每人一次点一个。`))), btn([icon("hand"), h("span", {}, two("Swap it for this one", "换成这个"))], "berry", say({ on: true, swap: true }))]; }
  return [btn([icon("hand"), h("span", {}, two("I want to play this", "我想玩这个"))], "berry", say({ on: true })), h("p.centre", {}, two("It joins the line. First come, first served.", "会加入排队，先点先玩。"))];
}

/** Host: every waiting game in order, with buttons to play, move and remove. */
export function hostLine(s, cmd, go, sure) {
  const all = waiting(s);
  return [
    all.length ? [h("p", {}, two("First come, first served. A game you play or put first goes ahead of the rest.", "先点先玩。你也可以让某个游戏先玩。")),
      h("div.list.lineup", {}, all.map((e, i) => {
        const g = data.games.get(e.id);
        return h("div.entry", {}, h("button.row", { type: "button", onClick: () => go("edit", e.id) }, h("span.n.pos", {}, String(i + 1)), h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), wanted(s, e), faces(s, e.by))),
          h("div.moves", {}, btn(two("Play now", "现在玩"), i ? "sm plain" : "sm", () => { cmd("start", { game: e.id }); go("remote"); }, { disabled: s.running }), i > 0 && btn(two("Put first", "排第一"), "sm plain", () => cmd("lineTop", { game: e.id })),
            ib("up", `Move ${g.name} up`, () => cmd("lineMove", { game: e.id, by: -1 }), { disabled: !i }), ib("down", `Move ${g.name} down`, () => cmd("lineMove", { game: e.id, by: 1 }), { disabled: i === all.length - 1 }), ib("x", `Remove ${g.name}`, () => cmd("lineOut", { game: e.id }))));
      }))]
      : h("div.card.centre", {}, h("div.gi.big", {}, "🙋"), h("h3", {}, two("Nobody is waiting", "还没有人点游戏")), h("p", {}, two("When a guest taps the raised hand on a game, it shows up here with their name.", "来宾在游戏上按举手后，会连名字一起出现在这里。"))),
    btn([icon("plus"), h("span", {}, two("Add a game", "加游戏"))], "sm plain", () => go("games")),
    !s.running && btn([icon("board"), h("span", {}, two(s.screen === "lineup" ? "Take it off the TV" : "Show the line on the TV", s.screen === "lineup" ? "电视不显示" : "在电视上显示"))], "sm plain", () => cmd(s.screen === "lineup" ? "lobby" : "lineBoard")),
    h("div.list", {}, h("button.row", { type: "button", role: "switch", "aria-checked": String(s.requests !== false), onClick: () => cmd("requests") }, h("span.t", {}, h("b", {}, two("Guests can ask for games", "来宾可以点游戏")), h("small", {}, two("One request each at a time. Joining others is free.", "每人一次点一个，可以跟着别人点。"))), h("i.sw"))),
    all.length > 1 && sure(two("Clear the whole line", "清空排队"), "sm plain", "Tap again to clear it", () => cmd("lineClear"))];
}
/** Host's remote: the next few, and the way to the full list. */
export const hostPeek = (s, go) => { const all = waiting(s); return [h("h3", {}, two(`Coming up (${all.length})`, "接下来")), all.length > 0 && h("div.list.lineup", {}, all.slice(0, 3).map((e, i) => { const g = data.games.get(e.id); return h("button.row", { type: "button", onClick: () => go("lineup") }, h("span.n.pos", {}, String(i + 1)), h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), wanted(s, e))); })), btn(all.length ? two("See and change the line", "查看和调整") : [icon("plus"), h("span", {}, two("Add games to the line", "加游戏"))], "sm plain", () => go(all.length ? "lineup" : "games"))]; };
/** A guest's own request, when it is too far down to be in the short list. */
export const myPlace = (s, limit) => { const n = waiting(s).findIndex((e) => e.from === s.me) + 1; return n > limit && h("p.strong", {}, two(`Your game is ${nth(n)} in line`, `你点的排第 ${n}`)); };
