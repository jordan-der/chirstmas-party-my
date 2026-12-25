// The background music: what the host can choose, and what plays by itself during games.
// To add a song: put name.mp3 in public/music/ and a line here. Only use music that is free to share.
export const TRACKS = [
  { id: "jingle", name: "Jingle Bells Swing", nameZh: "铃儿响叮当", icon: "🔔", mood: "lively" },
  { id: "lion", name: "Jingle Bells Lion Dance", nameZh: "舞狮铃儿响叮当", icon: "🦁", mood: "lively" },
  { id: "huat", name: "Huat Ah Santa", nameZh: "圣诞发发发", icon: "🧧", mood: "lively" },
  { id: "deck", name: "Deck the Halls", nameZh: "装饰大厅", icon: "🎄", mood: "lively" },
  { id: "wish", name: "We Wish You a Merry Christmas", nameZh: "祝你圣诞快乐", icon: "🎁", mood: "lively" },
  { id: "joy", name: "Joy to the World Dance", nameZh: "普世欢腾", icon: "🪩", mood: "lively" },
  { id: "rest", name: "God Rest Ye Ska", nameZh: "圣诞喜乐", icon: "🎺", mood: "lively" },
  { id: "kopi", name: "Kopitiam Christmas", nameZh: "咖啡店圣诞", icon: "☕", mood: "calm" },
  { id: "moli", name: "Jasmine in the Snow", nameZh: "雪中茉莉花", icon: "🌼", mood: "calm" },
  { id: "tree", name: "O Christmas Tree Jazz", nameZh: "圣诞树爵士", icon: "🎷", mood: "calm" },
  { id: "snow", name: "Snow in KL", nameZh: "吉隆坡下雪了", icon: "❄️", mood: "calm" },
  { id: "silent", name: "Silent Night", nameZh: "平安夜", icon: "🌙", mood: "calm" },
];
/** Lists the host can choose instead of one song. */
export const MIXES = [
  { id: "mix", name: "Party mix", nameZh: "派对精选", icon: "🎉", note: "All the songs, shuffled", of: () => true },
  { id: "lively", name: "Lively songs", nameZh: "热闹歌曲", icon: "🕺", note: "For dancing and games", of: (t) => t.mood === "lively" },
  { id: "calm", name: "Dinner songs", nameZh: "轻松歌曲", icon: "🍽️", note: "Soft, for eating and chatting", of: (t) => t.mood === "calm" },
  { id: "off", name: "No music", nameZh: "不播音乐", icon: "🔇", note: "Sound effects still play", of: () => false },
];
export const USUAL = { music: "mix", level: 6, fx: 8, games: true, skip: 0 };

const THINK = ["choice", "guess", "number", "known", "spot", "headcount", "memory", "imposter", "mission", "duelpick", "board", "pairs"];
const RUSH = ["mash", "stack", "dodge", "pong", "royale", "snatch"], TENSE = ["hot", "react", "bomb", "dice"];
/** The tune for the game on screen: a file name, "" for silence, or null to carry on with the host's music. */
export function gameTune(s) {
  if (s.screen === "play" && s.game?.type === "room" && ["vote", "judge", "reveal"].includes(s.tv?.stage)) return "vote";
  if (s.tv?.tune || ["room", "act", "timing", "tune"].includes(s.game?.type) && s.screen === "play") return ""; // people sing, act or count here
  if (["versus", "duelround"].includes(s.screen)) return "showdown";
  if (["ballot", "signup"].includes(s.screen)) return "vote";
  if (s.screen !== "play") return null;
  const t = s.game?.type;
  return RUSH.includes(t) ? "rush" : TENSE.includes(t) ? "tense" : THINK.includes(t) ? "think" : "silly";
}
