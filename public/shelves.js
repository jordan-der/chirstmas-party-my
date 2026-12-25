// Sorting and searching the games. No page code, so the TV, the phones and the tests can all use it.

/** One shelf per category that has games: [{ id, en, zh, icon, blurb, blurbZh, games: [ids] }]. Games without a category go on a last shelf. */
export function shelves(games, categories) {
  const known = new Set(categories.map((c) => c.id));
  return [...categories, { id: "other", name: "More games", nameZh: "更多游戏", icon: "🎄", blurb: "", blurbZh: "" }]
    .map((c) => ({ id: c.id, en: c.name, zh: c.nameZh, icon: c.icon, blurb: c.blurb, blurbZh: c.blurbZh, games: games.filter((g) => (known.has(g.cat) ? g.cat : "other") === c.id).map((g) => g.id) }))
    .filter((c) => c.games.length);
}

/** Filters that are not tags. */
export const EXTRA = [
  { id: "loved", name: "Loved tonight", nameZh: "今晚最爱", icon: "❤️", test: (g, s) => s?.loves?.[g.id]?.length > 0 },
  { id: "new", name: "Not played yet", nameZh: "还没玩过", icon: "✨", test: (g, s) => !s?.played?.includes(g.id) },
  { id: "quick", name: "2 minutes or less", nameZh: "两分钟内", icon: "⏱️", test: (g) => g.minutes <= 2 },
  { id: "bare", name: "Nothing to prepare", nameZh: "不用准备", icon: "👐", test: (g) => !g.options?.needs?.length },
];
/** True when a game fits every chosen filter. `s` is the party's state. */
export const fits = (g, chosen, s) => chosen.every((id) => { const x = EXTRA.find((e) => e.id === id); return x ? x.test(g, s) : (g.tags ?? []).includes(id); });

/** Everyday words people may type, and the category or tag they mean. */
const ALSO = { race: "fast reaction speed tap 快 反应", quiz: "question trivia 问题 常识", words: "puzzle guess riddle emoji 猜 谜语 成语", draw: "paint picture doodle 画", act: "charades mime 演", laugh: "joke write caption 笑", bluff: "undercover spy lie imposter werewolf 卧底 狼人", together: "vote friends 投票",
  music: "song sing karaoke dance ktv 歌 唱 跳舞", memory: "remember eyes spot look stop time 记忆 眼睛 时间", posing: "pose photo camera face selfie 摆姿势 拍照 表情", luck: "lucky 赌", talking: "speak story 讲 说", typing: "type keyboard write 打字 输入", food: "eat makan drink 吃 喝", money: "angpow hongbao duit 钱", gifts: "present 礼物", easy: "simple grandma auntie uncle 简单 老人", crazy: "wild mad 疯", competitive: "compete win 比赛", calm: "relax rest 休息", local: "malaysia malaysian 马来西亚" };
const flat = (v) => String(v ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const cache = new WeakMap();
function words(g, lists) {
  let w = cache.get(g);
  if (!w) {
    const cat = lists.categories.find((c) => c.id === g.cat), tags = lists.tags.filter((t) => g.tags?.includes(t.id));
    cache.set(g, w = [[flat(`${g.name} ${g.nameZh ?? ""}`), 8], [flat((g.find ?? []).join(" ")), 6], [flat([cat?.name, cat?.nameZh, ALSO[g.cat], ...tags.flatMap((t) => [t.name, t.nameZh, ALSO[t.id]]), g.duel ? "one on one duel 1v1 single 单挑 一对一" : ""].join(" ")), 4],
      [flat(`${g.tagline} ${g.taglineZh ?? ""}`), 3], [flat([...(g.rules ?? []), ...(g.rulesZh ?? []), ...(g.options?.needs ?? [])].join(" ")), 1]]);
  }
  return w;
}
/** One letter wrong, missing, extra or swapped. */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const HAN = /\p{sc=Han}/u;
/** How well one typed word fits one text: whole word, start of a word, anywhere, or a small typo. */
function hit(text, word, loose) {
  if (HAN.test(word)) return text.includes(word) ? 1 : 0;
  const all = text.split(" ");
  if (all.includes(word)) return 1;
  if (all.some((w) => w.startsWith(word))) return 0.8;
  if (word.length > 2 && text.replace(/ /g, "").includes(word)) return 0.4;
  return loose && word.length > 3 && all.some((w) => near(w, word)) ? 0.3 : 0;
}
/**
 * Games that match every typed word, best first. Works in English and Chinese, and forgives a small typo.
 * When no game has every word, those with the most of them come first. */
export function search(games, text, lists) {
  const typed = flat(text).split(" ").filter(Boolean);
  if (!typed.length) return games;
  const run = (loose, some) => games.map((g) => {
    let total = 0;
    for (const t of typed) { const best = Math.max(...words(g, lists).map(([w, worth]) => hit(w, t, loose) * worth)); if (!best && !some) return null; total += best && best + (some ? 100 : 0); }
    return total ? { g, total } : null;
  }).filter(Boolean).sort((a, b) => b.total - a.total).map((x) => x.g);
  for (const [loose, some] of [[false], [true], [true, true]]) { const found = run(loose, some); if (found.length) return found; }
  return [];
}
