import games from "../data/games.json";
import CHARACTER_IDS from "../data/character-ids.json";
import { TYPES } from "./types.js";
import { shuffle, clean } from "./util.js";
import * as Score from "./scoring.js";
import * as Line from "./lineup.js";
import { suggestions } from "../public/suggest.js";
import { TRACKS, MIXES, USUAL } from "../public/tracks.js";

const PLAYABLE = games.filter((g) => TYPES[g.type]);
const card = (g) => ({ id: g.id, name: g.name, nameZh: g.nameZh, icon: g.icon, tagline: g.tagline, taglineZh: g.taglineZh,
  rules: g.rules ?? [], rulesZh: g.rulesZh, type: g.type,
  tags: g.tags ?? [], minPlayers: g.minPlayers ?? 1, duel: !!g.duel, cat: g.cat, minutes: g.minutes });
const CATALOG = PLAYABLE.map(card);
/** Group games that also work for two, used only while there are no games marked `duel`. */
const TWO_PLAYER_TYPES = ["mash", "choice", "guess", "number", "react", "timing"];

/** Checks a question the host typed, by game type. Types without an entry take no questions. */
const text = (v, max = 160) => clean(v, max);
const list = (v, max) => (Array.isArray(v) ? v.map((x) => text(x, 60)).filter(Boolean).slice(0, max) : []);
export const QUESTION = {
  choice: (m) => { const options = list(m.options, 4), q = text(m.q); return q && options.length >= 2 ? { q, options, answer: 0 } : null; },
  guess: (m) => { const prompt = text(m.q), answers = list(m.options, 6); return prompt && answers.length ? { prompt, answers, hints: [] } : null; },
  number: (m) => { const q = text(m.q), answer = Number(m.answer); return q && m.answer !== "" && Number.isFinite(answer) ? { q, answer, unit: text(m.unit, 20) } : null; },
  bluff: (m) => { const q = text(m.q), truth = text(m.answer, 40); return q && truth ? { q, truth } : null; },
  draw: (m) => text(m.q, 40) || null,
  vote: (m) => { const q = text(m.q), options = list(m.options, 4); return q ? (options.length >= 2 ? { q, options } : { q }) : null; },
  caption: (m) => { const prompt = text(m.q); return prompt ? { prompt } : null; },
  imposter: (m) => { const word = text(m.q, 40), other = text(m.answer, 40); return word && other ? { word, other } : null; },
};
const between = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, n)) : undefined; };

class Aborted extends Error {}
const VOICE = { lang: "both", rate: 1, volume: 1 };
const READ_MS = 40000; // the longest the TV's voice may stop the clock

/** One party. Holds every connection, profile and score, and runs one game at a time. */
export class Room {
  constructor(ctx, env) {
    if (env?.LOG_WAKE) console.log("room awake");
    this.ctx = ctx;
    this.sockets = new Map(); // socket -> { role: "tv" | "phone", pid }
    this.s = null;            // saved state
    this.live = null;         // the step on screen now; not saved
    this.run = null;          // the running game
    this.stepNo = Math.floor(Date.now() / 1000); // keeps rising after a sleep, so phones never mistake a new step for an old one
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get("state")) ?? this.fresh();
      for (const ws of ctx.getWebSockets()) this.sockets.set(ws, ws.deserializeAttachment() ?? { role: null });
      this.live = this.s.view ?? null;
    });
  }

  fresh() {
    return { tvKey: null, players: {}, hostId: null, family: true, played: [], used: {}, custom: {}, nextId: 1, log: [], duels: [] };
  }

  save() { this.ctx.storage.put("state", this.s); }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    this.mark(server, { role: null });
    return new Response(null, { status: 101, webSocket: client });
  }

  // Between games the room sleeps while everyone stays connected, and any message wakes it. A sleeping room
  // forgets everything outside `this.s` and the note kept on each connection, and costs nothing.

  webSocketMessage(ws, data) {
    try { this.onMessage(ws, JSON.parse(String(data).slice(0, 20000))); }
    catch (err) { console.error("message failed", err); }
  }
  webSocketClose(ws) {
    const c = this.sockets.get(ws);
    if (!this.sockets.delete(ws)) return;
    if (c.pid && !this.online(c.pid)) this.yam(c.pid, false);
    const p = this.s.players[c.pid];
    if (p && !this.online(p.id)) { p.seen = Date.now(); this.save(); }
    this.syncSoon();
  }
  webSocketError(ws) { this.webSocketClose(ws); }

  /** Changes what we know about a connection, and keeps it for when the room wakes up. */
  mark(ws, changes) {
    const c = { ...this.sockets.get(ws), ...changes };
    this.sockets.set(ws, c);
    try { ws.serializeAttachment(c); } catch {}
    return c;
  }

  // ---------- connections ----------

  send(ws, msg) { try { ws.send(JSON.stringify(msg)); } catch { this.sockets.delete(ws); } }
  /** To every board. The control window gets only words for the host. */
  toTV(msg) { for (const [ws, c] of this.sockets) if (c.role === "tv" && (c.kind !== "control" || msg.t === "toast")) this.send(ws, msg); }
  tvs(kind) { return [...this.sockets.values()].filter((c) => c.role === "tv" && c.kind === kind).length; }
  toPlayer(pid, msg) { for (const [ws, c] of this.sockets) if (c.pid === pid) this.send(ws, msg); }
  online(pid) { for (const c of this.sockets.values()) if (c.pid === pid) return true; return false; }
  playerBySecret(secret) { return secret && Object.values(this.s.players).find((p) => p.secret === secret); }

  onMessage(ws, m) {
    const c = this.sockets.get(ws);
    if (!c || !m || typeof m.t !== "string") return;
    if (m.t === "ping") return this.send(ws, { t: "pong" });
    if (m.t === "tv") {
      if (!this.s.tvKey) { this.s.tvKey = String(m.key).slice(0, 64); this.save(); }
      if (m.key !== this.s.tvKey) return this.send(ws, { t: "denied" });
      // A laptop may also open the controls, or a small copy of the board inside them.
      this.mark(ws, { role: "tv", kind: ["control", "mirror"].includes(m.kind) ? m.kind : undefined });
      return this.sync();
    }
    // The voice on the TV: which voices the laptop has, and when it starts and stops reading a step.
    if (m.t === "voice") {
      if (c.role !== "tv" || c.kind) return; // only a real board has a voice
      if (m.names) { this.mark(ws, { voices: { en: clean(m.names.en, 80), zh: clean(m.names.zh, 80) } }); return this.syncSoon(); }
      return m.on ? this.reading(m.step) : this.readDone(m.step);
    }
    // A laptop that lost its key asks for this party back; the host says yes on their phone.
    if (m.t === "tvAsk") {
      if (!this.s.tvKey) return this.send(ws, { t: "noroom" });
      this.mark(ws, { asking: true });
      this.send(ws, { t: "waiting" });
      return this.sync();
    }
    if (m.t === "hello") {
      if (!this.s.tvKey) return this.send(ws, { t: "noroom" });
      this.mark(ws, { role: "phone", pid: this.playerBySecret(m.secret)?.id });
      return this.sync();
    }
    if (m.t === "join" && c.role === "phone") return this.join(ws, c, m);
    if (m.t === "host") {
      if (c.role === "tv" || (c.pid && c.pid === this.s.hostId)) this.hostCommand(m);
      return;
    }
    if (!c.pid || !this.s.players[c.pid]) return;
    if (m.t === "edit") return this.editProfile(c.pid, m);
    if (m.t === "in") return this.signup(c.pid, m.on !== false);
    if (m.t === "pick") return this.pickVote(c.pid, m.id);
    if (["emote", "cheer", "throw", "duo"].includes(m.t)) return this.emote(c.pid, m);
    if (m.t === "yam") return this.yam(c.pid, !!m.on);
    if (m.t === "ask") return this.ask(c.pid, m);
    if (m.t === "love") return this.love(c.pid, m.id, m.on !== false);
    if (m.t === "challenge") return this.challenge(c.pid, m);
    if (m.t === "answer") return this.answerChallenge(c.pid, m);
    if (m.t === "act") return this.live?.onAct?.(c.pid, m.v, m.step);
  }

  freeCharacter(want, exceptPid) {
    const taken = new Set(Object.values(this.s.players).filter((p) => p.id !== exceptPid).map((p) => p.char));
    if (CHARACTER_IDS.includes(want) && !taken.has(want)) return want;
    const free = CHARACTER_IDS.filter((id) => !taken.has(id));
    return free.length ? shuffle(free)[0] : CHARACTER_IDS[0];
  }

  join(ws, c, m) {
    if (c.pid) return this.sync();
    const name = clean(m.name, 14);
    const secret = String(m.secret ?? "").slice(0, 64);
    if (!name || secret.length < 16) return this.send(ws, { t: "error", text: "先写名字 Type a name first" });
    const same = Object.values(this.s.players).find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (same && (this.online(same.id) || !m.reclaim)) {
      return this.send(ws, { t: "nametaken", name: same.name, char: same.char, canReclaim: !this.online(same.id) });
    }
    if (same) { same.secret = secret; this.mark(ws, { pid: same.id }); }
    else {
      const p = this.addPlayer(name, m.char, secret);
      this.mark(ws, { pid: p.id });
      if (!this.s.hostId) this.s.hostId = p.id;
    }
    this.save();
    this.sync();
  }

  addPlayer(name, char, secret) {
    const id = "p" + this.s.nextId++;
    return (this.s.players[id] = { id, secret, name, char: this.freeCharacter(char), noPhone: !secret });
  }

  editProfile(pid, m) {
    const p = this.s.players[pid];
    const name = clean(m.name, 14);
    const clash = Object.values(this.s.players).some((o) => o.id !== pid && o.name.toLowerCase() === name.toLowerCase());
    if (name && !clash) p.name = name;
    if (m.char) p.char = this.freeCharacter(m.char, pid);
    this.save();
    this.sync();
  }

  /** A guest's character acts on the TV. `to` aims it at someone. Too many too fast are dropped. */
  emote(pid, m) {
    if (this.s.emotes === false) return;
    const quick = m.t === "cheer" || m.t === "throw", now = Date.now(), last = (this.emoted ??= new Map()), key = `${quick}/${pid}`;
    if (m.t === "cheer" ? ![0, 1, 2, 3].includes(m.v) : typeof m.v !== "string" || !/^[a-z-]{2,20}$/.test(m.v)) return;
    const to = typeof m.to === "string" && m.to !== pid && Object.hasOwn(this.s.players, m.to) ? m.to : undefined;
    if (m.t === "duo" && !to) return;
    if (now - (last.get(key) ?? 0) < (quick ? 400 : 1200)) return;
    last.set(key, now);
    this.toTV({ t: m.t, pid, v: m.v, to });
    // The other person's phone hears about it, so they can answer back. At most one every 2 seconds.
    if (to && m.t !== "cheer" && now - (last.get(`got/${to}`) ?? 0) > 2000) { last.set(`got/${to}`, now); this.toPlayer(to, { t: "got", from: pid, kind: m.t, v: m.v }); }
  }

  /** A Yam Seng toast: people hold a button together between games. Only the start and end of each hold is sent. */
  yam(pid, on) {
    const holding = (this.yams ??= new Set());
    if (on === holding.has(pid)) return;
    if (on && (this.s.emotes === false || (this.run && !["result", "duelresult"].includes(this.live?.screen)))) return;
    if (on) holding.add(pid); else holding.delete(pid);
    this.toTV({ t: "yam", pid, on });
  }

  /** A guest asks for a game, joins someone else's request, or takes theirs back. */
  ask(pid, m) {
    const g = this.catalog().find((x) => x.id === m.id);
    if (m.on === false) Line.leave(this.s, pid, m.id);
    else if (!g || this.s.requests === false) return;
    else {
      const was = Line.lineup(this.s).find((e) => e.id === g.id)?.by.includes(pid), done = Line.ask(this.s, pid, g.id, !!m.swap, (id) => this.waiting().some((e) => e.id === id));
      if (done === "full") return this.toPlayer(pid, { t: "toast", text: "你已经有一个游戏在排队 You already have a game waiting" });
      if (!was) this.toTV({ t: "asked", pid, id: g.id });
    }
    this.save();
    this.syncSoon();
  }
  /** What is waiting, without the game on now and games the host has hidden. */
  waiting() {
    const ok = new Set(this.catalog().map((g) => g.id));
    return Line.lineup(this.s).filter((e) => e.id !== this.run?.def?.id && ok.has(e.id));
  }

  /** A heart for a game that was played tonight, from anyone, also those who only watched. */
  love(pid, id, on) {
    if (!this.s.played.includes(id)) return;
    const all = (this.s.loves ??= {}), rest = (all[id] ?? []).filter((x) => x !== pid);
    if (on) rest.push(pid);
    if (rest.length) all[id] = rest; else delete all[id];
    this.save();
    this.syncSoon();
  }

  /** Games like the loved ones, once a few others have been played in between. In a crowd one heart is not enough. */
  suggest() {
    const { loves = {}, played, custom, family } = this.s, queue = Line.lineup(this.s).map((e) => e.id), crowd = Object.keys(this.s.players).length;
    const key = JSON.stringify([loves, played.length, queue, family, crowd, Object.keys(custom).filter((id) => custom[id].off)]);
    if (this.suggested?.key !== key) this.suggested = { key, list: suggestions({ all: CATALOG, pool: this.catalog().filter((g) => !g.duel && !queue.includes(g.id) && g.minPlayers <= crowd), played, loves, enough: crowd > 3 ? 2 : 1 }) };
    return this.suggested.list;
  }

  // ---------- host ----------

  hostCommand(m) {
    const p = this.s.players[m.pid];
    switch (m.cmd) {
      case "start": return this.startGame(m.game);
      case "ballot": return this.startBallot();
      case "next": return this.live?.skip?.();
      case "pause": return this.togglePause();
      case "hide": if (this.live) { this.live.hidden = !this.live.hidden; this.sync(); } return;
      case "stop": return this.stopGame();
      case "more": { const l = this.live; if (l?.deadline && l.arm) { l.deadline += 15000; l.seconds += 15; if (!l.pausedAt && !l.readingAt) l.arm(); this.sync(); } return; }
      case "lineAdd": case "lineTop": if (this.catalog().some((g) => g.id === m.game)) (m.cmd === "lineAdd" ? Line.add : Line.first)(this.s, m.game); break;
      case "lineOut": Line.remove(this.s, m.game); break;
      case "lineMove": Line.move(this.s, m.game, Number(m.by) || 0, this.run?.def?.id); break;
      case "lineClear": this.s.lineup = Line.lineup(this.s).filter((e) => e.id === this.run?.def?.id); break;
      case "lineNext": { const e = this.waiting()[0]; return e && this.startGame(e.id); }
      case "lineBoard": if (!this.run) this.show({ screen: "lineup" }); break;
      case "voice": {
        const v = (this.s.voice = { ...VOICE, ...this.s.voice });
        if (["both", "en", "zh", "off"].includes(m.lang)) v.lang = m.lang;
        if ([0.85, 1, 1.2].includes(m.rate)) v.rate = m.rate;
        if (m.volume >= 0 && m.volume <= 1) v.volume = m.volume;
        break;
      }
      case "say": return this.toTV({ t: "say" });
      case "requests": this.s.requests = this.s.requests === false; break;
      case "tvAnswer":
        for (const [ws, c] of this.sockets) if (c.asking) { this.mark(ws, { asking: false }); this.send(ws, m.yes ? { t: "tvKey", key: this.s.tvKey } : { t: "denied" }); }
        return this.sync();
      case "double": this.s.double = !this.s.double; break;
      case "photo":
        if (!this.run) for (const ws of this.sockets.keys()) this.send(ws, { t: "photo" });
        return;
      case "emotes": this.s.emotes = this.s.emotes === false; break;
      case "sound": { // music and effects on the TV: only what is named changes
        const o = (this.s.sound = { ...USUAL, ...this.s.sound }), level = (v) => Math.min(10, Math.max(0, Math.round(Number(v)) || 0));
        if ([...TRACKS, ...MIXES].some((x) => x.id === m.music)) { if (o.music !== "off") o.last = o.music; o.music = m.music; }
        for (const k of ["level", "fx"]) if (k in m) o[k] = level(m[k]);
        if ("games" in m) o.games = !!m.games;
        if (m.skip) o.skip++;
        break;
      }
      case "family": this.s.family = !this.s.family; break;
      case "board": if (!this.run) this.show({ screen: "board" }); break;
      case "awards": if (!this.run) this.show({ screen: "awards", awards: this.awards() }); break;
      case "lobby": if (!this.run) this.show(null); break;
      case "custom": {
        if (!PLAYABLE.some((g) => g.id === m.game)) return;
        const c = (this.s.custom[m.game] ??= {});
        if ("rounds" in m) c.rounds = between(m.rounds, 1, 15);
        if ("seconds" in m) c.seconds = between(m.seconds, 5, 300);
        if ("off" in m) c.off = !!m.off;
        if ("onlyMine" in m) c.onlyMine = !!m.onlyMine;
        break;
      }
      case "addQuestion": {
        const def = PLAYABLE.find((g) => g.id === m.game);
        const item = def && QUESTION[def.type]?.(m);
        if (!item) return this.toHost({ t: "toast", text: "先填好题目和答案 Fill in the question and its answers first" });
        const c = (this.s.custom[def.id] ??= {});
        if ((c.extra ??= []).length >= 60) return;
        c.extra.push(item);
        this.s.used[def.id] = [];
        this.toHost({ t: "toast", text: "加好了 Added" });
        break;
      }
      case "deleteQuestion": this.s.custom[m.game]?.extra?.splice(m.index, 1); this.s.used[m.game] = []; break;
      case "judge": return this.live?.onAct?.("host", m.v);
      case "in": return p && this.signup(p.id, m.on !== false);
      case "host": if (p && !p.noPhone) this.s.hostId = p.id; break;
      case "medal": if (p && [1, 2, 3].includes(m.place) && Math.abs(m.by) === 1) Score.recordFix(this.s, p.id, m.place, m.by); break;
      case "undo": if (!this.run) Score.undoLast(this.s); break;
      case "duel": {
        // The host's choice replaces a match these two already had waiting.
        for (const o of Score.openDuels(this.s)) if ([o.from, o.to].includes(m.a) && [o.from, o.to].includes(m.b)) Score.dropDuel(this.s, o.id);
        const d = Score.challenge(this.s, m.a, m.b, { game: this.duelGame(m.game), bestOf: m.bestOf, ready: true });
        if (!d) return this.toHost({ t: "toast", text: "他们已经有一场挑战在等 Those two already have a challenge waiting" });
        if (!this.run) return this.startDuel(d.id);
        break;
      }
      case "duelStart": return this.startDuel(m.id);
      case "duelDrop": Score.dropDuel(this.s, m.id); break;
      case "duelBoard": if (!this.run) this.show({ screen: "duelboard" }); break;
      case "add": {
        const name = clean(m.name, 14);
        if (name && !Object.values(this.s.players).some((o) => o.name.toLowerCase() === name.toLowerCase())) this.addPlayer(name);
        break;
      }
      case "remove": if (p) this.removePlayer(p.id); break;
      case "resetScores":
        Score.resetScores(this.s);
        this.s.played = [];
        this.s.loves = {};
        break;
      case "deleteParty":
        this.stopGame();
        this.s = { ...this.fresh(), tvKey: this.s.tvKey };
        for (const ws of this.sockets.keys()) this.mark(ws, { pid: undefined });
        break;
      default: return;
    }
    this.save();
    this.sync();
  }

  removePlayer(pid) {
    if (this.run?.duel && this.run.players.has(pid)) this.stopGame();
    delete this.s.players[pid];
    for (const [id, who] of Object.entries(this.s.loves ?? {})) if (who.includes(pid)) { const rest = who.filter((x) => x !== pid); if (rest.length) this.s.loves[id] = rest; else delete this.s.loves[id]; }
    this.run?.players.delete(pid);
    Line.forget(this.s, pid);
    for (const [ws, c] of this.sockets) if (c.pid === pid) this.mark(ws, { pid: undefined });
    if (this.s.hostId === pid) this.s.hostId = Object.values(this.s.players).find((q) => !q.noPhone && this.online(q.id))?.id ?? null;
    this.live?.check?.();
  }

  // ---------- running a game ----------

  catalog() { return this.allowed().filter((g) => !g.duel); }
  duelCatalog() {
    const all = this.allowed(), own = all.filter((g) => g.duel);
    return own.length ? own : all.filter((g) => TWO_PLAYER_TYPES.includes(g.type) && g.minPlayers <= 2);
  }
  allowed() { return CATALOG.filter((g) => !this.s.custom[g.id]?.off && !(this.s.family && g.tags.includes("adults"))); }

  /** A game with the host's own rounds, timing and questions applied. */
  customised(def) {
    const c = this.s.custom[def.id];
    if (!c) return def;
    const options = { ...def.options };
    if (c.rounds) options.rounds = c.rounds;
    if (c.seconds) options[def.type === "imposter" ? "talkSeconds" : "seconds"] = c.seconds;
    // Questions saved before a game changed from typing to tapping have no options, so they are left out.
    const extra = (c.extra ?? []).filter((item) => def.type !== "choice" || item.options).map((item) => (typeof item === "string" ? { word: item, mine: true } : { ...item, mine: true }));
    return { ...def, options, content: c.onlyMine && extra.length ? extra : [...extra, ...(def.content ?? [])] };
  }
  toHost(msg) {
    if (this.tvs("control")) { for (const [ws, c] of this.sockets) if (c.kind === "control") this.send(ws, msg); } else this.toTV(msg);
    if (this.s.hostId) this.toPlayer(this.s.hostId, msg);
  }

  async startBallot() {
    if (this.run) return;
    const recent = new Set(this.s.played.slice(-10));
    const lined = new Set(this.waiting().map((e) => e.id)), pool = this.catalog().filter((g) => !lined.has(g.id)); // those are coming up anyway
    const fresh = pool.filter((g) => !recent.has(g.id));
    const idea = this.suggest()[0], liked = idea && pool.find((g) => g.id === idea.id);
    const others = shuffle((fresh.length >= 3 ? fresh : pool).filter((g) => g !== liked)).slice(0, liked ? 2 : 3);
    const choices = liked ? shuffle([...others, { ...liked, because: idea.because }]) : others;
    const votes = new Map();
    await this.guard(async () => {
      await this.step({ screen: "ballot", choices, votes: {} }, 20, (pid, v) => {
        if (!choices.some((g) => g.id === v)) return;
        votes.set(pid, v);
        this.live.votes = Object.fromEntries(votes);
        this.syncSoon();
      });
      const count = (g) => [...votes.values()].filter((v) => v === g.id).length;
      const winner = shuffle([...choices]).sort((a, b) => count(b) - count(a))[0];
      return () => this.startGame(winner.id);
    });
  }
  pickVote(pid, id) { if (this.live?.screen === "ballot") this.live.onAct(pid, id); }

  signup(pid, on) {
    if (this.live?.screen !== "signup" || !this.s.players[pid]) return;
    if (on) this.run.players.add(pid); else this.run.players.delete(pid);
    this.syncSoon();
  }

  /** What the TV shows between games. */
  show(view) { this.live = this.s.view = view; this.save(); }

  /** Runs a scripted sequence; the host can stop it at any point. */
  async guard(script) {
    const run = { players: new Set(), stopped: false };
    this.run = run;
    this.s.view = null;
    // The timer keeps the room awake, so a paused game is not lost. A game everyone has left ends by itself.
    let empty = 0;
    const awake = setInterval(() => {
      empty = this.sockets.size ? 0 : empty + 1;
      if (empty >= 15 || Date.now() - (this.live?.pausedAt ?? Date.now()) > 3 * 3600e3) this.stopGame();
    }, 20000);
    let after;
    try { after = await script(run); }
    catch (err) {
      if (!(err instanceof Aborted)) {
        console.error("game failed", err);
        this.toTV({ t: "toast", text: "游戏出了点问题，分数没事 That game hit a snag. Scores are safe." });
      }
    }
    clearInterval(awake);
    if (this.run === run) { this.run = null; this.live = null; }
    after?.();
    this.sync();
  }

  stopGame() {
    if (!this.run) { this.show(null); return this.sync(); }
    this.run.stopped = true;
    this.live?.abort?.();
  }

  startGame(id) {
    if (this.run) return;
    const base = this.catalog().find((g) => g.id === id) && PLAYABLE.find((g) => g.id === id);
    if (!base) return;
    const def = this.customised(base);
    const asked = [...(Line.lineup(this.s).find((e) => e.id === id)?.by ?? [])];
    return this.guard(async (run) => {
      const info = card(def);
      run.def = def;
      run.asked = asked;
      for (let tries = 1; ; tries++) {
        await this.step({ screen: "signup", game: info }, 25);
        if (run.players.size >= info.minPlayers) break;
        if (tries === 6) throw new Aborted();
        this.toTV({ t: "toast", text: `至少要 ${info.minPlayers} 个人 Needs ${info.minPlayers} players` });
      }
      await this.step({ screen: "intro", game: info }, 15);
      Line.remove(this.s, id); // stopped before this point, it keeps its place in the line
      this.save();

      const g = new Game(this, run, def);
      await TYPES[def.type](g);

      const rows = Score.rankGame(g.results());
      Score.recordGroup(this.s, def.id, rows, this.s.double ? 2 : 1);
      this.s.played.push(def.id);
      const double = !!this.s.double;
      this.s.double = false;
      this.save();
      await this.step({ screen: "result", game: info, rows, double, unit: g.unit }, 14);
      return () => this.show({ screen: "board" });
    });
  }

  // ---------- one-on-one ----------

  duelGame(id) { return this.duelCatalog().some((g) => g.id === id) ? id : null; }

  challenge(from, m) {
    const d = Score.challenge(this.s, from, m.to, { game: this.duelGame(m.game), bestOf: m.bestOf });
    if (!d) return this.toPlayer(from, { t: "toast", text: "你已经有一场挑战在等 You already have a challenge waiting" });
    this.save();
    this.sync();
  }
  /** The one asked says yes or no, or the one who asked takes it back. */
  answerChallenge(pid, m) {
    const d = Score.openDuels(this.s).find((x) => x.id === m.id);
    if (!d) return this.sync();
    if (d.from === pid && !m.yes) Score.dropDuel(this.s, d.id);
    else if (Score.answerDuel(this.s, d.id, pid, !!m.yes) && !m.yes) this.toPlayer(d.from, { t: "toast", text: `${this.s.players[pid].name} 说下次吧 said not now` });
    this.save();
    this.sync();
  }

  /** Two players, everyone else watches. Level rounds are played again, at most twice in one match. */
  startDuel(id) {
    if (this.run) return;
    const d = Score.openDuels(this.s).find((x) => x.id === id && x.status === "ready");
    const pool = this.duelCatalog();
    if (!d || !pool.length) return;
    const recent = new Set(this.s.played.slice(-10));
    const pick = this.duelGame(d.game) ?? shuffle([...pool]).sort((x, y) => recent.has(x.id) - recent.has(y.id))[0].id;
    const def = this.customised(PLAYABLE.find((g) => g.id === pick));
    const { from: a, to: b } = d;
    return this.guard(async (run) => {
      const info = card(def);
      const need = Math.ceil(d.bestOf / 2);
      const duel = run.duel = { a, b, bestOf: d.bestOf, score: [0, 0], round: 1, before: Score.headToHead(this.s, a, b) };
      run.def = def;
      run.players = new Set([a, b]);
      await this.step({ screen: "versus", game: info }, 10);
      await this.step({ screen: "intro", game: info }, 15);
      let g;
      for (let level = 0; ;) {
        g = new Game(this, run, def);
        await TYPES[def.type](g);
        const rows = Score.rankGame(g.results());
        const won = rows[0].rank === rows[1].rank ? null : rows[0].pid;
        if (won) duel.score[won === a ? 0 : 1]++; else level++;
        if (Math.max(...duel.score) >= need || level > 2) break;
        await this.step({ screen: "duelround", game: info, rows, won }, 6);
        duel.round++;
      }
      const [x, y] = duel.score;
      duel.winner = x === y ? null : x > y ? a : b;
      Score.recordDuel(this.s, def.id, a, b, duel.score, duel.winner);
      Score.dropDuel(this.s, d.id);
      this.s.played.push(def.id);
      duel.after = Score.headToHead(this.s, a, b);
      this.save();
      await this.step({ screen: "duelresult", game: info, unit: g.unit }, 14);
      return () => this.show({ screen: "duelboard" });
    });
  }

  /** Shows one step until time runs out, `finish()` is called, or the host skips. */
  step(fields, seconds, onAct, done) {
    if (this.run?.stopped) return Promise.reject(new Aborted());
    return new Promise((resolve, reject) => {
      let timer;
      const live = { ...fields, step: (++this.stepNo), startedAt: Date.now(), deadline: Date.now() + seconds * 1000, seconds };
      const end = (fn) => (v) => { clearTimeout(timer); clearTimeout(live.readTimer); live.finish = live.skip = live.abort = () => {}; live.onAct = undefined; fn(v); };
      live.finish = live.skip = end(resolve);
      live.hold = () => clearTimeout(timer);
      live.abort = end(() => reject(new Aborted()));
      live.arm = () => { clearTimeout(timer); timer = setTimeout(live.finish, Math.max(0, live.deadline - Date.now())); };
      live.onAct = onAct && ((pid, v, step) => { if (!live.pausedAt && (step === undefined || step === live.step)) onAct(pid, v); });
      live.check = () => { if (done?.()) live.finish(); };
      this.live = live;
      live.arm();
      this.sync();
    });
  }

  /** The clock of a step stands still while the TV reads it aloud. Answers already count. */
  reading(step) {
    const l = this.live;
    if (!l?.arm || l.step !== step || l.noPause || l.pausedAt || l.readingAt || l.read) return;
    l.readingAt = Date.now(); l.read = true; // once a step, so reading again never adds time
    l.hold();
    l.readTimer = setTimeout(() => this.readDone(step), READ_MS);
    this.sync();
  }
  readDone(step) {
    const l = this.live;
    if (l?.step !== step || !l.readingAt) return;
    const gap = Date.now() - l.readingAt;
    clearTimeout(l.readTimer);
    l.readingAt = null;
    // After the rules only a moment is left to get ready. A question gets its whole time.
    if (l.screen === "intro") l.deadline = Math.max(l.deadline, Date.now() + 4200);
    else { l.deadline += gap; l.startedAt += gap * 0.9; } // see `took`
    if (!l.pausedAt) l.arm();
    this.sync();
  }
  /** How long an answer took. Time while the voice reads counts for a tenth: hardly any points, but the first is still first. */
  took(l) {
    const now = Date.now();
    return Math.round(l.readingAt ? l.readingAt - l.startedAt + (now - l.readingAt) / 10 : now - l.startedAt);
  }

  togglePause() {
    const l = this.live;
    if (!l?.arm || l.noPause) return;
    this.readDone(l.step);
    if (l.pausedAt) {
      const gap = Date.now() - l.pausedAt;
      l.deadline += gap; l.startedAt += gap; l.pausedAt = null; l.arm();
    } else { l.pausedAt = Date.now(); l.hold(); }
    this.sync();
  }

  awards() { return Score.awards(this.s); }

  // ---------- views ----------

  syncSoon() {
    if (this.pending) return;
    this.pending = setTimeout(() => { this.pending = null; this.sync(); }, 120);
  }

  sync() {
    const duels = new Map(Score.duelBoard(this.s).map(({ pid, ...d }) => [pid, d]));
    // Best first. `score` is the number of 1st places.
    const players = Score.standings(this.s).map(({ pid, ...m }) => ({ ...m, p: this.s.players[pid] })).map(({ p, ...m }) => ({ id: p.id, name: p.name, char: p.char,
      ...m, score: m.first, duel: duels.get(p.id), noPhone: p.noPhone, seen: p.seen, online: p.noPhone || this.online(p.id) }));
    const l = this.live;
    const now = Date.now();
    const base = {
      t: "state", now, players, hostId: this.s.hostId, family: this.s.family, double: !!this.s.double, running: !!this.run,
      screen: l?.screen ?? "lobby", off: Object.keys(this.s.custom).filter((id) => this.s.custom[id].off), step: l?.step ?? 0, left: l?.deadline ? l.deadline - (l.pausedAt ?? l.readingAt ?? now) : null, reading: !!l?.readingAt, voice: { ...VOICE, ...this.s.voice }, voices: [...this.sockets.values()].find((x) => x.voices)?.voices, seconds: l?.seconds,
      paused: !!l?.pausedAt, game: l?.game ?? (this.run?.def && card(this.run.def)), playing: this.run ? [...this.run.players] : [],
      choices: l?.choices, votes: l?.votes, rows: l?.rows, awards: l?.awards, cheers: this.s.emotes !== false, emotes: this.s.emotes !== false, sound: this.s.sound, lineup: this.waiting(), requests: this.s.requests !== false, asked: this.run?.asked?.filter((x) => this.s.players[x]) ?? [], loves: this.s.loves ?? {}, played: this.s.played, last: this.s.played.at(-1) ?? null, suggest: this.suggest(), unit: l?.unit, wasDouble: l?.double,
      won: l?.won, duel: this.run?.duel, rivals: Score.rivalries(this.s), duelGames: this.duelCatalog().map((g) => g.id),
      challenges: Score.openDuels(this.s, now).map((d) => ({ ...d, left: d.status === "asked" ? d.at + Score.ASK_MS - now : null })),
    };
    const controls = this.tvs("control"), boards = this.tvs(undefined);
    for (const [ws, c] of this.sockets) {
      // Drawings are large, so each laptop gets them once a step.
      const seen = l?.tv?.art && c.art === l.step; if (c.role === "tv") c.art = l?.step;
      if (c.role === "tv") this.send(ws, { ...base, controls, boards, tv: c.kind === "control" ? undefined : seen ? { ...l.tv, art: undefined } : l?.tv, hidden: !!l?.hidden, judge: l?.judge, custom: this.s.custom });
      else if (c.role === "phone") {
        const host = !!c.pid && c.pid === this.s.hostId;
        const inGame = this.run?.players.has(c.pid);
        this.send(ws, { ...base, me: c.pid ?? null, host, inGame: !!inGame, history: c.pid ? Score.history(this.s, c.pid) : [], targets: c.pid ? Score.topTargets(this.s, c.pid) : [], ui: c.pid && l?.phone ? l.phone(c.pid, !!inGame) : undefined,
          judge: host ? l?.judge : undefined, tvAsking: host && [...this.sockets.values()].some((x) => x.asking), custom: host ? this.s.custom : undefined });
      }
    }
  }
}

/** What a game type sees: players, scoring, and `ask` / `show`. */
class Game {
  constructor(room, run, def) {
    this.room = room; this.run = run; this.def = def; this.raw = new Map(); this.ms = new Map(); this.unit = "points";
  }
  opt(name, fallback) { return this.def.options?.[name] ?? fallback; }
  /** Everyone playing. `phones` leaves out guests the host added without a phone. */
  get players() { return [...this.run.players].filter((pid) => this.room.s.players[pid]); }
  get phones() { return this.players.filter((pid) => !this.room.s.players[pid].noPhone); }
  present() { return this.phones.filter((pid) => this.room.online(pid)); }
  name(pid) { return this.room.s.players[pid]?.name ?? "Someone"; }
  add(pid, n) { if (this.run.players.has(pid)) this.raw.set(pid, (this.raw.get(pid) ?? 0) + n); }

  /** People watching a one-on-one, who can vote on it. */
  get crowd() { return Object.values(this.room.s.players).filter((p) => !p.noPhone && !this.run.players.has(p.id) && this.room.online(p.id)).map((p) => p.id); }
  /** One row per player for ranking. `ms` breaks ties and counts only in games that ask with `clock`. */
  results() { return this.players.map((pid) => ({ pid, raw: this.raw.get(pid) ?? 0, ms: this.ms.get(pid) ?? 0 })); }

  /** Picks content this party has not seen yet, starting over only when it runs out. */
  content(n) {
    const all = this.def.content ?? [];
    const used = (this.room.s.used[this.def.id] ??= []);
    let fresh = all.map((_, i) => i).filter((i) => !used.includes(i));
    if (fresh.length < n) { used.length = 0; fresh = all.map((_, i) => i); }
    // The host's own questions come first.
    const picks = shuffle(shuffle(fresh).sort((a, b) => !!all[b].mine - !!all[a].mine).slice(0, n));
    used.push(...picks);
    return picks.map((i) => all[i]);
  }

  /** Shows a step and waits. */
  show(tv, seconds, phone) {
    return this.room.step({ screen: "play", tv, phone: (pid, inGame) => (inGame && phone ? phone(pid) : { ui: "look" }) }, seconds);
  }

  /**
   * Shows a step and collects one answer from each player in `who`.
   * `check(v, pid)` returns the accepted value, or undefined to refuse it.
   * `rest(pid)` is what players who are not asked see. `crowd` lets people outside the game answer. `clock` makes quicker answers win ties.
   * Returns Map pid -> { v, ms }.
   */
  async ask({ tv, phone, rest, seconds, who, check = (v) => v, change = false, crowd = false, clock = false }) {
    const asked = new Set(who ?? this.phones);
    const got = new Map();
    const waiting = () => [...asked].filter((pid) => !got.has(pid) && (crowd || this.run.players.has(pid)) && this.room.online(pid));
    const allIn = () => got.size > 0 && waiting().length === 0;
    let live;
    const wait = this.room.step({
      screen: "play", tv: { ...tv, answered: [], total: asked.size },
      phone: (pid, inGame) => !(crowd || inGame) ? { ui: "look" } : !asked.has(pid) ? (inGame && rest ? rest(pid) : { ui: "look" }) : got.has(pid) && !change ? { ui: "sent" } : { ...phone(pid), sent: got.get(pid)?.v },
    }, seconds, (pid, v) => {
      if (!asked.has(pid) || (got.has(pid) && !change)) return;
      const ok = check(v, pid);
      if (ok === undefined) return this.room.toPlayer(pid, { t: "nope" });
      got.set(pid, { v: ok, ms: this.room.took(live) });
      live.tv.answered = [...got.keys()];
      this.room.syncSoon();
      if (!change && allIn()) setTimeout(live.finish, 500);
    }, () => !change && allIn());
    live = this.room.live;
    await wait;
    if (clock) for (const pid of asked) this.ms.set(pid, (this.ms.get(pid) ?? 0) + (got.get(pid)?.ms ?? seconds * 1000));
    return got;
  }

  /** A free-running step for races and drawing: `onAct` sees every message. */
  async stream({ tv, phone, seconds, onAct, tick, every = 200, noPause = true }) {
    const wait = this.room.step({ screen: "play", tv, phone, noPause }, seconds, (pid, v) => {
      if (this.run.players.has(pid)) onAct(pid, v, live);
    });
    const live = this.room.live;
    const beat = tick && setInterval(() => tick(live), every);
    try { await wait; } finally { clearInterval(beat); }
  }
  tv(msg) { this.room.toTV(msg); }
  tell(pid, msg) { this.room.toPlayer(pid, msg); }
  sync() { this.room.syncSoon(); }
}
