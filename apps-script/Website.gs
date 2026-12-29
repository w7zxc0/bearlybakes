/**
 * Bearly Bakes sheet connector (Google Apps Script, bound to the Bearly Bakes Google Sheet).
 *
 * The website on GitHub Pages talks to this script. The script runs as the sheet's owner,
 * so the sheet stays private and is the single source of truth.
 *
 * Script properties (Project Settings > Script properties). None of these live on GitHub:
 *   OWNER_KEY    the owner password for the admin side (required)
 *   HOME         "lat,lng" of the pick-up point, used for the 2 km free-delivery check
 *   PICKUP_ADDR  pick-up address shown in messages you send customers (optional)
 *
 * Services: add "Google Sheets API" under Services (+) in the editor.
 */

var FREE_KM = 2;
var ORDERS_TAB = 'Website Orders';
var ACT_TAB = 'Site Activity';
var ACT_EVENTS = { 'Card saved': 1, 'Game played': 1, 'Order sent': 1, 'Page view': 1 };
var ORDER_HEAD = ['Received', 'Via', 'Name', 'Phone', 'Fulfilment', 'Address', 'Needed by', 'Total', 'Order message', 'Logged in tracker'];

function doGet() {
  return out({ ok: true, name: 'Bearly Bakes sheet connector' });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ error: 'bad_request' }); }
  try {
    if (req.action === 'order') return out(addOrder_(req.order || {}));
    if (req.action === 'fee') return out(fee_(req.lat, req.lng));
    if (req.action === 'log') return out(logActivity_(req.event, req.detail));
    if (req.action === 'call') { checkKey_(req.key); return out({ payload: callTool_(req.tool, req.input || {}) }); }
    return out({ error: 'unknown_action' });
  } catch (err) {
    return out({ error: err.code || 'failed', message: String(err.message || err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function fail_(code, msg) { var e = new Error(msg || code); e.code = code; throw e; }
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }

/* owner password, with a lockout after repeated wrong tries */
function checkKey_(key) {
  var want = prop_('OWNER_KEY');
  if (!want) fail_('not_set_up', 'OWNER_KEY is not set');
  var cache = CacheService.getScriptCache();
  var bad = Number(cache.get('badKeys') || 0);
  if (bad >= 10) fail_('locked', 'Too many wrong tries');
  if (String(key || '') !== want) { cache.put('badKeys', String(bad + 1), 900); Utilities.sleep(800); fail_('bad_key', 'Wrong password'); }
}

function ssId_() { return SpreadsheetApp.getActive().getId(); }

/* the same three sheet operations the site used inside Claude */
function callTool_(tool, input) {
  var id = ssId_();
  if (tool === 'get_values') {
    return sheetsApi_('get', id, input.range);
  }
  if (tool === 'update_values') {
    return sheetsApi_('update', id, input.range, input.values);
  }
  if (tool === 'batch_get') {
    return sheetsApi_('batchGet', id, input.ranges || []);
  }
  if (tool === 'update_spreadsheet') {
    return sheetsApi_('batch', id, null, input.requests || []);
  }
  if (tool === 'settings') {
    var home = prop_('HOME').replace(/\s/g, '');
    return { pickupAddr: prop_('PICKUP_ADDR'), pickupMap: home ? 'https://maps.google.com/?q=' + home : '' };
  }
  fail_('unknown_tool', 'Unknown tool ' + tool);
}

/* Uses the Google Sheets advanced service when it is added; otherwise the Sheets REST API. */
function sheetsApi_(op, id, range, data) {
  if (typeof Sheets !== 'undefined') {
    if (op === 'get') return Sheets.Spreadsheets.Values.get(id, range);
    if (op === 'batchGet') return Sheets.Spreadsheets.Values.batchGet(id, { ranges: range });
    if (op === 'update') return Sheets.Spreadsheets.Values.update({ range: range, values: data }, id, range, { valueInputOption: 'USER_ENTERED' });
    return Sheets.Spreadsheets.batchUpdate({ requests: data }, id);
  }
  var base = 'https://sheets.googleapis.com/v4/spreadsheets/' + id;
  var opt = { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true, contentType: 'application/json' };
  var url;
  if (op === 'get') { url = base + '/values/' + encodeURIComponent(range); opt.method = 'get'; }
  else if (op === 'batchGet') { url = base + '/values:batchGet?' + range.map(function (r) { return 'ranges=' + encodeURIComponent(r); }).join('&'); opt.method = 'get'; }
  else if (op === 'update') { url = base + '/values/' + encodeURIComponent(range) + '?valueInputOption=USER_ENTERED'; opt.method = 'put'; opt.payload = JSON.stringify({ range: range, values: data }); }
  else { url = base + ':batchUpdate'; opt.method = 'post'; opt.payload = JSON.stringify({ requests: data }); }
  var r = UrlFetchApp.fetch(url, opt), j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() >= 300) fail_(r.getResponseCode() === 429 ? 'rate_limited' : 'sheet_error', (j.error && j.error.message) || 'Sheets error');
  return j;
}

/* public: a customer's order, written to the Website Orders tab */
function addOrder_(o) {
  var msg = clean_(o.message, 2000);
  if (!msg || msg.indexOf('Bearly Bakes') < 0) fail_('bad_order', 'Empty order');
  var cache = CacheService.getScriptCache(), n = Number(cache.get('orders1h') || 0);
  if (n > 60) fail_('rate_limited', 'Too many orders right now');
  cache.put('orders1h', String(n + 1), 3600);
  var line = function (re) { var m = msg.match(re); return m ? m[1].trim() : ''; };
  var ful = /^Pick-up/m.test(msg) ? 'Pick-up' : 'Delivery';
  var row = [new Date(), clean_(o.via, 20), clean_(o.name, 80), clean_(o.phone, 30), ful,
    ful === 'Delivery' ? line(/^Delivery to:\s*(.*)$/m) : '', line(/^Needed by:\s*(.*)$/m), line(/^Total(?: after prize)?:\s*(.*)$/m), msg, ''];
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ORDERS_TAB);
    if (!sh) {
      sh = ss.insertSheet(ORDERS_TAB);
      sh.getRange(1, 1, 1, ORDER_HEAD.length).setValues([ORDER_HEAD]).setFontWeight('bold').setBackground('#7a1f3d').setFontColor('#ffffff');
      sh.setFrozenRows(1); sh.setColumnWidth(9, 420); sh.getRange('A:A').setNumberFormat('d mmm yyyy, h:mm am/pm');
      sh.getRange('J2:J').insertCheckboxes();
    }
    sh.appendRow(row.map(safe_));
    sh.getRange(sh.getLastRow(), 10).insertCheckboxes();
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/* public: one customer action (card saved, game played, order sent) for the Dashboard's fun stats */
function logActivity_(ev, detail) {
  ev = clean_(ev, 30);
  if (!ACT_EVENTS[ev]) fail_('bad_event', 'Unknown event');
  var cache = CacheService.getScriptCache(), n = Number(cache.get('acts10m') || 0);
  if (n > 1500) return { ok: false };
  cache.put('acts10m', String(n + 1), 600);
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ACT_TAB);
    if (!sh) {
      sh = ss.insertSheet(ACT_TAB);
      sh.getRange(1, 1, 1, 3).setValues([['Time', 'Event', 'Details']]).setFontWeight('bold').setBackground('#7a1f3d').setFontColor('#ffffff');
      sh.setFrozenRows(1); sh.setColumnWidth(1, 170); sh.setColumnWidth(2, 130); sh.setColumnWidth(3, 260);
      sh.getRange('A:A').setNumberFormat('d mmm yyyy, h:mm am/pm');
    }
    sh.appendRow([new Date(), ev, safe_(clean_(detail, 120))]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/* public: is a pinned location within 2 km of the pick-up point? Only free/not is returned. */
function fee_(lat, lng) {
  lat = Number(lat); lng = Number(lng);
  var home = prop_('HOME').split(',').map(Number);
  if (!isFinite(lat) || !isFinite(lng) || home.length !== 2 || !isFinite(home[0])) return { free: false, checked: false };
  var R = 6371, t = function (x) { return x * Math.PI / 180; };
  var dl = t(lat - home[0]), dg = t(lng - home[1]);
  var h = Math.pow(Math.sin(dl / 2), 2) + Math.cos(t(home[0])) * Math.cos(t(lat)) * Math.pow(Math.sin(dg / 2), 2);
  return { free: 2 * R * Math.asin(Math.sqrt(h)) <= FREE_KM, checked: true };
}

function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, max).trim(); }
/* stop a customer's text being read as a formula */
function safe_(v) { return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v; }

/* Run once from the editor to check the setup. */
function testSetup() {
  Logger.log('Sheet: ' + SpreadsheetApp.getActive().getName());
  Logger.log('OWNER_KEY set: ' + !!prop_('OWNER_KEY'));
  Logger.log('HOME set: ' + !!prop_('HOME'));
  Logger.log('Sheets service added: ' + (typeof Sheets !== 'undefined'));
}
