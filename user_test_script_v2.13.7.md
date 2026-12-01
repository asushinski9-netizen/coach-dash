# Coach Dashboard - v2.13.7 test script (🏊 Roster tab, County-style cards)

The v2.13.6 "Swimmers" tab is replaced by **🏊 Roster**: the same swimmer cards as County and Regional, collapsed by default, with ALL of a
swimmer's swimming results inside. Charts, season toggles and the Specialty graph come in later releases. If a step does not match
"Expected", tell me the step number (a screenshot helps). **Looks and phone layout are not verifiable by my tests, so Parts 1, 2 and 6 matter most.**

## Part 0
- [ ] **0.1** Tab title says **Coach Dashboard v2.13.7** (hard refresh if not). **0.2** Download a fresh backup.

## Part 1 - Tab and cards (desktop)
- [ ] **1.1** The tab is **🏊 Roster**, right after Overview (no "Swimmers" tab).
- [ ] **1.2** Swimmers appear as the **same cards as County QT**: avatar, name, gender, **Age N** (the swimmer's actual age), squad badge, 📊 / ✏️ source icon, ✏️ 🗑️ buttons and the chevron. All cards start **collapsed**; **Expand All / Collapse All** works.
- [ ] **1.3** Pills on the right of each card: a neutral **"N results"** pill on every swimmer; a red **⚠️ Possible duplicate**, and amber **🔶 No SE #** / **🔶 No results**, only where they apply. A swimmer with nothing wrong shows just the results count. Hover Possible duplicate: it names the other swimmer and their date of birth.
- [ ] **1.4** There is **no Add Swimmer button** on the tab (the ＋ menu still has it).
- [ ] **1.5** Hidden swimmers and Former swimmers are **not listed** by default.

## Part 2 - Expanded card
- [ ] **2.1** Expand a swimmer. A strip shows **Date of birth, SE #, Source, County age group, Regional age group**.
- [ ] **2.2** Under it a results table with **every** swimming result (not just the best): columns **Event, Course, Time, Date, Competition, Source**.
- [ ] **2.3** Results are grouped by event (50 Free, 100 Free ... 50 Back ... IM), short course before long course, **newest first** within an event, with "└─" on repeat rows like County. An undated result shows "—".
- [ ] **2.4** The **current best** per event and course is shown in gold; one per group.
- [ ] **2.5** Source reads **Sheet / SE / Manual**. A swimmer with no results says "No swimming results recorded for this swimmer."
- [ ] **2.6** Clicking ✏️ or 🗑️ does **not** expand or collapse the card.

## Part 3 - Filters and toggles
- [ ] **3.1** Gender, **Age** (the ages in your roster), Squad (incl. No Squad, Former Swimmer), Source, Flag (No SE #, No results, Possible duplicate, Hidden, Former) and Search (name or SE #) each work, and combine.
- [ ] **3.2** **Show Former Swimmers** adds the Former swimmers; **Show hidden swimmers** adds the hidden ones. Choosing Squad = Former Swimmer, or Flag = Former / Hidden, also reveals them.
- [ ] **3.3** **Reset Filters** clears the filters and both toggles but keeps your sort.

## Part 4 - Sort
- [ ] **4.1** The **Sort by** menu offers Name, Age, Squad, Gender, Number of results, Most recent result, SE #, Flags, with a ↑ / ↓ button next to it.
- [ ] **4.2** Name starts A-Z. Choosing **Age** puts the youngest first; **Number of results** and **Most recent result** and **Flags** start with the most/newest; ↑/↓ reverses any of them.
- [ ] **4.3** **SE #** sorts by number and swimmers with no SE # are always last. In **Most recent result**, swimmers with no dated result are always last.
- [ ] **4.4** Ties are in name order. The sort stays when you change a filter.

## Part 5 - Footer and actions
- [ ] **5.1** Under the list: **"N of M swimmers shown."** and "N not shown (click for why)". Every swimmer is either a card or listed there once: hidden and Former groups (as in County), and **"N not matching the active filters (Gender: Girls · Age: 12)"** where each row shows what the swimmer IS (e.g. "Ben Brown - Boys, Senior").
- [ ] **5.2** ✏️ opens Edit Swimmer; after Save the card updates. 🗑️ asks first (Cancel deletes nothing), OK removes only that swimmer.
- [ ] **5.3** After a Google Sheet sync or SE import (opened from the ＋ menu while on this tab) the list refreshes by itself.

## Part 6 - Phone width
- [ ] **6.1** The tab bar: **Overview** on its own row, **Roster** on its own row, **County and Regional share one row**.
- [ ] **6.2** Roster cards look like the County cards on a phone (gender icon, pills stacked on the right). Expanded: the profile strip wraps tidily; the results table shows **Event, Course, Time, Date** only (Competition and Source hidden).
- [ ] **6.3** The filter bar wraps like County's (two columns; Sort by sits with its ↑/↓ button; Search and Reset full width). Nothing runs off the screen.

## Part 7 - Nothing else broke
- [ ] **7.1** Overview, County QT, Regional QT, Manage Data, SE import and Backup work as before.
