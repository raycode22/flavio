# Flavio development · Discovery

This is a static preview, not the MVP. [Phase 4](../architecture/IMPLEMENTATION-ROADMAP.md) supports discovery of upcoming metadata, not processing. Follow the [UI/UX design specification](../product/UI-UX-DESIGN.md) for the category sidebar, responsive catalog, themes and [local mark](../../public/flavio.svg). The private package is `flavio`. Retain `civit:theme` solely for preference compatibility. App license, hosting and release remain separate decisions.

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

- [Entry and history routes](../../src/main.ts) initialize Vue, titles, focus and an error recovery link. [Shell](../../src/App.vue), [catalog view](../../src/ToolCatalog.vue) and [information view](../../src/InfoPage.vue) use semantic controls and [local styles](../../src/style.css). The [typed catalog](../../src/catalog.ts) supplies marks, names, descriptions, aliases, categories and routes. Available entries require their own lazy view loader; Upcoming entries cannot specify one. Until any tool is available, six information routes share the lazy [preview](../../src/ToolPreview.vue). Once a working entry exists, only available entries supply results, categories and routes.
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

Original Phase 3 project audit: **0 reported vulnerabilities** at verification, not a guarantee. Separately, auditing the isolated npm CLI bootstrap reported **16 findings (4 high, 12 moderate)** in its own dependency tree including tar and promzard. These are not application dependencies or browser code. This tooling risk remains open; use trusted inputs, avoid arbitrary initialization scripts and recheck patched npm releases. No forced downgrade or global update. Installation used disabled lifecycle scripts. Only optional macOS fsevents declared an install script. Six nested WASM dependencies are bundled within the integrity-checked optional Tailwind archive, not separate downloads; the initial per-record integrity check incorrectly flagged these. No deprecated or prerelease lock records found.

Keep generated **third-party-licenses.txt** (Vue runtime modules and Router) and **tailwind-license.txt** (CSS) with the distribution. These MIT notices cover the bundled dependencies identified here. System fonts, original local icon and inline search graphic need no remote service. The tooling tree including MPL-2.0 Lightning CSS and Apache-2.0 TypeScript/Playwright is not shipped with the static site. Recheck notices, source obligations and any generated helpers if outputs or redistribution change. No application license is implied.

## Original Phase 3 evidence before the Flavio redesign · Linux x64, Chromium 161.0.8219.4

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

Pending at that baseline: actual host headers/fallback, physical mobile and other browsers, manual 200% zoom, contrast and assistive-technology review, tool readiness, resource budgets, offline preparation and update recovery. See [acceptance gates](../product/ACCEPTANCE-CRITERIA.md). No release or later phase is authorized.

## Phase 3.1 verification

2026-12-30 UTC · Fedora 45 x64. Shared Node 26.13.1/npm 11.20.0 did not match. Ran the checks below with isolated **Node 26.15.1/npm 12.2.3** on a clean copy of the working sources, preserving local dependencies and generated files. Changed the manifest and both lock names to `flavio`; dependency pins, engines and notices unchanged. No runtime changes.

- Clean strict-peer install with scripts disabled, `npm ls --all`, manifest/lock root comparison, typecheck, zero-warning ESLint, Vitest (2/2), Vite production build and local Markdown target/anchor checks passed. Both license files were emitted. [Separate audit results](NPM-AUDIT.md): project 0; npm CLI 4 high and 12 moderate, unresolved.
- [Browser suite](../../tests/shell.spec.ts): 8 tests before this change, **9 in Phase 3.1**, including 4 storage scenarios: normal persistence/cancel/clear, upgrade, denied access and ineffective removal. The new test seeds `civit:theme=dark` in a fresh context before the first application navigation with light system media. It verifies dark rendering, confirms clear-all, then checks System/light, only the unrelated item remaining and no page or console errors.
- Playwright 1.66.1, headless Linux, loopback production preview: **Chromium 161.0.8219.4 9/9, Firefox 162.0.1 9/9, WebKit WPE 27.2 9/9**. [Default configuration](../../playwright.config.ts) remains Chromium. On a supported host install the other engines with `npx playwright install firefox webkit`, then run `npm run test:e2e -- --browser=firefox` and `npm run test:e2e -- --browser=webkit`. Fedora needed temporary Ubuntu 24.04 ICU 74, JPEG 8, XML 2 and x264 libraries in the WPE loader directory and a temporary config using `browserName: 'webkit'` and `launchOptions.executablePath: webkit.executablePath()` because the host codec check reads the global library cache. No system installation. WebKit is not Safari.
- Firefox initially failed the long-title assertion: the font extended 0.3–1.1 CSS px below the line box while leaving at least 5.7 px before the description in the measured samples. The regression now checks width, vertical clipping and the actual text range against the next block, rather than treating visible font overhang as clipping.

### Accessibility and layout sample

WCAG 2.2 AA assessment, not certification. Chromium, both themes. Temporary axe-core 4.14.1, WCAG A/AA tags through 2.2: no reported violations on catalog, privacy, JSON preview and missing route at 320 and 1366 px (16 scans); empty search also checked. Contrast needed review, including decorative arrows. Inspected semantic landmarks, heading order, names, pressed state and status in the accessibility tree. Keyboard checks covered skip, menu/Escape, Tab through search, result activation, main focus and recovery. Observed 3 px focus outlines and forced-color selected underline; reduced motion removed card motion in the suite.

Sampled computed colors against adjacent backgrounds (light/dark ratios): muted text including placeholder at least 6.26/9.16, control borders 3.80/5.86, accent focus on page or panel at least 9.55/8.75, selected text 10.15/10.28, hover text on tint 8.79/6.46 and large heading punctuation 3.62/6.69. Decorative arrows use accent on panel (10.15/8.75).

Touch-emulated widths **320, 360, 390, 430, 671, 672, 768, 831, 832, 1366, 1920 and 2560** CSS px, four routes, both themes, 100%/200% root text (192 combinations). Checked open navigation, touch navigation to privacy at narrow widths, an unbroken catalog title, page overflow, sampled control/text bounds and title overlap. No failures observed; visible sampled controls excluding the hidden skip link measured at least 44 px high and 52 px wide. Separate Chromium tab zoom via a temporary local extension: 200% reduced 1366 to 683 CSS px, no page-wide overflow across the four routes. These are scripted checks plus source and accessibility-tree review, not manual usability sign-off. Live screen-reader testing, physical Android/iOS, real Safari and human visual review remain pending.

### Phase 3.1 production measurements

Same five-pair procedure as the original baseline above, Chromium 161.0.8219.4, no throttling. Phase 3.1 distribution **120,122 bytes** including both notices; JS 101,781 bytes (38,822 gzip), CSS 10,724 (3,448 gzip), **42,270 bytes gzip combined**. Increases versus the pre-redesign baseline: 4,033 distributed and 1,353 compressed JS + CSS bytes. No optimization or causal timing claim.

| Search readiness | Trials in order (ms) | Median (ms) | Transfer per run (bytes) |
| --- | --- | ---: | ---: |
| Cold | 68.5, 53.3, 40.4, 41.9, 45.2 | 45.2 | 44,300 |
| Reload | 18.0, 22.9, 16.9, 17.5, 17.4 | 17.5 | 1,200 |

## Phase 4 discovery

Fedora 45 x64, isolated Node 26.15.1 and npm 12.2.3, unchanged project dependencies. `npm run verify` passed: zero-warning lint, [Vitest](../../tests/catalog.test.ts) 4/4, strict Vue typecheck, Vite production build and [Playwright](../../tests/shell.spec.ts) 10/10 in Chromium 161.0.8219.4. The same production suite passed 10/10 in Firefox 162.0.1 and 10/10 in WebKit WPE 27.2 using temporary executable paths and the WPE libraries described above. Default configuration remains Chromium.

- Search trims and matches case-insensitive substrings of names, aliases, descriptions and categories in catalog order. Category changes keep the query. Clearing an empty result restores all entries and search focus. Back and Forward restore destinations, not discarded filters. Checks covered all six informational routes, refresh, direct navigation, unknown paths, keyboard focus, preference compatibility and absence of processing controls.
- Production interception showed one initial JS file, no requests from search, and only the shared preview JS on first result activation. The synthetic search marker did not enter the URL, history state, checked storage or logs. Each of the six descriptions occurred once across emitted JS. Two test-only loaders verified that available entries exclude previews and navigation invokes only the selected loader. No real processor exists to measure.
- Chromium, both themes: no horizontal overflow detected for catalog, empty results or preview at 320, 360, 390, 430, 768, 1366, 1920 and 2560 CSS px. Temporary axe-core 4.14.1 reported no violations in 12 scans of those states at 320 and 1366 px (WCAG A/AA tags through 2.2). Browser tests also exercised reduced motion and enlarged text. Not a conformance claim: human visual and screen-reader review, physical Android/iOS, Safari and host verification remain pending.

Production distribution: **122,745 bytes** including notices (+2,623 vs Phase 3.1). Node gzip per file: entry JS 39,613, CSS 3,448, **43,061 bytes initially** (+791); preview JS 513 raw / 377 gzip, **43,438 bytes combined** (+1,168).

Same five-pair Chromium loopback procedure as above; filtering verified after each load. These are local observations, not a speed guarantee.

| Search readiness | Trials in order (ms) | Median (ms) | Transfer per run (bytes) |
| --- | --- | ---: | ---: |
| Cold | 71.3, 45.4, 44.3, 42.0, 55.7 | 45.4 | 45,091 |
| Reload | 18.2, 18.3, 18.5, 17.3, 19.4 | 18.3 | 1,200 |
