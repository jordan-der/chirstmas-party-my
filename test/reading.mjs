// The clock waits while the TV reads. Needs `npx wrangler dev` on port 8787. Usage: node test/reading.mjs
import WebSocket from "ws";
import assert from "node:assert/strict";
const HOST = process.env.HOST_URL ?? "ws://localhost:8787", code = Array.from({ length: 4 }, () => "BCDFGHJKLM"[Math.floor(Math.random() * 10)]).join("");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function link(hello) {
  const ws = new WebSocket(`${HOST}/ws/${code}`), c = { ws, say: 0, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (d) => { const m = JSON.parse(d); if (m.t === "state") c.s = m; if (m.t === "say") c.say++; });
  await new Promise((r) => ws.on("open", r)); c.send(hello); await sleep(150); return c;
}
const until = async (f, ms = 5000) => { for (let t = 0; t < ms; t += 25) { if (f()) return; await sleep(25); } throw new Error("timed out: " + f); };
const tv = await link({ t: "tv", key: "test-key-test-key" }), host = (cmd, more = {}) => tv.send({ t: "host", cmd, ...more }), ph = [];
for (const i of [1, 2, 3]) { const p = await link({ t: "hello", secret: `secret-of-player-${i}-xxxxxxxx` }); p.send({ t: "join", name: `G${i}`, secret: `secret-of-player-${i}-xxxxxxxx` }); ph.push(p); }
await sleep(200);
assert.deepEqual(tv.s.voice, { lang: "both", rate: 1, volume: 1 });
host("voice", { lang: "zh", rate: 1.2 }); host("voice", { lang: "nonsense", rate: 9, volume: 7 }); await sleep(100);
assert.deepEqual(ph[0].s.voice, { lang: "zh", rate: 1.2, volume: 1 });
tv.send({ t: "voice", names: { en: "Aria", zh: null } }); await sleep(250); assert.deepEqual(ph[0].s.voices, { en: "Aria", zh: "" });
host("say"); await sleep(100); assert.equal(tv.say, 1); assert.equal(ph[0].say, 0);

host("custom", { game: "zodiac-party", seconds: 6, rounds: 3 }); host("start", { game: "zodiac-party" }); await until(() => tv.s.screen === "signup");
ph.forEach((p) => p.send({ t: "in" })); await sleep(300); host("next"); await until(() => tv.s.screen === "intro");
// Rules read for longer than the 15 s step would allow are not cut off; afterwards only a few seconds are left.
let step = tv.s.step; ph[0].send({ t: "voice", on: true, step }); await sleep(150); assert.equal(tv.s.reading, false, "a phone cannot stop the clock");
tv.send({ t: "voice", on: true, step }); await sleep(100); assert.equal(tv.s.reading, true); const left = tv.s.left; await sleep(1000); ph[0].send({ t: "emote", v: "wave" }); tv.send({ t: "voice", names: { en: "Aria", zh: "X" } }); await sleep(200); assert.equal(tv.s.left, left, "stands still");
await sleep(13500); assert.equal(tv.s.screen, "intro"); assert.equal(tv.s.step, step); tv.send({ t: "voice", on: false, step }); await sleep(100);
assert.ok(tv.s.left > 3500 && tv.s.left < 4300, `left ${tv.s.left}`); host("next"); await until(() => tv.s.screen === "play");
// A question keeps its full time after the reading, and answers given meanwhile count.
step = tv.s.step; tv.send({ t: "voice", on: true, step }); await sleep(1500); assert.ok(tv.s.left > 5500);
ph[0].send({ t: "act", v: 0, step }); await sleep(200); assert.equal(tv.s.tv.answered.length, 1);
// Pausing in the middle, then a late "finished": no time is lost and the clock is not started twice.
host("pause"); await sleep(1000); assert.equal(tv.s.paused, true); assert.equal(tv.s.reading, false); tv.send({ t: "voice", on: false, step }); const p1 = tv.s.left; host("pause"); await sleep(100);
assert.ok(p1 > 5500 && Math.abs(tv.s.left - p1) < 250, `${p1} ${tv.s.left}`); await sleep(4500); assert.equal(tv.s.step, step, "still the same question"); await until(() => tv.s.step !== step, 2500);
// Reading twice in a step never adds time, and skipping while it reads works.
await until(() => tv.s.tv?.answered && tv.s.step !== step, 9000); step = tv.s.step; tv.send({ t: "voice", on: true, step }); await sleep(100); tv.send({ t: "voice", on: false, step }); await sleep(50); tv.send({ t: "voice", on: true, step }); await sleep(100); assert.equal(tv.s.reading, false);
host("next"); await sleep(100); host("next"); await until(() => tv.s.tv?.answered && tv.s.step !== step); step = tv.s.step; tv.send({ t: "voice", on: true, step }); await sleep(100); host("next"); await sleep(150); assert.notEqual(tv.s.step, step);
console.log("reading: all fine"); process.exit(0);
