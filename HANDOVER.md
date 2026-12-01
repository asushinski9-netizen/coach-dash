# Coach Dashboard — Development Handover

## 1. Current release

| Component | Version |
|---|---|
| Dashboard | v2.13.8 |
| Google Apps Script | v2.2.4 |
| Apps Script build | 2.2.4-b5 |
| Apps Script payload | v2.4 |
| Last reported automated baseline | 979 checks, 0 failures |
| Last reported coach UAT | Passed through v2.13.8 |

The reported testing baseline has not yet been independently reproduced following repository reorganisation.

Read `CLAUDE.md` for permanent development instructions.

## 2. Current development activity

Repository reorganisation on branch `repo-cleanup`.

Completed:
- Created repository folder structure.
- Moved technical reference documentation into `docs/`.
- Created `CLAUDE.md`.
- Reviewed current swimmer datasets; repository owner confirmed that names, DOBs, membership numbers and swimming results are synthetic.

Outstanding:
- Consolidate documentation.
- Update README and file references.
- Reorganise backend, tests and fixtures.
- Review historical patches and obsolete files.
- Restore missing test helpers.
- Establish a reproducible automated testing baseline.
- Configure GitHub Actions.
- Review potential historical personal data in Git commits.

No functional application changes are intended during repository reorganisation.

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

- Last reported baseline: 979 checks, zero failures.
- Reproduce the available baseline before functional development.
- Run affected suites during development and the full available suite before release.
- Complete manual UAT for browser and layout changes.
- Preserve the embedded logo.

Expected logo SHA-256 for the line containing `const LOGO_DATA_URI`:

`501b76d31b1c5e3d49aaabb39dd4e4ae752d5fb0915a27e49a4ccf72b35b142f`

Verify against the repository before making application changes.

### Missing test resources referenced in older documentation

- `run_all_tests.sh`
- `make_sample_xlsx.py`
- `nic_rows.json`
- `nic_roster.json`

Restore or replace these as appropriate during test reorganisation. Do not assume the historical test commands currently work.

## 7. Reference documentation

Consult only documents relevant to the current task:

- `docs/architecture.md`
- `docs/data-schema.md`
- `docs/known-bugs-and-fixes.md`
- `docs/project-brief.md`
- `docs/se-matching-scenarios.md`
- `docs/se-pb-import-and-history-plan.md`

The original `coach_dashboard_handover.md` and `session-log.md` are retained during documentation consolidation.

## 8. Recommended next action

Complete repository reorganisation and establish a reproducible testing baseline before resuming feature development.

The next recommended functional release is the Data tab and synchronisation message redesign (#23), followed by warning acknowledgement (#14).

## 9. Handover maintenance

Update this document at the end of each development session.

Keep only the current release state, active work, outstanding decisions and next actions. Record permanent development rules in `CLAUDE.md` and detailed technical changes in the relevant reference documentation.

Do not accumulate historical session transcripts here.
