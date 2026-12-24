// Challenges, matches and audience votes with pretend phones against a local server (`npx wrangler dev`).
import WebSocket from "ws";
import assert from "node:assert/strict";
const HOST = process.env.HOST_URL ?? "ws://localhost:8787", code = Array.from({ length: 4 }, () => "BCDFGHJKLM"[Math.floor(Math.random() * 10)]).join("");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const open = async (hello, onState) => {
  const ws = new WebSocket(`${HOST}/ws/${code}`), c = { send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (d) => { const m = JSON.parse(d); if (m.t === "toast") c.toast = m.text; if (m.t === "state") { c.s = m; onState?.(m, c); } });
  await new Promise((r) => ws.on("open", r)); c.send(hello); await sleep(100); return c;
};
const tv = await open({ t: "tv", key: "test-key-test-key" });
const host = (cmd, m = {}) => tv.send({ t: "host", cmd, ...m });
let votes = 0, lazy = false;
const phones = [];
for (let i = 0; i < 5; i++) {
  const seen = new Set();
  const p = await open({ t: "hello", secret: `secret-of-duellist-${i}-xxxxx` }, (m, c) => {
    if (m.screen !== "play" || seen.has(m.step) || !m.ui) return;
    const u = m.ui, act = (v) => c.send({ t: "act", v, step: m.step });
    if (u.ui === "mash" && !lazy) { seen.add(m.step); const t = setInterval(() => (c.s.step === m.step ? act(i ? 2 : 8) : clearInterval(t)), 250); }
    if (u.ui === "buttons") { seen.add(m.step); if (!m.inGame) { votes++; act(0); } }
  });
  p.send({ t: "join", name: `D${i}`, secret: `secret-of-duellist-${i}-xxxxx` }); await sleep(80); phones.push(p);
}
const [A, B, C] = phones, id = (p) => p.s.me;
const until = async (f, what, ms = 90000) => { for (const t = Date.now(); !f(); ) { if (Date.now() - t > ms) throw new Error("timed out: " + what + " on " + tv.s.screen); if (["versus", "intro", "duelround"].includes(tv.s.screen) || ["ready", "done", "reveal"].includes(tv.s.tv?.stage)) host("next"); await sleep(120); } };
const mash = tv.s.duelGames.includes(process.env.MASH) ? process.env.MASH : tv.s.duelGames.find((g) => /dash|race|tap/.test(g)) ?? tv.s.duelGames[0];
console.log("game", mash, "of", tv.s.duelGames.length);

A.send({ t: "challenge", to: id(B), game: mash, bestOf: 3 }); await sleep(200);
assert.equal(B.s.challenges[0].status, "asked");
B.send({ t: "answer", id: B.s.challenges[0].id, yes: false }); await sleep(200);
assert.equal(tv.s.challenges.length, 0); assert.match(A.toast, /not now/);
A.send({ t: "challenge", to: id(B), game: mash, bestOf: 3 }); await sleep(200);
C.send({ t: "answer", id: tv.s.challenges[0].id, yes: true }); await sleep(200);
assert.equal(tv.s.challenges[0].status, "asked");
B.send({ t: "answer", id: tv.s.challenges[0].id, yes: true }); await sleep(200);
host("duelStart", { id: tv.s.challenges[0].id }); await sleep(200);
assert.equal(tv.s.screen, "versus"); assert.deepEqual(tv.s.playing, [id(A), id(B)]);
await until(() => tv.s.screen === "duelresult", "match");
assert.deepEqual([tv.s.duel.score, tv.s.duel.winner, tv.s.duel.after.wins], [[2, 0], id(A), [1, 0]]);
assert.equal(tv.s.players.find((p) => p.id === id(A)).score, 0, "main leaderboard must not change");
assert.equal(tv.s.players.find((p) => p.id === id(A)).duel.won, 1); assert.equal(A.s.history[0].result, "won"); assert.equal(tv.s.challenges.length, 0);
host("next"); await sleep(200); assert.equal(tv.s.screen, "duelboard"); host("lobby");
console.log("best of 3 ok");

lazy = true; host("duel", { a: id(A), b: id(C), game: mash }); await sleep(200);
await until(() => tv.s.screen === "duelresult", "draw", 200000);
assert.equal(tv.s.duel.winner, null); assert.equal(tv.s.duel.after.draws, 1); host("next"); await sleep(200); host("undo"); await sleep(200);
assert.equal(tv.s.rivals.length, 1); console.log("draw and undo ok");

if (process.env.VOTE) {
  host("duel", { a: id(A), b: id(C), game: process.env.VOTE }); await sleep(300);
  await until(() => { if (tv.s.tv?.stage === "go") host("next"); return tv.s.screen === "duelresult"; }, "vote");
  assert.equal(votes, 3); assert.equal(tv.s.duel.winner, id(A)); host("next"); await sleep(200); console.log("audience vote ok");
}
host("duel", { a: id(A), b: id(C), game: mash }); await sleep(300); host("remove", { pid: id(C) }); await sleep(300);
assert.equal(tv.s.running, false); assert.equal(tv.s.rivals.length, process.env.VOTE ? 1 : 1); console.log("All good"); process.exit(0);
