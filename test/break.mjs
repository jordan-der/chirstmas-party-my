// A long break: everyone leaves, the server restarts, the laptop loses its key, then the party carries on.
// Usage: node test/break.mjs     (starts its own server on port 8790)
import WebSocket from "ws";
import { spawn, execSync } from "node:child_process";
import assert from "node:assert/strict";
const PORT = 8790, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let server;
async function start() {
  server = spawn("npx", ["wrangler", "dev", "--port", String(PORT), "--inspector-port", String(PORT + 1000), "--local", "--persist-to", "/tmp/break-state"], { detached: true, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/tv`)).ok) return; } catch {} await sleep(500); }
  throw new Error("server did not start");
}
const stop = async () => { try { process.kill(-server.pid); } catch {} await sleep(1500); };
function client(code) {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws/${code}`), c = { ws, log: [] };
  ws.on("error", () => {});
  ws.on("message", (d) => { const m = JSON.parse(d); c.log.push(m.t); c.last = m; if (m.t === "state") c.s = m; if (m.t === "tvKey") c.key = m.key; });
  c.send = (m) => ws.send(JSON.stringify(m));
  return new Promise((r) => ws.on("open", () => r(c)));
}
const code = "BRKT", key = "a-long-enough-tv-key", secret = (i) => `phone-secret-number-${i}`;
try {
  execSync("rm -rf /tmp/break-state"); await start();
  let tv = await client(code); tv.send({ t: "tv", key }); await sleep(200);
  const phones = [];
  for (let i = 0; i < 20; i++) { const p = await client(code); p.send({ t: "hello", secret: secret(i) }); p.send({ t: "join", name: `Guest ${i}`, secret: secret(i) }); phones.push(p); }
  await sleep(600);
  for (const p of tv.s.players) for (let k = 0; k < Number(p.name.split(" ")[1]) % 7; k++) tv.send({ t: "host", cmd: "medal", pid: p.id, place: 1 + (k % 3), by: 1 });
  await sleep(2500);
  const before = tv.s.players.map((p) => [p.name, p.char, p.first, p.second, p.third]), hostId = tv.s.hostId;
  for (const p of phones) p.ws.terminate(); tv.ws.terminate(); await sleep(500);
  await stop(); await start();

  // Phones come back on their own, with the same profile. Guest 3 has lost their phone's memory.
  const back = [];
  for (let i = 0; i < 20; i++) if (i !== 3) { const p = await client(code); p.send({ t: "hello", secret: secret(i) }); back.push(p); }
  await sleep(500);
  assert(back.every((p) => p.s.me), "a phone was not recognised");
  const lost = await client(code); lost.send({ t: "hello", secret: "brand-new-phone-secret" }); await sleep(100);
  assert.equal(lost.s.players.find((p) => p.name === "Guest 3").online, false); assert(lost.s.players.find((p) => p.name === "Guest 3").seen > 0);
  lost.send({ t: "join", name: "guest 3", secret: "brand-new-phone-secret" }); await sleep(150); assert.equal(lost.last.t, "nametaken"); assert(lost.last.canReclaim);
  lost.send({ t: "join", name: "Guest 3", secret: "brand-new-phone-secret", reclaim: true }); await sleep(200);
  assert.equal(lost.s.players.find((p) => p.id === lost.s.me).second, 1);
  const thief = await client(code); thief.send({ t: "hello", secret: "some-other-phone-secret" }); thief.send({ t: "join", name: "Guest 4", secret: "some-other-phone-secret", reclaim: true }); await sleep(150);
  assert.equal(thief.last.canReclaim, false, "someone took over a connected player");

  // The laptop has lost its key. A wrong key is refused; the host's phone hands the party over.
  const wrong = await client(code); wrong.send({ t: "tv", key: "not-the-key" }); await sleep(100); assert.equal(wrong.last.t, "denied");
  const laptop = await client(code); laptop.send({ t: "tvAsk" }); await sleep(200);
  const host = back[0], guest = back[1];
  assert.equal(host.s.me, hostId); assert.equal(host.s.tvAsking, true); assert(!guest.s.tvAsking); assert(!guest.s.custom);
  guest.send({ t: "host", cmd: "tvAnswer", yes: true }); await sleep(150); assert(!laptop.key, "a guest could hand over the party");
  host.send({ t: "host", cmd: "tvAnswer", yes: true }); await sleep(150); assert.equal(laptop.key, key);
  tv = await client(code); tv.send({ t: "tv", key: laptop.key }); await sleep(200);
  assert.deepEqual(tv.s.players.map((p) => [p.name, p.char, p.first, p.second, p.third]), before);
  const nobody = await client("ZZZZ"); nobody.send({ t: "tvAsk" }); await sleep(100); assert.equal(nobody.last.t, "noroom");
  console.log("Long break: all 20 profiles and scores came back");
} catch (e) { console.error(e); process.exitCode = 1; } finally { await stop(); process.exit(); }
