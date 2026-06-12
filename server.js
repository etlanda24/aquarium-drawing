// Drawing Aquarium server — zero dependencies.
// Each aquarium screen gets its own session (/?s=<id>).
// Creatures, SSE, and draw links are all session-scoped.

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data', 'sessions');
const MAX_CREATURES = 60;
const MAX_BODY = 5 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// ---- sessions ----
// Map<sessionId, { creatures: [], clients: Set<res> }>
const sessions = new Map();

function sessionFile(id) {
  return path.join(DATA_DIR, `${id}.json`);
}

function loadSessions() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    for (const f of fs.readdirSync(DATA_DIR)) {
      if (!f.endsWith('.json')) continue;
      const id = f.slice(0, -5);
      if (!/^[a-f0-9]{12}$/.test(id)) continue;
      try {
        const creatures = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8'));
        if (Array.isArray(creatures)) sessions.set(id, { creatures, clients: new Set() });
      } catch (_) {}
    }
  } catch (_) {}
}

function saveSession(id) {
  const s = sessions.get(id);
  if (!s) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(sessionFile(id), JSON.stringify(s.creatures));
}

function getOrCreate(id) {
  if (!id || !/^[a-f0-9]{12}$/.test(id)) return null;
  if (!sessions.has(id)) sessions.set(id, { creatures: [], clients: new Set() });
  return sessions.get(id);
}

function newId() {
  return crypto.randomBytes(6).toString('hex');
}

function broadcast(session, event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of session.clients) res.write(msg);
}

// ---- helpers ----
function lanAddresses() {
  const out = [];
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const i of ifaces || []) {
      if (i.family === 'IPv4' && !i.internal) out.push(i.address);
    }
  }
  return out;
}

function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function readBody(req, res, cb) {
  let size = 0;
  const chunks = [];
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_BODY) { json(res, 413, { error: 'too large' }); req.destroy(); }
    else chunks.push(c);
  });
  req.on('end', () => {
    try { cb(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
    catch (_) { json(res, 400, { error: 'bad json' }); }
  });
}

// ---- server ----
loadSessions();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const sid = url.searchParams.get('s') || '';

  // Redirect bare / to a fresh session
  if (p === '/' && !sid) {
    const id = newId();
    res.writeHead(302, { Location: `/?s=${id}` });
    return res.end();
  }

  // --- API ---
  if (p === '/api/creatures' && req.method === 'GET') {
    const s = getOrCreate(sid);
    if (!s) return json(res, 400, { error: 'bad session' });
    return json(res, 200, s.creatures);
  }

  if (p === '/api/creatures' && req.method === 'POST') {
    const s = getOrCreate(sid);
    if (!s) return json(res, 400, { error: 'bad session' });
    return readBody(req, res, (body) => {
      if (!body || typeof body.type !== 'string' || typeof body.image !== 'string'
        || !body.image.startsWith('data:image/png;base64,')) {
        return json(res, 400, { error: 'need {type, image(png dataURL), name?}' });
      }
      const creature = {
        id: crypto.randomBytes(6).toString('hex'),
        type: body.type.slice(0, 24),
        name: String(body.name || '').slice(0, 24),
        size: Math.min(10, Math.max(1, Number(body.size) || 1)),
        image: body.image,
        createdAt: Date.now(),
      };
      s.creatures.push(creature);
      while (s.creatures.length > MAX_CREATURES) {
        const old = s.creatures.shift();
        broadcast(s, 'remove', { id: old.id });
      }
      saveSession(sid);
      broadcast(s, 'add', creature);
      return json(res, 201, { id: creature.id });
    });
  }

  if (p === '/api/creatures' && req.method === 'DELETE') {
    const s = getOrCreate(sid);
    if (!s) return json(res, 400, { error: 'bad session' });
    s.creatures = [];
    saveSession(sid);
    broadcast(s, 'clear', {});
    return json(res, 200, { ok: true });
  }

  const idMatch = p.match(/^\/api\/creatures\/([a-f0-9]+)$/);
  if (idMatch && req.method === 'DELETE') {
    const s = getOrCreate(sid);
    if (!s) return json(res, 400, { error: 'bad session' });
    const before = s.creatures.length;
    s.creatures = s.creatures.filter((c) => c.id !== idMatch[1]);
    if (s.creatures.length !== before) {
      saveSession(sid);
      broadcast(s, 'remove', { id: idMatch[1] });
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: 'not found' });
  }

  if (p === '/api/stream') {
    const s = getOrCreate(sid);
    if (!s) {
      res.writeHead(400);
      return res.end('bad session');
    }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write('retry: 2000\n\n');
    s.clients.add(res);
    const ping = setInterval(() => res.write(': ping\n\n'), 25000);
    req.on('close', () => { clearInterval(ping); s.clients.delete(res); });
    return;
  }

  if (p === '/api/info') {
    const lans = lanAddresses();
    return json(res, 200, {
      port: PORT,
      drawUrls: lans.map((a) => `http://${a}:${PORT}/draw?s=${sid}`),
      count: sessions.get(sid)?.creatures.length ?? 0,
    });
  }

  // --- static ---
  let file = p === '/' ? '/index.html' : p === '/draw' ? '/draw.html' : p;
  file = path.normalize(file).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(PUBLIC_DIR, file);
  if (!full.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Drawing Aquarium running:');
  console.log(`  Aquarium:  http://localhost:${PORT}/`);
  console.log(`  Drawing:   http://localhost:${PORT}/draw`);
  for (const a of lanAddresses()) {
    console.log(`  On iPad:   http://${a}:${PORT}/draw`);
  }
});
