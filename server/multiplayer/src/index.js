// Highland Trails multiplayer relay.
// One Durable Object per room code. Each phone simulates its own vehicle and sends a small JSON state
// about 12 times a second; the room forwards it to the other players. No game logic runs here.
const MAX_PLAYERS = 4;
const MAX_MESSAGE = 2048;

export class Room {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', {status: 426});
    const others = this.state.getWebSockets();
    if (others.length >= MAX_PLAYERS) return new Response('Room is full', {status: 429});
    const {0: client, 1: server} = new WebSocketPair();
    const id = crypto.randomUUID().slice(0, 8);
    // Hibernation API: the object can sleep between messages, which keeps it inside the free plan.
    this.state.acceptWebSocket(server);
    server.serializeAttachment({id});
    server.send(JSON.stringify({t: 'welcome', id, peers: others.map(ws => ws.deserializeAttachment()?.id).filter(Boolean), max: MAX_PLAYERS}));
    this.broadcast(server, JSON.stringify({t: 'join', id}));
    return new Response(null, {status: 101, webSocket: client});
  }

  webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > MAX_MESSAGE || message[0] !== '{') return;
    const me = ws.deserializeAttachment();
    if (!me) return;
    if (message === '{"t":"ping"}') { ws.send('{"t":"pong"}'); return; }
    // Stamp the sender id without parsing the payload.
    this.broadcast(ws, '{"from":"' + me.id + '",' + message.slice(1));
  }

  webSocketClose(ws) { this.leave(ws); }
  webSocketError(ws) { this.leave(ws); }

  leave(ws) {
    const me = ws.deserializeAttachment();
    if (!me || me.left) return;
    ws.serializeAttachment({...me, left: true});
    this.broadcast(ws, JSON.stringify({t: 'leave', id: me.id}));
    try { ws.close(1000, 'bye'); } catch (e) {}
  }

  broadcast(from, text) {
    for (const ws of this.state.getWebSockets()) {
      if (ws === from || ws.deserializeAttachment()?.left) continue;
      try { ws.send(text); } catch (e) {}
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/room\/([A-Z0-9]{4,8})$/);
    if (!m) return new Response('Highland Trails multiplayer relay is running.', {headers: {'content-type': 'text/plain'}});
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(request);
  },
};
