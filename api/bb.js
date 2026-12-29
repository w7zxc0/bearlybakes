/* Bearly Bakes API on Vercel. The data lives in Neon Postgres (see lib/book.js for the tables).
   Public: fee (free delivery check), order (website order log), log (anonymous visit stats).
   Owner: call (reads and writes), checked against the owner password. */
import crypto from 'node:crypto';
import * as B from '../lib/book.js';
import * as DB from '../lib/db.js';

const OLD_SCRIPT = 'https://script.google.com/macros/s/AKfycbz8NfvitMKMQQmTk1O-aKG-XGm2M2_VDJJiVB6izk36du0D5KDUK885aPZSvEaWUOYBZw/exec';
const IMPORT_HASH = 'f4a37660da6b90f8ddf83dae2fc299e1368ea5ec6146b3ba91fc9e55035e0cec';
const EVENTS = { 'Card saved': 1, 'Game played': 1, 'Order sent': 1, 'Page view': 1 };
const FREE_KM = 2;

const fail = (code, msg) => { throw Object.assign(new Error(msg || code), { code }); };
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max).trim();
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const hashKey = (k, salt) => { salt = salt || crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(String(k), salt, 32).toString('hex'); };

async function body(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  let s = typeof req.body === 'string' ? req.body : Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
  if (!s) { s = await new Promise((ok, no) => { let d = ''; req.on('data', c => d += c); req.on('end', () => ok(d)); req.on('error', no); }); }
  try { return JSON.parse(s || '{}'); } catch (e) { fail('bad_request'); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ok: true, name: 'Bearly Bakes' });
  let out;
  try { const b = await body(req); await DB.ensure(); out = await route(b); }
  catch (e) { out = { error: e.code || 'failed', message: String(e.message || e) }; if (!e.code) console.error(e); }
  res.status(200).json(out);
}

async function route(b) {
  if (b.action === 'fee') return fee(b.lat, b.lng);
  if (b.action === 'order') return order(b.order || {});
  if (b.action === 'log') return logAct(b.event, b.detail);
  if (b.action === 'call') { await checkKey(b.key); return { payload: await tool(b.tool, b.input || {}) }; }
  if (b.action === 'import') { token(b.token); return doImport(b.data || {}, b.force); }
  if (b.action === 'verify') { token(b.token); return verify(); }
  fail('unknown_action');
}

function token(t) { if (!t || !same(sha(t), IMPORT_HASH)) fail('bad_key', 'Wrong token'); }

/* ---------- owner password ---------- */
async function checkKey(key) {
  const { S } = await DB.loadAll(false).then(x => ({ S: x.S }));
  const bad = JSON.parse(S.bad_keys || '{"n":0,"t":0}');
  if (bad.n >= 10 && Date.now() - bad.t < 15 * 60e3) fail('locked', 'Too many wrong tries');
  const wrong = async () => { await DB.setting('bad_keys', JSON.stringify({ n: (Date.now() - bad.t < 15 * 60e3 ? bad.n : 0) + 1, t: Date.now() })); await new Promise(r => setTimeout(r, 600)); fail('bad_key', 'Wrong password'); };
  if (!key) return wrong();
  if (S.owner_hash) {
    const [salt] = S.owner_hash.split(':');
    if (!same(hashKey(key, salt), S.owner_hash)) return wrong();
    if (bad.n) await DB.setting('bad_keys', '{"n":0,"t":0}');
    return;
  }
  /* first sign-in after the move: the old sheet script still knows the password, so check it there once */
  let j = null;
  try { const r = await fetch(OLD_SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'call', key, tool: 'settings', input: {} }), redirect: 'follow' }); j = await r.json(); } catch (e) { fail('not_set_up', 'Could not check the password yet'); }
  if (!j || j.error || !j.payload) return wrong();
  await DB.setting('owner_hash', hashKey(key));
  if (j.payload.pickupAddr) await DB.setting('pickup_addr', j.payload.pickupAddr);
  if (j.payload.pickupMap) { await DB.setting('pickup_map', j.payload.pickupMap); const m = String(j.payload.pickupMap).match(/q=(-?[\d.]+),(-?[\d.]+)/); if (m) await DB.setting('home', m[1] + ',' + m[2]); }
}

/* ---------- owner tools ---------- */
const needsActivity = tabs => tabs.some(t => t === 'Site Activity');
function view(D, S) { const C = B.compute(D); const H = JSON.parse(S.headers || '{}'); const cache = {}; return tab => cache[tab] || (cache[tab] = B.grid(tab, D, C, H)); }
const clone = D => JSON.parse(JSON.stringify(D));

async function tool(name, input) {
  if (name === 'get_values' || name === 'batch_get') {
    const ranges = name === 'get_values' ? [input.range] : (input.ranges || []);
    const R = ranges.map(B.parseRange);
    const { D, S } = await DB.loadAll(needsActivity(R.map(r => r.tab)));
    const g = view(D, S);
    const vr = ranges.map((a, i) => { const v = B.slice(g(R[i].tab), R[i]); const o = { range: a, majorDimension: 'ROWS' }; if (v.length) o.values = v; return o; });
    return name === 'get_values' ? vr[0] : { valueRanges: vr };
  }
  if (name === 'update_values') {
    const R = B.parseRange(input.range);
    const { D } = await DB.loadAll(false); const before = clone(D);
    B.setCells(D, R.tab, R.r1, R.c1, input.values || []);
    await DB.save(DB.diff(before, D));
    return { updatedRange: input.range };
  }
  if (name === 'update_spreadsheet') {
    const { D } = await DB.loadAll(false); const before = clone(D);
    B.applyRequests(D, input.requests || []);
    await DB.save(DB.diff(before, D));
    return { replies: [] };
  }
  if (name === 'settings') {
    const { S } = await DB.loadAll(false);
    return { pickupAddr: S.pickup_addr || '', pickupMap: S.pickup_map || '' };
  }
  fail('unknown_tool', 'Unknown tool ' + name);
}

/* ---------- public ---------- */
async function fee(lat, lng) {
  lat = Number(lat); lng = Number(lng);
  const db = await DB.runner(); const r = await db.one(`SELECT value FROM settings WHERE key = 'home'`);
  const home = r[0] ? r[0].value.split(',').map(Number) : null;
  if (!home) { /* until the owner has signed in once on the new system */
    try { const x = await fetch(OLD_SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'fee', lat, lng }), redirect: 'follow' }); return await x.json(); } catch (e) { return { free: false, checked: false }; }
  }
  if (!isFinite(lat) || !isFinite(lng) || home.length !== 2 || !isFinite(home[0])) return { free: false, checked: false };
  const R = 6371, t = x => x * Math.PI / 180, dl = t(lat - home[0]), dg = t(lng - home[1]);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(t(home[0])) * Math.cos(t(lat)) * Math.sin(dg / 2) ** 2;
  return { free: 2 * R * Math.asin(Math.sqrt(h)) <= FREE_KM, checked: true };
}

async function order(o) {
  const msg = clean(o.message, 2000);
  if (!msg || msg.indexOf('Bearly Bakes') < 0) fail('bad_order', 'Empty order');
  const db = await DB.runner(), since = new Date(Date.now() - 3600e3).toISOString();
  const c = await db.one(`SELECT count(*)::int AS n FROM web_orders WHERE received LIKE '____-__-__T%' AND received >= $1`, [since]);
  if (c[0].n > 60) fail('rate_limited', 'Too many orders right now');
  const line = re => { const m = msg.match(re); return m ? m[1].trim() : ''; };
  const ful = /^Pick-up/m.test(msg) ? 'Pick-up' : 'Delivery';
  await db.one(`INSERT INTO web_orders (pos, received, via, name, phone, fulfilment, address, needed_by, total, message, logged)
    VALUES ((SELECT COALESCE(MAX(pos), 1) + 1 FROM web_orders), $1, $2, $3, $4, $5, $6, $7, $8, $9, 'FALSE')`,
    [new Date().toISOString(), clean(o.via, 20), clean(o.name, 80), clean(o.phone, 30), ful, ful === 'Delivery' ? line(/^Delivery to:\s*(.*)$/m) : '', line(/^Needed by:\s*(.*)$/m), line(/^Total(?: after prize)?:\s*(.*)$/m), msg]);
  return { ok: true };
}

async function logAct(ev, detail) {
  ev = clean(ev, 30); if (!EVENTS[ev]) fail('bad_event', 'Unknown event');
  const db = await DB.runner();
  const c = await db.one(`SELECT count(*)::int AS n FROM site_activity WHERE at > now() - interval '10 minutes'`);
  if (c[0].n > 1500) return { ok: false };
  await db.one(`INSERT INTO site_activity (event, detail) VALUES ($1, $2)`, [ev, clean(detail, 160)]);
  return { ok: true };
}

/* ---------- one-time move from the sheet ---------- */
async function doImport(data, force) {
  const db = await DB.runner();
  const done = await db.one(`SELECT value FROM settings WHERE key = 'imported'`);
  if (done[0] && !force) fail('already_done', 'Already imported');
  const qs = [];
  for (const t of Object.keys(B.TABLES)) {
    qs.push([`DELETE FROM ${t}`]);
    const cols = Object.values(B.TABLES[t].cols), rows = (data.tables || {})[t] || [];
    for (let i = 0; i < rows.length; i += 50) {
      const part = rows.slice(i, i + 50), vals = [], ph = [];
      part.forEach(r => { const base = vals.length; vals.push(r.pos, ...cols.map(c => String(r[c] ?? ''))); ph.push('(' + [0, ...cols.map((_, j) => j + 1)].map(j => '$' + (base + j + 1)).join(', ') + ')'); });
      qs.push([`INSERT INTO ${t} (pos, ${cols.join(', ')}) VALUES ${ph.join(', ')}`, vals]);
    }
  }
  if (data.activity) { qs.push([`DELETE FROM site_activity`]); data.activity.forEach(a => qs.push([`INSERT INTO site_activity (at, event, detail) VALUES ($1, $2, $3)`, [a.at, a.event, a.detail || '']])); }
  qs.push([`INSERT INTO settings (key, value) VALUES ('headers', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify(data.headers || {})]]);
  qs.push([`INSERT INTO settings (key, value) VALUES ('imported', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [new Date().toISOString()]]);
  await db.many(qs);
  return verify();
}

async function verify() {
  const { D, S } = await DB.loadAll(true); const C = B.compute(D); const g = view(D, S);
  const count = {}; Object.keys(B.TABLES).forEach(t => count[t] = (D[t] || []).length); count.site_activity = (D.site_activity || []).length;
  return { ok: true, count, ot3: B.slice(g('Order Tracker'), B.parseRange("'Order Tracker'!A3:K3"))[0], summary: B.slice(g('Summary'), B.parseRange('Summary!A4:B21')), loans: B.slice(g('Loans'), B.parseRange('Loans!A4:D10')), cashRows: C.cb.length, signedIn: !!S.owner_hash, home: !!S.home };
}
