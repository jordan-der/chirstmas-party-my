// What the TV's voice says, and when. Run: node --test test/voice.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { script, split, chooseVoice, createVoice } from "../public/voice.js";
const games = JSON.parse(fs.readFileSync("data/games.json"));
const HAN = /\p{Script=Han}/u, text = (l) => l.map((x) => x.text).join(" | ");
const play = (tv, more = {}) => ({ screen: "play", running: true, step: 1, players: [], game: { id: "x" }, tv, ...more });

test("both languages on one line or two", () => {
  assert.deepEqual(split("Which is funnier?\n哪个更好笑？").map((x) => x.lang), ["en", "zh"]);
  assert.deepEqual(split("哪个是真的？ Which one is true?").map((x) => x.lang), ["zh", "en"]);
  assert.deepEqual(split("What does it mean? 什么意思？").map((x) => x.text), ["What does it mean?", "什么意思？"]);
  assert.deepEqual(split("向阿嬷解释 WiFi"), [{ lang: "zh", text: "向阿嬷解释 WiFi" }]);
  assert.deepEqual(split("Mary Ann 在演什么？").length, 1);
});
test("every game reads its rules in both languages", () => {
  for (const g of games) { const l = script({ screen: "intro", game: g }); assert.equal(l.filter((x) => x.lang === "en").length, g.rules.length, g.id); if (g.rulesZh) assert.equal(l.filter((x) => x.lang === "zh").length, g.rules.length, g.id); }
});
test("one language only", () => {
  for (const g of games) { assert.ok(script({ screen: "intro", game: g }, "en").every((x) => !HAN.test(x.text)), g.id); assert.ok(script({ screen: "intro", game: g }, "zh").every((x) => HAN.test(x.text)), g.id); }
  assert.deepEqual(script({ screen: "intro", game: games[0] }, "off"), []);
});
test("nothing is read once an answer shows, nor any secret field", () => {
  for (const over of [{ answer: 1 }, { counts: [1] }, { bad: [0] }, { stage: "reveal" }, { stage: "done" }]) assert.deepEqual(script(play({ scene: "choice", q: "Q?", options: ["a", "b"], ...over })), []);
  assert.deepEqual(script(play({ scene: "guess", q: "Which song?", tune: "E4:1" })), []);
  const s = play({ scene: "choice", q: "Who is it?", options: ["Secretword", "b"], note: "Secretword", word: "Secretword" });
  assert.ok(!text(script(s)).includes("Secretword"));
});
test("no built-in choice question says its own answer", () => {
  const plain = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), bad = [];
  for (const g of games.filter((x) => x.type === "choice")) for (const c of g.content) {
    const said = plain(text(script(play({ scene: "choice", q: c.q, options: c.options }, { game: g })))), shown = plain(c.q);
    for (const part of c.options[c.answer].split("\n").map(plain)) if (part.length > 1 && said.includes(part) && !shown.includes(part)) bad.push(`${g.id}: ${c.q}`);
  }
  assert.deepEqual(bad, []);
});
test("host's own words are read, also in one language and in puzzle games", () => {
  assert.equal(text(script(play({ scene: "vote", q: "Who snores the loudest?", nominees: ["p1"] }))), "Who snores the loudest?");
  assert.equal(text(script(play({ scene: "choice", q: "谁最帅？" }), "en")), "谁最帅？");
  const s = play({ scene: "choice", q: "Where did we meet?" }, { game: { id: "pinyin-panic" } });
  assert.deepEqual(script(s), []);
  assert.equal(text(script({ ...s, custom: { "pinyin-panic": { extra: [{ q: "Where did we meet?" }] } } })), "Where did we meet?");
});
test("two-way votes name both sides, but only once", () => {
  assert.match(text(script(play({ scene: "vote", q: "Drink?\n喝什么？", options: ["Bubble tea\n珍奶", "Kopi\n咖啡"] }))), /Bubble tea, or Kopi\?.*珍奶，还是咖啡？/);
  assert.equal(script(play({ scene: "vote", q: "Tea or kopi?\n茶还是咖啡？", options: ["Tea\n茶", "Kopi\n咖啡"] })).length, 2);
});

const V = (name, lang, localService = true) => ({ name, lang, localService });
test("picks clear voices, and Mandarin rather than Cantonese", () => {
  const edge = [V("Microsoft David", "en-US"), V("Microsoft HiuGaai Online (Natural)", "zh-HK", false), V("Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)", "zh-CN", false), V("Microsoft Aria Online (Natural) - English (United States)", "en-US", false), V("Microsoft Huihui", "zh-CN")];
  assert.match(chooseVoice(edge, "zh").name, /Xiaoxiao/); assert.match(chooseVoice(edge, "en").name, /Aria/); assert.match(chooseVoice(edge, "zh", true).name, /Huihui/);
  assert.equal(chooseVoice([V("Sin-ji", "zh-HK")], "zh"), null);
  assert.match(chooseVoice([V("Google 粤語（香港）", "zh-HK", false), V("Google 國語（臺灣）", "zh-TW", false), V("Google 普通话（中国大陆）", "zh-CN", false)], "zh").name, /普通话/);
});

function fake({ fail, ms = 20, voices = [V("A", "en-US"), V("B", "zh-CN")], awake = true } = {}) {
  globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const log = []; let now = null;
  const synth = { getVoices: () => voices, cancel() { if (now) { const u = now; now = null; u.onerror?.({ error: "interrupted" }); } },
    speak(u) { now = u; if (fail === "mute") return; setTimeout(() => { if (now !== u) return; if (fail) { now = null; return u.onerror?.({ error: fail }); } log.push(u.text); u.onstart?.(); setTimeout(() => { if (now === u) { now = null; u.onend?.(); } }, ms); }, 1); } };
  const holds = [], quiet = [];
  return { log, holds, quiet, v: createVoice({ synth, awake: () => awake, hold: (step, on) => holds.push([step, on]), quiet: (on) => quiet.push(on) }) };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lobby = { screen: "lobby", running: false, step: 0, players: [], voice: { lang: "both", rate: 1, volume: 1 } };
const ask = (step, q, more = {}) => ({ ...lobby, ...play({ scene: "choice", q, answered: [] }), step, ...more });

test("holds the clock, then lets it go; a repeated line is not read twice", async () => {
  const f = fake(); f.v.update(lobby); f.v.update(ask(1, "Which is more?\n哪个比较多？")); await sleep(500);
  assert.deepEqual(f.log, ["Which is more?", "哪个比较多？"]); assert.deepEqual(f.holds, [[1, true], [1, false]]); assert.deepEqual(f.quiet, [true, false]);
  f.v.update(ask(2, "Which is more?\n哪个比较多？")); await sleep(450); assert.equal(f.log.length, 2); assert.equal(f.holds.length, 2);
});
test("stops at once when the step changes or the game pauses", async () => {
  const f = fake({ ms: 5000 }); f.v.update(lobby); f.v.update(ask(1, "One?")); await sleep(400); f.v.update(ask(1, "One?", { paused: true }));
  assert.deepEqual(f.holds, [[1, true], [1, false]]); f.v.update(ask(2, "Two?")); await sleep(400); f.v.update({ ...lobby, step: 3 });
  assert.deepEqual(f.holds.at(-1), [2, false]); assert.equal(f.quiet.at(-1), false);
});
test("never holds the clock when it cannot speak", async () => {
  for (const o of [{ awake: false }, { voices: [] }]) { const f = fake(o); f.v.update(lobby); f.v.update(ask(1, "One?")); await sleep(400); assert.deepEqual(f.holds, []); }
  const f = fake({ fail: "not-allowed" }); f.v.update(lobby); f.v.update(ask(1, "One?\n一？")); await sleep(450); assert.deepEqual(f.holds, [[1, true], [1, false]]);
});
test("a voice that never answers is given up on", async () => {
  const f = fake({ fail: "mute" }); f.v.update(lobby); f.v.update(ask(1, "One?")); await sleep(4600); assert.deepEqual(f.holds, [[1, true], [1, false]]);
});
test("without internet the laptop's own voice takes over", async () => {
  const f = fake({ voices: [V("Google US English", "en-US", false), V("Microsoft Zira", "en-US")] });
  const speak = f.v; const used = []; const S = globalThis.SpeechSynthesisUtterance; void S;
  const g = createVoice({ awake: () => true, synth: { getVoices: () => [V("Google US English", "en-US", false), V("Microsoft Zira", "en-US")], cancel() {}, speak(u) { used.push(u.voice.name); setTimeout(() => (u.voice.localService ? u.onend() : u.onerror({ error: "network" })), 1); } } });
  g.update(lobby); g.update(ask(1, "One?")); await sleep(500); assert.deepEqual(used, ["Google US English", "Microsoft Zira"]); void speak;
});
