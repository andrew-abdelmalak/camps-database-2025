# Contributing

This is a small project that I maintain alone. Bug reports, venue corrections, and focused pull requests are welcome. For anything larger than a small fix, open an issue first so we can agree on the approach before you spend time on it.

## Run the project

You need Node.js 22 and npm.

```bash
npm ci
npm run dev
```

The app opens at `http://localhost:5173/camps-database-2025/`. The base path matches the GitHub Pages URL.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server. |
| `npm run lint` | Runs ESLint. |
| `npm run type-check` | Runs the TypeScript compiler without writing files. |
| `npm test -- --run` | Runs the Vitest suites once (plain `npm test` watches for changes). |
| `npm run test:coverage` | Runs the tests with a coverage report. |
| `npm run build` | Type-checks and builds the site into `dist/`. |
| `npm run preview` | Serves the built site locally. |

Before you open a pull request, run lint, type-check, tests, and build. The CI workflow runs the same four checks.

## How venue data is validated

Venue records live in `src/data/venues.json`. The Zod schema in `src/data/schema.ts` parses the whole file when the app starts, and the tests in `src/test/schema.test.ts` check it too. A malformed record makes the app throw instead of rendering wrong data, so run `npm test -- --run` after every data edit.

Rules to keep in mind:

- Each venue needs a unique `id` and a non-empty `name`.
- Phone numbers go in `phones`, links in `links` with one of the types the schema allows.
- Image paths are relative to the `public/` folder, for example `/images/venues/venue-17/01.jpg` (one folder per venue id, files numbered in display order). Do not add the site base path.
- If you add or remove a venue, update the expected venue count in the tests and the count in `README.md`.

## Propose a data correction

Use the "Venue correction" issue form. Give the venue name or ID, the field that is wrong, the correct value, and how you know (a phone call, the venue's own page, a visit, and the date). I will check it and update `venues.json`. If you prefer to send a pull request, change only the fields you checked, and describe the source in the pull request.

## Pull requests

- Keep each pull request to one change.
- Write a short description of what changed and why.
- Do not add dependencies without an issue that explains the need.
- I am the only maintainer, so reviews can take a few days.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
