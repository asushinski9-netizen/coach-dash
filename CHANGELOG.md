# Coach Dashboard changelog

## v2.14.3 release candidate

- The sync report separates review items from information, with swimmer counts, result totals, a build check and expandable sections for individual notes.
- Coaches can acknowledge eligible items on this browser and undo that choice. Confirmed swimmer clears and successfully saved roster replacements reset acknowledgements.
- Acknowledgements now distinguish individual swims, both sides of an SE membership change and same-name swimmers. Earlier summary acknowledgements can be reviewed again.
- Preserve the skipped-row warning when only its total is available. Keep a resurfaced warning visible during the close countdown and preserve the latest error when editing acknowledgements.
- Integrated the two recovered probes and added backup/restore coverage. See the [recovery record](docs/v2.14-recovery.md).

## v2.13.8 repository reorganisation

- Consolidated the issue register and retained the detailed release notes, patch files and original handover in the archive.
- Moved the current Apps Script to `backend/` and preserved both earlier versions.
- Restored the release probes, workbook generator, synthetic fixtures and manual UAT scripts from the v2.13.8 patch.
- Added a single regression command for local use and pull-request CI.

## v2.13.1–v2.13.8

- Clarified Swim England review wording and duplicate/conflict choices (v2.13.1–3).
- Corrected County and Regional footer counts and clarified which active filters exclude a swimmer (v2.13.4–5).
- Added the Roster with profiles, all swimming results, sorting and visibility filters. v2.13.7 superseded v2.13.6 before coach UAT.
- Linked interactive Roster charts, mobile chips and dropdown filters (v2.13.8).

## v2.12–v2.12.11

- Apps Script v2.2.4, payload 2.4, returns every dated Sheet result. The dashboard retains same-day heats and finals and reports orphaned results.
- Added sync diagnostics, skipped-row reporting, unique-ID repair and safeguards for corrected dates of birth.
- v2.12.8–11 added import result-count reconciliation, protection for SE-confirmed swims, explicit duplicate removal choices and clearer review notes.

## v2.8–v2.11

- v2.8 added backup and restore. v2.9 added the Swim England membership field.
- v2.10 added dated results history. v2.11 added coach-reviewed imports from Swim England workbooks.

The [historical register](archive/docs/known-bugs-and-fixes-v2.13.8.md) includes earlier fixes and verification notes. The [session log](archive/session-logs/session-log.md) and [release handover](archive/session-logs/coach_dashboard_handover.md) preserve the original decisions and UAT accounts.
