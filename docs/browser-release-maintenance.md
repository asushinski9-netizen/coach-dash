# Maintain and release from GitHub in a browser

1. On **Code**, select **main**. Open its latest commit and check the Actions results. Read HANDOVER.md, CHANGELOG.md and the relevant test or design notes. Record the starting commit in the PR description.
2. Use the branch selector to create a release branch from main. On that branch, use the pencil on a file or **Add file → Upload files** in its destination folder. For a multi-file change, press **.** on the repository page to open GitHub's web editor, review the Source Control diff, commit, then push. Check the branch name before each commit.
3. Commit a working feature, its tests and fixtures together. Register each new suite in tests/run.js. Update the title, README, handover and changelog for a release. Record pending work in the PR while the evidence is fresh. A ZIP is a secondary copy. Record its base commit and hashes so another maintainer can compare its actual contents after a session reset.
4. Open **Pull requests → New pull request**. Choose main as the base and the release branch as the compare branch. In **Files changed**, check paths, unexpected deletions, personal data, configuration changes and the logo. In **Checks → regression**, open the npm test step. Confirm the suite list, total, zero failures and zero failed suites. A green check from an older commit does not validate subsequent edits.
5. When a check fails, open its first failing step. Installation failures belong to the setup step. For a failed suite, identify the behaviour and fixture before changing code. Correct it on the same branch, commit and watch the new run. **Actions → Dashboard regression tests → Run workflow** can also test a selected branch. Record the run and commit in the PR.
6. Perform the release's manual script from tests/manual. For a local browser preview, download the candidate branch from **Code → Download ZIP**, extract it and open index.html in a disposable browser profile. Use the actual served dashboard for origin-dependent storage and live-sync acceptance. Record successful steps and any limitations without posting private data.
7. When the candidate is current with main, regression is green, review conversations are resolved and you approve, use the PR's **Merge** button. Watch both the regression and Pages jobs for the merged commit in **Actions**. Hard-refresh the deployed site. Check the tab title, logo, both root QT URLs, Roster and sync build. Record the production smoke outcome.
8. If production needs a rollback, use **Revert** on the merged PR when available. Review and test the generated revert PR, merge it and verify Pages again. A code rollback does not recover browser data. Restore a coach backup only with explicit confirmation.

The CI configuration installs Node from .nvmrc, Python 3.12 and the locked dependencies. These steps use GitHub's browser UI and the repository's Actions workflow. For this frontend release, retain the existing Google Apps Script deployment. When backend code changes in a future release, update both build markers and publish a new version within the existing deployment.

## Updating the actions used by regression

GitHub runs checkout and the two setup actions with the JavaScript runtime declared by each action. The dashboard tests use the Node version in `.nvmrc` and the jsdom version in `package-lock.json`. An action runtime warning can therefore appear even when the tests already use Node 24. [GitHub's Node 20 migration notice](https://github.blog/changelog/2025-09-19-deprecation-of-node-20-on-github-actions-runners/)

| Action pinned for v2.14.3 | Compatibility with this workflow |
| --- | --- |
| [checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1) | The v7 restrictions on privileged triggers do not apply to the existing `pull_request`, `push` and manual triggers. Keep `persist-credentials: false`. |
| [setup-node v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0) | The workflow uses explicit npm caching and installs from the lockfile. It does not publish packages or depend on the dummy registry token removed in v7. |
| [setup-python v7.1.0](https://github.com/actions/setup-python/releases/tag/v7.1.0) | v7 removed the `pip-install` input. The workflow already installs requirements in a separate step and uses the requirements file for pip caching. |

1. Open each action's **Releases** page. Read the stable release notes and the breaking changes for each intervening major version. From the tag, open `action.yml` and inspect `runs.using`. Compare the documented minimum runner version with **Checks → regression → Set up job**. All three pins above declare `node24`.
2. Open the release tag's commit on GitHub and copy its full commit SHA. On the release branch, edit the three `uses` references in `.github/workflows/tests.yml`. Keep the release tag beside each SHA as a comment so the pin can be checked in a browser. Commit the workflow edit separately.
3. In **Files changed**, verify the refs are the only workflow edits. Preserve the `regression` job name required by **Protect main**, event filters, permissions, checkout settings, caches, runtime selectors and install/test commands.
4. Open **Checks → regression** on the new PR commit. In **Set up job**, verify the downloaded action SHAs. Check the setup output for the project runtimes, then open **Run npm test** and compare the total and suite count with the release baseline (1,174 checks across 24 suites for v2.14.3). Confirm zero failures. Search the complete job log for `Node.js 20 is deprecated` and inspect the run's warning annotations. Record the commit, run link and totals in the PR.

## Claude Free development protocol

These ten rules govern AI-assisted development with Claude Free. They sit alongside the release steps above, which remain unchanged, and the permanent instructions in `CLAUDE.md`.

1. **One objective at a time.** Work on one clearly defined development objective at a time.
2. **Branch and starting commit.** Always identify the development branch and the starting commit. Release step 1 records the starting commit in the PR description.
3. **Agree significant changes first.** Agree significant behavioural and architectural changes before coding.
4. **Reproduce first.** Reproduce defects and establish regression tests before implementing fixes.
5. **Small, targeted changes.** Prefer small, targeted, independently testable changes.
6. **Save and commit.** Save generated artefacts and commit every stable development increment.
7. **GitHub Actions is authoritative.** Use GitHub Actions as the authoritative automated regression runner. Release steps 4 and 5 describe how to read and re-run the **regression** check.
8. **Status in the Draft PR.** Record in-progress development status in the Draft PR.
9. **Never merge unvalidated work.** Never merge unvalidated or incomplete changes into main. Release step 7 lists the conditions for merging.
10. **Conversation history is not the record.** Never rely on AI conversation history as the sole development record.

The checkpoint and recovery procedure below applies these rules.

## Checkpoint and recovery procedure

### Saved, committed and validated work

- **Saved** work is a file on your computer or in a Claude output. **Committed** work is on the development branch. A **validated checkpoint** is a commit whose diff has been independently reviewed and whose regression run passed, with the evidence recorded in the Draft PR. A successful commit alone does not establish a validated checkpoint.
- Commits to a development branch do not automatically trigger the current regression workflow unless an applicable PR exists or the workflow is run manually (release step 5). Confirm that a run exists for the exact checkpoint commit.

Establish a checkpoint only when all of these are true:

1. The increment is within the agreed scope and the commit SHA is recorded.
2. **Files changed** shows only the intended paths and the expected additions and deletions, with no personal data.
3. The regression run is for that commit. In **Checks → regression**, open the npm test step and compare the suite list and total with the applicable recorded baseline (the starting commit's baseline in the PR or HANDOVER.md). There must be zero failures and zero failed suites.
4. Manual UAT is done where behaviour changed, or the PR states why it is not required.

### Checkpoint record template

Paste this into the Draft PR after each validated increment:

```
## Checkpoint N - Validated
- Date:
- Development branch:
- Starting commit:
- Checkpoint commit:
- Increment and scope:
- Files changed:
- Changes (additions / deletions):
- Independent diff review:
- Regression run link:
- Actual regression results (checks, suites, failures):
- Manual UAT:
- Production impact:
- Outstanding issues:
- Next development activity:
```

### Recovering after a usage limit, interruption or lost context

1. Do not rely on the earlier conversation. Open the Draft PR and the development branch. Compare the branch's latest commit with the last recorded checkpoint commit.
2. Start a fresh Claude Project conversation. Supply CLAUDE.md, HANDOVER.md, the Draft PR description and the current copy of any file under change.
3. Request a read-only recovery assessment before any work: production version, branch, starting commit, latest checkpoint, PR status, completed increments, files changed, regression results and evidence, outstanding objective, constraints, discrepancies and a proposed next scope. It must separate what the sources establish from what it cannot verify.
4. Check the unverified items on GitHub. Approve the next scope before any implementation starts.

### Verifying an artefact before and after committing

- Before committing, compare the downloaded file with the last checkpoint version. Confirm it contains the intended change and that nothing else differs. If the file is unchanged or incomplete after an interruption, download the correct output again from the session rather than regenerating it.
- After committing, open the commit or **Files changed** diff on GitHub and confirm that the additions and deletions match what was reported.

### Recovering from an incomplete, incorrect or failed increment

- Prefer a corrective commit on the existing development branch. Find the first failing step (release step 5), correct it, commit and validate the new commit.
- To return a file to a checkpoint, open it at the checkpoint commit in the browser, copy its content into the branch file and commit that as a new commit.
- Do not force-push or rewrite Git history. Create a separate recovery branch only when necessary and with approval. Branch it from the last validated checkpoint commit and record it in the Draft PR.
- Development recovery is not production rollback. For a merged release, use release step 8. A code rollback does not recover browser data.

### Maintaining the record

- **Draft PR:** the authoritative record of in-progress development. Update it after every checkpoint, and record the last known state when work is interrupted. Keep it in draft until every increment is validated and reviewed.
- **HANDOVER.md:** the current development state. Review it at the end of the session or during final review, as CLAUDE.md requires. Update it without expanding an explicitly agreed scope, and record in the PR any update that is deferred.

## Standard development and release packages

Use these formats with the Claude Free development protocol and checkpoint and recovery procedure above. The branch holds the artefacts, the Draft PR holds progress and approval records, and GitHub Actions provides authoritative regression evidence. Keep templates reusable: obtain versions and expected test counts from the current baseline, never from a hard-coded example. Use only synthetic fixtures and keep private data out of public artefacts and evidence.

### Package A - Development initiation

Use `.github/pull_request_template.md` for the task record. Prepare its objective, scope, baseline, acceptance criteria, source files and planned increments before implementation; publish them in the Draft PR as soon as the branch has a change that can be compared with main. Record owner scope approval. If a Draft PR cannot yet be opened, retain the initial record locally until then. Do not manufacture a functional change just to open a PR.

Copy this prompt into a fresh Claude Project conversation with the task record and relevant source files:

```text
Read HANDOVER.md first, then CLAUDE.md and the relevant sections of docs/browser-release-maintenance.md. Follow Package A and the established development protocol.
Use the supplied task record: objective, issue, scope and exclusions, acceptance criteria, production versions/build/payload, branch, full starting SHA, regression baseline and source files.
Perform read-only initialisation. Identify discrepancies, unknowns, applicable constraints and a proposed sequence of small testable increments. Identify required tests and expected evidence; reproduce defects and plan failing-before/passing-after tests where applicable.
Do not claim live repository or test verification without evidence. Do not implement until I approve the scope. After approval, work on one agreed increment at a time and use Package B for delivery. Do not commit, merge, deploy or alter unrelated files without my explicit approval.
```

### Package B - Development increment

B1: Generate complete downloadable copies of changed files (or explicitly identify deleted paths). Prefer individual files; a multi-file ZIP is optional. Produce the artefacts and a compact inventory before a long explanation. Use this delivery format for each increment:

```text
## Increment N - Delivery
- Approved objective and increment scope:
- Branch / original starting SHA / source checkpoint or base SHA:
- Status: Generated / In progress (if incomplete)
- Artefacts: filename, repository path, add/modify/delete, downloadable file or link:
- Implementation summary and expected diff (counts if measured):
- Tests added/changed/removed and runner registration, where applicable:
- Tests executed: command, revision, actual results, failing-before/passing-after evidence where required:
- Tests not executed / outstanding UAT and acceptance steps:
- Compatibility or production impact:
- Limitations, unfinished work and next activity:
```

For a ZIP, include a manifest with the source SHA, changed repository paths, change types and SHA-256 hashes of delivered files. Identify deletions separately. The ZIP is a transfer copy, not the release authority. A generated file is not a validated checkpoint.

B2: The independent reviewer compares the artefacts to the source revision, reviews scope, architectural constraints, test coverage and privacy, and reports discrepancies. The owner authorises the commit. Verify the committed files against the reviewed artefacts, then validate the relevant commit in GitHub Actions.

B3: Use the existing **Checkpoint record template** above unchanged. Optional fields: previous checkpoint (full SHA) and artefact Git blob SHA (per path, where useful). Do not label a checkpoint validated until all existing checkpoint requirements are met, including applicable manual UAT. Record evidence in the Draft PR; link to detailed evidence instead of copying it repeatedly.

Use these status terms precisely: Proposed (scope not approved); Approved (implementation authorised); In progress; Generated (artefacts produced); Reviewed (independently inspected); Committed (saved in GitHub); Validated (required review and validation completed); Accepted (owner accepts final candidate); Merged (integrated into main); Released (production verified and formal release published, where applicable). A later change can invalidate earlier evidence or approval.

For documentation-only work, record why behavioural tests or application UAT are not applicable; full GitHub regression and independent review still apply. For defects, reproduce and add regression coverage where reproducible; for changed user behaviour, supply manual UAT. Apply compatibility checks proportionately, without waiving required checks.

### Fresh-session recovery prompt

Use the existing recovery procedure above. Supply the current HANDOVER.md, CLAUDE.md, relevant maintenance guide section, Draft PR description, branch tip and checkpoint evidence, and current files under change. Include any known uncommitted artefacts separately.

```text
Perform a read-only recovery assessment under the checkpoint and recovery procedure. Do not rely on the earlier chat. Identify production versions/build/payload, actual PR title and status, branch, original starting commit, latest branch tip, latest validated checkpoint, completed and incomplete increments, changed files, regression evidence, UAT, constraints and outstanding decisions. Distinguish committed and validated work from uncommitted or unverified artefacts. Identify discrepancies and propose the next small increment. Separate supplied facts from items requiring independent GitHub verification. Do not implement until I approve the recovered state and next scope.
```

### Package C - Release candidate record

Append the following to the existing PR for an application release only. Use references to earlier checkpoint and UAT records instead of duplicating evidence. The complete Git tree at the final candidate SHA is authoritative. A commit-specific GitHub source archive is optional; a Claude-generated release ZIP is not required. Keep the candidate record distinct from the production closure record.

```text
## Release candidate - [target version]
### C1 - Identity
- Previous production release/tag and full production commit SHA:
- Target dashboard / Apps Script version / build / payload:
- Branch / original starting SHA / final candidate full SHA / PR:
- Release type and applicable components:

### C2 - Artefacts
- Candidate tree or commit URL:
- Changed paths and purpose (link to reviewed diff):
- Tests, fixtures, runner, locked dependencies and workflow complete:
- Version markers, README, CHANGELOG, HANDOVER and manual UAT script reviewed:
- Missing artefacts or deferred documentation (with justification):

### C3 - Changes since previous production
- Delivered functionality / fixes / behavioural changes:
- Technical improvements / known limitations / deferred backlog:
- Changelog and draft release notes reference:

### C4 - Compatibility
- Compatibility assessment (component, impact, evidence; see matrix guidance):
- Migration / data integrity risks / outstanding blockers:

### C5 - Automated regression
- Commit-specific evidence record (see regression format below):
- Expected versus actual coverage; additions/removals and approval of reductions:

### C6 - Manual UAT
- Candidate acceptance script and completed evidence (see UAT format below):
- Outstanding tests / limitations:

### C7 - Deployment and recovery
- Affected components, deployment sequence and prerequisites:
- Existing Pages, Apps Script and QT URLs preserved or approved exceptions:
- Backend previous deployment version and rollback procedure, if applicable:
- Data backup / migration / recovery plan, if applicable:
- Production smoke checks and rollback triggers:

### C8 - Approval and closure
- Gate 1 (completeness): Pending / evidence:
- Gate 2 (regression and UAT): Pending / evidence:
- Gate 3 (owner approval for exact SHA): Pending / owner/date/reference:
- Merge commit / post-merge regression: Pending
- Gate 4 (deployment and production verification): Pending / evidence:
- Official release tag / URL: Pending
- Handover / outstanding items / next objective:
```

For C4, assess application architecture; Apps Script/build/deployment; Sheets/payload; swimmer identity; historical results and SE metadata; browser storage; backup/restore; both QT endpoints/formats; companion dashboard; UI/mobile/logo; privacy/security; dependencies/CI/protection. For each relevant component record impact (unchanged, changed-compatible, migration required, blocking issue, N/A or not assessed) and justification/evidence. An unchanged file does not prove runtime compatibility. Unassessed applicable risks and blockers must be resolved before approval.

### Regression and manual acceptance evidence

Use these compact records within the Draft PR, checkpoint or release record as applicable; link to the authoritative run and do not repeat full logs.

```text
Regression evidence
- Candidate/checkpoint SHA (full); tested checkout SHA; PR base SHA if relevant:
- Workflow / run link / date / job:
- Expected checks and suites / actual passes, failures, passed and failed suites:
- Coverage changes (added/modified/removed tests, reasons and approvals):
- Runtime (Node, Python, jsdom) / relevant warnings:
- Independent reviewer / result / outstanding issues:
```

For PR workflows that test a generated merge commit, confirm that the tested ref corresponds to the current PR head and base; record both candidate and tested revision. For push or manual runs confirm the checkout SHA matches the intended revision. Inspect actual `npm test` output and suite list; do not rely on a green icon alone. Explain and obtain approval for reductions in coverage. A new commit or changed base requires fresh applicable validation.

```text
Manual UAT evidence
- Candidate SHA / test script path / date / tester:
- Browser, device, viewport and environment (served candidate, local preview, authorised test Sheet as applicable):
- Test data: synthetic or authorised disposable data; no private evidence in GitHub.

| ID | Scenario | Expected | Actual / evidence | Status |
| --- | --- | --- | --- | --- |
| UAT-01 | | | | Not run |

- Outstanding tests / limitations:
- Owner acceptance for exact candidate SHA: Pending / date and PR reference
```

Use Passed, Failed, Not run, Blocked or N/A (with reason). Clearly distinguish developer-reported execution, independent review and owner UAT. Functional releases include core smoke checks (load, title/logo, Overview/Roster, both QTs, desktop/mobile, sync/build) plus change-specific tests. Use a disposable browser profile and an authorised test Sheet; a file:// preview cannot establish origin-dependent or live-sync behaviour. Never mark a prepared script as executed UAT.

### Release gates and closure

Apply the existing browser release steps, with these gates recorded in Package C:

1. Completeness: all increments complete, artefacts and versions reviewed, compatibility assessed.
2. Validation: full regression and required candidate UAT passed; no unresolved blockers.
3. Owner approval: exact current candidate approved, current with main, required check green and review conversations resolved. No merge without explicit approval. If head/base changes, reassess approval and retest; do not reuse stale approval silently.
4. Production verification (after authorised merge and deployment): record the resulting main commit, post-merge regression, applicable Pages/backend deployment, deployed build and smoke outcomes. Publish the official GitHub release against the verified production commit only after this gate succeeds.

For the official GitHub release description, use the short format below; link to the PR rather than copying its technical evidence.

```text
## Coach Dashboard [version]
### New functionality and fixes
- [User-facing changes]
### Quality and infrastructure
- [Verified regression summary and relevant improvements]
### Deployment and compatibility
- [Affected components, compatibility and any owner action]
Implementation, acceptance and production verification: [PR link]
```

Stop at a failed gate. Frontend-only releases retain the existing backend deployment; backend changes use a new version of the existing deployment with matching build markers. Coordinate multi-component deployments explicitly, including any migration, backup and rollback plan. A code revert does not restore browser or Sheet data. Documentation-only changes require no application release; record post-merge regression and closure in the PR instead. Do not change the application version just to document maintenance. If a production incident occurs, follow the existing rollback procedure.

### End-of-session handover format

Update the Draft PR at interruption or session end. Use this short record only for new information; refer to the latest checkpoint instead of duplicating it.

```text
## Session handover - [date]
- Production version/build/payload:
- Branch / PR / current tip / latest validated checkpoint (full SHAs):
- Completed increments and changed files (checkpoint reference):
- Uncommitted or incomplete artefacts and outstanding validation:
- Tests/UAT status and evidence links:
- Outstanding issues, decisions and next agreed/proposed activity:
- HANDOVER.md update required / completed / deferred with reason:
```

Review HANDOVER.md under CLAUDE.md section 10. Keep it concise and truthful about the current production release; distinguish pending candidate state from deployed state. Record detailed session history in the PR, and do not expand the approved scope solely to update handover. Do not add any new permanently synchronised Claude Project files for these templates.
