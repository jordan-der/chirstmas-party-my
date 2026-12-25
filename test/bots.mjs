// Plays one full game of every type with 20 pretend phones against a local server.
// Usage: node test/bots.mjs [game-id ...]   (needs `npx wrangler dev` running on port 8787)
import WebSocket from "ws";
import fs from "node:fs";
const games = JSON.parse(fs.readFileSync("data/games.json"));
const N = Number(process.env.PLAYERS ?? 20), HOST = process.env.HOST_URL ?? "ws://localhost:8787";
const code = Array.from({ length: 4 }, () => "BCDFGHJKLM"[Math.floor(Math.random() * 10)]).join("");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n) => Math.floor(Math.random() * n);
const samples = {}, problems = [];
const expect = (ok, text) => { if (!ok) { problems.push(text); console.log("  PROBLEM:", text); } };

const tv = new WebSocket(`${HOST}/ws/${code}`);
let state, game;
tv.on("message", (d) => { const m = JSON.parse(d); if (m.t === "toast") console.log("  tv toast:", m.text); if (m.t === "state") { state = m; if (m.tv) samples[`${m.tv.scene}/${m.tv.stage ?? (m.tv.answer != null || m.tv.counts || m.tv.bad ? "reveal" : "ask")}`] = m; } });
await new Promise((r) => tv.on("open", r));
const host = (cmd, more = {}) => tv.send(JSON.stringify({ t: "host", cmd, ...more }));
tv.send(JSON.stringify({ t: "tv", key: "test-key-test-key" }));
await sleep(200);

function phone(i) {
  const ws = new WebSocket(`${HOST}/ws/${code}`), b = { ws, seen: new Set(), i };
  const send = (m) => ws.readyState === 1 && ws.send(JSON.stringify(m));
  ws.on("open", () => { send({ t: "hello", secret: `secret-of-player-${i}-xxxxxxxx` }); });
  ws.on("message", (d) => {
    const m = JSON.parse(d);
    if (m.t !== "state") return;
    b.s = m;
    if (!m.me) { if (!b.joined) { b.joined = true; send({ t: "join", name: `Guest ${i}`, secret: `secret-of-player-${i}-xxxxxxxx` }); } return; }
    if (m.screen === "signup" && !m.playing.includes(m.me) && i !== N) return send({ t: "in" }); // the last guest always sits out
    if (i === N && m.ui && m.ui.ui !== "look") m.duel ? 0 : expect(false, `spectator got ${m.ui.ui}`);
    if (m.screen !== "play" || b.seen.has(m.step)) return;
    const u = m.ui, act = (v, ms) => setTimeout(() => send({ t: "act", v, step: m.step }), ms ?? 100 + rnd(900));
    if (!u || ["look", "sent", "verdict", "secret", "calm", "ready"].includes(u.ui)) return;
    if (u.ui !== "big" || !u.hot) b.seen.add(m.step);
    if (u.ui === "buttons") { const ok = u.options.map((_, k) => k).filter((k) => !u.off?.includes(k)); act(ok[rnd(ok.length)]); }
    if (u.ui === "text") { act(u.retry ? "wrong guess" : `Silly answer ${i}`); if (u.retry) { const item = game.content.find((c) => c.prompt === u.q); const a = item ? item.answers[0] : drawn; act(String(a ?? "?").split("\n")[0], 1200 + rnd(500)); } }
    if (u.ui === "number") act(rnd(100));
    if (u.ui === "stop") act(u.target * 1000 + rnd(2000) - 1000);
    if (u.ui === "big") act(1, u.hot ? 300 : 2500 + rnd(6000));
    if (u.ui === "mash") { const t = setInterval(() => (b.s.step === m.step ? send({ t: "act", v: 1 + rnd(4), step: m.step }) : clearInterval(t)), 250); }
    if (u.ui === "draw") { for (let k = 0; k < 10; k++) act({ line: [k * 90, 100, k * 90 + 80, 800], c: k % 6, w: 1 }, 200 + k * 80); drawn = u.word; }
  });
  return b;
}
let drawn;
const phones = Array.from({ length: N }, (_, i) => phone(i + 1));
await sleep(1500);
expect(state.players.length === N, `expected ${N} players, saw ${state.players.length}`);
expect(new Set(state.players.map((p) => p.char)).size === N, "characters repeat");

const list = process.argv.length > 2 ? process.argv.slice(2) : [...new Map(games.filter((g) => !g.duel).map((g) => [g.type, g.id])).values()].filter((id) => games.find((g) => g.id === id).type !== "new");
for (const id of list) {
  game = games.find((g) => g.id === id);
  const before = Object.fromEntries(state.players.map((p) => [p.id, p.score]));
  const t0 = Date.now();
  host("family"); await sleep(100); if (!state.family === false) {} // exercise the toggle
  if (state.family) { host("family"); await sleep(100); }
  host("start", { game: id });
  await sleep(700);
  expect(state.screen === "signup", `${id}: did not start (${state.screen})`);
  host("next");
  let step = -1, since = Date.now(), dropped = false;
  while (state.screen !== "result" && Date.now() - t0 < 150000) {
    await sleep(60);
    if (state.step !== step) { step = state.step; since = Date.now(); }
    if (state.screen === "play" && !dropped && state.tv.stage !== "ready") { dropped = true; phones[4].ws.terminate(); setTimeout(() => { phones[4] = phone(5); phones[4].joined = true; }, 700); }
    const t = state.tv, quick = state.screen === "intro" || /ready|reveal|boom|done|talk/.test(t?.stage ?? "") || t?.answer != null || t?.counts || t?.bad;
    if (t?.scene === "room" && t.stage === "judge" && !t.winners.length) { host("judge", { v: state.playing[0] }); await sleep(200); host("judge", { v: "done" }); }
    else if (quick && Date.now() - since > 350) { host("next"); since = Date.now(); }
    else if (["room", "spot"].includes(t?.scene) && Date.now() - since > 1500) { host("next"); since = Date.now(); }
    else if (t?.scene === "draw" && t.stage === "draw" && Date.now() - since > 2500) { host("next"); since = Date.now(); }
  }
  expect(state.screen === "result", `${id}: never finished`);
  const rows = state.rows ?? [];
  expect(rows.length === N - 1, `${id}: ${rows.length} results`);
  expect(rows.some((r) => r.raw > 0), `${id}: nobody scored`);
  for (const r of rows) expect(state.players.find((p) => p.id === r.pid).score === before[r.pid] + (r.place === 1 ? 1 : 0), `${id}: score mismatch`);
  samples.result = state;
  console.log(`${id} (${game.type}) ${((Date.now() - t0) / 1000).toFixed(0)}s  top ${rows[0]?.raw} last ${rows.at(-1)?.raw}`);
  host("next"); await sleep(250);
}
expect(state.players.find((p) => p.name === "Guest 5")?.online, "dropped phone did not come back");
host("awards"); await sleep(200); samples.awards = state;
if (process.env.SAMPLES) fs.writeFileSync(process.env.SAMPLES, JSON.stringify(samples, null, 1));
console.log(problems.length ? `${problems.length} problems` : "All good", "code", code);
process.exit(problems.length ? 1 : 0);
