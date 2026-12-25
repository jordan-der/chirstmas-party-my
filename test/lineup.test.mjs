import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../src/lineup.js";
const ids = (s) => L.lineup(s).map((e) => e.id);
test("first come, first served, and joining does not jump the line", () => {
  const s = {}; assert.equal(L.ask(s, "a", "g1"), "added"); L.ask(s, "b", "g2"); assert.equal(L.ask(s, "c", "g2"), "joined"); L.ask(s, "c", "g2");
  assert.deepEqual(ids(s), ["g1", "g2"]); assert.deepEqual(s.lineup[1].by, ["b", "c"]);
});
test("one game each: a second one needs a swap and goes to the back", () => {
  const s = {}; L.ask(s, "a", "g1"); L.ask(s, "b", "g2"); assert.equal(L.ask(s, "a", "g3"), "full"); assert.deepEqual(ids(s), ["g1", "g2"]);
  assert.equal(L.ask(s, "a", "g3", true), "swapped"); assert.deepEqual(ids(s), ["g2", "g3"]);
});
test("someone who only joined still has their own turn to ask", () => { const s = {}; L.ask(s, "a", "g1"); L.ask(s, "b", "g1"); assert.equal(L.ask(s, "b", "g2"), "added"); });
test("the game being played does not use up your turn", () => { const s = {}; L.ask(s, "a", "g1"); assert.equal(L.ask(s, "a", "g2", false, (id) => id !== "g1"), "added"); });
test("taking it back keeps the place for the others, and drops it when nobody is left", () => {
  const s = {}; L.ask(s, "a", "g1"); L.ask(s, "b", "g1"); L.leave(s, "a", "g1"); assert.deepEqual(ids(s), ["g1"]); assert.equal(L.ask(s, "a", "g2"), "added");
  L.leave(s, "b", "g1"); assert.deepEqual(ids(s), ["g2"]);
});
test("the host adds, moves, plays next and removes", () => {
  const s = {}; L.ask(s, "a", "g1"); L.add(s, "g2"); L.add(s, "g3"); L.move(s, "g3", -1); assert.deepEqual(ids(s), ["g1", "g3", "g2"]);
  L.first(s, "g2"); L.first(s, "g9"); assert.deepEqual(ids(s), ["g9", "g2", "g1", "g3"]); L.remove(s, "g1"); L.move(s, "g3", 1); L.move(s, "g9", -1); assert.deepEqual(ids(s), ["g9", "g2", "g3"]);
  L.move(s, "g3", -1, "g2"); assert.deepEqual(ids(s), ["g2", "g3", "g9"]);
});
test("a host's game stays when the guest who joined it leaves the party", () => { const s = {}; L.add(s, "g1"); L.ask(s, "a", "g1"); L.ask(s, "a", "g2"); L.forget(s, "a"); assert.deepEqual(s.lineup, [{ id: "g1", by: [], from: null, host: true }]); });
test("requests from an earlier version are kept", () => {
  const s = { queue: ["g2"], wishes: { g1: ["a", "b"], g2: ["a"], g3: ["a"] } };
  assert.deepEqual(L.lineup(s).map((e) => [e.id, e.by, e.from, !!e.host]), [["g2", ["a"], "a", true], ["g1", ["a", "b"], "b", false], ["g3", ["a"], null, false]]); assert(!s.queue && !s.wishes);
});

test("a game taken out of the party does not use up a turn", () => { const s = {}; L.ask(s, "a", "gone"); assert.equal(L.ask(s, "a", "g2", false, (id) => id !== "gone"), "added"); });
