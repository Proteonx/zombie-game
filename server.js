// Zombie Rundy – serwer LAN. Bez dodatkowych pakietów: uruchom "node server.js".
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const PORT = +process.env.PORT || 3000;
const PASS = process.env.GAME_PASSWORD || '';   // opcjonalne hasło do gry
const FILES = { '/': 'index.html', '/index.html': 'index.html', '/three.min.js': 'three.min.js' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const srv = http.createServer((req, res) => {
  const f = FILES[req.url.split('?')[0]];
  if (!f) { res.writeHead(404); return res.end('Nie znaleziono'); }
  fs.readFile(path.join(__dirname, f), (e, d) => {
    if (e) { res.writeHead(404); return res.end('Brak pliku ' + f); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)], 'Cache-Control': 'no-cache' });
    res.end(d);
  });
});

/* ---------- minimalny WebSocket ---------- */
const clients = new Map();
let nextId = 1, hostId = null;

srv.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) return sock.destroy();
  const acc = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
  sock.setNoDelay(true);
  if (PASS) {
    const given = new URL(req.url, 'http://x').searchParams.get('pass') || '';
    if (given !== PASS) {
      const tmp = { sock };
      send(tmp, { t: 'needpass', wrong: !!given });
      setTimeout(() => sock.destroy(), 300);
      sock.on('error', () => {});
      return;
    }
  }
  const c = { id: nextId++, sock, buf: Buffer.alloc(0), frag: [] };
  clients.set(c.id, c);
  if (hostId === null) hostId = c.id;
  send(c, { t: 'welcome', id: c.id, host: hostId, ids: [...clients.keys()].filter(i => i !== c.id) });
  broadcast({ t: 'join', id: c.id }, c.id);
  console.log(`Gracz #${c.id} dołączył (${req.socket.remoteAddress}). Graczy: ${clients.size}`);
  sock.on('data', d => { c.buf = Buffer.concat([c.buf, d]); parse(c); });
  sock.on('close', () => drop(c));
  sock.on('error', () => drop(c));
});

function drop(c) {
  if (!clients.has(c.id)) return;
  clients.delete(c.id);
  console.log(`Gracz #${c.id} wyszedł. Graczy: ${clients.size}`);
  broadcast({ t: 'leave', id: c.id });
  if (hostId === c.id) {
    const n = clients.keys().next();
    hostId = n.done ? null : n.value;
    if (hostId !== null) broadcast({ t: 'host', id: hostId });
  }
}

function parse(c) {
  while (c.buf.length >= 2) {
    const b0 = c.buf[0], b1 = c.buf[1], op = b0 & 15, fin = b0 & 128, masked = b1 & 128;
    let len = b1 & 127, off = 2;
    if (len === 126) { if (c.buf.length < 4) return; len = c.buf.readUInt16BE(2); off = 4; }
    else if (len === 127) { if (c.buf.length < 10) return; len = Number(c.buf.readBigUInt64BE(2)); off = 10; }
    if (len > 4e6) { c.sock.destroy(); return drop(c); }
    const mo = off; if (masked) off += 4;
    if (c.buf.length < off + len) return;
    let p = Buffer.from(c.buf.subarray(off, off + len));
    if (masked) { const mk = c.buf.subarray(mo, mo + 4); for (let i = 0; i < p.length; i++) p[i] ^= mk[i & 3]; }
    c.buf = c.buf.subarray(off + len);
    if (op === 8) { c.sock.end(); return drop(c); }
    if (op === 9) { frame(c, p, 10); continue; }
    if (op === 0 || op === 1) {
      c.frag.push(p);
      if (fin) { const txt = Buffer.concat(c.frag).toString(); c.frag = []; onMsg(c, txt); }
    }
  }
}

function frame(c, payload, op = 1) {
  const n = payload.length; let h;
  if (n < 126) h = Buffer.from([128 | op, n]);
  else if (n < 65536) { h = Buffer.alloc(4); h[0] = 128 | op; h[1] = 126; h.writeUInt16BE(n, 2); }
  else { h = Buffer.alloc(10); h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
  if (!c.sock.destroyed) c.sock.write(Buffer.concat([h, payload]));
}
const send = (c, o) => frame(c, Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)));
function broadcast(o, except) { const s = JSON.stringify(o); for (const c of clients.values()) if (c.id !== except) send(c, s); }

/* ---------- przekazywanie wiadomości ---------- */
function onMsg(c, txt) {
  let m; try { m = JSON.parse(txt); } catch (e) { return; }
  if (!m || typeof m !== 'object') return;
  m.from = c.id;
  if (m.t === 'dmg') { const h = clients.get(hostId); if (h && h !== c) send(h, m); return; }          // trafienia → host
  if (m.t === 'hurt') { if (c.id !== hostId) return; const t = clients.get(m.to); if (t) send(t, m); return; } // obrażenia → gracz
  if ((m.t === 'snap' || m.t === 'phase' || m.t === 'kill') && c.id !== hostId) return;               // tylko host steruje grą
  broadcast(m, c.id);
}

srv.listen(PORT, '0.0.0.0', () => {
  const ips = [];
  for (const list of Object.values(os.networkInterfaces()))
    for (const a of list || []) if ((a.family === 'IPv4' || a.family === 4) && !a.internal) ips.push(a.address);
  console.log('\n  Serwer Zombie Rundy działa.' + (PASS ? ' Gra jest chroniona hasłem.' : '') + '\n');
  console.log('  Na tym komputerze otwórz:   http://localhost:' + PORT);
  ips.forEach(ip => console.log('  Inni gracze w sieci:        http://' + ip + ':' + PORT));
  console.log('\n  Zamknij to okno (lub Ctrl+C), aby wyłączyć serwer.\n');
});
srv.on('error', e => {
  if (e.code === 'EADDRINUSE') console.log('Port ' + PORT + ' jest zajęty. Zamknij inny serwer albo uruchom: PORT=3001 node server.js');
  else console.log(e);
});
