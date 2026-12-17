import { DurableObject } from "cloudflare:workers";
const CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", MAXP = 2;

// One Room per code. Player slot 0 is the host; guests talk to the host, the host talks to everyone.
export class Room extends DurableObject {
  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("WebSocket expected", { status: 426 });
    const isHost = new URL(req.url).searchParams.get("host") === "1", peers = this.ctx.getWebSockets();
    if (!peers.length && !isHost) return new Response("No such room", { status: 404 });
    if (peers.length >= MAXP) return new Response("Room full", { status: 409 });
    const taken = new Set(peers.map(w => w.deserializeAttachment().slot));
    let slot = 0; while (taken.has(slot)) slot++;
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ slot });
    server.send(JSON.stringify({ t: "hello", slot, n: peers.length + 1 }));
    this.tell({ t: "roster", n: peers.length + 1 });
    return new Response(null, { status: 101, webSocket: client });
  }
  tell(m, skip) { for (const w of this.ctx.getWebSockets()) if (w !== skip) try { w.send(JSON.stringify(m)) } catch {} }
  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 65536) return;
    const from = ws.deserializeAttachment().slot;
    for (const w of this.ctx.getWebSockets()) {
      if (w === ws) continue;
      if (from === 0 || w.deserializeAttachment().slot === 0) try { w.send(JSON.stringify({ t: "msg", from, d: msg })) } catch {}
    }
  }
  webSocketClose(ws) {
    const left = this.ctx.getWebSockets().filter(w => w !== ws);
    if (ws.deserializeAttachment().slot === 0) { this.tell({ t: "closed" }, ws); for (const w of left) w.close(1000, "host left"); }
    else this.tell({ t: "roster", n: left.length }, ws);
  }
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === "/api/room/new") {
      const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => CH[b % CH.length]).join("");
      return Response.json({ code });
    }
    const m = u.pathname.match(/^\/ws\/([A-Za-z0-9]{5})$/);
    if (m) return env.ROOM.get(env.ROOM.idFromName(m[1].toUpperCase())).fetch(req);
    return env.ASSETS.fetch(req);
  },
};
