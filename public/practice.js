// A test bench: the real TV page and two real phones side by side, with pretend guests, in a party of its own.
import { pretendGuest } from "./bots.js";
const $ = (id) => document.getElementById(id);
const KEY = "practice";
const random = (n, set) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => set[b % set.length]).join("");
let party = JSON.parse(localStorage.getItem(KEY) ?? "null");
if (!party) localStorage.setItem(KEY, JSON.stringify(party = { code: random(4, "BCDFGHJKLMNPRSTVWXZ"), key: random(32, "abcdefghijklmnopqrstuvwxyz012345") }));
const url = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${party.code}`;
const games = await fetch("/catalog.json").then((r) => r.json());
const NAMES = ["Ah Hock 阿福", "Mei Ling 美玲", "Uncle Tan", "Xiao Xue 小雪", "Jia Wei 家伟", "Aunty Lim", "Kok Leong", "Siew Mei", "Ah Boy 阿弟", "Hui Min 慧敏", "Zi Xuan 子轩", "Uncle Wong", "Pei Shan", "Jun Hao 俊豪", "Aunty Ng", "Yi Ting 怡婷", "Wai Kit", "Ah Girl 阿妹"];

let s, bots = [], want = null, duel = false, retry;
const tried = new Set(JSON.parse(localStorage.getItem("tried") ?? "[]"));
let ws;
const host = (cmd, more = {}) => ws.readyState === 1 && ws.send(JSON.stringify({ t: "host", cmd, ...more }));
function link() {
  ws = new WebSocket(url);
  ws.onopen = () => ws.send(JSON.stringify({ t: "tv", key: party.key }));
  ws.onclose = () => { clearTimeout(retry); retry = setTimeout(link, 1500); };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t !== "state") return;
    const first = !s; s = m;
    if (first) {
      $("tv").src = "/tv?practice";
      $("p1").src = `/${party.code}?as=you-&name=You`;
      setTimeout(() => { $("p2").src = `/${party.code}?as=guest-&name=Guest`; fill(); }, 1500);
    }
    $("pause").textContent = s.paused ? "Carry on" : "Pause";
    if (want && !s.running) launch();
  };
}
setInterval(() => ws?.readyState === 1 && ws.send('{"t":"ping"}'), 10000);

function fill() {
  const n = Number($("count").value);
  while (bots.length > n) { const b = bots.pop(); const p = s.players.find((x) => x.name === b.name); b.close(); if (p) host("remove", { pid: p.id }); }
  while (bots.length < n) { const i = bots.length; bots.push(pretendGuest({ url, name: NAMES[i], lively: true, secret: `practice-guest-${party.code}-${i}-xxxxxxxx` })); }
}
function play(g) {
  want = g; tried.add(g.id); localStorage.setItem("tried", JSON.stringify([...tried])); list();
  if (s.running) host("stop"); else launch();
}
function launch() {
  const g = want; want = null;
  for (const c of s.challenges) host("duelDrop", { id: c.id }); // left over from a match that was stopped
  if (!g.duel) return host("start", { game: g.id });
  const who = ["You", "Guest"].map((n) => s.players.find((p) => p.name === n) ?? null), [a, b] = who[0] && who[1] ? who : s.players;
  if (a && b) host("duel", { a: a.id, b: b.id, game: g.id, bestOf: 1 });
}
function list() {
  const q = $("find").value.toLowerCase(), all = games.filter((g) => !!g.duel === duel);
  $("list").replaceChildren(...all.filter((g) => `${g.name} ${g.nameZh} ${g.tagline}`.toLowerCase().includes(q)).map((g) => {
    const b = document.createElement("button"), sm = document.createElement("small");
    b.textContent = `${tried.has(g.id) ? "✓ " : ""}${g.icon} ${g.name}`; sm.textContent = g.nameZh ?? ""; b.append(sm); b.className = tried.has(g.id) ? "done" : ""; b.onclick = () => play(g);
    return b;
  }));
  $("tally").textContent = `${all.filter((g) => tried.has(g.id)).length} of ${all.length} tried`;
  $("group").setAttribute("aria-pressed", !duel); $("duel").setAttribute("aria-pressed", duel);
}
$("group").onclick = () => { duel = false; list(); }; $("duel").onclick = () => { duel = true; list(); };
$("find").oninput = list; $("count").onchange = fill;
$("next").onclick = () => host("next"); $("pause").onclick = () => host("pause"); $("stop").onclick = () => host("stop"); $("wipe").onclick = () => host("resetScores");
list(); link();
