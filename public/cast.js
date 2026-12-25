// Live emotes on the TV. Draws in its own layer, over whichever element has data-pid="<player id>".
//   const cast = createCast(root, { on });  on(name, detail) is called as things happen, for sounds (see cast/README.md).
//    cast.update(state) after every draw;  cast.message(m) for every other message.
import { EMOTES, characterURI } from "./characters.js";
import { emote as act } from "./stickers.js";

export { EMOTES };
/** Things to throw: how each looks in the air, what the person who is hit does, and what is said. */
const THROWS = {
  snowball: {}, pie: { icon: "🥧", mood: "wow", zh: "哎哟！", en: "Aiyo!" }, orange: { icon: "🍊", mood: "cheer", zh: "大吉大利！", en: "Good luck!" },
  angpow: { icon: "🧧", mood: "dance", zh: "恭喜发财！", en: "Huat ah!" }, firecracker: { icon: "🧨", mood: "wow", zh: "噼里啪啦！", en: "Pop pop pop!" },
};
/** Things two people do together. */
const DUOS = { highfive: { icon: "🙌", mood: "cheer", zh: "击掌！", en: "High five!" }, hug: { icon: "🤗", mood: "love", zh: "抱一个！", en: "Big hug!" }, toast: { icon: "🥂", mood: "cheer", zh: "饮胜！", en: "Yam seng!" } };
const CHEER = [null, "clap", "laugh", "cheer"];
/** Nobody is playing or answering. */
const between = (s) => !s.running || ["result", "duelresult"].includes(s.screen);
/** Screens with something to read above the players: here the words go under the character, on the snow. */
const reading = (s) => ["intro", "ballot", "duelround"].includes(s.screen) || (s.screen === "play" && !["race", "hot"].includes(s.tv?.scene));

export function createCast(root, { on = () => {} } = {}) {
  const el = (cls, text = "", tag = "div") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const air = el("cast-air"); air.setAttribute("aria-hidden", "true"); root.append(air);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const actors = new Map(), claps = new Map(), fans = new Map();
  let s = null, duelKey = "", recent = [], crowdAt = 0, frame = 0, thrown = [], warAt = 0, cheeredStep = 0;

  function update(state) {
    s = state;
    if (!air.isConnected) root.append(air);
    // Cheering in a one-on-one is counted per match, and shown over the two players while they play.
    const key = s.duel ? `${s.duel.a}/${s.duel.b}` : "";
    if (key !== duelKey || s.screen === "versus") { duelKey = key; for (const c of claps.values()) c.box.remove(); claps.clear(); fans.clear(); cheeredStep = 0; }
    for (const c of claps.values()) c.box.hidden = !["intro", "play", "duelround"].includes(s.screen);
    air.classList.toggle("reading", reading(s));
    if (s.screen === "duelresult" && s.duel?.winner && s.step !== cheeredStep) { cheeredStep = s.step; celebrate(s.duel); }
    if (s.running && !between(s)) { photo.stop(); yam.stop(); }
    follow();
  }

  // ---------- emotes ----------

  /** The largest drawing of this player on screen now, in this layer's own coordinates. */
  function anchor(pid) {
    let best = null, box = null;
    const o = air.getBoundingClientRect();
    for (const e of root.querySelectorAll(`[data-pid="${CSS.escape(pid)}"]`)) {
      const r = e.getBoundingClientRect();
      if (r.height > (box?.height ?? 0) && r.width && r.top < o.bottom && r.bottom > o.top) { best = e; box = r; }
    }
    // Someone half hidden behind the snow stands up to act.
    return best && { el: best, x: box.left - o.left + box.width / 2, y: Math.min(box.bottom - o.top, o.height * 0.925), h: box.height };
  }
  const edge = (pid) => ({ x: air.clientWidth * (0.08 + 0.84 * ((parseInt(pid.slice(1), 10) * 0.618) % 1)), y: air.clientHeight, h: 0 }); // nobody on screen: peek in from the bottom edge

  function follow() {
    cancelAnimationFrame(frame);
    const W = air.clientWidth, H = air.clientHeight;
    air.classList.toggle("many", actors.size > 4); // icons only, so the words do not pile up
    for (const [pid, a] of actors) {
      const p = anchor(pid);
      if (a.hid && a.hid !== p?.el) a.hid.style.visibility = "";
      if (p) { a.hid = p.el; p.el.style.visibility = "hidden"; }
      const q = p ?? edge(pid), size = reading(s) ? Math.max(H * 0.165, q.h) : Math.min(H * 0.34, Math.max(H * 0.17, q.h * 1.45));
      a.box.classList.toggle("peek", !p);
      a.box.style.setProperty("--size", `${size}px`);
      let x = q.x, y = Math.max(q.y, size * 1.5);
      if (a.meet) { const k = a.meet.pull(), to = a.meet.spot(size); x += (to.x - x) * k; y += (to.y - y) * k; }
      a.box.style.transform = `translate(${Math.min(W - size * 0.62, Math.max(size * 0.62, x))}px, ${y}px)`;
    }
    for (const [pid, c] of claps) { const p = !c.box.hidden && anchor(pid); if (p) c.box.style.transform = `translate(${p.x + (pid === s.duel?.a ? -1 : 1) * H * 0.105}px, ${H * 0.96}px)`; }
    if (actors.size || claps.size) frame = requestAnimationFrame(follow);
  }
  const float = (icon, x, y, delay = 0) => { const f = el("cast-float", icon); f.style.left = `${x}px`; f.style.top = `${y}px`; f.style.animationDelay = `${delay}ms`; air.append(f); setTimeout(() => f.remove(), 1700 + delay); };
  const player = (pid) => s?.players.find((p) => p.id === pid);

  function emote(pid, id) {
    const p = player(pid), e = EMOTES.find((x) => x.id === id);
    if (!p || !e || s.emotes === false) return;
    crowd(pid, e); on("emote", { v: id });
    perform(p, e, { icon: e.icon, zh: e.sayZh, en: e.say });
  }

  const words = (cls, { icon, zh, en }) => { const box = el(cls); if (icon) box.append(el("cast-icon", icon, "i")); box.append(el("", zh, "b"), el("", en, "small")); return box; };

  /** A bigger copy of the character acts in front of the real one. `meet` pulls it to another place, for two people together. */
  function perform(p, e, say, meet) {
    const pid = p.id;
    actors.get(pid)?.end();
    if (actors.size >= 8 && !meet) { const a = anchor(pid) ?? edge(pid); return float(e.icon, a.x, a.y - a.h); }
    const box = el("cast-actor"), img = el("", "", "img"), who = el("cast-who", p.name);
    img.alt = ""; img.src = characterURI(p.char, e.mood);
    box.append(...(say ? [words("cast-say", say)] : []), img, who);
    const a = { box, meet, hid: null, end: () => { clearTimeout(timer); box.remove(); if (a.hid) a.hid.style.visibility = ""; if (actors.get(pid) === a) actors.delete(pid); } };
    const timer = setTimeout(a.end, 2800);
    air.append(box); actors.set(pid, a);
    follow();
    act(img, p.char, e.id, { small: actors.size > 4, after: e.mood });
  }
  const mood = (id) => EMOTES.find((e) => e.id === id);

  /** Two characters run to each other, do it, and run back. */
  function duo(pid, to, v) {
    const a = player(pid), b = player(to), d = Object.hasOwn(DUOS, v) && DUOS[v];
    if (!a || !b || !d || s.emotes === false) return;
    if (actors.size >= 7) return emote(pid, d.mood);
    const t0 = performance.now(), ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
    const pull = () => { const t = performance.now() - t0; return Math.min(ease(t / 450), ease((2750 - t) / 400)); };
    const middle = () => { const p = anchor(pid) ?? edge(pid), q = anchor(to) ?? edge(to); return { x: (p.x + q.x) / 2, y: reading(s) ? air.clientHeight * 0.925 : Math.max(p.y, q.y), left: p.x <= q.x }; };
    const spot = (me) => (size) => { const m = middle(), gap = size * (v === "hug" ? 0.3 : 0.44), W = air.clientWidth, x = Math.min(W - size * 1.1, Math.max(size * 1.1, m.x)); return { x: x + (m.left === me ? -gap : gap), y: Math.max(m.y, size * 1.5) }; };
    perform(a, mood(d.mood), null, { pull, spot: spot(true) }); perform(b, mood(d.mood), null, { pull, spot: spot(false) });
    setTimeout(() => {
      const one = actors.get(pid)?.box, other = actors.get(to)?.box; if (!one || !other) return;
      on("duo", { v });
      const o = air.getBoundingClientRect(), r1 = one.lastChild.previousSibling.getBoundingClientRect(), r2 = other.lastChild.previousSibling.getBoundingClientRect(), x = (r1.left + r1.right + r2.left + r2.right) / 4 - o.left, top = Math.min(r1.top, r2.top) - o.top, H = air.clientHeight;
      const hands = el("cast-meet", d.icon); hands.style.left = `${x}px`; hands.style.top = `${top + r1.height * 0.42}px`;
      const say = words("cast-word", d); say.style.left = `${x}px`; say.style.top = `${reading(s) ? H * 0.955 : Math.max(H * 0.06, top - H * 0.03)}px`;
      air.append(hands, say); setTimeout(() => hands.remove(), 1500); setTimeout(() => say.remove(), 1900);
    }, 480);
  }

  /** Several people sending the same emote close together sets off a moment for the whole room. */
  function crowd(pid, e) {
    const now = Date.now();
    recent = [...recent.filter((x) => now - x.at < 3000 && x.pid !== pid), { pid, id: e.id, at: now }];
    const same = recent.filter((x) => x.id === e.id).length, here = s.players.filter((p) => p.online && !p.noPhone).length;
    if (now - crowdAt < 7000 || same < Math.max(3, Math.ceil(here * 0.3))) return;
    crowdAt = now; recent = []; on("crowd", { v: e.id, n: same });
    const W = air.clientWidth, H = air.clientHeight;
    if (!still.matches) for (let i = 0; i < (reading(s) ? 14 : 22); i++) float(e.icon, W * (0.03 + 0.94 * Math.random()), H * (reading(s) ? 0.9 : 0.78), Math.random() * 900);
    banner(e.icon, `大家${e.sayZh}`, `${same} people together!`);
  }
  function banner(icon, zh, en) {
    air.querySelector(".cast-crowd")?.remove();
    const chip = words(`cast-crowd${s.screen === "duelresult" ? " high" : ""}`, { icon, zh, en }); air.append(chip); setTimeout(() => chip.remove(), 2400);
  }

  function toss(pid, to, v = "snowball") {
    const what = Object.hasOwn(THROWS, v) && THROWS[v];
    if (!what || !player(pid) || s.emotes === false) return;
    const a = anchor(pid) ?? edge(pid), aim = to && to !== pid && player(to), W = air.clientWidth, H = air.clientHeight;
    const spot = () => { const b = aim && (anchor(to) ?? edge(to)); return b ? { x: b.x, y: b.y - b.h * 0.6 } : null; };
    // With no target it hits the glass near a side edge, clear of the question.
    const end = spot() ?? { x: W * (Math.random() < 0.5 ? 0.02 + Math.random() * 0.06 : 0.92 + Math.random() * 0.06), y: H * (0.15 + Math.random() * 0.45) };
    const start = { x: a.x, y: a.y - a.h * 0.6 }, peak = Math.min(start.y, end.y) - H * 0.22;
    if (air.querySelectorAll(".cast-ball").length > 24) return;
    const ball = el(`cast-ball${what.icon ? " thing" : ""}`, what.icon ?? ""); air.append(ball); on("throw", { v });
    const pos = Array.from({ length: 13 }, (_, i) => { const k = i / 12, y = (1 - k) ** 2 * start.y + 2 * k * (1 - k) * peak + k * k * end.y; return { transform: `translate(${start.x + (end.x - start.x) * k}px, ${y}px) scale(${aim ? 1 : 1 + k}) rotate(${what.icon ? k * 540 : 0}deg)` }; });
    ball.animate(pos, { duration: still.matches ? 1 : 750, easing: "linear" }).onfinish = () => {
      ball.remove();
      const hit = spot() ?? end, splat = el(`cast-splat ${v}${aim ? "" : " glass"}`); splat.style.left = `${hit.x}px`; splat.style.top = `${hit.y}px`; splat.style.setProperty("--turn", `${Math.random() * 360}deg`);
      air.append(splat); setTimeout(() => splat.remove(), 1700);
      on("hit", { v, aimed: !!aim });
      if (v === "orange" || v === "angpow") splat.remove();
      if (v === "angpow") coins(hit.x, hit.y);
      if (v === "orange") drop("🍊", hit.x, hit.y);
      if (v === "firecracker") { splat.remove(); for (let i = 0; i < 6; i++) setTimeout(() => { const b = el("cast-pop", "💥"); b.style.left = `${hit.x + (Math.random() - 0.5) * H * 0.13}px`; b.style.top = `${hit.y + (Math.random() - 0.5) * H * 0.13}px`; air.append(b); setTimeout(() => b.remove(), 320); }, i * 150); }
      if (aim) { if (what.icon && !actors.get(to)?.meet) perform(aim, mood(what.mood), what); war(pid, to); }
      const struck = aim && anchor(to)?.el;
      if (struck) struck.animate([{ rotate: "0deg" }, { rotate: "-22deg" }, { rotate: "13deg" }, { rotate: "-6deg" }, { rotate: "0deg" }], { duration: 600 });
    };
  }

  /** Gold coins, and an orange that bounces off. */
  function bit(node, x, y, dx, up, ms) { node.style.left = `${x}px`; node.style.top = `${y}px`; air.append(node); node.animate([{ transform: "translate(0, 0) rotate(0deg)" }, { transform: `translate(${dx * 0.5}px, ${-up}px) rotate(240deg)`, offset: 0.4, easing: "ease-in" }, { transform: `translate(${dx}px, ${up * 1.3}px) rotate(620deg)`, opacity: 1, offset: 0.92 }, { transform: `translate(${dx}px, ${up * 1.4}px) rotate(640deg)`, opacity: 0 }], { duration: ms, easing: "ease-out" }).onfinish = () => node.remove(); }
  const coins = (x, y) => { const H = air.clientHeight; for (let i = 0; i < 12; i++) bit(el("cast-coin", "福"), x, y, (Math.random() - 0.5) * H * 0.42, H * (0.07 + Math.random() * 0.11), 900 + Math.random() * 500); };
  const drop = (icon, x, y) => { const H = air.clientHeight; bit(el("cast-bounce", icon), x, y, (Math.random() < 0.5 ? -1 : 1) * H * 0.12, H * 0.1, 900); };

  /** Two people who keep hitting each other. */
  function war(a, b) {
    const now = Date.now();
    thrown = [...thrown.filter((x) => now - x.at < 10000), { a, b, at: now }];
    const n = (x, y) => thrown.filter((h) => h.a === x && h.b === y).length;
    if (now - warAt < 15000 || n(a, b) < 2 || n(b, a) < 2) return;
    warAt = now; thrown = []; on("war", {});
    banner("⚔️", "雪球大战！", `${player(a)?.name} vs ${player(b)?.name}`);
  }

  /** After a one-on-one, the winner's supporters celebrate, and the loudest one is named. */
  function celebrate(d) {
    const loser = d.winner === d.a ? d.b : d.a, of = (pid) => [...(fans.get(pid) ?? [])].filter(([f]) => player(f)).sort((x, y) => y[1] - x[1]);
    const up = of(d.winner), down = of(loser).filter(([f]) => !fans.get(d.winner)?.has(f));
    if (!up.length) return;
    const step = s.step;
    setTimeout(() => {
      if (s.step !== step) return;
      on("fans", {});
      up.slice(0, 5).forEach(([f], i) => setTimeout(() => player(f) && perform(player(f), mood("cheer")), i * 130));
      down.slice(0, 2).forEach(([f], i) => setTimeout(() => player(f) && perform(player(f), mood("cry")), 300 + i * 130));
      if (up[0][1] >= 3) banner("📣", `头号粉丝 ${player(up[0][0])?.name}`, `Biggest fan, ${up[0][1]} claps`);
    }, 1200);
  }

  // ---------- all together ----------

  /** Yam Seng: the shout grows for as long as people hold their buttons, and ends when everybody lets go. */
  const yam = (() => {
    let box = null, timer, began = 0, most = 0; const held = new Map();
    const draw = () => {
      const n = held.size, secs = (Date.now() - began) / 1000;
      most = Math.max(most, n); on("yamLevel", { n, secs });
      box.querySelector("b").textContent = `饮${"～".repeat(Math.min(12, 1 + Math.floor(secs * 1.5)))}`;
      box.querySelector("small").textContent = `Y${"a".repeat(Math.min(24, 2 + Math.floor(secs * 3)))}m…  ${n} ${n === 1 ? "person" : "people"} 人`;
      box.style.setProperty("--loud", Math.min(1, 0.25 + n / Math.max(4, s.players.filter((p) => p.online).length) * 0.5 + secs * 0.04));
      for (const pid of [...held.keys()].slice(-10)) if (Math.random() < 0.35) { const a = anchor(pid); if (a) float("🥂", a.x, a.y - a.h * 0.9); }
      if (secs > 14) finish();
    };
    const stop = () => { clearInterval(timer); box?.remove(); box = null; held.clear(); most = 0; };
    const finish = () => {
      const n = most, secs = (Date.now() - began) / 1000; stop();
      if (secs < 0.7) return;
      on("seng", { n, secs });
      const big = el("cast-seng"); big.append(el("", "胜！", "b"), el("", "SENG!", "strong"), el("", `${n} ${n === 1 ? "person" : "people"} together, ${secs.toFixed(1)} seconds 秒`, "small"));
      air.append(big); setTimeout(() => big.remove(), 2600);
      if (!still.matches) for (let i = 0; i < 18; i++) float("🥂", air.clientWidth * (0.04 + 0.92 * Math.random()), air.clientHeight * 0.8, Math.random() * 500);
    };
    return { stop, hold(pid, start) {
      if (start) {
        if (!player(pid) || s.emotes === false || !between(s)) return;
        held.set(pid, 1);
        if (!box) { photo.stop(); began = Date.now(); box = words("cast-yam", { icon: "🥂", zh: "饮", en: "" }); air.append(box); on("yam", {}); timer = setInterval(draw, 250); draw(); }
      } else if (held.delete(pid) && box && !held.size) finish();
    } };
  })();

  /** Everybody's character in one picture, held on screen long enough to take a photo with it. */
  const photo = (() => {
    let box = null, timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; box?.remove(); box = null; };
    return { stop, start() {
      if (!s || !between(s) || !s.players.length) return;
      stop(); yam.stop(); for (const a of [...actors.values()]) a.end();
      box = el("cast-photo"); air.append(box);
      const people = s.players.slice(0, 40), size = (r) => Math.min(62, 72 / r, 165 / Math.ceil(people.length / r)), rows = [1, 2, 3, 4].reduce((a, b) => (size(b) > size(a) ? b : a)), per = Math.ceil(people.length / rows), group = el("cast-group");
      group.style.setProperty("--face", `${size(rows)}cqh`);
      for (let r = 0; r < rows; r++) { const line = el("cast-line"); for (const p of people.slice(r * per, (r + 1) * per)) { const one = el("cast-face"), i = el("", "", "img"); i.alt = ""; i.src = characterURI(p.char, "happy"); i.dataset.char = p.char; one.append(i, el("", p.name, "span")); line.append(one); } group.append(line); }
      const count = el("cast-count"), title = words("cast-title", { zh: "圣诞快乐！", en: `Merry Christmas ${new Date().getFullYear()}` });
      box.append(title, group, count);
      const say = (n) => { count.textContent = n; count.animate([{ scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 250 }); };
      say("3"); on("photoCount", { n: 3 });
      timers = [setTimeout(() => { say("2"); on("photoCount", { n: 2 }); }, 1000), setTimeout(() => { say("1"); on("photoCount", { n: 1 }); }, 2000),
        setTimeout(() => {
          count.remove(); on("photo", {}); box.append(el("cast-flash")); const cheese = words("cast-cheese", { zh: "茄子！", en: "Cheese!" }); box.append(cheese); title.style.visibility = "hidden"; timers.push(setTimeout(() => { cheese.remove(); title.style.visibility = ""; }, 1500));
          box.querySelectorAll("img").forEach((i, k) => { i.src = characterURI(i.dataset.char, ["cheer", "happy", "wave", "laugh", "love"][k % 5]); });
        }, 3000), setTimeout(stop, 14000)];
    } };
  })();

  const KINDS = ["emote", "cheer", "throw", "duo", "yam", "photo"];
  function message(m) {
    if (!KINDS.includes(m.t)) return false;
    if (!s) return true;
    if (m.t === "throw") { toss(m.pid, m.to, m.v); return true; }
    if (m.t === "duo") { duo(m.pid, m.to, m.v); return true; }
    if (m.t === "yam") { yam.hold(m.pid, m.on); return true; }
    if (m.t === "photo") { photo.start(); return true; }
    if (m.t === "emote") { emote(m.pid, m.v); return true; }
    if (m.v === 0) { toss(m.pid, m.to); return true; }
    if (m.v === 1 && m.to && s.duel && [s.duel.a, s.duel.b].includes(m.to)) {
      const mine = fans.get(m.to) ?? new Map(); fans.set(m.to, mine); mine.set(m.pid, (mine.get(m.pid) ?? 0) + 1); on("applause", {});
      let c = claps.get(m.to);
      if (!c) { c = { n: 0, box: el("cast-claps") }; c.box.append(el("")); air.append(c.box); claps.set(m.to, c); }
      c.box.firstChild.textContent = `👏 ${++c.n}`;
      c.box.firstChild.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 220 });
      const a = anchor(m.to); if (a) float("👏", a.x + (Math.random() - 0.5) * a.h, a.y - a.h * (reading(s) ? 0.3 : 0.8));
      follow();
      return true;
    }
    emote(m.pid, CHEER[m.v]); return true;
  }

  return { update, message, emote, toss, duo, destroy() { yam.stop(); photo.stop(); cancelAnimationFrame(frame); for (const a of [...actors.values()]) a.end(); air.remove(); } };
}
