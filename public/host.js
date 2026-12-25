import { data, syncClocks } from "./common.js";
import { gameFinder, suggestStrip } from "./finder.js";
import { hostLine, hostPeek, waiting, placeOf } from "./lineup.js";
import { musicPage, musicRow, soundOf } from "./musicpage.js";
import { h, lines, face, gameName, gameTag, gameRules, icon, pic, btn, ib, medal, medals, faceOff, matchSetup } from "./kit.js";

const TAKES_QUESTIONS = {
  choice: { q: "Question", options: ["Right answer", "Wrong answer", "Wrong answer", "Wrong answer"] },
  guess: { q: "Clue shown on the TV", options: ["Answer", "Also accept", "Also accept"] },
  number: { q: "Question", answer: "Answer (a number)", unit: "Unit, such as kg" },
  bluff: { q: "Fact with ____ for the missing part", answer: "The true missing part" },
  draw: { q: "Word to draw" },
  vote: { q: "Question", options: ["Choice", "Choice", "Choice", "Choice"], hint: "Leave the choices empty to vote on guests." },
  caption: { q: "Prompt" },
  imposter: { q: "Word most people get", answer: "Different word" },
};
const LENGTH = { mash: "seconds", hot: "rounds", timing: "rounds", react: "rounds" };
const ON_TV = { lobby: "Join code and guests", ballot: "Guests are voting", signup: "Sign-ups are open", intro: "Rules and demo", play: "Game on", result: "Who won", board: "Leaderboard", awards: "Final awards", versus: "One-on-one", duelround: "Between rounds", duelresult: "Match result", duelboard: "One-on-one board", lineup: "The line-up" };
const NEXT = { ballot: "Close the vote", signup: "Close sign-ups", intro: "Start the game", play: "Skip ahead", result: "Show the leaderboard", versus: "Show the rules", duelround: "Next round", duelresult: "Show the one-on-one board" };

/**
 * The host's controls. Used on the host's phone and on the laptop.
 * was: what .place() gave before a refresh. tv: { code, full, leave }, on the laptop only.
 * only: the tabs to show here, when several panels share a window; route(view, id) opens the others. match: a match being set up, shared by them.
 */
export function hostPanel(root, send, { was, tv, only, route, match = { a: null, b: null, game: null, bestOf: 1, ...was?.match } } = {}) {
  let s, view = only?.[0] ?? "remote", gameId = null, drawn = ""; const find = { ...was?.find };
  const here = (v) => !only || only.includes({ edit: "games", match: "remote", music: "settings" }[v] ?? v);
  if (was?.view && here(was.view) && (was.view !== "edit" || data.games.has(was.gameId))) ({ view, gameId } = was);
  const scroller = () => root.closest(".main") ?? root;
  const cmd = (c, more = {}) => send({ t: "host", cmd: c, ...more });
  const go = (v, id = null) => { if (!here(v)) return route(v, id); view = v; gameId = id; draw(true); scroller().scrollTop = 0; };
  /** First tap asks, second tap does it. */
  const sure = (label, cls, ask, act) => btn(label, cls, (e) => { const b = e.currentTarget; if (b.dataset.sure) return act(); b.dataset.sure = 1; b.lastChild.replaceChildren(...lines(ask)); setTimeout(() => { if (b.isConnected) draw(true); }, 3000); });
  const tool = (ic, label, act, more) => h("button.tool", { type: "button", onClick: act, ...more }, icon(ic), label);
  const sure2 = (ic, label, ask, act) => tool(ic, h("span", {}, label), (e) => { const b = e.currentTarget; if (b.dataset.sure) return act(); b.dataset.sure = 1; b.setAttribute("aria-pressed", "true"); b.lastChild.replaceChildren(...lines(ask)); setTimeout(() => b.isConnected && draw(true), 3000); });
  const toggle = (label, note, on, act) => h("button.row", { type: "button", role: "switch", "aria-checked": String(!!on), onClick: act }, h("span.t", {}, h("b", {}, label), note && h("small", {}, note)), h("i.sw"));
  const player = (id) => s.players.find((p) => p.id === id);
  const playable = (g) => !g.duel && !s.off.includes(g.id) && !(s.family && g.tags.includes("adults"));
  const surprise = () => { const all = [...data.games.values()].filter(playable); cmd("start", { game: all[Math.floor(Math.random() * all.length)].id }); };

  function remote() {
    const g = s.running && s.game, q = waiting(s).map((e) => data.games.get(e.id)), judging = s.judge;
    const inGame = s.players.filter((p) => s.playing.includes(p.id));
    return [
      h("div.tv-now", {}, h("div", {}, h("span.gi", {}, g ? g.icon : "🎄"), h("span.t", {}, h("small", {}, s.paused ? "Paused on the TV" : "On the TV now"), h("h3", {}, g ? gameName(g) : ON_TV[s.screen] ?? "Lobby"), g && h("small", {}, judging ? "Waiting for you" : ON_TV[s.screen])),
        s.left != null && !s.paused && h("span.clock", { "data-until": s.reading ? null : s.at + s.left }, Math.ceil(s.left / 1000)))),
      judging && [h("h3", {}, "Who won? Tap everyone who did."), h("div.who.many", {}, judging.people.map((id) => player(id) && h("button", { type: "button", "aria-pressed": String(judging.winners.includes(id)), onClick: () => cmd("judge", { v: id }) }, pic(player(id).char, judging.winners.includes(id) ? "happy" : "idle"), player(id).name))),
        btn("Done", "capped", () => cmd("judge", { v: "done" }))],
      !judging && (s.running ? btn(NEXT[s.screen] ?? "Next", "capped", () => cmd("next")) : q[0] ? btn([h("small", {}, "Next game"), gameName(q[0])], "capped", () => cmd("lineNext")) : btn("Choose a game", "capped", () => go("games"))),
      s.running ? h("div.tools", {}, tool(s.paused ? "go" : "pause", s.paused ? "Carry on" : "Pause", () => cmd("pause"), { "aria-pressed": String(s.paused) }), tool("plus", "15 more seconds", () => cmd("more")), tool("blind", "Hide the TV", () => cmd("hide")), s.voice?.lang !== "off" && ["intro", "play"].includes(s.screen) && tool("voice", "Read it again", () => cmd("say")),
          h("button.tool", { type: "button", onClick: (e) => { const b = e.currentTarget; if (b.dataset.sure) return cmd("stop"); b.dataset.sure = 1; b.setAttribute("aria-pressed", "true"); b.lastChild.replaceChildren(...lines("Tap again to stop")); setTimeout(() => b.isConnected && draw(true), 3000); } }, icon("stop"), h("span", {}, "Stop game")))
        : h("div.tools.three", {}, tool("dice", "Surprise us", surprise), tool("vote", "Let guests vote", () => cmd("ballot")), tool("board", "Scores on TV", () => cmd("board"), { "aria-pressed": String(s.screen === "board") }), tool("duel", "One-on-one board", () => cmd("duelBoard"), { "aria-pressed": String(s.screen === "duelboard") }), sure2("undo", "Undo last result", "Tap again to undo", () => cmd("undo")), tool("qr", "Join code", () => cmd("lobby"), { "aria-pressed": String(s.screen === "lobby") }), tool("cam", "Group photo", () => cmd("photo"))),
      s.screen === "signup" && [h("h3", {}, `${inGame.length} of ${s.players.length} playing`), h("p", {}, "Tap anyone to put them in or take them out."), h("div.who.many", {}, s.players.map((p) => h("button", { type: "button", "aria-pressed": String(s.playing.includes(p.id)), onClick: () => cmd("in", { pid: p.id, on: !s.playing.includes(p.id) }) }, pic(p.char, s.playing.includes(p.id) ? "happy" : "sleep"), p.name)))],
      s.tvAsking && h("div.list", {}, h("div.row", {}, h("span.t", {}, h("b", {}, "A laptop wants to show this party"), h("small", {}, "Say yes only if it's yours."))), btn("Yes, show it there", "capped", () => cmd("tvAnswer", { yes: true })), btn("No", "sm plain", () => cmd("tvAnswer", { yes: false }))),
      !judging && s.screen !== "signup" && suggestStrip(s, (id) => go("edit", id)),
      !s.running && [btn([icon("duel"), "Set up a one-on-one"], "sm berry", () => go("match")),
        s.challenges.length > 0 && [h("h3", {}, "Challenges"), h("div.list", {}, s.challenges.map((c) => { const g = c.game && data.games.get(c.game); return h("div.row", {}, h("span.t", {}, h("b", {}, `${player(c.from)?.name} vs ${player(c.to)?.name}`), h("small", {}, c.status === "ready" ? (g ? gameName(g) : "Surprise game") : `Waiting for ${player(c.to)?.name} to answer`)), c.status === "ready" && btn("Start", "sm", () => cmd("duelStart", { id: c.id })), ib("x", "Drop this challenge", () => cmd("duelDrop", { id: c.id }))); }))]],
      musicRow(s, cmd, () => go("music")),
      !s.duel && h("div.list", {}, toggle("Double round", s.running ? "Places count twice in this game" : "Places count twice in the next game", s.double, () => cmd("double"))),
      !judging && !s.duel && s.screen !== "signup" && hostPeek(s, go),
    ];
  }

  function matchUp() {
    for (const k of ["a", "b"]) if (!player(match[k])) match[k] = null;
    const tap = (id) => () => { if (match.a === id) match.a = null; else if (match.b === id) match.b = null; else if (!match.a) match.a = id; else match.b = id; draw(true); };
    const go2 = () => { cmd("duel", { a: match.a, b: match.b, game: match.game ?? undefined, bestOf: match.bestOf }); match.a = match.b = null; go("remote"); };
    return [h("div", { style: { display: "flex", "align-items": "center", gap: "12px" } }, ib("back", "Back", () => go("remote")), h("h2", {}, "Pick two people")),
      match.a && match.b && faceOff(s, match.a, match.b), match.a && match.b && btn("Start the match", "capped", go2, { disabled: s.running }),
      h("div.who.many", {}, s.players.map((p) => h("button", { type: "button", "aria-pressed": String(p.id === match.a || p.id === match.b), onClick: tap(p.id) }, pic(p.char, p.id === match.a || p.id === match.b ? "happy" : "idle"), p.name))), matchSetup(s, match)];
  }

  const games = () => gameFinder(find, (g) => {
    const off = s.off.includes(g.id), blocked = s.family && g.tags.includes("adults"), n = placeOf(s, g.id);
    return h("div.row.split", { class: off || blocked ? "off" : "" }, h("button", { type: "button", onClick: () => go("edit", g.id) }, h("span.gi", {}, g.icon), h("span.t", {}, h("b", {}, gameName(g)), h("small", {}, blocked ? "Hidden by family mode" : off ? "Turned off" : gameTag(g)))),
      n ? h("button.pill", { type: "button", "aria-label": `${g.name}: number ${n} in the line`, onClick: () => go("lineup") }, `#${n}`) : playable(g) && ib("plus", `Add ${g.name} to the line-up`, () => cmd("lineAdd", { game: g.id })));
  }, null, { s, open: (id) => go("edit", id) });

  function edit() {
    const g = data.games.get(gameId), c = s.custom?.[gameId] ?? {}, form = TAKES_QUESTIONS[g.type], only = LENGTH[g.type], secs = g.type === "imposter" ? "talkSeconds" : "seconds";
    const step = (label, key, usual, by, lo, hi, unit = "") => { const v = c[key] ?? usual; const set = (d) => () => cmd("custom", { game: g.id, [key]: Math.min(hi, Math.max(lo, v + d)) }); return h("div.row", {}, h("span.t", {}, h("b", {}, label), c[key] && c[key] !== usual && h("small", {}, `Usually ${usual}${unit}`)), h("div.stepper", {}, ib("minus", `Less ${label}`, set(-by), { disabled: v <= lo }), h("b", {}, v + unit), ib("plus", `More ${label}`, set(by), { disabled: v >= hi }))); };
    const place = placeOf(s, g.id), out = [
      h("div", { style: { display: "flex", "align-items": "center", gap: "12px" } }, ib("back", "Back to games", () => go("games")), h("span.gi", {}, g.icon), h("h2", {}, gameName(g))),
      h("div", { class: !g.duel ? "two" : "" }, btn(g.duel ? "Set up a match" : "Play now", "", () => { if (g.duel) { match.game = g.id; return go("match"); } cmd("start", { game: g.id }); go("remote"); }, { disabled: s.running || (!g.duel && !playable(g)) }), !g.duel && btn(place ? `#${place} in the line-up` : "Add to line-up", place ? "pine" : "plain", () => (place ? go("lineup") : cmd("lineAdd", { game: g.id })), { disabled: !playable(g) })),
      s.running && h("p", {}, "A game is on. You can add this one to the line-up for later."),
      h("div.list", {}, only !== "seconds" && step("Rounds", "rounds", g.options.rounds ?? 4, 1, 1, 15), only !== "rounds" && step(g.type === "imposter" ? "Talking time" : "Time each round", "seconds", g.options[secs] ?? 20, 5, 5, 300, " s"),
        toggle("Use this game tonight", "Turn off to hide it from everyone", !c.off, () => cmd("custom", { game: g.id, off: !c.off }))),
      h("div.card", {}, h("h3", {}, "How to play"), gameRules(g))];
    if (form) {
      const field = (label, max, more) => h("input.field", { placeholder: label, "aria-label": label, maxLength: max, ...more });
      const q = field(form.q, 160), answer = form.answer && field(form.answer, 60, g.type === "number" ? { inputMode: "decimal" } : {}), unit = form.unit && field(form.unit, 20), options = (form.options ?? []).map((p) => field(p, 60));
      out.push(c.extra?.length > 0 && [h("h3", {}, "Your questions"), h("div.list", {}, c.extra.map((x, i) => h("div.row", {}, h("span.t", {}, typeof x === "string" ? x : x.q ?? x.prompt ?? x.word), ib("bin", "Remove", () => cmd("deleteQuestion", { game: g.id, index: i })))), toggle("Only use mine", "Off: yours first, then the built-in ones", c.onlyMine, () => cmd("custom", { game: g.id, onlyMine: !c.onlyMine })))],
        h("div.card", {}, h("h3", {}, "Add your own"), h("p", {}, form.hint ?? "Questions about your friends and family are the funniest."), h("div.stack", {}, q, options, answer, unit), btn("Add it", "", () => { cmd("addQuestion", { game: g.id, q: q.value, options: options.map((o) => o.value), answer: answer?.value, unit: unit?.value }); [q, answer, unit, ...options].forEach((i) => i && (i.value = "")); })));
    }
    return out;
  }

  function people() {
    const name = h("input.field", { placeholder: "Their name", "aria-label": "Name of someone without a phone", maxLength: 14 });
    return [h("div.card", {}, h("h3", {}, "Add someone without a phone"), h("form", { style: { display: "flex", gap: "8px" }, onSubmit: (e) => { e.preventDefault(); if (name.value.trim()) cmd("add", { name: name.value }); name.value = ""; } }, name, h("button.btn.sm", { type: "submit", style: { "min-height": "58px" } }, face("Add")))),
      h("div.list", {}, s.players.map((p) => h("details", { open: open.has(p.id), onToggle: (e) => { if (e.target.open) open.add(p.id); else open.delete(p.id); } }, h("summary.row", { class: p.online ? "" : "away" }, pic(p.char, p.online ? "idle" : "sleep"), h("span.t", {}, h("b", {}, p.name), h("small", {}, p.id === s.hostId ? "Host" : p.noPhone ? "No phone" : p.online ? "Connected" : ["Phone asleep. Medals are safe.", p.seen && ` ${new Date(p.seen).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`])), medals(p)),
        h("div.acts", {}, [["first", 1], ["second", 2], ["third", 3]].map(([k, place]) => h("div.stepper", {}, medal(place), ib("minus", `Take away a ${k} place`, () => cmd("medal", { pid: p.id, place, by: -1 }), { disabled: !p[k] }), h("b", {}, String(p[k])), ib("plus", `Give a ${k} place`, () => cmd("medal", { pid: p.id, place, by: 1 })))), !p.noPhone && p.id !== s.hostId && sure("Make them host", "sm plain", "Tap again. You'll lose the controls.", () => cmd("host", { pid: p.id })), p.id !== s.hostId && sure("Remove", "sm plain", "Tap again to remove", () => cmd("remove", { pid: p.id }))))))];
  }
  const open = new Set(was?.open);

  const music = () => musicPage(s, cmd, () => go("settings"), toggle);
  /** The voice that reads on the TV. */
  const voiceCard = () => {
    const v = s.voice ?? {}, off = v.lang === "off", names = s.voices, missing = names && [["en", "English"], ["zh", "Chinese"]].filter(([k]) => !names[k] && (v.lang === "both" || v.lang === k)).map(([, n]) => n);
    const choose = (key, all) => h("div.seg.dark", {}, all.map(([x, label]) => h("button", { type: "button", style: v[key] === x ? {} : { color: "#fff" }, "aria-pressed": String(v[key] === x), onClick: () => cmd("voice", { [key]: x }) }, label)));
    return h("div.card", {}, h("div.stack", {}, h("h3", {}, "Reading voice"), h("p", {}, "The TV reads the rules and the questions aloud. The clock waits for it."), choose("lang", [["both", "Both"], ["en", "English"], ["zh", "中文"], ["off", "Off"]]),
      !off && [choose("rate", [[0.85, "Slow"], [1, "Normal"], [1.2, "Fast"]]), choose("volume", [[0.4, "Soft"], [0.7, "Medium"], [1, "Loud"]]),
        missing?.length > 0 && h("p", { role: "status" }, `This laptop has no ${missing.join(" or ")} voice. Open the TV page in Microsoft Edge.`), btn([icon("voice"), "Try the voice"], "sm plain", () => cmd("say"))]));
  };

  const settings = () => [musicRow(s, cmd, () => go("music")), voiceCard(), h("div.list", {}, toggle("Family mode", "Hides any game marked for adults", s.family, () => cmd("family"))),
    h("p", {}, "Party code", " ", h("b", {}, tv?.code ?? location.pathname.slice(1).toUpperCase())), h("div.list", {}, toggle("Emotes and snowballs", "Guests can make their characters move on the TV", s.emotes !== false, () => cmd("emotes"))), tv && btn(tv.leave ? "Full screen on or off" : "Fill the TV", "sm plain", tv.full), tv?.two && btn("Use two screens", "sm plain", tv.two), h("h3", {}, "End of the night"), h("p", {}, "Show the final awards on the TV."), btn("Final awards", "", () => cmd("awards"), { disabled: s.running }),
    h("h3", {}, "Start fresh"), h("p", {}, "After a rehearsal, clear every medal and match, or the guests too."), sure("Clear all medals and matches", "sm plain", "Tap again to clear them", () => cmd("resetScores")), sure("Remove all guests and results", "sm plain", "Tap again to delete the party", () => cmd("deleteParty")),
    tv?.leave && [h("h3", {}, "Another party"), h("p", {}, "Go back to the first screen. This party stays saved."), sure("Switch party", "sm plain", "Tap again to switch", tv.leave)]].flat();

  function draw(force) {
    if (!s) return;
    // Redraw only when something shown here changed, so typing is never interrupted.
    const key = JSON.stringify([view, gameId, s.running, s.screen, s.step, s.paused, s.double, s.family, s.off, s.lineup, s.requests, s.custom?.[gameId], s.judge, s.hostId, s.tvAsking, s.emotes, s.voice, s.voices, soundOf(s), s.challenges?.map((c) => [c.id, c.status]), s.duelGames, view === "games" ? [s.loves, s.played] : 0, ["games", "remote"].includes(view) && s.suggest, ["people", "remote", "match"].includes(view) ? s.players : s.players.length, s.screen === "signup" && s.playing, view === "remote" && Math.round((s.at + (s.left ?? 0)) / 3000)]);
    if (!force && key === drawn) return;
    const typing = root.contains(document.activeElement) && document.activeElement.tagName === "INPUT" && document.activeElement.value;
    if (typing && !force) return void (drawn = "");
    // Half-typed words and the cursor survive a redraw of the same page.
    const page = `${view}/${gameId}`, fields = () => [...root.querySelectorAll("input:not([type=search])")], typed = root.dataset.page === page ? fields().map((i) => i.value) : [], at = root.contains(document.activeElement) && document.activeElement.getAttribute("aria-label");
    root.dataset.page = page; drawn = key;
    root.replaceChildren(only?.length === 1 ? "" : h("div.seg", {}, [["remote", "Remote"], ["lineup", ["Line-up", waiting(s).length > 0 && h("span.count", {}, String(waiting(s).length))]], ["games", "Games"], ["people", "Guests"], ["settings", "Settings"]].filter(([v]) => here(v)).map(([v, l]) => h("button", { type: "button", "aria-pressed": String(v === view || (v === "remote" && view === "match") || (v === "games" && view === "edit")), onClick: () => go(v) }, l))),
      ...[{ remote, games, edit, people, settings, music, match: matchUp, lineup: () => hostLine(s, cmd, go, sure) }[view]()].flat(9).filter(Boolean));
    fields().forEach((i, k) => { if (typed[k]) i.value = typed[k]; });
    if (at) [...root.querySelectorAll("input")].find((i) => i.getAttribute("aria-label") === at)?.focus({ preventScroll: true });
  }
  root.classList.add("host");
  const update = (state) => {
    const first = !s, started = s && state.running && !s.running;
    s = state;
    if (started && view !== "edit" && here("remote")) view = "remote";
    draw(started && view === "remote");
    syncClocks(s, root);
    if (first && was?.y) requestAnimationFrame(() => { scroller().scrollTop = was.y; });
  };
  /** Where the host is, to come back to after a refresh. */
  update.place = () => ({ view, gameId, find: { ...find, y: undefined }, match, open: [...open], y: scroller().scrollTop });
  update.go = go;
  /** One page up. False when there is nothing above. */
  update.back = () => { const up = { edit: "games", match: "remote", music: "settings" }[view]; if (up) go(up); return !!up; };
  return update;
}
