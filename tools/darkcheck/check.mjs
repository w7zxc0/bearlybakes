/* Dark-theme guard. Opens every owner tab and every shop page in every dark theme (window.BB_DARK) and fails if
   1) any card, base or panel (bigger than a chip) has a light fill, or
   2) any text is hard to read against what is behind it (contrast below 3).
   Usage: cd tools/darkcheck && npm i && node check.mjs [--shots]   (--shots saves a picture of each page in ./shots) */
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
import { start } from './server.mjs';
const PORT = 8799, SHOTS = process.argv.includes('--shots');
/* art, not surfaces: the game stage and pad, the bear card artwork, photos */
const ALLOW = ['#cMap', '#cMap *', '.leaflet-container', '.leaflet-container *', '#sPlay .bmiStage', '#sPlay .bmiPad', '#sPlay .bmiStage *', '.bcCard', '.bcCard *', '.nxHeroImg', '.toast', '#toast'];
const OWNER = ['overview', 'orders', 'stall', 'customers', 'ledger', 'analytics', 'costing', 'codes', 'accounts'];
const SHOP = ['Home', 'Bear World', 'Track order', 'Help'];
const srv = await start(PORT);
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
if (SHOTS) fs.mkdirSync('shots', { recursive: true });
const probe = async (p, allow) => p.evaluate(allow => {
  const P = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const v = m.map(Number); return c.startsWith('color(') ? [v[0] * 255, v[1] * 255, v[2] * 255, v[3] ?? 1] : [v[0], v[1], v[2], v[3] ?? 1]; };
  const L = ([r, g, b]) => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const shown = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .2) return false; } const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight * 3; };
  const skip = el => allow.some(q => el.matches(q)) || /^(IMG|CANVAS|VIDEO|SVG|PATH|INPUT|TEXTAREA|SELECT|OPTION)$/i.test(el.tagName);
  const fills = el => { const cs = getComputedStyle(el), out = []; const c = P(cs.backgroundColor); if (c && c[3] > .5) out.push(c); (cs.backgroundImage.match(/rgba?\([^)]*\)|color\([^)]*\)/g) || []).forEach(x => { const k = P(x); if (k && k[3] > .5) out.push(k); }); return out; };
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
  const bad = [];
  document.querySelectorAll('body *').forEach(el => {
    if (skip(el) || !shown(el)) return; const r = el.getBoundingClientRect();
    if (r.width >= 180 && r.height >= 56) { const f = fills(el); if (f.some(c => L(c) > .32)) bad.push('LIGHT SURFACE ' + name(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  });
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const f = fills(e); if (f.length) return f[0]; } return [0, 0, 0]; };
  document.querySelectorAll('body *').forEach(el => {
    if (allow.some(q => el.matches(q))) return;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; if (!shown(el)) return;
    const fg = P(getComputedStyle(el).color), bg = bgOf(el); const a = L(fg), b = L(bg), cr = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (cr < 3) bad.push('LOW CONTRAST ' + cr.toFixed(1) + ' ' + name(el) + ' "' + el.textContent.trim().slice(0, 28) + '"');
  });
  return [...new Set(bad)];
}, allow);
let total = 0; const page = await browser.newPage(); await page.setViewport({ width: 1600, height: 950 });
await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle2' }); const DARK = await page.evaluate(() => window.BB_DARK || []); await page.close();
const report = (label, list) => { total += list.length; console.log((list.length ? 'FAIL ' : 'ok   ') + label + (list.length ? ' (' + list.length + ')' : '')); list.slice(0, 15).forEach(x => console.log('       ' + x)); };
for (const skin of DARK) {
  const p = await browser.newPage(); await p.setViewport({ width: 1600, height: 950 });
  await p.evaluateOnNewDocument(skin => { localStorage.setItem('bb-owner-key', 'test'); localStorage.setItem('bb-ui', JSON.stringify({ skin, skinV: 5 })); }, skin);
  await p.goto(`http://localhost:${PORT}/#overview`, { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 6000));
  for (const v of OWNER) { await p.evaluate(v => { location.hash = v; }, v); await new Promise(r => setTimeout(r, 1800)); await p.evaluate(() => scrollTo(0, 0));
    if (SHOTS) await p.screenshot({ path: `shots/${skin}-${v}.png`, fullPage: true }); report(`${skin} owner ${v}`, await probe(p, ALLOW)); }
  await p.close();
  /* the shop, for dark themes the shop offers (the shop picker only has some themes) */
  const q = await browser.newPage(); await q.setViewport({ width: 1600, height: 950 });
  await q.evaluateOnNewDocument(skin => localStorage.setItem('bb-shop-skin', skin), skin);
  await q.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle2' }); await new Promise(r => setTimeout(r, 2500));
  if (await q.evaluate(s => document.documentElement.dataset.skin === s, skin)) {
    for (const n of SHOP) { await q.evaluate(n => { const el = [...document.querySelectorAll('.top a,.top button')].find(e => e.textContent.trim() === n && e.offsetParent); el && el.click(); }, n); await new Promise(r => setTimeout(r, 1500));
      if (SHOTS) await q.screenshot({ path: `shots/${skin}-shop-${n.replace(/\W/g, '')}.png`, fullPage: true }); report(`${skin} shop ${n}`, await probe(q, ALLOW)); }
  }
  await q.close();
}
await browser.close(); srv.close();
console.log(total ? `\n${total} problem(s). Fix them before deploying.` : '\nAll dark themes pass.'); process.exit(total ? 1 : 0);
