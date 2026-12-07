/** @OnlyCurrentDoc */
/**
 * Sam Tri: logs every tick from the app into this sheet only.
 * The line above limits the script to this one spreadsheet. It cannot open any other file.
 */
const LOG = 'Log';
const HEAD = ['Time', 'Type', 'Week', 'Session', 'Version', 'Item', 'What', 'Value'];
const SLOT_IDS = ['swim', 'run', 'bike', 'brick'];
const WEEKS = 8;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(LOG) || ss.insertSheet(LOG);
  if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
  if (!ss.getSheetByName('Summary')) summary_(ss);
  return sh;
}

function summary_(ss) {
  const s = ss.insertSheet('Summary', 0);
  const cols = ['B', 'C', 'D', 'E'];
  const rows = [['Week'].concat(SLOT_IDS, ['Sessions done'])];
  for (let w = 1; w <= WEEKS; w++) {
    const r = w + 1;
    const f = c => `=IFERROR(ARRAYFORMULA(LOOKUP(2,1/((Log!$B$2:$B="session")*(Log!$C$2:$C=$A${r})*(Log!$D$2:$D=${c}$1)),Log!$H$2:$H)),"")`;
    rows.push([w].concat(cols.map(f), [`=COUNTIF(B${r}:E${r},"Done")`]));
  }
  rows.push(['', '', '', '', '', '']);
  rows.push(['Total', '', '', '', '', `=SUM(F2:F${WEEKS + 1})&" of ${WEEKS * 4}"`]);
  rows.push(['Last tick', '', '', '', '', '=IF(COUNT(Log!A2:A)=0,"No ticks yet",TEXT(MAX(Log!A2:A),"ddd d mmm h:mm am/pm"))']);
  s.getRange(1, 1, rows.length, 6).setValues(rows);
  s.getRange('A1:F1').setFontWeight('bold').setBackground('#0b2a4a').setFontColor('#ffffff');
  s.setFrozenRows(1);
  const rule = SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Done').setBackground('#b8ebcc').setRanges([s.getRange(`B2:E${WEEKS + 1}`)]).build();
  s.setConditionalFormatRules([rule]);
}

/** Run this once from the editor before deploying, so the tabs are set up. */
function setup() { sheet_(); }

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const events = (JSON.parse(e.postData.contents).events || []).slice(0, 100);
    if (!events.length) return out_({ ok: true, added: 0 });
    const rows = events.map(ev => [new Date(ev.ts), ev.kind, ev.week, ev.slot, ev.variant, ev.item, ev.label, ev.value]
      .map(v => (typeof v === 'string' ? v.slice(0, 200) : v)));
    const sh = sheet_();
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
    return out_({ ok: true, added: rows.length });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const vals = sheet_().getDataRange().getValues().slice(1);
  return out_({ rows: vals.map(r => [r[0] instanceof Date ? r[0].toISOString() : r[0], r[1], r[2], r[3], r[4], String(r[5]), r[6], String(r[7])]) });
}
