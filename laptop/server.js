// Runs the party on this laptop, with no account and no internet hosting.
// It gives src/worker.js the few Cloudflare features it uses, so both ways of playing share the same game code.
// Bundled into party.mjs by `npm run laptop`.
import http from "node:http";
import dgram from "node:dgram";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";

/** One end of a WebSocketPair. It becomes a real connection once the browser's socket is attached. */
class Side {
  note = null;
  attach(ws) {
    this.ws = ws;
    ws.on("message", (data) => {
      const text = String(data);
      if (this.room?.auto && text === this.room.auto.request) return ws.send(this.room.auto.response);
      this.room?.it.webSocketMessage(this, text);
    });
    ws.on("close", (code, reason) => { this.room?.sides.delete(this); this.room?.it.webSocketClose?.(this, code, String(reason), true); });
  }
  send(data) { this.ws.send(data); }
  close(code, reason) { this.ws.close(code, reason); }
  serializeAttachment(v) { this.note = structuredClone(v); }
  deserializeAttachment() { return structuredClone(this.note); }
}
globalThis.WebSocketPair = class { constructor() { this[0] = this[1] = new Side(); } };
globalThis.WebSocketRequestResponsePair = class { constructor(request, response) { this.request = request; this.response = response; } };
const PlainResponse = globalThis.Response;
globalThis.Response = class extends PlainResponse {
  constructor(body, init) {
    if (init?.status === 101) return { status: 101, webSocket: init.webSocket };
    super(body, init);
  }
};
const { default: worker, Room } = await import("../src/worker.js");

const home = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(home, "public"), SAVED = process.env.PARTY_DATA ?? path.join(home, "party-data");
fs.mkdirSync(SAVED, { recursive: true });

/** Keeps one party in one file, written whole each time so a power cut can't leave half a file. */
function storage(name) {
  const file = path.join(SAVED, `${name}.json`);
  let all = {}, timer;
  try { all = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { if (e.code !== "ENOENT") fs.renameSync(file, `${file}.damaged`); }
  const write = () => { clearTimeout(timer); timer = null; fs.writeFileSync(`${file}.new`, JSON.stringify(all)); fs.renameSync(`${file}.new`, file); };
  const later = () => { timer ??= setTimeout(() => { try { write(); } catch (e) { console.error("Could not save, trying again:", e.message); timer = null; later(); } }, 200); };
  flushers.push(() => timer && write());
  return {
    get: async (key) => structuredClone(all[key]),
    put: async (key, value) => { all[key] = value; later(); },
    delete: async (key) => { delete all[key]; later(); },
  };
}
const flushers = [];
const quit = () => { for (const f of flushers) try { f(); } catch {} process.exit(); };
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, quit);

const rooms = new Map();
/** Opens a party. On Cloudflare a quiet room sleeps; here it simply stays open. */
async function room(name) {
  if (!rooms.has(name)) {
    const box = { sides: new Set(), auto: null, ready: null, it: null };
    rooms.set(name, box);
    box.it = new Room({
      storage: storage(name),
      blockConcurrencyWhile: (fn) => (box.ready = fn()),
      acceptWebSocket: (side) => { side.room = box; box.sides.add(side); },
      getWebSockets: () => [...box.sides],
      setWebSocketAutoResponse: (pair) => { box.auto = pair; },
    }, env);
  }
  const box = rooms.get(name);
  await box.ready;
  return box.it;
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webp": "image/webp" };
async function asset(pathname) {
  const file = path.normalize(path.join(PUBLIC, pathname));
  if (!file.startsWith(PUBLIC + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return null;
  let body = fs.readFileSync(file);
  // The TV opens as "localhost", which phones can't reach, so tell it the address to put in the code.
  if (pathname === "/tv.html") body = String(body).replace("<head>", `<head>\n<script>window.PARTY_ADDRESS = ${JSON.stringify(`http://${await address()}:${port}`)}</script>`);
  return new PlainResponse(body, { headers: { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" } });
}
const env = {
  ASSETS: { fetch: async (req) => (await asset(new URL(req.url).pathname)) ?? new PlainResponse("Not found", { status: 404 }) },
  ROOM: { idFromName: (n) => n, get: (n) => ({ fetch: async (req) => (await room(n)).fetch(req) }) },
};

/** This laptop's address on the Wi-Fi: the one it would use to reach the internet (nothing is sent). */
async function address() {
  const routed = await new Promise((done) => {
    const s = dgram.createSocket("udp4");
    s.on("error", () => { s.close(); done(null); });
    s.connect(53, "1.1.1.1", () => { const a = s.address().address; s.close(); done(a); });
  });
  if (routed && routed !== "0.0.0.0") return routed;
  const all = Object.entries(os.networkInterfaces()).filter(([n]) => !/virtual|vmware|vethernet|wsl|docker|tailscale|utun/i.test(n)).flatMap(([, a]) => a);
  return all.find((a) => a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254."))?.address ?? "localhost";
}

const asRequest = (req) => new Request(`http://${req.headers.host ?? "localhost"}${req.url}`, { headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(":")) });
const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname === "/party-check") return res.end("christmas-party");
    const out = (await asset(decodeURIComponent(pathname))) ?? (await worker.fetch(asRequest(req), env));
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) { console.error(e.message); if (!res.headersSent) res.writeHead(500); res.end("Something went wrong"); }
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 1 << 20 });
server.on("upgrade", async (req, socket, head) => {
  socket.on("error", () => {});
  try {
    const out = await worker.fetch(asRequest(req), env);
    if (out.status !== 101) return socket.end("HTTP/1.1 404 Not Found\r\n\r\n");
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.on("error", () => {});
      ws.alive = true;
      ws.on("pong", () => { ws.alive = true; });
      out.webSocket.attach(ws);
    });
  } catch (e) { console.error(e.message); socket.destroy(); }
});
// Notices phones that vanished without saying goodbye.
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) ws.terminate(); else { ws.alive = false; ws.ping(); } } }, 20000);

function open(url) {
  if (process.env.PARTY_NO_BROWSER) return;
  const [cmd, args] = process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]];
  spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

let port = Number(process.env.PORT ?? 8787);
const last = port + 10;
server.on("error", async (e) => {
  if (e.code !== "EADDRINUSE" || port >= last) { console.error(`Could not start: ${e.message}`); process.exit(1); }
  const already = await fetch(`http://localhost:${port}/party-check`, { signal: AbortSignal.timeout(2000) }).then((r) => r.text()).catch(() => "");
  if (already === "christmas-party") { console.log("The party is already running. Opening it again."); open(`http://localhost:${port}`); return setTimeout(() => process.exit(), 1000); }
  server.listen(++port);
});
server.on("listening", async () => {
  const at = await address();
  console.log(`
  🎄 The party is on! 派对开始啦！

  On this laptop 这台电脑:   http://localhost:${port}
  On phones 手机:            http://${at}:${port}

  Phones must be on the same Wi-Fi as this laptop. 手机要连同一个 Wi-Fi。
  Keep this window open. Close it to stop. 不要关这个窗口。
`);
  if (at === "localhost") console.log("  No Wi-Fi found. Connect this laptop to Wi-Fi, then refresh the page.\n");
  open(`http://localhost:${port}`);
});
server.listen(port);
