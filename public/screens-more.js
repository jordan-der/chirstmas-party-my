// Scenes for the games in src/extra.js. screens.js passes in its own helpers, so everything looks the same.
const INK = ["#43202f", "#d7263d", "#1f8a4c", "#e8a317", "#2f6fde", "#8a5a34"]; // same order as the phone's pens

export const moreScenes = ({ esc, fit, short, av, P, B, tint, title, tiles, band, revealed, votes, counted }) => ({
  /** Big words, for "write this", "draw this" and "look at your phone". `big` is a row of large pictures. */
  say: (t) => `<div class="main">${t.pids?.length ? `<div class="row mid say-who">${t.pids.slice(0, 10).map((id) => av(P(id), t.pids.length > 3 ? 11 : 20, "happy")).join("")}</div>` : ""}
    <div class="card q"><div><div class="d" style="font-size:${fit(t.title, 160, t.big ? 13 : t.pids?.length ? 24 : 30, t.big ? 6 : 10)}">${esc(t.title)}</div>${t.big ? `<div class="say-big">${t.big.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}</div></div>
    ${t.text ? `<div class="note big2">${esc(String(t.text).split("\n").join("  "))}</div>` : ""}${counted(t)}</div>` + band(),

  list: (t) => { const rows = t.rows.slice(0, 20), two = rows.length > 7, h = Math.min(8.6, 58 / Math.ceil(rows.length / (two ? 2 : 1)));
    return `<div class="main">${title(t.title, 11, 5.4)}<div class="say-list" style="grid-template-columns:repeat(${two ? 2 : 1},1fr)">${rows.map((x) => `<div class="li ${x.good ? "" : "off"}" data-k="m${esc(x.pid)}">${av(P(x.pid), h * 0.72, x.good ? "happy" : "sad")}<span class="nm">${esc(short(P(x.pid).name, 10))}</span><span class="tx" style="font-size:${fit(x.text, two ? 50 : 120, h * 0.8, 3.4, 1.7)}">${esc(x.text)}</span><b>${x.good ? "✅" : "❌"}</b></div>`).join("")}</div></div>`; },

  /** Drawings side by side. Each one is a list of squares: one for a drawing, three for a snowman. */
  gallery: (t) => { const n = t.options.length, tall = t.art?.[0]?.length === 3 || t.parts === 3, rv = revealed(), w = Math.min(tall ? 19 : 46, 170 / n - 4), s = tall ? Math.min(w, 17.5) : w;
    return `<div class="main">${title(t.q, tall ? 9 : 11, tall ? 4.4 : 5.6)}<div class="gal">${t.options.map((o, i) => { const win = rv && t.winners.includes(i), who = t.authors?.[i] ?? [];
      return `<div class="frame ${rv ? (win ? "win" : "lose") : ""}" data-k="f${i}"><b class="d tab o${i}">${esc(o)}</b><canvas class="art" data-art="${i}" width="500" height="${tall ? 1500 : 500}" style="width:${s.toFixed(1)}rem;height:${(tall ? s * 3 : s).toFixed(1)}rem"></canvas>${rv ? `<span class="who">${who.map((id) => av(P(id), 5, win ? "happy" : "")).join("")}<span>${esc(who.length === 1 ? short(P(who[0]).name, 10) : "")}</span></span><span class="pill ${win ? "" : "ice"}">${votes(t.counts[i])}</span>` : ""}</div>`; }).join("")}</div></div>` + (tall ? "" : band()); },

  royale: (t) => { const rv = t.stage === "reveal", n = t.order.length, c = n > 12 ? Math.ceil(n / 3) : n > 5 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / c), s = Math.min(18, 130 / c, 42 / rows);
    const hits = new Map(), by = (id) => (t.throws ?? []).filter((x) => x.to === id); for (const x of t.throws ?? []) if (x.hit) hits.set(x.to, (hits.get(x.to) ?? 0) + 1);
    return `<div class="main tall"><h1 style="font-size:6rem">${rv ? B("Splat!", "啪！") : B("Pick someone to hit, or duck!", "选一个人丢，或躲开！")}</h1><div class="grid" style="grid-template-columns:repeat(${c},${(174 / c).toFixed(1)}rem)">${t.order.map((id) => { const l = t.lives[id], out = l <= 0;
      return `<div class="face roy ${out ? "out" : ""} ${rv && hits.has(id) ? "hit" : ""}" data-k="y${esc(id)}">${out ? `<span class="snowed" style="font-size:${(s * 0.85).toFixed(1)}rem">⛄</span>` : av(P(id), s, rv ? (hits.has(id) ? "sad" : "happy") : (t.answered ?? []).includes(id) ? "happy" : "")}<span class="tag" style="--c:${tint(P(id))}">${esc(short(P(id).name, 10))}</span><span class="lives">${"❤️".repeat(Math.max(0, l))}${"🤍".repeat(3 - Math.max(0, l))}</span>${rv && !out | hits.has(id) ? `<span class="how2">${t.ducked.includes(id) ? "🙈 " : ""}${by(id).length ? `❄️ × ${by(id).length}` : ""}</span>` : ""}</div>`; }).join("")}</div></div>`; },

  snatch: (t) => { const rv = t.stage === "reveal", n = t.order.length, c = n > 12 ? Math.ceil(n / 3) : n > 4 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / c), s = Math.min(15, 34 / rows), who = t.turn && P(t.turn).name;
    const head = rv ? B("What are they worth?", "礼物值多少分？") : t.stage === "look" ? (t.from ? B(`${esc(who)} took it from ${esc(P(t.from).name)}!`, `抢走了 ${esc(P(t.from).name)} 的礼物！`) : B(`${esc(who)} opened a present`, "拆了一份礼物")) : B(`${esc(who)}: open or take?`, "拆新的，还是抢？");
    return `<div class="main tall"><h1 style="font-size:6rem">${head}</h1><div class="grid" style="grid-template-columns:repeat(${c},${(174 / c).toFixed(1)}rem)">${t.order.map((id, i) => { const g = t.has[id], [icon, ...name] = g ? g.split(" ") : ["🎁"];
      return `<div class="face sna ${id === t.turn && !rv ? "now" : ""} ${id === t.from ? "lost" : ""}" data-k="n${esc(id)}"><div class="row">${av(P(id), s * 0.8, rv ? (i < 3 ? "happy" : "") : id === t.turn ? "happy" : id === t.from ? "sad" : "")}<span class="gem" style="font-size:${(s * 0.62).toFixed(1)}rem;${g ? "" : "opacity:.35"}">${esc(icon)}</span></div><span class="tag" style="--c:${tint(P(id))}">${esc(short(P(id).name, 10))}</span><span class="gn">${esc(name.join(" "))}</span>${rv ? `<b class="pill">${t.worth[id]}</b>` : ""}</div>`; }).join("")}</div></div>`; },
});

/** Paints each drawing once per step. */
export function paintArt(view, t, step) {
  if (!t?.art) return;
  for (const c of view.querySelectorAll("canvas.art")) {
    const key = `${step}/${c.dataset.art}`;
    if (c._key === key) continue;
    c._key = key;
    const x = c.getContext("2d"), k = c.width / 1000;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 1000, 3000); x.lineCap = x.lineJoin = "round";
    (t.art[c.dataset.art] ?? []).forEach((strokes, part) => { x.save(); x.beginPath(); x.rect(0, part * 1000, 1000, 1000); x.clip(); x.translate(0, part * 1000);
      for (const s of strokes) { const l = s.line; x.strokeStyle = INK[s.c] ?? INK[0]; x.lineWidth = s.w === 2 ? 26 : 13; x.beginPath(); x.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) x.lineTo(l[i], l[i + 1]); if (l.length === 2) x.lineTo(l[0] + 0.1, l[1]); x.stroke(); }
      x.restore(); });
  }
}
