// probe_v2142.js - v2.14.2 (coach feedback on v2.14.1): (1) clearing swimmers clears the Acknowledged list; (2) the counts above the
// boxes are a laid-out stats row + labelled lines instead of one wrapped sentence; (3) the "to review" / "acknowledged" counts are in ITEMS,
// split by icon (⚠️ to review, ℹ️ for information), each line saying what it counts; (4) descriptive acknowledged labels.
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
const bobSheet = pbs => [{ name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs }];
const W = (o) => ({ name: 'Bob Baker', event: '50 Free', course: 'S', date: '2026-07-01', time: '25.00', previousBest: '36.00', previousBestDate: '2026-03-14', rec: 5, ...(o || {}) });
w.localStorage.setItem('coach_SYNC_URL', 'https://example.test/exec'); doc.getElementById('syncTokenInput').value = 't';
w.eval('SYNC_RETRY_DELAY_MS = 5');
const st = () => doc.getElementById('syncStatus');
const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
async function sync(payload, local) {
  w.eval('SWIMMERS=' + JSON.stringify(local || []));
  w.fetch = async () => ({ ok: true, status: 200, statusText: 'OK', json: async () => payload });
  doc.getElementById('syncMergeMode').value = 'keep';
  await w.startSync();
  return st();
}
const line = k => { const e = st().querySelector(`.sync-summary .sync-line[data-line="${k}"]`); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
const ACK = () => JSON.parse(w.localStorage.getItem('coach_ACK_NOTES') || '{}');
const sec = id => st().querySelector(`details[data-note="${id}"]`);

setTimeout(async () => {
  // ═══ a mixed result like the coach's screenshot: 3 fast + 2 no longer in Sheet (both ⚠️), 1 not re-added (ℹ️) ═══
  const fastWarnings = [W(), W({ time: '24.50', date: '2026-07-08' }), W({ time: '24.00', date: '2026-07-09' })];
  const fastRows = fastWarnings.map(warning => T(warning.event, warning.time, warning.date));
  const localMix = [{ id: 's1', name: 'Bob Baker', dob: '2013-10-18', gender: 'Boys', source: 'sheet', pbs: [
    T('50 Free', '30.00', '2026-01-01', 'se'), T('100 Back', '1:23.90', '2026-07-04', 'gala'), T('200 Back', '2:50.00', '2026-07-04', 'gala'), ...fastRows] }];
  const mix = () => ({ version: '2.4', build: BUILD, swimmers: bobSheet([T('50 Free', '30.00', '2026-02-02'), ...fastRows]),
    warnings: fastWarnings });
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync(mix(), localMix);
  check('M0 fixture: the three section types are present (fast, stale, sesuppressed)', !!sec('fast') && !!sec('stale') && !!sec('sesuppressed'));
  const stats = st().querySelectorAll('.sync-summary .sync-stats .sync-stat');
  check('L1 the counts are a row of separate stat chips (synced, added, updated ...), not one sentence', stats.length >= 3 && [...stats].some(c => /1 synced/.test(c.textContent)) && [...stats].some(c => /added/.test(c.textContent)) && [...stats].some(c => /updated/.test(c.textContent)));
  check('L2 a chip for kept / hidden / removed appears only when it is non-zero', ![...stats].some(c => /removed|hidden/.test(c.textContent)));
  check('L3 the results line is its own element', /Swimming results in the dashboard: 6 → 6 \(no change\)/.test((st().querySelector('.sync-summary .sync-results') || {}).textContent || ''));
  check('L4 the script line is its own, smaller element (build + history check)', /Apps Script/.test((st().querySelector('.sync-summary .sync-script') || {}).textContent || '') && /history check on/.test(st().querySelector('.sync-summary .sync-script').textContent));
  check('L5 "To review" counts ITEMS in the ⚠️ sections only, names each, and gives the total (3 + 2 = 5)', /^To review: 3 unusually fast · 2 no longer in the Sheet \(5 in total\)$/.test(line('review') || ''));
  check('L6 the ℹ️ section is counted separately under "For information", not in "To review"', /^For information: 1 not re-added$/.test(line('info') || ''));
  check('L7 with nothing acknowledged there is no "Acknowledged and hidden" line', line('acked') === null);
  check('L8 the old ambiguous sentence is gone ("N notes to review" / "N acknowledged notes hidden")', !/notes? to review|acknowledged notes? hidden/.test(st().textContent));
  // acknowledge one stale item and one fast item
  click(sec('stale').querySelector('li[data-fp] button'));
  check('L9 after acknowledging one stale swim: "Acknowledged and hidden: 1 (1 no longer in the Sheet)" and the review total drops to 4', line('acked') === 'Acknowledged and hidden: 1 (1 no longer in the Sheet)' && /\(4 in total\)/.test(line('review')));
  click(sec('fast').querySelector('li[data-fp] button'));
  check('L10 the hidden line breaks down by type once there are two kinds (1 fast, 1 stale)', /^Acknowledged and hidden: 2 \(1 unusually fast, 1 no longer in the Sheet\)$/.test(line('acked') || ''));
  click(sec('fast').querySelector('button.sync-ack-all'));
  check('L11 when a type is fully acknowledged its words leave the "To review" line', /^To review: 1 no longer in the Sheet$/.test(line('review') || '') && !/in total/.test(line('review')));
  click(sec('stale').querySelector('li[data-fp] button'));
  check('L12 with every ⚠️ item acknowledged the "To review" line is gone (only ℹ️ remains)', line('review') === null && line('info') === 'For information: 1 not re-added');

  // ═══ one section only: no "in total" ═══
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync({ version: '2.4', build: BUILD, swimmers: bobSheet([T('50 Free', '36.00', '2026-03-14'), T('50 Free', '25.00', '2026-07-01')]), warnings: [W()] }, []);
  check('L13 a single section reads "To review: 1 unusually fast" (no total)', line('review') === 'To review: 1 unusually fast');
  check('L14 nothing at all to report: no lines and no stray labels', (await sync({ version: '2.4', build: BUILD, swimmers: bobSheet([T('50 Free', '36.00', '2026-03-14')]) }, []), line('review') === null && line('info') === null && line('acked') === null));
  // problems (build mismatch / skipped rows / QT) count in To review as items too
  await sync({ version: '2.4', build: '2.2.4-b1', swimmers: bobSheet([T('50 Free', '36.00', '2026-03-14')]),
    stats: { skippedRows: [{ row: 5, rec: 3, reason: 'time', name: 'A, B', detail: 'x' }, { row: 6, rec: 4, reason: 'time', name: 'C, D', detail: 'y' }], skippedTotal: 7 } }, []);
  check('L15 a build mismatch and skipped rows count in "To review" (skipped by its true total, 7)', /^To review: Apps Script build mismatch · 7 skipped rows \(8 in total\)$/.test(line('review') || ''));

  // ═══ descriptive acknowledged labels ═══
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync(mix(), localMix);
  click(sec('sesuppressed').querySelector('li[data-fp] button'));
  const lbl = Object.values(ACK()).map(v => v.label).join('|');
  check('D1 the stored label says what was acknowledged, not just "not re-added"', /Bob Baker/.test(lbl) && /already confirmed by the SE report/.test(lbl) && /not re-added/.test(lbl));
  w.eval('showSyncModal()');
  check('D2 and the Acknowledged list shows that full sentence', /already confirmed by the SE report/.test(doc.getElementById('syncAckList').textContent));

  // ═══ clearing swimmers clears the Acknowledged list ═══
  const seed = () => { w.localStorage.setItem('coach_ACK_NOTES', JSON.stringify({ a: { type: 'fast', label: 'one', at: 1 }, b: { type: 'stale', label: 'two', at: 2 } })); w.eval('SWIMMERS=' + JSON.stringify(localMix)); w.eval('showSyncModal()'); };
  seed();
  check('C0 fixture: the list shows 2 acknowledged items', /Acknowledged \(2\)/.test(doc.getElementById('syncAckList').textContent));
  w.confirm = () => false; w.clearData('swimmers');
  check('C1 cancelling the confirmation clears nothing (swimmers and acknowledgements stay)', w.eval('SWIMMERS.length') === 1 && Object.keys(ACK()).length === 2);
  w.confirm = () => true; w.clearData('county');
  check('C2 clearing only County QT leaves the acknowledgements alone', Object.keys(ACK()).length === 2);
  w.eval('showSyncModal()');
  w.clearData('swimmers');
  check('C3 Manage Data > Clear (swimmers) removes the acknowledged store', w.localStorage.getItem('coach_ACK_NOTES') === null && w.eval('SWIMMERS.length') === 0);
  check('C4 ...and the Acknowledged list in the sync dialog is hidden at once', doc.getElementById('syncAckList').style.display === 'none');
  seed(); w.clearData('all');
  check('C5 Clear All Data removes the acknowledged store and hides the list too', w.localStorage.getItem('coach_ACK_NOTES') === null && doc.getElementById('syncAckList').style.display === 'none');
  seed(); w.clearData('regional');
  check('C6 clearing only Regional QT leaves them alone', Object.keys(ACK()).length === 2);
  w.localStorage.removeItem('coach_ACK_NOTES');
  await sync({ version: '2.4', build: BUILD, swimmers: bobSheet([T('50 Free', '36.00', '2026-03-14'), T('50 Free', '25.00', '2026-07-01')]), warnings: [W()] }, []);
  check('C7 after clearing, a previously acknowledged warning shows again on the next sync', !!sec('fast'));

  check('R1 page title says v2.14.2 or later', /<title>[^<]*v2\.14\.([2-9]|\d{2})/.test(html));
  console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
  process.exit(failures ? 1 : 0);
}, 100);
