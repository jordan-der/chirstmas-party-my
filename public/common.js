import { characterURI } from "./characters.js";

export function h(tag, props = {}, ...kids) {
  const [name, ...classes] = tag.split(".");
  const el = document.createElement(name || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "class") el.className += " " + v;
    else if (k === "style") for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false).map((x) => (x instanceof Node ? x : String(x))));
  return el;
}

export const data = { games: new Map(), demos: null };
export async function loadData() {
  const get = (f) => fetch(f).then((r) => r.json());
  const [games, demos] = await Promise.all([get("/catalog.json"), get("/demos.json")]);
  for (const g of games) data.games.set(g.id, g);
  data.demos = demos;
}

const drawn = new Map();
const picture = (id, mood) => { const k = `${id}/${mood}`; if (!drawn.has(k)) drawn.set(k, characterURI(id, mood)); return drawn.get(k); };
export const avatar = (charId, cls = "", mood = "idle") => h("span.avatar", { class: cls }, h("img", { src: picture(charId, mood), alt: "", draggable: false }));
export const badge = (p, extra) => h("span.badge", { class: p.online ? "" : "away" }, avatar(p.char), h("b", {}, p.name), extra);

/** Keeps one connection open, reconnecting whenever the phone wakes or the Wi-Fi drops. */
export function connect(code, greeting, onMessage, onStatus = () => {}) {
  let ws, delay = 400, lastSeen = Date.now(), timer;
  const open = () => {
    clearTimeout(timer);
    ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${code}`);
    const mine = ws;
    ws.onopen = () => { delay = 400; lastSeen = Date.now(); onStatus(true); mine.send(JSON.stringify(greeting())); };
    ws.onmessage = (e) => { lastSeen = Date.now(); const m = JSON.parse(e.data); if (m.t !== "pong") onMessage(m); };
    ws.onclose = () => { if (mine !== ws) return; onStatus(false); timer = setTimeout(open, delay); delay = Math.min(delay * 1.7, 5000); };
  };
  const send = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  setInterval(() => {
    if (ws.readyState !== 1) return;
    if (Date.now() - lastSeen > 25000) return ws.close();
    send({ t: "ping" });
  }, 10000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && ws.readyState > 1) { delay = 400; open(); } });
  open();
  return send;
}

let toastTimer;
export function toast(text) {
  document.querySelector(".toast")?.remove();
  document.body.append(h("div.toast", { role: "status" }, text));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => document.querySelector(".toast")?.remove(), 2600);
}

/** Bars and numbers with [data-until] count down on their own. */
setInterval(() => {
  for (const el of document.querySelectorAll("[data-until]")) {
    const left = Math.max(0, Number(el.dataset.until) - Date.now());
    if (el.dataset.total) el.style.setProperty("--left", left / Number(el.dataset.total));
    else el.textContent = Math.ceil(left / 1000);
  }
}, 100);

/** Clocks stand still while the TV reads aloud, then run again, without redrawing the page they are on. */
export function syncClocks(s, root = document) {
  if (s.left == null) return;
  for (const el of root.querySelectorAll("span.clock")) { if (s.reading) { delete el.dataset.until; el.textContent = Math.ceil(s.left / 1000); } else el.dataset.until = s.at + s.left; }
}

export function snow(canvas, count) {
  const c = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, ht;
  const size = () => { w = canvas.width = innerWidth; ht = canvas.height = innerHeight; };
  size(); addEventListener("resize", size);
  const flakes = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3, v: 0.02 + Math.random() * 0.05, p: Math.random() * 6 }));
  let last = 0;
  const draw = (t) => {
    if (t - last > 32) {
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      c.clearRect(0, 0, w, ht); c.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += f.v * dt; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        c.globalAlpha = 0.35 + f.r / 7;
        c.beginPath(); c.arc((f.x + Math.sin(t / 2500 + f.p) * 0.01) * w, f.y * ht, f.r * w / 1600 + 0.6, 0, 7); c.fill();
      }
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

const COLOURS = ["#1b2440", "#d7263d", "#1f8a4c", "#e8a317", "#2f6fde", "#8a5a34"];
export const inks = COLOURS;
export function paintStroke(canvas, s) {
  const c = canvas.getContext("2d"), k = canvas.width / 1000;
  c.strokeStyle = c.fillStyle = COLOURS[s.c] ?? COLOURS[0];
  c.lineWidth = (s.w === 2 ? 22 : 9) * k; c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.moveTo(s.line[0] * k, s.line[1] * k);
  for (let i = 2; i < s.line.length; i += 2) c.lineTo(s.line[i] * k, s.line[i + 1] * k);
  if (s.line.length === 2) c.lineTo(s.line[0] * k + 0.1, s.line[1] * k);
  c.stroke();
}
export const clearCanvas = (canvas) => canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
export const ranked = (players) => [...players].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || a.name.localeCompare(b.name));
