# Camps Database 2025

React + TypeScript app for browsing, comparing, and planning camp venues for the 2025 Camps Committee of Virgin Mary and St. George Church, Madinaty.

[![CI](https://github.com/andrew-abdelmalak/camps-database-2025/actions/workflows/ci.yml/badge.svg)](https://github.com/andrew-abdelmalak/camps-database-2025/actions/workflows/ci.yml)
[![Deployment: GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-blue.svg)](https://andrew-abdelmalak.github.io/camps-database-2025/)
[![Language: TypeScript](https://img.shields.io/badge/Language-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

## Overview

| Property | Value |
| --- | --- |
| Stack | React 19, TypeScript, Vite, React Router v7, Tailwind v4, Motion |
| Deployment | GitHub Pages |
| Total Venues | 62 |
| Canonical Data | `src/data/venues.json`, validated at import time by `src/data/schema.ts` (Zod) |
| Images | `public/images/venues/<venue-id>/NN.jpg`, for example `public/images/venues/venue-17/01.jpg` |

## Features

- **Venue directory**: location-filter tabs, Arabic/Franco/English search, masonry venue cards.
- **Locked venue data structure**: every card and detail page renders the same fixed field set (location, phones, links, accommodation type, facilities on the card; minimum booking size, full pricing, kitchen/bathroom detail, road access, and nearby services on the detail page). See `src/config/display.config.ts` for the shared formatters and `src/data/schema.ts` for the field definitions.
- **Per-venue image carousel + lightbox**: spring-driven, swipeable (1:1 drag tracking with velocity-based commit), directional slide transitions, full keyboard/focus-trap support in the lightbox.
- **Meal planner + shopping list** (`/meals`): per-person ration calculator (adult/child scaling) in a flat list ordered by time of day eaten, with separate burger and hot dog items alongside breakfast, koshari, bechamel, potato sandwiches, and snacks. Produces a consolidated, unit-converted shopping list with a copy-to-clipboard export. Recipe data lives in `src/data/meal-plan.ts`; aggregation logic in `src/lib/meal-calculator.ts`.
- **Accessibility**: `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast` support; zero axe violations; skip-to-content link; focus trap in the image lightbox.
- **Scroll and carousel position restoration** through `localStorage`.

## Maintenance

- Canonical branch: `main`
- Canonical dataset: `src/data/venues.json`
- Runtime validation boundary: `src/data/schema.ts` (Zod schema; throws in dev on malformed data)
- Published site: [andrew-abdelmalak.github.io/camps-database-2025](https://andrew-abdelmalak.github.io/camps-database-2025/)

## Architecture Notes

- Routing is React Router v7 (`src/app/router.tsx`), with `RootLayout` (`src/app/routes/root.tsx`) providing the persistent top nav, page-transition `AnimatePresence`, and app-wide `MotionConfig` (reduced-motion support).
- Venue data is validated at the import boundary (`src/data/schema.ts`) before any component consumes it. A malformed `venues.json` fails fast with an error.
- The UI is config-driven: display labels, location styling, layout breakpoints, storage keys, and asset path handling are centralized under `src/config/`.
- State is intentionally local, with no global store. `useVenues` owns the search/filter pipeline; page-level `useState`/`localStorage` own transient UI and persistence state.
- Tests run on Vitest + Testing Library (`src/test/`); coverage via `npm run test:coverage`.

## Getting Started

You need Node.js 22 and npm.

```bash
npm ci
npm run dev
```

The app is configured for the GitHub Pages project path `/camps-database-2025/`, so the dev server serves it at `http://localhost:5173/camps-database-2025/`.

## Develop

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server. |
| `npm run lint` | Runs ESLint. |
| `npm run type-check` | Runs the TypeScript compiler without emitting files. |
| `npm test -- --run` | Runs the Vitest suites once. Plain `npm test` stays in watch mode. |
| `npm run test:coverage` | Runs the tests with a coverage report. |
| `npm run build` | Type-checks and builds the site into `dist/`. |
| `npm run preview` | Serves the built site locally. |

The CI workflow (`.github/workflows/ci.yml`) runs lint, type-check, tests, and build on every pull request and every push to `main`. See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for how to propose a change or a data correction.

## Project Structure

```text
camps-database-2025/
├── .github/                       # Workflows, issue forms, Dependabot config
├── public/
│   ├── 404.html                   # GitHub Pages redirect to the single-page app
│   └── images/venues/<venue-id>/  # Venue photos, numbered 01.jpg, 02.jpg in display order
├── src/
│   ├── app/
│   │   ├── router.tsx             # Route table
│   │   └── routes/                # RootLayout, HomePage, VenueDetailPage, MealsPage
│   ├── components/
│   │   ├── layout/                # Header, Footer, TopNav
│   │   ├── media/                 # ImageCarousel, ImageModal
│   │   ├── search/                # FilterTabs
│   │   ├── venue/                 # VenueCard, VenueGrid
│   │   └── ui/                    # Small shared primitives (Button, Badge)
│   ├── config/                    # Display labels, locations, site, layout, storage keys
│   ├── data/
│   │   ├── schema.ts              # Zod schema + validated `venues` export
│   │   ├── venues.json            # Canonical venue records
│   │   └── meal-plan.ts           # Camp meal-plan recipe data
│   ├── hooks/                     # useVenues, useColumnCount
│   ├── lib/                       # cn/withBasePath, meal-calculator
│   ├── styles/app.css             # Tailwind v4 entry + design tokens
│   ├── test/                      # Vitest suites
│   └── types/index.ts             # UI-local shared types (venue types live in schema.ts)
├── index.html
├── vite.config.ts
├── CHANGELOG.md
└── package.json
```

## Editing Data

Edit `src/data/venues.json`. Keep image paths relative to the public assets root, for example:

```json
"/images/venues/venue-17/01.jpg"
```

The app automatically prefixes asset paths with the configured Vite base path during deployment. Any new venue must satisfy `VenueSchema` in `src/data/schema.ts`. The app throws on start if it does not, and `npm test -- --run` checks the data too.

## Deployment

GitHub Actions builds the Vite app and publishes `dist/` to GitHub Pages on pushes to `main` (`.github/workflows/deploy-pages.yml`).

## Limitations

- The data is static. `venues.json` is bundled into the app, so there is no backend, no accounts, and no live editing. Changing a venue means committing a change and redeploying.
- Venue contact details and prices are a snapshot recorded in `venues.json`. Nothing checks them automatically, so confirm with the venue before booking.
- The interface and the venue data are in Arabic (right-to-left). Search also accepts English and Franco spellings of the location names.
- 11 of the 62 venues have photos.
- The app is not a service-worker or installable offline app. It needs a network connection on first load, and it loads fonts from Google Fonts.
- GitHub Pages cannot set HTTP headers, so the Content-Security-Policy is set with a `<meta http-equiv>` tag in `index.html`. `frame-ancestors` and `X-Frame-Options` cannot be set that way and are not applied.
- The meal planner uses fixed recipes from `src/data/meal-plan.ts`. Saved plans from v1 (`campsdb_meal_plan_v1`) remain untouched in `localStorage` and do not transfer automatically into v2 (`campsdb_meal_plan_v2`). The unused `src/config/camp-weekends.config.ts` file still holds 2026 dates.

## License

Distributed under the MIT License. See `LICENSE` for details.
