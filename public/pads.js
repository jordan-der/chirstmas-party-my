// Two small games that run on the phone itself, so slow Wi-Fi never costs anyone a move. Phones report progress with act().

/** Presents slide across; tap to drop. What hangs over the edge is cut off. Reports each new best height. */
export function stackPad(h, act, buzz, onEnd) {
  const c = h("canvas.field2", { width: 600, height: 860, "aria-label": "Tap to drop the present" }), x = c.getContext("2d"), H = 62, C = ["#d92b3c", "#1f8a4c", "#ffc53d", "#2f6fde", "#ff8fb8"];
  let tower, now, best = 0, bits = [], view = 0, last = performance.now(), raf, still = 0;
  const reset = () => { tower = [{ l: 150, w: 300 }]; next(); };
  const next = () => { const top = tower.at(-1), n = tower.length; now = { l: n % 2 ? -top.w : 600, w: top.w, v: (n % 2 ? 1 : -1) * Math.min(760, 270 + n * 22) }; };
  const box = (l, y, w, i) => { x.fillStyle = C[i % 5]; x.strokeStyle = "#43202f"; x.lineWidth = 6; x.beginPath(); x.roundRect(l, y, w, H, 9); x.fill(); x.stroke(); x.fillStyle = "#fffaf2"; if (w > 40) x.fillRect(l + w / 2 - 9, y + 4, 18, H - 8); };
  const drop = (e) => {
    e?.preventDefault(); if (performance.now() < still) return;
    const top = tower.at(-1), l = Math.max(top.l, now.l), r = Math.min(top.l + top.w, now.l + now.w);
    if (r - l < 6) { bits.push({ ...now, y: tower.length, v: 0, fall: 0 }); buzz([60, 40, 60]); still = performance.now() + 700; setTimeout(reset, 700); now = { l: -999, w: 0, v: 0 }; return; }
    const near = Math.abs(now.l - top.l) < 9, piece = near ? { l: top.l, w: top.w } : { l, w: r - l };
    if (!near) bits.push(now.l < top.l ? { l: now.l, w: top.l - now.l, y: tower.length, fall: 0 } : { l: r, w: now.l + now.w - r, y: tower.length, fall: 0 });
    tower.push(piece); buzz(near ? [15, 30, 15] : 15);
    if (tower.length - 1 > best) { best = tower.length - 1; act(best); }
    next();
  };
  const frame = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    now.l += now.v * dt; if (now.v > 0 && now.l > 600 - now.w * 0.2) now.v = -Math.abs(now.v); if (now.v < 0 && now.l < -now.w * 0.8) now.v = Math.abs(now.v);
    view += (Math.max(0, tower.length - 7) - view) * Math.min(1, dt * 8);
    const y = (n) => 860 - (n + 1 - view) * H;
    x.clearRect(0, 0, 600, 860); tower.forEach((b, i) => box(b.l, y(i), b.w, i)); if (now.w) box(now.l, y(tower.length), now.w, tower.length);
    bits = bits.filter((b) => (b.fall += dt * 1500 * (0.3 + b.fall / 900)) < 900); for (const b of bits) box(b.l, y(b.y) + b.fall, b.w, b.y);
    x.font = "400 74px 'Lilita One', sans-serif"; x.textAlign = "center"; x.lineWidth = 10; x.strokeStyle = "#43202f"; x.fillStyle = "#fff"; x.strokeText(best, 300, 84); x.fillText(best, 300, 84);
    raf = requestAnimationFrame(frame);
  };
  c.addEventListener("pointerdown", drop); reset(); raf = requestAnimationFrame(frame); onEnd(() => cancelAnimationFrame(raf));
  return c;
}

/** Steer the sleigh between towers, cranes and kites. Says it is still flying once a second, and "out" on a crash. */
export function dodgePad(h, act, buzz, onEnd) {
  const c = h("canvas.field2", { width: 600, height: 860, "aria-label": "Hold left or right to steer" }), x = c.getContext("2d"), THINGS = ["🏢", "🏗️", "🪁", "🏙️", "🐦", "☁️"];
  let me = 300, dir = 0, things = [], wait = 0.8, secs = 0, over = false, last = performance.now(), raf, lane = 300;
  const steer = (e) => { e.preventDefault(); const r = c.getBoundingClientRect(); dir = e.clientX - r.left < r.width / 2 ? -1 : 1; };
  c.addEventListener("pointerdown", (e) => { c.setPointerCapture?.(e.pointerId); steer(e); }); c.addEventListener("pointermove", (e) => e.buttons && steer(e)); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => (dir = 0));
  const key = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") dir = e.type === "keyup" ? 0 : e.key === "ArrowLeft" ? -1 : 1; }; addEventListener("keydown", key); addEventListener("keyup", key);
  const beat = setInterval(() => !over && act(1), 1000);
  const frame = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; secs += dt;
    const speed = 300 + secs * 11, gap = Math.max(0.36, 0.95 - secs * 0.011);
    me = Math.min(555, Math.max(45, me + dir * 520 * dt));
    if ((wait -= dt) < 0) { wait = gap; lane = Math.random() < 0.4 ? me : 50 + Math.random() * 500; things.push({ x: Math.min(550, Math.max(50, lane)), y: -60, e: THINGS[Math.floor(Math.random() * 6)] }); }
    for (const b of things) b.y += speed * dt; things = things.filter((b) => b.y < 930);
    x.clearRect(0, 0, 600, 860); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#fff9";
    for (let i = 0; i < 26; i++) x.fillRect((i * 137) % 600, (i * 97 + secs * speed * 0.5) % 860, 5, 5);
    x.fillStyle = "#000"; x.font = "88px sans-serif"; for (const b of things) x.fillText(b.e, b.x, b.y);
    x.save(); x.translate(me, 740); x.rotate(dir * 0.16); x.font = "92px sans-serif"; x.fillText(over ? "💥" : "🛷", 0, 0); x.restore();
    if (!over && things.some((b) => Math.hypot(b.x - me, b.y - 740) < 66)) { over = true; buzz([120, 60, 200]); act("out"); }
    if (!over) raf = requestAnimationFrame(frame); else frameDone();
  };
  const frameDone = () => { x.fillText("💥", me, 740); };
  raf = requestAnimationFrame(frame);
  onEnd(() => { cancelAnimationFrame(raf); clearInterval(beat); removeEventListener("keydown", key); removeEventListener("keyup", key); });
  return c;
}
