// Remembers where someone was on a page, so a refresh brings them back there. Kept per browser tab.

/** `name` keeps pages apart. `get` returns what to remember, or null for nothing yet. Returns what was remembered before the refresh. */
export function keepPlace(name, get) {
  const key = `place/${name}`;
  let was = null, last = "";
  try { was = JSON.parse(sessionStorage.getItem(key)); } catch {}
  const save = () => {
    const now = get();
    if (!now) return;
    const text = JSON.stringify(now);
    if (text !== last) try { sessionStorage.setItem(key, last = text); } catch {}
  };
  addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", save);
  setInterval(save, 1000); // phones may close a page without saying so
  return { was, forget: () => { try { sessionStorage.removeItem(key); } catch {} last = ""; } };
}
