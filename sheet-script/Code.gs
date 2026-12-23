/**
 * Search Pulse: the Google Sheets side. It serves the dashboard and adds one day of Semrush ranks per upload.
 * @OnlyCurrentDoc
 * The line above limits this script to the spreadsheet it lives in. It cannot open any other file.
 */

// ---- Settings: change these two ----
const SITE = 'https://www.example.com'; // The site you track in Semrush
const MAIN = 'Primary Keyword Tracking'; // The tab with Cohort, Keyword and KV in columns A to C
// ------------------------------------

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Only the account that deployed the page can upload. Everyone else who can open it can only look.
function canUpload_() {
  const you = Session.getActiveUser().getEmail();
  return !!you && you === Session.getEffectiveUser().getEmail();
}

// Opens Search Pulse. Google checks the sign-in before this runs. Other websites can't embed the page.
function doGet() {
  return HtmlService.createHtmlOutputFromFile('App').setTitle('Search Pulse').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Everything the page shows. Reading every tab takes about 30 seconds, so the last reading is kept with this script:
// the page opens from it, then asks again with fresh = true and updates itself if the sheet has changed.
function getData(fresh) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(), props = PropertiesService.getDocumentProperties();
  const was = props.getProperties();
  if (!fresh && was.parts) {
    const got = Array.from({ length: +was.parts }, (_, i) => was['part' + i]);
    if (got.every(Boolean)) return { saved: true, at: +was.at, data: got.join(''), canUpload: canUpload_() };
  }
  const tz = ss.getSpreadsheetTimeZone(), label = v => v instanceof Date ? +Utilities.formatDate(v, tz, 'd') + ' ' + MONTHS[+Utilities.formatDate(v, tz, 'M') - 1] : String(v);
  const list = ss.getSheetByName(MAIN);
  if (!list) throw new Error('There is no “' + MAIN + '” tab.');
  const main = list.getDataRange().getValues().map(r => r.map(label));
  const tabs = ss.getSheets().filter(s => tabDay_(s.getName(), 20260101)).map(s => ({ name: s.getName(), rows: s.getDataRange().getValues() }));
  const out = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(pack_(tabs, main)), 'application/json')).getBytes()), at = Date.now();
  // Not kept if a day was added while this was reading, or if it has outgrown the space Google allows
  if ((props.getProperty('added') || '') === (was.added || '') && out.length < 440000) {
    const keep = { at: String(at), added: was.added || '' };
    let n = 0;
    for (; n * 8500 < out.length; n++) keep['part' + n] = out.slice(n * 8500, (n + 1) * 8500);
    keep.parts = String(n);
    props.setProperties(keep, true);
  }
  return { saved: false, at: at, data: out, canUpload: canUpload_() };
}
// Each day is stored as what changed since the day before. Blank: same as before. _: empty. ~: not in that tab. ^: the site address.
function pack_(tabs, main) {
  const days = tabs.map(t => {
    const b = String((t.rows[0] || [])[1] || ''), m = /_(\d{4})(\d\d)(\d\d)$/.exec(b), l = /^(\d{1,2}) ([A-Z][a-z]+)/.exec(t.name);
    if (!m || !/^keyword$/i.test(String(t.rows[0][0]).trim())) return null;
    const at = Date.UTC(m[1], m[2] - 1, m[3]), iso = [-1, 0, 1].map(k => Date.UTC(+m[1] + k, MONTHS.indexOf(l[2]), l[1])).sort((x, y) => Math.abs(x - at) - Math.abs(y - at))[0];
    const rows = new Map();
    t.rows.slice(1).forEach(r => { const k = text_(r[0]); if (k.trim() && !rows.has(k)) rows.set(k, r); });
    return { label: t.name, iso: new Date(iso).toISOString().slice(0, 10), exp: m[1] + m[2] + m[3], rows };
  }).filter(Boolean).sort((a, b) => a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.label.length - b.label.length);
  const kws = [...new Set([].concat(...days.map(d => [...d.rows.keys()])))].sort(), at = new Map(kws.map((k, i) => [k, i]));
  const cols = Array.from({ length: 11 }, (_, c) => kws.map(k => {
    let prev = null;
    return days.map(d => {
      const r = d.rows.get(k);
      if (!r) { if (c) return ''; const v = prev === '~' ? '' : '~'; prev = '~'; return v; }
      const t = text_(r[c + 1]).replace(SITE.replace(/\/+$/, ''), '^') || '_', v = t === prev ? '' : t;
      prev = t;
      return v;
    }).join('\t');
  }).join('\n'));
  return { site: SITE, days: days.map(d => d.label), iso: days.map(d => d.iso), exp: days.map(d => d.exp), n: days.map(d => d.rows.size), kws, cols, main, order: days.map(d => [...d.rows.keys()].map(k => at.get(k))) };
}
function host_() { return SITE.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '').toLowerCase(); }
function text_(v) { return v == null ? '' : String(v).replace(/[\t\r\n]+/g, ' '); }

// Reads the export: finds the header row, the date, and keeps every keyword row and column below it.
function readExport_(rows) {
  const top = rows.findIndex(r => /^keyword$/i.test(String(r[0] || '').trim()));
  if (top < 0) throw new Error('This is not the Position Tracking rankings export.');
  if (rows.slice(0, top).some(r => /filter:/i.test(r.join(',')))) throw new Error('This file was exported with a Semrush filter on, so the sheet was not changed.');
  const head = rows[top].map(s => String(s).trim());
  const all = head.map((h, i) => ({ i, h: h.toLowerCase(), m: /_(\d{4})(\d\d)(\d\d)$/.exec(h) })).filter(x => x.m);
  // With competitors in the export, only your own site's column counts
  const own = all.filter(x => x.h.includes(host_())), dated = own.length ? own : all;
  if (dated.length !== 1) throw new Error('Expected one day of ranks in this file, found ' + dated.length + '.');
  const [, y, m, d] = dated[0].m, w = head.length;
  const body = rows.slice(top + 1).filter(r => String(r[0] || '').trim() !== '').map(r => head.map((_, i) => cell_(r[i])));
  return { y: +y, m: +m, d: +d, tab: +d + ' ' + MONTHS[m - 1], day: +y * 10000 + +m * 100 + +d, rankCol: dated[0].i + 1, removed: top, width: w, rows: [head].concat(body) };
}
function cell_(v) {
  v = v == null ? '' : String(v);
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return /^[=+]/.test(v) ? "'" + v : v;
}
// A blank and a dash both mean the keyword does not rank.
function rank_(v) { v = String(v).trim(); return v === '' ? '-' : v; }
// days: the header row as yyyymmdd numbers (0 where a header is not a date). Returns where the day's column goes.
function place_(days, day) {
  const same = days.indexOf(day);
  if (same >= 0) return { col: same + 1, insert: false, exists: true };
  let after = -1;
  days.forEach((x, i) => { if (x && x < day) after = i; });
  if (after < 0) after = 2; // straight after Cohort, Keyword, KV
  const next = days[after + 1];
  return { col: after + 2, insert: !!next, exists: false };
}
function colName_(n) { let s = ''; while (n > 0) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; }
// Tab names have no year, so a tab more than 6 months ahead of the new day belongs to the year before.
function tabDay_(name, day) {
  const m = /^(\d{1,2}) ([A-Z][a-z]+)/.exec(name), i = m ? MONTHS.indexOf(m[2]) : -1;
  if (i < 0) return 0;
  const t = Math.floor(day / 10000) * 10000 + (i + 1) * 100 + +m[1];
  return t - day > 600 ? t - 10000 : t;
}

// Called by the Import page. Everything above is worked out before the first change is made.
function addDay(csv) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!canUpload_()) throw new Error('Only the owner of Search Pulse can add days. Send them the file.');
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(20000)) throw new Error('Another update is running. Try again in a minute.');
  try {
    const x = readExport_(Utilities.parseCsv(csv.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'))), main = ss.getSheetByName(MAIN), tz = ss.getSpreadsheetTimeZone();
    if (!main) throw new Error('There is no “' + MAIN + '” tab.');
    if (main.getLastRow() < 2) throw new Error('Add your keywords to the “' + MAIN + '” tab first.');
    const head = main.getRange(1, 1, 1, main.getLastColumn()).getValues()[0];
    const days = head.map(v => v instanceof Date ? +Utilities.formatDate(v, tz, 'yyyyMMdd') : 0);
    const words = main.getRange(2, 2, main.getLastRow() - 1, 1).getValues().map(r => String(r[0]).trim());
    while (words.length && !words[words.length - 1]) words.pop();
    const at = place_(days, x.day), sheets = ss.getSheets(), names = sheets.map(s => s.getName());

    // Same day already there: leave it alone if it matches, otherwise keep it and add this one beside it.
    const same = names.filter(n => n === x.tab || n.indexOf(x.tab + ' (') === 0);
    for (const n of same) {
      const v = ss.getSheetByName(n).getDataRange().getValues();
      if (at.exists && v.length === x.rows.length && x.rows.every((r, i) => String(r[0]) === String(v[i][0]) && rank_(r[x.rankCol - 1]) === rank_(v[i][x.rankCol - 1])))
        return { changed: false, tab: n, col: colName_(at.col), url: ss.getUrl() };
    }
    const tab = same.length ? x.tab + ' (' + (same.length + 1) + ')' : x.tab;
    let pos = names.findIndex(n => { const t = tabDay_(n, x.day); return t && t <= x.day; });
    if (pos < 0) pos = names.length;

    const s = ss.insertSheet(tab, pos);
    s.getRange(1, 1, x.rows.length, x.width).setValues(x.rows);
    if (at.insert) main.insertColumnBefore(at.col);
    if (at.col > main.getMaxColumns()) main.insertColumnAfter(main.getMaxColumns());
    if (!at.exists) {
      // Same number format, font and alignment as the day before, without its colours
      main.getRange(1, at.col - 1, words.length + 1, 1).copyTo(main.getRange(1, at.col), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
      main.getRange(2, at.col, words.length, 1).setBackground(null);
      main.getRange(1, at.col).setValue(Utilities.parseDate(x.y + '-' + x.m + '-' + x.d, tz, 'yyyy-M-d'));
    }
    const f = words.map((_, i) => ['=VLOOKUP(B' + (i + 2) + ",'" + tab + "'!A:" + colName_(x.rankCol) + ',' + x.rankCol + ',0)']);
    main.getRange(2, at.col, f.length, 1).setFormulas(f);
    SpreadsheetApp.flush();
    const props = PropertiesService.getDocumentProperties();
    props.setProperty('added', String(Date.now()));
    props.deleteProperty('parts');
    const out = main.getRange(2, at.col, f.length, 1).getDisplayValues().map(r => r[0]);
    return { changed: true, tab: tab, col: colName_(at.col), removed: x.removed, keywords: x.rows.length - 1, filled: out.filter(v => v && v[0] !== '#').length,
      missing: out.filter(v => v[0] === '#').length, top10: out.filter(v => /^\d+$/.test(v) && +v <= 10).length, url: ss.getUrl() };
  } finally { lock.releaseLock(); }
}
