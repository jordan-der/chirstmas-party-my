import test from "node:test";
import assert from "node:assert/strict";
import * as S from "../src/scoring.js";
const party = (n = 5) => ({ players: Object.fromEntries(Array.from({ length: n }, (_, i) => ["p" + (i + 1), { id: "p" + (i + 1) }])) });
const play = (s, raws, times) => S.recordGroup(s, "g", S.rankGame(Object.entries(raws).map(([pid, raw]) => ({ pid, raw }))), times);
const places = (rows) => Object.fromEntries(S.rankGame(rows).map((r) => [r.pid, r.place]));
const row = (s, pid) => S.standings(s).find((x) => x.pid === pid);

test("places: ties share, next is skipped, zero gets none", () => {
  assert.deepEqual(places([{ pid: "a", raw: 5 }, { pid: "b", raw: 5 }, { pid: "c", raw: 3 }, { pid: "d", raw: 0 }]), { a: 1, b: 1, c: 3, d: null });
  assert.deepEqual(places([{ pid: "a", raw: 5, ms: 900 }, { pid: "b", raw: 5, ms: 300 }]), { a: 2, b: 1 });
  assert.deepEqual(places([{ pid: "a", raw: 5 }, { pid: "b", raw: 5 }]), { a: null, b: null });
  assert.deepEqual(places([{ pid: "a", raw: 5 }]), { a: 1 });
});
test("one 1st beats any number of 2nds, then 2nds, then 3rds", () => {
  const s = party();
  play(s, { p1: 9, p2: 8, p3: 7 }); play(s, { p4: 9, p2: 8, p3: 7 });
  assert.deepEqual(S.standings(s).map((x) => [x.pid, x.rank]), [["p1", 1], ["p4", 1], ["p2", 3], ["p3", 4], ["p5", null]]);
});
test("double, undo, correction, movement", () => {
  const s = party();
  play(s, { p1: 9, p2: 8 }); play(s, { p2: 9, p1: 8 }, 2);
  assert.equal(row(s, "p2").first, 2);
  assert.deepEqual([row(s, "p2").was, row(s, "p2").rank], [2, 1]);
  S.undoLast(s);
  assert.equal(row(s, "p2").first, 0);
  S.recordFix(s, "p2", 1, 1); S.recordFix(s, "p2", 1, 1);
  assert.equal(row(s, "p2").rank, 1);
  S.recordFix(s, "p5", 1, -1);
  assert.equal(row(s, "p5").first, 0);
});
test("one-on-one stays off the main leaderboard and is counted both ways round", () => {
  const s = party();
  play(s, { p1: 9, p2: 8 });
  const before = JSON.stringify(S.standings(s));
  S.recordDuel(s, "x", "p1", "p2", [1, 0], "p1"); S.recordDuel(s, "x", "p2", "p1", [2, 1], "p2"); S.recordDuel(s, "x", "p2", "p1", [1, 0], "p2"); S.recordDuel(s, "x", "p1", "p2", [0, 0], null);
  assert.equal(JSON.stringify(S.standings(s)), before);
  assert.deepEqual(S.headToHead(s, "p1", "p2"), { a: "p1", b: "p2", wins: [1, 2], draws: 1 });
  assert.deepEqual(S.rivalries(s), [{ a: "p2", b: "p1", wins: [2, 1], draws: 1 }]);
  assert.deepEqual(S.duelBoard(s)[0], { pid: "p2", won: 2, lost: 1, drawn: 1, streak: 0, rank: 1 });
  assert.deepEqual(S.history(s, "p1").map((h) => h.result ?? h.place), ["draw", "lost", "lost", "won", 1]);
  assert.deepEqual(S.history(s, "p1")[2].score, [1, 2]);
});
test("a guest who leaves keeps nobody else's record from counting", () => {
  const s = party();
  play(s, { p1: 9, p2: 8 }); S.recordDuel(s, "x", "p1", "p2", [1, 0], "p1");
  delete s.players.p2;
  assert.equal(S.duelBoard(s)[0].won, 1);
  assert.deepEqual(S.rivalries(s), []);
});
test("challenges", () => {
  const s = party(); s.players.p5.noPhone = true;
  const d = S.challenge(s, "p1", "p2", { bestOf: 3 });
  assert.equal(d.status, "asked");
  assert.equal(S.challenge(s, "p2", "p1"), null); assert.equal(S.challenge(s, "p1", "p3"), null); assert.equal(S.challenge(s, "p1", "p1"), null);
  assert.equal(S.answerDuel(s, d.id, "p3", true), null);
  assert.equal(S.answerDuel(s, d.id, "p2", true).status, "ready");
  assert.equal(S.challenge(s, "p3", "p5").status, "ready");
  S.challenge(s, "p4", "p3");
  assert.equal(S.openDuels(s, Date.now() + S.ASK_MS + 1).length, 2);
});
test("an old saved party without a log still works", () => { const s = party(); assert.equal(S.standings(s).length, 5); assert.deepEqual(S.awards(s), []); assert.deepEqual(S.openDuels(s), []); });
