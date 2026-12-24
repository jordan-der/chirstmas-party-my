// Runs every game to its result, each in its own room, many at once. Usage: node test/every.mjs [group|duel|type:NAME|id ...]
import WebSocket from "ws";
import fs from "node:fs";
import { pretendGuest } from "../public/bots.js";
const HOST = process.env.HOST_URL ?? "ws://localhost:8787", LANES = Number(process.env.LANES ?? 16), MAX = Number(process.env.MAX ?? 100000);
const games = JSON.parse(fs.readFileSync("data/games.json")).filter((g) => g.type !== "new"), args = process.argv.slice(2);
const list = games.filter((g) => !args.length || args.includes(g.id) || args.includes(g.duel ? "duel" : "group") || args.includes("type:" + g.type));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let serial = Math.floor(Math.random() * 26 ** 3);
const roomCode = () => { let n = serial++; return "T" + [0, 1, 2].map(() => { const c = String.fromCharCode(65 + (n % 26)); n = Math.floor(n / 26); return c; }).join(""); };
const bad = [], samples = {};
async function run(g) {
  const url = `${HOST}/ws/${roomCode()}`, tv = new WebSocket(url), t0 = Date.now();
  let s, since = 0, step = -1, trouble = "", bots = [];
  tv.on("error", () => {});
  tv.on("message", (d) => { const m = JSON.parse(d); if (m.t === "toast" && /snag/.test(m.text)) trouble = "server error"; if (m.t === "state") { if (m.step !== step) { step = m.step; since = Date.now(); } s = m; if (m.tv) samples[`${m.tv.scene}/${m.tv.mode ?? ""}/${m.tv.stage ?? (m.tv.answered ? "ask" : "reveal")}`] ??= m; } });
  await new Promise((r) => tv.on("open", r));
  const host = (cmd, more = {}) => tv.send(JSON.stringify({ t: "host", cmd, ...more }));
  tv.send(JSON.stringify({ t: "tv", key: "every-game-test-key" })); host("family");
  for (let i = 0; i < 100 && !s; i++) await sleep(50);
  const count = g.duel ? 4 : Math.max(6, g.minPlayers);
  bots = Array.from({ length: count }, (_, i) => pretendGuest({ url, name: `Bot ${i}`, secret: `every-game-bot-${i}-xxxxxx`, haste: 6, Socket: WebSocket }));
  for (let i = 0; i < 80 && s.players.length < count; i++) await sleep(50);
  if (g.duel) host("duel", { a: s.players[0].id, b: s.players[1].id, game: g.id, bestOf: 1 }); else host("start", { game: g.id });
  await sleep(400);
  const started = ["versus", "signup"].includes(s.screen);
  let nudged = 0;
  while (started && !trouble && !["result", "duelresult"].includes(s.screen) && s.running && Date.now() - t0 < MAX) {
    await sleep(50);
    const t = s.tv, for_ = Date.now() - since;
    if (s.screen === "signup" ? s.playing.length === count : ["versus", "intro", "duelround"].includes(s.screen)) { if (nudged !== step && for_ > 100) { nudged = step; host("next"); } }
    else if (s.judge && !t.winners.length) { host("judge", { v: s.playing[0] }); await sleep(150); host("judge", { v: "done" }); await sleep(150); }
    else if (t && nudged !== step && !t.answered && !["race", "react", "hot", "pong"].includes(t.scene) && !(t.scene === "draw" && t.stage === "draw" && for_ < 1500) && for_ > 150) { nudged = step; host("next"); }
    else if (t && nudged !== step && t.answered && ["guess", "timing"].includes(t.scene) && for_ > 4000 && t.scene === "guess") { nudged = step; host("next"); }
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (!started) trouble = `did not start (${s.screen})`; else if (!trouble && !["result", "duelresult"].includes(s.screen)) trouble = `stuck at ${s.screen} ${s.tv?.scene ?? ""} ${s.tv?.stage ?? ""}`;
  if (!trouble && g.duel && !s.duel.after) trouble = "no record saved";
  if (trouble) { bad.push(g.id); console.log(`PROBLEM ${g.id} (${g.type}): ${trouble} after ${secs}s`); }
  else if (args.length && list.length < 60) console.log(`ok ${g.id} (${g.type}) ${secs}s ${g.duel ? s.duel.score.join("-") : ""}`);
  bots.forEach((b) => b.close()); tv.close();
}
const queue = [...list];
await Promise.all(Array.from({ length: LANES }, async () => { while (queue.length) await run(queue.shift()).catch((e) => { bad.push("crash"); console.log("PROBLEM", e.message); }); }));
if (process.env.SAMPLES) fs.writeFileSync(process.env.SAMPLES, JSON.stringify(samples));
console.log(`${list.length - bad.length} of ${list.length} games finished`); process.exit(bad.length ? 1 : 0);
