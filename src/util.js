export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const clean = (s, max) => [...String(s ?? "").replace(/[\p{Cc}\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/gu, "").replace(/\s+/g, " ").trim()].slice(0, max).join("");

const plain = (s) => String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/&/g, " and ")
  .replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, "");

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
/** Forgives case, accents, punctuation and small typos. */
export function matches(guess, answers) {
  const g = plain(guess);
  return !!g && answers.some((a) => { const t = plain(a); return g === t || (!/\d/.test(t) && distance(g, t) <= (t.length >= 9 ? 2 : t.length >= 5 ? 1 : 0)); });
}
