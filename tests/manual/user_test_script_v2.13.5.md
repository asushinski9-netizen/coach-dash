# Coach Dashboard - v2.13.5 test script (footer wording: what the swimmer IS, filters named once)

Wording-only follow-up to v2.13.4. Which swimmers are shown or listed has not changed (your counts all passed). What changed is how
the "not matching the filters" group reads, so a row cannot be mistaken for a fact about the swimmer.

## Part 0
- [ ] **0.1** Tab title says **Coach Dashboard v2.13.5** (hard refresh if not).

## Part 1 - County QT tab, open "not shown (click for why)"
- [ ] **1.1** Set **Gender = Girls**. **Expected:** the heading reads **"N not matching the active filters (Gender: Girls)"** and each boy is listed as just **"Name - Boys"**. No row says "Girls" or "Gender (...)".
- [ ] **1.2** Add **Squad = Junior**. **Expected:** heading **"(Gender: Girls · Squad: Junior)"**. A boy who is a Senior reads **"Name - Boys, Senior"**; a boy who is a Junior reads **"Name - Boys"**; a girl who is a Senior reads **"Name - Senior"**. A swimmer with no squad reads **"Name - No squad"**.
- [ ] **1.3** Reset, choose an **Age Group**. **Expected:** heading **"(Age Group: 14)"** (your chosen group); other swimmers read e.g. **"Name - Age Group 13"** (their own).
- [ ] **1.4** Type nonsense in **Search Swimmer** ("zzzz"). **Expected:** heading **'(Search: "zzzz")'**; each row reads **'Name - name doesn't contain "zzzz"'**. Combine with Gender = Girls: heading **'(Gender: Girls · Search: "zzzz")'**, a boy reads **'Name - Boys, name doesn't contain "zzzz"'**.
- [ ] **1.5** In every case: shown + listed still equals your roster size, and the hidden / Former / no-PB groups read as before.
- [ ] **1.6** Reset Filters: the group disappears.

## Part 2 - Regional and layout
- [ ] **2.1** Repeat 1.1 on **Regional QT**: same wording.
- [ ] **2.2** On a phone-width window the heading and rows wrap cleanly with nothing running off the screen.
- [ ] **2.3** Overview, SE import review and Backup still work.
