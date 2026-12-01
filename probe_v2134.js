// probe_v2134.js - v2.13.4 (known-bugs #20): the County/Regional footer "N not shown (click for why)" used to list
// only hidden / Former / no-rows swimmers. A swimmer removed by the Gender, Age Group, Squad or name-search filter
// vanished silently, so "N swimmer(s) shown" never added up to the roster. Now every swimmer is either shown or listed
// exactly once in the footer, and a swimmer removed by filters is listed with the filter(s) that removed it.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const dir = process.env.FIXTURE_DIR || __dirname;
const html = fs.readFileSync(path.join(__dirname, process.env.INDEX_FILE || 'index.html'), 'utf8');
let failures = 0;
const check = (d, c) => { console.log(c ? 'PASS -' : 'FAIL -', d); if (!c) failures++; };
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', beforeParse(w) {
  w.localStorage.setItem('coach_COUNTY_QT_FULL', fs.readFileSync(path.join(dir, 'county_qt.json'), 'utf8'));
  w.localStorage.setItem('coach_REGIONAL_QT_FULL', fs.readFileSync(path.join(dir, 'regional_qt.json'), 'utf8'));
} });
const w = dom.window, doc = w.document;
const pb = [{ event: '50 Free', course: 'S', time: '30.00', date: '2026-06-01' }];
const sw = (id, name, gender, year, squad, extra) => ({ id, name, dob: year + '-05-05', gender, source: 'sheet', ...(squad ? { squad } : {}), pbs: pb, ...(extra || {}) });
const ROSTER = [
  sw('b1', 'Ben Alpha', 'Boys', 2014, 'Junior'),
  sw('b2', 'Carl Beta', 'Boys', 2013, 'Senior'),
  sw('g1', 'Dina Gamma', 'Girls', 2014, 'Junior'),
  sw('g2', 'Eve Delta', 'Girls', 2012, 'Senior'),
  sw('g3', 'Fay Eps', 'Girls', 2013, ''),
  sw('h', 'Hidden Hal', 'Boys', 2014, 'Junior', { hidden: true }),
  sw('f', 'Former Fred', 'Boys', 2014, 'Former Swimmer'),
  sw('np', 'Nopb Nick', 'Boys', 2014, 'Junior', { pbs: [] }),
];
const set = (p, o) => ['Gender', 'Age', 'Squad', 'Name', 'Stroke', 'Status', 'Course'].forEach(k => { const el = doc.getElementById(p + k); if (el) el.value = (o && o[k]) || ''; });
const setFormer = (p, v) => { doc.getElementById(p + 'ShowFormer').checked = !!v; };
function run(tab, filters, former) {
  const p = tab === 'county' ? 'c' : 'r';
  set(p, filters); setFormer(p, former);
  tab === 'county' ? w.renderCounty() : w.renderRegional();
  const cards = [...doc.querySelectorAll(`#${tab}List .swimmer-card .swimmer-name-text`)].map(e => e.textContent);
  const lis = [...doc.querySelectorAll(`#${tab}Note details li`)].map(e => e.textContent.replace(/\s+/g, ' ').trim());
  const names = [...cards, ...lis.map(l => l.split(' - ')[0])];
  return { cards, lis, names, note: doc.getElementById(tab + 'Note').textContent.replace(/\s+/g, ' ') };
}
const accounted = (r) => r.names.length === ROSTER.length && new Set(r.names).size === ROSTER.length;
const liFor = (r, name) => r.lis.find(l => l.startsWith(name + ' - ')) || '';

setTimeout(() => {
  w.eval('SWIMMERS=' + JSON.stringify(ROSTER));

  // A. no filters: nothing removed by a filter, and the roster still adds up
  let r = run('county', {});
  check('A no filters: 5 cards shown (b1 b2 g1 g2 g3)', r.cards.length === 5);
  check('A ...every swimmer is shown or listed exactly once (8 = 5 shown + hidden + Former + no-PB)', accounted(r));
  check('A ...no "not matching the filters" group appears when no filter removed anyone', !/not matching the/.test(r.note));

  // B. gender filter
  r = run('county', { Gender: 'Girls' });
  check('B Gender=Girls: 3 girls shown', r.cards.length === 3);
  check('B ...every swimmer accounted for exactly once', accounted(r));
  check('B ...each boy removed by the filter is listed with what HE is ("Ben Alpha - Boys"), never the filter that was asked for', liFor(r, 'Ben Alpha') === 'Ben Alpha - Boys' && liFor(r, 'Carl Beta') === 'Carl Beta - Boys' && liFor(r, 'Nopb Nick') === 'Nopb Nick - Boys' && !/Girls/.test(r.lis.filter(l => /^(Ben|Carl|Nopb)/.test(l)).join(' ')));
  check('B ...the heading names the active filter once: "3 not matching the active filters (Gender: Girls)"', /3 not matching the active filters \(Gender: Girls\)/.test(r.note));
  check('B ...hidden and Former swimmers are still listed under their own groups, not as filter removals', /Hidden Hal - removed from the Google Sheet/.test(liFor(r, 'Hidden Hal') + ' ') || /removed from the Google Sheet/.test(liFor(r, 'Hidden Hal')));
  check('B ...the "N not shown" summary equals the number listed', new RegExp(`${r.lis.length} not shown`).test(r.note));

  // C. several filters: one entry names every filter that removed that swimmer
  r = run('county', { Gender: 'Girls', Squad: 'Junior' });
  check('C Gender=Girls + Squad=Junior: only Dina shown', r.cards.length === 1 && r.cards[0] === 'Dina Gamma');
  check('C ...the heading lists both active filters in the filter bar order', /not matching the active filters \(Gender: Girls · Squad: Junior\)/.test(r.note));
  check('C ...a swimmer failing both filters shows both of their own values: "Carl Beta - Boys, Senior"', liFor(r, 'Carl Beta') === 'Carl Beta - Boys, Senior');
  check('C ...a swimmer failing one shows just that value (Ben passes Junior: "Ben Alpha - Boys"; Eve passes Girls: "Eve Delta - Senior")', liFor(r, 'Ben Alpha') === 'Ben Alpha - Boys' && liFor(r, 'Eve Delta') === 'Eve Delta - Senior');
  check('C ...everyone accounted for exactly once', accounted(r));
  r = run('county', { Squad: 'Undefined' });
  check('C Squad="No Squad": heading says "Squad: No Squad"; a swimmer\'s row shows their own squad ("Ben Alpha - Junior")', /\(Squad: No Squad\)/.test(r.note) && liFor(r, 'Ben Alpha') === 'Ben Alpha - Junior' && accounted(r));
  r = run('county', { Squad: 'Junior' });
  check('C Squad=Junior: a swimmer with no squad reads "Fay Eps - No squad"', liFor(r, 'Fay Eps') === 'Fay Eps - No squad' && accounted(r));

  // D. age group filter (the bracket is worked out per tab)
  const bracket = w.getCountyAgeBracket('2013-05-05');
  r = run('county', { Age: bracket });
  check('D Age Group filter: heading "Age Group: ' + bracket + '"; another age group\'s swimmer shows their own ("Ben Alpha - Age Group ' + w.getCountyAgeBracket('2014-05-05') + '")', r.cards.length >= 1 && r.note.includes('(Age Group: ' + bracket + ')') && liFor(r, 'Ben Alpha') === 'Ben Alpha - Age Group ' + w.getCountyAgeBracket('2014-05-05') && accounted(r));

  // E. name search that matches nobody: everyone is listed, none lost
  r = run('county', { Name: 'zzz' });
  check('E name search matching nobody: no cards, and all 8 swimmers listed exactly once', r.cards.length === 0 && accounted(r));
  check('E ...heading says Search: "zzz" and each swimmer reads: name doesn\'t contain "zzz"', liFor(r, 'Ben Alpha') === 'Ben Alpha - name doesn\'t contain "zzz"' && /active filters \(Search: "zzz"\)/.test(r.note));
  check('E ...hidden and Former swimmers keep their own wording', /removed from the Google Sheet/.test(liFor(r, 'Hidden Hal')) && /Former Swimmer - hidden by default/.test(liFor(r, 'Former Fred')));

  // F. hostile text in the search box is shown as inert text
  w.__x = false;
  r = run('county', { Name: '<img src=x onerror="window.__x=true">' });
  check('F a hostile search term is escaped in the heading and the rows (no element created, nothing executed)', w.__x === false && doc.querySelectorAll('#countyNote img').length === 0 && r.note.includes('Search: "<img src=x') && /name doesn't contain "<img src=x/.test(liFor(r, 'Ben Alpha')) && accounted(r));
  w.eval('SWIMMERS=' + JSON.stringify(ROSTER.map(s => s.id === 'b1' ? { ...s, name: 'Mallory<img src=x onerror="window.__x=true">' } : s)));
  r = run('county', { Gender: 'Girls' });
  check('F a hostile swimmer name removed by a filter is escaped too', w.__x === false && doc.querySelectorAll('#countyNote img').length === 0 && /Mallory<img/.test(r.note));
  w.eval('SWIMMERS=' + JSON.stringify(ROSTER));

  // G. Former swimmers: shown via the checkbox, then removed by another filter -> listed by the filter, once
  r = run('county', { Squad: 'Junior' }, true);
  check('G "Show Former Swimmers" on, Squad=Junior: Former Fred is listed once with his own squad ("Former Fred - Former Swimmer")', liFor(r, 'Former Fred') === 'Former Fred - Former Swimmer' && accounted(r));
  r = run('county', { Squad: 'Former Swimmer' });
  check('G Squad="Former Swimmer": Fred shown, the rest listed once', r.cards.includes('Former Fred') && accounted(r));

  // H. the zero-row diagnosis still works and nobody is double counted (Nopb Nick: has no results at all)
  r = run('county', { Gender: 'Boys' });
  check('H Gender=Boys: Nick (no results) is still diagnosed as having no PB, not as filtered', /Nopb Nick - no PB recorded/.test(liFor(r, 'Nopb Nick')) && accounted(r));

  // I. Regional tab behaves the same
  r = run('regional', { Gender: 'Boys' });
  check('I Regional, Gender=Boys: heading "(Gender: Boys)", girls read "Dina Gamma - Girls", all 8 accounted for', /\(Gender: Boys\)/.test(r.note) && liFor(r, 'Dina Gamma') === 'Dina Gamma - Girls' && accounted(r));
  r = run('regional', { Name: 'zzz' });
  check('I Regional, name search matching nobody: all 8 accounted for', r.cards.length === 0 && accounted(r));

  // J. structure of the footer string itself (innerHTML is re-serialised by the DOM, so test the raw string)
  const note = w.buildFooterNote(2, [
    { name: 'A', reason: 'by-filter', detail: 'Boys' }, { name: 'B', reason: 'hidden', detail: 'x' },
    { name: 'C', reason: 'no-pbs', detail: 'y' }, { name: 'D', reason: 'filtered', detail: 'z' }, { name: 'E', reason: 'former', detail: 'f' }, { name: 'F', reason: 'no-match', detail: 'm' }], 'County', '2027 season · ', 'Gender: Girls');
  const bal = (str, tag) => (str.match(new RegExp('<' + tag + '[\\s>]', 'g')) || []).length === (str.match(new RegExp('</' + tag + '>', 'g')) || []).length;
  check('J the raw footer string is balanced (div, details, ul, li) with every group present', ['div', 'details', 'ul', 'li'].every(t => bal(note, t)) && /not matching the active filters \(Gender: Girls\)/.test(note) && /6 not shown/.test(note));
  check('J the existing "hidden by your current filter" group (Course/Stroke/Status) is not confused with the new one', /hidden by your current filter/.test(note) && (note.match(/not matching the/g) || []).length === 1);


  // L. nothing in a row repeats the filter that was asked for; the heading lists exactly the active filters
  r = run('county', { Gender: 'Girls', Name: 'zzz' });
  const headL = (r.note.match(/not matching the active filters \(([^)]*)\)/) || [])[1] || '';
  check('L heading lists exactly the active filters, in order: Gender: Girls · Search: "zzz"', headL === 'Gender: Girls · Search: "zzz"');
  check('L a boy (fails both) reads "Ben Alpha - Boys, name doesn\'t contain \"zzz\""; a girl (fails only the search) never mentions Girls', liFor(r, 'Ben Alpha') === 'Ben Alpha - Boys, name doesn\'t contain "zzz"' && liFor(r, 'Dina Gamma') === 'Dina Gamma - name doesn\'t contain "zzz"');
  check('L no row uses the old "Filter (value)" style, so a row can never be read as a fact about the swimmer', !r.lis.some(l => /Gender \(|Age Group \(|Squad \(|Name search/.test(l)));
  r = run('county', { Gender: 'Girls' });
  check('L with only Gender set the heading mentions only Gender', ((r.note.match(/not matching the active filters \(([^)]*)\)/) || [])[1]) === 'Gender: Girls');
  r = run('county', {});

  // K. changing a filter back restores everyone
  r = run('county', {});
  check('K clearing the filters restores the original numbers (5 shown, still accounted for)', r.cards.length === 5 && accounted(r) && !/not matching the/.test(r.note));

  check('build marker: the page title says v2.13.4 or later', /<title>[^<]*v2\.13\.([4-9]|\d{2})/.test(html));

  console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
  process.exit(failures ? 1 : 0);
}, 100);
