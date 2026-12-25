// Pretend guests: they join, sign up for every game and answer at random. Used by the practice page and the tests.
const rnd = (n) => Math.floor(Math.random() * n);
const higher = (b, l) => !l || b.n > l.n || (b.n === l.n && b.f > l.f);

/** What a pretend guest does with one controller. Returns [[value, delay in ms], ...]. `clue(ui, state)` may know the answer to a typed guess. */
export function moves(u, state, clue) {
  const soon = 500 + rnd(2500);
  switch (u.ui) {
    case "buttons": { const ok = u.options.map((_, k) => k).filter((k) => !u.off?.includes(k)); return ok.length ? [[ok[rnd(ok.length)], soon]] : []; }
    case "text": { const known = u.retry && clue?.(u, state); return u.retry ? (known ? [[known, 2000 + rnd(6000)]] : []) : [[["Teh tarik 拉茶", "Uncle's slippers 拖鞋", "Durian 榴莲", "Ang pow 红包", "Santa's lorry 罗里", "Grandma 阿嬷"][rnd(6)] + (rnd(3) ? "" : "!"), soon + 1500]]; }
    case "number": { const r = u.q.match(/^(\d+) – (\d+)$/); return [[r ? +r[1] + rnd(r[2] - r[1] + 1) : 1 + rnd(100), soon]]; }
    case "stop": return [[Math.max(300, u.target * 1000 + rnd(2400) - 1200), u.target * 1000 + rnd(1500)]];
    case "big": return [[1, u.hot ? 500 + rnd(900) : 3000 + rnd(7000)]];
    case "grid": { const free = Array.from({ length: u.cols * u.rows }, (_, i) => i).filter((i) => (u.faces ? !u.faces[i] : u.drop ? !u.cells[i % u.cols] : !u.cells[i])); return [[free[rnd(free.length)], 700 + rnd(900)]]; }
    case "bid": {
      if (u.wait) return [];
      const l = u.last, next = l ? (l.f < 6 ? { n: l.n, f: l.f + 1 } : { n: l.n + 1, f: 2 }) : { n: 2, f: 2 + rnd(5) };
      return [[l && (l.n > 5 || !u.canBid || next.n > u.max || !higher(next, l) || !rnd(5)) ? "call" : next, 900 + rnd(1200)]];
    }
    case "draw": { const x = 200 + rnd(400), y = 200 + rnd(400), c = 1 + rnd(5); return Array.from({ length: 24 }, (_, k) => [{ line: [0, 1].flatMap((d) => [Math.round(x + 170 * Math.cos((k + d) / 4)), Math.round(y + 170 * Math.sin((k + d) / 3))]), c, w: 1 }, 300 + k * 120]); }
    case "stack": return Array.from({ length: 4 + rnd(14) }, (_, k) => [k + 1, 1800 * (k + 1)]);
    case "dodge": { const end = 6 + rnd(40); return [...Array.from({ length: end }, (_, k) => [1, 1000 * k]), ["out", 1000 * end]]; }
    default: return [];
  }
}

export function pretendGuest({ url, name, secret, clue, haste = 1, lively = false, Socket = WebSocket }) {
  const ws = new Socket(url), bot = { ws, name, state: null, close: () => { clearInterval(bot.live); clearInterval(bot.fun); ws.close(); } }, seen = new Set();
  const send = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
  let joined = false, mash = -1;
  if (lively) bot.fun = setInterval(() => {
    const x = bot.state; if (!x?.me || x.paused || rnd(3)) return;
    const free = !x.running || ["result", "duelresult"].includes(x.screen), who = x.players[rnd(x.players.length)]?.id;
    if (free && !rnd(4)) { send({ t: "yam", on: true }); return setTimeout(() => send({ t: "yam", on: false }), 2500 + rnd(2500)); }
    if (x.ui && x.ui.ui !== "look" && x.ui.ui !== "sent") return;
    send([{ t: "emote", v: ["wave", "dance", "laugh", "cheer", "wow"][rnd(5)] }, { t: "throw", v: ["snowball", "orange", "angpow", "firecracker", "pie"][rnd(5)], to: who }, { t: "duo", v: ["highfive", "hug", "toast"][rnd(3)], to: who }][rnd(3)]);
  }, 9000 + rnd(5000));
  ws.onopen = () => send({ t: "hello", secret });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    // In practice, pretend guests answer a throw or a hug, and join a toast now and then.
    if (lively && m.t === "got" && rnd(3)) setTimeout(() => send({ t: m.kind, v: m.v, to: m.from }), 900 + rnd(1500));
    if (m.t !== "state") return;
    bot.state = m;
    if (!m.me) { if (!joined) { joined = true; send({ t: "join", name, secret }); } return; }
    const ask = m.challenges?.find((c) => c.to === m.me && c.status === "asked");
    if (ask && !seen.has("c" + ask.id)) { seen.add("c" + ask.id); setTimeout(() => send({ t: "answer", id: ask.id, yes: true }), 800); }
    if (m.paused) return;
    if (m.screen === "signup" && !m.playing.includes(m.me) && !seen.has(m.step)) { seen.add(m.step); setTimeout(() => send({ t: "in" }), (300 + rnd(2500)) / haste); }
    if (m.screen === "ballot" && !seen.has(m.step)) { seen.add(m.step); setTimeout(() => send({ t: "pick", id: m.choices[rnd(3)].id }), 500 + rnd(3000)); }
    const u = m.ui;
    if (m.screen !== "play" || !u) return;
    if ((u.ui === "mash" || u.ui === "slide") && mash !== m.step) {
      mash = m.step;
      clearInterval(bot.live);
      const pace = 1 + rnd(3); let at = 500;
      bot.live = setInterval(() => {
        const now = bot.state;
        if (now.step !== m.step) return clearInterval(bot.live);
        if (u.ui === "slide") { at = Math.min(1000, Math.max(0, at + rnd(420) - 210)); return send({ t: "act", v: at, step: m.step }); }
        if (!now.ui?.red || !rnd(9)) send({ t: "act", v: Math.min(12, pace + rnd(2)), step: m.step });
      }, 250);
      return;
    }
    const key = `${m.step}:${u.ui}:${u.hot ? rnd(1e9) : ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    for (const [v, ms] of moves(u, m, clue)) setTimeout(() => send({ t: "act", v, step: m.step }), u.ui === "stop" ? ms : ms / haste);
  };
  return bot;
}
