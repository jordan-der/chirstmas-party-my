// Reads the rules and the questions aloud on the TV, with the voices already in the browser.
// `script` and `questions` decide what is said, so a secret or an answer can never be read; `createVoice` says it.
const HAN = /\p{Script=Han}/u, WORD = /[A-Za-z][A-Za-z'’]*/g;
const LAST = /[\p{Script=Han}，。！？、；：“”「」…—]/u; // what a Chinese sentence can end with
const words = (t) => t.match(WORD)?.length ?? 0;

/** Games whose question is a puzzle for the eyes: read aloud it would be nonsense, or give the answer away. */
const SILENT = new Set(["pinyin-panic", "sounds-the-same", "jumbled-rojak", "santa-ate-the-vowels", "reverse-gear", "character-puzzle", "add-one-stroke", "emoji-maths", "dialect-duel", "sleigh-gps", "duel-sleigh-gps",
  "duel-say-it-backwards", "duel-colour-trap", "duel-abacus-king", "duel-true-sum", "duel-times-guess", "duel-next-number", "duel-opposite-characters", "duel-typing-race", "duel-typing-tongue", "duel-sleigh-steering", "duel-fatter-ang-pow", "higher-lower-mall", "which-emoji-are-you", "duel-opposite-santa"]);
/** Games where only the first line is a question, and the rest is a puzzle or a long list. */
const FIRST_LINE = new Set(["slang-decoder", "santas-bill", "copy-the-row", "duel-copy-the-row"]);

/** "English\n中文", or both on one line, as [{ lang, text }]. A name in the other language stays inside its sentence. */
export function split(text) {
  const out = [], put = (lang, t) => { t = t.trim(); if (t) out.push({ lang, text: t }); };
  for (const line of String(text ?? "").split("\n")) {
    if (!HAN.test(line)) { put("en", line); continue; }
    const all = [...line], first = all.findIndex((c) => HAN.test(c)), last = all.findLastIndex((c) => LAST.test(c));
    let from = 0, to = all.length;
    const head = all.slice(0, first).join(""), end = head.search(/[\s\d“"'「（(]*$/), lead = head.slice(0, end), tail = all.slice(last + 1).join("");
    if (words(lead) > 1 && (/[.?!:…]$/.test(lead) || words(lead) > 3)) { put("en", lead); from = [...lead].length; }
    if (words(tail) > 1) to = last + 1;
    put("zh", all.slice(from, to).join(""));
    if (to < all.length) put("en", tail);
  }
  return out;
}

/** Text as it should sound: no emoji, gaps as a word, sums as words. Empty when nothing worth saying is left. */
export function spoken(text, lang) {
  const zh = lang === "zh";
  let t = (zh ? text : text.replace(/\p{Script=Han}+/gu, " ")).replace(/\p{Extended_Pictographic}|\p{Emoji_Component}(?<![\d#*])|[⚀-⚅♪❄]/gu, " ").replace(/#\d+/g, "")
    .replace(/[_＿]+/g, zh ? "什么" : " blank ").replace(/(\d)\s*[×x]\s*(?=\S)/g, zh ? "$1 乘 " : "$1 times ")
    .replace(/RM\s?(\d[\d,]*(?:\.\d+)?)/g, zh ? "$1 块" : "$1 ringgit").replace(/\s[+＋]\s/g, zh ? " 加 " : " plus ").replace(/\s[−-]\s/g, zh ? " 减 " : " minus ").replace(/=/g, zh ? " 等于 " : " equals ")
    .replace(/[“”"「」『』*→↔|]/g, " ").replace(/\(old saying\)/i, "").replace(/\s+/g, " ").trim();
  if (zh) t = t.replace(/(?<=\p{Script=Han}) (?=[\p{Script=Han}，。！？])/gu, "");
  else t = t.replace(/\b[A-Z]{4,}\b/g, (w) => (/[AEIOU]/.test(w) ? w[0] + w.slice(1).toLowerCase() : w));
  return /\p{L}/u.test(t) ? t : "";
}

const LINE = { // said once each in a game, when that part of it begins
  "bluff/pick": "Which one is true?\n哪个是真的？", "caption/vote": "Vote for the funniest one!\n投给最好笑的！", "imposter/talk": "Look at your secret word, and give one clue each.\n看你的秘密词，每人说一个提示。",
  "imposter/vote": "Who has a different word? Vote now.\n谁的词不一样？投票吧。", "room/vote": "Who won? Vote now.\n谁赢了？投票吧。",
};
const stop = (t, mark) => (/[.?!。？！…]$/.test(t ?? "") ? t : (t ?? "") + mark);
const revealed = (t) => t.answer != null || t.counts != null || t.bad != null || ["reveal", "boom", "done", "judge", "over", "look"].includes(t.stage);
const QUESTION = ["choice", "guess", "number", "vote", "spot", "bluff", "caption", "timing", "gallery"];

/** The question on screen. Never the choices, except when a vote is only about two things. */
function questions(s) {
  const t = s.tv ?? {}, id = s.game?.id, name = (pid) => s.players?.find((p) => p.id === pid)?.name;
  if (revealed(t) || t.tune) return [];
  const prompt = LINE[`${t.scene}/${t.stage}`];
  if (prompt) return [prompt];
  if (t.scene === "draw" && t.stage === "ready" && name(t.artist)) return [`${name(t.artist)} is drawing!\n轮到 ${name(t.artist)} 画！`];
  if (t.scene === "say") return [t.title, t.text];
  const mine = s.custom?.[id]?.extra?.some((x) => (x.q ?? x.prompt) === t.q); // a question the host typed is always read
  if (!QUESTION.includes(t.scene) || (SILENT.has(id) && !mine)) return [];
  if (FIRST_LINE.has(id) && !mine) { const all = split(t.q).filter((x) => spoken(x.text, x.lang)), en = all.find((x) => x.lang === "en"), zh = all.find((x) => x.lang === "zh"); return [[en?.text, zh?.text].filter(Boolean).join("\n")]; }
  const heard = (o) => split(o).some((x) => String(t.q).toLowerCase().includes(x.text.toLowerCase())); // "Tea or coffee?" already names both
  const two = t.scene === "vote" && !t.nominees && t.options?.length === 2 && !t.options.every(heard) ? t.options.map((o) => split(o)) : null, say = (lang) => two.map((o) => spoken(o.find((x) => x.lang === lang)?.text ?? "", lang));
  const [en, zh] = two ? [say("en"), say("zh")] : [[], []];
  return [t.q, en[0] && en[1] && `${en[0]}, or ${en[1]}?`, zh[0] && zh[1] && `${zh[0]}，还是${zh[1]}？`];
}

/** Everything to say for this state, in order: [{ lang, text, rule? }]. `rule` is the rule being read. */
export function script(s, lang = "both") {
  if (!s || lang === "off" || s.hidden) return [];
  const g = s.game, who = (pid) => s.players?.find((p) => p.id === pid)?.name ?? "";
  let texts = [], out;
  if (s.screen === "intro") {
    const pack = (rules, l) => (rules ?? []).map((text, rule) => ({ lang: l === "en" && !/[A-Za-z]/.test(text) ? "zh" : l, text, rule }));
    out = [...pack(g?.rules, "en"), ...pack(g?.rulesZh, "zh")];
  } else {
    if (s.screen === "signup") texts = [`Next game: ${stop(g?.name, ".")} ${g?.tagline ?? ""}`, g?.nameZh && `下一个游戏：${stop(g.nameZh, "。")}${g.taglineZh ?? ""}`];
    else if (s.screen === "versus" && s.duel) texts = [`${who(s.duel.a)} versus ${who(s.duel.b)}!`, `${who(s.duel.a)} 对 ${who(s.duel.b)}！`];
    else if (s.screen === "ballot") texts = ["What should we play? Vote on your phone.\n玩什么好？用手机投票。"];
    else if (s.screen === "play") texts = questions(s);
    // The names of games and people can be in either language, so those lines are not split.
    out = ["signup", "versus"].includes(s.screen) ? texts.filter(Boolean).map((text, i) => ({ lang: i ? "zh" : "en", text })) : texts.filter(Boolean).flatMap(split);
  }
  out = out.map((x) => ({ ...x, text: spoken(x.text, x.lang) })).filter((x) => x.text);
  // English first, then Chinese. With one language chosen, a line that exists only in the other is still read.
  const en = out.filter((x) => x.lang === "en"), zh = out.filter((x) => x.lang === "zh");
  return lang === "en" ? (en.length ? en : zh) : lang === "zh" ? (zh.length ? zh : en) : [...en, ...zh];
}

const LIKE = { // best first
  en: [/(Jenny|Aria|Ava|Emma).*Natural/i, /Natural.*en-?(US|GB)|Natural.*English/i, /Google US English/i, /Google UK English Female/i, /Zira/i],
  zh: [/Xiaoxiao.*Natural/i, /Xiaoyi.*Natural/i, /Natural/i, /Google 普通话|Google.*(Mandarin|中国大陆)/i, /Huihui|Yaoyao/i],
};
export function chooseVoice(voices, lang, localOnly) {
  const fits = voices.filter((v) => (lang === "zh" ? /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang) : /^en/i.test(v.lang)) && (!localOnly || v.localService));
  const main = fits.filter((v) => (lang === "zh" ? /CN|Hans/i : /US|GB/i).test(v.lang)), pool = main.length ? main : fits;
  for (const like of LIKE[lang]) { const v = pool.find((x) => like.test(`${x.name} ${x.lang}`)); if (v) return v; }
  return pool[0] ?? null;
}

/**
 * The voice of the TV. `update(s)` on every state; it speaks when a new step begins and stops when that step ends.
 * `hold(step, on)` asks the room to stop the clock of that step while the voice reads; `rule(n)` lights up the rule being read.
 */
export function createVoice({ hold = () => {}, quiet = () => {}, rule = () => {}, report = () => {}, synth = globalThis.speechSynthesis, awake = () => navigator.userActivation?.hasBeenActive ?? true } = {}) {
  let s, step, was = false, run = 0, held = null, busy = false, game = null, plain = false, told = "";
  const said = new Set();
  const names = () => { const v = synth?.getVoices() ?? []; return { en: chooseVoice(v, "en")?.name ?? null, zh: chooseVoice(v, "zh")?.name ?? null }; };
  const tell = () => { const n = names(), key = JSON.stringify(n); if (s && key !== told) { told = key; report(n); } };
  synth?.addEventListener?.("voiceschanged", tell);

  const one = (item, id) => new Promise((done) => {
    const set = s.voice ?? {}, voice = chooseVoice(synth.getVoices(), item.lang, plain);
    if (!voice) return done("none");
    const u = createVoice.last = new SpeechSynthesisUtterance(item.text); // kept, or the browser may drop it halfway
    const finish = (why) => { clearTimeout(late); u.onend = u.onerror = u.onstart = null; done(why); };
    // Voices sometimes never report back, so nobody waits longer than the sentence could need.
    const need = 2500 + item.text.length * (item.lang === "zh" ? 420 : 130) / (set.rate ?? 1);
    let late = setTimeout(() => finish("late"), 4000);
    u.voice = voice; u.lang = voice.lang; u.rate = set.rate ?? 1; u.volume = set.volume ?? 1;
    u.onstart = () => { clearTimeout(late); late = setTimeout(() => finish("late"), need); if (id === run && item.rule != null) rule(item.rule); };
    u.onend = () => finish("ok");
    u.onerror = (e) => finish(e.error);
    synth.speak(u);
  });
  function stop() {
    run++;
    if (busy) { synth?.cancel(); quiet(false); rule(null); }
    busy = false;
    if (held != null) { hold(held, false); held = null; }
  }
  async function read(lines, waitForIt) {
    stop();
    if (!lines.length || !synth || !awake()) return;
    const id = run;
    if (!lines.some((x) => chooseVoice(synth.getVoices(), x.lang))) return;
    busy = true; quiet(true);
    if (waitForIt) { held = s.step; hold(held, true); }
    await new Promise((r) => setTimeout(r, 350)); // after the chime
    for (const line of lines) {
      if (id !== run) return;
      let how = await one(line, id);
      if (id !== run) return;
      if (how === "not-allowed") break;
      if (!["ok", "none", "interrupted", "canceled"].includes(how)) {
        synth.cancel();
        // The better voices come over the internet. Without it, the laptop's own voice takes over.
        const own = chooseVoice(synth.getVoices(), line.lang, true);
        if (plain || !own || own === chooseVoice(synth.getVoices(), line.lang)) { if (how === "late") break; } // silent once, silent again: don't keep the players waiting
        else { plain = true; setTimeout(() => (plain = false), 120000).unref?.(); how = await one(line, id); }
      }
    }
    if (id === run) stop();
  }
  return {
    names,
    update(next) {
      s = next; tell();
      const lang = s.voice?.lang ?? "both", stopped = s.paused || s.hidden || lang === "off";
      if (s.game?.id !== game || s.screen === "signup") { game = s.game?.id; said.clear(); }
      if (stopped) { if (!was) stop(); was = true; return; }
      const back = was; was = false;
      if (s.step === step) return void (back && s.screen === "intro" && read(script(s, lang), true));
      const joining = step === undefined; // the page was just opened or refreshed
      step = s.step;
      const lines = s.running ? script(s, lang).filter((x) => s.screen === "intro" || !said.has(x.text)) : [];
      if (s.screen === "play") for (const x of lines) said.add(x.text);
      if (!lines.length || (joining && s.screen !== "intro")) return stop();
      // Only questions with an answer to give, and the rules, are worth stopping the clock for.
      read(lines, s.screen === "intro" || (s.screen === "play" && !!s.tv?.answered && s.tv.scene !== "timing"));
    },
    /** "Read it again", or a greeting to try the voice when no game is on. */
    again() {
      if (!s || s.paused || s.hidden) return;
      const lang = s.voice?.lang ?? "both", lines = s.running ? script(s, lang) : split("Merry Christmas! I will read the games to you.\n圣诞快乐！我来读游戏给大家听。").filter((x) => !["en", "zh"].includes(lang) || x.lang === lang);
      read(lines, s.running && (s.screen === "intro" || (s.screen === "play" && !!s.tv?.answered && s.tv.scene !== "timing")));
    },
    stop,
  };
}
