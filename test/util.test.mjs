import test from "node:test";
import assert from "node:assert/strict";
import { matches, clean } from "../src/util.js";
test("guesses forgive case, spacing, punctuation, accents and small typos", () => {
  assert(matches("  JINGLE-bells! ", ["Jingle Bells"])); assert(matches("jingel bells", ["Jingle Bells"])); assert(matches("the Star", ["star"]));
  assert(!matches("bell", ["ball"])); assert(!matches("", ["x"])); assert(!matches("!!", ["x"]));
});
test("guesses work in Chinese", () => {
  assert(matches("圣诞 老人！", ["圣诞老人"])); assert(matches("聖誕老人", ["圣诞老人", "聖誕老人"])); assert(!matches("雪人", ["圣诞老人"])); assert(!matches("财神", ["门神"]));
});
test("names keep emoji and Chinese but drop hidden characters", () => {
  assert.equal(clean(" 阿  明\u202e ", 14), "阿 明"); assert.equal(clean("🐻‍❄️", 14), "🐻‍❄️");
});
