# Coach Dashboard handover

## Current production release

| Component | State |
|---|---|
| Dashboard | v2.14.3 |
| Release date | 6 December 2026 |
| Production release commit | 04acf981a41a3674894c60da0ee9475c613155cf |
| Release PR | #16 — merged |
| Google Apps Script | v2.2.4 |
| Apps Script build | 2.2.4-b5 |
| Payload version | 2.4 |
| Automated regression | 1,174 passing checks across 24 suites |
| Node.js | 24.22.3 |
| jsdom | 30.1.3 |
| Python | 3.12 |
| GitHub Pages deployment | Successful |
| Main branch protection | Active |

The official production release is available at:
https://github.com/asushinski9-netizen/coach-dash/releases/tag/v2.14.3

## Latest delivered functionality

- Structured Google Sheets synchronisation report.
- Expandable warning categories.
- Individual and bulk warning acknowledgement.
- Undo of acknowledged warnings.
- Warning-specific fingerprints for all six eligible warning types.
- Independent acknowledgement of warnings for swimmers sharing a name.
- Protection against suppressing new, changed or ambiguous warnings.
- Acknowledgement reset following successful roster Replace, applicable backup Restore and confirmed swimmer clearing.
- Preservation of acknowledgements during Merge, QT-only operations, cancellation and unsuccessful saves.
- Updated GitHub Actions with native Node.js 24 support and SHA-pinned action versions.

The existing Apps Script deployment, qualifying-time JSON files and backup format remain compatible.

## Development and validation

The complete regression suite is executed through `npm test` and GitHub Actions.

All development changes must be made on a dedicated branch and integrated through a pull request. The required `regression` status check must pass before merging into main.

Automated regression testing does not replace manual acceptance testing. Consult the release PR for recorded acceptance results.

Read `CLAUDE.md` for permanent development instructions.

## Outstanding development backlog

The issue register at `docs/known-bugs-and-fixes.md` remains authoritative.

- #25 follow-up — Merge existing duplicate swimmers from the Roster.
- #33 — Season filtering and Specialty calculations, subject to coach decisions.
- #19 — Rename the stored `pbs` field and prepare the schema migration before progression development.
- #27 — Settings and maintenance mode.
- #4 and #5 — Offline qualifying-time synchronisation and additional upload validation.
- #16 — Historical repository data review remains outstanding.

Other deferred issues remain documented in the issue register.

## Current priority

Establish a sustainable development and release workflow using Claude Free, GitHub browser-based editing and GitHub Actions.

Optimise Claude Project context, standardise incremental development packages, maintain durable GitHub checkpoints and complete the browser-only release maintenance instructions before undertaking another major functional release.

## Reference documentation

- `CLAUDE.md` — Permanent development rules.
- `README.md` — Project overview and testing instructions.
- `CHANGELOG.md` — Release history.
- `docs/architecture.md` — Application architecture.
- `docs/data-schema.md` — Data contracts and storage.
- `docs/known-bugs-and-fixes.md` — Active issues and delivered fixes.
- `docs/browser-release-maintenance.md` — Browser-based release procedures.
- `docs/v2.14-recovery.md` — Historical recovery and validation evidence.
- `tests/manual/user_test_script_v2.14.3.md` — Release acceptance tests.

Keep this handover concise and current. Do not accumulate historical session transcripts here.
