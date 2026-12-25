// The group games that need rules of their own. Each reuses the TV scenes and phone controllers where it can;
// the scenes `say`, `list`, `gallery`, `royale` and `snatch` are in public/screens-more.js, `stack` and `dodge` in public/pads.js.
import { clean, shuffle } from "./util.js";

const oneOf = (n) => (v) => (Number.isInteger(v) && v >= 0 && v < n ? v : undefined);
const speed = (ms, seconds) => Math.round(500 + 500 * Math.max(0, 1 - ms / (seconds * 1000)));
const amount = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e9 ? v : undefined);
const line = (t) => String(t).split("\n").join(" ");

const CAROLS = { "jingle bells": ["铃儿响叮当", "叮叮当", "圣诞铃声"], "joy to the world": ["普世欢腾", "普天同庆"], "silent night": ["平安夜"], "we wish you a merry christmas": ["圣诞快乐歌", "祝你圣诞快乐", "我们祝你圣诞快乐", "圣诞快乐"],
  "deck the halls": ["装饰大厅", "闪亮的圣诞节"], "o christmas tree": ["圣诞树"], "o come all ye faithful": ["齐来崇拜"], "hark the herald angels sing": ["听啊天使高声唱", "天使歌唱"], "good king wenceslas": ["好国王温瑟拉"], "the first noel": ["圣诞佳音", "第一个圣诞"], "away in a manger": ["马槽圣婴"] };

const GIFTS = [["🩴 Slippers 拖鞋", 3], ["🥭 A box of mangoes 一箱芒果", 7], ["🧦 One sock 一只袜子", 1], ["💍 Gold ring 金戒指", 12], ["🍜 Instant noodles 泡面", 4], ["📱 New phone 新手机", 15], ["🧧 Mystery ang pow 神秘红包", 14], ["🪨 A rock 石头", 0],
  ["🍗 Whole roast chicken 整只烧鸡", 8], ["🧴 Hotel shampoo 酒店洗发水", 2], ["🥮 Last year's mooncake 去年的月饼", 1], ["🎤 Home KTV set 家庭KTV", 11], ["✈️ Trip to Penang 槟城旅行", 13], ["🧻 Toilet paper 厕纸", 5], ["☕ Kopi for a year 一年咖啡", 10], ["🐟 Salted fish 咸鱼", 3],
  ["🧸 Giant teddy 大熊", 6], ["🥥 Coconut 椰子", 2], ["🍍 Pineapple tarts 黄梨饼", 9], ["🔋 Old battery 旧电池", 0], ["🛵 A scooter 小摩托", 16], ["🧂 Salt 盐", 1], ["🎧 Headphones 耳机", 9], ["🦐 Prawn crackers 虾饼", 5], ["🧹 Broom 扫把", 2], ["💡 Fairy lights 彩灯", 4], ["🍾 Fancy juice 高级果汁", 7], ["🎟️ Durian buffet 榴莲自助餐", 12], ["🩲 Red underwear 红内裤", 6], ["🐔 A live chicken 活鸡", 8]];

/** Everyone types a number; the closest score. Used by the price, jar and "how many said yes" games. */
async function closest(g, head, { q, unit = "", answer, noOver = false, seconds, who }) {
  const tv = { ...head, scene: "number", q, unit, noOver };
  const got = await g.ask({ tv, who, seconds, phone: () => ({ ui: "number", q, unit, noOver }), check: amount });
  const order = [...got].map(([pid, a]) => ({ pid, v: a.v, off: Math.abs(a.v - answer), bust: noOver && a.v > answer })).sort((a, b) => a.bust - b.bust || a.off - b.off);
  const good = order.filter((o) => !o.bust);
  for (const o of good) g.add(o.pid, Math.round(1000 * (1 - good.findIndex((x) => x.off === o.off) / good.length)));
  await g.show({ ...tv, answer, picks: order.map((o) => ({ pid: o.pid, text: String(o.v), bust: o.bust })) }, 8, (pid) => ({ ui: "verdict", good: good[0]?.off === order.find((o) => o.pid === pid)?.off && !!good.length, text: `${answer} ${line(unit)}` }));
}

/** Everyone draws at once. `task(pid)` gives { word, tip }. Returns Map pid -> strokes. */
async function drawAll(g, tv, seconds, task, oneLine = false) {
  const art = new Map(g.phones.map((pid) => [pid, []]));
  await g.stream({ tv: { ...tv, scene: "say" }, seconds, noPause: false,
    phone: (pid, inGame) => (inGame && art.has(pid) ? { ui: "draw", ...task(pid), one: oneLine, strokes: art.get(pid) } : { ui: "look" }),
    onAct: (pid, v) => {
      const mine = art.get(pid);
      if (!mine) return;
      if (v?.clear) mine.length = 0;
      else if (Array.isArray(v?.line) && v.line.length <= 200 && v.line.every(Number.isFinite) && mine.length < 900) {
        const last = mine.at(-1), c = Math.trunc(v.c) || 0, w = v.w === 2 ? 2 : 1, pts = v.line.map((n) => Math.round(Math.min(1000, Math.max(0, n))));
        // A pen that has not been lifted carries on where it was: keep it as one line.
        if (last && last.c === c && last.w === w && last.line.length < 400 && last.line.at(-2) === pts[0] && last.line.at(-1) === pts[1]) last.line.push(...pts.slice(2));
        else mine.push({ line: pts, c, w });
      }
    } });
  return art;
}

/** Guests vote for one of a few drawings. `authors[k]` lists who made drawing k. */
async function gallery(g, head, art, authors, q) {
  const options = art.map((_, k) => "ABCDEFGH"[k]), tv = { ...head, scene: "gallery", q, art, options };
  const own = (pid) => authors.flatMap((a, k) => (a.includes(pid) ? [k] : []));
  const got = await g.ask({ tv, seconds: 20, phone: (pid) => ({ ui: "buttons", q, options, off: own(pid) }), check: (v, pid) => { const k = oneOf(art.length)(v); return own(pid).includes(k) ? undefined : k; } });
  const counts = art.map((_, k) => [...got.values()].filter((a) => a.v === k).length), best = Math.max(...counts), winners = counts.flatMap((c, k) => (c && c === best ? [k] : []));
  authors.forEach((a, k) => a.forEach((pid) => g.add(pid, Math.round(1000 * counts[k] / Math.max(1, got.size)))));
  await g.show({ ...tv, counts, authors, winners }, 7);
}

export const EXTRA_TYPES = {
  /** content: { tune: "E4:1 E4:1 ...", answers }. The TV plays the tune over and over. */
  async tune(g) {
    const seconds = g.opt("seconds", 30), items = g.content(g.opt("rounds", 4)), q = "🎵 Which song is this?\n这是什么歌？";
    const title = (c) => [c.answers[0].replace(/(^| )[a-z]/g, (x) => x.toUpperCase()), CAROLS[c.answers[0].toLowerCase()]?.[0]].filter(Boolean).join("\n");
    for (const [i, item] of items.entries()) {
      const head = { scene: "guess", q, hints: [], round: i + 1, rounds: items.length };
      const answer = title(item), options = shuffle([answer, ...shuffle(g.def.content.filter((c) => c !== item).map(title)).filter((t) => t !== answer).slice(0, 3)]);
      const all = await g.ask({ tv: { ...head, tune: item.tune, options }, seconds, phone: () => ({ ui: "buttons", q, options }), check: oneOf(options.length) });
      const got = new Map([...all].filter(([, a]) => options[a.v] === answer));
      for (const [pid, a] of got) g.add(pid, speed(a.ms, seconds));
      await g.show({ ...head, answer, picks: [...got].map(([pid, a]) => ({ pid, text: (a.ms / 1000).toFixed(1) + "s" })) }, 6, (pid) => ({ ui: "verdict", good: got.has(pid), text: answer }));
    }
  },

  /** content: secrets, "English\n中文". One person's phone shows a secret; they act, pose or hum it, and everyone else picks from four on their phones. */
  async act(g) {
    const rounds = g.opt("rounds", 5), seconds = g.opt("seconds", 30), line_ = shuffle([...g.phones]), all = g.def.content, items = g.content(rounds);
    for (const [i, word] of items.entries()) {
      const star = Array.from({ length: line_.length }, (_, k) => line_[(i + k) % line_.length]).find((p) => g.players.includes(p));
      if (!star) return;
      const name = g.name(star), head = { round: i + 1, rounds: items.length }, secret = { ui: "secret", label: "Only you can see this\n只有你看得到", text: word };
      const options = shuffle([word, ...shuffle(all.filter((w) => w !== word)).slice(0, 3)]), answer = options.indexOf(word);
      await g.show({ ...head, scene: "say", pids: [star], title: `${name} is on!\n轮到 ${name}！`, text: "Get ready, and watch closely\n准备好，看清楚" }, 6, (pid) => (pid === star ? secret : { ui: "look" }));
      const tv = { ...head, scene: "choice", q: `What is ${name} doing?\n${name} 在演什么？`, options };
      const got = await g.ask({ tv, who: g.phones.filter((p) => p !== star), seconds, rest: () => secret, phone: () => ({ ui: "buttons", q: tv.q, options }), check: oneOf(options.length) });
      const right = [...got].filter(([, a]) => a.v === answer);
      for (const [pid, a] of right) g.add(pid, speed(a.ms, seconds));
      if (right.length) g.add(star, 400 + Math.round(600 * right.length / Math.max(1, got.size)));
      await g.show({ ...tv, answer, picks: [...got].map(([pid, a]) => ({ pid, v: a.v })) }, 6, (pid) => ({ ui: "verdict", good: pid === star ? right.length > 0 : got.get(pid)?.v === answer, text: word }));
    }
  },

  /** Somebody in the room knows the number and types it in secret. options: by ("host" or each player in turn), unit, noOver, ask, guess. */
  async known(g) {
    const rounds = g.opt("rounds", 4), unit = g.opt("unit", ""), hostId = g.room.s.hostId, line_ = shuffle([...g.phones]);
    for (let i = 0; i < rounds; i++) {
      const pid = g.opt("by") === "host" && hostId && g.room.online(hostId) ? hostId : line_[i % line_.length];
      const head = { round: i + 1, rounds }, title = g.opt("ask", "Show everyone one thing you bought\n拿出一样你买的东西给大家看");
      const got = await g.ask({ tv: { ...head, scene: "say", pids: [pid], title, text: `${g.name(pid)} types the answer in secret\n${g.name(pid)} 偷偷输入答案` }, who: [pid], crowd: true, seconds: 90,
        phone: () => ({ ui: "number", q: g.opt("secret", "What did it cost? Keep it secret\n多少钱？别让人看到"), unit }), check: amount });
      if (!got.has(pid)) continue;
      await closest(g, head, { q: g.opt("guess", "What did it cost?\n猜猜多少钱？"), unit, answer: got.get(pid).v, noOver: g.opt("noOver", false), seconds: g.opt("seconds", 25), who: g.phones.filter((p) => p !== pid) });
    }
  },

  /** content: { q }, a yes or no question. Then everyone guesses how many said yes. */
  async headcount(g) {
    const items = g.content(g.opt("rounds", 5)), options = ["Yes\n有", "No\n没有"];
    for (const [i, item] of items.entries()) {
      const head = { round: i + 1, rounds: items.length };
      const said = await g.ask({ tv: { ...head, scene: "say", title: item.q, text: "Answer honestly. Nobody will see it.\n老实回答，没有人会看到。" }, seconds: g.opt("seconds", 20), phone: () => ({ ui: "buttons", q: item.q, options }), check: oneOf(2) });
      if (!said.size) continue;
      const yes = [...said.values()].filter((a) => a.v === 0).length;
      await closest(g, head, { q: `${item.q}\n${said.size} answered. How many said yes? ${said.size} 个人回答，几个说“有”？`, unit: "人", answer: yes, seconds: 20 });
    }
  },

  /** The stacking happens on each phone; phones report their height. */
  async stack(g) {
    const seconds = g.opt("seconds", 45), best = new Map(g.phones.map((pid) => [pid, 0])), at = new Map(), head = { scene: "race", runner: "🎁", goal: 20, gesture: "stack" };
    await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: "Tap to drop each present\n点一下，放下礼物" }));
    await g.stream({ tv: { ...head, stage: "go", progress: {} }, seconds, phone: (pid, inGame) => (inGame ? { ui: "stack" } : { ui: "look" }),
      onAct: (pid, v) => { if (!best.has(pid) || Date.now() - (at.get(pid) ?? 0) < 150) return; at.set(pid, Date.now()); if (v === best.get(pid) + 1) best.set(pid, v); },
      tick: (live) => { live.tv.progress = Object.fromEntries(best); g.tv({ t: "progress", progress: live.tv.progress }); } });
    for (const [pid, n] of best) g.add(pid, n);
    g.unit = "presents";
    await g.show({ ...head, stage: "done", progress: Object.fromEntries(best) }, 5);
  },

  /** Flying happens on each phone. A phone says it is still flying once a second, and "out" when it crashes. */
  async dodge(g) {
    const seconds = g.opt("seconds", 90), secs = new Map(g.phones.map((pid) => [pid, 0])), alive = new Set(g.phones), head = { scene: "race", runner: "🛷", goal: seconds, gesture: "steer" };
    await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: "Hold left or right to steer\n按住左或右来控制雪橇" }));
    const t0 = Date.now(), beat = new Map([...alive].map((pid) => [pid, t0 + 3000])), many = alive.size > 1;
    await g.stream({ tv: { ...head, stage: "go", progress: {} }, seconds, phone: (pid, inGame) => (!inGame ? { ui: "look" } : alive.has(pid) ? { ui: "dodge" } : { ui: "calm", text: "You hit something! Watch the others\n你撞到了！看别人飞" }),
      onAct: (pid, v) => { if (!alive.has(pid)) return; beat.set(pid, Date.now()); if (v === "out") { alive.delete(pid); g.sync(); } },
      tick: (live) => {
        const now = Date.now();
        for (const pid of alive) { secs.set(pid, (now - t0) / 1000); if (now - beat.get(pid) > 5000 || !g.players.includes(pid)) { alive.delete(pid); g.sync(); } }
        live.tv.progress = Object.fromEntries([...secs].map(([p, s]) => [p, Math.round(s * 10) / 10])); g.tv({ t: "progress", progress: live.tv.progress });
        if (alive.size < (many ? 2 : 1)) live.finish();
      } });
    for (const [pid, s] of secs) g.add(pid, Math.round(s * 10) + (alive.has(pid) ? 10 : 0));
    g.unit = "points";
    await g.show({ ...head, stage: "done", progress: Object.fromEntries(secs) }, 5);
  },

  /** Everyone draws the same word, then the drawings meet in pairs. */
  async doodle(g) {
    const items = g.content(g.opt("rounds", 2));
    for (const [i, word] of items.entries()) {
      const head = { round: i + 1, rounds: items.length };
      const art = await drawAll(g, { ...head, title: word, text: "Everyone draws this on their phone\n大家在手机上画这个" }, g.opt("seconds", 40), () => ({ word: line(word) }));
      const done = shuffle([...art].filter(([, s]) => s.length));
      if (done.length === 1) g.add(done[0][0], 500);
      const size = Math.max(2, Math.ceil(done.length / 6)), groups = [];
      for (let k = 0; k < done.length; k += size) groups.push(done.slice(k, k + size));
      if (groups.length > 1 && groups.at(-1).length === 1) groups.at(-2).push(...groups.pop());
      for (const group of groups) if (group.length > 1) await gallery(g, head, group.map(([, s]) => [s]), group.map(([pid]) => [pid]), `${word}\nWhich is better? 哪个画得好？`);
    }
  },

  /** Three people draw one snowman without seeing each other's part. Always at least two snowmen, so there is something to vote on. */
  async franken(g) {
    const PARTS = [["The head\n头", "Neck at the bottom, in the middle\n脖子在下面正中间"], ["The body\n身体", "Neck at the top, waist at the bottom\n上面接脖子，下面接脚"], ["The legs\n脚", "Waist at the top, in the middle\n上面正中间接身体"]];
    for (let i = 0, rounds = g.opt("rounds", 1); i < rounds; i++) {
      const people = shuffle([...g.phones]), n = Math.max(2, Math.min(7, Math.ceil(people.length / 3))), spot = new Map(people.map((pid, k) => [pid, [k % n, Math.floor(k / n) % 3]]));
      const head = { round: i + 1, rounds };
      const art = await drawAll(g, { ...head, title: "Draw your part of a snowman!\n画雪人的一部分！", text: "Check your phone: head, body or legs?\n看手机：你画头、身体还是脚？" }, g.opt("seconds", 45), (pid) => { const [word, tip] = PARTS[spot.get(pid)[1]]; return { word: line(word), tip }; });
      const men = Array.from({ length: n }, () => [[], [], []]), authors = men.map(() => []);
      for (const [pid, [k, part]] of spot) { men[k][part].push(...art.get(pid)); authors[k].push(pid); }
      await gallery(g, head, men, authors, "Which snowman is the best?\n哪个雪人最棒？");
    }
  },

  /** content: { items, more }. One of the items disappears; the wrong choices come from `more`, things of the same kind that were never there, so only memory helps. */
  async memory(g) {
    const items = g.content(g.opt("rounds", 5)), all = [...new Set((g.def.content ?? []).flatMap((c) => c.items))], seconds = g.opt("seconds", 12);
    for (const [i, item] of items.entries()) {
      const head = { round: i + 1, rounds: items.length }, list = shuffle([...item.items]), gone = list[Math.floor(Math.random() * list.length)];
      await g.show({ ...head, scene: "say", big: list, title: "Remember these!\n记住这些！" }, Math.max(4, 9 - i));
      const options = shuffle([gone, ...shuffle(item.more ?? all.filter((x) => !list.includes(x))).slice(0, 3)]), answer = options.indexOf(gone);
      const tv = { ...head, scene: "choice", q: `Which one is gone? 少了哪一样？\n${shuffle(list.filter((x) => x !== gone)).join(" ")}`, options };
      const got = await g.ask({ tv, seconds, phone: () => ({ ui: "buttons", q: "Which one is gone?\n少了哪一样？", options }), check: oneOf(options.length) });
      for (const [pid, a] of got) if (a.v === answer) g.add(pid, speed(a.ms, seconds));
      await g.show({ ...tv, answer, picks: [...got].map(([pid, a]) => ({ pid, v: a.v })) }, 5, (pid) => ({ ui: "verdict", good: got.get(pid)?.v === answer, text: gone }));
    }
  },

  /** content: { q }. Letters go up without names; four people could have written each one. */
  async letters(g) {
    const items = g.content(g.opt("rounds", 1));
    for (const item of items) {
      const wrote = await g.ask({ tv: { scene: "say", title: item.q, text: "Write to Santa on your phone\n用手机写给圣诞老人" }, seconds: g.opt("seconds", 45), phone: () => ({ ui: "text", q: item.q, max: 80, label: "Your name stays hidden\n不会显示你的名字" }), check: (v) => clean(v, 80) || undefined });
      const letters = shuffle([...wrote]).slice(0, g.opt("letters", 6));
      for (const [k, [author, a]] of letters.entries()) {
        const maybe = shuffle([author, ...shuffle(g.players.filter((p) => p !== author)).slice(0, 3)]), answer = maybe.indexOf(author), options = maybe.map((p) => g.name(p));
        const tv = { scene: "choice", q: `💌 “${a.v}”`, options, nominees: maybe, round: k + 1, rounds: letters.length };
        const got = await g.ask({ tv, who: g.phones.filter((p) => p !== author), seconds: 18, phone: () => ({ ui: "buttons", q: "Who wrote this?\n这是谁写的？", options, nominees: maybe }), check: oneOf(maybe.length) });
        for (const [pid, x] of got) if (x.v === answer) g.add(pid, 1000); else g.add(author, 200);
        await g.show({ ...tv, answer, picks: [...got].map(([pid, x]) => ({ pid, v: x.v })) }, 6, (pid) => ({ ui: "verdict", good: pid === author || got.get(pid)?.v === answer, text: `It was ${g.name(author)}\n是 ${g.name(author)}` }));
      }
    }
  },

  /** Two true things and a lie from everyone, then up to `rounds` people on the TV. */
  async truths(g) {
    const ASK = [["Something true about you", "关于你的一件真事"], ["Another true thing", "另一件真事"], ["Now a lie people will believe", "现在编一个大家会信的谎话"]], mine = new Map(g.phones.map((pid) => [pid, []]));
    for (const [k, [en, zh]] of ASK.entries()) {
      const got = await g.ask({ tv: { scene: "say", title: `${en}\n${zh}`, text: `${k + 1} / 3` }, seconds: g.opt("seconds", 60), phone: () => ({ ui: "text", q: `${en}\n${zh}`, max: 60, label: `${k + 1} / 3` }), check: (v) => clean(v, 60) || undefined });
      for (const [pid, a] of got) mine.get(pid)?.push(a.v);
    }
    const ready = shuffle([...mine].filter(([pid, l]) => l.length === 3 && g.players.includes(pid))).slice(0, g.opt("rounds", 5));
    for (const [i, [pid, list]] of ready.entries()) {
      const order = shuffle([0, 1, 2]), options = order.map((k) => list[k]), answer = order.indexOf(2), name = g.name(pid);
      const tv = { scene: "choice", q: `Which one is ${name}'s lie?\n哪一个是 ${name} 的谎话？`, options, round: i + 1, rounds: ready.length };
      const got = await g.ask({ tv, who: g.phones.filter((p) => p !== pid), seconds: 25, phone: () => ({ ui: "buttons", q: tv.q, options }), check: oneOf(3) });
      for (const [p, a] of got) if (a.v === answer) g.add(p, 1000); else g.add(pid, 200);
      await g.show({ ...tv, answer, picks: [...got].map(([p, a]) => ({ pid: p, v: a.v })) }, 7, (p) => ({ ui: "verdict", good: p === pid || got.get(p)?.v === answer, text: `The lie: ${options[answer]}\n谎话：${options[answer]}` }));
    }
  },

  /** Everyone picks a target or ducks; all throws land at once. One life a turn at most, and no ducking twice in a row. */
  async royale(g) {
    const people = shuffle([...g.phones]), lives = new Map(people.map((pid) => [pid, 3])), ducked = new Set();
    const alive = () => people.filter((pid) => lives.get(pid) > 0 && g.players.includes(pid));
    for (let turn = 1; turn <= 10 && alive().length > 1; turn++) {
      const up = alive(), duck = up.length, options = [...up.map((pid) => g.name(pid)), "Duck! 躲开"], nominees = [...up, null], head = { scene: "royale", order: people, round: turn, rounds: 10 };
      const off = (pid) => [up.indexOf(pid), ...(ducked.has(pid) ? [duck] : [])];
      const got = await g.ask({ tv: { ...head, stage: "pick", lives: Object.fromEntries(lives) }, who: up, seconds: g.opt("seconds", 12) > 30 ? 12 : g.opt("seconds", 12),
        phone: (pid) => ({ ui: "buttons", q: "Throw at someone, or duck\n丢谁？还是躲开？", options, nominees, off: off(pid) }), rest: () => ({ ui: "calm", text: "You're a snowman now. Cheer!\n你变成雪人了，给大家加油！" }), check: (v, pid) => { const k = oneOf(options.length)(v); return off(pid).includes(k) ? undefined : k; } });
      const hiding = new Set([...got].filter(([, a]) => a.v === duck).map(([pid]) => pid)), throws = [...got].filter(([, a]) => a.v !== duck).map(([from, a]) => ({ from, to: up[a.v], hit: !hiding.has(up[a.v]) }));
      ducked.clear(); for (const pid of hiding) ducked.add(pid);
      const hit = new Set(throws.filter((t) => t.hit).map((t) => t.to));
      for (const pid of hit) lives.set(pid, lives.get(pid) - 1);
      for (const t of throws) if (t.hit) g.add(t.from, 10);
      for (const pid of alive()) g.add(pid, 1000);
      await g.show({ ...head, stage: "reveal", lives: Object.fromEntries(lives), throws, ducked: [...hiding] }, 5, (pid) => (up.includes(pid) ? { ui: "verdict", good: !hit.has(pid), text: hiding.has(pid) ? "You ducked\n你躲开了" : hit.has(pid) ? "You got hit!\n你被打中了！" : "Nobody hit you\n没人打中你" } : { ui: "look" }));
    }
    for (const pid of alive()) g.add(pid, 500);
  },

  /** content: { q }, a mission. A few minutes to do it, then the other person confirms. */
  async mission(g) {
    const people = [...g.phones], items = g.content(Math.min(people.length, g.def.content.length)), task = new Map(people.map((pid, k) => [pid, items[k % items.length].q])), secret = (pid) => ({ ui: "secret", label: "Your secret mission\n你的秘密任务", text: task.get(pid) ?? "" });
    await g.show({ scene: "say", title: "Everyone has a secret mission\n每个人都有秘密任务", text: "Do it before time runs out, and don't get noticed\n时间到之前偷偷完成，别被发现", pids: people }, g.opt("seconds", 180), secret);
    const options = [...people.map((pid) => g.name(pid)), "I didn't manage 没完成"], nominees = [...people, null], none = people.length;
    const claims = await g.ask({ tv: { scene: "say", title: "Did you do it?\n完成了吗？", text: "Pick the person who can confirm it\n选一个可以作证的人" }, who: people, seconds: 40, phone: (pid) => ({ ui: "buttons", q: `${task.get(pid)}\nWho did you do it with? 跟谁完成的？`, options, nominees, off: [people.indexOf(pid)] }), check: (v, pid) => { const k = oneOf(options.length)(v); return k === people.indexOf(pid) ? undefined : k; } });
    let open = [...claims].filter(([, a]) => a.v !== none).map(([pid, a]) => ({ pid, by: people[a.v] }));
    const done = new Set();
    // Someone named by several people answers for them one at a time.
    for (let k = 0; k < 4 && open.length; k++) {
      const now = new Map(open.map((c) => [c.by, c]));
      const got = await g.ask({ tv: { scene: "say", title: "Is it true?\n是真的吗？", text: "Witnesses, check your phones\n证人请看手机", pids: [...now.keys()] }, who: [...now.keys()], seconds: 25, phone: (pid) => ({ ui: "buttons", q: `${g.name(now.get(pid).pid)}: ${task.get(now.get(pid).pid)}`, options: ["Yes, it happened\n是真的", "No way\n没有"] }), check: oneOf(2) });
      for (const [by, a] of got) if (a.v === 0) done.add(now.get(by).pid);
      open = open.filter((c) => now.get(c.by) !== c);
    }
    for (const pid of done) g.add(pid, 1000);
    await g.show({ scene: "list", stage: "reveal", title: "The secret missions\n秘密任务", rows: people.map((pid) => ({ pid, text: line(task.get(pid)), good: done.has(pid) })).sort((a, b) => b.good - a.good) }, 14, (pid) => ({ ui: "verdict", good: done.has(pid), text: done.has(pid) ? "Mission done!\n任务完成！" : "Not confirmed\n没有人作证" }));
  },

  /** On your turn, open a new present or take one that is open. Whoever loses theirs opens a new one. */
  async snatch(g) {
    const order = shuffle([...g.phones]), pile = shuffle([...GIFTS]), has = new Map(), fresh = () => pile.pop() ?? ["🎁 Mystery box 神秘盒", 5];
    const view = () => Object.fromEntries([...has].map(([pid, x]) => [pid, x[0]]));
    for (const [i, pid] of order.entries()) {
      if (!g.players.includes(pid)) continue;
      const others = [...has.keys()], options = ["🎁 Open a new one 拆新的", ...others.map((p) => `${has.get(p)[0]} (${g.name(p)})`)], nominees = [null, ...others], head = { scene: "snatch", order, turn: pid, round: i + 1, rounds: order.length };
      const got = others.length ? await g.ask({ tv: { ...head, stage: "turn", has: view() }, who: [pid], seconds: g.opt("seconds", 12), phone: () => ({ ui: "buttons", q: "Open a new present, or take one?\n拆新的，还是抢别人的？", options, nominees }), check: oneOf(options.length) }) : new Map();
      const from = nominees[got.get(pid)?.v ?? 0];
      if (from) { has.set(pid, has.get(from)); has.set(from, fresh()); } else has.set(pid, fresh());
      await g.show({ ...head, stage: "look", has: view(), from }, from ? 4 : 3);
    }
    for (const [pid, x] of has) g.add(pid, x[1]);
    await g.show({ scene: "snatch", stage: "reveal", order: [...has.keys()].sort((a, b) => has.get(b)[1] - has.get(a)[1]), has: view(), worth: Object.fromEntries([...has].map(([pid, x]) => [pid, x[1]])) }, 12, (pid) => ({ ui: "verdict", good: (has.get(pid)?.[1] ?? 0) >= 9, text: has.has(pid) ? `${has.get(pid)[0]}: ${has.get(pid)[1]}` : "" }));
  },
};
