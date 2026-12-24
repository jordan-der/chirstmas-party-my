/**
 * Places, leaderboard and one-on-one records.
 * Everything is worked out from `s.log`, the list of finished games, so undoing a result can never leave wrong totals.
 *
 * s.log     [{ id, at, kind: "group", game, times, players: [pid], places: { pid: 1 | 2 | 3 } }
 *            { id, at, kind: "duel", game, a, b, score: [roundsA, roundsB], winner: pid | null }
 *            { id, at, kind: "fix", pid, place, by }]          host correction
 * s.duels   [{ id, from, to, game, bestOf, status: "asked" | "ready", at }]   challenges waiting to be played
 */
export const ASK_MS = 5 * 60 * 1000; // an unanswered challenge lapses after this
const KEYS = { 1: "first", 2: "second", 3: "third" };

const log = (s) => (s.log ??= []);
const add = (s, entry) => { const e = { id: (log(s).at(-1)?.id ?? 0) + 1, at: Date.now(), ...entry }; s.log.push(e); return e; };

/**
 * Ranks one game. rows: [{ pid, raw, ms? }], higher raw is better, and less time breaks a tie.
 * Equal results share a place and the next place is skipped (1, 1, 3). No points means no place,
 * and when everybody ties nobody gets one. Returns rows in order with `rank` and `place` (1, 2, 3 or null).
 */
export function rankGame(rows) {
  const better = (a, b) => b.raw - a.raw || (a.ms ?? 0) - (b.ms ?? 0);
  const sorted = [...rows].sort(better);
  const allTied = sorted.length > 1 && better(sorted[0], sorted.at(-1)) === 0;
  return sorted.map((r) => {
    const rank = sorted.findIndex((o) => better(o, r) === 0) + 1;
    return { ...r, rank, place: r.raw > 0 && rank <= 3 && !allTied ? rank : null };
  });
}

/** Saves a finished group game. `times` is 2 for a double round, where each place counts twice. */
export const recordGroup = (s, game, ranked, times = 1) => add(s, { kind: "group", game, times, players: ranked.map((r) => r.pid),
  places: Object.fromEntries(ranked.filter((r) => r.place).map((r) => [r.pid, r.place])) });
/** Saves a finished one-on-one. A null winner is a draw. */
export const recordDuel = (s, game, a, b, score, winner) => add(s, { kind: "duel", game, a, b, score, winner });
export const recordFix = (s, pid, place, by) => add(s, { kind: "fix", pid, place, by });
export const undoLast = (s) => log(s).pop();
export const resetScores = (s) => { s.log = []; s.duels = []; };

function order(list, compare, scored) {
  const sorted = list.sort((a, b) => scored(b) - scored(a) || compare(a, b));
  let rank = 0;
  sorted.forEach((x, i) => { if (!i || compare(sorted[i - 1], x) !== 0) rank = i + 1; x.rank = scored(x) ? rank : null; });
  return sorted;
}

function medals(s, entries) {
  const t = new Map(Object.keys(s.players).map((pid) => [pid, { pid, first: 0, second: 0, third: 0, games: 0 }]));
  for (const e of entries) {
    if (e.kind === "group") {
      for (const pid of e.players) if (t.has(pid)) t.get(pid).games++;
      for (const [pid, place] of Object.entries(e.places)) if (t.has(pid)) t.get(pid)[KEYS[place]] += e.times;
    } else if (e.kind === "fix" && t.has(e.pid)) {
      const x = t.get(e.pid), k = KEYS[e.place];
      x[k] = Math.max(0, x[k] + e.by);
    }
  }
  return order([...t.values()], (a, b) => b.first - a.first || b.second - a.second || b.third - a.third, (x) => (x.first + x.second + x.third > 0 ? 1 : 0));
}

/**
 * The main leaderboard, best first: most 1st places, then 2nd, then 3rd. Still level means the same rank.
 * `rank` is null until someone has a place. `was` is the rank before the latest group game, for showing who moved.
 */
export function standings(s) {
  const all = log(s);
  const last = all.findLastIndex((e) => e.kind === "group");
  const before = new Map(last < 0 ? [] : medals(s, all.slice(0, last)).map((x) => [x.pid, x.rank]));
  return medals(s, all).map((x) => ({ ...x, was: before.get(x.pid) ?? null }));
}

/** The one-on-one board: most wins, then fewest losses. `streak` is wins in a row, now. */
export function duelBoard(s) {
  const t = new Map(Object.keys(s.players).map((pid) => [pid, { pid, won: 0, lost: 0, drawn: 0, streak: 0 }]));
  for (const e of log(s)) {
    if (e.kind !== "duel") continue;
    for (const pid of [e.a, e.b]) {
      const x = t.get(pid);
      if (!x) continue;
      if (e.winner === null) { x.drawn++; x.streak = 0; }
      else if (e.winner === pid) { x.won++; x.streak++; }
      else { x.lost++; x.streak = 0; }
    }
  }
  return order([...t.values()], (a, b) => b.won - a.won || a.lost - b.lost, (x) => (x.won + x.lost + x.drawn > 0 ? 1 : 0));
}

/** How two players stand against each other: { a, b, wins: [a's, b's], draws }. */
export function headToHead(s, a, b) {
  const out = { a, b, wins: [0, 0], draws: 0 };
  for (const e of log(s)) {
    if (e.kind !== "duel" || !((e.a === a && e.b === b) || (e.a === b && e.b === a))) continue;
    if (e.winner === null) out.draws++; else out.wins[e.winner === a ? 0 : 1]++;
  }
  return out;
}

/** Every pair that has played, busiest first. The one who is ahead comes first in each pair. */
export function rivalries(s) {
  const pairs = new Map();
  for (const e of log(s)) {
    if (e.kind !== "duel" || !s.players[e.a] || !s.players[e.b]) continue;
    const [a, b] = [e.a, e.b].sort();
    if (!pairs.has(a + " " + b)) pairs.set(a + " " + b, headToHead(s, a, b));
  }
  const total = (r) => r.wins[0] + r.wins[1] + r.draws;
  return [...pairs.values()].map((r) => (r.wins[1] > r.wins[0] ? { ...r, a: r.b, b: r.a, wins: [r.wins[1], r.wins[0]] } : r)).sort((x, y) => total(y) - total(x));
}

/** One player's results, newest first, for their profile. */
export function history(s, pid, max = 30) {
  const out = [];
  for (const e of log(s)) {
    if (e.kind === "group" && e.players.includes(pid)) out.push({ kind: "group", game: e.game, at: e.at, place: e.places[pid] ?? null, of: e.players.length, times: e.times });
    if (e.kind === "duel" && (e.a === pid || e.b === pid)) out.push({ kind: "duel", game: e.game, at: e.at, vs: e.a === pid ? e.b : e.a,
      result: e.winner === null ? "draw" : e.winner === pid ? "won" : "lost", score: e.a === pid ? e.score : [...e.score].reverse() });
  }
  return out.reverse().slice(0, max);
}

/** Who to suggest challenging: everyone ranked 1st or 2nd on the main leaderboard, other than this player. */
export const topTargets = (s, pid) => standings(s).filter((x) => x.pid !== pid && x.rank && x.rank <= 2).map((x) => x.pid);

// ---------- challenges ----------

/** Challenges still open. Drops those that lapsed or whose player left. */
export function openDuels(s, now = Date.now()) {
  return (s.duels = (s.duels ?? []).filter((d) => s.players[d.from] && s.players[d.to] && (d.status === "ready" || now - d.at < ASK_MS)));
}
/** Asks someone to a one-on-one. Returns the challenge, or null if it is not allowed. */
export function challenge(s, from, to, { game = null, bestOf = 1, ready = false } = {}) {
  const open = openDuels(s);
  if (from === to || !s.players[from] || !s.players[to]) return null;
  if (open.some((d) => (d.from === from && d.to === to) || (d.from === to && d.to === from))) return null; // these two already have one
  if (!ready && open.some((d) => d.from === from)) return null; // one at a time
  s.nextDuel = (s.nextDuel ?? 0) + 1;
  const d = { id: "d" + s.nextDuel, from, to, game, bestOf: [1, 3, 5].includes(bestOf) ? bestOf : 1, status: ready || s.players[to].noPhone ? "ready" : "asked", at: Date.now() };
  open.push(d);
  return d;
}
export function answerDuel(s, id, pid, yes) {
  const d = openDuels(s).find((x) => x.id === id && x.to === pid && x.status === "asked");
  if (!d) return null;
  if (yes) d.status = "ready"; else dropDuel(s, id);
  return d;
}
export const dropDuel = (s, id) => { s.duels = openDuels(s).filter((d) => d.id !== id); };

/** Titles for the end of the night. */
export function awards(s) {
  const main = standings(s), duel = duelBoard(s), out = [];
  const give = (title, titleZh, icon, list, note) => { for (const x of list.slice(0, 3)) out.push({ title, titleZh, icon, pid: x.pid, ...note(x) }); };
  const most = (list, k) => { const top = Math.max(0, ...list.map((x) => x[k])); return top ? list.filter((x) => x[k] === top) : []; };
  give("Christmas Champion", "圣诞总冠军", "🏆", main.filter((x) => x.rank === 1), (x) => ({ note: `${x.first} × 1st place`, noteZh: `${x.first} 次第一名` }));
  give("One-on-One Champion", "单挑王", "⚔️", duel.filter((x) => x.rank === 1 && x.won), (x) => ({ note: `${x.won} won, ${x.lost} lost`, noteZh: `${x.won} 胜 ${x.lost} 负` }));
  const second = most(main, "second").filter((x) => x.rank !== 1);
  if (second[0]?.second > 1) give("So Close!", "千年老二", "🥈", second, (x) => ({ note: `${x.second} × 2nd place`, noteZh: `${x.second} 次第二名` }));
  give("Never Sat Down", "全勤奖", "🎉", most(main, "games"), (x) => ({ note: `${x.games} games`, noteZh: `玩了 ${x.games} 场` }));
  const rival = rivalries(s)[0];
  if (rival && rival.wins[0] + rival.wins[1] + rival.draws > 1) out.push({ title: "Best Rivals", titleZh: "最佳对手", icon: "🔥", pid: rival.a, pid2: rival.b, note: rival.wins.join(" : "), noteZh: rival.wins.join(" : ") });
  return out;
}
