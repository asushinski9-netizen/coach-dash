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

The detailed checkpoint and recovery procedure that applies these rules is not yet documented here. It is reserved for a later increment.
