/* Bearly Bakes: talks to the private Apps Script that sits on the Google Sheet.
   The sheet is the single source of truth. This file holds no data. */
(function () {
  var URL_ = String(window.BB_API_URL || '').trim();
  var KEY = 'bb-owner-key';
  function getKey() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setKey(k) { try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY); } catch (e) {} }
  async function post(body) {
    if (!URL_) { var e0 = new Error('not set up'); e0.code = 'server_not_connected'; throw e0; }
    var r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' });
    var j; try { j = await r.json(); } catch (e) { var e1 = new Error('Bad answer from the sheet'); e1.code = 'bad_answer'; throw e1; }
    if (j && j.error) { var e2 = new Error(j.message || j.error); e2.code = j.error; throw e2; }
    return j;
  }
  window.bbApi = {
    ready: !!URL_,
    key: getKey,
    setKey: setKey,
    post: post,
    /* true = free delivery, false = PKR 200, null = couldn't check */
    fee: function (lat, lng) {
      if (!URL_) return Promise.resolve(null);
      return post({ action: 'fee', lat: lat, lng: lng }).then(function (j) { return !!j.free; }).catch(function () { return null; });
    },
    /* after the owner signs in: pick-up address and map link for customer messages */
    settings: function () {
      return post({ action: 'call', key: getKey(), tool: 'settings', input: {} }).then(function (j) {
        var p = j.payload || {};
        if (p.pickupAddr) window.PU_ADDR = p.pickupAddr;
        if (p.pickupMap) window.PU_MAP = p.pickupMap;
      }).catch(function () {});
    },
    download: function (filename, data) {
      try {
        var blob = data instanceof Blob ? data : new Blob([data], { type: /\.csv$/i.test(filename) ? 'text/csv' : /\.json$/i.test(filename) ? 'application/json' : /\.html?$/i.test(filename) ? 'text/html' : 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        return true;
      } catch (e) { return false; }
    }
  };
  /* the owner side's sheet calls (get_values, update_values, update_spreadsheet) go through the Apps Script */
  window.bbMcp = URL_ ? {
    callTool: function (srv, tool, input) {
      input = Object.assign({}, input); delete input.spreadsheetId;
      var pr = post({ action: 'call', key: getKey(), tool: tool, input: input }).then(function (j) { return { payload: j.payload }; });
      if (tool === 'get_values' && /^'?Spending'?!A/i.test(String(input.range || ''))) pr.then(loadFunders).catch(function () {});
      return pr;
    }
  } : null;
  /* funders for receipts come from the sheet's own Spending tab (column J, Funded by) */
  var funderCount = {};
  function loadFunders() {
    return post({ action: 'call', key: getKey(), tool: 'get_values', input: { range: 'Spending!J4:J1000' } }).then(function (j) {
      var c = {};
      (((j.payload || {}).values) || []).forEach(function (r) { var n = String(r[0] || '').trim(); if (n) c[n] = (c[n] || 0) + 1; });
      funderCount = c;
      var sel = document.getElementById('rcFd'); if (sel) window.bbFunders(sel);
    });
  }
  window.bbFunders = function (sel) {
    var count = Object.assign({}, funderCount);
    count['Business cash'] = count['Business cash'] || 0;
    var names = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
    var cur = sel.value, touched = sel.dataset.touched === '1';
    sel.innerHTML = names.map(function (n) { var o = document.createElement('option'); o.textContent = n; return o.outerHTML; }).join('');
    var main = names.filter(function (n) { return n !== 'Business cash'; })[0];
    sel.value = touched && names.indexOf(cur) > -1 ? cur : (main || 'Business cash');
    if (!sel.dataset.watch) { sel.dataset.watch = '1'; sel.addEventListener('change', function () { sel.dataset.touched = '1'; }); }
  };
  /* every order a customer sends on WhatsApp or Instagram is also written to the sheet's Website Orders tab */
  var sent = {};
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#waBtn,#igBtn');
    if (!b || !URL_ || b.getAttribute('aria-disabled') === 'true') return;
    var wa = document.getElementById('waBtn'), msg = '';
    try { msg = decodeURIComponent((wa.href.split('?text=')[1] || '')); } catch (x) {}
    if (!msg || sent[msg] && Date.now() - sent[msg] < 600000) return;
    sent[msg] = Date.now();
    var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var body = JSON.stringify({ action: 'order', order: { via: b.id === 'waBtn' ? 'WhatsApp' : 'Instagram', name: v('cName'), phone: v('cPhone'), message: msg } });
    try { fetch(URL_, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body }); } catch (x) {}
  }, true);
})();
