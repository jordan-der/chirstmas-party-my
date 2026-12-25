/**
 * The line-up: the one list of games waiting to be played, from guests' requests and from the host.
 * s.lineup  [{ id, by: [player ids], from: player id | null, host: true | undefined }], next game first
 *
 * First come, first served. A guest can start one entry at a time, so nobody fills the list, but may join as many
 * of the others' as they like. A game stands in the line once, with everyone who wants it. Joining does not move it.
 */

/** The list, taking over requests and queued games saved by earlier versions. */
export function lineup(s) {
  if (!s.lineup) {
    const ids = [...new Set([...(s.queue ?? []), ...Object.keys(s.wishes ?? {})])], had = new Set();
    s.lineup = ids.map((id) => {
      const by = s.wishes?.[id] ?? [], from = by.find((p) => !had.has(p)) ?? null;
      had.add(from);
      return { id, by, from, host: s.queue?.includes(id) || undefined };
    });
    delete s.queue; delete s.wishes;
  }
  return s.lineup;
}
const find = (s, id) => lineup(s).find((e) => e.id === id);
const tidy = (s) => { s.lineup = lineup(s).filter((e) => e.host || e.by.length); };
/** The entry this guest started, if it is still waiting. */
export const mine = (s, pid) => lineup(s).find((e) => e.from === pid) ?? null;

/**
 * A guest asks for a game. Returns "joined", "added", "swapped", or "full" when they already have one waiting and did not say to swap.
 * `waits(id)` is false for games people cannot see in the line, such as the one being played or one that was taken out of the party. Those do not use up a turn.
 */
export function ask(s, pid, id, swap = false, waits = () => true) {
  const there = find(s, id);
  if (there) { if (!there.by.includes(pid)) there.by.push(pid); return "joined"; }
  const own = lineup(s).find((e) => e.from === pid && waits(e.id));
  if (own && !swap) return "full";
  if (own) leave(s, pid, own.id);
  s.lineup.push({ id, by: [pid], from: pid });
  return own ? "swapped" : "added";
}
/** A guest takes a request back. The game stays if others want it too. */
export function leave(s, pid, id) {
  const e = find(s, id);
  if (!e) return;
  e.by = e.by.filter((p) => p !== pid);
  if (e.from === pid) e.from = null;
  tidy(s);
}
/** A guest left the party. */
export const forget = (s, pid) => { for (const e of [...lineup(s)]) leave(s, pid, e.id); };

/** The host adds a game at the end, or marks one that guests asked for as a sure thing. */
export function add(s, id) { const e = find(s, id); if (e) e.host = true; else s.lineup.push({ id, by: [], from: null, host: true }); }
export const remove = (s, id) => { s.lineup = lineup(s).filter((e) => e.id !== id); };
/** The host puts a game first. It is added if it was not waiting. */
export function first(s, id) { if (!find(s, id)) add(s, id); const e = find(s, id); s.lineup = [e, ...s.lineup.filter((x) => x !== e)]; }
/** The host moves a game one place up (-1) or down (1). `skip` is the game being played, which is not on the list people see. */
export function move(s, id, by, skip = null) {
  const seen = lineup(s).filter((e) => e.id !== skip), i = seen.findIndex((e) => e.id === id), j = i + Math.sign(by);
  if (i < 0 || !seen[j] || i === j) return;
  [seen[i], seen[j]] = [seen[j], seen[i]];
  s.lineup = [...s.lineup.filter((e) => e.id === skip), ...seen];
}
