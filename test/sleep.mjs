// Two parties at the same time stay apart, and a quiet room sleeps and wakes with nothing lost.
// Usage: node test/sleep.mjs     (starts its own server on port 8791)
import WebSocket from "ws";
import { spawn, execSync } from "node:child_process";
import assert from "node:assert/strict";
const PORT = 8791, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
execSync("rm -rf /tmp/sleep-state");
let output = "";
const server = spawn("npx", ["wrangler", "dev", "--port", String(PORT), "--inspector-port", String(PORT + 1000), "--local", "--persist-to", "/tmp/sleep-state", "--var", "LOG_WAKE:1"], { detached: true });
server.stdout.on("data", (d) => (output += d)); server.stderr.on("data", (d) => (output += d));
const wakes = () => output.split("room awake").length - 1;
function client(code) {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws/${code}`), c = { ws, got: 0 };
  ws.on("message", (d) => { const m = JSON.parse(d); c.got++; if (m.t === "state") c.s = m; if (m.t === "pong") c.pongs = (c.pongs ?? 0) + 1; });
  c.send = (m) => ws.send(JSON.stringify(m));
  return new Promise((r) => ws.on("open", () => r(c)));
}
async function party(code, names) {
  const tv = await client(code); tv.send({ t: "tv", key: `key-for-${code}-aaaaaaaa` });
  const phones = [];
  for (const n of names) { const p = await client(code); p.send({ t: "hello", secret: `secret-${code}-${n}-aaaaaaaa` }); p.send({ t: "join", name: n, secret: `secret-${code}-${n}-aaaaaaaa` }); phones.push(p); }
  await sleep(400);
  return { tv, phones, names: () => tv.s.players.map((p) => p.name).sort() };
}
try {
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://localhost:${PORT}/tv`)).ok) break; } catch {} await sleep(500); }
  const a = await party("AAAA", ["Ann", "Ben", "Cai"]), b = await party("BBBB", ["Ann", "Dee"]);
  assert.deepEqual(a.names(), ["Ann", "Ben", "Cai"]); assert.deepEqual(b.names(), ["Ann", "Dee"]);
  a.tv.send({ t: "host", cmd: "medal", pid: a.tv.s.players[0].id, place: 1, by: 1 }); a.tv.send({ t: "host", cmd: "double" }); a.tv.send({ t: "host", cmd: "board" });
  b.tv.send({ t: "host", cmd: "start", game: "santa-spotter" });
  await sleep(400);
  assert.equal(b.tv.s.running, true); assert.equal(a.tv.s.running, false); assert.equal(a.tv.s.screen, "board"); assert.equal(b.tv.s.double, false); assert(b.tv.s.players.every((p) => p.first === 0));
  const thief = await client("BBBB"); thief.send({ t: "tv", key: "key-for-AAAA-aaaaaaaa" }); await sleep(200); assert(!thief.s, "one party's key opened another"); thief.ws.close();
  b.tv.send({ t: "host", cmd: "pause" });
  console.log("Two parties at once stay apart");

  const before = wakes(), got = a.tv.got;
  for (let i = 0; i < 5; i++) { await sleep(7000); for (const c of [a.tv, ...a.phones]) c.send({ t: "ping" }); }
  await sleep(500);
  assert(a.tv.pongs >= 5); assert.equal(wakes(), before, "pings woke the room"); assert.equal(a.tv.got - got, 5);
  a.phones[1].send({ t: "edit", name: "Benny" }); await sleep(500);
  assert.equal(wakes(), before + 1, "the quiet room never slept, or the paused one did");
  assert.deepEqual(a.names(), ["Ann", "Benny", "Cai"]); assert(a.tv.s.players.every((p) => p.online));
  assert.equal(a.tv.s.screen, "board"); assert.equal(a.tv.s.double, true); assert.equal(a.tv.s.players[0].first, 1); assert(a.phones[0].s.host);
  a.phones[2].ws.close(); await sleep(500); assert.equal(a.tv.s.players.find((p) => p.name === "Cai").online, false);
  b.tv.send({ t: "host", cmd: "pause" }); await sleep(300); assert.equal(b.tv.s.running, true); assert.equal(b.tv.s.paused, false);
  console.log("A quiet room sleeps, wakes with everything in place, and a paused game is kept");
} catch (e) { console.error(e); console.error(output.slice(-1500)); process.exitCode = 1; } finally { try { process.kill(-server.pid); } catch {} process.exit(); }
