// The real TV page and control window with a stand-in voice that notes what it is asked to say. Needs `npx wrangler dev` on port 8787 and Playwright.
import { createRequire } from "node:module";
import fs from "node:fs";
import { pretendGuest } from "../public/bots.js";
import WS from "ws";
const pw = createRequire("/opt/node22/lib/node_modules/")("playwright"), base = "http://localhost:8787", ids = process.argv.slice(2), sl = (t) => new Promise((r) => setTimeout(r, t));
fs.mkdirSync("T", { recursive: true });
const b = await pw.chromium.launch(), ctx = await b.newContext({ viewport: { width: 1600, height: 900 } }); let bad = 0;
const ok = (c, t) => { console.log(c ? "ok  " : "FAIL", t); if (!c) bad++; };
await ctx.addInitScript(() => {
  Object.defineProperty(screen, "isExtended", { get: () => true });
  window.spoken = []; let now, t;
  window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; } };
  Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => window.voiceList ?? [{ name: "Aria (Natural)", lang: "en-US" }, { name: "Xiaoxiao (Natural)", lang: "zh-CN" }], addEventListener() {}, cancel() { clearTimeout(t); now = null; },
    speak(u) { now = u; window.spoken.push(u.text); u.onstart?.(); t = setTimeout(() => { if (now === u) u.onend?.(); }, 900); } } });
});
const watch = (p, n) => p.on("pageerror", (e) => { bad++; console.log(n, "ERR", e.message); });
const tv = await ctx.newPage(); watch(tv, "board"); await tv.goto(base + "/"); await sl(400);
const [c] = await Promise.all([ctx.waitForEvent("page"), tv.click(".begin .xm-btn")]); watch(c, "control"); await sl(1500);
const code = await tv.evaluate(() => JSON.parse(localStorage.party).code), names = ["Mei Ling", "Uncle Tan", "Ah Boy", "Auntie Lim", "Hui Min"];
const bots = names.map((name, i) => pretendGuest({ url: `ws://localhost:8787/ws/${code}`, name, secret: `voice-page-guest-${i}-xxxxxxxx`, Socket: WS })); await sl(1200);
const ph = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); watch(ph, "phone"); await ph.goto(`${base}/${code}`); await sl(800);
const spoken = () => tv.evaluate(() => window.spoken.splice(0)), key = await tv.evaluate(() => JSON.parse(localStorage.party).key), h = new WS(`ws://localhost:8787/ws/${code}`); let s;
h.on("message", (d) => { const m = JSON.parse(d); if (m.t === "state") s = m; }); await new Promise((r) => h.on("open", r)); h.send(JSON.stringify({ t: "tv", key, kind: "control" })); await sl(200);
const cmd = (x, more) => h.send(JSON.stringify({ t: "host", cmd: x, ...more })), until = async (f, ms = 20000) => { for (let t = 0; t < ms; t += 40) { if (f()) return true; await sl(40); } return false; };
for (const id of ids) {
  cmd("custom", { game: id, rounds: 2 }); cmd("start", { game: id }); await until(() => s.screen === "signup"); await sl(3200); console.log(id, "\n  signup:", (await spoken()).join(" | "));
  cmd("next"); await until(() => s.screen === "intro"); await until(() => s.reading, 2000); if (id === ids[0]) { ok(s.reading, "clock waits for the rules"); await sl(1500); await tv.screenshot({ path: "T/intro.png" }); await ph.screenshot({ path: "T/phone.png" }); }
  await until(() => !s.reading); console.log("  rules:", (await spoken()).join(" | ")); cmd("next");
  let step; const end = Date.now() + 25000; while (s.running && s.screen !== "result" && Date.now() < end) { if (s.step !== step) { step = s.step; await sl(120); if (id === ids[0] && s.reading) await tv.screenshot({ path: "T/play.png" }); } const x = await spoken(); if (x.length) console.log(`  ${s.tv?.scene ?? ""}:`, x.join(" | ")); await sl(150); }
  cmd("stop"); await sl(300); await spoken();
}
const inner = await Promise.all(c.frames().map((f) => f.evaluate(() => window.spoken?.length ?? 0))); ok(inner.every((n) => n === 0), "the control window and its small picture never speak");
await c.bringToFront(); await c.click(".seg >> text=Settings"); await sl(400); await c.screenshot({ path: "T/settings.png" });
await c.click("text=Try the voice"); await sl(2600); const hi = await spoken(); ok(hi.length === 2, "Try the voice: " + hi.join(" | "));
await c.click(".seg.dark >> text=中文"); await sl(300); await c.click("text=Try the voice"); await sl(1500); const z = await spoken(); ok(z.length === 1 && /圣诞/.test(z[0]), "Chinese only: " + z);
await c.click(".seg.dark >> text=Off"); await sl(300); cmd("start", { game: ids[0] }); await sl(1500); ok((await spoken()).length === 0, "off is silent");
console.log("problems", bad); bots.forEach((x) => x.close()); await b.close(); process.exit(bad ? 1 : 0);
