/* Bearly Bakes API on Vercel. The data lives in Neon Postgres (see lib/book.js for the tables).
   Public: fee (free delivery check), order (website order log), log (anonymous visit stats).
   Owner: call (reads and writes), checked against the owner password. */
import crypto from 'node:crypto';
import * as B from '../lib/book.js';
import * as DB from '../lib/db.js';

const OLD_SCRIPT = 'https://script.google.com/macros/s/AKfycbz8NfvitMKMQQmTk1O-aKG-XGm2M2_VDJJiVB6izk36du0D5KDUK885aPZSvEaWUOYBZw/exec';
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
  if (b.action === 'payinfo') return payInfo();
  if (b.action === 'place') return place(b.order || {});
  if (b.action === 'code') return codeCheck(b.code);
  if (b.action === 'cancel') return cancel(b.ck ? { ck: b.ck } : { id: b.id, phone: b.phone });
  if (b.action === 'mine') return mine(b.cks);
  if (b.action === 'track') return track(b.id, b.phone);
  if (b.action === 'call') { await checkKey(b.key); return { payload: await tool(b.tool, b.input || {}) }; }
  fail('unknown_action');
}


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
  if (name === 'ping') {
    const db = await DB.runner(); const r = await db.one(`SELECT count(*)::int AS n, COALESCE(max(rid), 0)::int AS m, count(*) FILTER (WHERE web_new = 'New')::int AS w FROM orders`);
    return r[0];
  }
  if (name === 'proof') {
    const db = await DB.runner(); const r = await db.one(`SELECT mime, data FROM payment_proofs WHERE rid = $1`, [parseInt(input.id, 10) || 0]);
    if (!r[0]) fail('not_found', 'No payment screenshot');
    return { src: `data:${r[0].mime};base64,${r[0].data}` };
  }
  if (/^stall_/.test(name)) return stall(name, input);
  if (name === 'get_payinfo') return payInfo();
  if (name === 'get_home') { const db = await DB.runner(); const r = await db.one(`SELECT value FROM settings WHERE key = 'home'`); const v = r[0] ? r[0].value.split(',').map(Number) : null; return { home: v && isFinite(v[0]) ? v : null }; }
  if (name === 'set_home') { const la = Number(input.lat), ln = Number(input.lng); if (!(Math.abs(la) <= 90 && Math.abs(ln) <= 180)) fail('bad_request', 'Pick a spot on the map'); await DB.setting('home', la.toFixed(5) + ',' + ln.toFixed(5)); return { home: [+la.toFixed(5), +ln.toFixed(5)] }; }
  if (name === 'transfer') {
    const a = Math.round(Number(input.amount)); if (!(a > 0 && a <= 1e7)) fail('bad_request', 'Enter an amount');
    const dir = input.dir === 'to_online' ? 'Cash → Online' : 'Online → Cash', date = clean(input.date, 20) || KHI_DAY(), id = 'TRF-' + Date.now().toString(36).toUpperCase();
    const db = await DB.runner();
    await db.many([[`INSERT INTO transfers (pos, on_date, amount, direction, note, transfer_id) VALUES ((SELECT COALESCE(MAX(pos), 1) + 1 FROM transfers), $1, $2, $3, $4, $5)`, [date, String(a), dir, clean(input.note, 120), id]], DB.logChange('owner', 'transfers', id, 'created', '', `${dir} PKR ${a}`)]);
    return { ok: true, id };
  }
  if (name === 'transfer_del') {
    const id = clean(input.id, 30); const db = await DB.runner();
    await db.many([[`DELETE FROM transfers WHERE transfer_id = $1`, [id]], DB.logChange('owner', 'transfers', id, 'removed', '', '')]);
    return { ok: true };
  }
  if (name === 'history') {
    const db = await DB.runner(); const id = clean(input.record, 40);
    const r = await db.one(`SELECT at, who, field, before, after FROM change_log WHERE record = $1 ORDER BY at DESC, rid DESC LIMIT 60`, [id]);
    return { items: r.map(x => ({ at: x.at instanceof Date ? x.at.toISOString() : String(x.at), who: x.who, field: x.field, before: x.before, after: x.after })) };
  }
  if (name === 'set_payinfo') {
    const qr = String(input.qr || '');
    if (qr && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(qr)) fail('bad_image', 'That QR picture could not be read');
    if (qr.length > 900000) fail('too_big', 'That QR picture is too big');
    await DB.setting('pay_title', clean(input.title, 120)); await DB.setting('pay_details', clean(input.details, 600)); await DB.setting('pay_qr', qr);
    return payInfo();
  }
  if (name === 'settings') {
    const { S } = await DB.loadAll(false);
    return { pickupAddr: S.pickup_addr || '', pickupMap: S.pickup_map || '' };
  }
  fail('unknown_tool', 'Unknown tool ' + name);
}

/* ---------- market stall: walk-up sales in two taps. Each sale is kept in stall_sales; the day's takings go into the books as
   Other income, one line for cash and one for online (ids STALL-YYYYMMDD-C / -O), kept up to date with every sale. */
const stallPrice = q => { if (q > 12) { const r = k => Math.round(k * (k > 50 ? 175 : k > 30 ? 178 : k > 18 ? 180 : 2200 / 12) / 50) * 50; let v = r(q); for (let m = q + 1; m <= 60; m++) v = Math.min(v, r(m)); return v; } if (q === 12) return 2200; return Math.floor(q / 6) * 1200 + (q % 6) * 200; };
const dayId = day => { const t = B.pD(day); if (t == null) return ''; const d = new Date(t); return '' + d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };
async function stallState(db) {
  const r = await db.one(`SELECT key, value FROM settings WHERE key IN ('stall', 'stall_last')`); const o = {}; r.forEach(x => o[x.key] = x.value);
  let st = null; try { st = JSON.parse(o.stall || 'null'); } catch (e) { }
  const sales = st && st.on ? (await db.one(`SELECT sale_id, sold_at, qty, amount, paid_via FROM stall_sales WHERE day = $1 ORDER BY sold_at, rid`, [st.day])).map(x => ({ id: x.sale_id, at: x.sold_at instanceof Date ? x.sold_at.toISOString() : String(x.sold_at), qty: x.qty, amount: x.amount, via: x.paid_via })) : [];
  const past = (await db.one(`SELECT day, string_agg(DISTINCT market, ' + ') AS market, sum(qty)::int AS qty, count(*)::int AS n, sum(amount) FILTER (WHERE paid_via = 'Cash')::int AS cash, sum(amount) FILTER (WHERE paid_via = 'Online')::int AS online, max(sold_at) AS last FROM stall_sales GROUP BY day ORDER BY max(sold_at) DESC LIMIT 6`))
    .map(x => ({ day: x.day, market: x.market, qty: x.qty, n: x.n, cash: x.cash || 0, online: x.online || 0 }));
  return { stall: st && st.on ? st : null, last: o.stall_last || '', sales, past };
}
async function stallDay(db, day) {
  const r = await db.one(`SELECT sale_id, sold_at, market, qty, amount, paid_via FROM stall_sales WHERE day = $1 ORDER BY sold_at, rid`, [day]);
  return { day, market: r.length ? r[r.length - 1].market : '', sales: r.map(x => ({ id: x.sale_id, at: x.sold_at instanceof Date ? x.sold_at.toISOString() : String(x.sold_at), qty: x.qty, amount: x.amount, via: x.paid_via })) };
}
async function stallBooks(db, day) {
  const id = dayId(day); if (!id) return;
  const r = await db.one(`SELECT paid_via, sum(qty)::int AS q, sum(amount)::int AS a, string_agg(DISTINCT market, ' + ') AS m FROM stall_sales WHERE day = $1 GROUP BY paid_via`, [day]);
  const qs = [];
  for (const via of ['Cash', 'Online']) {
    const iid = `STALL-${id}-${via[0]}`, x = r.find(y => y.paid_via === via), ex = (await db.one(`SELECT rid FROM other_income WHERE income_id = $1`, [iid]))[0];
    if (!x || !x.a) { if (ex) qs.push([`DELETE FROM other_income WHERE rid = $1`, [ex.rid]], DB.logChange('owner', 'other_income', iid, 'removed', '', '')); continue; }
    const what = `Stall sales${x.m ? ' · ' + x.m : ''} · ${x.q} brownie${x.q === 1 ? '' : 's'} (${via.toLowerCase()})`;
    if (ex) qs.push([`UPDATE other_income SET on_date = $2, what = $3, amount = $4, paid_via = $5 WHERE rid = $1`, [ex.rid, day, what, String(x.a), via]]);
    else qs.push([`INSERT INTO other_income (pos, on_date, what, amount, paid_via, income_id) VALUES ((SELECT COALESCE(MAX(pos), 3) + 1 FROM other_income), $1, $2, $3, $4, $5)`, [day, what, String(x.a), via, iid]], DB.logChange('owner', 'other_income', iid, 'created', '', 'From the market stall'));
  }
  if (qs.length) await db.many(qs);
}
async function stall(name, input) {
  const db = await DB.runner();
  const cur = async () => { const r = await db.one(`SELECT value FROM settings WHERE key = 'stall'`); try { const s = JSON.parse((r[0] || {}).value || 'null'); return s && s.on ? s : null; } catch (e) { return null; } };
  const stock = v => { const x = Math.round(Number(v)); return x > 0 && x <= 5000 ? x : 0; };
  if (name === 'stall_get') return stallState(db);
  if (name === 'stall_open') {
    const market = clean(input.market, 60) || 'Market stall', s0 = await cur();
    const st = s0 ? { ...s0, market, stock: stock(input.stock) } : { on: true, day: KHI_DAY(), market, stock: stock(input.stock), at: new Date().toISOString() };
    await DB.setting('stall', JSON.stringify(st)); await DB.setting('stall_last', market);
    if (s0 && s0.market !== market) { await db.one(`UPDATE stall_sales SET market = $2 WHERE day = $1`, [s0.day, market]); await stallBooks(db, s0.day); }
    return stallState(db);
  }
  if (name === 'stall_stock') { const s0 = await cur(); if (!s0) fail('not_open', 'The stall is closed'); await DB.setting('stall', JSON.stringify({ ...s0, stock: stock(input.stock) })); return stallState(db); }
  if (name === 'stall_sell') {
    const s0 = await cur(); if (!s0) fail('not_open', 'The stall is closed, so that sale was not saved');
    const ck = clean(input.ck, 40); if (!/^[a-z0-9]{8,40}$/i.test(ck)) fail('bad_request');
    const q = Math.round(Number(input.qty)); if (!(q >= 1 && q <= 30)) fail('bad_request', 'Pick between 1 and 30 brownies');
    const via = input.via === 'Online' ? 'Online' : 'Cash', at = new Date(Number(input.at) || Date.now());
    const when = isNaN(at) || Math.abs(at - Date.now()) > 3 * 864e5 ? new Date() : at;
    const have = await db.one(`SELECT rid FROM stall_sales WHERE sale_id = $1`, [ck]);
    if (!have[0]) await db.one(`INSERT INTO stall_sales (sale_id, sold_at, day, market, qty, amount, paid_via) VALUES ($1, $2, $3, $4, $5, $6, $7)`, [ck, when.toISOString(), s0.day, s0.market, q, stallPrice(q), via]);
    await stallBooks(db, s0.day); return stallState(db);
  }
  if (name === 'stall_undo') {
    const id = clean(input.id, 40); const r = await db.one(`DELETE FROM stall_sales WHERE sale_id = $1 RETURNING day`, [id]);
    if (r[0]) await stallBooks(db, r[0].day); return stallState(db);
  }
  /* editing: a sale's size or payment, a whole market day (its sales, its name, deleting it) and reopening a past day to add sales */
  if (name === 'stall_edit') {
    const id = clean(input.id, 40), q = Math.round(Number(input.qty)); if (!(q >= 1 && q <= 30)) fail('bad_request', 'Pick between 1 and 30 brownies');
    const via = input.via === 'Online' ? 'Online' : 'Cash';
    const r = await db.one(`UPDATE stall_sales SET qty = $2, amount = $3, paid_via = $4 WHERE sale_id = $1 RETURNING day`, [id, q, stallPrice(q), via]);
    if (!r[0]) fail('not_found', 'That sale is gone'); await stallBooks(db, r[0].day); return { ...(await stallState(db)), dayView: await stallDay(db, r[0].day) };
  }
  if (name === 'stall_day') return { ...(await stallState(db)), dayView: await stallDay(db, clean(input.day, 20)) };
  if (name === 'stall_day_name') {
    const day = clean(input.day, 20), market = clean(input.market, 60); if (!market) fail('bad_request', 'Add the market name');
    await db.one(`UPDATE stall_sales SET market = $2 WHERE day = $1`, [day, market]); const s0 = await cur(); if (s0 && s0.day === day) await DB.setting('stall', JSON.stringify({ ...s0, market }));
    await stallBooks(db, day); return { ...(await stallState(db)), dayView: await stallDay(db, day) };
  }
  if (name === 'stall_day_del') {
    const day = clean(input.day, 20); await db.one(`DELETE FROM stall_sales WHERE day = $1`, [day]); await stallBooks(db, day);
    const s0 = await cur(); if (s0 && s0.day === day) await DB.setting('stall', JSON.stringify({ ...s0, on: false })); return stallState(db);
  }
  if (name === 'stall_reopen') {
    const day = clean(input.day, 20); if (B.pD(day) == null) fail('bad_request'); if (await cur()) fail('busy', 'Close the open stall first');
    const m = (await db.one(`SELECT market FROM stall_sales WHERE day = $1 ORDER BY sold_at DESC LIMIT 1`, [day]))[0];
    await DB.setting('stall', JSON.stringify({ on: true, day, market: (m && m.market) || 'Market stall', stock: 0, at: new Date().toISOString() })); return stallState(db);
  }
  if (name === 'stall_close') { const s0 = await cur(); if (s0) await DB.setting('stall', JSON.stringify({ ...s0, on: false, closed: new Date().toISOString() })); return stallState(db); }
  fail('unknown_tool', 'Unknown tool ' + name);
}

/* ---------- public ---------- */
async function payInfo() {
  const db = await DB.runner(); const r = await db.one(`SELECT key, value FROM settings WHERE key IN ('pay_title', 'pay_details', 'pay_qr')`);
  const o = {}; r.forEach(x => o[x.key] = x.value);
  return { title: o.pay_title || '', details: o.pay_details || '', qr: o.pay_qr || '', on: !!(o.pay_details || o.pay_qr) };
}

const KHI_DAY = () => { const d = new Date(Date.now() + 5 * 3600e3); return `${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const digits = v => String(v || '').replace(/\D/g, '').replace(/^92/, '0').slice(-10);

/* an owner-made code ("Your codes"), checked for a customer */
async function codeCheck(raw) {
  const c = clean(raw, 30).toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (c.length < 3) return { ok: false, code: c, message: 'Type your code' };
  const db = await DB.runner();
  const r = (await db.one(`SELECT code, discount_pct, status FROM codes WHERE upper(trim(code)) = $1 AND source = 'Your code' AND status IN ('On', 'Off') AND COALESCE(order_id, '') = '' ORDER BY status = 'On' DESC LIMIT 1`, [c]))[0];
  if (!r) { await new Promise(x => setTimeout(x, 400)); return { ok: false, code: c, message: 'That code doesn\u2019t work. Check it for typos.' }; }
  const pct = Math.round(parseFloat(r.discount_pct) || 0);
  if (r.status !== 'On' || !(pct > 0 && pct <= 90)) return { ok: false, code: c, message: 'That code isn\u2019t active right now.' };
  return { ok: true, code: c, pct };
}

/* a customer's order from the website, saved straight into the orders table */
async function place(o) {
  const db = await DB.runner();
  const ck = clean(o.ck, 40); if (!/^[a-z0-9]{12,40}$/i.test(ck)) fail('bad_order', 'Please refresh the page and try again');
  const dup = await db.one(`SELECT order_id FROM orders WHERE client_key LIKE $1`, [ck + '|%']);
  if (dup[0]) return { ok: true, id: dup[0].order_id, again: true };
  const since = new Date(Date.now() - 3600e3).toISOString();
  const c = await db.one(`SELECT count(*)::int AS n FROM web_orders WHERE received LIKE '____-__-__T%' AND received >= $1`, [since]);
  if (c[0].n > 40) fail('rate_limited', 'Too many orders right now. Please message us on WhatsApp.');
  const qty = Math.round(Number(o.qty)), total = Math.round(Number(o.total)), feeIn = Math.round(Number(o.fee) || 0);
  if (!(qty >= 1 && qty <= 30)) fail('bad_order', 'Please pick between 1 and 30 brownies');
  if (/·\s*Boxes\s*$/.test(String(o.items || '')) && qty % 6) fail('bad_order', 'Boxes of 6 come in sixes. Pick 6, 12, 18, 24 or 30, or choose packets.');
  if (!(total >= 0 && total <= 100000)) fail('bad_order', 'Please check your total');
  const name = clean(o.name, 80), phone = clean(o.phone, 30);
  if (!name) fail('bad_order', 'Please add your name');
  if (digits(phone).length < 10) fail('bad_order', 'Please add your WhatsApp number');
  const ful = o.ful === 'Pick-up' ? 'Pick-up' : o.ful === 'Hand-over' ? 'Hand-over' : 'Delivery';
  let pin = '';
  if (Array.isArray(o.pin) && o.pin.length === 2) { const la = Number(o.pin[0]), ln = Number(o.pin[1]); if (isFinite(la) && isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180) pin = la.toFixed(5) + ',' + ln.toFixed(5); }
  let addr = clean(o.address, 300);
  if (ful === 'Delivery' && !addr && !pin) fail('bad_order', 'Please add your delivery address or drop a pin on the map.');
  if (ful === 'Delivery' && !addr && pin) addr = 'Pinned location: https://maps.google.com/?q=' + pin;
  const pay = o.pay === 'Online' ? 'Online' : 'Cash';
  let proof = null;
  if (o.proof) {
    const m = String(o.proof).match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) fail('bad_image', 'That payment screenshot could not be read');
    if (m[2].length > 2400000) fail('too_big', 'That screenshot is too big');
    proof = { mime: m[1], data: m[2] };
  }
  /* the delivery charge comes from the pin, worked out here too, so the total always matches */
  let feeNow = ful === 'Delivery' ? (pin ? feeIn : 200) : 0;
  if (ful === 'Delivery' && pin) { const f = await fee(+pin.split(',')[0], +pin.split(',')[1]).catch(() => null); if (f && f.checked) feeNow = f.fee; else feeNow = Math.max(200, feeIn); }
  const totalNow = ful === 'Delivery' ? Math.max(0, total - feeIn + feeNow) : total;
  const items = clean(o.items, 300), note = clean(o.note, 300), code = clean(o.code, 30).toUpperCase(), msg = clean(o.message, 2000), need = clean(o.needBy, 40);
  /* an owner code takes its % off the brownies (not delivery), checked here so the saved total is right */
  let disc = 0, cpct = 0;
  if (code && !/^BEAR/.test(code)) { const k = await codeCheck(code).catch(() => null); if (k && k.ok) { cpct = k.pct; disc = Math.round(Math.max(0, totalNow - (ful === 'Delivery' ? feeNow : 0)) * cpct / 100); } }
  const due = totalNow - disc;
  /* next order number and row, and the customer by WhatsApp number */
  const { D } = await DB.loadAll(false);
  const nums = [...(D.orders || []).map(x => x.order_id), ...(D.trash || []).map(x => x.what)].map(v => { const mm = String(v || '').match(/BOX-(\d+)/); return mm ? +mm[1] : 0; });
  const id = 'BOX-' + String(Math.max(0, ...nums) + 1).padStart(3, '0');
  const pos = Math.max(4, ...(D.orders || []).map(x => x.pos)) + 1;
  let cu = (D.customers || []).find(x => digits(x.phone) && digits(x.phone) === digits(phone)), qs = [];
  if (!cu) {
    const cn = (D.customers || []).map(x => { const mm = String(x.customer_id || '').match(/CUB-(\d+)/); return mm ? +mm[1] : 0; });
    cu = { customer_id: 'CUB-' + String(Math.max(0, ...cn) + 1).padStart(3, '0') };
    const cpos = Math.max(3, ...(D.customers || []).map(x => x.pos)) + 1;
    qs.push([`INSERT INTO customers (pos, customer_id, name, phone, notes) VALUES ($1, $2, $3, $4, 'Joined from the website')`, [cpos, cu.customer_id, name, phone]]);
  }
  const now = new Date().toISOString();
  const notes = ['Website order', items, note ? 'Note: ' + note : '', code ? (cpct ? `Code ${code} −PKR ${disc.toLocaleString('en-US')} (${cpct}% off)` : 'Code ' + code + (/^BEAR/.test(code) ? '' : ' (not valid, no discount)')) : ''].filter(Boolean).join(' · ');
  if (proof) qs.push([`INSERT INTO payment_proofs (order_id, mime, data) VALUES ($1, $2, $3)`, [id, proof.mime, proof.data]]);
  qs.push([`INSERT INTO orders (pos, order_id, ordered_on, recipient, brownies, amount_due, status, delivery_date, payment, notes, phone, customer_id, fulfilment, delivery_fee, address, paid_on, paid_via, source, pin, pay_choice, proof, web_new, client_key)
    VALUES ($1, $2, $3, $4, $5, $6, 'Pending', $7, 'Unpaid', $8, $9, $10, $11, $12, $13, '', '', 'Website', $14, $15, ${proof ? `(SELECT max(rid)::text FROM payment_proofs WHERE order_id = '${id}')` : "''"}, 'New', $16)`,
    [pos, id, KHI_DAY(), name, String(qty), String(due), need, notes, phone, cu.customer_id, ful, ful === 'Delivery' ? String(feeNow) : '', addr, pin, pay, ck + '|' + now]]);
  qs.push(DB.logChange('customer', 'orders', id, 'created', '', 'Placed on the website'));
  qs.push([`INSERT INTO web_orders (pos, received, via, name, phone, fulfilment, address, needed_by, total, message, logged) VALUES ((SELECT COALESCE(MAX(pos), 1) + 1 FROM web_orders), $1, 'Website', $2, $3, $4, $5, $6, $7, $8, 'TRUE')`,
    [now, name, phone, ful, addr, need, 'PKR ' + due.toLocaleString('en-US'), msg || notes]]);
  await db.many(qs);
  if (cpct) await db.many([[`INSERT INTO codes (pos, created, code, discount_pct, source, status, order_id, customer, discount_pkr, used_on, note) VALUES ((SELECT COALESCE(MAX(pos), 1) + 1 FROM codes), $1, $2, $3, 'Your code', 'Used', $4, $5, $6, $1, 'Taken off on the website')`, [khiNow(), code, String(cpct), id, name, String(disc)]]]).catch(e => console.error(e));
  return { ok: true, id, total: due, fee: feeNow, code: cpct ? code : '', pct: cpct, disc };
}

/* order tracking: only with the order number and the WhatsApp number it was placed with */
async function track(id, phone) {
  id = clean(id, 20).toUpperCase().replace(/\s/g, ''); if (/^\d+$/.test(id)) id = 'BOX-' + id.padStart(3, '0');
  if (!/^BOX-\d{1,5}$/.test(id) || digits(phone).length < 10) fail('bad_request', 'Please add your order number and WhatsApp number');
  const db = await DB.runner();
  const bad = await db.one(`SELECT value FROM settings WHERE key = 'track_bad'`); const tb = JSON.parse((bad[0] || {}).value || '{"n":0,"t":0}');
  if (tb.n > 40 && Date.now() - tb.t < 10 * 60e3) fail('rate_limited', 'Please try again in a few minutes');
  const r = await db.one(`SELECT order_id, phone, status, payment, delivery_date, ordered_on, fulfilment, brownies, amount_due, pay_choice, proof FROM orders WHERE order_id = $1`, [id]);
  const o = r[0];
  if (!o) {
    const t = await db.one(`SELECT data FROM trash WHERE what LIKE $1 ORDER BY rid DESC LIMIT 5`, [`Order ${id} ·%`]);
    for (const x of t) { let d; try { d = JSON.parse(x.data || '{}'); } catch (e) { continue; }
      if (d && d.cancel && Array.isArray(d.v) && d.v[0] === id && digits(d.v[9]) === digits(phone)) return { ok: true, id, cancelled: true, by: d.cancel.by || 'owner', status: 'Cancelled', reason: d.cancel.by === 'customer' ? '' : String(d.cancel.reason || '').slice(0, 300) }; }
  }
  if (!o || digits(o.phone) !== digits(phone)) { await DB.setting('track_bad', JSON.stringify({ n: (Date.now() - tb.t < 10 * 60e3 ? tb.n : 0) + 1, t: Date.now() })); fail('not_found', 'We could not find that order. Check the number and the WhatsApp number you used.'); }
  return { ok: true, id: o.order_id, status: o.status, paid: o.payment === 'Paid' || o.payment === 'Free', date: o.delivery_date, ful: o.fulfilment, qty: o.brownies, total: o.amount_due, pay: o.pay_choice, proof: !!o.proof, canCancel: o.status === 'Pending', keepPay: (o.payment === 'Paid' || o.pay_choice === 'Online') && keepsPay(o) };
}

/* the customer can cancel their own order until it is confirmed; it goes to the trash, so the owner can restore it */
const khiNow = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value])); return `${p.day} ${p.month} ${p.year} ${p.hour}:${p.minute}`; };
async function findMine(db, b) {
  if (b.ck) { const ck = clean(b.ck, 40); if (!/^[a-z0-9]{12,40}$/i.test(ck)) fail('bad_request'); return (await db.one(`SELECT * FROM orders WHERE client_key LIKE $1`, [ck + '|%']))[0]; }
  let id = clean(b.id, 20).toUpperCase().replace(/\s/g, ''); if (/^\d+$/.test(id)) id = 'BOX-' + id.padStart(3, '0');
  if (!/^BOX-\d{1,5}$/.test(id) || digits(b.phone).length < 10) fail('bad_request', 'Please add your order number and WhatsApp number');
  const o = (await db.one(`SELECT * FROM orders WHERE order_id = $1`, [id]))[0];
  return o && digits(o.phone) === digits(b.phone) ? o : null;
}
/* a paid order cancelled on its delivery day keeps the payment (the brownies are already baked), unless it was placed that same day */
const dayKey = v => { const t = B.pD(v); if (t == null) return ''; const d = new Date(t); return d.getUTCFullYear() + '-' + d.getUTCMonth() + '-' + d.getUTCDate(); };
const keepsPay = o => { const today = dayKey(KHI_DAY()); return !!today && dayKey(o.delivery_date) === today && dayKey(o.ordered_on) !== today; };
async function cancel(b) {
  const db = await DB.runner();
  const o = await findMine(db, typeof b === 'string' ? { ck: b } : b); if (!o) fail('not_found', 'We could not find that order');
  if (o.status !== 'Pending') fail('too_late', 'Your order is confirmed, so please message us on WhatsApp to change it');
  const paid = o.payment === 'Paid' || o.pay_choice === 'Online', kept = paid && keepsPay(o), refund = paid && !kept;
  const d = { k: 'order', stamp: Date.now(), row: o.pos, v: [o.order_id, o.ordered_on, o.recipient, o.brownies, o.amount_due, o.status, o.delivery_date, o.payment, o.notes, o.phone, o.customer_id, o.fulfilment, o.delivery_fee, o.address, o.paid_on, o.paid_via],
    x: [o.source, o.pin, o.pay_choice, o.proof, '', o.client_key], cancel: { reason: 'Cancelled by the customer', by: 'customer', at: new Date().toISOString() }, refund, kept, seen: false, log: null };
  const tp = (await db.one(`SELECT COALESCE(MAX(pos), 1) + 1 AS p FROM trash`))[0].p;
  await db.many([[`DELETE FROM orders WHERE rid = $1`, [o.rid]],
    [`INSERT INTO trash (pos, deleted_at, what, amount, data) VALUES ($1, $2, $3, $4, $5)`, [tp, khiNow(), `Order ${o.order_id} · ${o.recipient} · cancelled by the customer`, 'PKR ' + Number(o.amount_due || 0).toLocaleString('en-US'), JSON.stringify(d)]],
    [`DELETE FROM codes WHERE order_id = $1 AND status = 'Used' AND source = 'Your code'`, [o.order_id]],
    [`UPDATE codes SET status = 'Unused', order_id = '', customer = '', discount_pkr = '', used_on = '', note = $2 WHERE order_id = $1 AND status = 'Used'`, [o.order_id, `Freed when ${o.order_id} was cancelled`]],
    DB.logChange('customer', 'orders', o.order_id, 'removed', '', 'Cancelled by the customer')]);
  return { ok: true, id: o.order_id, refund, kept };
}
/* the orders placed from this device, by the keys it kept */
async function mine(cks) {
  const db = await DB.runner(); const out = [];
  for (const k of (Array.isArray(cks) ? cks : []).slice(0, 8)) {
    const ck = clean(k, 40); if (!/^[a-z0-9]{12,40}$/i.test(ck)) continue;
    const o = (await db.one(`SELECT order_id, status, payment, delivery_date, ordered_on, fulfilment, brownies, amount_due, pay_choice, proof FROM orders WHERE client_key LIKE $1`, [ck + '|%']))[0];
    if (o) { out.push({ ck, id: o.order_id, status: o.status, paid: o.payment === 'Paid' || o.payment === 'Free', date: o.delivery_date, ful: o.fulfilment, qty: o.brownies, total: o.amount_due, pay: o.pay_choice, proof: !!o.proof, canCancel: o.status === 'Pending', keepPay: (o.payment === 'Paid' || o.pay_choice === 'Online') && keepsPay(o) }); continue; }
    const t = (await db.one(`SELECT data FROM trash WHERE data LIKE $1 ORDER BY rid DESC LIMIT 1`, ['%"' + ck + '|%']))[0];
    if (t) { try { const d = JSON.parse(t.data); if (d.cancel) out.push({ ck, id: d.v[0], cancelled: true, by: d.cancel.by || 'owner', reason: d.cancel.by === 'customer' ? '' : String(d.cancel.reason || '').slice(0, 300), qty: d.v[3] }); } catch (e) { } }
  }
  return { ok: true, orders: out };
}

/* delivery charge by straight-line distance from the owner's home (the pick-up point) */
const TIERS = [[1.3, 0], [2, 100], [8, 200], [12, 300], [20, 500], [100, 1000], [1000, 10000]];
const feeFor = km => { for (const [d, f] of TIERS) if (km <= d) return f; return 20000; };
async function roadKm(a, b) {
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 3500);
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=false&alternatives=false`, { signal: c.signal });
    clearTimeout(t); const j = await r.json(); const d = j && j.code === 'Ok' && j.routes && j.routes[0] && j.routes[0].distance;
    return d > 0 ? d / 1000 : null;
  } catch (e) { return null; }
}
async function fee(lat, lng) {
  lat = Number(lat); lng = Number(lng);
  const db = await DB.runner(); const r = await db.one(`SELECT value FROM settings WHERE key = 'home'`);
  const home = r[0] ? r[0].value.split(',').map(Number) : null;
  if (!home || home.length !== 2 || !isFinite(home[0]) || !isFinite(home[1]) || !isFinite(lat) || !isFinite(lng)) return { free: false, fee: 200, checked: false };
  const R = 6371, t = x => x * Math.PI / 180, dl = t(lat - home[0]), dg = t(lng - home[1]);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(t(home[0])) * Math.cos(t(lat)) * Math.sin(dg / 2) ** 2;
  const straight = 2 * R * Math.asin(Math.sqrt(h));
  /* Dec 29: charge by the distance on the road, which is what a rider drives; the straight line is only the fallback */
  const road = await roadKm(home, [lat, lng]);
  const f = feeFor(road != null ? Math.max(road, straight) : straight * 1.35);
  return { free: f === 0, fee: f, checked: true };
}

async function order(o) {
  const msg = clean(o.message, 2000);
  if (!msg || msg.indexOf('Bearly Bakes') < 0) fail('bad_order', 'Empty order');
  const db = await DB.runner(), since = new Date(Date.now() - 3600e3).toISOString();
  const c = await db.one(`SELECT count(*)::int AS n FROM web_orders WHERE received LIKE '____-__-__T%' AND received >= $1`, [since]);
  if (c[0].n > 60) fail('rate_limited', 'Too many orders right now');
  const line = re => { const m = msg.match(re); return m ? m[1].trim() : ''; };
  const ful = /^Pick-up/m.test(msg) ? 'Pick-up' : /^Hand-over/m.test(msg) ? 'Hand-over' : 'Delivery';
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
