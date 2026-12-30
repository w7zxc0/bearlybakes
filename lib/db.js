/* Postgres access. On Vercel this is Neon (DATABASE_URL); tests pass their own runner. */
import { TABLES } from './book.js';

export const SCHEMA = [
  ...Object.entries(TABLES).map(([t, s]) => `CREATE TABLE IF NOT EXISTS ${t} (rid serial PRIMARY KEY, pos integer NOT NULL, ${Object.values(s.cols).map(c => `${c} text NOT NULL DEFAULT ''`).join(', ')})`),
  `CREATE TABLE IF NOT EXISTS site_activity (rid serial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), event text NOT NULL, detail text NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS site_activity_at ON site_activity (at)`,
  ...['source', 'pin', 'pay_choice', 'proof', 'web_new', 'client_key'].map(c => `ALTER TABLE orders ADD COLUMN IF NOT EXISTS ${c} text NOT NULL DEFAULT ''`),
  `CREATE TABLE IF NOT EXISTS change_log (rid serial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), who text NOT NULL DEFAULT '', tbl text NOT NULL DEFAULT '', record text NOT NULL DEFAULT '', field text NOT NULL DEFAULT '', before text NOT NULL DEFAULT '', after text NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS change_log_record ON change_log (record, at)`,
  `CREATE TABLE IF NOT EXISTS stall_sales (rid serial PRIMARY KEY, sale_id text NOT NULL DEFAULT '', sold_at timestamptz NOT NULL DEFAULT now(), day text NOT NULL DEFAULT '', market text NOT NULL DEFAULT '', qty integer NOT NULL DEFAULT 0, amount integer NOT NULL DEFAULT 0, paid_via text NOT NULL DEFAULT '')`,
  `CREATE UNIQUE INDEX IF NOT EXISTS stall_sales_id ON stall_sales (sale_id)`,
  `CREATE TABLE IF NOT EXISTS payment_proofs (rid serial PRIMARY KEY, order_id text NOT NULL DEFAULT '', mime text NOT NULL DEFAULT '', data text NOT NULL, at timestamptz NOT NULL DEFAULT now())`
];

let neonSql = null;
async function neonRunner() {
  if (!neonSql) {
    const { neon } = await import('@neondatabase/serverless');
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
    if (!url) throw Object.assign(new Error('Database not connected'), { code: 'not_set_up' });
    neonSql = neon(url);
  }
  const sql = neonSql;
  return {
    one: (text, params = []) => sql.query(text, params),
    many: (list) => list.length ? sql.transaction(list.map(([t, p]) => sql.query(t, p || []))) : Promise.resolve([])
  };
}
let RUN = null;
export function useRunner(r) { RUN = r; }
export async function runner() { return RUN || neonRunner(); }

let ready = false;
export async function ensure() { if (ready) return; const db = await runner(); await db.many(SCHEMA.map(t => [t])); ready = true; }

const TNAMES = Object.keys(TABLES);
export async function loadAll(withActivity) {
  const db = await runner();
  const qs = TNAMES.map(t => [`SELECT * FROM ${t} ORDER BY pos, rid`]);
  qs.push([`SELECT key, value FROM settings`]);
  if (withActivity) qs.push([`SELECT at, event, detail FROM site_activity ORDER BY at, rid`]);
  const res = await db.many(qs);
  const D = {}; TNAMES.forEach((t, i) => D[t] = res[i].map(r => ({ ...r })));
  const S = {}; res[TNAMES.length].forEach(r => S[r.key] = r.value);
  if (withActivity) D.site_activity = res[TNAMES.length + 1].map(r => ({ at: r.at instanceof Date ? r.at.toISOString() : String(r.at), event: r.event, detail: r.detail }));
  return { D, S };
}

/* every change to these is also written to change_log: when, which record, what it was and what it became */
const LOG = { orders: ['order_id', ['recipient', 'brownies', 'amount_due', 'status', 'delivery_date', 'payment', 'notes', 'phone', 'customer_id', 'fulfilment', 'delivery_fee', 'address', 'paid_on', 'paid_via', 'web_new']],
  customers: ['customer_id', ['name', 'phone', 'notes']], purchases: ['purchase_id', null], loans: ['loan_id', null], other_income: ['income_id', null], transfers: ['transfer_id', null], codes: ['code', ['discount_pct', 'status', 'order_id', 'customer', 'note']] };
const logQ = (who, t, rec, f, a, b) => [`INSERT INTO change_log (who, tbl, record, field, before, after) VALUES ($1, $2, $3, $4, $5, $6)`, [who, t, String(rec || ''), f, String(a ?? '').slice(0, 500), String(b ?? '').slice(0, 500)]];
export const logChange = logQ;

/* write back what changed between two copies of the tables, in one transaction */
export function diff(before, after, who = 'owner') {
  const out = [];
  for (const t of TNAMES) {
    const lg = LOG[t], keyOf = r => lg ? (r[lg[0]] || (t === 'purchases' ? r.item : '') || 'row ' + r.rid) : '', fields = lg ? (lg[1] || Object.values(TABLES[t].cols)) : [];
    const cols = Object.values(TABLES[t].cols), old = new Map((before[t] || []).map(r => [r.rid, r])), seen = new Set();
    for (const r of after[t] || []) {
      if (r.rid == null) { out.push([`INSERT INTO ${t} (pos, ${cols.join(', ')}) VALUES (${['$1', ...cols.map((_, i) => '$' + (i + 2))].join(', ')})`, [r.pos, ...cols.map(c => String(r[c] ?? ''))]]); if (lg) out.push(logQ(who, t, keyOf(r), 'created', '', '')); continue; }
      seen.add(r.rid); const o = old.get(r.rid); if (!o) continue;
      const ch = ['pos', ...cols].filter(c => String(o[c] ?? '') !== String(r[c] ?? ''));
      if (lg) for (const c of ch) if (fields.includes(c)) out.push(logQ(who, t, keyOf(r), c, o[c], r[c]));
      if (ch.length) out.push([`UPDATE ${t} SET ${ch.map((c, i) => `${c} = $${i + 2}`).join(', ')} WHERE rid = $1`, [r.rid, ...ch.map(c => c === 'pos' ? r.pos : String(r[c] ?? ''))]]);
    }
    const gone = [...old.keys()].filter(k => !seen.has(k)); if (gone.length) { out.push([`DELETE FROM ${t} WHERE rid = ANY($1::int[])`, [gone]]); if (lg) for (const k of gone) out.push(logQ(who, t, keyOf(old.get(k)), 'removed', '', '')); }
  }
  return out;
}
export async function save(list) { if (!list.length) return; const db = await runner(); await db.many(list); }
export async function setting(key, value) { const db = await runner(); await db.one(`INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [key, String(value)]); }
