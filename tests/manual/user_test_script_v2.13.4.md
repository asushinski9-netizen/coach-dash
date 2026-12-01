# Coach Dashboard - v2.13.4 test script (footer counts account for every swimmer - known-bugs #20)

**What changed:** on the County QT and Regional QT tabs, a swimmer removed by the **Gender, Age Group, Squad or Search** filter used to
vanish silently, so "N swimmer(s) shown" never added up to your roster. Now every swimmer is either shown or listed once under
"N not shown (click for why)", and a swimmer removed by a filter is listed with the filter(s) that removed them.
Nothing about which swimmers are shown has changed.

## Part 0
- [ ] **0.1** Tab title says **Coach Dashboard v2.13.4** (hard refresh if not).
- [ ] **0.2** Note your roster size (📤 Manage Data shows "N swimmers loaded").

## Part 1 - County QT tab
- [ ] **1.1** With **no filters**, open "not shown (click for why)" at the bottom. **Expected:** shown + the number listed = your roster size. There is no "not matching ... filters" group.
- [ ] **1.2** Set **Gender = Girls**. **Expected:** a new group "N not matching the Gender / Age Group / Squad / name filters" lists every boy, each as "Name - Gender (Girls)". Shown + listed still equals your roster size.
- [ ] **1.3** Add **Squad = Junior** as well. **Expected:** a swimmer removed by both shows both, e.g. "Name - Gender (Girls), Squad (Junior)"; one removed by only one shows just that one.
- [ ] **1.4** Reset filters, pick an **Age Group**. **Expected:** swimmers in other age groups are listed as "Age Group (13)" (your chosen group).
- [ ] **1.5** Type nonsense in **Search Swimmer** (e.g. "zzzz"). **Expected:** no swimmers shown, and the footer still lists everyone: hidden / Former swimmers under their own headings, the rest as `Name search ("zzzz")`. Count = your roster size.
- [ ] **1.6** Tick **Show Former Swimmers** and set **Squad = Junior**. **Expected:** a Former swimmer is listed once, as "Squad (Junior)" (not twice).
- [ ] **1.7** A swimmer with **no results at all** still appears under the existing "genuinely no PB recorded" group (not as filtered) when no filter removes them.
- [ ] **1.8** **Reset Filters**. **Expected:** the "not matching" group is gone and the numbers are back to 1.1.

## Part 2 - Regional QT tab and nothing else
- [ ] **2.1** Repeat 1.2 and 1.5 on the **Regional QT** tab. Same behaviour, same counts.
- [ ] **2.2** The older groups are unchanged: "hidden by your current filter" (Course / Stroke / Status), "likely data issue", Former Swimmers, hidden.
- [ ] **2.3** On a phone-width window the footer text wraps and nothing runs off the screen.
- [ ] **2.4** Overview, SE import review and Backup still work.
