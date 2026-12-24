// The laptop version starts, lets a phone join, and still has the scores after being cut off.
// Usage: node test/laptop.mjs     (starts its own server on port 8795; needs `npm run laptop` first)
import WebSocket from "ws";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
const PORT = 8795, DATA = fs.mkdtempSync(path.join(os.tmpdir(), "party-")), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let server;
async function start() {
  server = spawn(process.execPath, ["laptop/party.mjs"], { env: { ...process.env, PORT, PARTY_DATA: DATA, PARTY_NO_BROWSER: "1" }, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://localhost:${PORT}/party-check`)).ok) return; } catch {} await sleep(100); }
  throw new Error("server did not start");
}
async function client(...hello) {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws/LAPT`), c = { ws, pongs: 0, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (d) => { const m = JSON.parse(d); if (m.t === "state") c.s = m; if (m.t === "pong") c.pongs++; });
  await once(ws, "open"); hello.forEach(c.send); await sleep(300);
  return c;
}
const TV = { t: "tv", key: "laptop-test-key-aaaaaaaa" }, secret = "laptop-test-secret-aaaaaa";
try {
  await start();
  const page = await (await fetch(`http://localhost:${PORT}/`)).text();
  assert.match(page, /PARTY_ADDRESS = "http:\/\/[\d.a-z]+:8795"/);
  assert.equal((await fetch(`http://localhost:${PORT}/LAPT`)).status, 200);
  assert.equal((await fetch(`http://localhost:${PORT}/..%2fpackage.json`)).status, 404);
  let tv = await client(TV), phone = await client({ t: "hello", secret }, { t: "join", name: "Ah Ma", secret });
  phone.send({ t: "ping" });
  tv.send({ t: "host", cmd: "medal", pid: tv.s.players[0].id, place: 1, by: 1 });
  await sleep(600);
  assert.equal(phone.pongs, 1); assert.equal(tv.s.players[0].online, true);
  phone.ws.close(); await sleep(400);
  assert.equal(tv.s.players[0].online, false);
  server.kill("SIGKILL"); await once(server, "exit");
  await start();
  tv = await client(TV); phone = await client({ t: "hello", secret });
  assert.deepEqual([tv.s.players[0].name, tv.s.players[0].first, phone.s.me], ["Ah Ma", 1, tv.s.players[0].id]);
  console.log("laptop version works");
} finally { server.kill("SIGKILL"); fs.rmSync(DATA, { recursive: true, force: true }); }
process.exit(0);
