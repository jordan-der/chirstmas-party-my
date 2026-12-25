import { shuffle } from "./util.js";

// Two-player games where both choose in secret, share a board, bluff over dice, or play live.
const rnd = (n) => Math.floor(Math.random() * n);
const pair = (g) => g.players.slice(0, 2);

/** Both players choose in secret. Anyone who runs out of time gets a random allowed choice. */
async function secretly(g, head, seconds, menu) {
  const [a, b] = pair(g);
  const open = (pid) => { const m = menu(pid); return m.options.map((_, k) => k).filter((k) => !m.off?.includes(k)); };
  const got = await g.ask({ tv: { ...head, stage: "pick" }, seconds, phone: (pid) => ({ ui: "buttons", ...menu(pid) }), check: (v, pid) => (open(pid).includes(v) ? v : undefined) });
  return [a, b].map((pid) => got.get(pid)?.v ?? open(pid)[rnd(open(pid).length)]);
}
const reveal = (g, head, texts, note, won, seconds = 3.5) => {
  const [a, b] = pair(g);
  return g.show({ ...head, stage: "reveal", picks: [{ pid: a, text: texts[0] }, { pid: b, text: texts[1] }], note, won }, seconds,
    (pid) => (won ? { ui: "verdict", good: won === pid, text: note } : { ui: "calm", text: note }));
};
const beats = (x, y) => (x === y ? 0 : (x - y + 3) % 3 === 1 ? 1 : -1); // each option beats the one before it
const HANDS = ["✊ Rock\n石头", "✋ Paper\n布", "✌️ Scissors\n剪刀"];
const SUMO = ["💪 Push\n推", "💨 Dodge\n闪", "🤼 Grab\n抱"];
const SIDES = ["⬅️ Left\n左边", "⬆️ Middle\n中间", "➡️ Right\n右边"];

const MODES = {
  async jus(g, a, b) {
    const score = [0, 0], target = g.opt("target", 3);
    for (let round = 1; Math.max(...score) < target; round++) {
      const head = { scene: "duelpick", mode: "jus", score: [...score], target };
      const [x, y] = await secretly(g, head, g.opt("seconds", 6), () => ({ q: "One, two, jus!\n一二，出！", options: HANDS }));
      const r = beats(x, y);
      if (r) score[r > 0 ? 0 : 1]++;
      await reveal(g, { ...head, score: [...score] }, [HANDS[x], HANDS[y]], r ? `${g.name(r > 0 ? a : b)} 赢 wins it` : "平手 Same!", r ? (r > 0 ? a : b) : null, 3);
    }
    return score;
  },
  async sumo(g, a, b) {
    const steps = g.opt("steps", 3);
    let pos = 0; // positive: a is pushing b out
    for (let i = 0; i < 30 && Math.abs(pos) < steps; i++) {
      const head = { scene: "duelpick", mode: "sumo", steps, pos };
      const [x, y] = await secretly(g, head, g.opt("seconds", 6), () => ({ q: "Pick your move\n选你的招", options: SUMO }));
      const r = beats(x, y);
      pos += r;
      await reveal(g, { ...head, pos }, [SUMO[x], SUMO[y]], r ? `${g.name(r > 0 ? a : b)} 推前一步 pushes forward` : "顶住了 Nobody moves", r ? (r > 0 ? a : b) : null, 3);
    }
    return [Math.max(0, pos), Math.max(0, -pos)];
  },
  async penalty(g, a, b) {
    const score = [0, 0], shots = g.opt("shots", 5);
    for (let k = 0; k < 2 * shots + 10; k++) {
      const taken = [Math.ceil(k / 2), Math.floor(k / 2)];
      if (k >= 2 * shots ? k % 2 === 0 && score[0] !== score[1] : score[0] > score[1] + shots - taken[1] || score[1] > score[0] + shots - taken[0]) break;
      const s = k % 2, shooter = [a, b][s], keeper = [b, a][s];
      const head = { scene: "duelpick", mode: "penalty", score: [...score], shooter, keeper, shot: Math.floor(k / 2) + 1, shots };
      const picks = await secretly(g, head, g.opt("seconds", 6), (pid) => ({ q: pid === shooter ? "Shoot! Pick a side\n射门！选一边" : "Save it! Pick where to jump\n守门！选一边扑", options: SIDES }));
      const goal = picks[0] !== picks[1];
      if (goal) score[s]++;
      await reveal(g, { ...head, score: [...score], goal }, picks.map((p) => SIDES[p]), goal ? "进了！ Goal!" : "扑出去了！ Saved!", goal ? shooter : keeper, 3);
    }
    return score;
  },
  async greedy(g, a, b) {
    const bank = [0, 0], rounds = g.opt("rounds", 3);
    for (let round = 1; round <= rounds; round++) {
      const pot = [0, 0], out = [false, false], bust = [false, false];
      for (let turn = 1; !(out[0] && out[1]); turn++) {
        const head = { scene: "duelpick", mode: "greedy", score: [...bank], pot: [...pot], out: [...out], round, rounds };
        const who = [a, b].filter((_, i) => !out[i]);
        const got = await g.ask({ tv: { ...head, stage: "pick" }, who, seconds: g.opt("seconds", 8), check: (v) => (v === 0 || v === 1 ? v : undefined),
          phone: (pid) => { const i = pid === a ? 0 : 1; return { ui: "buttons", q: `RM${pot[i]}\nOpen another? 再开一个？`, options: ["🧧 Open\n开", "✋ Stop and keep it\n收手"] }; } });
        const texts = [a, b].map((pid, i) => {
          if (out[i]) return bust[i] ? "💨 RM0" : `RM${pot[i]}`;
          if ((got.get(pid)?.v ?? 1) === 1) { out[i] = true; bank[i] += pot[i]; return `✋ RM${pot[i]}`; }
          if (Math.random() < 1 / 6) { out[i] = bust[i] = true; pot[i] = 0; return "💨 空的 Empty!"; }
          const win = 2 + rnd(19); pot[i] += win; return `🧧 +RM${win}`;
        });
        await reveal(g, { ...head, score: [...bank], pot: [...pot], out: [...out] }, texts, out[0] && out[1] ? "这一回合结束 Round over" : "继续吗？ Keep going?", null, 2.5);
      }
    }
    g.unit = "RM";
    return bank;
  },
  async cards(g, a, b) {
    const n = g.opt("cards", 3), score = [0, 0], face = (c) => ({ 1: "A", 11: "J", 12: "Q", 13: "K" })[c] ?? String(c);
    const hands = [0, 1].map(() => shuffle(Array.from({ length: 13 }, (_, i) => i + 1)).slice(0, n).sort((x, y) => x - y)), gone = [[], []];
    for (let round = 1; round <= n; round++) {
      const head = { scene: "duelpick", mode: "cards", score: [...score], round, rounds: n };
      const picks = await secretly(g, head, 12, (pid) => { const i = pid === a ? 0 : 1; return { q: "Play one card\n出一张牌", options: hands[i].map((c) => `🃏 ${face(c)}`), off: gone[i] }; });
      picks.forEach((k, i) => gone[i].push(k));
      const [x, y] = picks.map((k, i) => hands[i][k]), won = x === y ? null : x > y ? 0 : 1;
      if (won !== null) score[won]++;
      await reveal(g, { ...head, score: [...score] }, [`🃏 ${face(x)}`, `🃏 ${face(y)}`], won === null ? "一样大 Same size" : `${g.name([a, b][won])} 比较大 is bigger`, won === null ? null : [a, b][won]);
    }
    return score;
  },
};

/** Cells of the first run of `need` equal marks, or null. */
export function lineOf(cells, cols, rows, need) {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const m = cells[r * cols + c];
    if (!m) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const run = [];
      for (let k = 0; k < need; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= rows || x < 0 || x >= cols || cells[y * cols + x] !== m) break; run.push(y * cols + x); }
      if (run.length === need) return run;
    }
  }
  return null;
}
/** Dice showing `face`; ones count as anything while they are still wild. */
export const countDice = (dice, face, wild) => dice.filter((d) => d === face || (wild && d === 1)).length;
export const higherBid = (bid, last) => !last || bid.n > last.n || (bid.n === last.n && bid.f > last.f);

export const DUEL_TYPES = {
  /** options.mode: jus, sumo, penalty, greedy or cards */
  async duelpick(g) {
    const [a, b] = pair(g);
    const score = await MODES[g.opt("mode", "jus")](g, a, b);
    g.add(a, score[0]); g.add(b, score[1]);
  },

  /** options: cols, rows, line, keep (only the last few pieces stay), drop (pieces fall), marks */
  async board(g) {
    const cols = g.opt("cols", 3), rows = g.opt("rows", 3), line = g.opt("line", 3), keep = g.opt("keep", 0), drop = g.opt("drop", false), marks = g.opt("marks", ["🎅", "🦌"]);
    const cells = Array(cols * rows).fill(0), order = shuffle(pair(g)), mine = [[], []];
    const land = (i) => { if (!drop) return cells[i] ? -1 : i; for (let y = rows - 1; y >= 0; y--) { const k = y * cols + (i % cols); if (!cells[k]) return k; } return -1; };
    const head = { scene: "board", cols, rows, marks, order };
    let last = null;
    for (let t = 0; ; t++) {
      const side = t % 2, pid = order[side];
      const open = cells.map((_, i) => i).filter((i) => land(i) >= 0);
      if (!open.length) return void (await g.show({ ...head, cells: [...cells], stage: "over", note: "平手 It's a draw" }, 4));
      const fading = keep && mine[side].length >= keep ? mine[side][0] : null;
      const got = await g.ask({ tv: { ...head, stage: "turn", cells: [...cells], turn: pid, last, fading }, who: [pid], seconds: g.opt("seconds", cols > 7 ? 20 : 12),
        phone: () => ({ ui: "grid", cols, rows, cells: [...cells], marks, me: side + 1, last, fading, drop, confirm: cols > 7 }), check: (v) => (open.includes(v) ? v : undefined) });
      last = land(got.get(pid)?.v ?? open[rnd(open.length)]);
      cells[last] = side + 1; mine[side].push(last);
      if (keep && mine[side].length > keep) cells[mine[side].shift()] = 0;
      const win = lineOf(cells, cols, rows, line);
      if (win) {
        g.add(pid, 1);
        return void (await g.show({ ...head, cells: [...cells], stage: "over", win, last, won: pid, note: `${g.name(pid)} 赢了 wins!` }, 5, (p) => ({ ui: "verdict", good: p === pid, text: `${g.name(pid)} 赢了 wins!` })));
      }
    }
  },

  /** options: pairs, faces, cols */
  async pairs(g) {
    const n = g.opt("pairs", 10), cols = g.opt("cols", 5), all = g.opt("faces", ["🎅", "🦌", "⛄", "🧧", "🏮", "🦁", "🍜", "🍢", "🥟", "🀄"]).slice(0, n);
    const deck = shuffle([...all, ...all]), rows = Math.ceil(deck.length / cols), owner = Array(deck.length).fill(null), order = shuffle(pair(g)), score = new Map(order.map((p) => [p, 0]));
    const up = [];
    const view = () => deck.map((f, i) => (owner[i] || up.includes(i) ? f : null));
    const head = { scene: "pairs", cols, rows, order };
    for (let side = 0; owner.includes(null) && Math.max(...score.values()) <= n / 2;) { // over once nobody can catch up
      const pid = order[side];
      up.length = 0;
      for (let k = 0; k < 2; k++) {
        const open = deck.map((_, i) => i).filter((i) => !owner[i] && !up.includes(i));
        const got = await g.ask({ tv: { ...head, stage: "turn", faces: view(), owner: [...owner], turn: pid, score: Object.fromEntries(score) }, who: [pid], seconds: g.opt("seconds", 12),
          phone: () => ({ ui: "grid", cols, rows, faces: view(), owner: [...owner] }), check: (v) => (open.includes(v) ? v : undefined) });
        up.push(got.get(pid)?.v ?? open[rnd(open.length)]);
      }
      const hit = deck[up[0]] === deck[up[1]];
      if (hit) { score.set(pid, score.get(pid) + 1); for (const i of up) owner[i] = pid; }
      await g.show({ ...head, stage: "look", faces: view(), owner: [...owner], turn: pid, hit, score: Object.fromEntries(score) }, hit ? 1.5 : 2.5);
      if (!hit) side = 1 - side;
    }
    for (const [pid, k] of score) g.add(pid, k);
    g.unit = "pairs";
  },

  /** Liar's dice, one hand. Ones are wild until someone bids ones. */
  async dice(g) {
    const n = g.opt("dice", 5), order = shuffle(pair(g));
    const hands = new Map(order.map((p) => [p, Array.from({ length: n }, () => 1 + rnd(6)).sort()]));
    const bids = [];
    let wild = true;
    for (let t = 0; ; t++) {
      const pid = order[t % 2], last = bids.at(-1) ?? null, maxed = last && last.n === 2 * n && last.f === 6;
      const got = await g.ask({ tv: { scene: "dice", stage: "bid", turn: pid, order, bids: [...bids], wild, dice: n }, who: [pid], seconds: g.opt("seconds", 30),
        phone: () => ({ ui: "bid", dice: hands.get(pid), last, max: 2 * n, wild, canBid: !maxed }), rest: (p) => ({ ui: "bid", dice: hands.get(p), last, wild, wait: true }),
        check: (v) => (v === "call" ? (last ? v : undefined) : !maxed && Number.isInteger(v?.n) && Number.isInteger(v?.f) && v.n >= 1 && v.n <= 2 * n && v.f >= 1 && v.f <= 6 && higherBid(v, last) ? { n: v.n, f: v.f } : undefined) });
      const v = got.get(pid)?.v ?? (last ? "call" : { n: 1, f: 2 });
      if (v !== "call") { if (v.f === 1) wild = false; bids.push({ pid, ...v }); continue; }
      const there = countDice([...hands.values()].flat(), last.f, wild), honest = there >= last.n, won = honest ? last.pid : pid;
      g.add(won, 1);
      const note = `一共有 ${there} 个 There were ${there}. ${g.name(won)} 赢了 wins!`;
      return void (await g.show({ scene: "dice", stage: "reveal", order, bids, wild, hands: Object.fromEntries(hands), face: last.f, there, won, called: pid, note }, 9, (p) => ({ ui: "verdict", good: p === won, text: note })));
    }
  },

  /** Say a number inside the range; whoever says the bomb loses. */
  async bomb(g) {
    let lo = g.opt("min", 1), hi = g.opt("max", 100);
    const bomb = lo + 1 + rnd(hi - lo - 1), order = shuffle(pair(g)), said = [];
    lo -= 1; hi += 1; // lo and hi themselves are already out
    for (let t = 0; ; t++) {
      const pid = order[t % 2];
      const got = await g.ask({ tv: { scene: "bomb", stage: "turn", turn: pid, lo: lo + 1, hi: hi - 1, said: [...said] }, who: [pid], seconds: g.opt("seconds", 15),
        phone: () => ({ ui: "number", plain: true, q: `${lo + 1} – ${hi - 1}`, unit: "" }), check: (v) => (Number.isInteger(v) && v > lo && v < hi ? v : undefined) });
      const v = got.get(pid)?.v ?? lo + 1 + rnd(hi - lo - 1);
      said.push({ pid, v });
      if (v === bomb) {
        const won = order[(t + 1) % 2];
        g.add(won, 1);
        return void (await g.show({ scene: "bomb", stage: "boom", lost: pid, won, bomb, said }, 6, (p) => ({ ui: "verdict", good: p === won, text: `💣 ${bomb}` })));
      }
      if (v < bomb) lo = v; else hi = v;
    }
  },

  /** Live ping-pong. The field is 1000 by 600; bats are positions from 0 to 1000 across the phone. */
  async pong(g) {
    const sides = pair(g), target = g.opt("target", 5), BAT = 170, W = 1000, H = 600;
    const at = new Map(sides.map((p) => [p, 500])), score = [0, 0];
    let ball, rest;
    const serve = (dir) => { ball = { x: W / 2, y: H / 2, vx: dir * 300, vy: (Math.random() - 0.5) * 260 }; rest = Date.now() + 1300; };
    serve(Math.random() < 0.5 ? 1 : -1);
    const batY = (i) => BAT / 2 + (at.get(sides[i]) / 1000) * (H - BAT);
    const frame = () => ({ x: Math.round(ball.x), y: Math.round(ball.y), bats: [Math.round(batY(0)), Math.round(batY(1))], score: [...score] });
    let then = Date.now();
    await g.stream({
      tv: { scene: "pong", stage: "go", sides, target, bat: BAT, ...frame() }, seconds: 150, every: 50,
      phone: (pid, inGame) => (inGame ? { ui: "slide", side: sides.indexOf(pid) } : { ui: "look" }),
      onAct: (pid, v) => { if (typeof v === "number" && v >= 0 && v <= 1000) at.set(pid, v); },
      tick: (live) => {
        const now = Date.now(), dt = Math.min(0.1, (now - then) / 1000);
        then = now;
        if (now > rest) {
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
          if (ball.y < 14) { ball.y = 14; ball.vy = Math.abs(ball.vy); }
          if (ball.y > H - 14) { ball.y = H - 14; ball.vy = -Math.abs(ball.vy); }
          for (const i of [0, 1]) {
            const edge = i ? W - 40 : 40, toward = i ? ball.vx > 0 : ball.vx < 0, past = i ? ball.x >= edge : ball.x <= edge, off = ball.y - batY(i);
            if (toward && past && Math.abs(off) < BAT / 2 + 16) { ball.x = edge; const fast = Math.min(950, Math.abs(ball.vx) * 1.08); ball.vx = i ? -fast : fast; ball.vy += off * 3; }
          }
          if (ball.x < -20 || ball.x > W + 20) { const s = ball.x < 0 ? 1 : 0; score[s]++; serve(s ? -1 : 1); }
        }
        const f = frame();
        Object.assign(live.tv, f);
        g.tv({ t: "ball", ...f });
        if (Math.max(...score) >= target) live.finish();
      },
    });
    g.add(sides[0], score[0]); g.add(sides[1], score[1]);
  },
};
