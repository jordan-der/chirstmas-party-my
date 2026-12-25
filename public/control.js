// The laptop's control window, while the TV shows the board. Everything the host's phone can do, side by side, with a live picture of the TV. Never makes a sound.
import { h as plain, data, loadData, connect } from "./common.js";
import { hostPanel } from "./host.js";
import { h, btn, icon, toast } from "./kit.js";
import { keepPlace } from "./place.js";
import { parties, askForParty, forget } from "./party.js";
import { openBoard } from "./screens2.js";

const root = document.getElementById("panel"), want = new URLSearchParams(location.search).get("party")?.toUpperCase();
await loadData();
let party = parties().find((p) => p.code === want) ?? (want ? null : parties()[0]);
if (party) run(); else bring();

/** On a laptop that does not know the party yet, the host says yes on their phone. */
function bring() {
  const code = h("input.field", { maxLength: 4, "aria-label": "Party code", placeholder: "Party code", value: want ?? "" }), note = h("p", { role: "status" });
  const ask = async (e) => {
    e.preventDefault();
    note.replaceChildren(h("span", {}, "Host: open the Host tab on your phone and say yes."));
    const r = await askForParty(code.value.trim().toUpperCase());
    if (r.party) location.replace(`/control?party=${r.party.code}`); else note.replaceChildren(h("span", {}, "That didn't work. Check the code on the TV and try again."));
  };
  root.replaceChildren(h("div.card.bring", {}, h("h2", {}, "Host controls"), h("p", {}, "Type the party code shown on the TV."), h("form", { onSubmit: ask }, code, h("button.btn", { type: "submit" }, h("span", {}, "Open the controls"))), note));
}

function run() {
  let s, send, board = window.opener, boards = null;
  const place = keepPlace(`control/${party.code}`, () => s && { panels: panels.map((p) => p.place()) }), was = place.was?.panels ?? [];
  const col = () => h("div"), cols = [col(), col(), col()], warn = h("div"), full = h("span");
  // Three panels over one connection. A button in one that leads elsewhere opens in the panel that has it.
  const SHOWS = [["remote"], ["games", "lineup"], ["people", "settings"]], match = { a: null, b: null, game: null, bestOf: 1, ...was[0]?.match };
  const route = (v, id) => { const i = SHOWS.findIndex((l) => l.includes({ edit: "games", match: "remote", music: "settings" }[v] ?? v)); panels[i]?.go(v, id); };
  /** The board may only fill the TV after a click, so this click is lent to it. */
  const fill = () => {
    if (!board || board.closed) return open();
    try { board.postMessage({ fill: true }, { targetOrigin: location.origin, delegate: "fullscreen" }); } catch { toast("Click the board on the TV, then press F"); }
  };
  const open = async () => { board = await openBoard(party.code); if (!board) toast("The browser blocked the new window. Allow pop-ups for this page, then try again."); };
  const panels = cols.map((c, i) => hostPanel(c, (m) => send(m), { was: was[i], only: SHOWS[i], route, match, tv: { code: party.code, full: fill } }));

  const mirror = plain("iframe", { src: `/tv?mirror=${party.code}`, title: "The TV now", tabIndex: -1 });
  root.replaceChildren(h("div.bar", {}, h("h2", {}, "Host controls"), h("span.pill", {}, "Party code", document.createTextNode(" " + party.code)), full),
    h("div.main", {}, h("div.screen", {}, mirror), warn, cols[0]), h("div.main", {}, cols[1]), h("div.main", {}, cols[2]));

  send = connect(party.code, () => ({ t: "tv", key: party.key, kind: "control" }), (m) => {
    if (m.t === "toast") return toast(m.text);
    if (m.t === "denied") { s = null; forget(party.code); place.forget(); return location.replace("/control"); }
    if (m.t !== "state") return;
    s = { ...m, at: Date.now() };
    for (const p of panels) p(s);
    if (m.boards !== boards) {
      boards = m.boards;
      warn.replaceChildren(...(boards ? [] : [h("div.warn", {}, h("span", {}, "The TV has no board yet. Open it, then drag it to the TV if it isn't there."), btn("Open the TV board", "sm", open))]));
      full.replaceChildren(...(boards ? [btn("Fill the TV", "sm plain", fill)] : []));
    }
  }, (ok) => { document.querySelector(".lost")?.remove(); if (!ok) document.body.append(plain("div.lost", { role: "status" }, "Reconnecting 重新连线中. The game on the TV carries on 电视上的游戏会继续")); });

  // The board moved to another party: follow it.
  addEventListener("storage", (e) => { if (e.key !== "party" || !e.newValue) return; const { code } = JSON.parse(e.newValue); if (code !== party.code) location.replace(`/control?party=${code}`); });
  addEventListener("keydown", (e) => {
    if (!s?.running || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "n" || k === "p") send({ t: "host", cmd: k === "n" ? "next" : "pause" });
  });
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});
  awake(); document.addEventListener("visibilitychange", () => document.hidden || awake());
}
