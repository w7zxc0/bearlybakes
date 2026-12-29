/** One-off: gives every tab the site's berry and cream look. Data never moves; safe to run again. */
function revampSheet() {
  var id = SpreadsheetApp.getActive().getId(), R = [];
  function C(h) { return { rgbColor: { red: parseInt(h.substr(1, 2), 16) / 255, green: parseInt(h.substr(3, 2), 16) / 255, blue: parseInt(h.substr(5, 2), 16) / 255 } }; }
  var BERRY = '#8A1C2C', CREAM = '#FFF7F3', ROSE = '#F7DCE1', TEXT = '#3B2128', MUTE = '#8C6B72', BAND2 = '#FDF3F5', GOLD = '#C9A86A', WHITE = '#FFFFFF';
  function rg(s, r0, r1, c0, c1) { return { sheetId: s, startRowIndex: r0, endRowIndex: r1, startColumnIndex: c0, endColumnIndex: c1 }; }
  function h(s, r, px) { R.push({ updateDimensionProperties: { range: { sheetId: s, dimension: 'ROWS', startIndex: r, endIndex: r + 1 }, properties: { pixelSize: px }, fields: 'pixelSize' } }); }
  function w(s, c, px) { R.push({ updateDimensionProperties: { range: { sheetId: s, dimension: 'COLUMNS', startIndex: c, endIndex: c + 1 }, properties: { pixelSize: px }, fields: 'pixelSize' } }); }
  function cell(range, fmt, fields) { R.push({ repeatCell: { range: range, cell: { userEnteredFormat: fmt }, fields: fields } }); }
  function base(s, rows, nc) {
    cell(rg(s, 0, rows, 0, nc), { textFormat: { fontFamily: 'Nunito', fontSize: 10, foregroundColorStyle: C(TEXT) }, verticalAlignment: 'MIDDLE' }, 'userEnteredFormat.textFormat.fontFamily,userEnteredFormat.textFormat.fontSize,userEnteredFormat.textFormat.foregroundColorStyle,userEnteredFormat.verticalAlignment');
    cell(rg(s, 0, rows, 0, nc), {}, 'userEnteredFormat.backgroundColor,userEnteredFormat.backgroundColorStyle,userEnteredFormat.borders');
  }
  function title(s, nc) { cell(rg(s, 0, 1, 0, nc), { backgroundColorStyle: C(BERRY), textFormat: { fontFamily: 'Fredoka', fontSize: 18, bold: true, foregroundColorStyle: C(CREAM) }, horizontalAlignment: 'LEFT', verticalAlignment: 'MIDDLE', padding: { left: 12 } }, 'userEnteredFormat(backgroundColorStyle,textFormat,horizontalAlignment,verticalAlignment,padding)'); h(s, 0, 46); }
  function sub(s, nc) { cell(rg(s, 1, 2, 0, nc), { backgroundColorStyle: C(CREAM), textFormat: { italic: true, fontSize: 9, foregroundColorStyle: C(MUTE) }, wrapStrategy: 'WRAP', verticalAlignment: 'MIDDLE' }, 'userEnteredFormat(backgroundColorStyle,textFormat,wrapStrategy,verticalAlignment)'); }
  function head(s, r, nc, c0) { cell(rg(s, r, r + 1, c0 || 0, nc), { backgroundColorStyle: C(ROSE), textFormat: { fontFamily: 'Nunito', fontSize: 10, bold: true, italic: false, foregroundColorStyle: C(BERRY) }, verticalAlignment: 'MIDDLE', wrapStrategy: 'WRAP', borders: { bottom: { style: 'SOLID_MEDIUM', colorStyle: C(BERRY) } } }, 'userEnteredFormat(backgroundColorStyle,textFormat,verticalAlignment,wrapStrategy,borders)'); h(s, r, 32); }
  function strong(s, r, nc, size) { cell(rg(s, r, r + 1, 0, nc), { textFormat: { bold: true, fontSize: size || 10, foregroundColorStyle: C(BERRY) }, borders: { top: { style: 'SOLID', colorStyle: C(ROSE) } } }, 'userEnteredFormat(textFormat,borders)'); }

  var ss = Sheets.Spreadsheets.get(id, { fields: 'sheets(properties(sheetId,title),bandedRanges)' });
  var byName = {};
  ss.sheets.forEach(function (sh) {
    byName[sh.properties.title] = sh.properties.sheetId;
    (sh.bandedRanges || []).forEach(function (b) { R.push({ updateBanding: { bandedRange: { bandedRangeId: b.bandedRangeId, rowProperties: { firstBandColorStyle: C(WHITE), secondBandColorStyle: C(BAND2) } }, fields: 'rowProperties' } }); });
  });
  var S = byName['Summary'], OT = byName['Order Tracker'], CU = byName['Customers'], WO = byName['Website Orders'], SA = byName['Site Activity'], SP = byName['Spending'], LN = byName['Loans'], OI = byName['Other income'], CB = byName['Cash Book'], CO = byName['Costing'];

  base(S, 60, 8); title(S, 8); sub(S, 8); [3, 10, 17, 22, 31].forEach(function (r) { head(S, r, 4); });
  strong(S, 4, 2, 14); strong(S, 15, 2); strong(S, 20, 2);
  cell(rg(S, 50, 51, 0, 4), { backgroundColorStyle: C(CREAM), textFormat: { bold: true, foregroundColorStyle: C('#2D7C31') } }, 'userEnteredFormat(backgroundColorStyle,textFormat)');
  var glance = [['At a glance', ''], ['Orders, all time', "=COUNTA('Order Tracker'!A5:A997)"], ['Open orders', "=COUNTIFS('Order Tracker'!A5:A997,\"<>\",'Order Tracker'!H5:H997,\"<>Delivered\")"], ['Brownies sold', "=SUM('Order Tracker'!D5:D997)"], ['Customers', '=COUNTA(Customers!A4:A500)'], ['Orders sent from the website', "=COUNTA('Website Orders'!A2:A)"], ['Member cards made', "=COUNTIF('Site Activity'!B2:B,\"Card saved\")"], ['Games played', "=COUNTIF('Site Activity'!B2:B,\"Game played\")"], ['Best game (m)', "=IFERROR(MAX(FILTER(VALUE('Site Activity'!C2:C),'Site Activity'!B2:B=\"Game played\")),0)"]];
  R.push({ updateCells: { start: { sheetId: S, rowIndex: 3, columnIndex: 5 }, rows: glance.map(function (g) { var b = g[1].charAt(0) === '=' ? { userEnteredValue: { formulaValue: g[1] }, userEnteredFormat: { numberFormat: { type: 'NUMBER', pattern: '#,##0' }, horizontalAlignment: 'RIGHT' } } : { userEnteredValue: { stringValue: g[1] } }; return { values: [{ userEnteredValue: { stringValue: g[0] } }, b] }; }), fields: 'userEnteredValue,userEnteredFormat.numberFormat,userEnteredFormat.horizontalAlignment' } });
  head(S, 3, 7, 5);
  R.push({ updateBorders: { range: rg(S, 4, 12, 5, 7), bottom: { style: 'SOLID', colorStyle: C(ROSE) }, innerHorizontal: { style: 'SOLID', colorStyle: C('#F3E6E8') } } });
  [[0, 260], [1, 110], [2, 90], [3, 90], [4, 30], [5, 220], [6, 90]].forEach(function (x) { w(S, x[0], x[1]); });

  base(OT, 997, 19); title(OT, 19); sub(OT, 19); head(OT, 3, 19);
  cell(rg(OT, 2, 3, 0, 19), { backgroundColorStyle: C(CREAM), textFormat: { bold: true, foregroundColorStyle: C(BERRY) } }, 'userEnteredFormat(backgroundColorStyle,textFormat)');
  base(CU, 500, 10); title(CU, 10); sub(CU, 10); head(CU, 2, 10);
  base(WO, 1004, 10); head(WO, 0, 10);
  if (SA != null) {
    base(SA, 2000, 3); head(SA, 0, 3); [[0, 170], [1, 130], [2, 200]].forEach(function (x) { w(SA, x[0], x[1]); });
    R.push({ updateSheetProperties: { properties: { sheetId: SA, gridProperties: { hideGridlines: true, frozenRowCount: 1 } }, fields: 'gridProperties.hideGridlines,gridProperties.frozenRowCount' } });
    var hasBand = ss.sheets.some(function (sh) { return sh.properties.sheetId === SA && (sh.bandedRanges || []).length; });
    if (!hasBand) R.push({ addBanding: { bandedRange: { range: rg(SA, 1, 2000, 0, 3), rowProperties: { firstBandColorStyle: C(WHITE), secondBandColorStyle: C(BAND2) } } } });
  }
  base(SP, 1000, 10); title(SP, 10); sub(SP, 10); head(SP, 2, 10);
  base(LN, 500, 7); title(LN, 7); sub(LN, 7); head(LN, 2, 4); head(LN, 11, 7);
  cell(rg(LN, 9, 10, 0, 4), { textFormat: { bold: true, foregroundColorStyle: C(BERRY) }, borders: { top: { style: 'SOLID_MEDIUM', colorStyle: C(BERRY) } } }, 'userEnteredFormat(textFormat,borders)');
  base(OI, 500, 5); title(OI, 5); sub(OI, 5); head(OI, 2, 5);
  base(CB, 2000, 8); title(CB, 8); sub(CB, 8); head(CB, 2, 8);
  base(CO, 60, 8); title(CO, 8);
  [1, 7, 23].forEach(function (r) { cell(rg(CO, r, r + 1, 0, 8), { backgroundColorStyle: C(CREAM), textFormat: { fontFamily: 'Fredoka', fontSize: 13, bold: true, foregroundColorStyle: C(BERRY) } }, 'userEnteredFormat(backgroundColorStyle,textFormat)'); h(CO, r, 34); });
  head(CO, 2, 5); head(CO, 8, 8); head(CO, 24, 8);
  [[S, GOLD], [OT, BERRY], [CU, BERRY], [WO, BERRY], [SP, GOLD], [LN, GOLD], [OI, GOLD], [CB, GOLD], [CO, '#E07A8F'], [SA, '#E07A8F']].forEach(function (t, i) {
    if (t[0] == null) return;
    R.push({ updateSheetProperties: { properties: { sheetId: t[0], index: i, tabColorStyle: C(t[1]) }, fields: 'index,tabColorStyle' } });
  });
  Sheets.Spreadsheets.batchUpdate({ requests: R }, id);
  Logger.log('Done: ' + R.length + ' changes');
}
