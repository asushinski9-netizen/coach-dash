// Exercise the real upload, conflict and restore handlers with synthetic JSON.
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const { indexFile } = require('../helpers/paths');
const { window: w } = new JSDOM(fs.readFileSync(indexFile, 'utf8'), {
  url: 'https://example.test/', runScripts: 'dangerously'
});
const ackKey = 'coach_ACK_NOTES';
const swimmer = {
  name: 'Fixture One', dob: '2012-01-01', gender: 'Boys', id: 'fixture',
  pbs: [
    { course: 'S', event: '50 Free', date: '2026-01-10', time: '32.10', source: 'se',
      replaced: ['32.12'], removed: [{ date: '2026-01-08', time: '32.12' }] },
    { course: 'S', event: '50 Free', date: '2026-01-10', time: '32.18', source: 'gala' }
  ]
};
const seed = () => w.localStorage.setItem(ackKey, JSON.stringify({ old: { type: 'fast', at: 1, label: 'Fixture' } }));
const acknowledged = () => w.localStorage.getItem(ackKey) !== null;
let failures = 0;
function check(description, ok) {
  console.log((ok ? 'PASS ' : 'FAIL ') + description);
  if (!ok) failures++;
}

// Isolate file selection only. The normal parsing, confirmation and commit paths run.
async function upload(handler, data) {
  w.readJsonFile = async () => structuredClone(data);
  handler();
  await new Promise(resolve => setImmediate(resolve));
}

async function run() {
  w.HTMLElement.prototype.scrollIntoView = () => {};
  seed();
  w.confirm = () => true;
  await upload(w.loadBackupFile, { unrelated: [] });
  check('unrecognised backup leaves acknowledgements intact', acknowledged());
  w.confirm = () => false;
  await upload(w.loadBackupFile, { swimmers: [swimmer] });
  check('cancelled restore keeps the roster and acknowledgements', acknowledged() && !w.localStorage.getItem('coach_SWIMMERS'));
  w.confirm = () => true;
  await upload(w.loadBackupFile, { countyQt: { times: [] } });
  check('QT-only restore preserves acknowledgements', acknowledged());

  const originalSave = w.lsSet;
  w.lsSet = (key, value) => key === 'coach_SWIMMERS' ? false : originalSave(key, value);
  await upload(w.loadBackupFile, { swimmers: [swimmer] });
  check('failed swimmer restore keeps acknowledgements', acknowledged());
  w.lsSet = originalSave;
  const saveQT = w.saveQTToStorage;
  w.saveQTToStorage = () => false;
  await upload(w.loadBackupFile, { swimmers: [swimmer], regionalQt: { times: [] } });
  check('partly saved backup retains acknowledgements for retry', acknowledged());
  w.saveQTToStorage = saveQT;
  await upload(w.loadBackupFile, { version: 'coach-dashboard-backup-1', swimmers: [swimmer], countyQt: { times: [] } });
  check('successful swimmer restore clears acknowledgements', !acknowledged());
  const roster = JSON.parse(w.localStorage.getItem('coach_SWIMMERS'));
  check('existing backup retains distinct same-day swims, SE source and remembered overrides',
    JSON.stringify(roster[0].pbs) === JSON.stringify(swimmer.pbs));

  seed();
  await upload(w.loadSwimmersFile, [swimmer]);
  w.cancelDataConflict();
  check('cancelling upload conflict keeps acknowledgements', acknowledged());
  await upload(w.loadSwimmersFile, [swimmer]);
  w.resolveDataConflict('merge');
  check('swimmer upload Merge preserves acknowledgements', acknowledged());
  await upload(w.loadSwimmersFile, [swimmer]);
  w.lsSet = () => false;
  w.resolveDataConflict('replace');
  check('failed swimmer upload Replace preserves acknowledgements', acknowledged());
  w.lsSet = originalSave;
  await upload(w.loadSwimmersFile, [swimmer]);
  w.resolveDataConflict('replace');
  check('confirmed and saved swimmer upload Replace clears acknowledgements', !acknowledged());
  seed();
  await upload(w.loadBackupFile, { swimmers: [] });
  check('confirmed empty roster restore clears acknowledgements and persists zero swimmers',
    !acknowledged() && w.localStorage.getItem('coach_SWIMMERS') === '[]');
  w.close();
  process.exitCode = failures ? 1 : 0;
}
run().catch(error => { w.close(); console.error(error); process.exitCode = 1; });
