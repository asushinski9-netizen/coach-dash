# Coach UAT for v2.14.3

Use an isolated browser profile and synthetic or disposable data. For a live-sync acceptance check use an authorised test Sheet and the existing Apps Script deployment. Record the candidate commit, browser, viewport and result for each step. Keep swimmer records and tokens out of public PRs and screenshots.

| Step | Action | Expected result |
|---|---|---|
| 1 | Open the candidate on desktop and phone. Inspect the tab title, logo, Overview and Roster. Open Google Sheets sync. | Title ends in v2.14.3. The logo renders. Modal headings and actions are reachable. |
| 2 | Load both QT files. Sync a known roster in Keep mode against build 2.2.4-b5. Compare the before/after swimmer and result counts with the fixture. | Stats distinguish added, updated and unchanged swimmers. History status and actual script build are visible. A clean result closes after three seconds. |
| 3 | Sync a fixture containing a fast result, an orphaned result and a skipped Sheet row. Expand their headings. Repeat at phone width. | Review counts match visible items. Informational counts appear separately. The omitted swim is retained. The skipped row shows location, swimmer and problem. Headings, table and buttons fit or scroll within the dialog. |
| 4 | Acknowledge one eligible item, then acknowledge the displayed items in a section. Reopen and sync the same fixture. Undo an acknowledgement. | Counts and labels update. Unchanged items stay quiet on this browser. Undo reveals the item. Build mismatch and skipped rows remain visible and cannot be acknowledged. |
| 5 | With an acknowledgement saved, cancel a swimmer Replace and a backup Restore. Merge a swimmer file and replace only County or Regional QT. | Existing acknowledgements survive all four operations. |
| 6 | Export a backup. Confirm swimmer upload Replace, then seed an acknowledgement and restore the backup. Compare swimmer IDs and dated results, including a same-day heat and final and any SE overrides. | Acknowledgements clear after each successful roster replacement. Results and override metadata survive the backup round trip. A backup omitting swimmers leaves them and their acknowledgements alone. |
| 7 | Acknowledge again. Cancel Clear swimmers, then confirm it. Repeat with Clear All using disposable data. | Cancel retains data and notes. Confirm removes them. A later sync can show the warning again. |
| 8 | Preview a synthetic SE workbook with a conflict. Cancel, reopen and inspect explicit choices before applying. Cancel a Remove-mode Sheets sync that would delete swimmers. | Preview shows the affected swimmers/results. Cancel preserves them. SE protection, import reconciliation and Remove confirmation still operate. |
| 9 | Reopen the dashboard with saved data, compare County and Regional thresholds, and check Roster filters and charts. | Data reloads. The existing JSON paths work. Phone buttons remain usable and charts/filters agree. |

Historical notes report v2.14.1 feedback and v2.14.2 sign-off. These steps cover the final wording, release title and owner-approved acknowledgement lifecycle. Record outstanding acceptance checks on the PR.
