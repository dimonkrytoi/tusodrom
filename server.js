// Сервер «Тусодрома»: раздаёт сайт и держит игру для всех, кто зашёл по одной ссылке.
// Запуск: node server.js (или двойной клик по online.bat). Нужен только Node.js, ничего ставить через npm не надо.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Hub } = require('./engine.js');
const ai = require('./ai.js'); // null, если ключа нет: тогда ассистент строит сам, по словам

const PORT = +process.env.PORT || 8080;
const ROOT = __dirname;
const DBF = process.env.TD_DB || path.join(ROOT, 'tusodrom-db.json');
const HIDE = new Set(['server.js', 'ai.js', 'PEREDACHA.md', 'online.bat', 'tusodrom-db.json', 'tusodrom-db.json.tmp', 'package.json']);

// ── база. Если задан DATABASE_URL (бесплатный Postgres, например Neon), аккаунты лежат там и не пропадают.
// Иначе один json-файл рядом с сервером (для запуска на своём компе).
const DB_URL = process.env.DATABASE_URL || '';
let pool = null;
const files = {
  async load() { try { return JSON.parse(fs.readFileSync(DBF, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') console.error('База не читается, начну с пустой:', e.message); return {}; } },
  save(d) { const tmp = DBF + '.tmp'; return fs.promises.writeFile(tmp, JSON.stringify(d)).then(() => fs.promises.rename(tmp, DBF)); }
};
const pg = {
  async load() {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: DB_URL, ssl: /@(localhost|127\.0\.0\.1)/.test(DB_URL) ? false : { rejectUnauthorized: false }, max: 3 });
    await pool.query('create table if not exists td_state(id int primary key, data jsonb not null, at timestamptz not null default now())');
    const r = await pool.query('select data from td_state where id=1');
    return r.rows[0] ? r.rows[0].data : {};
  },
  save(d) { return pool.query('insert into td_state(id,data) values(1,$1::jsonb) on conflict (id) do update set data=excluded.data, at=now()', [JSON.stringify(d)]); }
};
const store = DB_URL ? pg : files;
let pending = null, busy = false, again = false, lastErr = 0;
function flush() {
  if (busy) { again = true; return Promise.resolve(); }
  busy = true;
  const d = pending;
  return store.save(d).catch(e => { if (Date.now() - lastErr > 10000) { lastErr = Date.now(); console.error('Не удалось сохранить:', e.message); } })
    .then(() => { busy = false; if (again) { again = false; return flush(); } });
}
let tm = null;
const save = d => { pending = d; if (!tm) tm = setTimeout(() => { tm = null; flush(); }, 1500); };

// ── пароли и токены
const hash = pw => new Promise((ok, no) => {
  const salt = crypto.randomBytes(16);
  crypto.scrypt(pw, salt, 32, (e, k) => e ? no(e) : ok('s1$' + salt.toString('hex') + '$' + k.toString('hex')));
});
const verify = (pw, h) => new Promise(ok => {
  const p = String(h || '').split('$');
  if (p[0] !== 's1' || p.length !== 3) return ok(false);
  crypto.scrypt(pw, Buffer.from(p[1], 'hex'), 32, (e, k) => ok(!e && crypto.timingSafeEqual(k, Buffer.from(p[2], 'hex'))));
});
const token = t => crypto.createHash('sha256').update('td-tok|' + t).digest('hex');

let hub;
const mkHub = db => hub = new Hub(db, { lock: true, save, hash, verify, token, newToken: () => crypto.randomBytes(24).toString('hex'), log: console.error, ai });
// на выходе сохраняем всё, что осталось
const bye = async () => { try { if (hub) { pending = hub.db; if (tm) { clearTimeout(tm); tm = null; } await flush(); } } catch (e) { console.error(e); } process.exit(0); };
process.on('SIGINT', bye); process.on('SIGTERM', bye);
process.on('uncaughtException', e => console.error('Ошибка:', e));
process.on('unhandledRejection', e => console.error('Ошибка:', e));

// ── раздача сайта
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
};
const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  if (p === '/ping') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' }); return res.end('{"tusodrom":1}'); }
  if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(ROOT, p));
  const rel = path.relative(ROOT, f);
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).some(s => s[0] === '.') || HIDE.has(rel)) { res.writeHead(404); return res.end('Нет такого'); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('Нет такого'); }
    const h = { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': /\.(png|jpg|ico)$/.test(f) ? 'public, max-age=3600' : 'no-cache' };
    res.writeHead(200, h);
    fs.createReadStream(f).pipe(res);
  });
});

// ── WebSocket без библиотек
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', MAXMSG = 3 * 1024 * 1024;
function frame(op, data) {
  const n = data.length;
  const h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.from([0x80 | op, 126, n >> 8, n & 255]) : (() => { const b = Buffer.alloc(10); b[0] = 0x80 | op; b[1] = 127; b.writeBigUInt64BE(BigInt(n), 2); return b; })();
  return Buffer.concat([h, data]);
}
server.on('upgrade', (req, sock) => {
  const key = req.headers['sec-websocket-key'];
  if (String(req.headers.upgrade).toLowerCase() !== 'websocket' || !key) { sock.destroy(); return; }
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
    crypto.createHash('sha1').update(key + GUID).digest('base64') + '\r\n\r\n');
  sock.setNoDelay(true);
  let alive = true, closed = false, buf = Buffer.alloc(0), parts = [], plen = 0, bucket = 40, last = Date.now();
  const c = hub.connect(m => { if (!closed && sock.writable) sock.write(frame(1, Buffer.from(JSON.stringify(m)))); });
  const end = () => { if (closed) return; closed = true; clearInterval(iv); try { hub.close(c); } catch (e) { console.error(e); } sock.destroy(); };
  const iv = setInterval(() => { if (!alive) return end(); alive = false; if (sock.writable) sock.write(frame(9, Buffer.alloc(0))); }, 30000);
  const got = text => {
    const now = Date.now(); bucket = Math.min(40, bucket + (now - last) / 25); last = now;
    if (--bucket < 0) return;
    let m; try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    hub.handle(c, m);
  };
  sock.on('data', d => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      if (buf.length < 2) return;
      const op = buf[0] & 15, fin = buf[0] & 128, masked = buf[1] & 128;
      let n = buf[1] & 127, o = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); o = 4; }
      else if (n === 127) { if (buf.length < 10) return; const big = buf.readBigUInt64BE(2); if (big > BigInt(MAXMSG)) return end(); n = Number(big); o = 10; }
      if (n > MAXMSG || !masked) return end();
      if (buf.length < o + 4 + n) return;
      const mk = buf.subarray(o, o + 4), pl = Buffer.from(buf.subarray(o + 4, o + 4 + n));
      for (let i = 0; i < n; i++) pl[i] ^= mk[i & 3];
      buf = buf.subarray(o + 4 + n);
      if (op === 8) { try { sock.write(frame(8, Buffer.alloc(0))); } catch {} return end(); }
      if (op === 9) { sock.write(frame(10, pl)); continue; }
      if (op === 10) { alive = true; continue; }
      if (op === 1 || op === 0) {
        parts.push(pl); plen += n;
        if (plen > MAXMSG) return end();
        if (fin) { const t = Buffer.concat(parts).toString('utf8'); parts = []; plen = 0; got(t); }
      }
    }
  });
  sock.on('close', end); sock.on('error', end);
});

store.load().then(db => {
  mkHub(db);
  server.listen(PORT, () => {
    console.log('Тусодром запущен: http://localhost:' + PORT);
    console.log(ai ? `ИИ для студии: ${[...new Set(ai.chain.map(p => p.n))].join(', ')}, построек в день на игрока: ${ai.perPlayer}, на весь сайт: ${ai.perDay}` : 'ИИ для студии: ключа нет, ассистент строит по словам');
    console.log('Аккаунтов в базе: ' + Object.keys(hub.db.users || {}).length + (DB_URL ? ' (Postgres)' : ' (' + DBF + ')'));
  });
}).catch(e => { console.error('Не смог открыть базу:', e.message); process.exit(1); });
