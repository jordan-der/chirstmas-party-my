import { WILD } from "./cards.js";
import { DUEL_TYPES } from "./duels.js";
import { EXTRA_TYPES } from "./extra.js";
import { clean, matches, shuffle } from "./util.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** The first answer, with the first Chinese one under it. */
const HAN = /\p{Script=Han}/u;
const both = (answers) => { const zh = answers.find((a) => HAN.test(a)); return zh && !HAN.test(answers[0]) ? `${answers[0]}\n${zh}` : answers[0]; };
const speed = (ms, seconds) => Math.round(500 + 500 * Math.max(0, 1 - ms / (seconds * 1000)));
const oneOf = (n) => (v) => (Number.isInteger(v) && v >= 0 && v < n ? v : undefined);

/** Lines for the reveal screen: who did what. */
const lines = (g, got, f) => [...got].map(([pid, a]) => ({ pid, ...f(a, pid) }));

export const TYPES = {
  ...DUEL_TYPES,
  ...EXTRA_TYPES,

  async choice(g) {
    const seconds = g.opt("seconds", 15);
    const items = g.content(g.opt("rounds", 6));
    for (const [i, item] of items.entries()) {
      const order = item.options.map((_, k) => k);
      if (g.opt("shuffle", !item.options.every((o) => /\d/.test(o)))) shuffle(order); // numbered choices stay in order
      const options = order.map((k) => item.options[k]);
      const answer = order.indexOf(item.answer);
      const head = { scene: "choice", q: item.q, options, round: i + 1, rounds: items.length };
      const got = await g.ask({ tv: head, seconds, phone: () => ({ ui: "buttons", q: item.q, options }), check: oneOf(options.length) });
      for (const [pid, a] of got) if (a.v === answer) g.add(pid, speed(a.ms, seconds));
      await g.show({ ...head, answer, note: item.note, picks: lines(g, got, (a) => ({ v: a.v })) }, 6,
        (pid) => ({ ui: "verdict", good: got.get(pid)?.v === answer, text: options[answer] }));
    }
  },

  async guess(g) {
    const seconds = g.opt("seconds", 30);
    const items = g.content(g.opt("rounds", 5));
    for (const [i, item] of items.entries()) {
      const hints = item.hints ?? [];
      const head = { scene: "guess", q: item.prompt, round: i + 1, rounds: items.length };
      // Hints open evenly through the round; the TV times them itself.
      const got = await g.ask({ tv: { ...head, hints }, seconds, phone: () => ({ ui: "text", q: item.prompt, max: 40, retry: true }),
        check: (v) => (matches(v, item.answers) ? clean(v, 40) : undefined) });
      for (const [pid, a] of got) g.add(pid, speed(a.ms, seconds));
      await g.show({ ...head, hints, answer: both(item.answers), picks: lines(g, got, (a) => ({ text: (a.ms / 1000).toFixed(1) + "s" })) }, 6,
        (pid) => ({ ui: "verdict", good: got.has(pid), text: both(item.answers) }));
    }
  },

  async number(g) {
    const items = g.content(g.opt("rounds", 4));
    const noOver = g.opt("noOver", false);
    for (const [i, item] of items.entries()) {
      const head = { scene: "number", q: item.q, unit: item.unit ?? "", noOver, round: i + 1, rounds: items.length };
      const got = await g.ask({ tv: head, seconds: g.opt("seconds", 20), phone: () => ({ ui: "number", q: item.q, unit: item.unit ?? "", noOver }),
        check: (v) => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 1e12 ? v : undefined) });
      const order = [...got].map(([pid, a]) => ({ pid, v: a.v, off: Math.abs(a.v - item.answer), bust: noOver && a.v > item.answer }))
        .sort((a, b) => a.bust - b.bust || a.off - b.off);
      const good = order.filter((o) => !o.bust);
      for (const o of good) g.add(o.pid, Math.round(1000 * (1 - good.findIndex((x) => x.off === o.off) / Math.max(1, good.length))));
      await g.show({ ...head, answer: item.answer, picks: order.map((o) => ({ pid: o.pid, text: String(o.v), bust: o.bust })) }, 8,
        (pid) => ({ ui: "verdict", good: good[0]?.off === order.find((o) => o.pid === pid)?.off && !!good.length, text: `${item.answer} ${item.unit ?? ""}` }));
    }
  },

  async bluff(g) {
    const items = g.content(g.opt("rounds", 3));
    const shown = g.opt("shown", 5);
    for (const [i, item] of items.entries()) {
      const head = { scene: "bluff", q: item.q, round: i + 1, rounds: items.length };
      const truths = [...item.truth.split("\n"), ...(item.truthAlt ? [item.truthAlt].flat() : [])];
      const lies = await g.ask({ tv: { ...head, stage: "write" }, seconds: g.opt("seconds", 45), phone: () => ({ ui: "text", q: item.q, max: 40, label: "编一个假答案骗大家 Write a lie people will believe" }),
        check: (v, pid) => {
          const t = clean(v, 40);
          if (!t) return undefined;
          if (matches(t, truths)) { g.tell(pid, { t: "toast", text: "这是真的答案！编一个假的 That's the real answer! Write a lie." }); return undefined; }
          return t;
        } });
      const byText = new Map();
      for (const [pid, a] of lies) { const k = a.v.toLowerCase(); (byText.get(k) ?? byText.set(k, { text: a.v, by: [] }).get(k)).by.push(pid); }
      const cards = shuffle([...shuffle([...byText.values()]).slice(0, shown), { text: item.truth, by: null }]);
      const options = cards.map((c) => c.text);
      const picks = await g.ask({ tv: { ...head, stage: "pick", options }, seconds: 25,
        phone: (pid) => ({ ui: "buttons", q: "哪个是真的？ Which one is true?", options, off: cards.flatMap((c, k) => (c.by?.includes(pid) ? [k] : [])) }),
        check: (v, pid) => { const k = oneOf(cards.length)(v); return k === undefined || cards[k].by?.includes(pid) ? undefined : k; } });
      const truth = cards.findIndex((c) => !c.by);
      for (const [pid, a] of picks) {
        if (a.v === truth) g.add(pid, 1000);
        else for (const liar of cards[a.v].by) g.add(liar, 500);
      }
      await g.show({ ...head, stage: "reveal", options, answer: truth, truthAlt: item.truthAlt, authors: cards.map((c) => c.by), picks: lines(g, picks, (a) => ({ v: a.v })) }, 5 + 2 * cards.length,
        (pid) => ({ ui: "verdict", good: picks.get(pid)?.v === truth, text: item.truth }));
    }
  },

  async draw(g) {
    const seconds = g.opt("seconds", 60);
    const artists = shuffle([...g.phones]).slice(0, Math.max(1, Math.min(g.opt("rounds", 4), g.phones.length)));
    const items = g.content(artists.length);
    for (const [i, artist] of artists.entries()) {
      if (!g.players.includes(artist)) continue;
      const item = items[i % items.length];
      const word = item.word ?? item;
      const right = new Map(), tried = new Set();
      const strokes = [];
      // Guessers pick from a few words, one try each, so nobody has to type.
      const others = shuffle(g.def.content.map((c) => c.word ?? c).filter((w) => w !== word));
      const options = shuffle([word, ...others.slice(0, g.opt("choices", 6) - 1)]);
      const head = { scene: "draw", artist, round: i + 1, rounds: artists.length };
      await g.show({ ...head, stage: "ready" }, 4, (pid) => (pid === artist ? { ui: "secret", label: "准备画 Get ready to draw", text: word } : { ui: "look" }));
      await g.stream({
        tv: { ...head, stage: "draw", strokes, right: [], letters: "?" }, seconds, noPause: false,
        phone: (pid, inGame) => (!inGame ? { ui: "look" } : pid === artist ? { ui: "draw", word, strokes, one: g.opt("oneLine", false) } : right.has(pid) || tried.has(pid) ? { ui: "sent" } : { ui: "buttons", q: "What is it? One try!\n画的是什么？只能猜一次", options }),
        onAct: (pid, v, live) => {
          if (pid === artist) {
            if (v?.clear && !g.opt("oneLine", false)) { strokes.length = 0; g.tv({ t: "clear" }); }
            else if (Array.isArray(v?.line) && v.line.length <= 200 && v.line.every(Number.isFinite) && strokes.length < 3000) {
              const stroke = { line: v.line, c: Math.trunc(v.c) || 0, w: v.w === 2 ? 2 : 1 };
              strokes.push(stroke); g.tv({ t: "stroke", stroke });
            }
            return;
          }
          if (right.has(pid) || tried.has(pid) || !options[v]) return;
          if (options[v] === word) right.set(pid, Date.now() - live.startedAt); else tried.add(pid);
          live.tv.right = [...right.keys()];
          g.sync();
          if (g.present().every((p) => p === artist || right.has(p) || tried.has(p))) setTimeout(live.finish, 700);
        },
      });
      for (const [pid, ms] of right) g.add(pid, speed(ms, seconds));
      if (right.size) g.add(artist, 400 + Math.round(600 * right.size / Math.max(1, g.phones.length - 1)));
      await g.show({ ...head, stage: "reveal", strokes, answer: word, right: [...right.keys()] }, 6,
        (pid) => ({ ui: "verdict", good: pid === artist ? right.size > 0 : right.has(pid), text: word }));
    }
  },

  async vote(g) {
    const items = g.content(g.opt("rounds", 5));
    const minority = g.opt("win", "majority") === "minority";
    for (const [i, item] of items.entries()) {
      const people = !item.options;
      const nominees = people ? shuffle([...g.players]).slice(0, 4) : null;
      const options = people ? nominees.map((pid) => g.name(pid)) : item.options;
      const head = { scene: "vote", q: item.q, options, nominees, minority, round: i + 1, rounds: items.length };
      const got = await g.ask({ tv: head, seconds: g.opt("seconds", 15), clock: true, phone: () => ({ ui: "buttons", q: item.q, options, nominees }), check: oneOf(options.length) });
      const counts = options.map((_, k) => [...got.values()].filter((a) => a.v === k).length);
      const used = counts.filter((c) => c > 0);
      const target = used.length ? (minority ? Math.min(...used) : Math.max(...used)) : -1;
      const winners = counts.flatMap((c, k) => (c === target && c > 0 ? [k] : []));
      for (const [pid, a] of got) if (winners.includes(a.v)) g.add(pid, 1000);
      await g.show({ ...head, counts, winners, picks: lines(g, got, (a) => ({ v: a.v })) }, 7,
        (pid) => ({ ui: "verdict", good: winners.includes(got.get(pid)?.v), text: winners.map((k) => options[k]).join("、") || "没人投票 Nobody voted" }));
    }
  },

  async caption(g) {
    const items = g.content(g.opt("rounds", 2));
    // With the "cards" option each phone is dealt four ready-made lines (two of the game's own, two wild) and taps one instead of writing.
    const deck = (all) => { let left = []; return () => { if (!left.length) left = shuffle([...all]); return left.pop(); }; };
    const own = deck(g.def.cards ?? WILD), wild = deck(WILD);
    for (const [i, item] of items.entries()) {
      const cards = g.opt("cards", false), hands = new Map();
      const hand = (pid) => { if (!hands.has(pid)) hands.set(pid, shuffle([...new Set([own(), own(), wild(), wild()])])); return hands.get(pid); };
      const head = { cards, scene: "caption", q: item.prompt, round: i + 1, rounds: items.length };
      const got = await g.ask({ tv: { ...head, stage: "write" }, seconds: g.opt("seconds", 45), phone: (pid) => (cards ? { ui: "buttons", q: item.prompt, options: hand(pid) } : { ui: "text", q: item.prompt, max: 80, label: "写到大家笑 Make them laugh" }),
        check: (v, pid) => (cards ? hand(pid)[v] : clean(v, 80) || undefined) });
      const entries = shuffle([...got].map(([pid, a]) => ({ pid, text: a.v }))).sort((a, b) => (a.text < b.text ? -1 : a.text > b.text ? 1 : 0));
      // Head to head, in groups of two (three when the count is odd), at most six votes.
      // Sorted lines are dealt round the groups, so two copies of one card do not meet.
      const size = Math.max(2, Math.ceil(entries.length / 6)), n = Math.ceil(entries.length / size), groups = Array.from({ length: Math.max(1, entries.length % size === 1 ? n - 1 : n) }, () => []);
      entries.forEach((e, k) => groups[k % groups.length].push(e));
      shuffle(groups);
      if (!entries.length) continue;
      for (const group of groups) {
        if (group.length < 2) { g.add(group[0].pid, 500); continue; }
        const options = group.map((e) => e.text);
        const votes = await g.ask({ tv: { ...head, stage: "vote", options }, seconds: 18, ...(g.run.duel && { who: g.crowd, crowd: true }),
          phone: (pid) => ({ ui: "buttons", q: "哪个更好笑？ Which is funnier?", options, off: group.flatMap((e, k) => (e.pid === pid ? [k] : [])) }),
          check: (v, pid) => { const k = oneOf(group.length)(v); return k === undefined || group[k].pid === pid ? undefined : k; } });
        const counts = group.map((_, k) => [...votes.values()].filter((a) => a.v === k).length);
        const total = Math.max(1, votes.size);
        group.forEach((e, k) => g.add(e.pid, Math.round(1000 * counts[k] / total)));
        await g.show({ ...head, stage: "reveal", options, counts, authors: group.map((e) => [e.pid]), winners: counts.flatMap((c, k) => (c && c === Math.max(...counts) ? [k] : [])) }, 5);
      }
    }
  },

  async mash(g) {
    const seconds = g.opt("seconds", 20);
    const gesture = g.opt("gesture", "tap");
    const redLight = g.opt("redLight", false);
    const count = new Map(g.phones.map((pid) => [pid, 0]));
    const goal = seconds * (gesture === "shake" ? 5 : 9);
    const head = { scene: "race", runner: g.opt("runner", "🛷"), goal, gesture };
    await g.show({ ...head, stage: "ready", progress: {} }, 4, () => ({ ui: "ready", text: gesture === "shake" ? "抓紧手机 Hold your phone tight" : "手指准备 Thumbs ready" , gesture }));
    let red = false, next = Date.now() + 3500, grace = 0;
    await g.stream({
      tv: { ...head, stage: "go", progress: {}, red }, seconds,
      phone: (pid, inGame) => (inGame ? { ui: "mash", gesture, red } : { ui: "look" }),
      onAct: (pid, v) => {
        const n = Math.min(12, Math.max(0, Math.trunc(Number(v)) || 0)); // phones report every 250 ms
        if (!count.has(pid) || !n) return;
        count.set(pid, red && Date.now() > grace ? Math.max(0, count.get(pid) - 3 * n) : count.get(pid) + n);
      },
      tick: (live) => {
        if (redLight && Date.now() > next) {
          red = !red; grace = Date.now() + 700; next = Date.now() + (red ? 1800 : 2500) + Math.random() * 2000;
          live.tv.red = red; g.sync();
        }
        live.tv.progress = Object.fromEntries(count);
        g.tv({ t: "progress", progress: live.tv.progress });
        if (Math.max(0, ...count.values()) >= goal) live.finish();
      },
    });
    for (const [pid, n] of count) g.add(pid, n);
    g.unit = gesture === "shake" ? "shakes" : "taps";
    await g.show({ ...head, stage: "done", progress: Object.fromEntries(count) }, 4);
  },

  async react(g) {
    const rounds = Math.min(g.opt("rounds", 6), g.run.duel ? 5 : 15);
    const target = g.opt("target", "🎅");
    const decoys = g.opt("decoys", ["⛄", "🦌", "🎁"]);
    for (let i = 0; i < rounds; i++) {
      const fakes = Math.floor(Math.random() * 4);
      const got = new Map(), early = new Set();
      let shownAt = 0;
      const head = { scene: "react", target, round: i + 1, rounds };
      const run = g.stream({
        tv: { ...head, stage: "watch", face: null }, seconds: 20,
        phone: (pid, inGame) => (inGame ? { ui: "big", text: `看到 ${target} 就按！ Tap when you see ${target}` } : { ui: "look" }),
        onAct: (pid, v, live) => {
          if (got.has(pid) || early.has(pid)) return;
          if (!shownAt) { early.add(pid); g.tell(pid, { t: "toast", text: "太早了！这回合出局 Too soon!" }); return; }
          got.set(pid, Date.now() - shownAt);
          if (g.present().every((p) => got.has(p) || early.has(p))) live.finish();
        },
      });
      const live = g.room.live;
      const here = () => g.room.live === live;
      (async () => {
        await wait(1200 + Math.random() * 1500);
        for (let k = 0; k < fakes && here(); k++) {
          live.tv.face = decoys[Math.floor(Math.random() * decoys.length)];
          g.tv({ t: "face", face: live.tv.face });
          await wait(900 + Math.random() * 900);
          if (!here()) return;
          g.tv({ t: "face", face: live.tv.face = null });
          await wait(500 + Math.random() * 1500);
        }
        if (!here()) return;
        shownAt = Date.now();
        g.tv({ t: "face", face: live.tv.face = target });
        await wait(3000);
        if (here()) live.finish();
      })();
      await run;
      const order = [...got].sort((a, b) => a[1] - b[1]);
      for (const [pid, ms] of order) g.add(pid, Math.max(100, 1000 - Math.round(ms / 2)));
      await g.show({ ...head, stage: "reveal", picks: [...order.map(([pid, ms]) => ({ pid, text: `${ms} ms` })), ...[...early].map((pid) => ({ pid, text: "太早 Too soon", bust: true }))] }, 5,
        (pid) => ({ ui: "verdict", good: order[0]?.[0] === pid, text: got.has(pid) ? `${got.get(pid)} ms` : early.has(pid) ? "太早 Too soon" : "没按到 Missed it" }));
    }
  },

  async timing(g) {
    const rounds = g.opt("rounds", 4);
    const items = g.def.content?.length ? g.content(rounds) : Array.from({ length: rounds }, () => null);
    for (const [i, item] of items.entries()) {
      const min = g.opt("min", 3), max = g.opt("max", 10);
      const target = item?.seconds ?? Math.round((min + Math.random() * (max - min)) * 2) / 2;
      const head = { scene: "timing", q: item?.q ?? `停在 ${target} 秒 Stop at ${target} seconds`, target, round: i + 1, rounds: items.length };
      // Each phone times itself from its own start, so slow Wi-Fi does not matter.
      const got = await g.ask({ tv: { ...head, stage: "go" }, seconds: target + 9, phone: () => ({ ui: "stop", q: head.q, target }),
        check: (v) => (typeof v === "number" && v > 0 && v < 120000 ? v : undefined) });
      const order = [...got].map(([pid, a]) => ({ pid, off: Math.abs(a.v - target * 1000), v: a.v })).sort((a, b) => a.off - b.off);
      for (const o of order) g.add(o.pid, Math.max(0, Math.round(1000 - o.off / 3)));
      await g.show({ ...head, stage: "reveal", picks: order.map((o) => ({ pid: o.pid, text: `${(o.v / 1000).toFixed(2)} s` })) }, 7,
        (pid) => ({ ui: "verdict", good: order[0]?.pid === pid, text: got.has(pid) ? `${(got.get(pid).v / 1000).toFixed(2)} seconds` : "没停 No stop" }));
    }
  },

  async spot(g) {
    const items = g.content(g.opt("rounds", 5));
    for (const [i, item] of items.entries()) {
      const options = item.options;
      const head = { scene: "spot", q: item.q, options, round: i + 1, rounds: items.length };
      const got = await g.ask({ tv: head, seconds: g.opt("seconds", 15), change: true, clock: true, phone: () => ({ ui: "buttons", q: item.q, options, keep: true }), check: oneOf(options.length) });
      const bad = shuffle(options.map((_, k) => k)).slice(0, Math.min(options.length - 1, g.opt("bad", 1)));
      for (const [pid, a] of got) if (!bad.includes(a.v)) g.add(pid, 100);
      await g.show({ ...head, bad, picks: lines(g, got, (a) => ({ v: a.v })) }, 7,
        (pid) => ({ ui: "verdict", good: got.has(pid) && !bad.includes(got.get(pid).v), text: `中招 Bad spot: ${bad.map((k) => options[k]).join(", ")}` }));
    }
    g.unit = "points";
  },

  async imposter(g) {
    const items = g.content(g.opt("rounds", 2));
    for (const [i, item] of items.entries()) {
      const all = shuffle([...g.phones]);
      const odd = new Set(all.slice(0, Math.max(1, Math.round(all.length / 7))));
      const head = { scene: "imposter", count: odd.size, round: i + 1, rounds: items.length };
      const secret = (pid) => ({ ui: "secret", label: "你的词 Your secret word", text: odd.has(pid) ? item.other : item.word });
      await g.show({ ...head, stage: "talk", order: all }, g.opt("talkSeconds", 90), (pid) => (all.includes(pid) ? secret(pid) : { ui: "look" }));
      const people = all.filter((pid) => g.players.includes(pid));
      const options = people.map((pid) => g.name(pid));
      const got = await g.ask({ tv: { ...head, stage: "vote" }, who: people, seconds: 25,
        phone: (pid) => ({ ui: "buttons", q: "谁的词不一样？ Who has a different word?", options, nominees: people, off: [people.indexOf(pid)] }),
        check: (v, pid) => { const k = oneOf(people.length)(v); return k === undefined || people[k] === pid ? undefined : k; } });
      const votesFor = (pid) => [...got.values()].filter((a) => people[a.v] === pid).length;
      for (const [pid, a] of got) if (!odd.has(pid) && odd.has(people[a.v])) g.add(pid, 1000);
      for (const pid of odd) g.add(pid, Math.max(0, 1200 - 300 * votesFor(pid)));
      await g.show({ ...head, stage: "reveal", word: item.word, other: item.other, odd: [...odd], picks: people.map((pid) => ({ pid, text: `${votesFor(pid)}` })) }, 10,
        (pid) => ({ ui: "verdict", good: odd.has(pid) ? votesFor(pid) < 2 : odd.has(people[got.get(pid)?.v]), text: `另一个词 The other word: ${item.other}` }));
    }
  },

  async hot(g) {
    const rounds = g.opt("rounds", 4);
    const item = g.opt("item", "🍮");
    const burnt = new Map(g.phones.map((pid) => [pid, 0]));
    for (let i = 0; i < rounds; i++) {
      const order = shuffle([...g.present()]);
      if (order.length < 2) return;
      const holders = new Set(order.slice(0, Math.max(1, Math.floor(order.length / 6))));
      const head = { scene: "hot", item, round: i + 1, rounds };
      await g.stream({
        tv: { ...head, stage: "go", holders: [...holders] }, seconds: g.opt("min", 8) + Math.random() * (g.opt("max", 20) - g.opt("min", 8)),
        phone: (pid, inGame) => (!inGame ? { ui: "look" } : holders.has(pid) ? { ui: "big", text: `快传 ${item} Pass it!`, hot: true } : { ui: "calm", text: "暂时安全 Safe for now" }),
        onAct: (pid, v, live) => {
          if (!holders.has(pid)) return;
          const free = g.present().filter((p) => !holders.has(p));
          if (!free.length) return;
          holders.delete(pid); holders.add(free[Math.floor(Math.random() * free.length)]);
          live.tv.holders = [...holders];
          g.room.sync();
        },
      });
      for (const pid of holders) burnt.set(pid, (burnt.get(pid) ?? 0) + 1);
      for (const pid of g.phones) if (!holders.has(pid)) g.add(pid, 100);
      await g.show({ ...head, stage: "boom", holders: [...holders] }, 5, (pid) => ({ ui: "verdict", good: !holders.has(pid), text: holders.has(pid) ? "在你手上爆了 It blew up on you" : "安全 You're safe" }));
    }
  },

  async room(g) {
    const rounds = g.opt("rounds", 1);
    const performer = g.opt("performer", false);
    const words = performer ? g.content(rounds) : [];
    const stars = shuffle([...g.phones]);
    for (let i = 0; i < rounds; i++) {
      const star = performer ? stars[i % stars.length] : null;
      const word = words[i % Math.max(1, words.length)];
      const head = { scene: "room", rules: g.def.rules, needs: g.opt("needs", []), star, round: i + 1, rounds };
      await g.show({ ...head, stage: "ready" }, 60, (pid) => (pid === star ? { ui: "secret", label: "只有你看得到 Only you can see this", text: word?.word ?? word } : { ui: "look" }));
      await g.show({ ...head, stage: "go" }, g.opt("seconds", 60), (pid) => (pid === star ? { ui: "secret", label: "演出来 Act it out", text: word?.word ?? word } : { ui: "look" }));
      const people = g.players;
      if (g.opt("judge", "host") === "vote" && !(g.run.duel && !g.crowd.length)) {
        const options = people.map((pid) => g.name(pid));
        const got = await g.ask({ tv: { ...head, stage: "vote" }, seconds: 25, ...(g.run.duel && { who: g.crowd, crowd: true }), phone: (pid) => ({ ui: "buttons", q: "谁赢了？ Who won that?", options, nominees: people, off: [people.indexOf(pid)] }),
          check: (v, pid) => { const k = oneOf(people.length)(v); return k === undefined || people[k] === pid ? undefined : k; } });
        for (const a of got.values()) g.add(people[a.v], 100);
      } else {
        const winners = new Set();
        const wait = g.room.step({ screen: "play", tv: { ...head, stage: "judge", winners: [] }, phone: () => ({ ui: "look" }), judge: { people, winners: [] } }, 180, (pid, v) => {
          if (pid !== "host") return;
          if (v === "done") return live.finish();
          if (!people.includes(v)) return;
          if (winners.has(v)) winners.delete(v); else winners.add(v);
          live.tv.winners = live.judge.winners = [...winners];
          g.sync();
        });
        const live = g.room.live;
        await wait;
        for (const pid of winners) g.add(pid, 100);
      }
    }
  },
};
