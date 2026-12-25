// Connects the TV screens (screens.js) to the room: join code, sounds, host bar and keyboard.
import { characterSVG } from "./characters.js";
import { emote } from "./stickers.js";
import { createCast } from "./cast.js";
import * as TV from "./screens.js";
import { h, data, loadData, connect, toast } from "./common.js";
import { hostPanel } from "./host.js";
import { btn, icon, h as say } from "./kit.js";
import { keepPlace } from "./place.js";
import { hasTV, fillTV, splitScreens, openControls } from "./screens2.js";
import { sound, wakeSound } from "./sound.js";
import { createVoice } from "./voice.js";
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

const query = new URLSearchParams(location.search), practice = query.has("practice");
const mirror = query.has("mirror"); // the small silent copy inside the laptop's control window
let s, send, room, update = () => {};
const categories = await fetch("/shelves.json").then((r) => r.json()).then((d) => d.categories ?? d).catch(() => []);
TV.mount(root, { games: [...data.games.values()], categories, character, emote, onAction });
const cast = createCast(root, { on: (name, detail) => sound.cast?.(name, detail) }); // everything guests do to each other

// The settings menu: closed with its own button, Esc, H, or a click anywhere on the TV picture.
const panelBody = h("div"), menu = (open) => { panel.hidden = !open; if (!open) document.activeElement?.blur(); };
const fullScreen = () => (document.fullscreenElement ? document.exitFullscreen() : fillTV()).catch(() => {});
// Two screens: the board here, the controls in a window on the laptop. Remembered for the next party.
let two = localStorage.getItem("two") === "1";
const setTwo = (on) => { two = on; localStorage.setItem("two", on ? "1" : ""); };
async function split() {
  setTwo(true); menu(false);
  const r = await splitScreens(room.code);
  if (r === "again") press("Press here once more 再按一下", split);
  else if (r === "drag") toast("Drag this window to the TV, then press F 拖到电视，再按 F");
  else if (r === "none") toast("For two screens, press Windows + P and choose Extend 双屏请按 Windows + P，选“扩展”");
}
/** One big button over the board, for what the browser allows only after a click there. */
function press(text, act) { document.querySelector(".press")?.remove(); const b = h("button.press", { type: "button", onClick: () => { b.remove(); act(); } }, text); document.body.append(b); return b; }
addEventListener("message", (e) => { if (e.origin === location.origin && e.data?.fill) fillTV().catch(() => press("Click here to fill the TV 点这里全屏", () => fillTV().catch(() => {}))); });
panel.append(say("header.top", {}, say("h2", {}, "Host controls"), btn([icon("x"), "Close"], "sm", () => menu(false))), h("div.main", {}, panelBody));
root.addEventListener("click", (e) => { if (!panel.hidden && e.target.closest("[data-act]")?.dataset.act !== "panel") menu(false); });

// The voice reads the rules and the questions. It never speaks from the small picture on the laptop's control page.
const voice = mirror ? null : createVoice({
  hold: (step, on) => send({ t: "voice", step, on }), report: (names) => send({ t: "voice", names }),
  quiet: (on) => sound.duck(on), rule: (n) => { if (n != null) { TV.setBeat(n); TV.draw(); } },
});

// After a refresh: the same party, menu, search and game.
const place = keepPlace(mirror ? "mirror" : practice ? "tv-practice" : "tv", () => s && !mirror && { code: room.code, menu: !panel.hidden, host: update.place(), tv: TV.place() });

function onAction(name, value) {
  const cmd = (c, more = {}) => send({ t: "host", cmd: c, ...more });
  if (name === "panel") menu(panel.hidden);
  else if (name === "control") { if (s.controls) openControls(room.code); else split(); }
  else if (name === "start") cmd("start", { game: value });
  else if (name === "judge") cmd("judge", { v: value });
  else if (name === "lineAdd" || name === "lineOut") cmd(name, { game: value });
  else if (name === "custom") cmd("custom", value);
  else if (name === "duelStart") cmd("duelStart", { id: value });
  else cmd(name); // next, lineNext, lineBoard, pause, stop, hide, ballot, board, duelBoard, undo, lobby, awards
}

addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !panel.hidden) return menu(false);
  if (!s || mirror || (s.controls && !["f", "h"].includes(e.key.toLowerCase())) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (TV.key(e.key)) return e.preventDefault();
  const k = e.key.toLowerCase();
  if (k === "h") menu(panel.hidden);
  else if (k === "g" && !s.running) TV.pickGame(true), TV.draw();
  else if (k === "p" && s.running) onAction("pause");
  else if (k === "n" && s.running) onAction("next");
  else if (k === "m") send({ t: "host", cmd: "sound", music: s.sound?.music === "off" ? s.sound.last ?? "mix" : "off" });
  else if (k === "f") fullScreen();
  else if (k === "r") send({ t: "host", cmd: "say" });
});

function begin(party, was) {
  const q = qrcode(0, "M"); q.addData(`${window.PARTY_ADDRESS ?? location.origin}/${party.code}`); q.make();
  room = { code: party.code, host: (window.PARTY_ADDRESS ?? location.origin).split("//")[1], qr: q.createSvgTag({ scalable: true, margin: 0 }) };
  document.body.classList.toggle("mirror", mirror);
  const clicked = navigator.userActivation?.isActive;
  if (!mirror) wakeSound();
  if (window === top && clicked) { if (two) split(); else fullScreen(); }
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});
  if (!mirror) awake(); document.addEventListener("visibilitychange", () => document.hidden || awake());
  document.querySelector(".begin")?.remove();
  send = connect(party.code, () => ({ t: "tv", key: party.key, kind: mirror ? "mirror" : undefined }), onMessage, (ok) => { if (!ok && !mirror) toast("Reconnecting… 重新连接中"); });
  update = hostPanel(panelBody, (m) => send(m), { was: was?.host, tv: { code: party.code, full: fullScreen, two: split, leave: () => { s = null; place.forget(); location.reload(); } } });
  TV.restore(was?.tv);
  if (was?.menu) menu(true);
  if (!mirror && !clicked) { // the browser allows sound and full screen only after a click or a key
    const wake = () => { wakeSound(); document.querySelector(".press.low")?.remove(); };
    addEventListener("pointerdown", wake, { once: true }); addEventListener("keydown", wake, { once: true });
    if (!practice && !navigator.userActivation?.hasBeenActive) press("Click here once for sound 点一下开声音", () => { wakeSound(); if (!document.fullscreenElement) fillTV().catch(() => {}); }).classList.add("low");
  }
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
  const twin = h("button.two", { type: "button", role: "switch", "aria-checked": String(two), onClick: () => { setTwo(!two); twin.setAttribute("aria-checked", String(two)); } }, h("i"), h("span", {}, "📺 Board on the TV, controls on this laptop 电视看画面，电脑做控制"));
  if (localStorage.getItem("two") === null && hasTV()) { setTwo(true); twin.setAttribute("aria-checked", "true"); }
  document.body.append(h("div.begin", {}, h("div.who", {}, ["rudolph", "santa", "snowman"].map((c) => h("img", { alt: "", src: character(c, "happy") }))), h("h1", {}, "Christmas Party 圣诞派对"),
    last && h("button.xm-btn", { onClick: () => begin(useParty(last)) }, `Carry on with ${last.code} 继续派对`), fresh, twin,
    older.length > 0 && h("div.old", {}, h("p", {}, "Earlier 之前的"), older.slice(0, 3).map((p) => h("button.xm-btn.quiet", { onClick: () => begin(useParty(p)) }, `${p.code}, ${when(p)}`))),
    h("details", {}, h("summary", {}, "Bring a party back on this laptop 从别的电脑找回派对"), h("form", { onSubmit: fetchBack }, code, h("button.xm-btn", { type: "submit" }, "Bring it back 找回"))), note));
}
// The practice page shows this page inside a frame, with a party of its own.
const before = practice ? JSON.parse(localStorage.getItem("practice")) : parties().find((p) => p.code === (query.get("mirror") ?? place.was?.code ?? query.get("board")));
if (practice) begin(before, place.was?.code === before.code ? place.was : null);
else if (mirror) { if (before) begin(before); }
else if (before) begin(useParty(before), place.was);
else welcome();

function onMessage(m) {
  if (cast.message(m)) return;
  if (m.t === "state") {
    const def = data.games.get(m.game?.id);
    if (m.tv?.art === undefined && m.step === s?.step && s.tv?.art) m.tv.art = s.tv.art; // drawings come once a step
    if (s && m.running && !s.running) menu(false); // the game needs the whole screen
    if (m.controls && !s?.controls) menu(false); // the laptop has the controls now
    s = { ...m, at: Date.now(), room, mirror, two, options: def?.options ?? {} };
    if (!mirror) try { sound.update(s); } catch (e) { console.error("sound", e); } // the board carries on without it
    update(s);
    TV.draw(s);
    if (!(document.hidden && s.boards > 1)) try { voice?.update(s); } catch (e) { console.error("voice", e); } // a forgotten second tab stays silent
    return cast.update(s);
  }
  if (m.t === "say") return voice?.again();
  if (m.t === "toast") return mirror ? undefined : toast(m.text);
  if (m.t === "asked") { sound.asked(); return TV.asked(m); }
  if (m.t === "denied" && mirror) return;
  if (m.t === "denied") { s = null; forget(room.code); place.forget(); return location.reload(); }
  if (!s?.tv) return;
  if (m.t === "ball") { sound.pong(m, s.tv); return TV.pong(m); }
  if (m.t === "stroke") s.tv.strokes?.push(m.stroke);
  else if (m.t === "clear" && s.tv.strokes) s.tv.strokes.length = 0;
  else if (m.t === "face") s.tv.face = m.face, sound.face(m.face);
  else if (m.t === "progress") s.tv.progress = m.progress;
  else return;
  TV.draw(s);
}

