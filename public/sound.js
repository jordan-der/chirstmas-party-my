// Small bell sounds made in the browser, so there are no recordings to license.
let ac;
export const wakeSound = () => { ac ??= new AudioContext(); ac.resume(); };
function bell(freq, at = 0, len = 0.5, vol = 0.12, keep) {
  if (!ac || ac.state !== "running") return;
  for (const [k, v] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = freq * k; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len / k ** 0.3);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); keep?.push(o);
  }
}
const note = (n) => 440 * 2 ** ((n - 69) / 12);
let loop, playing = [];
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const sound = {
  /** Plays "E4:1 F#4:0.5" (note:beats) again and again until called with nothing. */
  tune: (text) => {
    clearTimeout(loop); for (const o of playing) try { o.stop(); } catch {} playing = [];
    if (!text) return;
    const notes = text.trim().split(/\s+/).map((x) => { const m = x.match(/^([A-G])([#b]?)(\d):([\d.]+)$/); return m && [12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), +m[4]]; }).filter(Boolean), BEAT = 0.46;
    const play = () => { playing = []; let at = 0.15; for (const [n, beats] of notes) { bell(note(n + 12), at, Math.max(0.5, beats * BEAT * 1.6), 0.2, playing); at += beats * BEAT; } loop = setTimeout(play, (at + 1.6) * 1000); };
    play();
  },
  join: () => [76, 79, 84].forEach((n, i) => bell(note(n), i * 0.09)),
  tick: () => bell(note(88), 0, 0.12, 0.08),
  start: () => [72, 76, 79, 84].forEach((n, i) => bell(note(n), i * 0.12)),
  reveal: () => [84, 88].forEach((n, i) => bell(note(n), i * 0.1, 0.8)),
  boom: () => [40, 43, 36].forEach((n, i) => bell(note(n), i * 0.05, 0.9, 0.3)),
  // Jingle Bells (1857, public domain), first line.
  win: () => [[76, 0], [76, 1], [76, 2], [76, 4], [76, 5], [76, 6], [76, 8], [79, 9], [72, 10], [74, 11.5], [76, 12]].forEach(([n, b]) => bell(note(n), b * 0.19, 0.6)),
};
