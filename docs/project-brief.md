# Coach Dashboard — Project Brief

## What It Is
A fully self-contained, single-HTML-file coaching dashboard for swimming clubs. It shows, at a glance, how every swimmer in the squad compares against County and Regional championship qualifying times, gives a whole-squad "morning briefing", and lets the coach manage all the underlying data in the browser — with optional sync from Google Sheets and GitHub, a one-file Backup & Restore (v2.8), a Swim England ID per swimmer (v2.9), real PB history (v2.10) import of the club's official Swim England PB reports (v2.11), and, new in v2.12, a Google Sheet feed that carries **every dated swim** (heats and finals) with typo, skipped-row and stale-deployment warnings.

It is a companion to an individual swimmer dashboard (`swim-dash`, `asushinski9-netizen.github.io/swim-dash`), which consumes the same QT JSON formats.

## Who Uses It
Swimming club **coaches** — not swimmers or parents.

## Core Goals
1. Show every swimmer's PBs beside County and Regional QT/CT thresholds.
2. Group and filter by Squad, Gender, Age Group, Stroke, Status and Course.
3. Let coaches manage swimmer and QT data in the browser (sync, upload, inline edit, backup/restore).
4. Keep every dataset recoverable, with conflict handling when sources collide.
5. Calculate age groups from the actual championship dates.
6. Tell the coach *why* a swimmer is not visible.
7. Give a fast whole-squad "what's happening now" view.
8. Defend every data path against bad or malicious input.
9. Let `pbs` hold genuine history without losing any of it to a routine merge (v2.10).
10. **(v2.11)** Let the coach validate and correct manually tracked PBs against the *official* SE record — without either source silently overwriting the other, and with the coach in control of every identity match and every conflicting time.
11. **(Done in v2.12)** The Google Sheet feed carries full dated history; a swimmer is the same swimmer across a corrected date of birth; data is never deleted automatically on a sync.
12. The Roster shipped in v2.13. The v2.14.3 production release introduces structured sync reporting, warning acknowledgements and acknowledgement management. Progression remains on the roadmap.
    
## What It Is Not
- Not a race-results entry tool; not a live feed (sync/import are always coach-triggered); not multi-user or server-based (data is in `localStorage`; sharing is by Sheets/GitHub sync, JSON files, or a backup bundle); no per-coach authentication (known-bugs #1/#2).
- **Not, and will never be, a scraper of Swim England's public results site** — the SE import reads the coach's own exported `.xlsx` files only.
- The SE import is **a forward-accumulating feed, not a history backfill**: the report format only shows each swimmer's current best, so history builds up by importing repeatedly.
- It never creates, deletes or hides a swimmer, never changes squad, name or date of birth.
- Backup & Restore is Replace-only (restoring an old bundle loses later work, including imports).

## Related Files / Repos
| File | Purpose |
|---|---|
| `index.html` | This project — self-contained, no build step |
| [Apps Script v2.2.4](../backend/apps_script_v2.2.4.gs) | Sheets sync with full dated history |
| `county_qt.json` / `regional_qt.json` | QT data, hosted on GitHub for sync (the repo is **public**) |
| `swimmers_pb.json` | Exportable/importable swimmer profiles and PBs |
| `swim-dash/index.html` | Individual swimmer dashboard (separate project) |
| `se-pb-import-and-history-plan.md` | Plan, as-built notes, proposed roadmap |
| `se-matching-scenarios.md` | Exactly how the SE import matches swimmers (auto / suggested / skipped) |
| `test_*.js`, `probe_*.js`, fixtures | Dev-time tests (see `architecture.md`); synthetic fixtures in `tests/fixtures/` |
| [v2.11 coach script](../archive/previous-test-scripts/user_test_script_v2.11.md) | Coach manual test script (UAT passed) |

## Current Version
Dashboard v2.14.3, officially released on 6 December 2026. Google Apps Script v2.2.4, build 2.2.4-b5, payload version 2.4.

See the [handover](../HANDOVER.md) for current project status and validation, the [official release](https://github.com/asushinski9-netizen/coach-dash/releases/tag/v2.14.3) for release details, and the [issue register](known-bugs-and-fixes.md) for remaining work.
