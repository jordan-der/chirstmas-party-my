import { data, connect, snow, paintStroke, clearCanvas, inks, ranked } from "./common.js";
import { hostPanel } from "./host.js";
import { h, lines, face, toast, gameName, gameTag, gameRules, icon, shape, pic, btn, ib, nth, num, charName, CHARACTERS, gameFinder } from "./kit.js";

const code = location.pathname.slice(1).toUpperCase();
const app = document.getElementById("app");
const as = new URLSearchParams(location.search).get("as") ?? ""; // the practice page opens several phones in one browser
const store = { get: (k) => { try { return localStorage.getItem(as + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(as + k, v); } catch {} } };
let secret = store.get("secret");
if (!secret) store.set("secret", secret = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""));

let s, tab = location.hash === "#host" ? "host" : "play", drawn = "", cleanup = () => {}, motion = false;
let picking = false, reading = null, answered = "", lastStep = 0;
const draft = { name: store.get("name") ?? "", char: null }, find = {}, findChar = { q: "", group: "" };
// Phones draw characters from characters.js, so they skip the 1 MB characters.json.
for (const g of await fetch("/catalog.json").then((r) => r.json())) data.games.set(g.id, g);

const bigText = (on) => { store.set("big", on ? "1" : ""); document.body.classList.toggle("bigger", on); };
bigText(!!store.get("big"));

if (document.getElementById("snow")) snow(document.getElementById("snow"), 25);
const send = connect(code, () => ({ t: "hello", secret }), onMessage, (ok) => document.body.classList.toggle("offline", !ok));
const me = () => s?.players.find((p) => p.id === s.me);
const hostName = () => s.players.find((p) => p.id === s.hostId)?.name ?? "The host";
const act = (v) => send({ t: "act", v, step: s.step });
const buzz = (n) => navigator.vibrate?.(n);
const place = (p = me()) => ranked(s.players).filter((x) => x.score > p.score).length + 1;
const redraw = () => { drawn = ""; draw(); };

const hostRoot = h("div");
const updateHost = hostPanel(hostRoot, send);

let autoJoined = !as;
function onMessage(m) {
  if (m.t === "state" && !m.me && !autoJoined) { autoJoined = true; return send({ t: "join", name: new URLSearchParams(location.search).get("name") ?? "Guest", secret }); }
  if (m.t === "state") { s = m; s.at = Date.now(); if (s.step !== lastStep) { lastStep = s.step; answered = ""; if (["signup", "ballot"].includes(s.screen) && me() && tab !== "host") { tab = "play"; picking = false; reading = null; } } return draw(); }
  if (m.t === "toast" || m.t === "error") return toast(m.text);
  if (m.t === "nope") {
    const i = app.querySelector("form .field"), box = app.querySelector(".tried");
    if (i?.value) { box?.append(h("s", {}, i.value)); i.value = ""; }
    return;
  }
  if (m.t === "noroom") return app.replaceChildren(h("div.main.flush", {}, hero("snowman", "sleep", "No party here yet", `Check the code on the TV. You opened ${code}.`)));
  if (m.t === "nametaken") {
    if (!m.canReclaim) return toast(`${m.name} is already here. Try another name.`);
    app.replaceChildren(h("div.main.flush", {}, hero(m.char, "happy", `Are you ${m.name}?`, `${m.name} joined earlier on another phone. Your points will still be there.`,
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
const clock = () => s.left != null && !s.paused && h("span.clock", { "data-until": s.at + s.left, "aria-label": "Seconds left" }, Math.ceil(s.left / 1000));
setInterval(() => document.querySelectorAll(".clock").forEach((c) => c.classList.toggle("low", c.dataset.until - Date.now() < 5000)), 400);
/** A character on a snowbank with a headline, a line of text and anything else. */
const hero = (char, mood, title, text, ...more) => h("div.hero.grow", {}, pic(char, mood, mood === "happy" ? "cheer" : mood === "idle" ? "bob" : ""), h("div.bank", {}, h("div", {}, h("h1", {}, title), text && h("p", {}, text)), more));
const cheers = () => s.cheers && h("div", {}, h("div.cheers", {}, [["❄️", "Snowball"], ["👏", "Clap"], ["😂", "Laugh"], ["🎉", "Cheer"]].map(([e, l], i) => h("button", { type: "button", onClick: (ev) => {
  const r = ev.currentTarget.getBoundingClientRect(), f = h("i.fly", { style: { left: r.left + 14 + "px", top: r.top + "px" } }, e);
  document.body.append(f); setTimeout(() => f.remove(), 900); buzz(20); send({ t: "cheer", v: i });
} }, h("span", {}, e), l))));

function draw() {
  if (!s) return;
  updateHost(s);
  const p = me(), playing = s.playing.includes(s.me);
  const busy = p && (["signup", "ballot", "awards"].includes(s.screen) || (playing && ["intro", "play", "result"].includes(s.screen)));
  const full = p && s.screen === "play" && playing && tab !== "host"; // no tab bar while playing, so thumbs can't slip
  if (full) { picking = false; if (tab !== "host") tab = "play"; }
  const showing = !p ? "join" : picking ? "picker" : tab !== "play" ? tab : busy ? "stage" : "home";
  const key = JSON.stringify([showing, picking, reading, s.host, s.screen, full, showing === "host" ? 0 : [s.step, s.paused],
    ["stage"].includes(showing) ? [s.ui && { ...s.ui, strokes: 0 }, playing, s.votes, s.screen === "signup" && s.playing] : 0,
    ["board", "me", "home", "join", "picker"].includes(showing) ? s.players.map((x) => [x.name, x.char, x.score]) : 0, showing === "games" ? [s.off, s.wishes] : 0]);
  if (showing === "host") document.getElementById("here")?.replaceChildren(...lines(`${s.players.length} here`));
  if (key === drawn) return;
  const old = app.querySelector(".main"), same = app.dataset.view === showing, y = same ? old?.scrollTop : 0;
  const focus = same && document.activeElement?.id, value = focus && document.activeElement.value;
  drawn = key; app.dataset.view = showing;
  cleanup(); cleanup = () => {};
  const view = { join, picker, stage, home, board, games, me: profile, host }[showing]();
  const tabs = p && !picking && !full && h("nav", { "aria-label": "Main" }, [["play", "Play"], ["board", "Scores"], ["games", "Games"], ["me", "Me"], s.host && ["host", "Host"]].filter(Boolean).map(([id, label]) =>
    h("button", { type: "button", "data-tab": id, "aria-current": tab === id ? "page" : null, onClick: () => { tab = id; reading = null; redraw(); } }, icon(id), label)));
  app.replaceChildren(...[view, tabs].flat().filter(Boolean));
  const main = app.querySelector(".main"); if (main && y) main.scrollTop = y;
  if (focus) { const f = document.getElementById(focus); if (f) { f.focus(); f.value = value; } }
}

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
      h("button.btn.berry.capped", { type: "submit" }, face("I'm here!")), h("p", {}, "Lost your place? Type the same name to get your points back."))));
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

const points = () => h("span.pill", {}, `${num(me().score)} pts`);
function home() {
  const p = me(), on = s.running && s.game;
  const [mood, title, text] = s.paused ? ["sleep", "Paused", "Back in a moment"] : on ? ["sleep", "You're watching this one", "Join in when the next game comes up."] : ["idle", "You're in the party!", `${hostName()} is choosing the next game. Watch the TV.`];
  return [top(on ? gameName(s.game) : `Hi, ${p.name}`, points()), h("div.main.flush", {}, hero(p.char, mood, title, text, cheers()))];
}
function board() {
  const row = (p) => h("div.row", { class: p.id === s.me ? "mine" : "" }, h("span.n.pos", {}, place(p)), pic(p.char, place(p) === 1 && p.score ? "happy" : "idle"), h("span.t", {}, h("b", {}, p.name)), h("span.n", {}, num(p.score)));
  const all = ranked(s.players);
  return [top("Leaderboard"), h("div.main", {}, all.indexOf(me()) > 5 && h("div.list", {}, row(me())), h("div.list", {}, all.map(row)))];
}
function games() {
  const want = (id) => s.wishes?.[id] ?? [];
  if (reading) {
    const g = data.games.get(reading), on = want(g.id).includes(s.me);
    return [h("header.top", {}, ib("back", "Back to games", () => { reading = null; redraw(); }), h("h2", {}, gameName(g))), h("div.main", {}, h("div.gi.big", {}, g.icon), h("p.centre.strong", {}, gameTag(g)),
      h("div.card", {}, h("h3", {}, "How to play"), gameRules(g), h("p", {}, `${g.minPlayers} or more players. No limit.`)),
      s.wishes && [btn([icon("heart"), on ? "You asked for this" : "I want to play this"], on ? "" : "berry", () => { buzz(20); send({ t: "wish", id: g.id }); }), h("p.centre", {}, want(g.id).length ? `${want(g.id).length} asked for it. ` : "", `${hostName()} picks what's next.`)])];
  }
  return [top("Games"), h("div.main", {}, gameFinder(find, (g) => h("button.row", { type: "button", onClick: () => { reading = g.id; redraw(); } }, h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), h("small", {}, gameTag(g))), want(g.id).length > 0 && h("span.pill", {}, icon("heart"), want(g.id).length)), (g) => !s.off.includes(g.id) && !(s.family && g.tags.includes("adults"))))];
}
function profile() {
  const p = me();
  const name = h("input.field", { id: "rename", "aria-label": "Your name", value: p.name, maxLength: 14, autocomplete: "off" });
  return [top("Me"), h("div.main.flush", {}, hero(p.char, "idle", p.name, charName(p.char), h("div.stats", {}, [[nth(place()), "tonight"], [num(p.score), "points"], [p.wins, `won of ${p.games}`]].map(([a, b]) => h("div", {}, h("b", {}, a), b))),
    btn("Change my character", "", () => { picking = true; redraw(); }), h("form", { style: { display: "flex", gap: "8px" }, onSubmit: (e) => { e.preventDefault(); name.blur(); store.set("name", name.value); send({ t: "edit", name: name.value }); toast("Saved"); } }, name, h("button.btn.sm.plain", { type: "submit", style: { "min-height": "58px" } }, face("Save"))),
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
      h("div.faces", {}, people.map((x) => pic(x.char, "happy"))), h("p.strong", {}, people.length ? `${people.length} playing so far` : "Be the first one in")),
      on ? [h("div.note.good", {}, icon("check"), h("span", {}, "You're in! Watch the TV.")), btn("Sit this one out", "plain", () => send({ t: "in", on: false }))]
        : btn("I'm in!", "berry capped", async () => { buzz(30); if (data.games.get(s.game.id)?.options?.gesture === "shake") await askMotion(); send({ t: "in", on: true }); }))];
  }
  if (s.screen === "intro") return [top(gameName(s.game), clock()), h("div.main", {}, h("div.grow", { style: { display: "grid" } }, h("div.gi.big", {}, s.game.icon)), h("div.card", {}, h("h2", {}, "How to play"), gameRules(s.game)), h("div.note", {}, h("span", {}, "Watch the demo on the TV")))];
  if (s.screen === "result") {
    const r = s.rows?.find((x) => x.pid === s.me), above = ranked(s.players).filter((x) => x.score > p.score).at(-1);
    if (!r) return home();
    return [top(gameName(s.game)), h("div.main.flush", {}, h("div.centre", {}, h("div.big", {}, `+${r.points}`), h("p.strong", {}, s.wasDouble ? "Double points!" : "points for you")), hero(p.char, r.rank <= 3 ? "happy" : r.rank === s.rows.length && s.rows.length > 1 ? "sad" : "idle", r.rank === 1 ? "You won!" : `You came ${nth(r.rank)}`, r.rank === 1 ? "Take a bow." : `of ${s.rows.length} players`,
      h("div.stats", {}, [[nth(place()), "tonight"], [num(p.score), "points"], above ? [num(above.score - p.score), `behind ${above.name}`] : ["Top", "of the tree"]].map(([a, b]) => h("div", {}, h("b", {}, a), b)))))];
  }
  if (s.screen === "awards") {
    const mine = (s.awards ?? []).filter((a) => a.pid === s.me);
    return [top("The awards", points()), h("div.main.flush", {}, hero(p.char, "happy", mine[0]?.title ?? "Merry Christmas!", mine[0]?.note ?? `You finished ${nth(place())} of ${s.players.length}. Thanks for playing!`, cheers()))];
  }
  const u = s.ui ?? { ui: "look" }, el = (UI[u.ui] ?? UI.look)(u);
  return [top(s.game ? gameName(s.game) : "", !["verdict", "look"].includes(u.ui) && s.ui && !["react", "hot", "timing"].includes(s.game?.type) && clock(), s.host && ib("host", "Host controls", () => { tab = "host"; redraw(); })), h("div.main", { class: el.classList.contains("hero") ? "flush" : "" }, el)];
}

const ask = (title, text) => h("div.ask", {}, h("h2", {}, title), text && h("p", {}, text));
const mine = (mood, title, text) => hero(me().char, mood, title, text);
const isShort = (q) => [...q].length <= 12 && !/[a-z]{3}/i.test(q);
const UI = {
  look: () => mine("idle", "Look at the TV", ""),
  sent: () => mine("happy", "Got it!", answered ? `You said “${answered}”. Waiting for the others.` : "Waiting for the others."),
  calm: (u) => mine("idle", u.text, "Stay ready. It could come to you."),
  ready: (u) => mine("happy", "Get ready!", u.text),
  verdict: (u) => { buzz(u.good ? [40, 40, 80] : 20); return mine(u.good ? "happy" : "sad", u.good ? "Yes!" : "Not this time", u.text); },
  secret: (u) => {
    const b = h("button.secret", { type: "button" }, h("span.out", {}, icon("eye"), "Hold to peek", h("br"), "Keep it away from the others"), h("span.in", {}, h("strong", {}, u.text), "Let go to hide it"));
    b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add("open"); }; b.onpointerup = b.onpointercancel = () => b.classList.remove("open"); b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") b.classList.add("open"); }; b.onkeyup = b.onblur = () => b.classList.remove("open");
    return h("div.ctl", {}, ask(u.label), b);
  },
  buttons: (u) => {
    const pick = (i) => () => { buzz(20); answered = u.options[i].replace("\n", " "); act(i); }, state = (i) => ({ type: "button", disabled: u.off?.includes(i), "aria-pressed": String(!!u.keep && u.sent === i), onClick: pick(i) });
    if (u.nominees) return h("div.ctl", {}, ask(u.q), h("div.who", { class: u.options.length > 4 ? "many" : "" }, u.options.map((o, i) => h("button", state(i), pic(s.players.find((p) => p.id === u.nominees[i])?.char ?? "santa"), h("span", {}, o)))));
    return h("div.ctl", {}, ask(u.q, u.keep && (u.sent == null ? "Keep your screen hidden" : "You can still move")), h("div.opts", { class: u.options.length > 6 ? "many" : "" }, u.options.map((o, i) => h("button.opt", { class: `c${i % 6}`, ...state(i) }, shape(i), h("span", {}, o)))));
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
    const dice = h("div.dice", {}, u.dice.map((d) => h("span", { "aria-label": d }, "⚀⚁⚂⚃⚄⚅"[d - 1]))), said = u.last ? `${u.last.n} × ${u.last.f}` : "";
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
  draw: (u) => {
    const canvas = h("canvas.paper", { width: 700, height: 700, "aria-label": "Drawing area" });
    u.strokes?.forEach((x) => paintStroke(canvas, x));
    let c = 0, w = 1, line = null, last = null;
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
    const flush = () => { if (line && line.length > (last ? 2 : 0)) { act({ line, c, w }); line = line.slice(-2); last = line; } };
    const timer = setInterval(flush, 80); cleanup = () => clearInterval(timer);
    canvas.onpointerdown = (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); line = at(e); last = null; paintStroke(canvas, { line, c, w }); };
    canvas.onpointermove = (e) => { if (!line || line.length > 190) return; const p = at(e); paintStroke(canvas, { line: [...line.slice(-2), ...p], c, w }); line.push(...p); };
    canvas.onpointerup = canvas.onpointercancel = () => { flush(); line = last = null; };
    const pens = inks.map((col, i) => h("button.ink", { type: "button", style: { "--c": col }, "aria-pressed": String(!i), "aria-label": ["Black", "Red", "Green", "Yellow", "Blue", "Brown"][i], onClick: () => { c = i; pens.forEach((p, k) => p.setAttribute("aria-pressed", String(k === i))); } }));
    return h("div.ctl", {}, ask(`Draw: ${u.word}`, "No letters or numbers"), canvas, h("div.pens", {}, pens), h("div.pens", {}, btn("Thick line", "sm plain", (e) => { w = 3 - w; e.currentTarget.lastChild.replaceChildren(...lines(w === 2 ? "Thin line" : "Thick line")); }), btn("Start again", "sm plain", () => { clearCanvas(canvas); act({ clear: true }); })));
  },
};
