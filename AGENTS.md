# Web Companion — Agent Guide

A Manifest V3 browser extension that adds small usability improvements across multiple websites via a modular plugin system.

## Stack

TypeScript · Vite · ESLint · Prettier · MV3

## Key Concepts

- **SiteModule** — one folder per website under `src/sites/<site>/`. Declares which URLs it matches and owns a list of independent features.
- **Feature** — a self-contained unit with `initialize` / `destroy` / optional `matches(url)`. Returns a cleanup callback.
- **SiteManager** — orchestrates lifecycle: loads modules lazily on navigation, initializes matching features, tears down on exit.
- **Settings** — stored in `chrome.storage.sync`. Three levels: global, site-level, feature-level.

## Adding a New Site

1. Create `src/sites/<site>/index.ts` implementing `SiteModule` (see GitHub as reference).
2. Add features under `src/sites/<site>/features/`.
3. Register a lazy loader in `src/sites/registry.ts`.
4. Create `src/sites/<site>/SITE.md` documenting the site's matched URLs and each feature.

## Site Documentation Rule

Every site module **must** have a `SITE.md` alongside its `index.ts` describing:
- Which URLs it matches.
- Each feature: what it does, which pages it activates on, and whether it's enabled by default.

## Dev Commands

```
npm install
npm run typecheck
npm run lint
npm run build      # output → dist/
npm run dev        # watch mode
```

Load the extension in Chrome: `chrome://extensions` → Developer mode → Load unpacked → `dist/`.
