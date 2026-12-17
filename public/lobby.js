// Lobby: solo or play with friends (create a room / join by code or link). Talks to the Worker's Durable Object relay.
(() => {
  const ov = document.getElementById('ov'), st = document.getElementById('st'), box = document.createElement('div');
  box.style.cssText = 'margin-top:8px;padding:8px 10px;border:1px solid #d4a94f;max-width:560px';
  box.innerHTML = '<b>Play with friends (beta lobby)</b><br><button class="bt" id="lc">Create room</button> <input id="lj" maxlength="5" placeholder="CODE" style="width:84px;text-transform:uppercase;font:inherit"> <button class="bt" id="lg">Join</button><div id="ls" style="margin-top:6px"></div>';
  ov.insertBefore(box, document.getElementById('md') || st);
  const S = h => document.getElementById('ls').innerHTML = h, N = window.NET = { ws: null, code: null, slot: 0, n: 1, onmsg: null };
  const link = c => location.origin + '/?room=' + c + '&lv=' + (new URLSearchParams(location.search).get('lv') || 1);
  function conn(code, host) {
    const ws = N.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws/' + code + (host ? '?host=1' : ''));
    ws.onmessage = e => { const m = JSON.parse(e.data);
      if (m.t === 'hello') { N.code = code; N.slot = m.slot; }
      if (m.t === 'hello' || m.t === 'roster') { N.n = m.n; S('Room <b>' + code + '</b> \u00b7 players ' + m.n + '/2 \u00b7 invite link: <u>' + link(code) + '</u>' + (N.slot === 0 ? (m.n > 1 ? '<br><b>Friend joined - press Begin!</b>' : '<br>Waiting for a friend (2 players max)...') : '<br>Connected - waiting for the host to begin.')); }
      if (m.t === 'closed') { S('The host left the room.'); window.netClosed && window.netClosed(); }
      if (m.t === 'msg' && window.netRx) window.netRx(m.from, m.d); };
    ws.onerror = () => S('Could not connect. Online play needs the Cloudflare deployment.');
    ws.onclose = e => { if (e.code === 1006) S('Room not found or full.'); };
  }
  N.send = d => N.ws && N.ws.readyState === 1 && N.ws.send(typeof d === 'string' ? d : JSON.stringify(d));
  document.getElementById('lc').onclick = async () => { try { const r = await (await fetch('/api/room/new')).json(); conn(r.code, true) } catch { S('Online play needs the Cloudflare deployment.') } };
  document.getElementById('lg').onclick = () => { const c = document.getElementById('lj').value.trim().toUpperCase(); if (c.length === 5) conn(c, false) };
  const q = new URLSearchParams(location.search).get('room'); if (q) { document.getElementById('lj').value = q.toUpperCase(); conn(q.toUpperCase(), false) }
})();
