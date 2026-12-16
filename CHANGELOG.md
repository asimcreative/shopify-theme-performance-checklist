# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- 45 checklist items in 10 areas: measuring, images, fonts, apps and third-party scripts, LCP, CLS, INP, Liquid render loops, preload and resource hints, critical CSS.
- Before/after Liquid and JavaScript samples for most items.
- Interactive checklist (`index.html`): weighted score with grade, per-area progress, next best steps, "not applicable" marks, search and filters, copy buttons, light and dark theme.
- Progress saved in `localStorage`, with JSON export and import.
- `CHECKLIST.md` built from the same data with `npm run build`.
- Tests (`npm test`): data completeness, Liquid tag balance and JS parsing for every sample, scoring, storage, Markdown sync and page meta tags.
