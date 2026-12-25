// Music and sound effects for the TV board. Follows the room's state: call sound.update(state) after every state.
// Files: public/music/ and public/sfx/, all made for this game (see party-game/sound/README.md).
import { TRACKS, MIXES, USUAL, gameTune } from "./tracks.js";

const mirror = new URLSearchParams(location.search).has("mirror"); // a small copy of the board stays silent
let ac, fxOut, sfxLoading, s = null, prev = null, set = USUAL;
const buffers = new Map(), live = [], lastAt = new Map();

/** Starts sound. Browsers want a click or a key press first, so it keeps trying on each one until sound is on. */
export function wakeSound() {
  if (mirror) return;
  if (!ac) {
    ac = new AudioContext({ latencyHint: "interactive" });
    const limit = ac.createDynamicsCompressor(); // many effects at once stay clean
    limit.threshold.value = -10; limit.ratio.value = 8; limit.attack.value = 0.002; limit.release.value = 0.15;
    fxOut = ac.createGain(); fxOut.connect(limit).connect(ac.destination); fxOut.gain.value = loud(set.fx);
    ac.onstatechange = () => ac.state === "running" && settle();
    const views = [window]; try { if (parent !== window && parent.document) views.push(parent); } catch {}
    for (const w of views) for (const e of ["pointerdown", "keydown"]) w.addEventListener(e, () => ac.state !== "running" && ac.resume());
    sfxLoading = fetch("/sfx/list.json").then((r) => r.json()).then((names) => Promise.all(names.map((f) => fetch(`/sfx/${f}`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((b) => buffers.set(f.replace(/\.\w+$/, ""), b)).catch(() => {})))).catch(() => {});
  }
  ac.resume();
}
const on = () => ac?.state === "running";
const loud = (n) => (n / 10) ** 1.6 * 1.25;

// ---------- effects ----------

/** Plays an effect. vol 0..1, rate changes pitch, at delays it, gap is the least time between two of the same. */
function fx(name, { vol = 1, rate = 1, at = 0, gap = 60, group = name, most = 4 } = {}) {
  if (!on() || !set.fx) return;
  const buf = buffers.get(name), now = performance.now();
  if (!buf || now - (lastAt.get(name) ?? -1e9) < gap) return;
  for (let i = live.length - 1; i >= 0; i--) if (live[i].until < now) live.splice(i, 1);
  if (live.length >= 18 || live.filter((x) => x.group === group).length >= most) return;
  lastAt.set(name, now); live.push({ group, until: now + (at + buf.duration / rate) * 1000 });
  const o = ac.createBufferSource(), g = ac.createGain();
  o.buffer = buf; o.playbackRate.value = rate; g.gain.value = vol * (talking ? 0.35 : 1);
  o.connect(g).connect(fxOut); o.start(ac.currentTime + at);
}
const about = (n, by = 0.06) => n * (1 - by + Math.random() * by * 2);

// ---------- music ----------

/** One player: fades between songs and remembers where each stopped. */
function deck() {
  const el = new Audio(), g = ac.createGain(); el.preload = "auto"; g.gain.value = 0;
  ac.createMediaElementSource(el).connect(g).connect(ac.destination);
  let id = null, want = 0, timer;
  const ramp = (to, secs) => { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(to, ac.currentTime, secs / 3); };
  return {
    el, get id() { return id; }, get playing() { return want > 0 && !el.paused; },
    play(next, vol, secs = 0.8) {
      clearTimeout(timer);
      if (next !== id) { id = next; want = -1; el.src = `/music/${next}.mp3`; g.gain.cancelScheduledValues(0); g.gain.value = 0; }
      if (el.paused) el.play().catch(() => {});
      if (vol !== want) ramp(want = vol, secs);
    },
    stop(secs = 0.7) { if (!want) return; want = 0; ramp(0, secs); clearTimeout(timer); timer = setTimeout(() => el.pause(), secs * 1500); },
  };
}
let party, bed, song = null, queue = [], talking = false, hushUntil = 0, hushTimer, songTimer;
const listOf = (id) => { // a song that has since been taken out plays the party mix instead
  const m = MIXES.find((x) => x.id === id) ?? (TRACKS.some((t) => t.id === id) ? null : MIXES[0]);
  return (m ? TRACKS.filter(m.of) : TRACKS.filter((t) => t.id === id)).map((t) => t.id);
};
/** The next song: shuffled, and none twice before all have played. */
function nextSong() {
  const all = listOf(set.music); queue = queue.filter((x) => all.includes(x));
  if (!queue.length) { queue = all.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (queue.length > 1 && queue[0] === song) queue.push(queue.shift()); }
  song = queue.shift() ?? null;
}
function songNote() {
  const t = TRACKS.find((x) => x.id === song); if (!t || !["lobby", "board", "duelboard", "lineup"].includes(s?.screen)) return;
  document.querySelector(".songnote")?.remove();
  const n = document.createElement("div"); n.className = "songnote"; n.textContent = `♪ ${t.name} ${t.nameZh}`; document.body.append(n); setTimeout(() => n.remove(), 5000);
}
/** Makes the music match the state, the settings and whoever is talking. */
function settle() {
  if (!on() || !s) return;
  if (!party) {
    party = deck(); bed = deck(); bed.el.loop = true;
    const again = () => { nextSong(); clearTimeout(songTimer); songTimer = setTimeout(() => { party.el.currentTime = 0; settle(); if (listOf(set.music).length > 1) songNote(); }, 900); };
    party.el.addEventListener("ended", again); party.el.addEventListener("error", () => party.el.src && setTimeout(again, 5000));
  }
  fxOut.gain.setTargetAtTime(loud(set.fx), ac.currentTime, 0.05);
  const hush = performance.now() < hushUntil, duck = talking ? 0.15 : hush ? 0.3 : 1, secs = duck < 1 ? 0.2 : 0.6;
  const all = listOf(set.music), vol = loud(set.level) * 0.9 * duck, tune = s.paused ? null : gameTune(s);
  if (!all.length || !vol) { party.stop(0.4); bed.stop(0.4); return; }
  if (!all.includes(song)) { nextSong(); if (listOf(set.music).length) songNote(); }
  if (tune === "") { party.stop(); bed.stop(); }
  else if (tune && set.games) { party.stop(); bed.play(tune, vol * 0.85, secs); }
  else { bed.stop(); party.play(song, vol * (s.screen === "play" && !s.paused ? 0.55 : s.screen === "intro" ? 0.7 : 1), secs); }
}
/** Lowers the music while a fanfare plays. */
function hushFor(secs) { hushUntil = Math.max(hushUntil, performance.now() + secs * 1000); clearTimeout(hushTimer); hushTimer = setTimeout(settle, hushUntil - performance.now() + 20); settle(); }

// ---------- the song-guessing games ----------

function bell(freq, at = 0, len = 0.5, vol = 0.12, keep) {
  if (!on()) return;
  for (const [k, v] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = freq * k; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len / k ** 0.3);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); keep?.push(o);
  }
}
const note = (n) => 440 * 2 ** ((n - 69) / 12);
let loop, playing = [];
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// ---------- what just happened in the room ----------

const total = (x) => Object.values(x ?? {}).reduce((a, b) => a + b, 0);
function changes(a, b) {
  const t = b.tv ?? {}, u = a.tv ?? {}, fresh = b.step !== a.step;
  if (b.players.length > a.players.length) fx("join");
  if ((b.challenges?.length ?? 0) > (a.challenges?.length ?? 0)) fx("challenge", { vol: 0.7 });
  if (b.paused !== a.paused && !fresh) return fx(b.paused ? "pause" : "resume");
  if (!fresh) {
    if (b.screen !== a.screen) return;
    const n = (t.answered ?? t.right ?? []).length, m = (u.answered ?? u.right ?? []).length;
    if (n > m) t.right ? fx("pair", { vol: 0.8 }) : n === t.total && n > 1 ? fx("alllock") : fx("lock", { rate: Math.min(1.9, 1 + (n - 1) * 0.06), most: 6 });
    if (b.screen === "ballot" && total(Object.fromEntries(Object.keys(b.votes ?? {}).map((k) => [k, 1]))) > Object.keys(a.votes ?? {}).length) fx("lock");
    if (b.screen === "signup" && b.playing.length > a.playing.length) fx("lock", { rate: Math.min(1.8, 1 + b.playing.length * 0.04) });
    if (t.holders && t.holders.join() !== u.holders?.join()) fx("hot", { rate: about(1.1) });
    if (t.red != null && t.red !== u.red) fx(t.red ? "timeup" : "go", { vol: 0.8 });
    if (t.scene === "room" && t.stage === "judge" && t.winners?.length > (u.winners?.length ?? 0)) fx("point");
    return;
  }
  switch (b.screen) {
    case "result": fx("win"); return hushFor(5);
    case "duelresult": fx("duelwin"); fx("bigcheer", { at: 0.9, vol: 0.5 }); return hushFor(4);
    case "duelround": fx("duelwin", { vol: 0.8 }); return hushFor(3);
    case "awards": fx("awards"); return hushFor(6.5);
    case "versus": fx("versus"); return hushFor(1.5);
    case "board": case "duelboard": return fx("board", { vol: 0.8 });
    case "lineup": return fx("lineup");
    case "intro": case "ballot": case "signup": return fx("start");
    case "play": break;
    default: return;
  }
  if (t.scene === "board") return t.stage === "over" ? fx(t.won ? "point" : "miss") : fx("piece", { rate: t.order?.indexOf(t.turn) ? 1 : 1.15 });
  if (t.scene === "pairs") return t.stage === "look" ? (fx("flip"), fx(t.hit ? "pair" : "miss", { at: 0.2 })) : fx("piece", { vol: 0.6 });
  if (t.scene === "dice") return fx(t.stage === "reveal" ? "reveal" : t.bids?.length ? "piece" : "dice");
  if (t.scene === "snatch" && t.stage === "look") return fx(t.from ? "throw" : "pair");
  if (t.stage === "boom") { fx("boom"); return hushFor(1.5); }
  if (t.scene === "royale" && t.stage === "reveal") return Object.keys(t.throws ?? {}).forEach((_, i) => fx("hit-snowball", { at: 0.15 * i, gap: 0, most: 5, rate: about(1) }));
  if (t.stage === "done") return fx("timeup");
  if (t.answer != null || t.stage === "reveal" || t.counts) return fx("reveal");
  if (t.stage === "go") return fx("go", { vol: 0.9 });
  if (t.stage === "ready" || t.stage === "watch") return fx("count");
  if (t.scene === "bomb") return fx("tock");
  fx("start", { vol: 0.6 });
}

/** Counts down the last seconds, and lets the fuse burn faster in hot potato. */
let lastTick = "", fuseAt = 0;
if (!mirror) setInterval(() => {
  if (!s || s.paused || s.reading || s.left == null || !on()) return;
  const now = Date.now(), scene = s.tv?.scene;
  if (scene === "hot" && s.tv.stage === "go") {
    if (now < fuseAt) return;
    const gone = (now - s.stepAt) / 1000; fuseAt = now + Math.max(220, 800 - gone * 32); // by time gone, so it gives nothing away
    return fx("tock", { vol: 0.7, rate: 1 + gone * 0.015 });
  }
  if (!["play", "signup", "intro"].includes(s.screen) || ["timing", "react"].includes(scene) || (s.screen === "play" && ["reveal", "ready", "done", "over", "look"].includes(s.tv?.stage))) return;
  const n = Math.ceil((s.at + s.left - now) / 1000), key = `${s.step}/${n}`;
  if (n < 1 || n > (s.screen === "intro" ? 3 : 5) || key === lastTick || s.tv?.answer != null) return;
  lastTick = key;
  s.screen === "intro" ? fx("count", { rate: 1 + (3 - n) * 0.12 }) : n > 3 ? fx("tick") : fx("tock");
}, 60);

// ---------- players playing with each other ----------

let yam = null;
const YAM_LOOP = [0.7, 2.9]; // seconds: the "y" plays once, then the long "aaa" goes round for as long as people hold
function yamStop(secs = 0.15) { if (!yam) return; const y = yam; yam = null; clearTimeout(y.timer); y.g.gain.setTargetAtTime(0, ac.currentTime, secs); y.o.stop(ac.currentTime + secs * 6); }
function yamStart() {
  if (!on() || !set.fx || yam || !buffers.has("yam")) return;
  const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = buffers.get("yam"); o.loop = true; o.loopStart = YAM_LOOP[0]; o.loopEnd = YAM_LOOP[1]; g.gain.value = 0; o.connect(g).connect(fxOut); o.start();
  yam = { o, g }; yamLevel(1, 0);
}
function yamLevel(n, secs) {
  if (!yam) yamStart(); if (!yam) return;
  yam.g.gain.setTargetAtTime(Math.min(1, 0.45 + n * 0.06) * (n ? 1 : 0), ac.currentTime, 0.12); yam.o.playbackRate.setTargetAtTime(0.95 + Math.min(0.27, secs * 0.027), ac.currentTime, 0.2);
  clearTimeout(yam.timer); yam.timer = setTimeout(yamStop, 1500); // if the end never arrives
  hushFor(1);
}
const EMOTE = { group: "emote", most: 5, gap: 150 };
function cast(name, d = {}) {
  switch (name) {
    case "emote": return fx(d.v, { ...EMOTE, vol: live.filter((x) => x.group === "emote").length > 2 ? 0.35 : 0.6, rate: about(1) });
    case "crowd": fx(d.v, { vol: 0.8, gap: 0 }); return fx("bigcheer", { at: 0.1, vol: 0.7, gap: 2000 });
    case "throw": return fx("throw", { vol: 0.5, rate: about(1, 0.12), most: 3 });
    case "hit": return fx(d.v === "snowball" && !d.aimed ? "hit-glass" : `hit-${d.v}`, { group: "hit", most: 5, vol: 0.8, rate: about(1) });
    case "duo": return fx(d.v, { vol: 0.9, gap: 200 });
    case "war": return fx("war", { gap: 3000 });
    case "applause": return fx("oneclap", { vol: 0.5, rate: about(1, 0.15), gap: 45, most: 6 });
    case "fans": return fx("fans", { gap: 1500 });
    case "yam": return yamStart();
    case "yamLevel": return yamLevel(d.n ?? 1, d.secs ?? 0);
    case "seng": yamStop(0.05); fx("seng", { gap: 1000 }); return hushFor(2.5);
    case "photoCount": return fx("count", { rate: 1 + (3 - d.n) * 0.12, gap: 0 });
    case "photo": return fx("photo");
  }
}

export const sound = {
  /** Call with every state from the room. */
  update(state) {
    if (mirror) return;
    prev = s; s = state; s.stepAt = prev?.step === s.step ? prev.stepAt : Date.now();
    const was = set; set = { ...USUAL, ...state.sound };
    if (set.skip !== was.skip && prev) { nextSong(); songNote(); }
    if (set.music !== was.music) queue = [];
    if (prev) changes(prev, s);
    if (!prev || s.step !== prev.step || s.paused !== prev.paused) sound.tune(s.paused ? null : s.tv?.tune);
    settle();
  },
  /** The voice is speaking: music goes down and effects get softer. Just on or off, not counted. */
  duck(yes) { talking = !!yes; settle(); },
  quiet(yes) { sound.duck(yes); },
  /** For things on the board that are not in the state. */
  cast(name, detail) { cast(name, detail); },
  asked: () => fx("lineup", { vol: 0.8 }),
  face: (face) => face && fx("flip", { rate: 1.1 }),
  pong(m, was) {
    if (!was) return;
    if (m.score.join() !== was.score.join()) return fx("point");
    if (pongDir && Math.sign(m.x - was.x) === -pongDir) fx("bounce", { rate: about(1), gap: 120 });
    pongDir = Math.sign(m.x - was.x) || pongDir;
  },
  /** Plays "E4:1 F#4:0.5" (note:beats) again and again until called with nothing. */
  tune: (text) => {
    clearTimeout(loop); for (const o of playing) try { o.stop(); } catch {} playing = [];
    if (!text) return;
    const notes = text.trim().split(/\s+/).map((x) => { const m = x.match(/^([A-G])([#b]?)(\d):([\d.]+)$/); return m && [12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), +m[4]]; }).filter(Boolean), BEAT = 0.46;
    const play = () => { playing = []; let at = 0.15; for (const [n, beats] of notes) { bell(note(n + 12), at, Math.max(0.5, beats * BEAT * 1.6), 0.2, playing); at += beats * BEAT; } loop = setTimeout(play, (at + 1.6) * 1000); };
    play();
  },
  /** For tests. */
  peek: () => ({ on: on(), effects: buffers.size, song, party: party?.playing ? party.id : null, bed: bed?.playing ? bed.id : null, at: party?.el.currentTime, talking, heard: [...lastAt.keys()] }),
};
let pongDir = 0;
