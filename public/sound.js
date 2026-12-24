// Small bell sounds made in the browser, so there are no recordings to license.
let ac;
export const wakeSound = () => { ac ??= new AudioContext(); ac.resume(); };
function bell(freq, at = 0, len = 0.5, vol = 0.12) {
  if (!ac || ac.state !== "running") return;
  for (const [k, v] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = freq * k; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len / k ** 0.3);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  }
}
const note = (n) => 440 * 2 ** ((n - 69) / 12);
export const sound = {
  join: () => [76, 79, 84].forEach((n, i) => bell(note(n), i * 0.09)),
  tick: () => bell(note(88), 0, 0.12, 0.08),
  start: () => [72, 76, 79, 84].forEach((n, i) => bell(note(n), i * 0.12)),
  reveal: () => [84, 88].forEach((n, i) => bell(note(n), i * 0.1, 0.8)),
  boom: () => [40, 43, 36].forEach((n, i) => bell(note(n), i * 0.05, 0.9, 0.3)),
  // Jingle Bells (1857, public domain), first line.
  win: () => [[76, 0], [76, 1], [76, 2], [76, 4], [76, 5], [76, 6], [76, 8], [79, 9], [72, 10], [74, 11.5], [76, 12]].forEach(([n, b]) => bell(note(n), b * 0.19, 0.6)),
};
