// Live emotes on the TV. Draws in its own layer, over whichever element has data-pid="<player id>".
//   const cast = createCast(root);  cast.update(state) after every draw;  cast.message(m) for every other message.
import { EMOTES, characterURI } from "./characters.js";
import { emote as act } from "./stickers.js";

export { EMOTES };
const CHEER = [null, "clap", "laugh", "cheer"];
/** Screens with something to read above the players: here the words go under the character, on the snow. */
const reading = (s) => ["intro", "ballot", "duelround"].includes(s.screen) || (s.screen === "play" && !["race", "hot"].includes(s.tv?.scene));

export function createCast(root) {
  const el = (cls, text = "", tag = "div") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const air = el("cast-air"); air.setAttribute("aria-hidden", "true"); root.append(air);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const actors = new Map(), claps = new Map();
  let s = null, duelKey = "", recent = [], crowdAt = 0, frame = 0;

  function update(state) {
    s = state;
    if (!air.isConnected) root.append(air);
    // Cheering in a one-on-one is counted per match, and shown over the two players while they play.
    const key = s.duel ? `${s.duel.a}/${s.duel.b}` : "";
    if (key !== duelKey || s.screen === "versus") { duelKey = key; for (const c of claps.values()) c.box.remove(); claps.clear(); }
    for (const c of claps.values()) c.box.hidden = !["intro", "play", "duelround"].includes(s.screen);
    air.classList.toggle("reading", reading(s));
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
      a.box.style.transform = `translate(${Math.min(W - size * 0.62, Math.max(size * 0.62, q.x))}px, ${Math.max(q.y, size * 1.5)}px)`;
    }
    for (const [pid, c] of claps) { const p = !c.box.hidden && anchor(pid); if (p) c.box.style.transform = `translate(${p.x + (pid === s.duel?.a ? -1 : 1) * H * 0.105}px, ${H * 0.96}px)`; }
    if (actors.size || claps.size) frame = requestAnimationFrame(follow);
  }
  const float = (icon, x, y, delay = 0) => { const f = el("cast-float", icon); f.style.left = `${x}px`; f.style.top = `${y}px`; f.style.animationDelay = `${delay}ms`; air.append(f); setTimeout(() => f.remove(), 1700 + delay); };
  const player = (pid) => s?.players.find((p) => p.id === pid);

  function emote(pid, id) {
    const p = player(pid), e = EMOTES.find((x) => x.id === id);
    if (!p || !e || s.emotes === false) return;
    crowd(pid, e);
    actors.get(pid)?.end();
    if (actors.size >= 8) { const a = anchor(pid) ?? edge(pid); return float(e.icon, a.x, a.y - a.h); }
    const box = el("cast-actor"), say = el("cast-say"), img = el("", "", "img"), who = el("cast-who", p.name);
    say.append(el("cast-icon", e.icon, "i"), el("", e.sayZh, "b"), el("", e.say, "small"));
    img.alt = ""; img.src = characterURI(p.char, e.mood);
    box.append(say, img, who);
    const a = { box, hid: null, end: () => { clearTimeout(timer); box.remove(); if (a.hid) a.hid.style.visibility = ""; if (actors.get(pid) === a) actors.delete(pid); } };
    const timer = setTimeout(a.end, 2800);
    air.append(box); actors.set(pid, a);
    follow();
    act(img, p.char, e.id, { small: actors.size > 4, after: e.mood });
  }

  /** Several people sending the same emote close together sets off a moment for the whole room. */
  function crowd(pid, e) {
    const now = Date.now();
    recent = [...recent.filter((x) => now - x.at < 3000 && x.pid !== pid), { pid, id: e.id, at: now }];
    const same = recent.filter((x) => x.id === e.id).length, here = s.players.filter((p) => p.online && !p.noPhone).length;
    if (now - crowdAt < 7000 || same < Math.max(3, Math.ceil(here * 0.3))) return;
    crowdAt = now; recent = [];
    const W = air.clientWidth, H = air.clientHeight;
    if (!still.matches) for (let i = 0; i < (reading(s) ? 14 : 22); i++) float(e.icon, W * (0.03 + 0.94 * Math.random()), H * (reading(s) ? 0.9 : 0.78), Math.random() * 900);
    const chip = el("cast-crowd"); chip.append(el("cast-icon", e.icon, "i"), el("", `大家${e.sayZh}`, "b"), el("", `${same} people together!`, "small"));
    air.append(chip); setTimeout(() => chip.remove(), 2400);
  }

  function snowball(pid, to) {
    if (!player(pid) || s.emotes === false) return;
    const a = anchor(pid) ?? edge(pid), aim = to && to !== pid && player(to), W = air.clientWidth, H = air.clientHeight;
    const spot = () => { const b = aim && (anchor(to) ?? edge(to)); return b ? { x: b.x, y: b.y - b.h * 0.6 } : null; };
    // With no target it hits the glass near a side edge, clear of the question.
    const end = spot() ?? { x: W * (Math.random() < 0.5 ? 0.02 + Math.random() * 0.06 : 0.92 + Math.random() * 0.06), y: H * (0.15 + Math.random() * 0.45) };
    const start = { x: a.x, y: a.y - a.h * 0.6 }, peak = Math.min(start.y, end.y) - H * 0.22;
    const ball = el("cast-ball"); air.append(ball);
    const pos = Array.from({ length: 13 }, (_, i) => { const k = i / 12, y = (1 - k) ** 2 * start.y + 2 * k * (1 - k) * peak + k * k * end.y; return { transform: `translate(${start.x + (end.x - start.x) * k}px, ${y}px) scale(${aim ? 1 : 1 + k})` }; });
    ball.animate(pos, { duration: still.matches ? 1 : 750, easing: "linear" }).onfinish = () => {
      ball.remove();
      const hit = spot() ?? end, splat = el(`cast-splat${aim ? "" : " glass"}`); splat.style.left = `${hit.x}px`; splat.style.top = `${hit.y}px`; splat.style.setProperty("--turn", `${Math.random() * 360}deg`);
      air.append(splat); setTimeout(() => splat.remove(), 1700);
      const struck = aim && anchor(to)?.el;
      if (struck) struck.animate([{ rotate: "0deg" }, { rotate: "-22deg" }, { rotate: "13deg" }, { rotate: "-6deg" }, { rotate: "0deg" }], { duration: 600 });
    };
  }

  function message(m) {
    if (m.t !== "emote" && m.t !== "cheer") return false;
    if (!s) return true;
    if (m.t === "emote") { emote(m.pid, m.v); return true; }
    if (m.v === 0) { snowball(m.pid, m.to); return true; }
    if (m.v === 1 && m.to && s.duel && [s.duel.a, s.duel.b].includes(m.to)) {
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

  return { update, message, emote, snowball, destroy() { cancelAnimationFrame(frame); for (const a of [...actors.values()]) a.end(); air.remove(); } };
}
