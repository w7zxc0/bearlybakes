/* Local copy of the site with a throwaway in-memory database and sample data. Owner password: "test". */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function start(port = 8787) {
  const DB = await import(ROOT + '/lib/db.js'); const api = (await import(ROOT + '/api/bb.js')).default;
  const pg = new PGlite(); const one = async (t, p = []) => (await pg.query(t, p)).rows;
  DB.useRunner({ one, many: async l => { const o = []; for (const [t, p] of l) o.push(await one(t, p || [])); return o; } });
  await DB.ensure();
  const salt = 'ab'; await DB.setting('owner_hash', salt + ':' + crypto.scryptSync('test', salt, 32).toString('hex'));
  const d = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const names = ['Aizah Ahmed', 'Sara Khan', 'Ali Raza', 'Hina Malik', 'Omar Shah', 'Zara Noor'];
  for (let i = 0; i < 6; i++) await one(`INSERT INTO customers(pos,customer_id,name,phone) VALUES($1,$2,$3,$4)`, [i + 1, 'C' + (i + 1), names[i], '0300' + i]);
  for (let i = 0; i < 14; i++) { const q = [6, 12, 3, 6][i % 4]; await one(`INSERT INTO orders(pos,order_id,ordered_on,recipient,brownies,amount_due,status,delivery_date,payment,customer_id,fulfilment,paid_on,paid_via) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`, [i + 1, 'BOX-' + (100 + i), d(30 - 2 * i), names[i % 6], String(q), String(q * 200), i > 11 ? 'Confirmed' : 'Delivered', d(29 - 2 * i), i % 5 == 0 ? 'Unpaid' : 'Paid', 'C' + (i % 6 + 1), 'Delivery', i % 5 == 0 ? '' : d(29 - 2 * i), 'Cash']); }
  for (let i = 0; i < 5; i++) await one(`INSERT INTO purchases(pos,bought_on,item,category,qty,total,paid_via,purchase_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`, [i + 1, d(25 - i * 4), 'Flour', 'Ingredients', '1', '800', 'Cash', 'P' + i]);
  await one(`INSERT INTO loans(pos,on_date,lender,kind,amount,paid_via,loan_id) VALUES(1,$1,'Family','Loan','22500','Cash','L1')`, [d(35)]);
  const MT = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
  const srv = http.createServer(async (req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u.startsWith('/api/')) { const r = { status: c => ({ json: o => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); } }), setHeader: () => {} }; return api(req, r); }
    const f = path.join(ROOT, u === '/' ? 'index.html' : u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(ok => srv.listen(port, ok)); return srv;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { await start(+process.argv[2] || 8787); console.log('Local site on http://localhost:' + (+process.argv[2] || 8787) + ' (owner password: test)'); }
