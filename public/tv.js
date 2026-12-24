import { h, data, loadData, avatar, badge, connect, toast, snow, paintStroke, clearCanvas, ranked } from "./common.js";
import { hostPanel } from "./host.js";
import { howTo } from "./demo.js";
import { sound, wakeSound } from "./sound.js";
import { parties, useParty, newParty, forget, askForParty } from "./party.js";

const app = document.getElementById("app"), panel = document.getElementById("panel");
snow(document.getElementById("snow"), 90);
await loadData();

let s, send, code, lastStep = -1, lastKey = "", known = 0, lastTick = 0;
const person = (pid) => s.players.find((p) => p.id === pid);
const faces = (pids, all) => h("div.faces", {}, (all ?? pids).map((pid) => person(pid) && avatar(person(pid).char, pids.includes(pid) ? "" : "wait")));

function begin(party) {
  code = party.code;
  wakeSound(); sound.start();
  if (window === top) document.documentElement.requestFullscreen?.().catch(() => {});
  navigator.wakeLock?.request("screen").catch(() => {});
  send = connect(code, () => ({ t: "tv", key: party.key }), onMessage, (ok) => { if (!ok) toast("重新连接中 Reconnecting…"); });
  onState = hostPanel(panel, (m) => send(m));
  document.body.append(h("button.cog", { onClick: () => { panel.hidden = !panel.hidden; } }, "Host controls (H)"));
  addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "h" && e.target.tagName !== "INPUT") panel.hidden = !panel.hidden; });
}
function welcome() {
  const [last, ...older] = parties();
  const time = (p) => new Date(p.at).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  const box = h("input", { placeholder: "ABCD", maxLength: 4, "aria-label": "Party code", style: { width: "8em" } }), note = h("p", { role: "status" });
  const WHY = { noroom: "找不到这个派对 No party has that code.", denied: "主持人说不要 The host said no.", late: "没有回应 The host didn't answer.", offline: "没有网络 Can't connect." };
  const fetchBack = async (e) => {
    e.preventDefault();
    const want = box.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(want)) return void (note.textContent = "代码是四个字母 The code is four letters.");
    note.textContent = "请主持人在手机上按“可以” Host, open the Host tab on your phone and say yes.";
    const r = await askForParty(want);
    if (r.party) begin(r.party); else note.textContent = WHY[r.error];
  };
  const fresh = h("button", { class: last ? "" : "primary giant", onClick: () => {
    if (last && !fresh.dataset.sure) { fresh.dataset.sure = 1; fresh.textContent = `再按一次开新派对 Tap again to leave ${last.code} and start new`; return; }
    begin(newParty());
  } }, "开始新派对 Start a new party");
  app.replaceChildren(h("div.mid", {}, h("h1", {}, "🎄 圣诞派对 Christmas Party 🎄"), last && h("button.primary.giant", { onClick: () => begin(useParty(last)) }, `继续派对 Carry on with ${last.code}`), fresh,
    older.length > 0 && h("p", {}, "之前的派对 Earlier parties: ", older.slice(0, 4).map((p) => h("button.link", { onClick: () => begin(useParty(p)) }, `${p.code} (${time(p)})`))),
    h("details", {}, h("summary", { style: { "font-size": "1.6rem", cursor: "pointer" } }, "从别的电脑找回派对 Bring a party back on this laptop"), h("form.row", { onSubmit: fetchBack }, box, h("button", { type: "submit" }, "找回 Bring it back")), note)));
}
let onState = () => {};
document.addEventListener("visibilitychange", () => { if (!document.hidden && send) navigator.wakeLock?.request("screen").catch(() => {}); });

function onMessage(m) {
  if (m.t === "state") {
    s = m; s.at = Date.now();
    if (s.players.length > known && known) sound.join();
    known = s.players.length;
    onState(s);
    return draw();
  }
  if (m.t === "toast") return toast(m.text);
  if (m.t === "denied") { forget(code); return location.reload(); }
  const paper = app.querySelector(".paper");
  if (m.t === "stroke" && paper) { s.tv.strokes.push(m.stroke); paintStroke(paper, m.stroke); }
  if (m.t === "clear" && paper) { s.tv.strokes.length = 0; clearCanvas(paper); }
  if (m.t === "pong" && app.querySelector(".court")) { Object.assign(s.tv, m); movePong(app.querySelector(".court"), m); }
  if (m.t === "face") { const f = app.querySelector(".face-big"); if (f) f.textContent = m.face ?? ""; if (s.tv) s.tv.face = m.face; }
  if (m.t === "progress") for (const lane of app.querySelectorAll(".lane")) lane.style.setProperty("--p", Math.min(1, (m.progress[lane.dataset.pid] ?? 0) / s.tv.goal));
}

function draw() {
  const { at, now, left, ...rest } = s;
  const key = JSON.stringify(rest);
  if (key === lastKey) return;
  lastKey = key;
  const fresh = s.step !== lastStep || !s.step;
  const paper = !fresh && app.querySelector(".paper");
  const how = !fresh && app.querySelector(".how");
  const view = s.paused ? mid(h("h1", {}, "Paused")) : ({ lobby, ballot, signup, intro, play, result, board, awards }[s.screen] ?? lobby)();
  // Keep the drawing and the animation running when only the scores or answers changed.
  if (paper) view.querySelector?.(".paper")?.replaceWith(paper);
  if (how) view.querySelector?.(".how")?.replaceWith(how);
  app.className = s.hidden ? "blur" : "";
  app.replaceChildren(...[s.screen !== "lobby" && header(), view].filter(Boolean));
  if (fresh && s.step) {
    if (s.screen === "result") sound.win();
    else if (s.tv?.stage === "boom") sound.boom();
    else if (s.tv?.answer != null || s.tv?.stage === "reveal" || s.tv?.counts) sound.reveal();
    else sound.start();
  }
  lastStep = s.step;
}
setInterval(() => {
  if (!s || s.paused || s.left == null || !["play", "signup"].includes(s.screen)) return;
  const n = Math.ceil((s.at + s.left - Date.now()) / 1000);
  if (n > 0 && n <= 5 && n !== lastTick && !["timing", "hot", "react"].includes(s.tv?.scene)) { lastTick = n; sound.tick(); }
}, 100);

const mid = (...kids) => h("div.mid", {}, kids);
function header() {
  const hide = s.paused || s.left == null || ["react", "hot", "timing"].includes(s.tv?.scene) && s.tv.stage !== "reveal"; // time is a secret in these
  return h("header.top", {}, h("b", {}, s.game ? `${s.game.icon} ${s.game.name}` : "Christmas Party"), s.tv?.rounds > 1 && h("span", {}, `Round ${s.tv.round} of ${s.tv.rounds}`), s.double && h("b", {}, "✨ Double points ✨"),
    !hide ? [h("div.bar", { "data-until": s.at + s.left, "data-total": s.seconds * 1000 }), h("span.left", { "data-until": s.at + s.left })] : h("div", { style: { flex: 1 } }), h("span", {}, `Join: ${code}`));
}
const joinUrl = () => `${(window.PARTY_ADDRESS ?? location.origin)}/${code}`;
function qr() { const q = qrcode(0, "M"); q.addData(joinUrl()); q.make(); const el = h("div.qr"); el.innerHTML = q.createSvgTag({ scalable: true, margin: 0 }); return el; }

const lobby = () => h("div.lobby", {}, h("div.mid", {}, qr(), h("p", {}, "Scan with your phone camera"), h("div.code", {}, code), h("p", {}, (window.PARTY_ADDRESS ?? location.origin).replace(/^https?:\/\//, ""))),
  h("div", {}, h("h1", {}, s.players.length ? "Welcome to the party!" : "Who's coming to the party?"), h("p", {}, s.players.length ? `${s.players.length} here so far` : "The first person to join becomes the host."),
    h("div.guests", {}, s.players.map((p) => h("div.orn", { class: p.online ? "" : "away" }, avatar(p.char), h("b", {}, p.name), p.id === s.hostId && h("small", {}, "Host"))))));
const ballot = () => mid(h("h1", {}, "What should we play?"), h("div.cards.three", {}, s.choices.map((g) => { const by = Object.keys(s.votes).filter((pid) => s.votes[pid] === g.id); return h("div.card", {}, h("h2", {}, `${g.icon} ${g.name}`), h("p", {}, g.tagline), faces(by)); })));
const signup = () => mid(h("h2", {}, s.game.tagline), h("h1", {}, `${s.game.icon} ${s.game.name}`), h("p", {}, s.playing.length ? `${s.playing.length} playing. Tap "I'm in" on your phone!` : "Tap \"I'm in\" on your phone to play"), h("div.guests", { style: { "justify-content": "center" } }, s.playing.map((pid) => person(pid) && h("div.orn", {}, avatar(person(pid).char), h("b", {}, person(pid).name)))));
const intro = () => h("div.how-wrap.mid", {}, h("h1", {}, "How to play"), howTo({ ...s.game, options: data.games.get(s.game.id)?.options }, s.seconds));
const board = () => h("div.mid", {}, h("h1", {}, "🏆 Leaderboard"), h("div.boardlist", { style: { width: "100%", "grid-template-rows": `repeat(${Math.max(8, Math.ceil(Math.min(30, s.players.length) / 2))}, 1fr)` } }, ranked(s.players).slice(0, 30).map((p, i) => h("div", {}, h("b", {}, i + 1), badge(p, h("i", {}, p.score))))));
const awards = () => mid(h("h1", {}, "🎁 Tonight's awards 🎁"), h("div.podium", {}, s.awards.map((a) => person(a.pid) && h("div.award", {}, h("h2", {}, a.icon), avatar(person(a.pid).char), h("h2", {}, person(a.pid).name), h("b", {}, a.title), h("small", {}, a.note)))));
function result() {
  const rows = s.rows, top = [["second", rows[1]], ["first", rows[0]], ["third", rows[2]]].filter(([, r]) => r && person(r.pid));
  return mid(h("h1", {}, s.wasDouble ? "Double points!" : "Results"), h("div.podium", {}, top.map(([c, r]) => h("div", { class: c }, avatar(person(r.pid).char), h("b", {}, person(r.pid).name), h("div.block", {}, `+${r.points}`)))),
    h("div.picks", {}, rows.slice(3, 23).map((r) => person(r.pid) && badge(person(r.pid), h("i", {}, `+${r.points}`)))));
}

// ---------- games ----------

const picks = (t, max = 20) => h("div.picks", {}, (t.picks ?? []).slice(0, max).map((x) => person(x.pid) && h("div", { class: x.bust ? "bust" : "" }, badge(person(x.pid), h("i", {}, x.text)))));
const who = (t) => t.answered && h("div", {}, faces(t.answered, s.playing.filter((pid) => !person(pid)?.noPhone)), h("p", {}, `${t.answered.length} of ${t.total} in`));
const question = (q) => String(q).includes("\n") ? h("h2", { style: { "white-space": "pre-line" } }, q) : h("h1", {}, q);
const cards = (t, status) => h("div.cards", { class: t.options.length > 6 ? "three" : "" }, t.options.map((o, k) => {
  const by = (t.picks ?? []).filter((x) => x.v === k).map((x) => x.pid);
  return h("div.card", { class: `c${k % 4} ${(status && status(k)) || ""}` }, h("span", {}, t.nominees && person(t.nominees[k]) && avatar(person(t.nominees[k]).char), " ", o), t.counts && h("small", {}, `${t.counts[k]} ${t.counts[k] === 1 ? "vote" : "votes"}`),
    t.authors && h("small", {}, t.authors[k] ? `by ${t.authors[k].map((p) => person(p)?.name).join(" and ")}` : "The truth!"), by.length > 0 && faces(by));
}));

const SCENE = {
  choice: (t) => [question(t.q), cards(t, t.answer != null && ((k) => (k === t.answer ? "good" : "bad"))), t.note && h("p", {}, t.note), who(t)],
  guess: (t) => [question(t.q), t.answer != null ? [h("h2", {}, t.answer), t.picks.length ? picks(t) : h("p", {}, "Nobody got it!")] : [hints(t), who(t)]],
  number: (t) => [question(t.q), t.noOver && h("p", {}, "Closest without going over"), t.answer != null ? [h("h1", { style: { color: "var(--gold)" } }, `${t.answer.toLocaleString("en")} ${t.unit}`), picks(t)] : who(t)],
  bluff: (t) => [question(t.q), t.stage === "write" ? h("p", {}, "Write a lie that people will believe") : cards(t, t.stage === "reveal" && ((k) => (k === t.answer ? "good" : "bad"))), who(t)],
  vote: (t) => [question(t.q), t.minority && h("p", {}, "The least popular answer wins"), cards(t, t.counts && ((k) => (t.winners.includes(k) ? "good" : "bad"))), who(t)],
  spot: (t) => [question(t.q), cards(t, t.bad && ((k) => (t.bad.includes(k) ? "bad" : "good"))), who(t)],
  caption: (t) => [question(t.q), t.stage === "write" ? h("p", {}, "Make them laugh") : cards(t, t.stage === "reveal" && ((k) => (t.winners.includes(k) ? "good" : ""))), who(t)],
  draw: (t) => {
    if (t.stage === "ready") return [avatar(person(t.artist)?.char, "big"), h("h1", {}, `${person(t.artist)?.name} is drawing`)];
    const paper = h("canvas.paper", { width: 800, height: 800 });
    t.strokes.forEach((x) => paintStroke(paper, x));
    return h("div.drawrow", {}, paper, h("div", { style: { width: "34rem" } }, h("h2", {}, t.answer ?? `${person(t.artist)?.name} is drawing`), t.letters && h("h2", { style: { "letter-spacing": ".3em" } }, t.letters), h("p", {}, "Got it:"), faces(t.right)));
  },
  race: (t) => t.stage === "ready" ? [h("span.face-big", {}, t.runner), h("h1", {}, t.gesture === "shake" ? "Get ready to shake!" : "Get ready to tap!")] :
    h("div.track", { class: t.red ? "red" : "" }, s.playing.map((pid) => person(pid) && h("div.lane", { "data-pid": pid, style: { "--p": Math.min(1, (t.progress[pid] ?? 0) / t.goal) } }, h("div.run", {}, t.runner, avatar(person(pid).char), h("b", {}, person(pid).name))))),
  react: (t) => t.stage === "reveal" ? [h("h1", {}, "Fastest hands"), picks(t)] : [h("h2", {}, `Tap when you see ${t.target}`), h("div.face-big", {}, t.face ?? "")],
  timing: (t) => [question(t.q), t.stage === "reveal" ? picks(t) : [h("p", {}, "Start and stop on your own phone. No peeking at clocks!"), who(t)]],
  imposter: (t) => t.stage === "talk" ? [h("h1", {}, "Look at your secret word"), h("p", {}, `${t.count === 1 ? "One person has" : `${t.count} people have`} a different word. Take turns giving one clue each.`), h("div.guests", { style: { "justify-content": "center" } }, t.order.map((pid, i) => person(pid) && h("div.orn", {}, avatar(person(pid).char), h("b", {}, `${i + 1}. ${person(pid).name}`))))]
    : t.stage === "vote" ? [h("h1", {}, "Who had a different word?"), who(t)] : [h("h2", {}, `Everyone had "${t.word}". The other word was "${t.other}".`), h("div.podium", {}, t.odd.map((pid) => person(pid) && h("div", {}, avatar(person(pid).char), h("h2", {}, person(pid).name)))), picks(t)],
  hot: (t) => [h("h1", {}, t.stage === "boom" ? "💥 BOOM! 💥" : `Pass the ${t.item}!`), h("div.guests", { style: { "justify-content": "center" } }, s.playing.map((pid) => person(pid) && h("div.orn", {}, h("span", { style: { "font-size": "3rem", height: "4rem" } }, t.holders.includes(pid) ? (t.stage === "boom" ? "💥" : t.item) : ""), avatar(person(pid).char), h("b", {}, person(pid).name))))],
  room: (t) => [t.star && h("h2", {}, `${person(t.star)?.name}, you're up!`), t.stage === "ready" ? [h("ol.rules", {}, t.rules.map((r) => h("li", {}, r))), t.needs.length > 0 && h("p", {}, `You need: ${t.needs.join(", ")}`), h("p", {}, "Host: press Skip ahead to start the clock")]
    : t.stage === "go" ? h("h1", { style: { "font-size": "16rem" }, "data-until": s.at + s.left }) : t.stage === "vote" ? [h("h1", {}, "Who won that?"), who(t)] : [h("h1", {}, "Host, who won?"), faces(t.winners)]],
};
const sides = (t) => { const [a, b] = s.playing; return (x) => h("div.podium", {}, [a, b].map((pid, i) => person(pid) && h("div", {}, avatar(person(pid).char), h("b", {}, person(pid).name), x(pid, i)))); };
const turnOf = (t) => t.turn && h("h2", {}, `轮到 ${person(t.turn)?.name} 了 ${person(t.turn)?.name}'s turn`);
const squares = (t, content, cls = () => "") => h("div.sqs", { style: { "--cols": t.cols, "--rows": t.rows } }, Array.from({ length: t.cols * t.rows }, (_, i) => h("span.sq", { class: cls(i) }, content(i) ?? "")));
Object.assign(SCENE, {
  duelpick: (t) => [t.mode === "sumo" && h("div.rope", { style: { "--pos": t.pos / t.steps } }, "⛄"), sides(t)((pid, i) => [h("h1", {}, t.score ? (t.mode === "greedy" ? `RM${t.score[i]}` : t.score[i]) : ""), t.pot && h("p", {}, `这回合 This round: RM${t.pot[i]}`),
    h("div.card", {}, h("h2", {}, t.stage === "reveal" ? t.picks[i].text : t.answered.includes(pid) ? "✅" : "🤫"))]), h("h2", {}, t.note ?? "秘密选好 Choose in secret")],
  board: (t) => [t.stage === "over" ? h("h1", {}, t.note) : turnOf(t), squares(t, (i) => t.marks[t.cells[i] - 1], (i) => `${t.win?.includes(i) ? "win" : ""} ${i === t.last ? "last" : ""} ${i === t.fading ? "fading" : ""}`), h("p", {}, t.order.map((pid, i) => `${t.marks[i]} ${person(pid)?.name}`).join("     "))],
  pairs: (t) => [turnOf(t), squares(t, (i) => t.faces[i] ?? "🎁", (i) => (t.owner[i] ? "fading" : t.faces[i] ? "last" : "")), h("p", {}, t.order.map((pid) => `${person(pid)?.name}: ${t.score[pid]}`).join("     "))],
  dice: (t) => t.stage === "reveal" ? [h("h1", {}, t.note), sides(t)((pid) => h("div.dice", {}, t.hands[pid].map((d) => h("span", { class: d === t.face || (t.wild && d === 1) ? "hit" : "" }, "⚀⚁⚂⚃⚄⚅"[d - 1]))))]
    : [turnOf(t), t.bids.length ? h("h1", { style: { "font-size": "9rem" } }, `${t.bids.at(-1).n} × ${"⚀⚁⚂⚃⚄⚅"[t.bids.at(-1).f - 1]}`) : h("h1", {}, "请先喊 Make the first bid"), h("p", {}, t.bids.slice(-6, -1).map((b) => `${person(b.pid)?.name}: ${b.n}×${b.f}`).join("   ")), h("p", {}, t.wild ? "一点当万能 Ones are wild" : "一点不算万能 Ones are not wild")],
  bomb: (t) => t.stage === "boom" ? [h("div.face-big", {}, "💥"), h("h1", {}, `${person(t.lost)?.name} 说中了 ${t.bomb}！ hit the bomb!`)] : [turnOf(t), h("h1", { style: { "font-size": "12rem" } }, `${t.lo} – ${t.hi}`), h("p", {}, t.said.slice(-6).map((x) => `${person(x.pid)?.name}: ${x.v}`).join("   "))],
  pong: (t) => { const el = h("div.court", {}, h("b.pts", {}), h("i.bat"), h("i.bat"), h("i.ball", {}, "❄️")); movePong(el, t); return [h("p", {}, t.sides.map((pid) => person(pid)?.name).join("  ⚔️  ")), el]; },
});
function movePong(el, f) {
  const [pts, l, r, ball] = el.children, bat = s.tv.bat;
  pts.textContent = f.score.join(" : ");
  [l, r].forEach((b, i) => { b.style.cssText = `left:${i ? 97 : 0.8}%;height:${bat / 6}%;top:${(f.bats[i] - bat / 2) / 6}%`; });
  ball.style.cssText = `left:${f.x / 10}%;top:${f.y / 6}%`;
}
/** Hints open evenly through the round; [data-from] marks when each one is due. */
function hints(t) {
  const n = t.hints.length;
  return h("div.mid", { style: { flex: "none" } }, t.hints.map((x, i) => { const due = s.at + s.left - s.seconds * 1000 * (1 - (i + 1) / (n + 1)); return h("h2", { "data-from": due, hidden: Date.now() < due }, x); }));
}
setInterval(() => { for (const el of app.querySelectorAll("[data-from][hidden]")) if (Date.now() >= Number(el.dataset.from)) el.hidden = false; }, 250);
const play = () => mid(SCENE[s.tv.scene](s.tv));

// The practice page shows this page inside a frame, with a party of its own.
if (new URLSearchParams(location.search).has("practice")) begin(JSON.parse(localStorage.getItem("practice")));
else welcome();
