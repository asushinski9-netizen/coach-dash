# Coach Dashboard — AI Development Instructions

## 1. Project overview

A browser-based swimming club coaching dashboard providing swimmer profiles, swimming results, County and Regional qualifying times, Google Sheets synchronisation, Swim England report import and performance analytics.

- Repository: `asushinski9-netizen/coach-dash`
- Frontend: self-contained `index.html`
- Backend: Google Apps Script
- Storage: browser localStorage and Google Sheets
- Deployment: GitHub Pages
- Testing: Node.js, jsdom and synthetic fixtures
- Companion application: `swim-dash`

## 2. Session initialisation

1. Read this file and `HANDOVER.md` first.
2. Check the current repository state and active branch.
3. Treat repository source code as the source of truth.
4. Read additional documentation only when relevant to the task.
5. Confirm the intended scope before implementing significant behavioural or architectural changes.
6. Do not reopen previously agreed design decisions without justification.

## 3. Reference documentation

| File | Purpose |
|---|---|
| `HANDOVER.md` | Current state, priorities and next actions |
| `README.md` | Project overview and navigation |
| `docs/architecture.md` | Technical architecture and implementation |
| `docs/data-schema.md` | Data structures and contracts |
| `docs/project-brief.md` | Project goals and scope |
| `docs/known-bugs-and-fixes.md` | Known issues and resolved defects |
| `docs/se-matching-scenarios.md` | Swimmer matching rules |
| `docs/se-pb-import-and-history-plan.md` | Swim England import and results history |

Do not load historical patches, session logs, obsolete source versions or unrelated fixtures unless specifically required.

## 4. Architectural constraints

- Preserve the self-contained HTML deployment unless an architectural change is explicitly agreed.
- Do not introduce external runtime scripts or unnecessary dependencies.
- Never scrape Swim England.
- Preserve compatibility with the companion swimmer dashboard and existing qualifying-time JSON URLs.
- Route localStorage writes through `lsSet`.
- Route swimming-results data through `sanitiseSwimmersData`.
- Use existing helpers and shared functions rather than duplicating logic.
- Render untrusted data safely using DOM APIs and `textContent`.
- Preserve the SE import parser and orchestration markers used by automated tests.

## 5. Data integrity and business rules

- A heat and a final are separate swimming results.
- A dated result is identified by event, course, date and time.
- Never match swimmers by name alone.
- Swimmer IDs must remain unique.
- Google Sheets is authoritative for swimmer identity fields, subject to existing matching and DOB safeguards.
- Never automatically delete swimming results during synchronisation.
- Report orphaned swimming results rather than deleting them.
- Preserve SE-confirmed results and remembered coach overrides.
- Swim England import must not create or remove swimmers or modify their profile fields.
- Import preview and apply must use the same outcome logic.
- Preserve `replaced` and `removed` metadata across sync, editing and backup/restore.
- Result deletions during import require explicit coach choices; never make them default or bulk actions.
- Reconcile swimming-result counts before committing import changes.
- Preserve confirmation for Remove-mode synchronisation.
- Backup and Restore remains Replace-only.

## 6. Development workflow

- Work on a dedicated branch where practical.
- Prefer targeted changes over complete file rewrites.
- Establish a relevant test baseline before modifying behaviour.
- Reproduce reported defects before fixing them.
- Write regression tests first and demonstrate that they fail for the expected reason.
- Run affected tests after each change and the full available suite before release.
- Commit each stable development step.
- Measure performance before attempting optimisation.
- Avoid broad search-and-replace operations.
- Preserve unrelated functionality, formatting and assets.
- Review diffs before handing changes back.

## 7. UI conventions

- Use clear, coach-friendly wording.
- Use "swimming results" for recorded swims and "PB" only for genuine personal bests.
- Use hyphens rather than em-dashes in UI wording.
- Preserve mobile responsiveness and existing CSS conventions.
- Check empty, disabled and no-change states.
- Preserve wizard scroll and expansion state using existing `data-keep` conventions.
- Keep explicit warnings visible, particularly incorrect Apps Script build warnings.
- Verify HTML structure, balanced tags and sibling relationships.

## 8. Testing and release

- Verify that referenced test files and helpers exist before running commands.
- Never claim a test has passed unless it was executed successfully.
- Use synthetic test data only.
- Preserve the embedded logo and verify its integrity before and after relevant changes.
- Treat browser layout and visual behaviour as unverified until tested in a real browser.
- Provide manual UAT steps for changes requiring visual verification.
- Maintain consistent dashboard version and Apps Script build markers.
- When Apps Script behaviour changes, update `SCRIPT_BUILD` and `EXPECTED_SCRIPT_BUILD` consistently.
- Deploy Apps Script as a new version of the existing deployment, not a new deployment URL.
- Verify the deployed build using the dashboard synchronisation message.

## 9. Security and privacy

- This repository is public.
- Never commit real swimmer data, personal identifiers, credentials, tokens or private exports.
- Use fully synthetic fixtures.
- Do not expose sensitive information in logs, documentation or test output.
- Remember that deleting a file does not remove its earlier versions from Git history.

## 10. End-of-session handover

Update `HANDOVER.md` with:

- Current version and build.
- Changes completed.
- Files changed.
- Tests executed and actual results.
- UAT status.
- Outstanding issues and decisions.
- Recommended next development task.

Keep the handover concise. Move historical details to the appropriate reference documentation rather than accumulating them in the handover.
