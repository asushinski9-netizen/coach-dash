# Coach Dashboard — Development Handover

## 1. Current release

| Component | Version |
|---|---|
| Dashboard | v2.13.8 |
| Google Apps Script | v2.2.4 |
| Apps Script build | 2.2.4-b5 |
| Apps Script payload | v2.4 |
| Automated baseline | 1,040 checks passed across 20 suites in a fresh clone |
| Coach UAT | Previously reported through v2.13.8 |

## 2. Repository reorganisation

Work is on `repo-cleanup`. The issue register and changelog summarise active work and shipped fixes. Original handovers, patches, older backend versions and earlier UAT scripts are in [archive](archive/). The active Apps Script is [v2.2.4](backend/apps_script_v2.2.4.gs). Tests, probes, generated-workbook tooling, synthetic fixtures and current-release coach scripts live in [tests](tests/).

The release patch supplied the missing suites, synthetic rows and roster, workbook generator and manual scripts. The current dashboard matched the patch’s target blob before recovery. The older SE field backend test deliberately exercises archived v2.2.3.

The owner confirmed the current test datasets are synthetic. The historical-data review remains open under local issue 16.

## 3. Recently delivered functionality

### v2.12 — Data foundations

- Google Sheets sync imports every dated swimming result.
- Same-day heats and finals are retained separately.
- Improved swimmer identity matching and unique ID enforcement.
- SE-confirmed result protection.
- Explicit conflict and duplicate resolution.
- Result-count reconciliation and import safety checks.
- Sync warnings, retries and script build validation.

### v2.13 — Tabs and usability

Delivered through v2.13.8:
- Improved SE import review wording and layout (#28, #29, #30, #31).
- County and Regional qualifying-time filter counts (#20).
- Dedicated Roster tab.
- Swimmer profile and all-results views.
- Interactive charts and coordinated filters (#32).
- Mobile sorting.
- Synthetic test datasets.

## 4. Remaining v2.13 development backlog

### 1. Data tab and synchronisation message redesign (#23)

- One-line synchronisation summary.
- Collapsible sections for each warning type.
- Skipped rows displayed by record number.
- Unusually fast results.
- Orphaned swimming results.
- SE-confirmed result notes.
- Safe rendering using DOM nodes.

Confirm which warnings are most important to the coach before implementation.

### 2. Acknowledge warnings (#14)

Approved in principle.

- Store fingerprints for acknowledged warnings.
- Prevent already-handled warnings from repeatedly appearing.
- Determine persistence and backup behaviour.
- Provide an option to undo acknowledgement.

Implement alongside or after the Data tab redesign.

### 3. Merge duplicate swimmers

- Introduce a per-swimmer actions menu on the Roster.
- Include Hide/Show functionality.
- Preserve all swimming results unless removal is explicitly approved.
- Reuse existing import safety and reconciliation mechanisms.
- Test with multi-entry swimmers.

### 4. Season toggle and Specialty graph (#33)

Requires coach decisions before implementation:

- Season start date.
- Definition of the current season.
- Whether season selection affects results, PBs and Specialty.
- Specialty calculation methodology.
- Results included in the calculation.
- Radar chart placement and mobile presentation.

## 5. Future development

### v2.14 — Progression

- Visual swimmer progression.
- Full swimming-results history.
- Rename `pbs` to `results` as a separately planned schema migration (#19).

### Deferred

- System Settings and maintenance mode (#27).
- Apps Script performance improvements.
- Per-coach authentication.
- Header-based synchronisation token.
- Other security and infrastructure enhancements.

## 6. Testing and release checkpoints

| Stage | Observed result |
|---|---|
| Starting branch at `247a71f` | 7 of 17 suites exited successfully. Stale assertions and absent import samples prevented a clean run. |
| Recovered release tests before relocation | All 979 checks passed across the original 18 suites. |
| Clean clone after relocation | `npm test` passed 1,040 checks in 20 suites, including 46 frontend and 15 v2.2.3 backend field checks beyond the release suite. |
| Runner failure handling | Running the manifest with missing suite files returned a nonzero exit code. |
| Static deployment paths | Local HTTP GETs returned 200 and matched the starting bytes for the dashboard and both root QT files. The current Apps Script also matched its starting blob. |

Follow the [testing instructions](README.md#testing) for a fresh checkout. The [GitHub Actions workflow](.github/workflows/tests.yml) runs the same command. See the pull request’s Checks tab for the hosted result.

The embedded logo line was verified against SHA-256 `501b76d31b1c5e3d49aaabb39dd4e4ae752d5fb0915a27e49a4ccf72b35b142f`. The cleanup involved no browser layout edits. Coach UAT and a live Sheets sync were not repeated for this branch.

## 7. Reference documentation

Consult only documents relevant to the current task:

- `docs/architecture.md`
- `docs/data-schema.md`
- `docs/known-bugs-and-fixes.md`
- `docs/project-brief.md`
- `docs/se-matching-scenarios.md`
- `docs/se-pb-import-and-history-plan.md`

The [archived release handover](archive/session-logs/coach_dashboard_handover.md) and [session log](archive/session-logs/session-log.md) preserve earlier decisions. Their commands refer to historical layouts.

## 8. Recommended next action

Review the cleanup pull request and its checks. Merge requires the repository owner’s approval. The next functional release is the Data tab and sync message redesign (local issue 23), followed by warning acknowledgement (14). Confirm warning priorities with the coach before implementation.

## 9. Handover maintenance

Update this document at the end of each development session.

Keep only the current release state, active work, outstanding decisions and next actions. Record permanent development rules in `CLAUDE.md` and detailed technical changes in the relevant reference documentation.

Do not accumulate historical session transcripts here.
