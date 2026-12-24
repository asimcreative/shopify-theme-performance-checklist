# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- `npm start` listened on all network interfaces and served every file in the folder, so anyone on the same network could read the repository, `.git` included. It now listens on `127.0.0.1` (`HOST=0.0.0.0` opts in to network access) and never serves paths with a dot segment. New tests cover both.

## 1.0.2 - 2026-12-21

### Fixed

- Importing a progress file that has the checklist's format marker but no `items` object (a hand-edited or truncated export) no longer replaces your current progress with nothing. The import is refused with a message and your progress is kept.
- Score panel: clicking an area (Images, Fonts, ...) while the search or a filter hides it did nothing. The filters are now cleared so the link lands on the area; they stay as they are when the area is visible.
- Keyboard: with the "To do" filter on, ticking an item or marking it "Not applicable" hides it, and the focus was lost, so Tab started again at the top of the page. The focus now moves to the next item in the list.

## 1.0.1 - 2026-12-17

### Fixed

- `npm test` failed on Node.js 20 with "Could not find test/*.test.mjs": the glob was quoted, and `node --test` only expands globs itself from Node.js 21. The pattern is now left to the shell, so the tests run on every supported Node.js version.

### Added

- GitHub Actions CI running `npm test` on Node.js 20, 22 and 24, with a CI badge in the README.

## 1.0.0 - 2026-12-16

### Added

- 45 checklist items in 10 areas: measuring, images, fonts, apps and third-party scripts, LCP, CLS, INP, Liquid render loops, preload and resource hints, critical CSS.
- Before/after Liquid and JavaScript samples for most items.
- Interactive checklist (`index.html`): weighted score with grade, per-area progress, next best steps, "not applicable" marks, search and filters, copy buttons, light and dark theme.
- Progress saved in `localStorage`, with JSON export and import.
- `CHECKLIST.md` built from the same data with `npm run build`.
- Tests (`npm test`): data completeness, Liquid tag balance and JS parsing for every sample, scoring, storage, Markdown sync and page meta tags.
