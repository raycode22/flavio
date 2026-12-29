# Civit development · Phase 3

This is a static preview, not the MVP. The [roadmap](../architecture/IMPLEMENTATION-ROADMAP.md) reserves complete discovery and lazy tool entry points for Phase 4. The foundation brief allows browsing upcoming metadata only. Civit and the original SVG are placeholders; the repository name, app license, final brand, host and release are separate decisions.

## Reproduce

Use Node **26.15.1** (Lithium LTS), npm **12.2.3** and a supported Chromium host. Use an isolated runtime rather than changing a shared installation. No credentials, environment files, API or database required. The registry and browser download are setup-time dependencies only.

```sh
npm ci --strict-peer-deps --ignore-scripts
npm ls --all
npm audit
npx playwright install chromium
npm run dev
```

Stop development with Ctrl+C. Run `npm run verify` for lint, Vitest, production build (includes strict Vue type checking) and Chromium on an automatically managed loopback preview at port 4173. Individually: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then `npm run test:e2e`. Rebuild before standalone browser checks. Use `npm run preview` for manual inspection, not as a production server.

## Structure and distribution

- [Entry and history routes](../../src/main.ts) initialize Vue, titles, focus and an error recovery link. [Shell](../../src/App.vue), [catalog view](../../src/ToolCatalog.vue) and [information view](../../src/InfoPage.vue) use semantic controls and [local styles](../../src/style.css). One small eager bundle is deliberate; no tool engines are imported. Only [metadata](../../src/catalog.ts) determines tool routes and categories.
- [Preferences](../../src/theme.ts) default to system and store only a light/dark override in localStorage under `civit:theme`. No history or query persistence. Reset and clear currently have identical storage scope; extend separately if new data is approved. Hosts still see request metadata.
- Serve **all** of `dist/` at the origin root. Return index HTML for navigation paths including reloads, never for missing assets. Mirror the [preview headers](../../vite.config.ts) at the eventual host; they are not embedded in static files. Revalidate HTML and the unhashed local icon; content-hashed assets may be immutable. No service worker, offline readiness, install prompt or remote fallback.

## Dependency evidence · 2026-12-29

Compared [registry](https://registry.npmjs.org/) releases, engines and peers with project sources below. See [manifest](../../package.json) and [lock](../../package-lock.json) for exact pins. The [Phase 2 review](../architecture/DEPENDENCY-AND-LICENSE-REVIEW.md) remains historical, not the installed inventory.

| Role | Verified versions and official references |
| --- | --- |
| Toolchain | [Node 26.15.1](https://nodejs.org/dist/index.json), [npm 12.2.3](https://github.com/npm/cli/blob/latest/CHANGELOG.md), @types/node 26.6.12 for tooling |
| Only app dependencies | [Vue 3.5.48](https://github.com/vuejs/core/releases) for reactive views, [vue-router 5.7.7](https://github.com/vuejs/router/releases) for history and links |
| Build | [Vite 8.4.6](https://vite.dev/guide/), [@vitejs/plugin-vue 6.1.2](https://github.com/vitejs/vite-plugin-vue/blob/main/packages/plugin-vue/CHANGELOG.md) for single-file components, [tailwindcss and @tailwindcss/vite 4.3.5](https://tailwindcss.com/docs/installation/using-vite) for local CSS |
| Checking | [TypeScript 6.0.3](https://github.com/microsoft/TypeScript/releases), [vue-tsc 3.4.4](https://github.com/vuejs/language-tools/releases/tag/v3.4.4) for strict templates and scripts |
| Lint | [ESLint 10.17.0 and @eslint/js 10.0.1](https://github.com/eslint/eslint/releases), [typescript-eslint 8.79.0](https://typescript-eslint.io/users/dependency-versions/), [eslint-plugin-vue 10.14.0 and vue-eslint-parser 10.5.1](https://eslint.vuejs.org/user-guide/) for TypeScript and Vue rules |
| Tests | [Vitest 5.1.2](https://vitest.dev/guide/) for catalog behavior and [@playwright/test 1.66.1](https://playwright.dev/docs/release-notes) for built-app checks |

TypeScript 7.1.2 is outside typescript-eslint's >=4.8.4 and <6.1.0 peer range. vue-tsc 3.4.5 introduces Volar 2.5.0-alpha.3; 3.4.4 resolves stable Volar 2.4.35. Recheck both restrictions when upgrading. No Nuxt UI, state framework, processing dependency or PWA package. Review the lock diff, licenses, scripts and advisories before updates; rerun clean install and verification.

Project audit: **0 reported vulnerabilities** at verification, not a guarantee. Separately, auditing the isolated npm CLI bootstrap reported **16 findings (4 high, 12 moderate)** in its own dependency tree including tar and promzard. These are not application dependencies or browser code. This tooling risk remains open; use trusted inputs, avoid arbitrary initialization scripts and recheck patched npm releases. No forced downgrade or global update. Installation used disabled lifecycle scripts. Only optional macOS fsevents declared an install script. Six nested WASM dependencies are bundled within the integrity-checked optional Tailwind archive, not separate downloads; the initial per-record integrity check incorrectly flagged these. No deprecated or prerelease lock records found.

Keep generated **third-party-licenses.txt** (Vue runtime modules and Router) and **tailwind-license.txt** (CSS) with the distribution. These MIT notices cover the bundled dependencies identified here. System fonts, original local icon and inline search graphic need no remote service. The tooling tree including MPL-2.0 Lightning CSS and Apache-2.0 TypeScript/Playwright is not shipped with the static site. Recheck notices, source obligations and any generated helpers if outputs or redistribution change. No application license is implied.

## Evidence · Linux x64, Chromium 161.0.8219.4

Clean strict-peer installation and tree check, lint (zero warnings), typecheck, two unit tests, production build and six browser tests passed. Initial failures for DOM globals, a strict template attribute and an unused parameter were corrected. The development server rendered and filtered the catalog. [Browser checks](../../tests/shell.spec.ts) cover keyboard and focus, Back and reload, every preview, missing routes and JS, filtering, 320 px reflow, OS theme, cancellation, scoped clearing and denied or ineffective storage. Also checked touch emulation and widths 320, 375, 640, 760 and 1280 CSS pixels.

Production startup observed only same-origin HTML, JS, CSS and SVG. Requests outside loopback were blocked in the browser test. Search and client navigation added no requests. A synthetic markup marker was absent from URL, history state, console, storage and cache/database names. Reviewed source and emitted resource references; namespace URLs, library diagnostic strings and license comments are not remote assets. No tool inputs, user-file processing or offline cache are present to test.

| Output | Bytes | gzip bytes |
| --- | ---: | ---: |
| civit.svg | 303 | 218 |
| index.html | 564 | 343 |
| tailwind-license.txt | 1071 | 651 |
| third-party-licenses.txt | 5716 | 857 |
| assets/index-C0CibKEk.css | 8750 | 2997 |
| assets/index-Dew7uBtN.js | 99685 | 37920 |

Total distribution **116089 bytes**, including notices. JS + CSS **40917 bytes gzip** (Node gzip per file, not wire size).

| Five paired trials | Cold min / median / max | Warm min / median / max |
| --- | --- | --- |
| Search ready (ms) | 40.3 / 41.8 / 47.1 | 15.8 / 16.8 / 18.6 |
| Browser transfer (bytes) | 42984 / 42984 / 42984 | 1200 / 1200 / 1200 |

One unthrottled Chromium process, five fresh contexts, one navigation then reload per context on loopback Vite preview, no interception during timing. At document start observe DOM additions, mark performance time when the search input is enabled and has layout, then verify filtering after load. Sum navigation and resource transferSize at load (browser-reported, includes estimated overhead; not packet capture). Timings in trial order: cold 47.1, 40.7, 41.8, 40.3, 45.3 ms; reload 18.6, 16, 17.5, 16.8, 15.8 ms. This is a local shell baseline, not a performance guarantee or first-tool measurement.

Still pending: actual host headers/fallback, physical mobile and other browsers, manual 200% zoom, contrast and assistive-technology review, tool readiness, resource budgets, offline preparation and update recovery. See [acceptance gates](../product/ACCEPTANCE-CRITERIA.md). No release or later phase is authorized.
