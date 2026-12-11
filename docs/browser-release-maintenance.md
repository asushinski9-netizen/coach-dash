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
