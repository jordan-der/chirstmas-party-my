// Emotes reach the TV, are limited per person, and can be switched off.
// Usage: node test/emotes.mjs   (needs `npx wrangler dev` running on port 8787)
import WebSocket from "ws";
import assert from "node:assert/strict";
const HOST = process.env.HOST_URL ?? "ws://localhost:8787", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const code = Array.from({ length: 4 }, () => "BCDFGHJKLM"[Math.floor(Math.random() * 10)]).join("");
const open = (hello) => new Promise((done) => { const ws = new WebSocket(`${HOST}/ws/${code}`), c = { ws, got: [], send: (m) => ws.send(JSON.stringify(m)) }; ws.on("message", (d) => { const m = JSON.parse(d); if (m.t === "state") c.s = m; else c.got.push(m); }); ws.on("open", () => { c.send(hello); done(c); }); });
const tv = await open({ t: "tv", key: "test-key-test-key" }); await sleep(150);
const guests = [];
for (let i = 0; i < 20; i++) { const c = await open({ t: "hello", secret: `emote-secret-${i}-xxxxxxxx` }); c.send({ t: "join", name: `Guest ${i}`, secret: `emote-secret-${i}-xxxxxxxx` }); guests.push(c); }
const stranger = await open({ t: "hello", secret: "someone-who-never-joined" });
for (let i = 0; i < 50 && tv.s.players.length < 20; i++) await sleep(200);
await sleep(300);
const [a, b] = guests, seen = () => tv.got.splice(0).filter((m) => ["emote", "cheer", "throw", "duo", "yam", "photo"].includes(m.t));
assert.equal(tv.s.players.length, 20); assert.equal(tv.s.emotes, true); seen();
a.send({ t: "emote", v: "dance", to: b.s.me }); a.send({ t: "cheer", v: 0, to: "nobody" }); stranger.send({ t: "emote", v: "dance" }); await sleep(200);
assert.deepEqual(seen(), [{ t: "emote", pid: a.s.me, v: "dance", to: b.s.me }, { t: "cheer", pid: a.s.me, v: 0 }]);
for (let i = 0; i < 50; i++) a.send({ t: "emote", v: "laugh" }); await sleep(200);
assert.equal(seen().length, 0, "still resting after the first one");
await sleep(1100);
for (const g of guests) for (let i = 0; i < 30; i++) g.send({ t: "emote", v: "laugh" }); await sleep(400);
assert.equal(seen().length, 20, "one each, however hard they tap");
for (const v of ["<img src=x>", "", 7, null, { a: 1 }, "x".repeat(50)]) b.send({ t: "emote", v }); for (const v of [4, -1, "0", null]) b.send({ t: "cheer", v }); await sleep(1300);
assert.equal(seen().length, 0, "nonsense is dropped");
tv.send({ t: "host", cmd: "emotes" }); await sleep(200); assert.equal(tv.s.emotes, false);
a.send({ t: "emote", v: "wave" }); await sleep(200); assert.equal(seen().length, 0, "switched off");
tv.send({ t: "host", cmd: "emotes" }); await sleep(200); a.send({ t: "emote", v: "wave" }); await sleep(200); assert.equal(seen().length, 1);
// Throws and duos reach the TV and the other person's phone, which is told at most once every 2 seconds.
const told = (g) => g.got.splice(0).filter((m) => m.t === "got"), [, , c, d] = guests; told(b); told(c); told(d);
c.send({ t: "throw", v: "orange", to: d.s.me }); c.send({ t: "throw", v: "pie", to: d.s.me }); c.send({ t: "duo", v: "hug", to: d.s.me }); await sleep(120); a.send({ t: "throw", v: "pie", to: d.s.me }); await sleep(250);
assert.deepEqual(seen(), [{ t: "throw", pid: c.s.me, v: "orange", to: d.s.me }, { t: "duo", pid: c.s.me, v: "hug", to: d.s.me }, { t: "throw", pid: a.s.me, v: "pie", to: d.s.me }]);
assert.deepEqual(told(d), [{ t: "got", from: c.s.me, kind: "throw", v: "orange" }]);
await sleep(1300); c.send({ t: "duo", v: "hug" }); c.send({ t: "duo", v: "hug", to: c.s.me }); c.send({ t: "throw", v: 5 }); c.send({ t: "throw", v: ["pie"] }); await sleep(200);
assert.equal(seen().length, 0, "a duo needs somebody else");
// Yam Seng: one message each way per person, let go when a phone drops, and never while a game is on.
for (const g of guests) for (let i = 0; i < 5; i++) g.send({ t: "yam", on: true }); await sleep(300);
assert.equal(seen().length, 20);
c.ws.close(); await sleep(300); assert.deepEqual(seen(), [{ t: "yam", pid: c.s.me, on: false }]);
for (const g of guests) if (g !== c) g.send({ t: "yam", on: false }); await sleep(200); assert.equal(seen().length, 19);
d.send({ t: "host", cmd: "photo" }); await sleep(200); assert.equal(seen().length, 0, "only the host takes the photo");
tv.send({ t: "host", cmd: "photo" }); await sleep(200); assert.equal(seen().length, 1); assert.ok(d.got.some((m) => m.t === "photo"));
tv.send({ t: "host", cmd: "start", game: process.argv[2] ?? "santa-comes-to-malaysia" }); await sleep(400); assert.equal(tv.s.running, true); seen();
d.send({ t: "yam", on: true }); tv.send({ t: "host", cmd: "photo" }); await sleep(200); assert.equal(seen().length, 0, "not during a game");
console.log("emotes ok"); process.exit(0);
