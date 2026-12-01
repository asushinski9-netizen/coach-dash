# Coach Dashboard issue register

The numbers below are the project’s original local issue IDs. Use this register for current status. The original descriptions, decisions, root causes, regression evidence and operational workarounds are preserved in the [detailed issue history](../archive/docs/known-bugs-and-fixes-v2.13.8.md).

## Active work and decisions

| ID | Status | Scope or next decision |
|---|---|---|
| 23 | Next feature | Agree which sync warnings matter most to the coach. Keep the build warning visible and render each warning section safely. |
| 14 | Approved in principle | Acknowledge recurring warnings. Decide fingerprint, undo and backup behaviour alongside the Data tab. |
| 25 follow-up | Planned | Merge existing duplicate swimmers from the Roster. Retain every result unless the coach explicitly chooses removal. The corrected-DOB sync fix has shipped. |
| 33 | Awaiting coach decisions | Define season boundaries, affected views, Specialty calculation and mobile presentation. |
| 19 | Future schema change | Migrate the stored `pbs` field across imports, backups and the Apps Script payload before progression work. |
| 27 | Deferred | Settings and maintenance mode. |
| 1, 2, 3 | Deferred | Sync token transport, per-coach access and Apps Script quotas/performance. |
| 4, 5 | Open | Offline QT sync and more complete upload validation. |
| 13 | Partly delivered | DOB comparison and accent folding shipped. Deliberate matching limits are recorded in the [matching scenarios](se-matching-scenarios.md). |
| 16 | Historical review open | The owner confirmed current test datasets are synthetic. Assessment of earlier public commits remains a separate decision. |
| 22 | Mitigated | Retries and build diagnostics were added for intermittent Sheets failures. Retain the deployment troubleshooting notes in the issue history. |

## Operational constraints

- **8** — Publish a new version of the existing Apps Script deployment to retain its URL.
- **15** — Use real-browser UAT for layout, media queries and scrolling.
- **18** — The importer accepts bounded .xlsx reports of current bests. Repeated imports accumulate history.

## Delivered fixes

| IDs | Outcome |
|---|---|
| 6, 7 | Swim England import and the Overview fixture correction shipped. |
| 9, 32 | The Roster exposes profiles and results. Its composition charts, phone chips and dropdowns use the same selection. |
| 10, 11, 12, 21 | Shared identity matching, every dated Sheet result, corrected match wording and orphan reporting. |
| 17 | Synthetic workbook and regression tooling. See the [testing instructions](../README.md#testing) for the current checkout. |
| 20 | County and Regional counts account for active filters. |
| 24, 25, 26 | Unique swimmer IDs, corrected-DOB matching and cleared stale status messages. |
| 28–31 | Import review wording, duplicate choices and conflict indicators. |

See the [changelog](../CHANGELOG.md) for release order and the [handover](../HANDOVER.md) for the current development priority.
