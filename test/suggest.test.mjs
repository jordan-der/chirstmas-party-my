import test from "node:test";
import assert from "node:assert/strict";
import { similarity, suggestions } from "../public/suggest.js";
const g = (id, cat, type, ...tags) => ({ id, cat, type, tags: ["seated", ...tags] });
const all = [g("q1", "quiz", "choice", "easy"), g("q2", "quiz", "choice", "easy"), g("q3", "quiz", "number", "food"), g("d1", "draw", "draw", "funny"), g("d2", "draw", "draw", "funny"),
  g("r1", "race", "mash", "competitive"), g("r2", "race", "mash", "competitive"), g("l1", "luck", "spot", "easy"), g("a1", "act", "room", "crazy")];
const ask = (played, loves, more) => suggestions({ all, pool: all, played, loves, ...more });

test("games on the same shelf are more alike than games that share a mood", () => {
  assert(similarity(all[0], all[1]) > similarity(all[0], all[7])); assert.equal(similarity(all[0], all[0]), 0);
});
test("a loved game is not followed by its own kind straight away", () => {
  assert.deepEqual(ask(["q1"], { q1: ["p1", "p2"] }), []);
  assert.deepEqual(ask(["q1", "d1"], { q1: ["p1", "p2"] }), []);
});
test("two games later its kind is suggested, with the reason", () => {
  const s = ask(["q1", "d1", "r1"], { q1: ["p1", "p2"] });
  assert.equal(s[0].id, "q2"); assert(s.every((x) => x.because === "q1"));
});
test("never the shelf that was just played, and never a game already played", () => {
  const ids = ask(["d1", "r1", "l1", "q1"], { d1: ["p1"], r1: ["p1"], q1: ["p1"] }).map((x) => x.id);
  assert(ids.length && !ids.some((id) => ["q2", "q3", "d1", "r1", "l1", "q1"].includes(id))); assert.deepEqual(ids.slice(0, 2).sort(), ["d2", "r2"]);
});
test("a single heart in a crowd is not enough when more are asked for", () => {
  assert.deepEqual(ask(["q1", "d1", "r1"], { q1: ["p1"] }, { enough: 2 }), []);
});
test("asking twice gives the same answer", () => {
  const a = [["q1", "d1", "r1", "a1"], { q1: ["p1"], d1: ["p2", "p3"] }]; assert.deepEqual(ask(...a), ask(...a));
});
test("works before games have a category, and without any hearts", () => {
  const bare = all.map(({ cat, ...x }) => x); assert.equal(similarity(bare[0], bare[1]), 0.5); assert.deepEqual(ask(["q1", "d1", "r1"], undefined), []);
});
test("a game that needs typing comes after an equal one that does not", () => {
  const typed = g("q4", "quiz", "choice", "easy", "typing"), list = [typed, ...all.filter((x) => x.id !== "q3")];
  for (const extra of [[], ["a1"], ["a1", "l1"]]) {
    const ids = suggestions({ all: list, pool: list, played: ["q1", "d1", "r1", ...extra], loves: { q1: ["p1"] } }).map((x) => x.id);
    assert(ids.indexOf("q2") === 0 && ids.indexOf("q4") > 0, ids.join());
  }
});
