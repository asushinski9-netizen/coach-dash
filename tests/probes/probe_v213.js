// probe_v213.js - v2.13 step 2: review-screen polish requested by the coach in the v2.12.11 UAT.
//  #29 Probable duplicates: each radio on its own row, bold choice name then what it does (like Time conflicts).
//  #30 Conflict note: a lightning bolt next to "faster", a turtle next to "slower".
//  #28 Wording: "swimming results" wherever the UI means swims on file (SE review, summary, sync notes);
//      "PB" is kept only where it means a personal best.
const { indexFile, qualifyingTimes } = require('../helpers/paths');
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync(indexFile, 'utf8');
let failures = 0;
const check = (d, c) => { console.log(c ? 'PASS -' : 'FAIL -', d); if (!c) failures++; };
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', beforeParse(w) {
  w.localStorage.setItem('coach_COUNTY_QT_FULL', fs.readFileSync(path.join(qualifyingTimes, 'county_qt.json'), 'utf8'));
  w.localStorage.setItem('coach_REGIONAL_QT_FULL', fs.readFileSync(path.join(qualifyingTimes, 'regional_qt.json'), 'utf8'));
} });
const w = dom.window, doc = w.document;
const BUILD = (html.match(/EXPECTED_SCRIPT_BUILD = '([^']+)'/) || [])[1];
const P = (ev, t, d, src) => ({ event: ev, course: 'S', time: t, ...(d ? { date: d } : {}), ...(src ? { source: src } : {}) });
const hdr = ['Rank', 'Event', 'Best Time', 'P/F/T', 'Date', 'Meet Name'];
const seRows = (events, name) => [hdr, [(name || 'Test, Nicole') + ': 12/10/2014  (Open/Girl 11) 1234567', '', '', '', '', ''],
  ...events.map(([ev, t, d]) => ['1', ev, t + 'S', 'F', d, 'Meet X'])];
const file = new w.File(['x'], 'sc.xlsx');
const setFiles = (el, f) => Object.defineProperty(el, 'files', { value: Object.assign({ length: f.length, item: i => f[i] }, f), configurable: true });
async function load(pbs, rows, extra) {
  w.eval('SWIMMERS=' + JSON.stringify([{ id: 'n', name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', source: 'sheet', pbs, ...(extra || {}) }]));
  w.readXlsxRows = async () => ({ sheetName: 'x', rows });
  w.showSeImportModal(); setFiles(doc.getElementById('seImportFileInput'), [file]); await w.handleSeImportFileChange();
  return w.eval('_seImport.matches[0]');
}
const text = () => doc.getElementById('seImportBody').textContent.replace(/\s+/g, ' ');
const OLD_WORDING = /\bPBs?\b|PB\(s\)|PB result|PB record/;
const dupRadios = () => [...doc.querySelectorAll('#seImportBody [data-keep="dups"] input[type=radio]')];
const labelOf = r => r.closest('label');

setTimeout(async () => {
  // ═══ #29 Probable duplicates: stacked, bold name + outcome ═══
  const one = [P('50 Free', '43.50', '2025-07-01', 'gala')];
  let m = await load(one, seRows([['50 Free', '43.50', '22/02/2025']]));
  let rs = dupRadios();
  check('#29 single candidate: still 3 radios', rs.length === 3);
  check('#29 each radio is on its OWN row: the radios share one column-direction container (like Time conflicts)',
    rs.length === 3 && new Set(rs.map(r => labelOf(r).parentElement)).size === 1 && labelOf(rs[0]).parentElement.style.flexDirection === 'column');
  check('#29 the choice name is bold (first element of each label is <strong>) and is Skip / Replace / Import separately',
    rs.map(r => { const s = labelOf(r).querySelector('strong'); return s && labelOf(r).firstElementChild.nextElementSibling === null ? s.textContent : (s ? s.textContent : null); }).join('|') === 'Skip|Replace|Import separately');
  const lab = rs.map(r => labelOf(r).textContent.replace(/\s+/g, ' ').trim());
  check('#29 Skip says what it does', /^Skip - keep the existing entry and don't import the SE swim$/.test(lab[0]));
  check('#29 Replace says what it does, with both dates', /^Replace - move the 1 Jul 2025 entry to the SE date 22 Feb 2025$/.test(lab[1]));
  check('#29 Import separately says what it does', /^Import separately - keep the existing entry and also add the SE swim dated 22 Feb 2025 as its own result$/.test(lab[2]));
  // behaviour unchanged
  rs[1].checked = true; rs[1].dispatchEvent(new w.Event('change', { bubbles: true }));
  check('#29 clicking a radio still sets the choice (Replace)', w.seGetDupChoice(w.eval('_seImport.matches[0]'), 0) === 'replace' || Object.values(w.eval('_seImport.matches[0]._dupChoice || {}')).includes('replace'));
  w.hideSeImportModal();

  const two = [P('50 Free', '43.50', '2025-07-01', 'gala'), P('50 Free', '43.50', '2025-09-28', 'gala')];
  m = await load(two, seRows([['50 Free', '43.50', '22/02/2025']]));
  rs = dupRadios();
  const lab2 = rs.map(r => labelOf(r).textContent.replace(/\s+/g, ' ').trim());
  const nm2 = rs.map(r => (labelOf(r).querySelector('strong') || {}).textContent);
  check('#29 two candidates: 5 radios named Skip / Replace / Replace / Merge / Import separately', rs.length === 5 && nm2.join('|') === 'Skip|Replace|Replace|Merge|Import separately');
  check('#29 ...each Replace names the entry it moves, and they are different', /move the 1 Jul 2025 entry to the SE date 22 Feb 2025/.test(lab2[1]) && /move the 28 Sep 2025 entry to the SE date 22 Feb 2025/.test(lab2[2]));
  check('#29 ...Merge says it removes the extra on-file entry and keeps one SE swim', /^Merge - .*remove[s]? 1 duplicate/.test(lab2[3]) && /SE swim/.test(lab2[3]));
  check('#29 ...all stacked in one column container', new Set(rs.map(r => labelOf(r).parentElement)).size === 1 && labelOf(rs[0]).parentElement.style.flexDirection === 'column');
  w.hideSeImportModal();

  // ═══ #30 speed emoji on the conflict note ═══
  const D = '2026-07-05';
  m = await load([P('200 Free', '3:13.52', D, 'gala')], seRows([['200 Free', '3:11.36', '05/07/2026']]));
  let warn = [...doc.querySelectorAll('#seImportBody .se-note-warn')].map(n => n.textContent.replace(/\s+/g, ' ').trim()).find(t => /SE time is/.test(t));
  check('#30 faster: a lightning bolt sits right after the word "faster"', !!warn && /faster ⚡/.test(warn) && !/🐢/.test(warn));
  check('#30 ...and the rest of the sentence is unchanged', /SE time is 2\.16s faster ⚡ than the swimmer's best in the dashboard \(3:13\.52\), so Keep existing leaves the swimmer's best at 3:13\.52\./.test(warn));
  w.hideSeImportModal();
  m = await load([P('50 Free', '30.37', D, 'gala')], seRows([['50 Free', '30.75', '05/07/2026']]));
  warn = [...doc.querySelectorAll('#seImportBody .se-note-warn')].map(n => n.textContent.replace(/\s+/g, ' ').trim()).find(t => /SE time is/.test(t));
  check('#30 slower: a turtle sits right after the word "slower"', !!warn && /slower 🐢/.test(warn) && !/⚡/.test(warn));
  check('#30 ...and the rest of the sentence (incl. the "make the best slower" warning) is unchanged', /SE time is 0\.38s slower 🐢 than the swimmer's best in the dashboard \(30\.37\)\./.test(warn) && /would make the swimmer's best time in the dashboard slower/.test(warn));
  check('#30 the emoji is decorative: wrapped aria-hidden so a screen reader just reads "faster"/"slower"', [...doc.querySelectorAll('#seImportBody .se-note-warn span[aria-hidden="true"]')].some(s => s.textContent === '🐢'));
  w.hideSeImportModal();
  m = await load([P('50 Free', '30.37', D, 'gala')], seRows([['50 Free', '30.37', '05/07/2026']]));
  check('#30 no speed emoji anywhere when there is no time difference', !/⚡|🐢/.test(text()));
  w.hideSeImportModal();

  // ═══ #28 wording: swimming results, not "PB results" ═══
  // review: adds + an update (replace) + the tick explainer + conflicts
  const roster = [P('50 Free', '43.50', '2025-07-01', 'gala'), P('100 Free', '1:30.00', '2026-07-05', 'gala')];
  const ev = [['50 Free', '43.50', '22/02/2025'], ['100 Free', '1:28.00', '05/07/2026'], ['200 Free', '3:00.00', '01/03/2026']];
  m = await load(roster, seRows(ev));
  w.seSetAllDupChoices(0, 'replace');
  let t = text();
  check('#28 review: no "PB result(s)" / "PB record(s)" / "PB(s)" wording', !OLD_WORDING.test(t));
  check('#28 review: new results are described as swimming results (summary line and the note)', /new swimming result\(s\) will be added/.test(t) && /add \d+ new swimming result\(s\)/.test(t));
  check('#28 review: updates are described as swimming results', /existing swimming result\(s\) will be updated/.test(t) && /update \d+ existing swimming result\(s\)/.test(t));
  w.seApplyImport(); t = text();
  check('#28 summary: no PB wording', !OLD_WORDING.test(t));
  check('#28 summary: "new swimming result(s) added" and the updated line say swimming results', /\d+ new swimming result\(s\) added/.test(t) && /existing swimming result\(s\) updated with the SE report's real date/.test(t));
  w.hideSeImportModal();
  // a conflict decision summary
  m = await load([P('50 Free', '30.37', D, 'gala')], seRows([['50 Free', '30.00', '05/07/2026']]));
  const o = w.seComputeOutcomes(m).find(x => x.outcome === 'conflict');
  w.seSetDecision(w.seDecisionKey('1234567', o) , 'incoming'); // wrong scope key is harmless; set the real one below
  w.seSetAllDecisions(0, 'incoming'); w.seApplyImport(); t = text();
  check('#28 summary (conflict updated): reads "swimming result(s) updated to the SE report\'s time"', !OLD_WORDING.test(t) && /swimming result\(s\) updated to the SE report's time/.test(t));
  w.hideSeImportModal();
  m = await load([P('50 Free', '30.37', D, 'gala')], seRows([['50 Free', '30.00', '05/07/2026']]));
  w.seApplyImport(); t = text();
  check('#28 summary (conflict kept): reads "swimming result(s) kept as recorded"', !OLD_WORDING.test(t) && /swimming result\(s\) kept as recorded/.test(t));
  w.hideSeImportModal();
  // tick explainer on a suggested match
  m = await load([], seRows([['50 Free', '43.50', '22/02/2025']], 'Test, Nicholas'), { name: 'Nic Test' });
  t = text();
  check('#28 tick explainer: "imports swimming results", not "PB times"', /Ticking a box imports swimming results/.test(t) && !OLD_WORDING.test(t));
  w.hideSeImportModal();
  // nothing-to-import note
  m = await load([P('50 Free', '43.50', '2025-02-22', 'se')], seRows([['50 Free', '43.50', '22/02/2025']]), { se: '1234567' });
  t = text();
  check('#28 nothing-to-import note: no PB wording', /Nothing to import/.test(t) && !OLD_WORDING.test(t));
  w.hideSeImportModal();
  // static Manage Data card + wizard intro
  const card = doc.body.innerHTML.match(/SE PB Report Import<\/div>[\s\S]{0,900}/)[0];
  check('#28 Manage Data SE card: says it adds or reconciles swimming results (the card TITLE keeps "SE PB Report", the report\'s own name)', /adds or\s+reconciles swimming results/.test(card) && !/reconciles PB times/.test(card));
  w.showSeImportModal(); t = text();
  check('#28 wizard intro: no "PB" wording (the report is still called a Top Times report)', !OLD_WORDING.test(t));
  w.hideSeImportModal();

  // sync note + upload-merge note
  w.localStorage.setItem('coach_SYNC_URL', 'https://example.test/exec'); doc.getElementById('syncTokenInput').value = 't';
  const seEntry = { ...P('100 Back', '1:23.90', D, 'se') };
  w.eval('SWIMMERS=' + JSON.stringify([{ id: 'n', name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', source: 'sheet', pbs: [seEntry] }]));
  const sheetPbs = [P('100 Back', '1:22.00', D), P('100 Back', '1:23.90', '2026-02-02')];   // faster same day (protected) + same time other date (suppressed)
  w.fetch = async () => ({ ok: true, status: 200, statusText: 'OK', json: async () => ({ version: '2.4', build: BUILD, swimmers: [{ name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', pbs: sheetPbs }] }) });
  doc.getElementById('syncMergeMode').value = 'keep'; await w.startSync();
  let st = doc.getElementById('syncStatus').textContent;
  check('#28 sync: the protected and suppressed notes both appear', /differed from the Google Sheet/.test(st) && /not re-added/.test(st));
  check('#28 sync: those notes say "swimming result(s)" and have no PB wording', /1 SE-confirmed swimming result differed/.test(st) && /1 Google Sheet swimming result not re-added/.test(st) && !OLD_WORDING.test(st));
  w.eval('SWIMMERS=' + JSON.stringify([{ id: 'n', name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', source: 'sheet', pbs: [seEntry] }]));
  w.applySwimmersUpload([{ name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', pbs: sheetPbs }], 'merge', '');
  st = doc.getElementById('dataStatus').textContent;
  check('#28 upload-merge: protected and suppressed notes say "swimming result(s)" with no PB wording', /SE-confirmed swimming result\(s\) differed/.test(st) && /swimming result\(s\) in this file match/.test(st) && !OLD_WORDING.test(st));

  // Keep/Hide/Remove help text and the Remove confirmation also mean swims on file
  const helpSrc = html.slice(html.indexOf('Swimmers on the dashboard but not in the Google Sheet'), html.indexOf('id="syncStatus"'));
  check('#28 sync Keep/Hide/Remove help: no PB wording, says swimming results', !/\bPBs?\b/.test(helpSrc.replace(/<[^>]+>/g, ' ')) && /Remove \(delete swimmer and all their swimming results\)/.test(helpSrc) && /SE-imported swimming results are always kept/.test(helpSrc.replace(/\s+/g, ' ')) && /<em>all<\/em> their swimming results/.test(helpSrc));
  w.eval('SWIMMERS=' + JSON.stringify([
    { id: 'x1', name: 'Many Swims', dob: '2012-01-01', gender: 'Boys', source: 'sheet', pbs: [P('50 Free', '30.00', D), P('50 Free', '31.00', D), P('100 Free', '65.00', D)] },
    { id: 'x2', name: 'One Swim', dob: '2012-02-02', gender: 'Girls', source: 'sheet', pbs: [P('50 Back', '40.00', D)] }]));
  const warnMsg = w.buildRemoveWarning(w.findSwimmersRemovedBySync([]));
  check('#28 Remove confirmation: counts are swimming results, singular/plural correct, no PB wording',
    /Many Swims \(3 swimming results\)/.test(warnMsg) && /One Swim \(1 swimming result\)/.test(warnMsg) && /ALL 4 of their swimming results/.test(warnMsg) && !/\bPBs?\b/.test(warnMsg));
  w.eval('SWIMMERS=' + JSON.stringify([{ id: 'x2', name: 'One Swim', dob: '2012-02-02', gender: 'Girls', source: 'sheet', pbs: [P('50 Back', '40.00', D)] }]));
  check('#28 Remove confirmation: one swimmer with one result reads "ALL 1 of their swimming result"', /ALL 1 of their swimming result /.test(w.buildRemoveWarning(w.findSwimmersRemovedBySync([]))));

  // ═══ Regression (found in coach UAT of v2.13.1): the duplicates rows were NESTED inside each other because the
  // choices <div> was left unclosed. jsdom repairs unclosed tags silently, so check structure explicitly.
  {
    const hdr2 = (n, dob, g, se) => [n + ': ' + dob + '  (Open/' + g + ' 11) ' + se, '', '', '', '', ''];
    const rows2 = [hdr, hdr2('Test, Nicole', '12/10/2014', 'Girl', '1234567'),
      ['1', '50 Free', '43.50S', 'F', '22/02/2025', 'M'], ['1', '100 Free', '1:30.00S', 'F', '22/02/2025', 'M'], ['1', '200 Free', '3:10.00S', 'F', '22/02/2025', 'M'],
      hdr2('Other, Pat', '03/03/2013', 'Boy', '7654321'),
      ['1', '50 Free', '40.00S', 'F', '22/02/2025', 'M'], ['1', '100 Free', '1:20.00S', 'F', '22/02/2025', 'M'], ['1', '200 Free', '2:50.00S', 'F', '22/02/2025', 'M']];
    const trio = [P('50 Free', '43.50', '2025-07-01', 'gala'), P('100 Free', '1:30.00', '2025-07-01', 'gala'), P('200 Free', '3:10.00', '2025-07-01', 'gala')];
    const trio2 = [P('50 Free', '40.00', '2025-07-01', 'gala'), P('100 Free', '1:20.00', '2025-07-01', 'gala'), P('200 Free', '2:50.00', '2025-07-01', 'gala')];
    w.eval('SWIMMERS=' + JSON.stringify([
      { id: 'n', name: 'Nicole Test', dob: '2014-10-12', gender: 'Girls', source: 'sheet', se: '1234567', pbs: trio },
      { id: 'p', name: 'Pat Other', dob: '2013-03-03', gender: 'Boys', source: 'sheet', se: '7654321', pbs: trio2 }]));
    w.readXlsxRows = async () => ({ sheetName: 'x', rows: rows2 });
    w.showSeImportModal(); setFiles(doc.getElementById('seImportFileInput'), [file]); await w.handleSeImportFileChange();
    const list = doc.querySelector('#seImportBody [data-keep="dups"]');
    const swRows = [...list.children];
    check('nesting: the duplicates list has exactly one row per swimmer (2), each a direct child of the list', swRows.length === 2 && swRows.every(r => r.classList.contains('pb-event-row')));
    check('nesting: no row contains another row (querySelectorAll finds exactly 2 in total)', list.querySelectorAll('.pb-event-row').length === 2);
    check('nesting: inside a swimmer row the 3 duplicates are siblings (name row + button row + 3 blocks = 5 children), 3 radios each',
      swRows.every(r => r.children.length === 5 && [...r.children].slice(2).every(c => c.querySelectorAll('input[type=radio]').length === 3)));
    check('nesting: every choices container holds exactly its own 3 radios (none contains a following duplicate)',
      [...list.querySelectorAll('input[type=radio]')].map(r => r.closest('label').parentElement).every(p => p.querySelectorAll('input[type=radio]').length === 3));
    const bal = str => (str.match(/<div[\s>]/g) || []).length === (str.match(/<\/div>/g) || []).length;
    check('balance: the whole review step has as many </div> as <div> (duplicates + conflicts + notes)', bal(w.seRenderReviewStep()));
    w.seSetAllDupChoices(0, 'separate'); w.seSetAllDupChoices(1, 'replace');
    check('balance: still balanced after choices change', bal(w.seRenderReviewStep()));
    w.hideSeImportModal();
    // the two-candidate (5 radio) variant must balance too
    await load(two, seRows([['50 Free', '43.50', '22/02/2025']]));
    check('balance: the two-candidate duplicate variant is balanced', bal(w.seRenderReviewStep()));
    w.hideSeImportModal();
    await load([P('200 Free', '3:13.52', '2025-11-29', 'gala'), P('200 Free', '3:13.52', D, 'gala')], seRows([['200 Free', '3:11.36', '05/07/2026']]));
    check('balance: the conflict variant (4 choices, notes) is balanced', bal(w.seRenderReviewStep()));
    w.hideSeImportModal();
  }

  // ═══ v2.13.3: "on file" -> "in the dashboard" (the review is opened from an SE file, so "on file" read as "in the
  // imported file"), and "your" -> the swimmer's / the dashboard's (the time belongs to the swimmer, not the coach). ═══
  {
    const BAD = /\bon[- ]file\b|\byour (best|time|existing|records?|roster|swimmer)\b/i;
    const clean = (label, t) => check('v2.13.3 wording: ' + label + ' has no "on file" / swimmer-data "your"', !BAD.test(t) || (console.log('   offending:', (t.match(new RegExp('.{0,50}(' + BAD.source + ').{0,40}', 'i')) || [''])[0]), false));
    const amy = [P('200 Free', '3:13.52', '2025-11-29', 'gala'), P('200 Free', '3:13.52', D, 'gala')];
    let mm = await load(amy, seRows([['200 Free', '3:11.36', '05/07/2026']]));
    let t = text();
    clean('conflict review (faster SE time, repeated time)', t);
    check('v2.13.3 conflict row: "in the dashboard 3:13.52 vs SE report 3:11.36"', /in the dashboard 3:13\.52 vs SE report 3:11\.36/.test(t));
    check('v2.13.3 repeat note: "The dashboard time 3:13.52 is also recorded on 29 Nov 2025."', /The dashboard time 3:13\.52 is also recorded on 29 Nov 2025\./.test(t));
    check('v2.13.3 faster note: the swimmer\'s best in the dashboard, and Keep existing leaves the swimmer\'s best', /SE time is 2\.16s faster ⚡ than the swimmer's best in the dashboard \(3:13\.52\), so Keep existing leaves the swimmer's best at 3:13\.52\./.test(t));
    check('v2.13.3 conflict explainer: the SE report and the dashboard; the dashboard time', /the SE report and the dashboard both have a swim/.test(t) && /leaves the dashboard time/.test(t) && /replaces the dashboard time/.test(t));
    const o = w.seComputeOutcomes(mm).find(x => x.outcome === 'conflict');
    w.seSetDecision(w.seDecisionKey('1234567', o), 'incomingx'); t = text();
    clean('review with "remove the other copy" chosen', t);
    check('v2.13.3 apply note: "remove 1 repeated dashboard result(s)"', /remove 1 repeated dashboard result\(s\)/.test(t));
    w.seApplyImport(); t = text();
    clean('summary after removing a repeated result', t);
    check('v2.13.3 summary: "1 repeated dashboard result(s) removed" and "Swimming results in the dashboard: 2 → 1 (-1)"', /1 repeated dashboard result\(s\) removed/.test(t) && /Swimming results in the dashboard: 2 → 1 \(-1\)/.test(t));
    w.hideSeImportModal();

    mm = await load([P('50 Free', '30.37', D, 'gala')], seRows([['50 Free', '30.75', '05/07/2026']]));
    t = text(); clean('conflict review (slower SE time)', t);
    check('v2.13.3 slower note: the swimmer\'s best in the dashboard, and the swimmer\'s best time in the dashboard slower', /slower 🐢 than the swimmer's best in the dashboard \(30\.37\)\./.test(t) && /would make the swimmer's best time in the dashboard slower/.test(t));
    w.hideSeImportModal();

    const two2 = [P('50 Free', '43.50', '2025-07-01', 'gala'), P('50 Free', '43.50', '2025-09-28', 'gala')];
    mm = await load(two2, seRows([['50 Free', '43.50', '22/02/2025']]));
    t = text(); clean('duplicates review (two same-time entries)', t);
    check('v2.13.3 duplicate row: "in the dashboard with this time on 1 Jul 2025 and 28 Sep 2025"', /in the dashboard with this time on 1 Jul 2025 and 28 Sep 2025/.test(t));
    check('v2.13.3 duplicate note: "2 entries in the dashboard have this time"', /2 entries in the dashboard have this time/.test(t));
    check('v2.13.3 Merge: "replace all 2 dashboard entries with the one SE swim"', /replace all 2 dashboard entries with the one SE swim/.test(t));
    check('v2.13.3 duplicates explainer: "leaves the existing record untouched"', /leaves the existing record untouched/.test(t));
    w.seSetDupChoice(0, mm.se.entries.indexOf(mm.duplicates[0].entry), 'all'); t = text();
    check('v2.13.3 apply note: "remove 1 duplicate dashboard result(s) with the same time"', /remove 1 duplicate dashboard result\(s\) with the same time/.test(t));
    w.seApplyImport(); t = text(); clean('summary after a merge', t);
    check('v2.13.3 summary: "1 extra dashboard result(s) with the same time merged into the SE swim"', /1 extra dashboard result\(s\) with the same time merged into the SE swim/.test(t));
    w.hideSeImportModal();

    mm = await load([P('50 Free', '43.50', '2025-02-22', 'se')], seRows([['50 Free', '43.50', '22/02/2025']]), { se: '1234567' });
    t = text(); clean('nothing-to-import review', t);
    check('v2.13.3 nothing to import: "already match what\'s in the dashboard"', /1 result\(s\) already match what's in the dashboard/.test(t));
    w.hideSeImportModal();

    mm = await load([P('50 Free', '43.50', '2025-07-01', 'gala'), P('100 Free', '1:30.00', '2026-07-05', 'gala'), P('50 Free', '43.50', '2025-09-28', 'gala')], seRows([['50 Free', '43.50', '22/02/2025'], ['100 Free', '1:28.00', '05/07/2026'], ['200 Free', '3:00.00', '01/03/2026']]));
    t = text(); clean('review with adds, a conflict and duplicates', t);
    check('v2.13.3 possible-duplicates list: "in the dashboard appear on more than one date"', /time\(s\) in the dashboard appear on more than one date/.test(t));
    w.seSetAllDecisions(0, 'incoming'); t = text();
    check('v2.13.3 apply note: "replace 1 time(s) in the dashboard with the SE report\'s"', /replace 1 time\(s\) in the dashboard with the SE report's/.test(t));
    w.hideSeImportModal();

    mm = await load([P('50 Free', '43.50', '2025-02-22', 'se')], seRows([['50 Free', '43.50', '22/02/2025']]), { se: '1234567' });
    w.seApplyImport(); t = text(); clean('summary of a no-change import', t);
    check('v2.13.3 summary: "already matched what\'s in the dashboard (no change)"', /1 already matched what's in the dashboard \(no change\)/.test(t));
    w.hideSeImportModal();

    mm = await load([], seRows([['50 Free', '43.50', '22/02/2025']], 'Test, Nicholas'), { name: 'Nic Test' });
    t = text(); clean('suggested-match review', t);
    w.hideSeImportModal();
    // SE # in dashboard differs -> matcher reason text
    const diffSe = w.matchSeSwimmer({ surname: 'Test', forename: 'Robert', fullName: 'Robert Test', dob: '2014-10-12', gender: 'Girls', se: '9990001' }, [{ name: 'Dave Test', dob: '2014-10-12', gender: 'Girls', se: '5551111' }]);
    check('v2.13.3 matcher reason: "already has a different SE # (5551111) in the dashboard"', /different SE # \(5551111\) in the dashboard/.test(diffSe.reason) && !BAD.test(diffSe.reason));
    // auto-matched detail: name differs
    mm = await load([], seRows([['50 Free', '43.50', '22/02/2025']], 'Test, Nicholas'), { name: 'Nic Test', se: '1234567' });
    t = doc.getElementById('seImportBody').innerHTML.replace(/<[^>]+>/g, ' ').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, ' ');
    check('v2.13.3 auto-matched note: "the name in the dashboard is never changed"', /the name in the dashboard is never changed/.test(t) && !BAD.test(t));
    w.hideSeImportModal();
    check('v2.13.3 count line: describeResultsChange says "in the dashboard"', w.describeResultsChange(2, 3) === 'Swimming results in the dashboard: 2 → 3 (+1)');
    check('v2.13.3 skipped-swimmer reason: "Swimmer no longer in the dashboard."', /Swimmer no longer in the dashboard\./.test(html) && !/Swimmer no longer on file/.test(html));
  }

  check('the page title identifies the v2.14.3 candidate', /<title>[^<]*v2\.14\.3<\/title>/.test(html));

  console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
  process.exit(failures ? 1 : 0);
}, 100);
