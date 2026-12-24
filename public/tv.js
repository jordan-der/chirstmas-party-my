// Connects the TV screens (screens.js) to the room: join code, sounds, host bar and keyboard.
import { characterSVG } from "./characters.js";
import { emote } from "./stickers.js";
import { createCast } from "./cast.js";
import * as TV from "./screens.js";
import { h, data, loadData, connect, toast } from "./common.js";
import { hostPanel } from "./host.js";
import { sound, wakeSound } from "./sound.js";
import { parties, useParty, newParty, forget, askForParty } from "./party.js";

const root = document.getElementById("tv"), panel = document.getElementById("panel");
await Promise.all([loadData(), document.fonts.load('40px "Lilita One"'), document.fonts.load('40px "Fredoka"')]);

// Each character and mood is drawn once, then reused as an image.
const art = new Map();
function character(id, mood) {
  const k = `${id}/${mood}`;
  if (!art.has(k)) art.set(k, URL.createObjectURL(new Blob([characterSVG(id, mood)], { type: "image/svg+xml" })));
  return art.get(k);
}

let s, send, room, update = () => {}, known = 0, lastStep = -1, lastTick = 0, paused = false;
const categories = await fetch("/shelves.json").then((r) => r.json()).then((d) => d.categories ?? d).catch(() => []);
TV.mount(root, { games: [...data.games.values()], categories, character, emote, onAction });
const cast = createCast(root); // guests' emotes, snowballs and cheers

function onAction(name, value) {
  const cmd = (c, more = {}) => send({ t: "host", cmd: c, ...more });
  if (name === "panel") panel.hidden = !panel.hidden;
  else if (name === "start") cmd("start", { game: value });
  else if (name === "judge") cmd("judge", { v: value });
  else if (name === "custom") cmd("custom", value);
  else if (name === "duelStart") cmd("duelStart", { id: value });
  else cmd(name); // next, pause, stop, hide, ballot, board, duelBoard, undo, lobby, awards
}

addEventListener("keydown", (e) => {
  if (!s || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (TV.key(e.key)) return e.preventDefault();
  const k = e.key.toLowerCase();
  if (k === "h") panel.hidden = !panel.hidden;
  else if (k === "g" && !s.running) TV.pickGame(true), TV.draw();
  else if (k === "p" && s.running) onAction("pause");
  else if (k === "n" && s.running) onAction("next");
  else if (k === "f") document.documentElement.requestFullscreen?.().catch(() => {});
});

function begin(party) {
  const q = qrcode(0, "M"); q.addData(`${(window.PARTY_ADDRESS ?? location.origin)}/${party.code}`); q.make();
  room = { code: party.code, host: (window.PARTY_ADDRESS ?? location.origin).split("//")[1], qr: q.createSvgTag({ scalable: true, margin: 0 }) };
  wakeSound(); sound.start();
  if (window === top) document.documentElement.requestFullscreen?.().catch(() => {});
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});
  awake(); document.addEventListener("visibilitychange", () => document.hidden || awake());
  document.querySelector(".begin")?.remove();
  send = connect(party.code, () => ({ t: "tv", key: party.key }), onMessage, (ok) => { if (!ok) toast("Reconnecting… 重新连接中"); });
  update = hostPanel(panel, (m) => send(m));
}

// The first screen: carry on with tonight's party, start a new one, or fetch a party from another laptop.
function welcome() {
  const [last, ...older] = parties(), when = (p) => new Date(p.at).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  const WHY = { noroom: "No party has that code 找不到这个派对", denied: "The host said no 主持人说不要", late: "The host didn't answer 没有回应", offline: "No connection 没有网络" };
  const code = h("input", { maxLength: 4, "aria-label": "Party code 派对代码", placeholder: "ABCD" }), note = h("p", { role: "status" });
  const fetchBack = async (e) => {
    e.preventDefault();
    const want = code.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(want)) return void (note.textContent = "The code is four letters 代码是四个字母");
    note.textContent = "Host, open the Host tab on your phone and say yes 请主持人在手机上按“可以”";
    const r = await askForParty(want);
    if (r.party) begin(r.party); else note.textContent = WHY[r.error];
  };
  const fresh = h(last ? "button.xm-btn.quiet" : "button.xm-btn", { onClick: () => {
    if (last && !fresh.dataset.sure) { fresh.dataset.sure = 1; fresh.textContent = `Press again to leave ${last.code} and start new 再按一次开新派对`; return; }
    begin(newParty());
  } }, last ? "Start a new party 开始新派对" : "Start the party 开始派对");
  document.body.append(h("div.begin", {}, h("div.who", {}, ["rudolph", "santa", "snowman"].map((c) => h("img", { alt: "", src: character(c, "happy") }))), h("h1", {}, "Christmas Party 圣诞派对"),
    last && h("button.xm-btn", { onClick: () => begin(useParty(last)) }, `Carry on with ${last.code} 继续派对`), fresh,
    older.length > 0 && h("div.old", {}, h("p", {}, "Earlier 之前的"), older.slice(0, 3).map((p) => h("button.xm-btn.quiet", { onClick: () => begin(useParty(p)) }, `${p.code}, ${when(p)}`))),
    h("details", {}, h("summary", {}, "Bring a party back on this laptop 从别的电脑找回派对"), h("form", { onSubmit: fetchBack }, code, h("button.xm-btn", { type: "submit" }, "Bring it back 找回"))), note));
}
// The practice page shows this page inside a frame, with a party of its own.
if (new URLSearchParams(location.search).has("practice")) begin(JSON.parse(localStorage.getItem("practice")));
else welcome();

function onMessage(m) {
  if (cast.message(m)) return;
  if (m.t === "state") {
    if (s && m.players.length > known) sound.join();
    known = m.players.length;
    const def = data.games.get(m.game?.id);
    const fresh = m.step !== lastStep;
    if (m.tv?.art === undefined && m.step === s?.step && s.tv?.art) m.tv.art = s.tv.art; // drawings come once a step
    s = { ...m, at: Date.now(), room, options: def?.options ?? {} };
    if (fresh && m.step) {
      if (["result", "duelround", "duelresult"].includes(m.screen)) sound.win();
      else if (m.tv?.stage === "boom") sound.boom();
      else if (m.tv?.answer != null || m.tv?.stage === "reveal" || m.tv?.counts) sound.reveal();
      else sound.start();
    }
    if (fresh || m.paused !== paused) sound.tune(m.paused ? null : m.tv?.tune);
    lastStep = m.step; paused = m.paused;
    update(s);
    TV.draw(s);
    return cast.update(s);
  }
  if (m.t === "toast") return toast(m.text);
  if (m.t === "denied") { forget(room.code); return location.reload(); }
  if (!s?.tv) return;
  if (m.t === "pong") return TV.pong(m);
  if (m.t === "stroke") s.tv.strokes?.push(m.stroke);
  else if (m.t === "clear" && s.tv.strokes) s.tv.strokes.length = 0;
  else if (m.t === "face") s.tv.face = m.face;
  else if (m.t === "progress") s.tv.progress = m.progress;
  else return;
  TV.draw(s);
}

// A bell for each of the last five seconds, except where the time left is a secret.
setInterval(() => {
  if (!s || s.paused || s.left == null || !["play", "signup"].includes(s.screen) || ["timing", "hot", "react"].includes(s.tv?.scene)) return;
  const n = Math.ceil((s.at + s.left - Date.now()) / 1000);
  if (n > 0 && n <= 5 && n !== lastTick) { lastTick = n; sound.tick(); }
}, 100);
