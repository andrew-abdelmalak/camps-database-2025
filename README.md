# Camps Database 2025

React + TypeScript app for browsing, comparing, and planning camp venues for the 2025 Camps Committee of Virgin Mary and St. George Church, Madinaty.

[![Deployment: GitHub Pages](https://img.shields.io/badge/Deployment-GitHub%20Pages-blue.svg)](https://andrew-abdelmalak.github.io/camps-database-2025/)
[![Language: TypeScript](https://img.shields.io/badge/Language-TypeScript-3178c6.svg)](https://www.typescriptlang.org/)

## Overview

| Property | Value |
| --- | --- |
| Stack | React 19, TypeScript, Vite, React Router v7, Tailwind v4, Motion |
| Deployment | GitHub Pages |
| Total Venues | 62 |
| Canonical Data | `src/data/venues.json`, validated at import time by `src/data/schema.ts` (Zod) |
| Images | `public/images/{venue_id}/` |

## Features

- **Venue directory** — location-filter tabs, Arabic/Franco/English search, masonry venue cards.
- **Locked venue data structure** — every card and detail page renders the same fixed field set (location, phones, links, accommodation type, facilities on the card; minimum booking size, full pricing, kitchen/bathroom detail, road access, and nearby services on the detail page). See `src/config/display.config.ts` for the shared formatters and `src/data/schema.ts` for the field definitions.
- **Per-venue image carousel + lightbox** — spring-driven, swipeable (1:1 drag tracking with velocity-based commit), directional slide transitions, full keyboard/focus-trap support in the lightbox.
- **Meal planner + shopping list** (`/meals`) — per-person ration calculator (adult/child scaling) for breakfast, two lunch options, two dinner options (with a burger/hot-dog split), and snacks. Produces a consolidated, unit-converted shopping list with a copy-to-clipboard export. Recipe data lives in `src/data/meals.config.ts`; aggregation logic in `src/lib/meal-calculator.ts`.
- **Accessibility** — `prefers-reduced-motion`, `prefers-reduced-transparency`, and `prefers-contrast` support; zero axe violations; skip-to-content link; focus trap in the image lightbox.
- **Scroll and carousel position restoration** through `localStorage`.

## Maintenance

- Canonical branch: `main`
- Canonical dataset: `src/data/venues.json`
- Runtime validation boundary: `src/data/schema.ts` (Zod schema; throws in dev on malformed data)
- Published site: [andrew-abdelmalak.github.io/camps-database-2025](https://andrew-abdelmalak.github.io/camps-database-2025/)

## Architecture Notes

- Routing is React Router v7 (`src/app/router.tsx`), with `RootLayout` (`src/app/routes/root.tsx`) providing the persistent top nav, page-transition `AnimatePresence`, and app-wide `MotionConfig` (reduced-motion support).
- Venue data is validated at the import boundary (`src/data/schema.ts`) before any component consumes it — malformed `venues.json` fails fast in development.
- The UI is config-driven: display labels, location styling, layout breakpoints, storage keys, and asset path handling are centralized under `src/config/`.
- State is intentionally local — no global store. `useVenues` owns the search/filter pipeline; page-level `useState`/`localStorage` own transient UI and persistence state.
- Tests run on Vitest + Testing Library (`src/test/`); coverage via `npm run test:coverage`.

## Getting Started

```bash
npm install
npm run dev
```

For production verification:

```bash
npm run type-check
npm run lint
npm run test
npm run build
npm run preview
```

The app is configured for the GitHub Pages project path `/camps-database-2025/`.

## Project Structure

```text
camps-database-2025/
├── public/
│   └── images/                    # Venue photos copied as static assets
├── src/
│   ├── app/
│   │   ├── router.tsx             # Route table
│   │   └── routes/                # RootLayout, HomePage, VenueDetailPage, MealsPage
│   ├── components/
│   │   ├── Layout/                # Header, Footer, TopNav
│   │   ├── Media/                 # ImageCarousel, ImageModal
│   │   ├── Search/                # FilterTabs
│   │   ├── Venue/                 # VenueCard, VenueGrid
│   │   └── ui/                    # Small shared primitives (Button, Badge)
│   ├── config/                    # Display labels, locations, site, layout, storage keys
│   ├── data/
│   │   ├── schema.ts              # Zod schema + validated `venues` export
│   │   ├── venues.json            # Canonical venue records
│   │   └── meals.config.ts        # Camp meal-plan recipe data
│   ├── hooks/                     # useVenues, useColumnCount
│   ├── lib/                       # cn/withBasePath, meal-calculator
│   ├── styles/app.css             # Tailwind v4 entry + design tokens
│   ├── test/                      # Vitest suites
│   └── types/index.ts             # UI-local shared types (venue types live in schema.ts)
├── index.html
├── vite.config.ts
└── package.json
```

## Editing Data

Edit `src/data/venues.json`. Keep image paths relative to the public assets root, for example:

```json
"/images/17/photo.jpg"
```

The app automatically prefixes asset paths with the configured Vite base path during deployment. Any new venue must satisfy `VenueSchema` in `src/data/schema.ts` — the app throws in development if it doesn't.

## Deployment

GitHub Actions builds the Vite app and publishes `dist/` to GitHub Pages on pushes to `main`.

## License

Distributed under the MIT License. See `LICENSE` for details.
