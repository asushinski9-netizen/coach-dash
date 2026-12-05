// Drive the same sync, acknowledgement and undo handlers used in the dashboard.
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const { indexFile } = require('../helpers/paths');
const dom = new JSDOM(fs.readFileSync(indexFile, 'utf8'), { runScripts: 'dangerously', url: 'https://example.test/' });
const w = dom.window, doc = w.document;
const swim = (date, time, source) => ({ event: '50 Free', course: 'S', date, time, source });
const swimmer = (id, dob, pbs = [], se = '10101') => ({ id, dob, name: 'Fixture Twin', gender: 'Girls', pbs, se });
const a = (pbs, se) => swimmer('first', '2012-01-01', pbs, se);
const b = (pbs, se) => swimmer('second', '2013-01-01', pbs, se);
const day = '2026-03-02', later = '2026-03-09';
const official = swim(day, '31.00', 'se');
const protectedRow = swim(day, '30.00');
const suppressedRow = swim(later, '31.00');
let failed = 0;
function check(label, value) {
  console.log((value ? 'PASS ' : 'FAIL ') + label);
  if (!value) failed++;
}
async function sync(local, sheet, warnings = []) {
  if (local) w.eval('SWIMMERS=' + JSON.stringify(local));
  w.fetch = async () => ({ ok: true, json: async () => structuredClone({ version: '2.4', build: '2.2.4-b5', swimmers: sheet, warnings }) });
  await w.startSync();
}
const section = type => doc.querySelector('#syncStatus details[data-note="' + type + '"]');
const rows = type => [...(section(type)?.querySelectorAll('li') || [])];
const ack = (type, index = 0) => rows(type)[index]?.querySelector('button')?.click();
const reset = () => w.localStorage.removeItem('coach_ACK_NOTES');
async function run() {
  w.localStorage.setItem('coach_SYNC_URL', 'https://example.test/exec');
  doc.getElementById('syncTokenInput').value = 'fixture';
  for (const [type, original, changed] of [
    ['seconflict', s => s([], '20202'), s => s([], '30303')],
    ['seprotected', s => s([protectedRow]), s => s([swim(day, '29.00')])],
    ['sesuppressed', s => s([suppressedRow]), s => s([swim('2026-04-01', '31.00')])]
  ]) {
    reset();
    const local = [a([official]), b([official])];
    await sync(local, [original(a), original(b)]);
    check(type + ' produces separate actionable rows for namesakes', rows(type).length === 2 && rows(type).every(li => li.querySelector('button')));
    ack(type);
    await sync(local, [original(b), original(a)]);
    check(type + ' hides just one unchanged warning after reversing roster order', rows(type).length === 1 && rows(type)[0].textContent.includes('1 Jan 2013'));
    await sync(local, [original(b), changed(a)]);
    check(type + ' shows a changed warning for the acknowledged swimmer and the other swimmer', rows(type).length === 2);
    await sync(local, [original(a), original(b)]);
    doc.querySelector('#syncAckList .sync-unack-btn')?.click();
    check(type + ' undo restores only the saved item', rows(type).length === 2 && Object.keys(JSON.parse(w.localStorage.getItem('coach_ACK_NOTES') || '{}')).length === 0);
  }
  reset();
  await sync([a([official])], [a([protectedRow, swim(day, '29.50'), suppressedRow])]);
  check('two independent discrepancies on one swimmer have two controls', rows('seprotected').length === 2);
  ack('seprotected'); ack('sesuppressed');
  await sync([a([official])], [a([protectedRow, swim(day, '29.50'), suppressedRow])]);
  check('acknowledging one discrepancy leaves the other visible', rows('seprotected').length === 1 && !section('sesuppressed'));
  await sync([a([swim(day, '32.00', 'se')])], [a([protectedRow])]);
  check('changed official time resurfaces the same Sheet discrepancy', rows('seprotected').length === 1);
  await sync([a([swim('2026-02-02', '31.00', 'se')])], [a([suppressedRow])]);
  check('changed official date resurfaces a suppressed Sheet result', rows('sesuppressed').length === 1);
  reset();
  w.localStorage.setItem('coach_ACK_NOTES', JSON.stringify({ 'seprotected|Fixture Twin': { type: 'seprotected', label: 'Old summary', at: 1 } }));
  await sync([a([official])], [a([protectedRow])]);
  check('a legacy name-only acknowledgement cannot hide a new discrepancy', rows('seprotected').length === 1);

  reset();
  await sync([a([], '10101')], [a([], '20202')]);
  ack('seconflict');
  await sync([a([], '30303')], [a([], '20202')]);
  check('the previous membership number is part of the transition', rows('seconflict').length === 1);
  reset();
  const anotherDate = swim('2025-12-12', '31.00', 'se');
  await sync([a([official, anotherDate])], [a([suppressedRow])]);
  ack('sesuppressed');
  await sync([a([anotherDate, official])], [a([suppressedRow])]);
  check('reordering matching official dates preserves the acknowledgement', !section('sesuppressed'));
  await sync([a([official])], [a([suppressedRow])]);
  check('a change to the set of matching official dates resurfaces the warning', rows('sesuppressed').length === 1);

  reset();
  const fast = { ...protectedRow, name: 'Fixture Twin', previousBest: '37.00', previousBestDate: '2026-02-01' };
  await sync([], [a([protectedRow]), b([])], [fast]);
  ack('fast');
  await sync(null, [a([protectedRow]), b([])], [{ ...fast, rec: 77 }]);
  check('renumbered Sheet record keeps an unchanged warning hidden', !section('fast'));
  await sync(null, [a([]), b([protectedRow])], [fast]);
  check('a fast swim attributed to a different namesake is visible', rows('fast').length === 1 && rows('fast')[0].querySelector('button'));
  await sync(null, [a([protectedRow]), b([])], [{ ...fast, previousBest: '38.00' }]);
  check('a changed fast-swim comparison baseline resurfaces', rows('fast').length === 1);
  await sync(null, [a([protectedRow]), b([protectedRow])], [fast, fast]);
  check('indistinguishable fast swims remain individually visible without acknowledgement', rows('fast').length === 2 && !section('fast')?.querySelector('button'));

  reset();
  const secondFast = { ...fast, time: '29.00' };
  await sync([], [a([protectedRow, swim(day, '29.00')])], [fast, secondFast, { ...fast, name: 'Unknown swimmer' }]);
  section('fast')?.querySelector('.sync-ack-all')?.click();
  check('section acknowledgement leaves unidentified warnings visible', rows('fast').length === 1 && !rows('fast')[0].querySelector('button'));
  await sync([], [a([])], [fast]);
  check('a name alone cannot identify a fast swim', rows('fast').length === 1 && !rows('fast')[0].querySelector('button'));
  await sync([], [a([protectedRow])], [{ ...fast, previousBestDate: '2026-01-02' }]);
  check('a different comparison date resurfaces the fast swim', rows('fast').length === 1);

  await sync([], [a([protectedRow])], [{ ...fast, previousBestDate: '' }]);
  check('an incomplete comparison stays visible without acknowledgement', rows('fast').length === 1 && !rows('fast')[0].querySelector('button'));

  reset();
  await sync([a([protectedRow]), b([protectedRow])], [a([]), b([])]);
  check('orphaned swims for namesakes have independent controls', rows('stale').length === 2);
  ack('stale');
  await sync(null, [b([]), a([])]);
  check('unchanged orphan stays hidden for only one swimmer', rows('stale').length === 1);
  await sync(null, [a([swim(day,'30.50')]), b([])]);
  check('changed Sheet evidence resurfaces the missing swim', rows('stale').length === 2);
  ack('stale');
  await sync(null, [a([swim(day,'30.50')]), b([])]);
  check('same Sheet evidence on the next real sync remains acknowledged', rows('stale').length === 1);

  reset();
  const other = swimmer('sheet', '2009-01-02');
  await sync([a([]), b([])], [other]);
  check('lookalike warnings for two local swimmers are independent', rows('lookalike').length === 2);
  ack('lookalike');
  await sync(null, [other]);
  check('unchanged lookalike pair stays hidden', rows('lookalike').length === 1);
  await sync(null, [{ ...other, dob: '2007-04-05' }]);
  check('a different namesake pairing resurfaces', rows('lookalike').length >= 2);
  await sync([a([])], [other, swimmer('other-sheet', '2007-04-05')]);
  check('an additional same-name Sheet candidate is visible alongside an acknowledged pair',
    rows('lookalike').length === 1 && rows('lookalike')[0].textContent.includes('5 Apr 2007'));
  reset();
  await sync([a([official])], [a([protectedRow, suppressedRow])]);
  const saved = JSON.parse(w.localStorage.getItem('coach_SWIMMERS'));
  ack('seprotected'); ack('sesuppressed');
  check('acknowledgement leaves the saved roster and protected result intact',
    saved[0].pbs.length === 1 && saved[0].pbs[0].source === 'se' &&
    JSON.stringify(saved) === w.localStorage.getItem('coach_SWIMMERS'));
  w.fetch = async () => ({ ok: true, json: async () => ({
    version: '2.4', build: 'older', swimmers: [a([]), { name: 'Invalid fixture' }], stats: { skippedTotal: 4 }
  }) });
  await w.startSync();
  for (const type of ['build', 'skipped', 'qt', 'sanitise']) {
    check(type + ' remains visible and cannot be acknowledged individually or in bulk',
      !!section(type) && !section(type).querySelector('button'));
  }
  dom.window.close();
  process.exitCode = failed ? 1 : 0;
}
run().catch(e => { dom.window.close(); console.error(e); process.exitCode = 1; });
