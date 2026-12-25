import { data, connect, syncClocks, snow, paintStroke, clearCanvas, inks } from "./common.js";
import { hostPanel } from "./host.js";
import { keepPlace } from "./place.js";
import { stackPad, dodgePad } from "./pads.js";
import { gameFinder, loveCard, two } from "./finder.js";
import { lineList, askBox, hand, waiting, names, myPlace } from "./lineup.js";
import { h, lines, face, toast, gameName, gameTag, gameRules, icon, shape, pic, btn, ib, nth, num, charName, CHARACTERS, medal, medals, EMOTES, playEmote, feel, between, faceOff, matchSetup } from "./kit.js";

const code = location.pathname.slice(1).toUpperCase();
const app = document.getElementById("app");
const as = new URLSearchParams(location.search).get("as") ?? ""; // the practice page opens several phones in one browser
const store = { get: (k) => { try { return localStorage.getItem(as + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(as + k, v); } catch {} } };
let secret = store.get("secret");
if (!secret) store.set("secret", secret = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""));

// After a refresh: the same tab, search and game.
const place = keepPlace(`phone/${as}${code}`, () => s && { tab, picking, reading, looking, asking, finding, boardOf, lastStep, draft, find: { ...find, y: undefined }, findChar, host: updateHost.place(), y: app.querySelector(".main")?.scrollTop }), was = place.was ?? {};
let s, tab = was.tab ?? (location.hash === "#host" ? "host" : "play"), drawn = "", cleanup = () => {}, motion = false;
let picking = !!was.picking, reading = was.reading ?? null, answered = "", lastStep = was.lastStep ?? 0;
let aiming = false, looking = was.looking ?? null, asking = was.asking ?? null, finding = !!was.finding, boardOf = was.boardOf ?? "group"; // the person on screen, a challenge being set up, choosing who to challenge
const draft = { name: store.get("name") ?? "", char: null, ...was.draft }, find = { ...was.find }, findChar = { q: "", group: "", ...was.findChar };
// Phones draw characters from characters.js, so they skip the 1 MB characters.json.
for (const g of await fetch("/catalog.json").then((r) => r.json())) data.games.set(g.id, g);
if (!data.games.has(reading)) reading = null; // the game open before a refresh may be gone

const bigText = (on) => { store.set("big", on ? "1" : ""); document.body.classList.toggle("bigger", on); };
bigText(!!store.get("big"));

if (document.getElementById("snow")) snow(document.getElementById("snow"), 25);
const send = connect(code, () => ({ t: "hello", secret }), onMessage, (ok) => document.body.classList.toggle("offline", !ok));
const me = () => s?.players.find((p) => p.id === s.me);
const hostName = () => s.players.find((p) => p.id === s.hostId)?.name ?? "The host";
const act = (v) => send({ t: "act", v, step: s.step });
const buzz = (n) => navigator.vibrate?.(n);
const player = (id) => s.players.find((p) => p.id === id);
const isMe = (id) => id === s.me;
const inDuel = () => !!s.duel && s.duel.a !== undefined;
/** A challenge someone sent me that waits for an answer, and the one I sent. */
const incoming = () => s.challenges.find((c) => isMe(c.to) && c.status === "asked");
const outgoing = () => s.challenges.find((c) => isMe(c.from));
const home1 = () => { looking = asking = reading = null; finding = aiming = false; };
const redraw = () => { drawn = ""; draw(); };

const hostRoot = h("div");
const updateHost = hostPanel(hostRoot, send, { was: was.host });

let autoJoined = !as;
function onMessage(m) {
  if (m.t === "state" && !m.me && !autoJoined) { autoJoined = true; return send({ t: "join", name: new URLSearchParams(location.search).get("name") ?? "Guest", secret }); }
  if (m.t === "state") { s = m; s.at = Date.now(); if (s.step !== lastStep) { lastStep = s.step; answered = ""; if (["signup", "ballot"].includes(s.screen) && me() && tab !== "host") { tab = "play"; picking = false; home1(); } } draw(); return syncClocks(s); }
  if (m.t === "toast" || m.t === "error") return toast(m.text);
  if (m.t === "got") return got(m);
  if (m.t === "photo") { buzz([40, 60, 40]); return toast("Look at the TV and smile!"); }
  if (m.t === "nope") {
    const i = app.querySelector("form .field"), box = app.querySelector(".tried");
    if (i?.value) { box?.append(h("s", {}, i.value)); i.value = ""; }
    return;
  }
  if (m.t === "noroom") return app.replaceChildren(h("div.main.flush", {}, hero("snowman", "sleep", "No party here yet", `Check the code on the TV. You opened ${code}.`)));
  if (m.t === "nametaken") {
    if (!m.canReclaim) return toast(`${m.name} is already here. Try another name.`);
    app.replaceChildren(h("div.main.flush", {}, hero(m.char, "happy", `Are you ${m.name}?`, `${m.name} joined earlier on another phone. Your medals will still be there.`,
      btn("Yes, that's me", "", () => send({ t: "join", name: m.name, secret, reclaim: true })), h("button.link", { onClick: redraw }, "No, I'll pick another name"))));
  }
}
async function keepAwake() { try { await navigator.wakeLock?.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && s?.me) keepAwake(); });
async function askMotion() {
  try { motion = typeof DeviceMotionEvent === "undefined" ? false : DeviceMotionEvent.requestPermission ? (await DeviceMotionEvent.requestPermission()) === "granted" : true; } catch { motion = false; }
}

// ---------- layout ----------

const top = (title, ...right) => h("header.top", {}, h("h2", {}, title), right);
const clock = () => s.left != null && !s.paused && h("span.clock", { "data-until": s.reading ? null : s.at + s.left, "aria-label": "Seconds left" }, Math.ceil(s.left / 1000));
setInterval(() => document.querySelectorAll(".clock").forEach((c) => c.classList.toggle("low", c.dataset.until - Date.now() < 5000)), 400);
/** A character on a snowbank with a headline, a line of text and anything else. */
const hero = (char, mood, title, text, ...more) => h("div.hero.grow", {}, feel(char, mood, "star"), h("div.bank", {}, h("div", {}, h("h1", {}, title), text && h("p", {}, text)), more));
let rest = 0;
const chosen = { throw: "snowball", duo: "highfive" };
const THROWS = [{ v: "snowball", icon: "❄️", name: "Snowball", got: "threw a snowball at you!" }, { v: "orange", icon: "🍊", name: "Orange", got: "gave you a lucky orange!" }, { v: "angpow", icon: "🧧", name: "Ang pow", got: "gave you an ang pow!" },
  { v: "firecracker", icon: "🧨", name: "Firecracker", got: "threw a firecracker at you!" }, { v: "pie", icon: "🥧", name: "Cream pie", got: "got you with a cream pie!" }];
const DUOS = [{ v: "highfive", icon: "🙌", name: "High five", got: "gave you a high five!" }, { v: "hug", icon: "🤗", name: "Hug", got: "gave you a hug!" }, { v: "toast", icon: "🥂", name: "Clink glasses", got: "clinked glasses with you!" }];

/** Hold to toast with everyone. Listening on the window means a redrawn button can't leave us holding. */
let yamming = 0;
function letGo() { if (!yamming) return; clearTimeout(yamming); yamming = 0; send({ t: "yam", on: false }); document.querySelectorAll(".yam").forEach((b) => { b.classList.remove("on"); b.replaceChildren(...yamText()); }); }
for (const x of ["pointerup", "pointercancel", "blur", "pagehide"]) addEventListener(x, letGo);
document.addEventListener("visibilitychange", () => { if (document.hidden) letGo(); });
const yamText = () => lines("🥂 ", h("span", {}, yamming ? "Yaaaaaam…" : "Hold for Yam Seng!"), !!yamming && h("small", {}, "Shout it out loud, then let go together"));
const yamButton = () => h("button.btn.berry.yam", { type: "button", class: yamming ? "on" : "", onContextmenu: (e) => e.preventDefault(), onPointerdown: (e) => {
  if (yamming) return;
  e.preventDefault(); buzz([30, 40, 30, 40, 60]); send({ t: "yam", on: true }); yamming = setTimeout(letGo, 12000);
  e.currentTarget.classList.add("on"); e.currentTarget.replaceChildren(...yamText());
} }, yamText());

/** Someone threw something at me: say who, with one tap to answer. Never while I am answering or playing. */
function got(m) {
  const from = player(m.from), x = (m.kind === "duo" ? DUOS : THROWS).find((y) => y.v === m.v);
  if (!from || !x || s.emotes === false || !app.querySelector(".tray")) return;
  document.querySelector(".got")?.remove(); buzz(m.kind === "duo" ? 40 : [20, 30, 60]);
  const box = h("div.got", { role: "status" }, pic(from.char, "happy"), h("p", {}, h("b", {}, document.createTextNode(from.name)), h("span", {}, x.got)), btn([`${x.icon} `, m.kind === "duo" ? "Send one back" : "Throw one back"], "sm", () => { box.remove(); buzz(20); send({ t: m.kind, v: x.v, to: m.from }); }));
  document.body.append(box); setTimeout(() => box.remove(), 6000);
}
/** For when hands are free: make my character do something here and on the TV, throw things, do something with a friend, toast together, and cheer for a side in a match. */
function emotes() {
  if (s.emotes === false) return;
  const tray = h("div.tray"), others = s.players.filter((x) => !isMe(x.id)), sides = inDuel() && !isMe(s.duel.a) && !isMe(s.duel.b) && s.screen !== "duelresult" && [s.duel.a, s.duel.b].map(player).filter(Boolean);
  /** The server takes one emote every 1.2 seconds and one cheer every 0.4, so the buttons rest that long. */
  const tap = (ms, m, then) => (ev) => { if (Date.now() < rest) return; rest = Date.now() + ms; buzz(20); send(m); then?.(ev.currentTarget); tray.classList.add("rest"); setTimeout(() => tray.classList.remove("rest"), ms); };
  const flyUp = (icon) => (b) => { const box = b.getBoundingClientRect(), f = h("i.fly", { style: { left: `${box.left + box.width / 2 - 24}px`, top: `${box.top}px` } }, icon); document.body.append(f); setTimeout(() => f.remove(), 900); };
  const flip = (v) => () => { aiming = v; fill(); };
  /** Choose what to do, then tap who gets it. */
  const pickOne = (kind) => {
    const list = kind === "throw" ? THROWS : DUOS, now = list.find((x) => x.v === chosen[kind]) ?? list[0], ms = kind === "throw" ? 400 : 1200;
    return [h("div.aim", {}, h("b", {}, kind === "throw" ? "Tap who to hit" : "Tap a friend"), ib("x", "Close", flip(false))),
      h("div.ammo", {}, list.map((x) => h("button", { type: "button", "aria-pressed": String(x === now), onClick: () => { chosen[kind] = x.v; fill(); } }, h("span", {}, x.icon), h("span", {}, x.name)))),
      h("div.targets", {}, kind === "throw" && h("button", { type: "button", onClick: tap(ms, { t: "throw", v: now.v }, flyUp(now.icon)) }, h("span.gi", {}, "📺"), "Whole TV"), others.map((p) => h("button", { type: "button", onClick: tap(ms, { t: kind, v: now.v, to: p.id }, flyUp(now.icon)) }, pic(p.char), p.name)))];
  };
  const fill = () => tray.replaceChildren(...(aiming ? pickOne(aiming) : [
    sides && h("div.two", {}, sides.map((p, i) => btn(`Cheer for ${p.name}`, `sm ${i ? "pine" : "berry"}`, tap(400, { t: "cheer", v: 1, to: p.id })))),
    h("div.emotes", { role: "group", "aria-label": "Make your character move" }, EMOTES.map((e) => h("button", { type: "button", onClick: tap(1200, { t: "emote", v: e.id }, () => playEmote(app.querySelector(".star"), e.id)) }, h("span", {}, e.icon), e.name, h("i.zh", { lang: "zh-Hans" }, e.nameZh)))),
    others.length > 0 && h("div.two", {}, btn(["❄️ ", "Throw something"], "sm plain", flip("throw")), btn(["🙌 ", "With a friend"], "sm plain", flip("duo"))),
    (!s.running || ["result", "duelresult"].includes(s.screen)) && yamButton(),
  ]).filter(Boolean));
  fill();
  return tray;
}

function draw() {
  if (!s) return;
  updateHost(s);
  if (tab === "host" && s.me && !s.host) tab = "play"; // the controls were given to someone else
  const p = me(), playing = s.playing.includes(s.me), voting = s.screen === "play" && !playing && s.ui && s.ui.ui !== "look"; // watchers can vote in a match
  const busy = p && (["signup", "ballot", "awards", "versus", "duelround", "duelresult"].includes(s.screen) || voting || (playing && ["intro", "play", "result"].includes(s.screen)));
  const full = p && s.screen === "play" && (playing || voting) && tab !== "host"; // no tab bar while playing, so thumbs can't slip
  if (full) document.querySelector(".got")?.remove();
  if (full) { picking = false; home1(); tab = "play"; }
  const asked = p && !full && !picking && !asking && tab !== "host" && !["signup", "ballot"].includes(s.screen) && !(playing && s.running) && incoming();
  const showing = !p ? "join" : picking ? "picker" : asked ? "invited" : asking ? "setup" : looking ? "person" : finding ? "rivals" : tab !== "play" ? tab : busy ? "stage" : "home";
  const key = JSON.stringify([showing, picking, reading, looking, boardOf, asked?.id, asking && [asking.to, s.duelGames], ["home", "person"].includes(showing) && [s.challenges.map((c) => [c.id, c.status]), s.duel && s.playing], s.host, s.screen, full, showing === "host" ? 0 : [s.step, s.paused],
    ["stage"].includes(showing) ? [s.ui && { ...s.ui, strokes: 0 }, playing, s.votes, s.screen === "signup" && s.playing] : 0,
    ["board", "me", "home", "join", "picker", "person", "rivals"].includes(showing) ? [s.players.map(({ online, ...x }) => x), s.history?.length] : 0, showing === "games" ? s.off : 0, ["games", "home", "stage"].includes(showing) ? [s.lineup, s.requests, s.asked] : 0, ["games", "home", "stage"].includes(showing) ? [s.loves, s.last, s.played] : 0]);
  if (showing === "host") document.getElementById("here")?.replaceChildren(...lines(`${s.players.length} here`));
  if (key === drawn) return;
  const old = app.querySelector(".main"), same = app.dataset.view === showing, y = same ? old?.scrollTop : 0;
  const focus = same && document.activeElement?.id, value = focus && document.activeElement.value;
  drawn = key; app.dataset.view = showing;
  cleanup(); cleanup = () => {};
  const view = { join, picker, stage, home, board, games, me: profile, host, invited, setup, person, rivals }[showing]();
  const tabs = p && !picking && !full && !asking && !asked && h("nav", { "aria-label": "Main" }, [["play", "Play"], ["board", "Scores"], ["games", "Games"], ["me", "Me"], s.host && ["host", "Host"]].filter(Boolean).map(([id, label]) =>
    h("button", { type: "button", "data-tab": id, "aria-current": tab === id ? "page" : null, onClick: () => { tab = id; home1(); redraw(); } }, icon(id), label)));
  document.querySelectorAll("body > div[aria-hidden]").forEach((x) => x.remove()); // stars and confetti left over from the last screen
  app.replaceChildren(...[view, tabs].flat().filter(Boolean));
  const main = app.querySelector(".main"); if (main && y) main.scrollTop = y;
  if (main && !old && was.y && tab !== "host") requestAnimationFrame(() => { main.scrollTop = was.y; });
  if (p && deep() && !history.state?.deep) history.pushState({ deep: true }, "");
  if (focus) { const f = document.getElementById(focus); if (f) { f.focus(); f.value = value; } }
}

/** The phone's own back button goes one step up, instead of leaving the party. */
const deep = () => picking || asking || looking || finding || reading || tab !== "play";
addEventListener("popstate", () => {
  if (!s || !deep()) return;
  if (picking) { picking = false; findChar.chosen = null; } else if (asking) asking = null; else if (looking) looking = null; else if (finding) finding = false; else if (reading) reading = null;
  else if (tab !== "host" || !updateHost.back()) tab = "play";
  redraw();
});

// ---------- joining and characters ----------

const takenBy = () => new Map(s.players.filter((p) => p.id !== s.me).map((p) => [p.char, p.name]));
const randomChar = () => { const t = takenBy(), free = CHARACTERS.filter((c) => !t.has(c.id) && c.id !== draft.char); return free[Math.floor(Math.random() * free.length)].id; };

function join() {
  if (picking) return picker();
  if (!draft.char || takenBy().has(draft.char)) draft.char = randomChar();
  const who = pic(draft.char, "idle", "bob"), name = h("h3", {}, charName(draft.char));
  const go = (e) => { e.preventDefault(); if (!draft.name.trim()) { document.getElementById("name").focus(); return toast("Type your name first"); } store.set("name", draft.name.trim()); keepAwake(); send({ t: "join", name: draft.name, char: draft.char, secret }); };
  return h("form.main.flush", { onSubmit: go }, h("div.centre", { style: { "padding-top": "18px" } }, h("h1", {}, "Join the party!"), h("p", {}, s.players.length ? `${s.players.length} ${s.players.length === 1 ? "guest is" : "guests are"} here already` : "You're the first one here")),
    h("div.hero.grow", {}, who, h("div.bank", {}, name,
      h("div.dice", {}, btn([icon("dice"), "Surprise me"], "sm plain", () => { draft.char = randomChar(); who.src = pic(draft.char).src; name.textContent = charName(draft.char); }), btn(`See all ${CHARACTERS.length}`, "sm plain", () => { picking = true; redraw(); })),
      h("input.field.centre", { id: "name", placeholder: "Your name", "aria-label": "Your name", maxLength: 14, autocomplete: "off", value: draft.name, onInput: (e) => { draft.name = e.target.value; } }),
      h("button.btn.berry.capped", { type: "submit" }, face("I'm here!")), h("p", {}, "Lost your place? Type the same name to get your medals back."))));
}

function picker() {
  const p = me(), taken = takenBy(); let chosen = p && !findChar.chosen ? p.char : findChar.chosen ?? draft.char;
  const grid = h("div.chars"), chips = h("div.chips"), who = pic(chosen, "happy"), name = h("h3", {}, charName(chosen));
  const choose = (id) => { chosen = findChar.chosen = id; who.src = pic(id, "happy").src; name.textContent = charName(id); grid.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id))); };
  const fill = () => {
    const q = findChar.q.toLowerCase(), hits = CHARACTERS.filter((c) => (!findChar.group || c.group === findChar.group) && `${c.name} ${c.group}`.toLowerCase().includes(q));
    grid.replaceChildren(...hits.map((c) => h("button", { type: "button", "data-id": c.id, disabled: taken.has(c.id), "aria-pressed": String(c.id === chosen), "aria-label": taken.has(c.id) ? `${c.name}, taken by ${taken.get(c.id)}` : c.name, onClick: () => choose(c.id) }, pic(c.id), taken.has(c.id) && h("em", {}, taken.get(c.id)))));
    if (!hits.length) grid.append(h("p", { style: { "grid-column": "1/-1" } }, "Nobody by that name. Try “snow” or “deer”."));
    chips.replaceChildren(...["", ...new Set(CHARACTERS.map((c) => c.group))].map((g) => h("button.pill", { type: "button", "aria-pressed": String(findChar.group === g), onClick: () => { findChar.group = g; const x = chips.scrollLeft; fill(); chips.scrollLeft = x; } }, g ? g[0].toUpperCase() + g.slice(1) : "All")));
  };
  fill();
  const close = () => { picking = false; findChar.chosen = null; redraw(); };
  return [h("header.top", {}, ib("back", "Back", close), h("h2", {}, "Pick your character")),
    h("div.main", {}, h("input.field", { id: "cq", type: "search", "aria-label": "Search characters", placeholder: `Search ${CHARACTERS.length} characters`, value: findChar.q, onInput: (e) => { findChar.q = e.target.value; fill(); } }), chips, grid),
    h("footer.foot", {}, who, name, btn("That's me!", "", () => { if (p) send({ t: "edit", char: chosen }); else draft.char = chosen; close(); }))];
}

// ---------- tabs ----------

const back = (title, fn, ...right) => h("header.top", {}, ib("back", "Back", () => { fn(); redraw(); }), h("h2", {}, title), right);
const wins = () => h("span.pill", {}, medal(1), String(me().first));
const status = (c) => { const other = player(isMe(c.from) ? c.to : c.from); return c.status === "ready" ? `${other?.name} said yes! ${hostName()} will start it.` : `Waiting for ${other?.name} to answer`; };
/** The heart for the game that just ended, while its result or the leaderboard is up. */
const love = () => ["result", "duelresult", "board", "duelboard"].includes(s.screen) && loveCard(s, send);
const openGame = (id) => { tab = "games"; home1(); reading = id; redraw(); };
function home() {
  const p = me(), on = s.running && s.game, mine = s.challenges.filter((c) => (isMe(c.from) || (isMe(c.to) && c.status === "ready")));
  const [mood, title, text] = s.paused ? ["sleep", "Paused", "Back in a moment"] : inDuel() ? ["happy", `${player(s.duel.a)?.name} vs ${player(s.duel.b)?.name}`, "Watch the TV and cheer for your favourite."] : on ? ["sleep", "You're watching this one", "Join in when the next game comes up."] : ["idle", "You're in the party!", `${hostName()} is choosing the next game. Watch the TV.`];
  return [top(on ? gameName(s.game) : `Hi, ${p.name}`, wins()), h("div.main.flush", {}, hero(p.char, mood, title, text, love(), on && emotes(),
    mine.map((c) => h("div.note", { class: c.status === "ready" ? "good" : "" }, icon("duel"), h("span", {}, status(c)), isMe(c.from) && btn("Cancel", "sm plain", () => send({ t: "answer", id: c.id, yes: false })))),
    !on && waiting(s).length > 0 && h("div.sub", {}, h("h3", {}, two("Coming up", "接下来")), lineList(s, send, openGame, 4), myPlace(s, 4)),
    !on && s.requests !== false && btn([icon("hand"), h("span", {}, two("Ask for a game", "点游戏"))], "", () => { tab = "games"; home1(); redraw(); }),
    !outgoing() && s.players.length > 1 && btn([icon("duel"), "Challenge someone"], "plain", () => { finding = true; redraw(); }), !on && emotes()))];
}
const moved = (p) => p.was && p.rank && p.was !== p.rank && h("span", { class: p.rank < p.was ? "up" : "down", "aria-label": p.rank < p.was ? "Moved up" : "Moved down" }, p.rank < p.was ? "▲" : "▼");
const look = (p) => () => { looking = p.id; redraw(); };
function board() {
  const duel = boardOf === "duel", list = duel ? [...s.players].sort((a, b) => (a.duel.rank ?? 999) - (b.duel.rank ?? 999)) : s.players;
  const row = (p) => { const rank = duel ? p.duel.rank : p.rank; return h("button.row", { type: "button", class: isMe(p.id) ? "mine" : "", onClick: isMe(p.id) ? () => { tab = "me"; redraw(); } : look(p) }, h("span.n.pos", {}, String(rank ?? "–"), !duel && moved(p)), pic(p.char, rank === 1 ? "happy" : "idle"),
    h("span.t", {}, h("b", {}, p.name), duel ? h("small", {}, p.duel.rank ? `${p.duel.won} won, ${p.duel.lost} lost` : "No matches yet") : medals(p)), duel && p.duel.streak > 1 && h("span.pill", {}, `🔥 ${p.duel.streak}`), !isMe(p.id) && h("span.go", {}, icon("duel"))); };
  return [top("Leaderboard"), h("div.main", {}, h("div.seg.dark", {}, [["group", "Everyone"], ["duel", "One-on-one"]].map(([v, l]) => h("button", { type: "button", "aria-pressed": String(boardOf === v), onClick: () => { boardOf = v; redraw(); } }, l))),
    h("p.centre", {}, duel ? "Most one-on-one wins" : "Most 1st places"), list.indexOf(me()) > 4 && h("div.list", {}, row(me())), h("div.list", {}, list.map(row)))];
}

// ---------- one-on-one ----------

const start = (id) => { asking = { to: id, game: null, bestOf: 1 }; redraw(); };
function rivals() {
  const row = (p) => { const [w, l] = between(s, s.me, p.id); return h("button.row", { type: "button", onClick: () => start(p.id) }, pic(p.char), h("span.t", {}, h("b", {}, p.name), w + l > 0 ? h("small", {}, `You ${w} : ${l} them`) : medals(p)), h("span.go", {}, icon("duel"))); };
  const best = s.targets.map(player).filter(Boolean), rest = s.players.filter((p) => !isMe(p.id) && !best.includes(p));
  return [back("Who do you want to challenge?", () => { finding = false; }), h("div.main", {}, best.length > 0 && [h("h3", {}, "Beat the best"), h("div.list", {}, best.map(row))], h("h3", {}, best.length ? "Everyone else" : "Everyone"), h("div.list", {}, rest.map(row)))];
}
function person() {
  const p = player(looking); if (!p) { looking = null; return board(); }
  const [w, l, d] = between(s, s.me, p.id), busy = outgoing() || s.challenges.some((c) => isMe(c.to) && c.from === p.id);
  return [back(p.name, () => { looking = null; }), h("div.main.flush", {}, hero(p.char, p.rank === 1 ? "happy" : "idle", p.name, charName(p.char), places(p),
    h("div.note", {}, h("span", {}, w + l + d ? `You ${w} : ${l} ${p.name}` : "You two haven't played yet")), busy ? h("p.strong", {}, "You already have a challenge waiting.") : btn([icon("duel"), `Challenge ${p.name}`], "berry", () => start(p.id))))];
}
function setup() {
  const p = player(asking.to); if (!p) { asking = null; return home(); }
  return [back("One-on-one", () => { asking = null; }), h("div.main", {}, faceOff(s, s.me, p.id), matchSetup(s, asking)),
    h("footer.foot", {}, btn([icon("duel"), "Send the challenge"], "berry wide", () => { buzz(30); send({ t: "challenge", to: asking.to, game: asking.game ?? undefined, bestOf: asking.bestOf }); home1(); tab = "play"; redraw(); }))];
}
function invited() {
  const c = incoming(), from = player(c.from), g = c.game && data.games.get(c.game), [w, l] = between(s, s.me, c.from), say = (yes) => () => { buzz(30); send({ t: "answer", id: c.id, yes }); };
  return [top("One-on-one"), h("div.main.flush", {}, hero(from.char, "happy", `${from.name} challenges you!`, w + l ? `You ${w} : ${l} ${from.name}` : "Your first match together",
    h("div.note", {}, h("span.gi", {}, g?.icon ?? "🎲"), h("span", {}, g ? gameName(g) : "Surprise game", h("br"), c.bestOf > 1 ? `Best of ${c.bestOf}` : "1 round")), btn("Bring it on!", "berry capped", say(true)), btn("Not now", "plain", say(false))))];
}
const places = (p) => h("div.stats", {}, [[1, p.first, "1st places"], [2, p.second, "2nd places"], [3, p.third, "3rd places"]].map(([k, n, l]) => h("div", {}, medal(k), h("b", {}, String(n)), l)));
function games() {
  if (reading) {
    const g = data.games.get(reading);
    return [h("header.top", {}, ib("back", "Back to games", () => { reading = null; redraw(); }), h("h2", {}, gameName(g))), h("div.main", {}, h("div.gi.big", {}, g.icon), h("p.centre.strong", {}, gameTag(g)),
      h("div.card", {}, h("h3", {}, "How to play"), gameRules(g), h("p", {}, g.duel ? "For two players" : `${g.minPlayers} or more players. No limit.`)), loveCard(s, send, g.id),
      g.duel ? btn([icon("duel"), "Challenge someone"], "", () => { reading = null; finding = true; redraw(); }) : askBox(s, send, g))];
  }
  return [top("Games"), h("div.main", {}, gameFinder(find, (g) => h("div.row.split", {}, h("button", { type: "button", onClick: () => { reading = g.id; redraw(); } }, h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), h("small", {}, gameTag(g)))), hand(s, send, g, openGame)), (g) => !s.off.includes(g.id) && !(s.family && g.tags.includes("adults")), { s, mine: true, open: openGame, top: waiting(s).length > 0 && [h("h3", {}, two(`Coming up (${waiting(s).length})`, "接下来")), lineList(s, send, openGame)] }))];
}
function profile() {
  const p = me();
  const name = h("input.field", { id: "rename", "aria-label": "Your name", value: p.name, maxLength: 14, autocomplete: "off" });
  const theirs = s.rivals.filter((r) => isMe(r.a) || isMe(r.b)).map((r) => player(isMe(r.a) ? r.b : r.a)).filter(Boolean);
  const result = (x) => { const g = data.games.get(x.game), v = x.vs && player(x.vs); return h("div.row", {}, x.kind === "duel" ? h("span.gi", {}, "⚔️") : h("span.gi", {}, g?.icon ?? "🎄"), h("span.t", {}, h("b", {}, g ? gameName(g) : x.game), h("small", {}, x.kind === "duel" ? `One-on-one with ${v?.name ?? "someone"}` : `${x.of} players`)),
    x.kind === "duel" ? h("span.n", {}, x.result === "won" ? "Won" : x.result === "lost" ? "Lost" : "Draw", h("small", {}, x.score.join(" : "))) : x.place ? h("span.medals", {}, medal(x.place), x.times > 1 && `×${x.times}`) : h("span.n", {}, "–")); };
  return [top("Me", h("span.pill", {}, p.rank ? `${nth(p.rank)} place` : "No rank yet")), h("div.main.flush", {}, hero(p.char, "idle", p.name, charName(p.char), emotes(), places(p), h("p", {}, `${p.games} group games played`),
    h("div.sub", {}, h("h3", {}, "One-on-one"), h("p.strong", {}, `${p.duel.won} won, ${p.duel.lost} lost`), theirs.map((v) => { const [w, l] = between(s, s.me, v.id); return h("button.row", { type: "button", onClick: look(v) }, pic(v.char), h("span.t", {}, h("b", {}, v.name), h("small", {}, w > l ? "You're ahead" : w < l ? "They're ahead" : "All square")), h("span.n", {}, `${w} : ${l}`)); })),
    s.history?.length > 0 && h("div.sub", {}, h("h3", {}, "My results"), s.history.slice(0, 12).map(result)),
    btn("Change my character", "plain", () => { picking = true; redraw(); }), h("form", { style: { display: "flex", gap: "8px" }, onSubmit: (e) => { e.preventDefault(); name.blur(); store.set("name", name.value); send({ t: "edit", name: name.value }); toast("Saved"); } }, name, h("button.btn.sm.plain", { type: "submit", style: { "min-height": "58px" } }, face("Save"))),
    h("button.row.boxed", { type: "button", role: "switch", "aria-checked": String(!!store.get("big")), onClick: () => { bigText(!store.get("big")); redraw(); } }, h("span.t", {}, h("b", {}, "Bigger text"), h("small", {}, "Easier to read on this phone")), h("i.sw"))))];
}
const host = () => [top("Host", h("span.pill", { id: "here" }, `${s.players.length} here`)), h("div.main", {}, hostRoot)];

// ---------- during a game ----------

function stage() {
  const p = me();
  if (s.paused) return [top(s.game ? gameName(s.game) : "Paused"), h("div.main.flush", {}, hero(p.char, "sleep", "Paused", `${hostName()} will carry on in a moment.`))];
  if (s.screen === "ballot") return [top("What's next?", clock()), h("div.main", {}, h("div.ctl", {}, ask("Vote for the next game", "You can change your mind"), h("div.opts", {}, s.choices.map((g) =>
    h("button.row.card", { type: "button", style: { display: "flex", background: s.votes[s.me] === g.id ? "var(--gold)" : null }, "aria-pressed": String(s.votes[s.me] === g.id), onClick: () => { buzz(20); send({ t: "pick", id: g.id }); } }, h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), h("small", {}, gameTag(g))))))))];
  if (s.screen === "signup") {
    const on = s.playing.includes(s.me), people = s.playing.map((id) => s.players.find((x) => x.id === id)).filter(Boolean);
    return [top("Next game", clock()), h("div.main", {}, h("div.grow.centre", { style: { display: "grid", "align-content": "center", gap: "10px" } }, h("div.gi.big", {}, s.game.icon), h("h1", {}, gameName(s.game)), h("p", { style: { "font-size": "19px" } }, gameTag(s.game)),
      h("div.faces", {}, people.map((x) => pic(x.char, "happy", isMe(x.id) ? "star" : ""))), h("p.strong", {}, people.length ? `${people.length} playing so far` : "Be the first one in"), s.asked?.length > 0 && h("p", {}, two("Asked for by 点的人: ", ""), document.createTextNode(names(s, s.asked)))),
      on ? [h("div.note.good", {}, icon("check"), h("span", {}, "You're in! Watch the TV.")), emotes(), btn("Sit this one out", "plain", () => send({ t: "in", on: false }))]
        : btn("I'm in!", "berry capped", async () => { buzz(30); if (data.games.get(s.game.id)?.options?.gesture === "shake") await askMotion(); send({ t: "in", on: true }); }))];
  }
  if (s.screen === "intro") return [top(gameName(s.game), clock()), h("div.main", {}, h("div.grow", { style: { display: "grid" } }, h("div.gi.big", {}, s.game.icon)), h("div.card", {}, h("h2", {}, "How to play"), gameRules(s.game)), h("div.note", {}, h("span", {}, "Watch the demo on the TV")))];
  if (s.screen === "result") {
    const r = s.rows?.find((x) => x.pid === s.me); if (!r) return home();
    const title = r.place === 1 ? "You won!" : r.place ? `You came ${nth(r.place)}` : r.raw > 0 ? `You came ${nth(r.rank)}` : "Good try!";
    return [top(gameName(s.game), wins()), h("div.main.flush", {}, r.place && h("div.centre.won", {}, medal(r.place), s.wasDouble && h("b", {}, "Counts twice!")), hero(p.char, r.place ? "win" : "lose", title, r.place === 1 ? "Take a bow." : `of ${s.rows.length} players`, love(), places(p),
      h("p.strong", {}, p.rank ? `You're ${nth(p.rank)} tonight` : "Your first medal is coming"), emotes()))];
  }
  if (s.screen === "versus") { const d = s.duel, mineToo = isMe(d.a) || isMe(d.b), [w, l] = between(s, d.a, d.b); return [top("One-on-one", clock()), h("div.main", {}, h("div.grow.mid", {}, faceOff(s, d.a, d.b, "VS", () => "happy"), h("h1", {}, mineToo ? "You're up!" : "Who will win?"), h("p", {}, d.bestOf > 1 ? `Best of ${d.bestOf}` : "1 round"), w + l > 0 && h("p.strong", {}, `So far ${w} : ${l}`)), emotes() && h("div.own", {}, !mineToo && pic(p.char, "idle", "star bob"), emotes()))]; }
  if (s.screen === "duelround" || s.screen === "duelresult") {
    const d = s.duel, over = s.screen === "duelresult", w = over ? d.winner : s.won, playing = isMe(d.a) || isMe(d.b), name = player(w)?.name;
    const title = !w ? (over ? "It's a draw!" : "Level! Play it again") : isMe(w) ? (over ? "You won!" : "You took that one!") : playing ? (over ? "So close!" : `${name} took that one`) : over ? `${name} wins!` : `${name} took that one`;
    return [top(s.game ? gameName(s.game) : "One-on-one"), h("div.main", {}, h("div.grow.mid", {}, faceOff(s, d.a, d.b, d.score.join(" : "), (id) => !w ? "idle" : id === w ? "win" : "lose"), h("h1", {}, title), over && d.after && h("p.strong", {}, `All-time ${d.after.wins.join(" : ")}`), over && love(),
      over && playing && !outgoing() && btn([icon("duel"), "Ask for a rematch"], "", () => start(isMe(d.a) ? d.b : d.a))), emotes() && h("div.own", {}, !playing && pic(p.char, "idle", "star bob"), emotes()))];
  }
  if (s.screen === "awards") {
    const a = (s.awards ?? []).find((x) => isMe(x.pid) || isMe(x.pid2)), two = (en, zh) => zh && zh !== en ? `${en}\n${zh}` : en;
    return [top("The awards", wins()), h("div.main.flush", {}, hero(p.char, "happy", a ? two(a.title, a.titleZh) : "Merry Christmas!", a ? two(a.note, a.noteZh) : "Thanks for playing!", places(p), emotes()))];
  }
  const u = s.ui ?? { ui: "look" }, el = (UI[u.ui] ?? UI.look)(u);
  return [top(s.game ? gameName(s.game) : "", !["verdict", "look"].includes(u.ui) && s.ui && !["ready"].includes(u.ui) && !["react", "hot", "timing"].includes(s.game?.type) && clock(), s.host && ib("host", "Host controls", () => { tab = "host"; redraw(); })), h("div.main", { class: el.classList.contains("hero") ? "flush" : "" }, el)];
}

const ask = (title, text) => h("div.ask", {}, h("h2", {}, title), text && h("p", {}, text));
const mine = (mood, title, text, ...more) => hero(me().char, mood, title, text, more);
const isShort = (q) => [...q].length <= 12 && !/[a-z]{3}/i.test(q);
const UI = {
  look: () => mine("idle", "Look at the TV", "", emotes()),
  sent: () => mine("happy", "Got it!", answered ? `You said “${answered}”. Waiting for the others.` : "Waiting for the others.", emotes()),
  calm: (u) => mine("idle", u.text, "Stay ready. It could come to you."),
  ready: (u) => mine("happy", "Get ready!", u.text),
  verdict: (u) => { buzz(u.good ? [40, 40, 80] : 20); return mine(u.good ? "win" : "lose", u.good ? "Yes!" : "Not this time", u.text, emotes()); },
  secret: (u) => {
    const b = h("button.secret", { type: "button" }, h("span.out", {}, icon("eye"), "Hold to peek", h("br"), "Keep it away from the others"), h("span.in", {}, h("strong", {}, u.text), "Let go to hide it"));
    b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add("open"); }; b.onpointerup = b.onpointercancel = () => b.classList.remove("open"); b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") b.classList.add("open"); }; b.onkeyup = b.onblur = () => b.classList.remove("open");
    return h("div.ctl", {}, ask(u.label), b);
  },
  buttons: (u) => {
    const pick = (i) => () => { buzz(20); answered = u.options[i].replace("\n", " "); act(i); }, state = (i) => ({ type: "button", disabled: u.off?.includes(i), "aria-pressed": String(!!u.keep && u.sent === i), onClick: pick(i) });
    if (u.nominees) return h("div.ctl", {}, ask(u.q), h("div.who", { class: u.options.length > 4 ? "many" : "" }, u.options.map((o, i) => h("button", state(i), pic(s.players.find((p) => p.id === u.nominees[i])?.char ?? "santa"), h("span", {}, o)))));
    return h("div.ctl", {}, ask(u.q, u.keep && (u.sent == null ? "Keep your screen hidden" : "You can still move")), h("div.opts", { class: u.options.length > 6 ? "many" : "" }, u.options.map((o, i) => h("button.opt", { class: `c${i % 6}${/[\p{L}\p{N}]/u.test(o) ? "" : " emo"}`, ...state(i) }, shape(i), h("span", {}, o)))));
  },
  text: (u) => {
    const f = h(u.retry ? "input.field.centre" : "textarea.field", { id: `t${s.step}`, maxLength: u.max, autocomplete: "off", enterKeyHint: "send", placeholder: u.retry ? "Type your guess" : "Type here", "aria-label": u.q });
    const go = (e) => { e.preventDefault(); if (f.value.trim()) { answered = f.value.trim(); buzz(20); act(f.value); } };
    if (!u.retry) f.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) go(e); };
    return h("form.ctl", { onSubmit: go }, u.retry && s.game?.type !== "draw" ? h("div.clue", { class: isShort(u.q) ? "" : "words" }, u.q) : ask(u.q, u.label), f, h("button.btn", { type: "submit" }, face(u.retry ? "Guess" : "Send it")), h("div.tried", {}));
  },
  number: (u) => {
    let v = ""; const out = h("span", {}, "?");
    const press = (k) => () => { buzz(10); v = k === "del" ? v.slice(0, -1) : k === "." && v.includes(".") ? v : (v + k).slice(0, 9); out.textContent = v ? (v.includes(".") ? v : num(v)) : "?"; };
    return h("div.ctl", {}, ask(u.q, u.plain ? "Don't say the bomb number" : u.noOver ? "Closest without going over" : "Closest wins"), h("div.num", { "aria-live": "polite" }, out, u.unit && h("small", {}, u.unit)),
      h("div.keys", {}, ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"].map((k) => h("button", { type: "button", "aria-label": k === "del" ? "Delete" : k === "." ? "Point" : k, onClick: press(k) }, k === "del" ? icon("del") : k))),
      btn("Lock it in", "", () => { const n = Number(v); if (!v || !Number.isFinite(n)) return toast("Type a number first"); answered = out.textContent; act(n); }));
  },
  big: (u) => {
    const e = u.text.match(/\p{Extended_Pictographic}\uFE0F?/u)?.[0];
    return h("div.ctl", {}, u.hot ? ask("You've got it! Get rid of it!") : ask("Eyes on the TV", "Too early and you're out of this one."), h("button.pad", { type: "button", class: u.hot ? "red" : "", onPointerDown: () => { buzz(30); act(1); } }, e && h("span.e", {}, e), u.hot ? "Pass it!" : h("small", { style: { "font-size": "25px" } }, "Tap when you see this")));
  },
  mash: (u) => {
    let n = 0, all = 0, next = 0, lastPeak = 0; const count = h("small", {}, "Go!"), pads = [], run = data.games.get(s.game?.id)?.options.runner ?? "🛷";
    const bump = () => { n++; count.textContent = ++all; };
    const hit = (side) => (e) => { e?.preventDefault(); if (u.gesture === "alternate" && side !== next) return; next = 1 - next; bump(); pads.forEach((p, i) => p.classList.toggle("next", i === next)); };
    const timer = setInterval(() => { if (n) { act(Math.min(n, 12)); n = 0; } }, 250);
    const onMove = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; if (Math.hypot(a.x, a.y, a.z) > 19 && Date.now() - lastPeak > 110) { lastPeak = Date.now(); bump(); } };
    if (u.gesture === "shake" && motion) addEventListener("devicemotion", onMove);
    cleanup = () => { clearInterval(timer); removeEventListener("devicemotion", onMove); };
    if (u.red) { buzz(200); return h("div.ctl", {}, h("div.pad.red", { role: "alert", onPointerDown: hit(next) }, "Freeze!", h("small", {}, "Move now and you slide back"))); }
    if (u.gesture === "alternate") { pads.push(...["Left", "Right"].map((l, i) => h("button.pad", { type: "button", class: i ? "" : "next", onPointerDown: hit(i) }, l))); return h("div.ctl", {}, ask("Left, right, left, right!"), h("div.pads", {}, pads)); }
    if (u.gesture === "shake" && motion) return h("div.ctl", {}, ask("Shake it!", "Hold on tight"), h("div.pad", {}, h("span.e", {}, run), "Shake!", count));
    return h("div.ctl", {}, ask("As fast as you can!"), h("button.pad", { type: "button", onPointerDown: hit(0) }, h("span.e", {}, run), "Tap!", count));
  },
  stop: (u) => {
    let t0 = 0; const note = h("small", {}, "Tap to start");
    const word = h("span", {}, "Start"), b = h("button.pad.pine", { type: "button", onPointerDown: () => { buzz(20); if (!t0) { t0 = performance.now(); word.replaceChildren(...lines("Stop!")); note.replaceChildren(...lines("Tap when you think it's time")); b.className = "pad red"; } else { act(performance.now() - t0); b.disabled = true; } } }, word, note);
    return h("div.ctl", {}, ask(u.q, "Count in your head. No peeking at a clock."), b);
  },
  // Board games: { cols, rows, cells, marks, me, last, fading, drop, confirm } or, for memory pairs, { cols, rows, faces, owner }.
  grid: (u) => {
    let aim = null;
    const cells = Array.from({ length: u.cols * u.rows }, (_, i) => {
      const mark = u.faces ? u.faces[i] : u.marks[u.cells[i] - 1], full = u.faces ? !!mark : u.drop ? !!u.cells[i % u.cols] : !!mark;
      return h("button.sq", { type: "button", disabled: full, class: `${i === u.last ? "last" : ""} ${i === u.fading ? "fading" : ""} ${u.owner?.[i] ? "gone" : ""}`, "aria-label": `${Math.floor(i / u.cols) + 1}, ${(i % u.cols) + 1}`,
        onClick: () => { buzz(15); if (u.confirm && aim !== i) { cells[aim]?.classList.remove("aim"); aim = i; cells[i].classList.add("aim"); return; } answered = ""; act(i); } }, mark ?? (u.faces ? "🎁" : ""));
    });
    return h("div.ctl", {}, ask("Your turn!", u.confirm ? "Tap to aim, tap again to place" : u.faces ? "Turn over a card" : u.drop ? "Tap a column" : "Tap a square"), h("div.sqs", { class: u.cols > 7 ? "tiny" : "", style: { "--cols": u.cols } }, cells));
  },
  bid: (u) => {
    const dice = h("div.rolled", {}, u.dice.map((d) => h("span", { "aria-label": d }, "⚀⚁⚂⚃⚄⚅"[d - 1]))), said = u.last ? `${u.last.n} × ${u.last.f}` : "";
    if (u.wait) return h("div.ctl", {}, ask("Your dice", "Keep them hidden"), dice, h("p.centre", {}, "Wait for your turn"));
    let n = u.last ? (u.last.f < 6 ? u.last.n : Math.min(u.max, u.last.n + 1)) : 2, f = u.last ? (u.last.f < 6 ? u.last.f + 1 : 2) : 2;
    const out = h("div.num", { "aria-live": "polite" }), say = btn("Say it", "", () => { if (u.last && !(n > u.last.n || (n === u.last.n && f > u.last.f))) return toast("Bid higher than the last one"); act({ n, f }); });
    const show = () => out.replaceChildren(`${n} × ${f}`); show();
    const step = (label, change) => h("div.row", {}, btn("−", "sm plain", () => { change(-1); show(); }), h("span.t.centre", {}, label), btn("+", "sm plain", () => { change(1); show(); }));
    return h("div.ctl", {}, ask(u.last ? `They said ${said}` : "You go first", u.wild ? "Ones count as any number" : "Ones are only ones"), dice,
      u.canBid && [out, step("How many", (d) => { n = Math.min(u.max, Math.max(1, n + d)); }), step("Which number", (d) => { f = Math.min(6, Math.max(1, f + d)); }), say], u.last && btn("Bluff! Open!", "berry", () => act("call")));
  },
  slide: (u) => {
    let v = 500, sent = 500;
    const bat = h("i"), pad = h("div.slide", { role: "slider", "aria-label": "Your bat", "aria-valuenow": 50 }, bat);
    const to = (e) => { const r = pad.getBoundingClientRect(); v = Math.round(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * 1000); bat.style.top = `${v / 10}%`; };
    pad.onpointerdown = (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); to(e); }; pad.onpointermove = (e) => { if (e.buttons) to(e); };
    const timer = setInterval(() => { if (v !== sent) act(sent = v); }, 70); cleanup = () => clearInterval(timer);
    return h("div.ctl", {}, ask("Slide up and down", u.side ? "You're on the right" : "You're on the left"), pad);
  },
  stack: () => h("div.ctl", {}, stackPad(h, act, buzz, (f) => { cleanup = f; })),
  dodge: () => h("div.ctl", {}, dodgePad(h, act, buzz, (f) => { cleanup = f; })),
  draw: (u) => {
    const canvas = h("canvas.paper", { width: 700, height: 700, "aria-label": "Drawing area" });
    u.strokes?.forEach((x) => paintStroke(canvas, x));
    let c = 0, w = 1, line = null, last = null;
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
    const flush = () => { if (line && line.length > (last ? 2 : 0)) { act({ line, c, w }); line = line.slice(-2); last = line; } };
    const timer = setInterval(flush, 80); cleanup = () => clearInterval(timer);
    let done = u.one && u.strokes?.length > 0;
    canvas.onpointerdown = (e) => { e.preventDefault(); if (done) return; canvas.setPointerCapture(e.pointerId); line = at(e); last = null; paintStroke(canvas, { line, c, w }); };
    canvas.onpointermove = (e) => { if (!line || line.length > 190) return; const p = at(e); paintStroke(canvas, { line: [...line.slice(-2), ...p], c, w }); line.push(...p); };
    canvas.onpointerup = canvas.onpointercancel = () => { flush(); if (u.one && line) done = true; line = last = null; };
    const pens = inks.map((col, i) => h("button.ink", { type: "button", style: { "--c": col }, "aria-pressed": String(!i), "aria-label": ["Black", "Red", "Green", "Yellow", "Blue", "Brown"][i], onClick: () => { c = i; pens.forEach((p, k) => p.setAttribute("aria-pressed", String(k === i))); } }));
    return h("div.ctl", {}, ask(`Draw: ${u.word}`, u.tip ?? (u.one ? "One line only! Don't lift your finger" : "No letters or numbers")), canvas, h("div.pens", {}, pens), h("div.pens", {}, btn("Thick line", "sm plain", (e) => { w = 3 - w; e.currentTarget.lastChild.replaceChildren(...lines(w === 2 ? "Thin line" : "Thick line")); }), !u.one && btn("Start again", "sm plain", () => { clearCanvas(canvas); act({ clear: true }); })));
  },
};
