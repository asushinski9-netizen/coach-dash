# Coach Dashboard

A self-contained, browser-based coaching dashboard for swimming clubs.

## Features

- Squad overview and performance analytics.
- County and Regional qualifying-time comparisons.
- Swimmer profiles and swimming-results history.
- Interactive charts and coordinated filters.
- Google Sheets synchronisation.
- Swim England PB report import and reconciliation.
- Data management, backup and restore.
- Mobile-responsive interface.

## Current release

- **Dashboard:** v2.14.3 (release candidate on the recovery branch)
- **Google Apps Script:** v2.2.4, build 2.2.4-b5

[Launch Coach Dashboard](https://asushinski9-netizen.github.io/coach-dash/)

## Development

Start every AI-assisted development session with:

1. [CLAUDE.md](CLAUDE.md) — permanent development instructions.
2. [HANDOVER.md](HANDOVER.md) — current development state, backlog and next actions.

Load additional documentation only when relevant to the task.

## Documentation

| Document | Purpose |
|---|---|
| [Architecture](docs/architecture.md) | Technical architecture and implementation |
| [Data schema](docs/data-schema.md) | Data structures and integration contracts |
| [Project brief](docs/project-brief.md) | Project goals and scope |
| [Issue register](docs/known-bugs-and-fixes.md) | Active issues, decisions and resolved local issue IDs |
| [Browser release maintenance](docs/browser-release-maintenance.md) | Branches, checks, review, deployment and rollback in the GitHub UI |
| [v2.14 recovery record](docs/v2.14-recovery.md) | Artefact inventory, integration decisions and verification |
| [Changelog](CHANGELOG.md) | Release summaries and links to detailed historical records |
| [Swimmer matching scenarios](docs/se-matching-scenarios.md) | Identity and matching rules |
| [SE import and history](docs/se-pb-import-and-history-plan.md) | Swim England import and results history |

The SE import plan preserves the original design and release sequence. Its references to `coach_dashboard_handover.md` and `session-log.md` point to the [archived release handover](archive/session-logs/coach_dashboard_handover.md) and [session log](archive/session-logs/session-log.md).

## Application components

| Component | Purpose |
|---|---|
| `index.html` | Self-contained dashboard application |
| [Apps Script v2.2.4](backend/apps_script_v2.2.4.gs) | Current Google Sheets integration, build 2.2.4-b5 |
| `county_qt.json` | County qualifying times |
| `regional_qt.json` | Regional qualifying times |
| `package.json` | Development and testing dependencies |
| `docs/` | Technical reference documentation |
| `backend/` | Backend source code |
| `tests/` | Automated tests, manual tests and synthetic fixtures |
| `archive/` | Historical development material |

## Architecture

The application runs directly in the browser without a production build step. It uses browser localStorage for local persistence, Google Apps Script for Google Sheets integration and GitHub-hosted qualifying-time datasets.

## Testing

Use Node 24.22.3 (also recorded in `.nvmrc`) and Python 3.12. From the repository root, with a Python virtual environment active, run:

```sh
npm ci --ignore-scripts
python -m pip install -r tests/requirements.txt
npm test
```

The runner executes 23 suites, prints assertion counts per suite and exits unsuccessfully for a failed assertion, a timeout, a crash or an empty suite. The import tests generate short- and long-course workbooks from synthetic rows in a temporary directory. The POSIX entry point `./run_all_tests.sh` runs the same suite.

To run a single suite, for example, use `node tests/automated/test_se_import_core.js`. Optional overrides include `PYTHON` for the interpreter, `INDEX_FILE` for the dashboard, `GS_FILE` for the v2.2.4 Apps Script, `FIXTURE_DIR` for a custom fixture directory including both QT files, and `SE_SAMPLE_DIR` for prebuilt sample workbooks.

See the [handover](HANDOVER.md) for measured results, the [manual coach scripts](tests/manual/) for browser UAT and the [regression workflow](.github/workflows/tests.yml) for CI configuration.

## Security and privacy

This repository is public. All committed test data must be synthetic.

Never commit actual swimmer records, personal information, membership numbers, credentials, synchronisation tokens or private exports.

## Companion project

[Swimmer Dashboard (swim-dash)](https://asushinski9-netizen.github.io/swim-dash/) — an individual swimmer dashboard consuming the same qualifying-time datasets.
