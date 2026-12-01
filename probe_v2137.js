// probe_v2137.js - v2.13.7: the 🏊 Roster tab (replaces the v2.13.6 "Swimmers" tab). Same look and feel as the County/Regional tabs
// (swimmer cards, collapsed by default, same filter bar / footer), but it lists every swimmer (subject to filters) and ALL their
// swimming results when a card is expanded. Read-mostly: Edit/Delete use the existing modals; there is no Add button on the tab.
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
const res = (ev, c, t, d, src, comp) => ({ event: ev, course: c, time: t, ...(d ? { date: d } : {}), ...(src ? { source: src } : {}), ...(comp ? { competition: comp } : {}) });
const gen = n => Array.from({ length: n }, (_, i) => res('50 Free', 'S', (30 + i) + '.00', '2026-0' + (1 + i) + '-01', 'gala'));
const sw = (id, name, gender, dob, squad, se, pbs, source, extra) => ({ id, name, dob, gender, source: source || 'sheet', ...(squad ? { squad } : {}), ...(se ? { se } : {}), pbs, ...(extra || {}) });
const AVA = [
  res('50 Free', 'S', '30.00', '2026-01-01', 'gala', 'Meet A'), res('50 Free', 'S', '29.50', '2026-03-01', 'se', '<img src=x onerror="window.__x=true">'),
  res('50 Free', 'S', '31.00', '2025-01-01', 'manual'), res('100 Back', 'L', '1:20.00', '2026-02-01', 'gala'), res('50 Back', 'S', '40.00', '', 'gala')];
const ROSTER = [
  sw('a', 'Ava Adams', 'Girls', '2013-03-03', 'Junior', '1000001', AVA),
  sw('b', 'Ben Brown', 'Boys', '2012-06-06', 'Senior', '1000002', gen(1)),
  sw('c', 'Cal Cole', 'Boys', '2014-01-01', '', '', [], 'local'),
  sw('d', 'Dee Dunn', 'Girls', '2011-09-09', 'Masters', '1000004', gen(2)),
  sw('t1', 'Sam Twin', 'Boys', '2013-05-05', 'Junior', '1000005', gen(1)),
  sw('t2', 'sam  TWIN', 'Boys', '2013-05-06', 'Junior', '', gen(1), 'local'),
  sw('h', 'Hal Hidden', 'Boys', '2013-01-01', 'Junior', '1000007', gen(1), 'sheet', { hidden: true }),
  sw('f', 'Fred Former', 'Boys', '2012-02-02', 'Former Swimmer', '1000008', []),
  sw('m', 'Mal<img src=x onerror="window.__x=true">', 'Girls', '2013-07-07', 'Active', '1000009', gen(1), 'sheet', { id: `m'"<>` }),
];
const N = ROSTER.length;
const bal = (str, tag) => (str.match(new RegExp('<' + tag + '[\\s>]', 'g')) || []).length === (str.match(new RegExp('</' + tag + '>', 'g')) || []).length;
const cards = () => [...doc.querySelectorAll('#rosterList > .swimmer-card')];
const nameOf = c => c.querySelector('.swimmer-name-text').textContent;
const names = () => cards().map(nameOf);
const card = n => cards().find(c => nameOf(c) === n);
const setF = o => { o = o || {}; ['rsGender', 'rsAge', 'rsSquad', 'rsSource', 'rsFlag', 'rsSearch'].forEach(id => { doc.getElementById(id).value = o[id] || ''; }); doc.getElementById('rsShowFormer').checked = !!o.former; doc.getElementById('rsShowHidden').checked = !!o.hidden; w.renderRoster(); };
const lis = () => [...doc.querySelectorAll('#rosterNote details li')].map(e => e.textContent.replace(/\s+/g, ' ').trim());
const noteText = () => doc.getElementById('rosterNote').textContent.replace(/\s+/g, ' ');
const accounted = () => { const all = [...names(), ...lis().map(l => l.split(' - ')[0])]; return all.length === N && new Set(all).size === N; };
const liFor = n => lis().find(l => l.startsWith(n + ' - ')) || '';
const rowsOf = c => [...c.querySelectorAll('.swimmer-tbl tbody tr')];
const sortTo = (key, dir) => { doc.getElementById('rsSort').value = key; w.setRosterSortKey(key); if (dir) { const cur = doc.getElementById('rsDir').getAttribute('data-dir'); if (cur !== dir) doc.getElementById('rsDir').click(); } };

setTimeout(async () => {
  w.eval('SWIMMERS=' + JSON.stringify(ROSTER));
  const before = JSON.stringify(w.eval('SWIMMERS'));

  // ═══ tab ═══
  const tabs = [...doc.querySelectorAll('.tabs .tab-btn')];
  check('tab: "🏊 Roster" sits right after Overview and before County QT; no "Swimmers" tab remains', /Overview/.test(tabs[0].textContent) && /🏊\s*Roster/.test(tabs[1].textContent) && /County QT/.test(tabs[2].textContent) && !tabs.some(t => /Swimmers/.test(t.textContent)));
  check('tab: visible on mobile too (not a desktop-only tab)', !tabs[1].classList.contains('desktop-tab'));
  const mobile = html.slice(html.indexOf('@media (max-width: 500px)'));
  check('mobile tabs: Overview and Roster each get their own full-width row; County and Regional keep sharing one [source check]', /\.tabs \.tab-btn:first-child\s*\{[^}]*flex:\s*1 1 100%/.test(mobile) && /\.tabs \.tab-btn:nth-child\(2\)\s*\{[^}]*flex:\s*1 1 100%/.test(mobile) && /\.tab-btn\s*\{[^}]*flex:\s*1 1 45%/.test(mobile));
  w.showTab('roster', tabs[1]);
  check('tab: clicking it activates #tab-roster', doc.getElementById('tab-roster').classList.contains('active') && !doc.getElementById('tab-overview').classList.contains('active'));
  check('tab: no Add Swimmer button on the tab (the ＋ menu modal remains)', !doc.getElementById('tab-roster').querySelector('[data-action="add"]') && !/Add Swimmer/.test(doc.getElementById('tab-roster').textContent) && !!doc.querySelector('.fab-child[onclick*="fabShowAddSwimmer"]'));

  // ═══ cards reuse the County look ═══
  setF({});
  w.renderCounty();
  const countyHdr = doc.querySelector('#countyList .swimmer-header');
  const cls = el => new Set([el, ...el.querySelectorAll('*')].flatMap(e => [...e.classList]));
  const cc = cls(countyHdr), rc = cls(card('Ava Adams').querySelector('.swimmer-header'));
  const SHARED = ['swimmer-header', 'swimmer-avatar', 'swimmer-name-line', 'swimmer-name-text', 'swimmer-meta', 'age-group-meta', 'swimmer-pills', 'gender-pill-mobile', 'squad-badge', 'swimmer-badges', 'swimmer-actions', 'sw-action-btn', 'chevron', 'col-full', 'badge'];
  check('look: the Roster card header uses the same classes as a County card header', !!countyHdr && SHARED.every(k => cc.has(k) && rc.has(k)));
  check('look: the card body uses the County table and wrapper classes', !!card('Ava Adams').querySelector('.swimmer-table-wrap table.swimmer-tbl'));
  check('cards: default view lists 7 of 9 (hidden and Former are off) as direct children of #rosterList', cards().length === 7 && !names().includes('Hal Hidden') && !names().includes('Fred Former'));
  check('cards: every card starts collapsed (like County), with a unique id and aria-expanded=false', cards().every(c => c.classList.contains('collapsed') && c.querySelector('.swimmer-header').getAttribute('aria-expanded') === 'false') && new Set(cards().map(c => c.id)).size === 7);
  card('Ava Adams').querySelector('.swimmer-header').click();
  check('cards: clicking the header expands that card only', !card('Ava Adams').classList.contains('collapsed') && card('Ben Brown').classList.contains('collapsed'));
  doc.getElementById('rosterCollapseBtn').click();
  check('cards: Expand All / Collapse All works (County button)', cards().every(c => !c.classList.contains('collapsed')));
  doc.getElementById('rosterCollapseBtn').click();
  check('cards: ...and collapses them again', cards().every(c => c.classList.contains('collapsed')));

  // ═══ header contents ═══
  const hdr = n => card(n).querySelector('.swimmer-header');
  const ageA = w.getCurrentAge('2013-03-03');
  const meta = hdr('Ava Adams').querySelector('.swimmer-meta').textContent.replace(/\s+/g, ' ');
  check('header: shows gender and the actual age ("Girls · Age N"), not an age group', /Girls/.test(meta) && meta.includes('Age ' + ageA) && !/Age Group/.test(meta));
  check('header: squad badge and the source icon (📊 sheet / ✏️ local)', hdr('Ava Adams').querySelector('.squad-badge').textContent === 'Junior' && !!hdr('Ava Adams').querySelector('.source-badge-sheet') && !!hdr('Cal Cole').querySelector('.source-badge-local') && !hdr('Cal Cole').querySelector('.squad-badge'));
  const pills = n => [...hdr(n).querySelectorAll('.swimmer-badges .badge')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
  check('header: a neutral results-count pill ("5 results") on every card', pills('Ava Adams').some(t => /^5 res/.test(t)) && pills('Ben Brown').some(t => /^1 res/.test(t)));
  check('header: a swimmer with nothing flagged gets NO flag pill (only the results count)', !hdr('Ava Adams').querySelector('.badge.consideration, .badge.outside') && !/Hidden|Former|No SE|No results|duplicate/i.test(pills('Ava Adams').join('|')));
  check('header: No SE # and No results are Consideration-style (🔶) pills', hdr('Cal Cole').querySelectorAll('.badge.consideration').length === 2 && /No SE #/.test(pills('Cal Cole').join('|')) && /No results/.test(pills('Cal Cole').join('|')));
  const dup = hdr('Sam Twin').querySelector('.badge.outside');
  check('header: Possible duplicate is an Outside-style (red) pill on BOTH swimmers, with a tooltip naming the other and their DOB', !!dup && /Possible duplicate/.test(dup.textContent) && /sam {1,2}twin/i.test(dup.getAttribute('title')) && /6 May 2013/.test(dup.getAttribute('title')) && /5 May 2013/.test(hdr('sam  TWIN').querySelector('.badge.outside').getAttribute('title')) && !hdr('Ben Brown').querySelector('.badge.outside'));
  setF({ former: true, hidden: true });
  check('header: Hidden and Former swimmers (when shown) carry neutral "Hidden" / "Former" pills', /Hidden/.test(pills('Hal Hidden').join('|')) && /Former/.test(pills('Fred Former').join('|')) && !hdr('Hal Hidden').querySelector('.badge.outside'));
  setF({});

  // ═══ expanded content: profile strip + ALL results ═══
  const ava = card('Ava Adams');
  const prof = [...ava.querySelectorAll('.rs-profile-item')].map(e => e.textContent.replace(/\s+/g, ' ').trim());
  check('expanded: profile strip lists Date of birth, SE #, Source, County age group, Regional age group', prof.length === 5 && /^Date of birth 3 Mar 2013$/.test(prof[0]) && /^SE # 1000001$/.test(prof[1]) && /^Source Google Sheet$/.test(prof[2]) && prof[3] === 'County age group ' + w.getCountyAgeBracket('2013-03-03') && prof[4] === 'Regional age group ' + w.getRegionalAgeBracket('2013-03-03'));
  check('expanded: a swimmer with no SE # shows a dash; a local swimmer says Added locally', /SE # –/.test([...card('Cal Cole').querySelectorAll('.rs-profile-item')].map(e => e.textContent.replace(/\s+/g, ' ')).join('|')) && /Added locally/.test(card('Cal Cole').textContent));
  const heads = [...ava.querySelectorAll('.swimmer-tbl thead th')].map(t => t.textContent.trim());
  check('results table: columns Event, Course, Time, Date, Competition, Source', heads.join('|') === 'Event|Course|Time|Date|Competition|Source');
  const ar = rowsOf(ava), txt = (tr, i) => tr.children[i].textContent.replace(/\s+/g, ' ').trim();
  check('results table: lists ALL 5 results (not just the fastest per event)', ar.length === 5);
  check('results table: grouped by event in dashboard order (50 Free x3, 50 Back, 100 Back), SC before LC', [0, 1, 2].every(i => /50 Free|└─/.test(txt(ar[i], 0))) && /50 Back/.test(txt(ar[3], 0)) && /100 Back/.test(txt(ar[4], 0)));
  check('results table: within an event, newest first (29.50 Mar 2026, 30.00 Jan 2026, 31.00 Jan 2025)', [txt(ar[0], 2), txt(ar[1], 2), txt(ar[2], 2)].join('|') === '29.50|30.00|31.00' && txt(ar[0], 3) === '1 Mar 2026');
  check('results table: repeat rows of the same event use the County "└─" continuation cell', /└─/.test(txt(ar[1], 0)) && /└─/.test(txt(ar[2], 0)) && /50 Free/.test(txt(ar[0], 0)));
  check('results table: an undated result shows a dash', txt(ar[3], 3) === '—');
  check('results table: exactly one current best is highlighted gold per event + course (3)', ava.querySelectorAll('.tnum-gold').length === 3 && ar[0].querySelector('.tnum-gold') && !ar[1].querySelector('.tnum-gold') && ar[3].querySelector('.tnum-gold') && ar[4].querySelector('.tnum-gold'));
  check('results table: course badge SC / LC, and Source reads Sheet / SE / Manual', ar[0].querySelector('.badge.S') && /SC/.test(txt(ar[0], 1)) && /LC/.test(txt(ar[4], 1)) && txt(ar[0], 5) === 'SE' && txt(ar[1], 5) === 'Sheet' && txt(ar[2], 5) === 'Manual');
  check('results table: competition shown, a dash when missing', txt(ar[1], 4) === 'Meet A' && txt(ar[2], 4) === '—');
  check('results table: competition and source are hidden on phones (rs-hide-mobile) [source check]', ar.every(tr => tr.children[4].classList.contains('rs-hide-mobile') && tr.children[5].classList.contains('rs-hide-mobile')) && /\.rs-hide-mobile\s*\{[^}]*display:\s*none/.test(mobile));
  check('results table: a swimmer with no results says so instead of an empty table', /No swimming results recorded/.test(card('Cal Cole').textContent) && !card('Cal Cole').querySelector('.swimmer-tbl'));
  w.__x = false; w.renderRoster();
  check('escaping: a hostile competition name is inert text (no element, nothing executed)', w.__x === false && !card('Ava Adams').querySelector('img') && /<img src=x/.test(card('Ava Adams').textContent));
  check('structure: the card list string is balanced (div, table, tbody, tr, td, span, button)', ['div', 'table', 'tbody', 'tr', 'td', 'span', 'button'].every(t => bal(w.buildRosterCard(w.getRosterModel().rows[0], 0), t)));
  check('structure: no card is nested inside another', doc.querySelectorAll('#rosterList .swimmer-card .swimmer-card').length === 0);

  // ═══ filters ═══
  const flt = (o, expect, label) => { setF(o); check('filter: ' + label, names().slice().sort().join('|') === expect.slice().sort().join('|')); };
  flt({ rsGender: 'Girls' }, ['Ava Adams', 'Dee Dunn', ROSTER[8].name], 'Gender = Girls');
  const age13 = w.getCurrentAge('2013-03-03');
  flt({ rsAge: String(age13) }, ROSTER.filter(s => !s.hidden && s.squad !== 'Former Swimmer' && w.getCurrentAge(s.dob) === age13).map(s => s.name), 'Age = current age of Ava');
  check('filter: the Age dropdown offers the ages that exist in the roster (ascending)', [...doc.getElementById('rsAge').options].filter(o => o.value && o.value !== '__custom').map(o => +o.value).join() === [...new Set(ROSTER.map(s => w.getCurrentAge(s.dob)))].sort((a, b) => a - b).join());
  flt({ rsSquad: 'Junior' }, ['Ava Adams', 'Sam Twin', 'sam  TWIN'], 'Squad = Junior (hidden Hal stays out)');
  flt({ rsSquad: 'Undefined' }, ['Cal Cole'], 'Squad = No Squad');
  flt({ rsSquad: 'Former Swimmer' }, ['Fred Former'], 'Squad = Former Swimmer reveals Former swimmers without the toggle');
  flt({ rsSource: 'local' }, ['Cal Cole', 'sam  TWIN'], 'Source = Added locally');
  flt({ rsFlag: 'noSE' }, ['Cal Cole', 'sam  TWIN'], 'flag No SE #');
  flt({ rsFlag: 'noResults' }, ['Cal Cole'], 'flag No results (Former Fred stays out until revealed)');
  flt({ rsFlag: 'possibleDup' }, ['Sam Twin', 'sam  TWIN'], 'flag Possible duplicate');
  flt({ rsFlag: 'hidden' }, ['Hal Hidden'], 'flag Hidden reveals hidden swimmers without the toggle');
  flt({ rsFlag: 'former' }, ['Fred Former'], 'flag Former reveals Former swimmers without the toggle');
  flt({ rsSearch: 'sam' }, ['Sam Twin', 'sam  TWIN'], 'search by name (case-insensitive)');
  flt({ rsSearch: '1000004' }, ['Dee Dunn'], 'search by SE #');
  flt({ former: true }, ROSTER.filter(s => !s.hidden).map(s => s.name), '"Show Former Swimmers" adds Fred only');
  flt({ hidden: true }, ROSTER.filter(s => s.squad !== 'Former Swimmer').map(s => s.name), '"Show hidden swimmers" adds Hal only');
  flt({ former: true, hidden: true }, ROSTER.map(s => s.name), 'both toggles show all 9');
  flt({ rsGender: 'Boys', rsSquad: 'Junior', hidden: true }, ['Sam Twin', 'sam  TWIN', 'Hal Hidden'], 'filters combine');
  setF({ rsGender: 'Girls', rsSearch: 'zzz' }); w.resetRosterFilters();
  check('filter: Reset Filters clears every control and both toggles', ['rsGender', 'rsAge', 'rsSquad', 'rsSource', 'rsFlag', 'rsSearch'].every(id => doc.getElementById(id).value === '') && !doc.getElementById('rsShowFormer').checked && !doc.getElementById('rsShowHidden').checked && cards().length === 7);

  // ═══ footer / accounting (the County footer, reused) ═══
  setF({});
  check('footer: reads "7 of 9 swimmers shown." and every swimmer is shown or listed once', /7 of 9 swimmers shown\./.test(noteText()) && accounted());
  check('footer: hidden and Former groups use the County wording and list their swimmer', /1 hidden/.test(noteText()) && /Hal Hidden - removed from the Google Sheet/.test(liFor('Hal Hidden')) && /Fred Former - Former Swimmer - hidden by default/.test(liFor('Fred Former')));
  setF({ rsGender: 'Girls', rsSquad: 'Masters' });
  check('footer: filter removals say what each swimmer IS, heading names the active filters once (v2.13.5 design)', /not matching the active filters \(Gender: Girls · Squad: Masters\)/.test(noteText()) && liFor('Ava Adams') === 'Ava Adams - Junior' && liFor('Ben Brown') === 'Ben Brown - Boys, Senior' && accounted());
  setF({ rsSource: 'local', rsFlag: 'noSE', rsSearch: 'q' });
  check('footer: Source / Flag / Search rows show the swimmer\'s own state (no filter text repeated)', /Source: Added locally · Flag: No SE # · Search: "q"/.test(noteText()) && liFor('Ava Adams') === 'Ava Adams - Google Sheet, Has an SE #, neither name nor SE # contains "q"' && accounted());
  setF({ rsSearch: 'zzz', former: true, hidden: true });
  check('footer: nothing matches: 0 of 9 shown, all 9 listed once, and the empty state says so', /0 of 9 swimmers shown\./.test(noteText()) && accounted() && /No swimmers match the current filters/.test(doc.getElementById('rosterList').textContent) && doc.getElementById('rosterCollapseBtn').style.display === 'none');
  w.__x = false; setF({ rsSearch: '<img src=x onerror="window.__x=true">' });
  check('escaping: a hostile search term is inert in the footer', w.__x === false && doc.querySelectorAll('#rosterNote img').length === 0 && accounted());
  setF({});

  // ═══ sorting ═══
  const opts = [...doc.getElementById('rsSort').options].map(o => o.value + ':' + o.textContent.trim());
  check('sort: the dropdown offers Name, Age, Squad, Gender, Number of results, Most recent result, SE #, Flags', opts.join('|') === 'name:Name|age:Age|squad:Squad|gender:Gender|results:Number of results|recent:Most recent result|se:SE #|flags:Flags');
  const ord = () => names();
  const byName = ord().slice().sort((x, y) => x.localeCompare(y));
  check('sort: default is Name, ascending, with an ascending direction button', ord().join('|') === byName.join('|') && doc.getElementById('rsDir').getAttribute('data-dir') === 'asc');
  doc.getElementById('rsDir').click();
  check('sort: the direction button reverses it', ord().join('|') === byName.slice().reverse().join('|') && doc.getElementById('rsDir').getAttribute('data-dir') === 'desc');
  sortTo('age');
  check('sort: Age defaults to youngest first (Cal) ... oldest last (Dee); the direction button flips it', ord()[0] === 'Cal Cole' && ord()[6] === 'Dee Dunn' && (doc.getElementById('rsDir').click(), ord()[0] === 'Dee Dunn' && ord()[6] === 'Cal Cole'));
  sortTo('results');
  check('sort: Number of results defaults to most first (Ava 5, Dee 2), ties by name', ord()[0] === 'Ava Adams' && ord()[1] === 'Dee Dunn' && doc.getElementById('rsDir').getAttribute('data-dir') === 'desc');
  sortTo('se');
  check('sort: SE # is numeric ascending; swimmers with NO SE # are always last', ord()[0] === 'Ava Adams' && ord().slice(-2).sort().join('|') === ['Cal Cole', 'sam  TWIN'].sort().join('|'));
  doc.getElementById('rsDir').click();
  check('sort: SE # descending keeps the blanks last', ord()[0].startsWith('Mal') && ord().slice(-2).sort().join('|') === ['Cal Cole', 'sam  TWIN'].sort().join('|'));
  sortTo('squad');
  check('sort: Squad follows the dashboard order (Junior x3, Senior, Active, Masters, No squad last)', ord().slice(0, 3).every(x => /Ava|Sam|sam/.test(x)) && ord()[3] === 'Ben Brown' && ord()[4].startsWith('Mal') && ord()[5] === 'Dee Dunn' && ord()[6] === 'Cal Cole');
  sortTo('recent');
  check('sort: Most recent result defaults to newest first; swimmers with no dated result are last, in either direction', ord()[0] === 'Ava Adams' && ord()[6] === 'Cal Cole' && (doc.getElementById('rsDir').click(), ord()[6] === 'Cal Cole'));
  sortTo('flags');
  check('sort: Flags defaults to most flags first (Cal has two; the Sams one each)', ord()[0] === 'Cal Cole' && doc.getElementById('rsDir').getAttribute('data-dir') === 'desc');
  sortTo('gender');
  check('sort: Gender sorts (Boys before Girls) and ties fall back to name', ord()[0] === 'Ben Brown' && ord()[ord().length - 1] === 'Mal<img src=x onerror="window.__x=true">');
  sortTo('age'); setF({ rsGender: 'Boys' });
  check('sort: the chosen sort survives a filter change and a re-render', ord()[0] === 'Cal Cole' && doc.getElementById('rsSort').value === 'age');
  w.resetRosterFilters();
  check('sort: Reset Filters does not change the sort', doc.getElementById('rsSort').value === 'age' && ord()[0] === 'Cal Cole');
  sortTo('name', 'asc');

  // ═══ read-only and actions ═══
  check('read-only: rendering, filtering and sorting changed no swimmer data', JSON.stringify(w.eval('SWIMMERS')) === before);
  const btn = (n, a) => [...card(n).querySelectorAll('.swimmer-actions .sw-action-btn')][a === 'edit' ? 0 : 1];
  btn('Ben Brown', 'edit').click();
  check('actions: ✏️ opens the existing Edit Swimmer modal with that swimmer loaded', doc.getElementById('addSwimmerModal').classList.contains('open') && doc.getElementById('asName').value === 'Ben Brown');
  check('actions: clicking ✏️ did not toggle the card (it stops propagation, like County)', card('Ben Brown').classList.contains('collapsed'));
  doc.getElementById('asName').value = 'Ben Browne'; w.saveSwimmer();
  check('actions: saving the edit refreshes the Roster without leaving the tab', names().includes('Ben Browne') && !names().includes('Ben Brown'));
  btn(ROSTER[8].name, 'edit').click();
  check('actions: a swimmer whose id contains quotes and < > still opens (ids escaped in the handler)', doc.getElementById('addSwimmerModal').classList.contains('open') && /^Mal<img/.test(doc.getElementById('asName').value));
  w.hideAddSwimmerModal();
  let asked = null; w.confirm = m => { asked = m; return false; };
  btn('Cal Cole', 'delete').click();
  check('actions: 🗑️ asks first; cancel deletes nothing', /Cal Cole/.test(asked || '') && names().includes('Cal Cole'));
  w.confirm = () => true; btn('Cal Cole', 'delete').click();
  check('actions: confirming deletes exactly that swimmer and the Roster refreshes (7 -> 6)', !names().includes('Cal Cole') && cards().length === 6 && w.eval('SWIMMERS.length') === N - 1);
  btn(ROSTER[8].name, 'delete').click();
  check('actions: deleting the swimmer with the awkward id works', cards().length === 5 && w.eval('SWIMMERS.length') === N - 2);

  // ═══ escaping of names / squads, empty states, refresh ═══
  w.__x = false;
  w.eval('SWIMMERS=' + JSON.stringify([sw('x1', 'Evil<img src=x onerror="window.__x=true">', 'Boys', '2013-01-01', 'Junior', '1', gen(1)), sw('x2', 'evil<img src=x onerror="window.__x=true">', 'Boys', '2013-01-02', 'Sq<b>uad</b>', '2', gen(1))]));
  setF({});
  check('escaping: hostile names, squads and the duplicate tooltip are inert (no element created, nothing executed)', w.__x === false && doc.querySelectorAll('#rosterList img, #rosterList b').length === 0 && /Evil<img/.test(doc.getElementById('rosterList').textContent) && /Sq<b>uad/.test(doc.getElementById('rosterList').textContent));
  w.eval('SWIMMERS=[]'); setF({});
  check('empty: with no swimmers loaded it says so and offers Manage Data', /No swimmers loaded/.test(doc.getElementById('rosterList').textContent) && !!doc.querySelector('#rosterList button[onclick*="showDataModal"]') && doc.getElementById('rosterCollapseBtn').style.display === 'none');
  w.eval('SWIMMERS=' + JSON.stringify(ROSTER)); w.renderOverview();
  check('refresh: a data change that re-renders the other tabs refreshes the open Roster (sync, upload, import)', cards().length === 7);

  check('build marker: the page title says v2.13.7 or later', /<title>[^<]*v2\.13\.([7-9]|\d{2})/.test(html));
  console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECK(S) FAILED'));
  process.exit(failures ? 1 : 0);
}, 100);
