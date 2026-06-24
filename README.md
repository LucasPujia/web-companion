# Web Companion (Manifest V3)

A modular, plugin-based browser extension scaffold for usability enhancements across many websites.

## Tech Stack

- TypeScript
- Manifest V3
- Vite
- ESLint
- Prettier

## Folder Structure

```text
.
├── public/
│   └── manifest.json
├── src/
│   ├── background/
│   │   └── main.ts
│   ├── content/
│   │   └── main.ts
│   ├── core/
│   │   ├── extension.ts
│   │   ├── logger.ts
│   │   ├── settings.ts
│   │   ├── site-manager.ts
│   │   ├── storage.ts
│   │   └── types.ts
│   ├── popup/
│   │   └── main.ts
│   ├── shared/
│   │   ├── dom/
│   │   │   ├── cleanup.ts
│   │   │   ├── observer-manager.ts
│   │   │   ├── safe-injection.ts
│   │   │   └── wait-for-element.ts
│   │   ├── spa/
│   │   │   └── route-observer.ts
│   │   └── index.ts
│   └── sites/
│       ├── registry.ts
│       ├── github/
│       │   ├── index.ts
│       │   ├── selectors.ts
│       │   └── features/
│       │       ├── copy-pr-title.ts
│       │       └── highlight-stale-pr.ts
│       ├── jira/
│       │   ├── index.ts
│       │   └── features/
│       │       └── index.ts
│       └── youtube/
│           ├── index.ts
│           └── features/
│               └── index.ts
├── eslint.config.js
├── package.json
├── popup.html
├── tsconfig.json
└── vite.config.ts
```

## Architecture Highlights

### 1) Plugin-Based Site Modules

Each site integration implements `SiteModule` from `src/core/types.ts` with:

- `id`, `name`
- `matches(url)`
- `features: Feature[]`
- optional `initialize`, `destroy`, `onRouteChange`
- optional defaults (`enabledByDefault`, `defaultSettings`)

This isolates every website in its own module and enables independent growth.

### 2) SiteManager Responsibilities

`src/core/site-manager.ts`:

- detects currently matching sites for URL
- lazy-loads matching site modules via `src/sites/registry.ts`
- initializes each site once
- initializes only enabled features
- avoids duplicate initialization via active state maps
- handles SPA route changes and feature route matching
- supports multiple active modules on same page

### 3) Feature System

Each `Feature` has:

- `id`
- `enabledByDefault`
- `initialize(context)` returning optional cleanup callback
- optional `matches(url)` for route-level targeting
- optional `destroy` and `onRouteChange`

Features are independent units and can be toggled individually in settings.

### 4) Settings and Storage

`src/core/storage.ts` (`ExtensionStorage`):

- uses `chrome.storage.sync`
- falls back to `localStorage` when unavailable

`src/core/settings.ts` (`SettingsService`):

- global settings
- site-level enabled state + site values
- feature-level enabled state
- default registration per site at load time

Settings shape:

```json
{
  "global": {
    "debugLogs": false
  },
  "sites": {
    "github": {
      "enabled": true,
      "values": {
        "compactPullRequests": true
      },
      "featureFlags": {
        "copyPrTitleButton": true,
        "highlightStalePullRequests": true
      }
    }
  }
}
```

### 5) DOM and SPA Utilities

`src/shared/dom/*` and `src/shared/spa/route-observer.ts` provide reusable primitives for:

- waiting for elements
- observer lifecycle management
- safe one-time DOM injection with markers
- cleanup aggregation
- SPA navigation via history patch + popstate/hashchange

### 6) Scalability and Performance

- Lazy loading by URL match through dynamic imports in `src/sites/registry.ts`
- Site-level code splitting from Vite/Rollup chunks
- No per-site logic in core manager
- Feature-level route matching to minimize work
- Active maps prevent duplicate initialization

## Example GitHub Module

`src/sites/github/index.ts` wires two independent features:

- `copyPrTitleButton`
- `highlightStalePullRequests`

Each feature is self-contained under `src/sites/github/features/`.

## SOLID and Maintainability Practices

- Single Responsibility: each layer has one concern
- Open/Closed: add new sites/features without editing existing modules
- Dependency Inversion: core depends on interfaces (`types.ts`)
- Explicit lifecycles (`initialize`, `destroy`, route handlers)
- Shared utilities instead of ad-hoc DOM logic in features

## Add a New Website

1. Create `src/sites/<site>/index.ts` implementing `SiteModule`.
2. Add features under `src/sites/<site>/features/`.
3. Register loader in `src/sites/registry.ts`.
4. Done. Core remains unchanged.

## Dev Commands

- `npm install`
- `npm run typecheck`
- `npm run build`
- `npm run dev`
- `npm run lint`

## Extension Load (Chrome)

1. Run `npm run build`
2. Open `chrome://extensions`
3. Enable Developer Mode
4. Load unpacked: select `dist/`
