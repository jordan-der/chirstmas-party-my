// Two screens: the board full screen on the TV, the controls in a window on the laptop. Chrome and Edge can place both; elsewhere the board is dragged over by hand.
let details = null, controls = null;
const NAME = "party-control";
const granted = () => navigator.permissions?.query({ name: "window-management" }).then((p) => p.state === "granted").catch(() => false);
const look = async () => { try { details ??= await getScreenDetails(); } catch {} return details; };
granted().then((yes) => yes && look()); // allowed before: know the screens ahead of the next click

/** The TV and the laptop's own screen, or null when only one screen is known. */
function screens() {
  const all = details?.screens ?? [];
  if (all.length < 2) return null;
  const tv = all.find((x) => !x.isInternal && !x.isPrimary) ?? all.find((x) => !x.isInternal) ?? all.find((x) => !x.isPrimary);
  return { tv, laptop: all.find((x) => x !== tv && x.isInternal) ?? all.find((x) => x !== tv) };
}
const at = (x) => `popup,left=${x.availLeft},top=${x.availTop},width=${x.availWidth},height=${x.availHeight}`;

/** Is a second screen connected and set to Extend? */
export const hasTV = () => !!window.screen.isExtended;
/** This window, full screen, on the TV if there is one. Needs a click, or the control window's permission. */
export async function fillTV() {
  if (hasTV()) await look();
  const to = screens();
  await document.documentElement.requestFullscreen(to ? { screen: to.tv } : undefined);
  return !!to;
}
/** From a click in the board: the board goes to the TV and the controls open on the laptop. Returns "ok", "again" (needs one more click), "drag" (the browser can't place it) or "none" (no second screen). */
export async function splitScreens(code) {
  let placed = false;
  if (window.screen.isExtended === false) { fillTV().catch(() => {}); return "none"; }
  if (hasTV()) await look();
  const to = screens();
  if (to) try { await document.documentElement.requestFullscreen({ screen: to.tv }); placed = true; } catch { return "again"; }
  const w = openControls(code);
  return !w ? "again" : placed ? "ok" : "drag";
}
/** Opens the control window, or brings it to the front. */
export function openControls(code) {
  if (controls && !controls.closed) { controls.focus(); return controls; }
  const to = screens();
  controls = window.open(`/control?party=${code}`, NAME, to ? at(to.laptop) : "popup,width=1280,height=760");
  controls?.focus();
  return controls;
}
/** From the control window: a board for the TV. */
export async function openBoard(code) {
  if (hasTV()) await look();
  const to = screens();
  return window.open(`/tv?board=${code}`, "party-board", to ? at(to.tv) : "popup,width=1280,height=720");
}
