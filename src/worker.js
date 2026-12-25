import { Room } from "./room.js";
export { Room };

const page = (env, url, file) => env.ASSETS.fetch(new Request(new URL(file, url)));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ws = url.pathname.match(/^\/ws\/([A-Z]{4})$/);
    if (ws) {
      if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
      return env.ROOM.get(env.ROOM.idFromName(ws[1])).fetch(request);
    }
    if (url.pathname === "/" || url.pathname === "/tv") return page(env, url, "/tv.html");
    if (url.pathname === "/control") return page(env, url, "/control.html");
    if (/^\/[A-Za-z]{4}$/.test(url.pathname)) return page(env, url, "/phone.html");
    return new Response("Not found", { status: 404 });
  },
};
