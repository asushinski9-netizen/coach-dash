# Coach Dashboard handover

## v2.14.3 release candidate

| Component | State |
|---|---|
| Production at recovery start | v2.13.8 on main at 1c777eb |
| Release branch | release/v2.14.3-recovery, [PR #16](https://github.com/asushinski9-netizen/coach-dash/pull/16) |
| Candidate | Dashboard v2.14.3, Apps Script v2.2.4 build 2.2.4-b5, payload 2.4 |
| Local regression | Baseline 1,040/20 suites. Initial candidate 1,133 passing checks/23 suites. The acknowledgement revision adds 41 checks in a 24th suite. The PR Checks tab records hosted results for each revision. |
| Browser smoke | Chromium desktop and two phone-width viewports, with synthetic Sheets data |
| Awaiting acceptance | Coach review and a live authorised Sheets sync. Publication follows owner-approved merge. |

The sync modal groups warnings by type, counts individual review and information items, and allows eligible items to be acknowledged and restored. A build mismatch remains prominent. Acknowledgements are browser-local. The owner selected reset after a successful swimmer upload Replace or backup Restore that replaces swimmers. Confirmed swimmer clears also reset them. Merge, QT-only operations, cancellation and an unsuccessful save retain them.

The main code change is in index.html. Recovered probes and replacement tests live in tests/probes and are registered in tests/run.js. See the [inventory, file mapping and verification](docs/v2.14-recovery.md), [candidate UAT](tests/manual/user_test_script_v2.14.3.md), [testing instructions](README.md#testing) and [browser release procedure](docs/browser-release-maintenance.md).

## Review and deployment

Review the release PR, run the remaining coach acceptance checks, then merge when satisfied with its required regression check. Verify the merged Pages deployment and live version. This frontend release uses the existing Apps Script deployment and QT files.

All six eligible types now use the affected swimmer and specific warning facts. A warning without reliable identification remains visible. Earlier candidate acknowledgements can be removed from the list and recurring items can be acknowledged again. The original Node/jsdom exception is unavailable. The pinned runtime passed the suite.

## Backlog

The [issue register](docs/known-bugs-and-fixes.md) tracks the duplicate swimmer merge tool, season and Specialty decisions, settings, historical data review, and a separately planned pbs migration and progression view. The [archive](archive/) retains the earlier design history. Keep future handovers focused on the active branch, commit, verified checks and outstanding owner decisions.
