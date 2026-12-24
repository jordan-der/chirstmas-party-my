// Gathers the games, characters and look into the files the app serves.
// Usage: node build.mjs [folder holding games.json, characters.json, theme.css, demos.json]
import fs from "node:fs";
import path from "node:path";
const from = process.argv[2];
for (const f of ["games.json", "characters.json", "theme.css", "demos.json", "categories.json", "tags.json"]) {
  const src = from && path.join(from, f);
  if (src && fs.existsSync(src)) fs.copyFileSync(src, path.join("data", f));
}
const read = (f) => JSON.parse(fs.readFileSync(path.join("data", f), "utf8"));
// One-on-one games may be marked either way; the engine reads `duel`.
// Games written before their type existed get it here, until games.json says so itself.
const late = read("overrides.json");
const marked = read("games.json").map((g) => (g.type === "new" && late[g.id] ? { ...g, type: late[g.id].type, options: { ...g.options, ...late[g.id].options } } : g))
  .map((g) => (g.mode === "duel" ? { ...g, duel: true } : g));
fs.writeFileSync("data/games.json", JSON.stringify(marked, null, 1));
const games = marked, characters = read("characters.json");
const { TYPES } = await import("./src/types.js");

const problems = [];
const ids = new Set();
const shape = {
  choice: (c) => c.q && c.options?.length >= 2 && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length,
  guess: (c) => c.prompt && c.answers?.length, number: (c) => c.q && Number.isFinite(c.answer), bluff: (c) => c.q && c.truth,
  draw: (c) => (typeof c === "string" ? c : c.word), vote: (c) => c.q && (!c.options || c.options.length >= 2),
  caption: (c) => c.prompt, imposter: (c) => c.word && c.other, spot: (c) => c.q && c.options?.length >= 2,
};
for (const g of games) {
  if (!g.id || ids.has(g.id)) problems.push(`${g.id}: missing or repeated id`);
  ids.add(g.id);
  if (!TYPES[g.type]) { if (g.type !== "new") problems.push(`${g.id}: unknown type ${g.type}`); continue; }
  if (shape[g.type]) {
    if (!g.content?.length) problems.push(`${g.id}: no content`);
    g.content?.forEach((c, i) => { if (!shape[g.type](c)) problems.push(`${g.id}: content item ${i} does not fit ${g.type}`); });
  }
}
for (const g of games) if (g.rulesZh && g.rulesZh.length !== g.rules.length) problems.push(`${g.id}: rulesZh does not match rules`);
const charIds = new Set();
for (const c of characters) {
  if (charIds.has(c.id)) problems.push(`character ${c.id}: repeated id`);
  charIds.add(c.id);
  if (/<script|\son\w+\s*=|javascript:|<foreignObject|https?:\/\/(?!www\.w3\.org)/i.test(c.svg)) problems.push(`character ${c.id}: unsafe or external markup`);
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }

const playable = games.filter((g) => TYPES[g.type]);
fs.writeFileSync("public/catalog.json", JSON.stringify(playable.map(({ id, name, nameZh, icon, tagline, taglineZh, rules, rulesZh, type, tags, minPlayers, options, duel, cat, minutes, find }) =>
  ({ id, name, nameZh, icon, tagline, taglineZh, rules, rulesZh, type, tags: tags ?? [], minPlayers: minPlayers ?? 1, options: options ?? {}, duel: !!duel, cat, minutes, find }))));
const lists = (f) => (fs.existsSync(path.join("data", f)) ? read(f) : []);
fs.writeFileSync("public/shelves.json", JSON.stringify({ categories: lists("categories.json"), tags: lists("tags.json") }));
fs.writeFileSync("data/character-ids.json", JSON.stringify(characters.map((c) => c.id)));
// Chinese text uses each device's own Chinese font; naming them avoids Japanese letter shapes on Windows.
const HAN = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", system-ui';
fs.writeFileSync("public/theme.css", fs.existsSync("data/theme.css") ? fs.readFileSync("data/theme.css", "utf8").replace(/system-ui/g, HAN) : "");
if (from && fs.existsSync(path.join(from, "fonts"))) fs.cpSync(path.join(from, "fonts"), "public/fonts", { recursive: true });
fs.writeFileSync("public/demos.json", fs.existsSync("data/demos.json") ? fs.readFileSync("data/demos.json") : "null");
for (const f of ["characters.js", "stickers.js"]) if (from && fs.existsSync(path.join(from, f))) fs.copyFileSync(path.join(from, f), path.join("public", f));
fs.copyFileSync("node_modules/qrcode-generator/dist/qrcode.js", "public/qrcode.js");
console.log(`${playable.length} of ${games.length} games ready, ${characters.length} characters`);
