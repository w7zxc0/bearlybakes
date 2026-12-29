/* Bearly Bakes data model on Postgres (Neon).
   Each kind of record has its own table with named columns. The website still speaks in
   sheet-style ranges ("'Order Tracker'!H25"), so this file maps those ranges onto the tables
   and works out every figure the old sheet used to calculate (paid, balance, profit,
   customer totals, costing, the cash book, the summary and the loan totals). */

export const L = s => s.charCodeAt(0) - 64; /* 'A' -> 1 */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* tables: name -> { tab, first, cols: { letter: column } } */
export const TABLES = {
  orders: { tab: 'Order Tracker', first: 5, cols: { A: 'order_id', B: 'ordered_on', C: 'recipient', D: 'brownies', E: 'amount_due', H: 'status', I: 'delivery_date', J: 'payment', L: 'notes', M: 'phone', N: 'customer_id', O: 'fulfilment', P: 'delivery_fee', Q: 'address', R: 'paid_on', S: 'paid_via', T: 'source', U: 'pin', V: 'pay_choice', W: 'proof', X: 'web_new', Y: 'client_key' } },
  customers: { tab: 'Customers', first: 4, cols: { A: 'customer_id', B: 'name', C: 'phone', D: 'notes' } },
  purchases: { tab: 'Spending', first: 4, cols: { A: 'bought_on', B: 'item', C: 'category', D: 'qty', E: 'pack', F: 'unit_price', G: 'total', H: 'paid_via', I: 'purchase_id', J: 'funded_by' } },
  loans: { tab: 'Loans', first: 13, cols: { A: 'on_date', B: 'lender', C: 'kind', D: 'note', E: 'amount', F: 'paid_via', G: 'loan_id' } },
  other_income: { tab: 'Other income', first: 4, cols: { A: 'on_date', B: 'what', C: 'amount', D: 'paid_via', E: 'income_id' } },
  transfers: { tab: 'Transfers', first: 2, cols: { A: 'on_date', B: 'amount', C: 'direction', D: 'note', E: 'transfer_id' } },
  codes: { tab: 'Game Codes', first: 2, cols: { A: 'created', B: 'code', C: 'discount_pct', D: 'source', E: 'status', F: 'order_id', G: 'customer', H: 'discount_pkr', I: 'used_on', J: 'note' } },
  old_codes: { tab: 'Old codes backup', first: 2, cols: { A: 'created', B: 'code', C: 'discount_pct', D: 'source', E: 'status', F: 'order_id', G: 'customer', H: 'discount_pkr', I: 'used_on', J: 'note' } },
  trash: { tab: 'Trash', first: 2, cols: { A: 'deleted_at', B: 'what', C: 'amount', D: 'data' } },
  old_ledger: { tab: 'Transaction Log', first: 8, cols: { A: 'on_date', B: 'particulars', C: 'account', D: 'dr', E: 'cr', H: 'tx_id' } },
  web_orders: { tab: 'Website Orders', first: 2, cols: { A: 'received', B: 'via', C: 'name', D: 'phone', E: 'fulfilment', F: 'address', G: 'needed_by', H: 'total', I: 'message', J: 'logged' } },
  menu_prices: { tab: 'Costing', first: 4, last: 6, cols: { A: 'item', B: 'qty_sold', D: 'price' } },
  recipe: { tab: 'Costing', first: 10, last: 22, cols: { A: 'item', B: 'material', C: 'measure', D: 'qty_per_batch', H: 'used_for' } },
  materials: { tab: 'Costing', first: 26, last: 60, cols: { A: 'name', B: 'kind', C: 'pack_size', D: 'unit', E: 'pack_price', H: 'notes' } }
};
export const SHEET_IDS = { 0: 'Order Tracker', 888201: 'Customers', 209518000: 'Transaction Log', 888001: 'Trash', 888002: 'Game Codes', 888402: 'Spending', 888403: 'Loans', 888404: 'Other income', 888501: 'Website Orders', 888601: 'Site Activity', 1249732213: 'Costing', 888401: 'Summary', 888405: 'Cash Book', 945667333: 'Old codes backup' };
export const ACTIVITY = { tab: 'Site Activity', first: 2 };

export function tablesFor(tab) { return Object.keys(TABLES).filter(t => TABLES[t].tab === tab && (true)); }
export function tableAt(tab, row) {
  for (const t of Object.keys(TABLES)) { const s = TABLES[t]; if (s.tab === tab && row >= s.first && (!s.last || row <= s.last)) return t; }
  return null;
}

/* ---------- numbers, dates, formats ---------- */
const isNum = v => /^\s*-?[\d,]*\.?\d+\s*$/.test(String(v ?? ''));
export const n = v => { const x = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isNaN(x) ? 0 : x; };
const commas = (x, dp) => x.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const money = v => (v === '' || v == null) ? '' : isNum(v) || typeof v === 'number' ? commas(Math.round(n(v)), 0) : String(v);
const money2 = v => { if (v === '' || v == null) return ''; if (!(isNum(v) || typeof v === 'number')) return String(v); const x = Math.round(n(v) * 100) / 100; return x.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
const dash = x => Math.round(x) === 0 ? '–' : commas(Math.round(x), 0);
const dp2 = v => (v === '' || v == null) ? '' : typeof v === 'number' || isNum(v) ? commas(n(v), 2) : String(v);
const plain = v => (v === '' || v == null) ? '' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);
export function pD(s) {
  s = String(s || '').trim(); if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  m = s.match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})(?:[ ,]+(\d{1,2}):(\d{2})\s*(am|pm)?)?/i);
  if (!m) return null;
  const mi = MON.findIndex(x => x.toLowerCase() === m[2].toLowerCase()); if (mi < 0) return null;
  let h = +(m[4] || 0); if (m[6]) { h = h % 12; if (/pm/i.test(m[6])) h += 12; }
  return Date.UTC(+m[3], mi, +m[1], h, +(m[5] || 0));
}
const dTxt = t => { if (t == null) return ''; const d = new Date(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const KHI = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
export const stamp = v => { const s = String(v || ''); if (/^\d{4}-\d{2}-\d{2}T/.test(s)) { const d = new Date(s); if (!isNaN(d)) return KHI.format(d).replace(/\bam\b|\bpm\b/gi, x => x.toLowerCase()); } return s; };

/* ---------- the calculated figures ---------- */
function evalAmount(v, sp) {
  const s = String(v ?? '').trim(); if (!s.startsWith('=')) return n(s);
  let e = s.slice(1)
    .replace(/SUMIF\(\s*Spending!J\d+:J\d*\s*,\s*"([^"]*)"\s*,\s*Spending!G\d+:G\d*\s*\)/gi, (_, c) => String(sp.filter(r => String(r.funded_by || '').trim().toLowerCase() === c.toLowerCase()).reduce((a, r) => a + n(r.total), 0)))
    .replace(/SUM\(\s*Spending!G\d+:G\d*\s*\)/gi, () => String(sp.reduce((a, r) => a + n(r.total), 0)));
  if (!/^[\d.\s+\-]+$/.test(e)) return 0;
  let tot = 0; (e.replace(/\s/g, '').match(/[+\-]?[\d.]+/g) || []).forEach(t => tot += parseFloat(t)); return tot;
}

export function compute(D) {
  const C = {};
  const by = (t) => (D[t] || []).slice().sort((a, b) => a.pos - b.pos);
  /* costing */
  const mats = by('materials'), rec = by('recipe'), menu = by('menu_prices');
  const matOf = name => mats.find(m => String(m.name || '').trim().toLowerCase() === String(name || '').trim().toLowerCase());
  C.mat = mats.map(m => { const pack = n(m.pack_size), used = rec.filter(r => String(r.material || '').trim().toLowerCase() === String(m.name || '').trim().toLowerCase()).reduce((a, r) => a + n(r.qty_per_batch), 0);
    return { ...m, unitCost: m.name ? (pack ? n(m.pack_price) / pack : null) : '', per: m.name ? (used && pack ? Math.round(pack / used * 10) / 10 : '') : '' }; });
  const cm = name => C.mat.find(m => String(m.name || '').trim().toLowerCase() === String(name || '').trim().toLowerCase());
  C.rec = rec.map(r => { const m = r.material ? cm(r.material) : null; return { ...r, unit: r.material ? (m ? m.unit : '#N/A') : '', uc: r.material ? (m ? m.unitCost : '#N/A') : '', line: r.material ? (m && typeof m.unitCost === 'number' ? n(r.qty_per_batch) * m.unitCost : '#N/A') : '' }; });
  const sumLine = (item, notH) => C.rec.filter(r => r.item === item && String(r.used_for || '') !== notH).reduce((a, r) => a + (typeof r.line === 'number' ? r.line : 0), 0);
  C.menu = menu.map(m => { if (!m.item) return { ...m, cost: '', profit: '' }; const q = n(m.qty_sold); const cost = q === 1 ? sumLine(m.item, 'Batch') / 6 : sumLine(m.item, 'Single') * q / 6; return { ...m, cost, profit: m.price === '' || m.price == null ? '' : n(m.price) - cost }; });
  const m5 = C.menu.find(m => m.pos === 5); C.per = m5 && n(m5.qty_sold) ? n(m5.cost) / n(m5.qty_sold) : 0;
  /* old ledger, for "paid on" */
  const tl = by('old_ledger');
  /* orders */
  C.o = by('orders').map(o => {
    if (!String(o.order_id || '').trim()) return { ...o, F: '', G: '', K: '', Rv: o.paid_on || '' };
    const F = o.payment === 'Paid' ? n(o.amount_due) : 0, G = n(o.amount_due) - F, K = n(o.amount_due) - n(o.brownies) * C.per;
    let Rv = o.paid_on || '';
    if (!Rv && F > 0) { const hit = tl.find(x => String(x.particulars || '').startsWith(String(o.order_id) + ' ')); Rv = hit ? hit.on_date : (o.delivery_date || ''); }
    return { ...o, F, G, K, Rv };
  });
  const live = C.o.filter(o => String(o.order_id || '').trim());
  C.ot3 = { A: live.length, D: live.reduce((a, o) => a + n(o.brownies), 0), E: live.reduce((a, o) => a + n(o.amount_due), 0), F: live.reduce((a, o) => a + n(o.F), 0), G: live.reduce((a, o) => a + n(o.G), 0),
    I: live.filter(o => o.status !== 'Delivered').length, J: live.filter(o => n(o.G) > 0).length, K: live.filter(o => o.payment !== 'Unpaid').reduce((a, o) => a + n(o.K), 0) };
  /* customers */
  C.cu = by('customers').map(c => { const id = String(c.customer_id || ''); if (!id) return { ...c, s: null };
    const mine = C.o.filter(o => String(o.customer_id || '') === id); const ds = mine.map(o => pD(o.ordered_on)).filter(x => x != null);
    return { ...c, s: { first: ds.length ? dTxt(Math.min(...ds)) : '', last: ds.length ? dTxt(Math.max(...ds)) : '', count: mine.length, qty: mine.reduce((a, o) => a + n(o.brownies), 0), ordered: mine.reduce((a, o) => a + n(o.amount_due), 0), owes: mine.filter(o => o.payment === 'Unpaid').reduce((a, o) => a + n(o.G), 0) } }; });
  /* loans */
  const sp = by('purchases'), inc = by('other_income');
  C.ln = by('loans').map(l => ({ ...l, amt: evalAmount(l.amount, sp) }));
  const lenders = [...new Set(C.ln.map(l => String(l.lender || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })).slice(0, 6);
  C.lsum = lenders.map(nm => { const lent = C.ln.filter(l => l.lender === nm && l.kind === 'Lent').reduce((a, l) => a + l.amt, 0), rep = C.ln.filter(l => l.lender === nm && l.kind === 'Repaid').reduce((a, l) => a + l.amt, 0); return [nm, lent, rep, lent - rep]; });
  C.ltot = [C.lsum.reduce((a, x) => a + x[1], 0), C.lsum.reduce((a, x) => a + x[2], 0), C.lsum.reduce((a, x) => a + x[3], 0)];
  /* cash book: order payments, other income, loans and spending, oldest first, with a running balance */
  const rows = [];
  C.o.forEach(o => { if (n(o.F) > 0) rows.push([o.Rv, `${o.order_id} ${o.recipient || ''}`, 'Order payment', n(o.F), 0, o.paid_via || '', o.order_id || '']); });
  inc.forEach(r => { if (r.on_date) rows.push([r.on_date, r.what || '', 'Other income', n(r.amount), 0, r.paid_via || '', r.income_id || '']); });
  C.ln.forEach(l => { if (l.on_date) { const rp = l.kind === 'Repaid'; rows.push([l.on_date, (l.lender || '') + (l.note ? ' · ' + l.note : ''), rp ? 'Loan repaid' : 'Loan received', rp ? 0 : l.amt, rp ? l.amt : 0, l.paid_via || '', l.loan_id || '']); } });
  sp.forEach(r => { if (r.bought_on) rows.push([r.bought_on, r.item || '', 'Spending · ' + (r.category || ''), 0, n(r.total), r.paid_via || '', r.purchase_id || '']); });
  /* money moved between cash and online: no change to the total, only to where it is kept */
  const tr = by('transfers'); let moved = 0;
  tr.forEach(t => { const a = n(t.amount); if (!a) return; const toCash = /→\s*Cash$/.test(String(t.direction || '')); moved += toCash ? a : -a; if (t.on_date) rows.push([t.on_date, `Moved PKR ${a.toLocaleString('en-US')} ${toCash ? 'from online to cash' : 'from cash to online'}${t.note ? ' · ' + t.note : ''}`, 'Transfer', 0, 0, t.direction || '', t.transfer_id || '']); });
  const cb = rows.filter(r => String(r[0] || '') !== '').map((r, i) => ({ r, i, t: pD(r[0]) }));
  cb.sort((a, b) => (a.t == null) - (b.t == null) || (a.t ?? 0) - (b.t ?? 0) || a.i - b.i);
  let bal = 0; C.cb = cb.map(x => { bal += x.r[3] - x.r[4]; return [...x.r, bal]; });
  const sumIf = (col, f) => C.cb.filter(f).reduce((a, r) => a + r[col], 0);
  const cash = sumIf(3, () => 1) - sumIf(4, () => 1), kc = sumIf(3, r => r[5] === 'Cash') - sumIf(4, r => r[5] === 'Cash'), ko = sumIf(3, r => r[5] === 'Online') - sumIf(4, r => r[5] === 'Online') - moved;
  const kcT = kc + moved;
  const pays = sumIf(3, r => r[2] === 'Order payment'), oi = inc.reduce((a, r) => a + n(r.amount), 0), spent = sp.reduce((a, r) => a + n(r.total), 0);
  C.sum = { cash, kc: kcT, ko, notset: cash - kcT - ko, collect: C.ot3.G, pays, oi, earned: pays + oi, spent, profit: pays + oi - spent, lent: C.ltot[0], repaid: C.ltot[1], owed: C.ltot[2] };
  return C;
}

/* ---------- a tab as rows of display values ---------- */
export function grid(tab, D, C, H) {
  const G = []; const set = (r, c, v) => { (G[r] = G[r] || [])[c - 1] = v == null ? '' : v; };
  const head = (H && H[tab]) || {}; Object.keys(head).forEach(r => (head[r] || []).forEach((v, i) => set(+r, i + 1, v)));
  const put = (t, fmt) => { const s = TABLES[t]; (D[t] || []).forEach(o => { if (o.pos < s.first || (s.last && o.pos > s.last)) return; Object.entries(s.cols).forEach(([c, k]) => set(o.pos, L(c), fmt && fmt[c] ? fmt[c](o[k]) : (o[k] ?? ''))); }); };
  if (tab === 'Order Tracker') {
    const f = { D: plain, E: money, P: money };
    C.o.forEach(o => { const s = TABLES.orders; Object.entries(s.cols).forEach(([c, k]) => set(o.pos, L(c), f[c] ? f[c](o[k]) : (o[k] ?? ''))); set(o.pos, L('F'), money(o.F)); set(o.pos, L('G'), money(o.G)); set(o.pos, L('K'), money(o.K)); set(o.pos, L('R'), o.Rv || ''); });
    const t = C.ot3; [['A', t.A], ['D', t.D], ['E', money(t.E)], ['F', money(t.F)], ['G', money(t.G)], ['I', t.I], ['J', t.J], ['K', money(t.K)]].forEach(([c, v]) => set(3, L(c), String(v)));
  } else if (tab === 'Customers') {
    C.cu.forEach(c => { set(c.pos, 1, c.customer_id || ''); set(c.pos, 2, c.name || ''); set(c.pos, 3, c.phone || ''); set(c.pos, 4, c.notes || '');
      if (c.s) { set(c.pos, 5, c.s.first); set(c.pos, 6, c.s.last); set(c.pos, 7, String(c.s.count)); set(c.pos, 8, plain(c.s.qty)); set(c.pos, 9, money(c.s.ordered)); set(c.pos, 10, money(c.s.owes)); } });
  } else if (tab === 'Spending') put('purchases', { D: plain, F: money2, G: money2 });
  else if (tab === 'Other income') put('other_income', { C: money });
  else if (tab === 'Game Codes') put('codes');
  else if (tab === 'Old codes backup') put('old_codes');
  else if (tab === 'Trash') put('trash');
  else if (tab === 'Website Orders') (D.web_orders || []).forEach(o => { const s = TABLES.web_orders; Object.entries(s.cols).forEach(([c, k]) => set(o.pos, L(c), c === 'A' ? stamp(o[k]) : (o[k] ?? ''))); });
  else if (tab === 'Site Activity') (D.site_activity || []).forEach((a, i) => { set(i + 2, 1, stamp(a.at)); set(i + 2, 2, a.event || ''); set(i + 2, 3, a.detail || ''); });
  else if (tab === 'Transaction Log') {
    let d = 0, cr = 0; const tl = (D.old_ledger || []).slice().sort((a, b) => a.pos - b.pos);
    tl.forEach(x => { set(x.pos, 1, x.on_date || ''); set(x.pos, 2, x.particulars || ''); set(x.pos, 3, x.account || ''); set(x.pos, 4, money(x.dr)); set(x.pos, 5, money(x.cr)); set(x.pos, 8, x.tx_id || '');
      if (x.dr !== '' && x.dr != null || x.cr !== '' && x.cr != null) { d += n(x.dr); cr += n(x.cr); set(x.pos, 6, money(Math.abs(d - cr))); set(x.pos, 7, d - cr >= 0 ? 'Dr' : 'Cr'); } });
  } else if (tab === 'Loans') {
    put('loans'); (D.loans || []).forEach(l => { const c = C.ln.find(x => x.rid === l.rid && x.pos === l.pos); set(l.pos, 5, money(c ? c.amt : l.amount)); });
    C.lsum.forEach((x, i) => { set(4 + i, 1, x[0]); set(4 + i, 2, dash(x[1])); set(4 + i, 3, dash(x[2])); set(4 + i, 4, dash(x[3])); });
    set(10, 1, 'Total'); set(10, 2, dash(C.ltot[0])); set(10, 3, dash(C.ltot[1])); set(10, 4, dash(C.ltot[2]));
  } else if (tab === 'Costing') {
    C.menu.forEach(m => { set(m.pos, 1, m.item || ''); set(m.pos, 2, plain(m.qty_sold)); set(m.pos, 3, m.item ? dp2(m.cost) : ''); set(m.pos, 4, dp2(m.price)); set(m.pos, 5, m.item ? dp2(m.profit) : ''); });
    C.rec.forEach(r => { set(r.pos, 1, r.item || ''); set(r.pos, 2, r.material || ''); set(r.pos, 3, r.measure || ''); set(r.pos, 4, plain(r.qty_per_batch)); set(r.pos, 5, r.unit ?? ''); set(r.pos, 6, dp2(r.uc)); set(r.pos, 7, dp2(r.line)); set(r.pos, 8, r.used_for || ''); });
    C.mat.forEach(m => { set(m.pos, 1, m.name || ''); set(m.pos, 2, m.kind || ''); set(m.pos, 3, plain(m.pack_size)); set(m.pos, 4, m.unit || ''); set(m.pos, 5, dp2(m.pack_price)); set(m.pos, 6, m.unitCost === null ? '#DIV/0!' : dp2(m.unitCost)); set(m.pos, 7, plain(m.per)); set(m.pos, 8, m.notes || ''); });
  } else if (tab === 'Cash Book') {
    C.cb.forEach((r, i) => [r[0], r[1], r[2], r[3] ? money(r[3]) : '', r[4] ? money(r[4]) : '', r[5], r[6], money(r[7])].forEach((v, j) => set(4 + i, j + 1, v)));
  } else if (tab === 'Summary') {
    const s = C.sum, rows = [['Money now', 'PKR'], ['Cash on hand', dash(s.cash)], ['   kept as cash', dash(s.kc)], ['   kept online', dash(s.ko)], ['   paid-via not set yet', dash(s.notset)], ['Still to collect from orders', dash(s.collect)], [],
      ['Profit', 'PKR'], ['Order payments received', dash(s.pays)], ['Other income (popups, events)', dash(s.oi)], ['Total earned', dash(s.earned)], ['Total spent', dash(s.spent)], ['Profit so far', dash(s.profit)], [],
      ['Loans', 'PKR'], ['Lent to the business', dash(s.lent)], ['Paid back', dash(s.repaid)], ['Still owed', dash(s.owed)]];
    rows.forEach((r, i) => r.forEach((v, j) => set(4 + i, j + 1, v)));
  }
  return G;
}

/* ---------- ranges ---------- */
export function parseRange(a1) {
  const m = String(a1).match(/^\s*(?:'((?:[^']|'')+)'|([^!]+))!\s*([A-Z]+)?(\d+)?(:([A-Z]+)?(\d+)?)?\s*$/i);
  if (!m) throw Object.assign(new Error('Bad range ' + a1), { code: 'bad_range' });
  const tab = (m[1] || m[2]).replace(/''/g, "'").trim();
  const col = s => s ? s.toUpperCase().split('').reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) : null;
  const c1 = col(m[3]) || 1, r1 = m[4] ? +m[4] : 1;
  let c2, r2;
  if (!m[5]) { c2 = m[3] ? c1 : 200; r2 = m[4] ? r1 : 1e6; } else { c2 = m[6] ? col(m[6]) : 200; r2 = m[7] ? +m[7] : 1e6; }
  return { tab, c1, r1, c2, r2 };
}
export function slice(G, R) {
  const out = []; const last = Math.min(R.r2, G.length - 1);
  for (let r = R.r1; r <= last; r++) { const row = G[r] || []; const v = []; for (let c = R.c1; c <= R.c2; c++) v.push(row[c - 1] == null ? '' : String(row[c - 1])); while (v.length && v[v.length - 1] === '') v.pop(); out.push(v); }
  while (out.length && !out[out.length - 1].length) out.pop();
  return out;
}

/* ---------- writes ---------- */
const cell = v => { if (v == null) return ''; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; let s = String(v); if (s.startsWith("'")) s = s.slice(1); return s; };
export function setCells(D, tab, r0, c0, values) {
  (values || []).forEach((row, i) => (row || []).forEach((v, j) => {
    const r = r0 + i, c = c0 + j, t = tableAt(tab, r); if (!t) return;
    const k = TABLES[t].cols[String.fromCharCode(64 + c)]; if (!k) return;
    const s = cell(v); if (k === 'amount' && t === 'loans' && s.startsWith('=')) { /* keep loan formulas */ } else if (s.startsWith('=')) return;
    const L0 = D[t] = D[t] || []; let o = L0.find(x => x.pos === r);
    if (!o) { if (s === '') return; o = { rid: null, pos: r }; Object.values(TABLES[t].cols).forEach(x => o[x] = ''); L0.push(o); }
    o[k] = s;
  }));
}
export function shiftRows(D, tab, startRow, count) { /* count>0 insert, <0 delete */
  Object.keys(TABLES).filter(t => TABLES[t].tab === tab).forEach(t => {
    if (count < 0) D[t] = (D[t] || []).filter(o => !(o.pos >= startRow && o.pos < startRow - count));
    (D[t] || []).forEach(o => { if (count > 0 ? o.pos >= startRow : o.pos >= startRow - count) o.pos += count; });
  });
}
export function applyRequests(D, reqs) {
  for (const q of reqs || []) {
    const k = Object.keys(q)[0], b = q[k];
    if (k === 'insertRange' || k === 'deleteRange' || k === 'insertDimension' || k === 'deleteDimension') {
      const rg = b.range || {}, tab = SHEET_IDS[rg.sheetId]; if (!tab) continue;
      if (b.dimension && b.dimension !== 'ROWS' && k.endsWith('Dimension')) continue;
      if (b.shiftDimension && b.shiftDimension !== 'ROWS') continue;
      const s = (rg.startRowIndex ?? rg.startIndex ?? 0) + 1, cnt = (rg.endRowIndex ?? rg.endIndex ?? s) - (s - 1);
      shiftRows(D, tab, s, k.startsWith('insert') ? cnt : -cnt);
    } else if (k === 'updateCells') {
      const st = b.start || {}, tab = SHEET_IDS[st.sheetId]; if (!tab) continue;
      const vals = (b.rows || []).map(r => (r.values || []).map(v => { const u = v.userEnteredValue || {}; return 'stringValue' in u ? u.stringValue : 'numberValue' in u ? u.numberValue : 'boolValue' in u ? u.boolValue : 'formulaValue' in u ? u.formulaValue : ''; }));
      setCells(D, tab, (st.rowIndex || 0) + 1, (st.columnIndex || 0) + 1, vals);
    }
  }
}
