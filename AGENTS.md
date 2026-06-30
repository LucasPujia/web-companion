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

## Development guide (Must follow)
- **Do not** run verification checks for small changes (less than 100 lines/5 files).
- This extension must not interfere unexpectedly with the user, so it **must not** block page load.
- **Do not** 

### Code formatting
- Inline short if statements, without braces. Example:
```javascript
// YES
if (shortCondition) return defaultValue;
if (shortCondition) doSomething();

// NO
if (shortCondition) {
    return defaultValue;
}
```

### Function Style Convention
- Use `function` for top-level named utilities in a module (e.g., `resolveX`, `isX`, `buildX`).
- Use `const` + arrow for callbacks and local closures (event handlers, map/filter callbacks, short inline helpers).
- For exported APIs, prefer `export function ...` unless closure semantics are required.
- For class methods, prefer method syntax (`method() {}`) instead of arrow properties unless lexical `this` binding is explicitly needed.
- Avoid mixing styles at the same scope without a clear reason.

### Element styles
- All element styles must be inside a .css file alongside the .ts file, with the same name.

### Decision making
- When the user asks for some changes **think whether they are good or bad**, considering simplicity, mantainability, UI/UX, overall code quality, possible bugs, etc.
- If the changes are bad for the project or won't do what the user thinks **do not implement** them right away, ask the user for confirmation asserting its problems.