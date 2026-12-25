// Picks similar games from the hearts people gave. Pure functions, used by the server and by the phones.

/** Tags too common to say anything about taste. */
const PLAIN = new Set(["seated", "duel", "adults", "typing"]);
const useful = (g) => (g.tags ?? []).filter((t) => !PLAIN.has(t));

/** Typing is hard for some guests, so those games need to be a much better match to be suggested. */
const ease = (g) => (g.tags?.includes("typing") ? 0.5 : 1);

/** How alike two games are, from 0 to 1: the shelf counts most, then the shared moods, then the way it is played. */
export function similarity(a, b) {
  if (a.id === b.id) return 0;
  const x = useful(a), y = new Set(useful(b)), shared = x.filter((t) => y.has(t)).length, all = new Set([...x, ...y]).size;
  const score = (a.cat && a.cat === b.cat ? 0.5 : 0) + (all ? 0.35 * shared / all : 0) + (a.type === b.type ? 0.15 : 0);
  return !!a.duel === !!b.duel ? score : score * 0.6;
}

/** A small number that is always the same for the same words, so suggestions do not flicker. */
const chance = (text) => { let n = 2166136261; for (const c of text) n = Math.imul(n ^ c.codePointAt(0), 16777619); return ((n ^ (n >>> 15)) >>> 0) / 2 ** 32; };

/**
 * Games to suggest now, best first: [{ id, because }].
 * - all: every game, to look up the loved ones. pool: the games that may be suggested.
 * - played: ids in the order they were played. loves: { gameId: [player ids] }.
 * - gap: how many other games must go by after the loved one, so nobody gets the same kind of game twice in a row.
 * - enough: hearts a game needs before it counts.
 */
export function suggestions({ all, pool, played, loves, gap = 2, enough = 1, limit = 3 }) {
  const byId = new Map(all.map((g) => [g.id, g])), done = new Set(played), justPlayed = byId.get(played.at(-1));
  const sources = Object.entries(loves ?? {}).map(([id, who]) => {
    const g = byId.get(id), at = played.lastIndexOf(id), since = played.length - 1 - at;
    if (!g || at < 0 || since < gap || who.length < enough) return null;
    // Once the party has had more of the same, let other tastes come through.
    const had = played.slice(at + 1).filter((p) => byId.has(p) && similarity(g, byId.get(p)) >= 0.5).length;
    return { g, weight: Math.sqrt(who.length) * 0.5 ** had / (1 + since / 12) };
  }).filter(Boolean);
  const found = [];
  for (const g of pool) {
    if (done.has(g.id) || (justPlayed?.cat && g.cat === justPlayed.cat)) continue;
    let best = null;
    for (const s of sources) { const alike = similarity(s.g, g), score = alike * s.weight; if (alike >= 0.35 && (!best || score > best.score)) best = { id: g.id, because: s.g.id, score }; }
    if (best) found.push({ ...best, score: best.score * ease(g) * (0.8 + 0.4 * chance(g.id + played.length)) });
  }
  found.sort((a, b) => b.score - a.score);
  // One idea per loved game first, then fill up.
  const first = [], rest = [], used = new Set();
  for (const f of found) (used.has(f.because) ? rest : (used.add(f.because), first)).push(f);
  return [...first, ...rest].slice(0, limit).map(({ id, because }) => ({ id, because }));
}
