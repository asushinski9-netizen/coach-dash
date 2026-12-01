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

- **Dashboard:** v2.13.8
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
| [Known bugs and fixes](docs/known-bugs-and-fixes.md) | Known issues and resolved defects |
| [Swimmer matching scenarios](docs/se-matching-scenarios.md) | Identity and matching rules |
| [SE import and history](docs/se-pb-import-and-history-plan.md) | Swim England import and results history |

## Application components

| Component | Purpose |
|---|---|
| `index.html` | Self-contained dashboard application |
| Google Apps Script | Google Sheets integration |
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

Automated regression tests use Node.js and jsdom. Manual user acceptance testing covers browser behaviour, layout and coach workflows.

Refer to HANDOVER.md for the current testing baseline and outstanding testing activities.

## Security and privacy

This repository is public. All committed test data must be synthetic.

Never commit actual swimmer records, personal information, membership numbers, credentials, synchronisation tokens or private exports.

## Companion project

[Swimmer Dashboard (swim-dash)](https://asushinski9-netizen.github.io/swim-dash/) — an individual swimmer dashboard consuming the same qualifying-time datasets.
