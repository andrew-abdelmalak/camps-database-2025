# Security policy

## Reporting a vulnerability

Please report security problems privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for a vulnerability.

I maintain this project alone and will answer as soon as I can, usually within a week.

## What this project is

The site is a static React app served from GitHub Pages. It has no backend, no database, no user accounts, and no login. The venue data ships inside the JavaScript bundle. The only data stored in the browser is local UI state (scroll position, carousel position, and the meal plan) in `localStorage`.

Because of this, the most useful reports are about the build and its dependencies, the GitHub Actions workflows, or cross-site scripting through venue data fields.

## Supported versions

Only the latest release and the `main` branch receive fixes.
