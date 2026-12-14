# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-14

### Added

- Meal planner and shopping list at `/meals`: per-person rations for adults and children, with a consolidated, unit-converted shopping list that can be copied to the clipboard. The plan is saved in `localStorage`.
- Location filter tabs on the home page, and a venue detail page at `/venue/:venueId`.
- Extra venue fields on the cards and detail pages: detailed location, field size, minimum booking size, kitchen equipment, bathroom condition, hot water, road access, and nearby services.
- Image carousel with swipe gestures and a full-screen lightbox with focus trap and keyboard support.
- Skip-to-content link, `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast` support.
- `<meta property="og:*">`, `twitter:card`, and canonical link tags in `index.html`.
- Continuous integration for pull requests and pushes to `main`: lint, type-check, tests, and build.
- Dependabot configuration for npm and GitHub Actions, monthly, with a 14-day cooldown.
- `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, issue forms, a pull request template, and `CODEOWNERS`.
- The Agamy house (venue 33) with 30 photos, contact names on more venues, and the church and scout logos in the page header.
- A GitHub social preview image.

### Changed

- Rebuilt the app as a React 19 and TypeScript project on Vite, with Tailwind CSS v4, React Router v7, and Motion. Version 1.0.0 was plain HTML, CSS, and JavaScript.
- Venue data now lives in `src/data/venues.json` and is validated at import time by a Zod schema in `src/data/schema.ts`.
- The GitHub Pages workflow now grants `pages: write` and `id-token: write` only to the deploy job, and every action is pinned to a commit SHA.
- Raised text contrast on the blue background: darker page gradient, darker top navigation bar, and full-opacity page subtitle and back link.
- Removed unused dependencies and refreshed the README.
- Venue photos are resized to at most 1600 px and recompressed, which takes the image folder from 134.5 MB to 46.5 MB, and each venue's photos now sit in `public/images/venues/<venue-id>/NN.jpg`. A link to a raw photo path from the old layout no longer works.
- The footer shows the date of the last commit instead of the date the page is opened.
- The Content-Security-Policy is set in `index.html`, and `public/_headers` is removed.
- The community files moved to `.github/`, the Code of Conduct is the official Contributor Covenant text, and the component folders are lowercase.
- Vitest settings moved into `vite.config.ts`.

### Fixed

- Added accessible names to the meal planner number fields and the weekend selector.
- Replaced invalid `listitem` roles on the venue thumbnail buttons and an unsupported `aria-label` on the image counter.

### Security

- Updated dependencies with `npm audit fix`, including Vite, Zod, Undici, and Vitest. `npm audit` now reports 0 vulnerabilities.

## [1.0.0] - 2026-03-19

### Added

- First release: a static, single-page directory of 62 camp venues for the 2025 Camps Committee, built with plain HTML, CSS, and JavaScript and published on GitHub Pages.
- Search in Arabic, English, and Franco, a shortlist tab, per-venue image carousels with a lightbox, and scroll position restoration.
- A normalised venue schema covering pricing, capacity, amenities, availability, and contact history.
- MIT license and an HTML lint workflow.

[1.1.0]: https://github.com/andrew-abdelmalak/camps-database-2025/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/andrew-abdelmalak/camps-database-2025/releases/tag/v1.0.0
