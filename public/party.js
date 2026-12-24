// Remembers this laptop's parties, so a night can be picked up again after a break, a restart or a slip.
const read = () => { try { return JSON.parse(localStorage.getItem("parties")) ?? []; } catch { return []; } };
const old = localStorage.getItem("party");
if (old && !read().length) localStorage.setItem("parties", JSON.stringify([{ ...JSON.parse(old), at: Date.now() }]));

/** Newest first: { code, key, at }. */
export const parties = read;
export function useParty(p) {
  const list = [{ ...p, at: Date.now() }, ...read().filter((x) => x.code !== p.code)].slice(0, 8);
  localStorage.setItem("parties", JSON.stringify(list));
  localStorage.setItem("party", JSON.stringify({ code: p.code, key: p.key }));
  return list[0];
}
export function newParty() {
  const pick = (n, set) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => set[b % set.length]).join("");
  return useParty({ code: pick(4, "BCDFGHJKLMNPRSTVWXZ"), key: pick(32, "abcdefghijklmnopqrstuvwxyz012345") });
}
export const forget = (code) => localStorage.setItem("parties", JSON.stringify(read().filter((x) => x.code !== code)));

/** Asks the host's phone to hand over a party this laptop has no key for. Resolves to the party, or a reason why not. */
export function askForParty(code) {
  return new Promise((resolve) => {
    const ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${code}`);
    const end = (v) => { clearTimeout(timer); resolve(v); ws.close(); };
    const timer = setTimeout(() => end({ error: "late" }), 120000);
    ws.onopen = () => ws.send(JSON.stringify({ t: "tvAsk" }));
    ws.onerror = () => end({ error: "offline" });
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.t === "tvKey") end({ party: useParty({ code, key: m.key }) });
      if (m.t === "noroom") end({ error: "noroom" });
      if (m.t === "denied") end({ error: "denied" });
    };
  });
}
