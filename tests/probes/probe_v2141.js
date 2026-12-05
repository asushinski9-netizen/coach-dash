// probe_v2141.js - v2.14.1 (#23 + #14): the sync result is a short summary line plus one collapsible section per note type, built from
// DOM nodes (never one long string); handled items can be acknowledged (per browser, fingerprinted) so they stop repeating.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const { indexFile, qualifyingTimes: dir } = require('../helpers/paths');
const html = fs.readFileSync(indexFile, 'utf8');
let failures = 0;
const check = (d, c) => { console.log(c ? 'PASS -' : 'FAIL -', d); if (!c) failures++; };
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', beforeParse(w) {
  w.localStorage.setItem('coach_COUNTY_QT_FULL', fs.readFileSync(path.join(dir, 'county_qt.json'), 'utf8'));
  w.localStorage.setItem('coach_REGIONAL_QT_FULL', fs.readFileSync(path.join(dir, 'regional_qt.json'), 'utf8'));
} });
const w = dom.window, doc = w.document;
const BUILD = (html.match(/EXPECTED_SCRIPT_BUILD = '([^']+)'/) || [])[1];
const T = (ev, time, date, source) => ({ event: ev, course: 'S', time, date, ...(source ? { source } : {}) });
const bob = pbs => [{ name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs }];
const warn = (o) => ({ name: 'Bob Baker', event: '50 Free', course: 'S', date: '2026-07-01', time: '25.00', previousBest: '36.00', previousBestDate: '2026-03-14', rec: 5, ...(o || {}) });
w.localStorage.setItem('coach_SYNC_URL', 'https://example.test/exec'); doc.getElementById('syncTokenInput').value = 't';
w.eval('SYNC_RETRY_DELAY_MS = 5');
const st = () => doc.getElementById('syncStatus');
const ACK = () => { try { return JSON.parse(w.localStorage.getItem('coach_ACK_NOTES') || '{}'); } catch (e) { return null; } };
async function sync(payload, local) {
  w.eval('SWIMMERS=' + JSON.stringify(local || []));
  w.fetch = async () => ({ ok: true, status: 200, statusText: 'OK', json: async () => payload });
  doc.getElementById('syncMergeMode').value = 'keep';
  await w.startSync();
  return st();
}
const sec = id => st().querySelector(`details[data-note="${id}"]`);
const items = id => [...(sec(id) ? sec(id).querySelectorAll('li[data-fp]') : [])];
const closeVisible = () => doc.getElementById('syncCloseBtn').style.display === '';
const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
const full = (extra = {}) => {
  const swims = (extra.warnings || []).map(x => T(x.event, x.time, x.date));
  return { version: '2.4', build: BUILD, swimmers: bob(swims), ...extra };
};

setTimeout(async () => {
  // ═══ structure ═══
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync(full({ warnings: [warn(), warn({ time: '24.50', date: '2026-07-08', rec: 6 })] }));
  const summary = st().querySelector('.sync-summary');
  check('S1 the result starts with a short summary element (swimmers synced, results before -> after)', !!summary && /synced/.test(summary.textContent) && /Swimming results in the dashboard: 0 → 2 \(\+2\)/.test(summary.textContent));
  check('S2 the summary does NOT contain item detail (swimmer, time, previous best: that lives in the sections)', !/previous best|Bob Baker|25\.00/.test(summary.textContent));
  check('S3 the summary names the Apps Script build and history check', /Apps Script/.test(summary.textContent) && /history check on/.test(summary.textContent));
  check('S4 one collapsible section per note type, with the count in its heading', !!sec('fast') && /2 unusually fast swims/.test(sec('fast').querySelector('summary').textContent));
  check('S5 sections are collapsed by default and the summary says what needs a look (in items)', sec('fast').open === false && /To review: 2 unusually fast/.test(summary.textContent));
  check('S6 each item keeps the full wording (swimmer, time, date, record, previous best with its own date)', /Bob Baker 50 Free SC: new swim 25\.00 on 1 Jul 2026 \(record 5\), previous best 36\.00 on 14 Mar 2026/.test(items('fast')[0].textContent));
  check('S7 sections are siblings (no details nested inside another) and the result holds no stray string-built markup', st().querySelectorAll('details details').length === 0 && st().querySelectorAll('details[data-note]').length === 1);
  check('S8 with no notes at all there are no sections and the dialog is not held open', (await sync(full(), []), st().querySelectorAll('details[data-note]').length === 0 && !closeVisible()));

  // ═══ build mismatch: always open, never acknowledgeable ═══
  await sync({ version: '2.4', build: '2.2.4-b1', swimmers: bob([T('50 Free', '36.00', '2026-03-14')]) });
  check('B1 a build mismatch section is OPEN and prominent', !!sec('build') && sec('build').open === true && /reports build 2\.2\.4-b1/.test(sec('build').textContent) && /New version/.test(sec('build').textContent));
  check('B2 ...it has no Acknowledge button and holds the dialog open', !sec('build').querySelector('button') && closeVisible());
  await sync({ version: '2.4', swimmers: bob([T('50 Free', '36.00', '2026-03-14')]) });
  check('B3 a script with no build marker is the same open section', !!sec('build') && sec('build').open === true && /no build marker/.test(sec('build').textContent));

  // ═══ skipped rows: a table, never acknowledgeable ═══
  const skippedRows = [
    { row: 812, rec: 809, reason: 'time', name: 'Baker, Bob', detail: 'the final time cell is empty, but a time (02:44.03) is in the 150 column - probably entered in the wrong column' },
    { row: 813, rec: 810, reason: 'time', name: 'Carter, Amy', detail: 'the time cell shows "#REF!" which cannot be read as a time' },
    { row: 814, rec: 811, reason: 'event', name: 'Diaz, Andrew', detail: '100 FR' },
    { row: 815, rec: null, reason: 'course', name: 'Hill, Anthony', detail: 'XX' }];
  await sync(full({ stats: { skippedRows, skippedTotal: 7 } }));
  const tbl = sec('skipped') && sec('skipped').querySelector('table');
  check('K1 skipped Results rows are a table with one row per listed row (all 4, not just the first 3)', !!tbl && tbl.querySelectorAll('tbody tr').length === 4);
  check('K2 the heading carries the true total (7) and says they may be real swims', /7 rows in the Results tab were skipped and may be real swims/.test(sec('skipped').querySelector('summary').textContent));
  check('K3 the table gives record number (or Sheet row), swimmer and reason in words', /record 809/.test(tbl.textContent) && /Sheet row 815/.test(tbl.textContent) && /150 column/.test(tbl.textContent) && /wrong column/.test(tbl.textContent) && /"100 FR"/.test(tbl.textContent) && /not recognised/.test(tbl.textContent));
  check('K4 ...and says when more rows were skipped than are listed (7 vs 4)', /3 more/.test(sec('skipped').textContent));
  check('K5 skipped rows have no Acknowledge button, and hold the dialog open', !sec('skipped').querySelector('button') && closeVisible());

  // ═══ hostile text ═══
  w.__x = false;
  await sync({ version: '2.4', build: BUILD, swimmers: [{ ...bob([T('50 Free', '25.00', '2026-07-01')])[0], name: '<img src=x onerror="window.__x=true">' }],
    warnings: [warn({ name: '<img src=x onerror="window.__x=true">' })],
    stats: { skippedRows: [{ row: 5, rec: 1, reason: 'time', name: '<img src=x onerror="window.__x=true">', detail: '<b>x</b>' }], skippedTotal: 1 } });
  check('H1 hostile names and details create no elements (no img / script / b) and execute nothing, yet are visible as text', w.__x === false && st().querySelectorAll('img, script, b').length === 0 && /<img src=x/.test(st().textContent));
  check('H2 the Acknowledge button for a hostile item still works safely (fingerprint is data, not markup)', (() => { const b = items('fast')[0] && items('fast')[0].querySelector('button'); if (!b) return false; click(b); return w.__x === false && Object.keys(ACK()).length === 1; })());
  w.localStorage.removeItem('coach_ACK_NOTES');

  // ═══ acknowledging ═══
  await sync(full({ warnings: [warn(), warn({ time: '24.50', date: '2026-07-08', rec: 6 })] }));
  check('A1 every unusually fast item has an Acknowledge button', items('fast').length === 2 && items('fast').every(li => li.querySelector('button.sync-ack-btn')));
  check('A2 each item has a distinct fingerprint', new Set(items('fast').map(li => li.getAttribute('data-fp'))).size === 2);
  click(items('fast')[0].querySelector('button'));
  check('A3 acknowledging removes the item, drops the heading count to 1 and stores it', items('fast').length === 1 && /1 unusually fast swim\b/.test(sec('fast').querySelector('summary').textContent) && Object.keys(ACK()).length === 1);
  check('A4 the acknowledged item appears in an "Acknowledged (1)" list with an Un-acknowledge button', (() => { const d = doc.getElementById('syncAckList'); return !!d && /Acknowledged \(1\)/.test(d.querySelector('summary').textContent) && d.querySelectorAll('li[data-fp] button.sync-unack-btn').length === 1; })());
  check('A5 the stored record keeps type and readable text, so the list can show it later', (() => { const v = Object.values(ACK())[0]; return v && v.type === 'fast' && /25\.00|24\.50/.test(v.label); })());
  click(items('fast')[0].querySelector('button'));
  check('A6 acknowledging the last item removes the whole section', !sec('fast') && Object.keys(ACK()).length === 2);
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync(full({ warnings: [warn(), warn({ time: '24.50', date: '2026-07-08', rec: 6 })] }));
  const ackAll = sec('fast').querySelector('button.sync-ack-all');
  check('A7 a section offers "Acknowledge all"', !!ackAll);
  click(ackAll);
  check('A8 ...which acknowledges every item in it', !sec('fast') && Object.keys(ACK()).length === 2);

  // persistence across syncs
  await sync(full({ warnings: [warn(), warn({ time: '24.50', date: '2026-07-08', rec: 6 })] }));
  check('P1 next sync: the acknowledged warnings no longer appear and the dialog is not held open', !sec('fast') && !closeVisible());
  check('P2 ...but the summary says how many acknowledged notes are hidden, so nothing is silently dropped', /Acknowledged and hidden: 2/.test(st().querySelector('.sync-summary').textContent));
  await sync(full({ warnings: [warn({ time: '23.00', rec: 9 })] }));
  check('P3 a CHANGED item (different time) is a new fingerprint and shows again', !!sec('fast') && items('fast').length === 1);
  check('P4 the record number alone is not part of the fingerprint (a re-numbered row stays acknowledged)', (await sync(full({ warnings: [warn({ rec: 77 }), warn({ time: '24.50', date: '2026-07-08', rec: 88 })] })), !sec('fast')));
  // un-acknowledge
  await sync(full({ warnings: [warn()] }));
  w.eval('showSyncModal()');
  const ul = doc.getElementById('syncAckList');
  check('U1 opening the sync dialog shows the Acknowledged list while it is non-empty', !!ul && ul.style.display !== 'none' && /Acknowledged \(2\)/.test(ul.querySelector('summary').textContent));
  click(ul.querySelector('button.sync-unack-btn'));
  check('U2 Un-acknowledge removes it from the store and the list', Object.keys(ACK()).length === 1 && /Acknowledged \(1\)/.test(doc.getElementById('syncAckList').querySelector('summary').textContent));
  click(doc.getElementById('syncAckList').querySelector('button.sync-unack-btn'));
  check('U3 with nothing acknowledged the list is hidden again', Object.keys(ACK()).length === 0 && doc.getElementById('syncAckList').style.display === 'none');
  await sync(full({ warnings: [warn(), warn({ time: '24.50', date: '2026-07-08', rec: 6 })] }));
  check('U4 an un-acknowledged item is back on the next sync', items('fast').length === 2);

  // ═══ other note types: ackable vs not ═══
  w.localStorage.removeItem('coach_ACK_NOTES');
  const oldGala = T('100 Back', '1:23.90', '2026-07-04', 'gala');
  const local = [{ id: 's1', name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs: [oldGala] }];
  const sheetBob = bob([T('100 Back', '1:23.90', '2026-07-11')]);
  await sync({ version: '2.4', build: BUILD, swimmers: sheetBob }, local);
  check('O1 a swim no longer in the Sheet is its own section, with the hint, and is acknowledgeable', !!sec('stale') && items('stale').length === 1 && /4 Jul 2026/.test(items('stale')[0].textContent) && /11 Jul 2026/.test(items('stale')[0].textContent) && !!items('stale')[0].querySelector('button'));
  check('O2 it holds the dialog open while unacknowledged and nothing was deleted', closeVisible() && w.eval('SWIMMERS[0].pbs.length') === 2);
  click(items('stale')[0].querySelector('button'));
  await sync({ version: '2.4', build: BUILD, swimmers: sheetBob }, local);
  check('O3 once acknowledged it stays quiet on the next sync (and the dialog is not held open)', !sec('stale') && !closeVisible());
  const seLocal = [{ id: 's1', name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs: [T('50 Free', '30.00', '2026-01-01', 'se')] }];
  await sync({ version: '2.4', build: BUILD, swimmers: bob([T('50 Free', '30.00', '2026-02-02'), T('50 Free', '25.00', '2026-01-01')]) }, seLocal);
  check('O4 SE-confirmed notes are sections too ("not re-added" and "differed"), acknowledgeable per result', !!sec('sesuppressed') && !!sec('seprotected') && items('sesuppressed')[0].querySelector('button') && items('seprotected')[0].querySelector('button'));
  const dobLocal = [{ id: 'sh_baker__bob', name: 'Bob Baker', dob: '2013-10-19', gender: 'Boys', source: 'sheet', pbs: [] }];
  await sync({ version: '2.4', build: BUILD, swimmers: [{ id: 'sh_baker__bob', name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs: [] }] }, dobLocal);
  check('O5 a corrected date of birth is its own section naming both dates and stating the Sheet wins', !!sec('dob') && /19 Oct 2013/.test(sec('dob').textContent) && /18 Oct 2013/.test(sec('dob').textContent) && /Sheet's date was used/.test(sec('dob').textContent));
  const lookLocal = [{ id: 'sh_baker__bob', name: 'Bob Baker', dob: '2010-01-01', gender: 'Boys', source: 'sheet', pbs: [] }];
  await sync({ version: '2.4', build: BUILD, swimmers: [{ id: 'sh_baker__bob', name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs: [] }] }, lookLocal);
  check('O6 a same-name / different-DOB pair is its own section, acknowledgeable', !!sec('lookalike') && /1 Jan 2010/.test(sec('lookalike').textContent) && !!items('lookalike')[0].querySelector('button'));
  await sync({ version: '2.4', build: BUILD, swimmers: bob([]), stats: {} }, []);
  w.eval('SWIMMERS=[]'); w.localStorage.setItem('coach_COUNTY_QT_FULL', ''); // QT note
  const qtNote = (() => { w.eval('COUNTY_QT=[];REGIONAL_QT=[]'); return null; })();
  await sync(full());
  check('O7 "no QT data loaded" is a section with no Acknowledge button', !!sec('qt') && !sec('qt').querySelector('button'));
  w.eval('COUNTY_QT=JSON.parse(localStorage.getItem("x")||"[]")');

  // ═══ ack store safety ═══
  w.localStorage.setItem('coach_ACK_NOTES', 'not json {{{');
  let threw = false; try { await sync(full({ warnings: [warn()] })); } catch (e) { threw = true; }
  check('X1 a corrupt acknowledged store is ignored (no crash) and the warning shows', !threw && !!sec('fast'));
  w.localStorage.setItem('coach_ACK_NOTES', JSON.stringify({ ok: { type: 'fast', label: 'fine' }, bad1: 5, bad2: { type: 'nope', label: 'x' }, ['k'.repeat(500)]: { type: 'fast', label: 'x' }, bad3: { type: 'fast', label: 123 } }));
  w.eval('showSyncModal()');
  check('X2 malformed entries (wrong shape, unknown type, oversized key, non-text label) are dropped when loaded; the good one is kept', /Acknowledged \(1\)/.test(doc.getElementById('syncAckList').querySelector('summary').textContent));
  const big = {}; for (let i = 0; i < 700; i++) big['fp' + i] = { type: 'fast', label: 'x' + i };
  w.localStorage.setItem('coach_ACK_NOTES', JSON.stringify(big)); w.eval('showSyncModal()');
  check('X3 the store is capped (500) so it cannot grow without limit', /Acknowledged \(500\)/.test(doc.getElementById('syncAckList').querySelector('summary').textContent));
  w.localStorage.removeItem('coach_ACK_NOTES');
  check('X4 acknowledgements are per browser only: not part of the backup bundle', !/coach_ACK_NOTES/.test(html.slice(html.indexOf('function downloadBackupBundle'), html.indexOf('function loadBackupFile'))));

  w.eval('COUNTY_QT=' + fs.readFileSync(path.join(dir, 'county_qt.json'), 'utf8') + '.times');
  await sync(full({ stats: { skippedTotal: 7, skippedRows: [] } }));
  check('a skipped-row total without usable details still warns and holds the modal open',
    /7 rows/.test(sec('skipped')?.textContent || '') && closeVisible());

  await sync(full({ warnings: [warn()] }));
  click(items('fast')[0].querySelector('button'));
  await sync(full({ warnings: [warn()] }));
  click(doc.querySelector('#syncAckList button'));
  check('undo during the clean-sync countdown keeps the resurfaced warning open',
    !!sec('fast') && closeVisible() && w.eval('_syncCloseTimer === null'));
  click(items('fast')[0].querySelector('button'));
  await sync({ error: true, message: 'Retry required.' });
  click(doc.querySelector('#syncAckList button'));
  check('changing an acknowledgement after a failed sync preserves its error',
    /Retry required/.test(st().textContent) && !sec('fast'));

  // ═══ unchanged behaviour ═══
  const e1 = await sync({ version: '2.3', swimmers: bob([T('50 Free', '36.00', '2026-03-14')]) });
  check('R1 an older (v2.3) payload still syncs, labelled as an older script', /synced/.test(e1.textContent) && /older script/.test(e1.textContent));
  const e2 = await sync(bob([T('50 Free', '36.00', '2026-03-14')]));
  check('R2 a bare-array payload still syncs', /synced/.test(e2.textContent));
  const e3 = await sync({ error: true, message: 'Unauthorised.' });
  check('R3 an error from the script is still a plain error line with no sections', /Unauthorised\./.test(e3.textContent) && e3.querySelectorAll('details').length === 0);
  check('R4 the page title says v2.14.x', /<title>[^<]*v2\.14\.\d+/.test(html));

  console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
  process.exit(failures ? 1 : 0);
}, 100);
