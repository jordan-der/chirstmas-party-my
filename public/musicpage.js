// The host's music and sound page, and the short row that leads to it from the remote.
import { h, btn, ib, icon } from "./kit.js";
import { TRACKS, MIXES, USUAL } from "./tracks.js";

export const soundOf = (s) => ({ ...USUAL, ...s.sound });
const named = (x) => [x.name, h("span.zh", { lang: "zh-Hans" }, x.nameZh)];

/** On the remote: what is chosen, next song, and music off or on. */
export function musicRow(s, cmd, open) {
  const now = soundOf(s), pick = [...MIXES, ...TRACKS].find((x) => x.id === now.music) ?? MIXES[0], off = now.music === "off";
  return h("div.list", {}, h("div.row.split", {}, h("button", { type: "button", onClick: open }, h("span.gi", {}, pick.icon), h("span.t", {}, h("small", {}, "Music and sound"), h("b", {}, named(pick)))),
    !off && MIXES.includes(pick) && ib("skip", "Next song", () => cmd("sound", { skip: true })),
    ib(off ? "note" : "mute", off ? "Music on" : "Music off", () => cmd("sound", { music: off ? now.last ?? USUAL.music : "off" }))));
}

export function musicPage(s, cmd, back, toggle) {
  const now = soundOf(s);
  const pick = (x) => h("button.row", { type: "button", "aria-pressed": String(now.music === x.id), onClick: () => cmd("sound", { music: x.id }) }, h("span.gi", {}, x.icon), h("span.t", {}, h("b", {}, named(x)), x.note && h("small", {}, x.note)), now.music === x.id && icon("check"));
  const step = (label, note, key) => h("div.row", {}, h("span.t", {}, h("b", {}, label), h("small", {}, note)), h("div.stepper", {}, ib("minus", `${label}: quieter`, () => cmd("sound", { [key]: Math.max(0, now[key] - 1) }), { disabled: now[key] <= 0 }), h("b", {}, String(now[key])), ib("plus", `${label}: louder`, () => cmd("sound", { [key]: Math.min(10, now[key] + 1) }), { disabled: now[key] >= 10 })));
  return [h("div", { style: { display: "flex", "align-items": "center", gap: "12px" } }, ib("back", "Back", back), h("h2", {}, "Music and sound")),
    h("p", {}, "Everything plays from the TV."),
    h("div.list", {}, step("Music volume", "0 is silent", "level"), step("Sound effects", "0 is silent", "fx"),
      toggle("Game tunes", "Quiz, race and showdown tunes play during games. Off: your music carries on, softly.", now.games, () => cmd("sound", { games: !now.games }))),
    h("h3", {}, "Choose a mix"), h("div.list", {}, MIXES.map(pick)),
    MIXES.some((m) => m.id === now.music && m.id !== "off") && btn([icon("skip"), "Next song"], "sm plain", () => cmd("sound", { skip: true })),
    h("h3", {}, "Or repeat one song"), h("div.list.songs", {}, TRACKS.map(pick))];
}
