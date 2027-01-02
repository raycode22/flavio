# Flavio development · eight-tool preview

The preview covers local case conversion, text formatting, JSON formatting and validation, Base64 text conversion, URL component conversion, version 4 UUID generation, QR generation and metric length conversion. All eight tools are available for review, not signed off. Follow the [UI/UX design specification](../product/UI-UX-DESIGN.md) for the category sidebar, responsive catalog, themes and [local mark](../../public/flavio.svg). The private package is `flavio`. Retain `civit:theme` solely for preference compatibility. App license, hosting and release remain separate decisions.

## Eight-tool preview · 2027-01-02

Owner approval selected CODE1, MATH1 and a Fluent-inspired refresh, with deployment deferred. Linux x64, Node 26.13.1/npm 11.20.0 and the existing Playwright Chromium installation: `npm run verify` passed lint, 130/130 unit tests, strict Vue type checking, production build and 57/57 Chromium browser tests. The update-only suite also passed 6/6 with one worker. Firefox and WebKit executables were unavailable; their historical three-engine result below does not certify this build. The pinned release toolchain remains Node 26.15.1/npm 12.2.3.

Interruption recovery on 2027-01-02: reran `npm run verify` against the persisted working tree; all 130 unit tests and 57 Chromium journeys passed again, with lint, strict types and build passing. `git diff --check` passed. Visually inspected the production catalog at 1440 × 1000 in light mode and the length workspace at 390 × 844 in dark mode using the integrated browser; neither viewport had horizontal overflow. Entering 1.25 produced 1250 m. This visual spot check supplements, rather than replaces, the automated narrow/enlarged-text and keyboard checks. The temporary preview was stopped after inspection.

- QR: lazy `uqr` encoding, medium error correction, four-module quiet zone and an explicit 2,331 UTF-8 byte bound. Tests independently decode the actual downloaded PNG using dev-only `jsqr`, preserving Unicode, line breaks, whitespace and inert URL/markup text. Accept/reject boundaries include multibyte text. Blank/incomplete Unicode, unavailable canvas/export, stale previews, reset, leaving and fresh offline generation/export are covered. The decode fixture serves saved bytes at a same-origin test route to respect production CSP; no `data:` image exception was added.
- Length: exact decimal shifting between km, m and cm, up to 64 trimmed characters, no rounding. Browser checks exercise 1.25 km to meters/centimeters and back, unit/swap invalidation, labeled selectors, invalid-input recovery, zero, denied clipboard, UTF-8 download and reset defaults. The offline shared journey includes length conversion/export.
- UI: neutral Fluent-inspired tokens, local decorative SVG icons, primary-action styling, bordered panels and 44 px controls. At 320 px the category group is hidden until its disclosure opens; Escape and selection close it and restore trigger focus. Menus are mutually exclusive. Existing keyboard, forced-color, reduced-motion and enlarged-text checks pass; new QR/length views fit 320 px at 200% root text. This is not physical-device, real browser zoom, screen-reader or formal Fluent/WCAG sign-off.
- Regression migration: eight-tool totals, nine category controls including All tools, accessible Back links, a distinct QR preview contract and exact category selectors replace stale six-tool assumptions. The update-host fixture serves newly cached notices with `text/plain`; omission initially prevented offline preparation and was corrected without weakening readiness verification.

### Current distribution inventory

Generated offline version `0ad76fabdd292161`: 28 resources, 10 navigation paths (catalog, privacy and eight tools), **260,346 cached resource-body bytes**, excluding inventory metadata, worker script and browser overhead. Entry JS is about 133.22 kB raw / 51.09 kB gzip; CSS 13.45 / 4.04 kB. QR lazy JS adds about 12.40 / 4.95 kB and length JS 1.99 / 1.10 kB, plus their CSS and the shared text controls. These are local emitted-file measurements, not wire timings or approved budgets. Runtime chunks include the local icons; `jsqr` stays test-only. All four distribution notices are verified and cached for offline use. Rebuild and remeasure after source changes.

Long-source editing responsiveness, agreed budgets/reference devices, physical Safari/Android/iOS, native installation and storage pressure remain open as recorded in the [ledger](../../PROGRESS.md). No dependency upgrade, deployment, commit or push was performed in this completion pass. Existing uncommitted tool/dependency/icon work was preserved and completed. The historical evidence below retains its original environments, scope and measurements.

## Three-engine production verification

2027-01-01 · Fedora 45 x64, isolated Node 26.15.1/npm 12.2.3, unchanged lockfile, Playwright 1.66.1, loopback preview, offline inventory `4a785002871676e1`. `npm run verify` passed lint, 128/128 unit tests, strict Vue type checking, production build and 52/52 Chromium 161.0.8219.4 journeys. The same build passed 52/52 in Firefox 162.0.1 and 52/52 in WebKit WPE 27.2, no skips. On supported hosts run `npm run test:e2e -- --browser=firefox --workers=3` then repeat with `--browser=webkit`. This Fedora run used a temporary WebKit config pointing to the Playwright executable with local ICU 74 and JPEG 8 libraries. No change to the default Chromium configuration.

Initially Firefox passed 47/52 and WebKit 49/52. Three [offline checks](../../tests/offline.spec.ts) depended on Chromium behavior. All engines now read the linked manifest and decode the icons; Chromium also checks native manifest errors via CDP. The narrow touch test denies clipboard access through Chromium permissions and simulates `NotAllowedError` elsewhere. The [repair fixture](../../tests/update.spec.ts) records asset requests at the server, verifying that only the evicted and corrupted scripts are fetched again.

Firefox also retained the old cache in both update scenarios. Navigation timing can report zero `workerStart` for a controlled page. The [client](../../src/offline.ts) now requests confirmation without that timing check. The [worker](../../src/distribution.js) still requires a complete inventory, the matching navigation client, no other controlled clients and no pending update before retiring old caches. The regression forces zero timing on reopen. This does not verify real Safari, installation, physical devices or native permission dialogs.

### Production route inventory

For `90eac76` the root build matched the three-engine distribution byte for byte. The [generated inventory](../../vite.config.ts) covers eight navigation paths. All use the same HTML (962 bytes), entry JS (113,478) and CSS (11,912). `/` and `/privacy` need no lazy view. Local metadata and artwork are the manifest, SVG mark and 192/512 PNGs. The app uses system fonts.

The table follows Vite’s emitted import map and view imports. Bytes are uncompressed file sizes, not network measurements. Each first tool adds `textTool` JS and CSS (4,568 bytes **included** in each row); later tools can reuse them. Names omit content hashes.

| Route | Additional view files | First tool bytes beyond shell |
| --- | --- | ---: |
| `/tools/case-converter` | CaseConverter JS + CSS | 6,132 |
| `/tools/text-formatter` | TextFormatter JS | 5,534 |
| `/tools/json-formatter` | JsonFormatter JS + CSS | 6,968 |
| `/tools/base64` | Base64Text JS + CSS | 7,395 |
| `/tools/url-component` | UrlComponent JS + CSS | 6,792 |
| `/tools/uuid` | UuidGenerator JS | 5,787 |

DEV1 additionally loads `json.worker` (2,812 bytes) on action. This compute worker is part of the offline inventory; the separate `/sw.js` (9,110 bytes) manages preparation and updates. The unused `ToolPreview` chunk and three distribution notices are not runtime dependencies. Keep the notices in the distribution.

To recheck, compare each lazy dependency list in the built entry with the entries prefixed to `/sw.js`, including the worker URL referenced by the JSON view. Hash each file (map `/` to the built HTML) and the [service worker source](../../src/distribution.js) with SHA-256. All revisions matched `4a785002871676e1`: 20 resources (213,282 bytes) plus 2,955 bytes of inventory metadata, **216,237 cached body bytes** before browser overhead. Repeat after any rebuild; use the [offline journeys](../../tests/offline.spec.ts) to check actual execution and exports.

## Narrow-screen acceptance probes

2027-01-01 · Linux x64, Node 26.13.1/npm 11.20.0, Chromium 161.0.8219.4, loopback production preview. At 320 × 620 CSS pixels with 200% root text, native focus centered the tall main landmark: the catalog heading landed 2,114 px above the viewport after Skip and Back to catalog. Separating focus from scrolling put the heading at y = 0 after Skip and restored scrollY = 0 after return. The [keyboard regression](../../tests/shell.spec.ts) uses forced colors and follows Skip → search → JSON → catalog. With the menu open, all eight pages fit 320 px at 100% and 200% root text. Sampled token contrast in light/dark: muted on panel 6.65/9.16, selected text on selected background 10.15/10.29, control border on panel 4.04/5.86.

The [offline touch regression](../../tests/offline.spec.ts) uses dark mode and the same narrow viewport and enlarged text. With Chromium permissions denied for the preview origin, Copy offered manual selection; the UTF-8 JSON download retained `café` and formatting, and Reset focused the source. These probes do not simulate actual browser zoom or establish manual accessibility, physical-device or native permission sign-off.

## Production measurements · Chromium

Run `npm run build` then `node tests/measure.ts` (optional `--startup` or `--interactions`). The script serves the build on loopback, prints JSON samples and closes the browser and preview. Linux x64, Node 26.13.1/npm 11.20.0, headless Chromium 161.0.8219.4, default desktop viewport. This is diagnostic evidence, not an approved device or budget.

At `b03c8a8`, five fresh contexts gave the following ranges. Times run from navigation start through observing a visible, enabled field; bytes sum Resource Timing `transferSize` including navigation as observed then, not a packet capture. No startup long tasks observed.

| Visit | ms | bytes | scripts |
| --- | ---: | ---: | ---: |
| Cold search | 68–109 | 49,112 | 1 |
| Reload search | 43–73 | 1,200 | 1 |
| First direct TXT2 with warm shell | 38–62 | 6,254 | 3 |
| Reload TXT2 | 32–38 | 2,100 | 3 |
| New offline tab, TXT2 | 60–67 | 0 | 3 |

Explicit preparation through visible readiness took 214–221 ms; 21 cache entries including inventory, 215,616 decoded body bytes, estimated origin usage 245,277 bytes. The browser tests separately check lazy view identities and offline operations.

For interactions the harness repeats five cycles per fixture on one page. TXT1/TXT2 use the 100,000-byte ASCII generator below with 100 or 12,500 lines. DEV1 uses a 100,000-byte flat numeric array, immediately cancels, then retries. Source assignment and input dispatch to next frame is separate from click to observed result. Long tasks cover source through two frames after readiness. Each cycle downloads, appends a key, checks invalidation, resets and checks worker termination and URL revocation. CDP samples main-realm JS heap after render and after forced collection on reset, **not** peak process, worker or native layout memory.

Before bounding previews, 12,500-line source updates took 1,336–1,577 ms and action to result 98–1,127 ms; 100-line cases stayed under 20 ms each. Long tasks reached 1,576 ms. DEV1 completed after cancellation and retry in under 100 ms. The probe is synthetic, not a native paste, typing-speed or assistive-technology test.

With the shared result preview bounded at 512 line breaks or 32,768 UTF-16 units, whichever comes first, five runs of that dense fixture per tool took **53–71 ms** from action to observed result for TXT1 and **18–73 ms** for TXT2. Source assignment still took **1,375–1,538 ms**. The 100-line cases stayed under 20 ms and DEV1 cancellation plus retry took 37–54 ms. Across 25 cycles, post-reset main-realm heap after collection ranged from 3.07 to 3.56 MB, with no tracked workers or URLs left active. These preview bounds are not input or export limits.

A separate bare-control probe assigned `('  a b  ' + String.fromCharCode(10)).repeat(12500)` to a 500 × 150 px control and waited two frames. Temporarily toggling read-only around forced layout, with and without a frame, still took seconds. A single plaintext-editable div with `textContent` took ~83 ms, but this is not a paste or editing comparison. Replacing the native editor would require evidence of equivalent multiline selection, undo, keyboard, IME, assistive technology and plain-text paste behavior. Retain the editable source pending reference-device testing.

## Phase 7 review

**2026-12-30 · `1e332c45cc18d3f64b3f69329d3e8b366376ce82` · Fedora 45 x64.** Independently checked the 31 single-file commits since `e015f54`. The [catalog](../../src/catalog.ts) exposes six Available routes, no Upcoming entries, two Text Tools and four Coding Tools. All tools is an aggregate, not an eighth category. Five empty filters have no routes or loaders.

- **Reproduced:** isolated export of the checkpoint, Node 26.15.1/npm 12.2.3 from cache, `npm ci --offline --strict-peer-deps --ignore-scripts --no-audit --no-fund`, `npm ls --all` and lock-root dependency, devDependency and engine comparisons passed. `npm run verify` passed zero-warning lint, **128/128** unit tests, strict Vue typecheck, production build and **34/34** headless Chromium 161.0.8219.4 journeys. Both distribution notices were emitted. No new registry audit or legal clearance; the separate [npm CLI review](NPM-AUDIT.md) remains open.
- **Prior evidence only:** [Phase 6E](#phase-6e-dev4) recorded Firefox 162.0.1 **34/34** and WebKit WPE 27.2 **34/34**. Those executables were absent for this rerun. Prior automated layout and axe samples are not manual acceptance, Safari or physical-device results.
- **Privacy and navigation:** the production journeys exercised alias filtering, direct reloads, history, keyboard focus, inert markup, invalidation, downloads, clipboard doubles and scoped preference clearing. No input-related requests, automatic clipboard reads or persisted synthetic markers were observed in the sampled checks. Loading a view or the JSON compute worker can request local assets. These checks do not cover host logs, browser-managed retention, native prompts or future offline caches.

### Distribution and responsiveness

Node gzip per production asset, bytes (not wire transfer): **44,332** entry JS/CSS; **2,196** shared text JS/CSS on first tool; incremental view JS/CSS **946** TXT1, **614** TXT2, **1,295** DEV1, **1,511** DEV2, **1,262** DEV3, **715** DEV4. DEV1 also requests a **1,324** byte worker on run. **54,590** total JS/CSS includes an unrequested **395** byte Upcoming view. Entry and total match Phase 6E. No unrelated tool payload observed on discovery. Include transitive assets and the compute worker in the future offline inventory; an emitted chunk is not necessarily required.

Chromium loopback, five fresh contexts, navigation start to Playwright observing a visible, enabled field (rounded ms): cold search **54–82**, median **56**; reload **33–40**, median **35**; direct TXT2 after those visits **32–43**, median **33** (warm shell). These are local probes, not network or device budgets.

**PERF2 remains open.** A 1 MB short-line probe was stopped after 120 seconds without a completed case; no single-operation timing can be inferred. A smaller comparison used 100,000 ASCII bytes: repeat two spaces, `a b ` repeated `(25000 / n) − 1` times, one space and LF, for `n` lines. In each of three cycles set the source and dispatch input, wait one animation frame, click the default action, sample after one microtask and at the next frame, then reset. Rounded milliseconds:

| Tool / lines | Input → next frame | Click → microtask | Click → next frame |
| --- | ---: | ---: | ---: |
| TXT1 / 100 | 16–17 | 1 | 16–17 |
| TXT1 / 12,500 | 1,417–6,291 | 5–6 | 1,048–2,055 |
| TXT2 / 100 | 16–17 | 1 | 16–17 |
| TXT2 / 12,500 | 1,455–6,197 | 6–10 | 1,050–2,013 |

Frame intervals include browser scheduling, not proof of paint time or a specific cause. In a separate four-cycle 100-line run, DEV2/DEV3 Encode took **2.6–5.4 / 0.7–1.6 ms** through the microtask only. Both previews stopped at 32,768 units. All four tools cleared on reset and issued no additional requests in that run.

[TXT1](../../src/caseConverter.ts) and [TXT2](../../src/textFormatter.ts) use the [shared controls](../../src/TextTool.vue) without a preview bound. DEV1–3 bound previews, not all allocations: JSON caps each transfer but clones strings; Base64 and URL conversion hold expanded values synchronously. Profile source layout, result rendering and computation separately across devices, including peak/settled memory, responsiveness after reset and worker/URL cleanup. Test the existing [preview and full-export path](../../src/textTool.ts) for TXT1/2 before adding workers; a preview alone cannot fix source delays. DEV2/3 repeat direction controls and four views emit small radio styles. No demonstrated need for a framework, new dependency or bundler change.

## Phase 8A · six-tool acceptance and responsiveness investigation

**2026-12-30 · `1e332c45cc18d3f64b3f69329d3e8b366376ce82` · Fedora 45 x64.** This investigation changed no application source, tests, dependencies or build configuration. It separates source entry from transformation evidence where the browser exposed observable timings; it does not authorize an optimization, worker, offline or release change.

### Commands and conditions

- Node **26.15.1**, npm **12.2.3**, Vite 8.4.6, Vitest 5.1.2 and Playwright 1.66.1 were used from the existing installation. `npm run lint`, `npm test` and `npm run build` passed; the unit suite was **128/128**. The isolated production browser suite also passed as described below.
- The checked-in Playwright run could not bind its already-used port `4173`. A temporary, untracked preview configuration on port `42861` ran the same production browser suite in Chromium **161.0.8219.4**: **34/34** passed. No checked-in configuration was changed.
- Firefox **162.0.1** and WebKit **27.2** were not run in this investigation because their configured Playwright browser directories were absent. `/usr/bin/firefox` exists, but it is not the configured Playwright executable. Real Safari, Android and iOS devices were not tested.

### Responsiveness evidence

Fixtures were synthetic ASCII text: approximately **100,000 bytes over 100 lines** and **100,000 bytes over 12,500 lines**. The source was assigned programmatically and an input event dispatched; this is not physical keyboard typing or a native paste. Timings are rounded observations from Chromium and include browser scheduling:

| Tool / fixture | Source update → next observed frame | Action → microtask | Action → next observed frame |
| --- | ---: | ---: | ---: |
| TXT1 / 100 lines | 16–17 ms | ~1 ms | 16–17 ms |
| TXT1 / 12,500 lines | 1,417–6,291 ms | 5–6 ms | 1,048–2,055 ms |
| TXT2 / 100 lines | 16–17 ms | ~1 ms | 16–17 ms |
| TXT2 / 12,500 lines | 1,455–6,197 ms | 6–10 ms | 1,050–2,013 ms |

Input listener execution itself was approximately **0–0.2 ms**. TXT2 action listeners were approximately **0.9–3.9 ms**; TXT1 action listeners were approximately **0–0.1 ms**. DEV2/DEV3 Encode through the microtask took **2.6–5.4 ms / 0.7–1.6 ms** in a separate 100-line run. Their previews stopped at 32,768 units. These observations do not establish paint completion or a single JavaScript root cause.

A native-textarea isolation probe compared the application with a bare textarea. For the 100,000-byte, 12,500-line assignment, the application assignment was about **8 ms**, the first observed frame about **9.8 ms**, and the second observed frame about **2.06 s**; the bare textarea assignment was about **10.1 ms** and its second observed frame about **1.95 s**. This indicates that deferred textarea/layout/paint work is a substantial hypothesis, but does not prove causation. Incremental 1,000-character programmatic replacements produced increasing event/frame delays and long tasks, with observed examples near **6.3 s, 7.1 s and 8.0 s**. The experiment was not physical typing and can include deferred browser work.

Transformation, preview, result rendering and export preparation were not fully separable with the existing instrumentation. The action-to-microtask values are the available synchronous-processing proxy; the longer action-to-frame values include rendering and browser scheduling. No production change was made, so there is no before/after improvement claim. Repeated-operation heap, DOM, layout, style and task deltas were noisy (+925,948 / +927,740 used-heap bytes for TXT1/TXT2, +30 layout and style entries each, and −87,165 / −74,665 nodes); they were not controlled for garbage collection and do not establish a leak.

### Production resource inventory

The production build emitted **106,050 raw entry JS bytes** and **11,891 raw entry CSS bytes**. Raw lazy resources were: TXT1 **1,372** JS bytes, TXT2 **966**, DEV1 **2,114**, DEV2 **2,636**, DEV3 **2,033**, DEV4 **1,219**, shared text-tool JS/CSS **3,911 / 526**, and the DEV1 JSON worker **2,812**. Four tool CSS files were **192 bytes** each with distinct scoped hashes and identical rule structure. `ToolPreview` emitted at **538 bytes** but was not observed on the six direct tool routes. No service worker, manifest, fonts, external processing resource or remote dependency was observed in this inventory. DEV1 requested its worker only after an explicit formatting action. Absence of external requests is not offline-readiness evidence; transitive resources, headers, cache policy and offline restart remain unverified.

Direct route requests contained only the shell, local SVG, shared resources, the selected tool chunk and route CSS; no unrelated tool implementation was observed. The SVG appeared twice in request logs, likely from logo/favicon use, but duplicate transfer was not independently proven. Input-related network requests, automatic clipboard reads and persistence were not observed in the sampled browser journeys.

### Recovery and acceptance preparation

Aborting the TXT1 lazy JavaScript request produced two `net::ERR_FAILED` requests. The global Vue/router fallback displayed one accessible **Reload the catalog** link; activating it returned to `/`, remounted the catalog and restored discovery. This verifies a reload recovery path only. Same-route retry, in-memory input preservation, Back/Forward after a failed chunk, entry-resource failure and native browser download/clipboard recovery remain unverified. Existing automated checks cover simulated clipboard denial, failed downloads, invalidation, reset, JSON cancellation/stale replies, worker startup failure, privacy markers, navigation and reload.

The six-tool release gate remains open. Automated Chromium evidence is useful for regression detection, but it does not replace manual visual review, browser zoom, keyboard and focus review on supported devices, screen-reader testing, native clipboard permissions, actual download behavior, real Safari, physical Android/iOS, offline/PWA resource verification, hosting/deployment, rollback/recovery rehearsal or dependency/licensing disposition. The detailed repeatable matrix is in [acceptance criteria](../product/ACCEPTANCE-CRITERIA.md#phase-8a-six-tool-acceptance-preparation). No public-release, WCAG 2.2 AA, offline-readiness or performance-improvement claim is made.

## Phase 8B · TXT1/TXT2 responsiveness remediation

**2026-12-30 · `1e332c45cc18d3f64b3f69329d3e8b366376ce82` · Fedora 45 x64.** This remediation pass changed no application source, tests, dependencies or build configuration. It reproduced the Phase 8A workload, separated observable handler work from frame delays, and evaluated style and layout variants. No behavior-preserving production correction was supported by the evidence, so no speculative CSS, worker, scheduler, input limit or truncation was added.

### Reproduction and probes

- Environment: Node **26.15.1**, npm **12.2.3**, Vite **8.4.6**, Playwright **1.66.1**, Chromium **161.0.8219.4**, Fedora **45** x64, Ryzen 5 PRO 4650G, 12 logical CPUs. Firefox and WebKit executables remained unavailable.
- Workload: synthetic ASCII `  a b  \\n` repeated **12,500** times, approximately **100,000 bytes** and **300,048 UTF-16 units**. The primary test assigned `textarea.value`, dispatched `input`, clicked the default action and sampled microtask and animation-frame boundaries across repeated runs. This is not physical typing or native paste.
- The existing source update listener remained approximately **0–0.2 ms**; action-to-microtask remained approximately **5–10 ms**. The delayed interval remained in later frames: roughly **1.4–6.3 s** after source update and **1.0–2.1 s** after action. Smaller 100-line input remained about one frame (**16–17 ms**).
- Chrome tracing attributed the long interval primarily to `WebFrameWidgetImpl::UpdateLifecycle`, `LocalFrameView::UpdateStyleAndLayout`, `Document::recalcStyle` and `UpdateLayoutTree`. A bare-textarea comparison showed a similar later-frame delay (about **1.95 s** versus **2.06 s** in the application). This supports browser-native textarea style/layout/paint as the leading hypothesis; it does not prove that hypothesis or establish that Vue or transformation code is responsible.
- Style probes covering containment, fixed sizing, overflow, whitespace, text rendering, font kerning, color, display and placeholder state did not produce a reliable improvement. Making the source textarea read-only reduced one programmatic layout sample to roughly **80–100 ms**, but also prevents normal editing and is therefore not a valid remediation. Native Playwright insertion of the full fixture itself remained impractically slow. These probes do not justify a production change.

### Result and regression assessment

The action-to-microtask measurements are the available synchronous transformation/preview proxy; result rendering, layout and paint remain coupled to browser scheduling in this harness. No before/after remediation delta exists because no production change was made. Existing behavior remains unchanged: TXT1 Unicode casing and whitespace preservation; TXT2 edge trimming, blank-line/order preservation and LF normalization; invalidation, selectable results, clipboard fallback, UTF-8 download and reset; and DEV1–DEV4 routes were not modified. The Phase 8A automated baseline remains the applicable verification evidence: lint, **128/128** unit tests, production build and **34/34** Chromium journeys passed. No new dependency or bundle change occurred.

### Disposition and next investigation

Phase 8B does **not** establish that the responsiveness issue is fixed. The release/performance gate remains open. The next useful investigation is a reference-device comparison using physical typing and native paste, browser performance traces with paint and compositor categories, and controlled contenteditable/non-textarea or virtualization experiments that preserve selection, whitespace, accessibility and full export semantics. Only a repeatable improvement in the affected interaction should lead to a production change. Do not add a worker or arbitrary input limit until CPU work, rather than browser-native rendering, is demonstrated as the bottleneck.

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

- [Entry and history routes](../../src/main.ts) initialize Vue, titles, focus and an error recovery link. [Shell](../../src/App.vue), [catalog view](../../src/ToolCatalog.vue) and [information view](../../src/InfoPage.vue) use semantic controls and [local styles](../../src/style.css). The [typed catalog](../../src/catalog.ts) supplies marks, names, descriptions, aliases, categories and routes. Available entries require their own lazy view loader; Upcoming entries cannot specify one. TXT1, TXT2 and DEV1–DEV4 have working routes. No current entry uses the [information route](../../src/ToolPreview.vue).
- [Preferences](../../src/theme.ts) default to system and store only a light/dark override in localStorage under `civit:theme`. No history or query persistence. Reset removes only the preference. Clear all also requests cancellation of running work, unregisters the owned worker and removes versioned caches. Save work and close other tabs if coordination fails. Hosts still see request metadata.
- Retain the [distribution notices](../architecture/DEPENDENCY-AND-LICENSE-REVIEW.md#six-tool-distribution--2027-01-01): `third-party-licenses.txt`, `tailwind-license.txt` and `vite-license.txt`. The latter covers the injected preload helper missing from the module inventory.
- Serve **all** of `dist/` at a dedicated HTTPS origin root. Return index HTML for navigation paths including reloads, never for missing assets. Mirror the [preview headers](../../vite.config.ts) at the eventual host; they are not embedded in static files. Revalidate HTML, `/sw.js`, the manifest and unhashed icons; content-hashed assets may be immutable. Retain previous hashes during rollout.

## Phase 8C · Offline distribution

2027-01-01 loopback check: Vite preview returned the HTML shell for `/missing.png?v=1`. The [preview rule](../../vite.config.ts) now excludes `/assets/` and shipped static file extensions from HTML fallback, ignoring query strings. The [routing regression](../../tests/shell.spec.ts) distinguishes missing files from a navigation whose query ends in `.png`. Seven missing paths returned 404. All eight page paths, five public/worker paths and sixteen bundled files returned 200 with the expected MIME, CSP, `nosniff`, `no-referrer`, `no-cache` and ETag; replaying each with its ETag in `If-None-Match` returned 304. Repeat on authorized staging; the preview rule is not part of the built files.

Use `npm run build && npm run preview` on loopback, not the development server. In **Privacy & data**, prepare online and wait for verified readiness. The [client](../../src/offline.ts) separates connectivity hints, optional installation and local coverage. The [worker](../../src/distribution.js) verifies status, MIME and SHA-256 for the generated static inventory. Only known navigation paths map to the cached shell. An available update waits for the last tab or installed window to close; export first. A previous complete inventory can cover a damaged candidate until online repair. Total eviction may require an online restart.

At the connectivity checkpoint following `e576523`, `npm run verify` passed 128 unit and 48 production Chromium tests. [Offline](../../tests/offline.spec.ts) and [update](../../tests/update.spec.ts) scenarios cover all six closed-tab direct loads and exports, interruption, simulated quota failure, repair, multi-tab deferral, recovery and clearing. No physical install or staging claim. On the measurement environment above, `node tests/measure.ts --startup` gave 75–114 ms cold, 61–70 ms offline TXT2 (zero reported transfer), 200–222 ms preparation over five profiles. Inventory: 20 resources (213,025 bytes) plus metadata = 215,980 cached body bytes; worker 9,110 bytes separately. Entry JS and CSS totaled 47,006 gzip bytes, all inventoried JS and CSS 56,969.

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

## Phase 8C · offline preparation and PWA foundation

**2026-12-31 UTC · Fedora 45 x64 · Node 26.15.1/npm 12.2.3.** Implemented a lightweight, build-generated service worker and local manifest without adding a runtime dependency. Ordinary startup remains unregistered; preparation is deliberate from Privacy & data. The finalized build inventory contains **21 verified local resources**: one canonical HTML shell, all emitted JS/CSS chunks, the JSON compute worker, the local mark, two PNG installation icons and the manifest. Revisions are SHA-256 hashes of the generated output bytes. The worker validates status, same-origin basic responses, MIME, readable bytes and revisions before caching; failed installation removes only its candidate cache. Recognized document routes map to the canonical shell, while arbitrary URLs and query strings are not cache fallbacks.

The generated worker is **5,565 raw bytes**; manifest **469 bytes**; icons **13,796 / 53,840 bytes** (192×192 and 512×512); deduplicated precache payload **210,203 raw bytes**. A Chromium 161.0.8219.4 smoke test prepared the cache and reported **21/21 resources verified**, closed the page, disabled networking, reopened `/`, `/privacy` and all six direct tool routes, and converted `héllo` to `HÉLLO` offline. A second cold offline page confirmed control by the service worker. The six-tool browser suite remained **34/34** after the change; Vitest remained **128/128**; lint, strict typecheck and production build passed.

The implementation does not claim update, quota-denial, eviction, interrupted-update, multiple-tab, standalone-installation, real Safari, Firefox, WebKit, physical Android/iOS or assistive-technology evidence. The available Playwright configuration had Chromium only; configured Firefox and WebKit executables were absent. `PERF2` remains open. Offline readiness still requires manual acceptance of failure/recovery and installation gates on the supported release matrix.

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

## Phase 5 TXT1

Open Text → Case converter, search by name, `uppercase` or `lowercase`, or visit `/tools/case-converter`. The [lazy view](../../src/CaseConverter.vue) owns one [converter](../../src/caseConverter.ts) per visit. Convert uses native Unicode casing, not locale-specific rules. It rejects blank input without trimming valid text. The conversion preserves supplied line endings; browser textareas expose line breaks as LF, so this is not a byte-preserving file editor. Editing text or changing mode clears stale results and feedback. Reset restores uppercase and focuses the source without changing preferences. Unmount and page hide clear tool state.

Copy waits for clipboard success and ignores late responses after edits or reset. If unavailable or denied, select the read-only result manually. Download creates a UTF-8 `flavio-case.txt` Blob only on request and revokes its URL. A failed start leaves the result available. Clipboard and downloaded copies are outside Flavio’s control.

### Verification

Linux x64, isolated Node 26.15.1 and npm 12.2.3, unchanged dependencies. `npm run verify` passed zero-warning ESLint, Vitest 12/12 ([catalog](../../tests/catalog.test.ts) and [conversion](../../tests/caseConverter.test.ts)), strict Vue type checking, Vite 8.4.6 production build and Chromium 161.0.8219.4 15/15. The same [shell](../../tests/shell.spec.ts) and [TXT1](../../tests/caseConverter.spec.ts) specs passed 15/15 in Firefox 162.0.1 and 15/15 in WebKit WPE 27.2 using `npm run test:e2e -- --config <temporary-config>` with two browser projects, local executable paths and the production preview. The checked-in default is Chromium.

- The suite exercised discovery, keyboard operation, exact Unicode fixtures, whitespace, invalidation, validation and retry, reset, literal markup, clipboard success/denial/absence, exact download bytes and failure recovery. Clipboard cases used controlled browser APIs; an additional permission-granted Chromium copy/paste returned `ÉTÉ 42!` from `Été 42!`.
- Synthetic markup created no rendered elements. Its marker was absent from request URLs, location, history state, cookies and local/session storage. No IndexedDB databases, Cache Storage entries, console messages or page errors were observed. Conversion made no requests. Back and reload returned empty fields. A direct cold load requested the shell, local mark and TXT1 assets, not the shared preview.
- Chromium with reduced motion: 96 layout checks across 320, 360, 390, 430, 768, 1366, 1920 and 2560 CSS px, both system themes, 100%/200% root text and initial/error/success states. No detected horizontal overflow or checked targets below 24 × 24 CSS px. Temporary axe-core 4.14.1 found no violations in 12 scans at 320 and 1366 px with default text (WCAG A/AA tags through 2.2). Root text enlargement is not browser zoom. Manual visual, zoom and screen-reader checks, physical Android/iOS, real Safari and native clipboard behavior outside Chromium remain unverified. This is not WCAG certification, offline readiness or release approval.

### Production measurements

Same per-file Node gzip and five-pair Chromium loopback approach as Phase 4. Readiness is the first visible, enabled input observed from navigation start; filtering or conversion was then checked. Local observations only.

| Measurement | Phase 4 | TXT1 | Change |
| --- | ---: | ---: | ---: |
| Distribution including notices (bytes) | 122,745 | 127,992 | +5,247 |
| Initial JS + CSS gzip (bytes) | 43,061 | 43,382 | +321 |
| All JS + CSS gzip (bytes) | 43,438 | 45,869 | +2,431 |
| Shared preview gzip (bytes) | 377 | 377 | 0 |
| Median cold search (ms) | 45.4 | 47.1 | +1.7 |
| Median reload search (ms) | 18.3 | 19.8 | +1.5 |

TXT1 adds 1,774 bytes JS and 336 bytes CSS gzip on demand, accounting for 2,110 of the 2,431 added compressed bytes. Cold search trials: 72.0, 46.9, 43.7, 47.1, 48.5 ms; reload: 21.6, 19.5, 18.5, 20.5, 19.8 ms. Cold direct source readiness: 49.3, 51.1, 44.9, 52.4, 46.9 ms (median 49.3). Five samples do not establish a sustained slowdown.

Three 100,000-character conversions took 7.4, 7.2 and 6.6 ms from click through the result update, excluding paint. Downloads matched, reset left empty fields and zero tracked object URLs, and no long tasks were observed. Chromium JS heap after forced collection was 2,445 KiB before and 2,514, 2,542, 2,555 KiB after each cycle. This short probe does not establish leak freedom or a safe maximum input size. No worker or processing dependency was added.

## Phase 6A TXT2

Open Text → Text formatter, search `trim` or `clean whitespace`, or visit `/tools/text-formatter`. The [lazy view](../../src/TextFormatter.vue) runs the [formatter](../../src/textFormatter.ts) only on Format. An empty source prompts for input. Spaces or tabs alone produce an explicit empty-result status with export disabled. Preserved blank lines still count as LF characters. Browser textareas already normalize line endings, so the [unit fixtures](../../tests/textFormatter.test.ts) also supply raw CR and CRLF directly.

TXT1 and TXT2 share [controls](../../src/TextTool.vue) and [per-visit state and export actions](../../src/textTool.ts), not input or results. Editing invalidates output. Reset, page hide and unmount clear content. TXT2 downloads `flavio-formatted.txt` as UTF-8.

### Verification · 2026-12-30

Fedora 45 x64, working tree based on `b0c3251`, isolated Node 26.15.1 and npm 12.2.3, no dependency changes. The first Chromium run passed 16/18: two network assertions expected `TextTool` rather than the emitted `textTool` chunk. Corrected the filename match while retaining the exact script count and selected-view checks.

- Final `npm run verify`: zero-warning lint, 22/22 unit tests (10 TXT2), strict Vue typecheck, Vite 8.4.6 build and 18/18 Chromium 161.0.8219.4 tests. The same production suite, including [three TXT2 journeys](../../tests/textFormatter.spec.ts), passed 18/18 in Firefox 162.0.1 and 18/18 in WebKit WPE 27.2 using the temporary executable-path configuration and libraries described above. No final failures or skips.
- A cold Chromium TXT2 load requested only the page, local mark, entry JS/CSS, shared text JS/CSS and formatter JS. No TXT1 or preview payload. Formatting and reset added no requests. Synthetic markup stayed literal; its marker was absent from checked URLs, history state, cookies, local/session storage, database and cache names, and logs. Back and reload restored empty fields. The suite checked exact download bytes and manual selection without a clipboard. A separate Chromium clipboard stub confirmed explicit writes, denial feedback and zero reads.
- Chromium, reduced motion: 128 checks across 320, 360, 390, 430, 768, 1366, 1920 and 2560 CSS px, light/dark, 100%/200% root text and initial/error/empty/formatted states. No detected horizontal page overflow, checked label/button/paragraph clipping or main controls below 24 × 24 CSS px. Temporary axe-core 4.14.1 reported no violations in 16 scans at 320 and 1366 px, default text, WCAG A/AA tags through 2.2. Keyboard tests checked main focus, Format focus visibility, validation association and reset focus. Manual visual, browser zoom, screen reader, physical Android/iOS, real Safari and native clipboard review remain pending. No WCAG or release claim.
- Production distribution including notices: **130,468 bytes**. Node gzip per file: **43,754 bytes** initial JS + CSS (+372 vs TXT1), **1,786** shared text JS + CSS and **610** formatter JS on demand; **47,472** across all JS + CSS. No new timing or memory claims.

## Phase 6B DEV1

The [JSON view](../../src/JsonFormatter.vue) at `/tools/json-formatter` starts one disposable [worker](../../src/json.worker.ts) per explicit run. The [iterative scanner](../../src/jsonFormatter.ts) validates a single complete value, assembles original token slices and checks them against the source, ignoring only structural whitespace. It never converts numbers or merges duplicate keys. Pretty uses two spaces per level and LF; Compact removes structural whitespace. Errors give one-based lines and UTF-16 columns (`{"x":}`: 1, 6). Cancel, edits, mode changes, reset and exit terminate active work and ignore late replies. Errors preserve the source.

Source and result each have a 4,194,304 UTF-16 unit ceiling to bound worker transfers and indentation growth. The selectable preview shows up to 32,768 units without splitting surrogate pairs. Copy and UTF-8 `.json` download use the complete result; on clipboard denial use manual selection for short results or download for partial previews. A Blob round-trip check exposed silent replacement of raw unpaired surrogates. The scanner now flags these at their location before export; valid pairs and literal JSON escapes such as `\ud800` retain their spelling. These are export and resource constraints, not schema checks.

### DEV1 verification · 2026-12-30

Fedora Linux x64, isolated Node 26.15.1 and npm 12.2.3, production loopback preview. No dependency or checked-in browser configuration changes.

- Corrected initial lint failures for browser globals and a strict TypeScript error in the worker startup failure double. Final `npm run verify`: zero-warning lint, Vitest 5.1.2 **67/67** (including [45 JSON cases](../../tests/jsonFormatter.test.ts)), strict Vue typecheck, Vite 8.4.6 build (51 modules), Chromium 161.0.8219.4 **24/24**. The same suite including [six JSON journeys](../../tests/jsonFormatter.spec.ts) passed **24/24** in Firefox 162.0.1 and **24/24** in WebKit WPE 27.2 using the temporary executable paths and compatibility libraries above. No final failures or skips. Compact handled 20,000 nested arrays; excessive Pretty expansion stopped without a partial result.
- Direct Chromium load requested only the route, local icon, entry, shared controls and JSON view. Subsequent requests were same-origin worker GETs without bodies, only on explicit runs. No synthetic marker appeared in inspected requests, URLs, history state, cookies, local/session storage, database/cache names or logs. Reload and history navigation restored empty fields. Observed nine worker starts and terminations, no remaining object URLs and no clipboard reads. A denied write received the full result and the reopened download matched independently constructed output.
- Chromium: 128 layout checks using the TXT2 widths, themes and text scales above with initial, invalid, valid and partial-preview states. No detected page overflow, inspected clipping or undersized checked targets. Axe-core 4.14.1 found no violations in 16 scans at 320 and 1366 px with default text. Browser journeys checked keyboard use, validation focus, associated errors and status text. Manual visual, zoom, screen reader, native clipboard, physical mobile and Safari checks remain open. No WCAG, offline or public-release claim.
- Distribution including notices: **137,002 bytes**. Node gzip per file: **43,996** entry JS + CSS, **2,079** shared controls, **1,294** JSON view, **1,324** worker and **50,618** across all JS + CSS. These are local sizes, not network transfers.
- Chromium click-to-idle (roughly 4 ms polling, excluding paste): 30,000 copies of `{"n":9007199254740993,"s":"a  b"},` followed by `null` inside an array, 1,020,006 ASCII bytes → 1,560,010 Pretty units. First run **147 ms**, five repeats **140–145 ms** (median **140 ms**). Cancellation left no result at the 22 ms check; retry took 135 ms. Compact on 500,001 zeros in an array (1,000,003 units) took 141 ms. No main-thread long tasks observed starting in these nine windows. Main-page JS heap after forced GC rose from 2,762,884 to 3,322,880 bytes across trials and resets. This does not establish stable retention or a leak; worker and process peaks were not measured.

## Phase 6C DEV2

The [Base64 view](../../src/Base64Text.vue) loads independently at `/tools/base64`. Its [processor](../../src/base64Text.ts) reuses per-visit text state, validation focus, invalidation, reset and exports. Encode rejects unpaired surrogates before TextEncoder, then converts bytes in bounded groups for btoa. Decode checks length and alphabet, compares the re-encoded spelling after atob and uses fatal UTF-8 decoding with ignoreBOM to retain a leading U+FEFF. Neither direction trims. Native textareas normalize line endings to LF; the decoded string used for export retains CRLF. The selectable preview shows up to 32,768 UTF-16 units; Copy and Download use the complete result. No added dependencies.

### Verification · 2026-12-30

- Node 26.15.1, npm 12.2.3. Initial Chromium **26/27**: the TXT1 discovery test still expected three Available tools. Updated the inventory expectation to four Available and two Upcoming. Final **npm run verify**: zero-warning lint, Vitest 5.1.2 **98/98** across five files including [conversion tests](../../tests/base64Text.test.ts), strict Vue typecheck, Vite 8.4.6 production build (55 modules, 377 ms), Chromium 161.0.8219.4 **27/27** (5.2 s). Same production suite including [three DEV2 journeys](../../tests/base64Text.spec.ts): Firefox 162.0.1 **27/27**, WebKit WPE 27.2 **27/27** (20.9 s combined; temporary executable paths and compatibility libraries). No final failures or skips. The separate Chromium probe initially failed to import Vite by directory; loading its Node entry resolved the harness error without project changes.
- Discovery loaded only entry JS before navigation, then DEV2 and shared controls. Direct Chromium load requested only the route, local icon and those JS/CSS assets. No additional processing requests or clipboard reads observed. Synthetic source and encoded markers were absent from inspected URLs, history state, local/session storage, cookies, database/cache names and logs. Decoded markup stayed inert. Reload and Back/Forward cleared content. Clipboard tests used doubles.
- Node gzip per asset: entry JS + CSS **44,061 bytes** (+65), DEV2 JS + CSS **1,503** (2,828 raw), shared controls **2,082**, all JS + CSS **52,201** (+1,583 versus Phase 6B). These are local compressed sizes, not transfers.
- Chromium converted 125,000 repetitions of “a雪🙂” (500,000 UTF-16 units, 1,000,000 UTF-8 bytes) to 1,333,336 Base64 characters and back. Programmatic click through the next microtask, excluding input and paint: Encode **41.6 ms** then **26.1–32.3 ms** over five repeats; Decode **15.5 ms** then **12.8–13.4 ms**. No overlapping long tasks observed. Both partial previews exported exact full strings to the clipboard double and exact bytes to disk. Conversion is synchronous; larger inputs or slower devices may block. This is not a size or timing guarantee.
- Chromium with reduced motion: **128** horizontal overflow checks (320, 360, 390, 430, 768, 1366, 1920 and 2560 px; light/dark; 100%/200% root font size; initial, error, valid and partial preview), none detected. Axe-core 4.14.1 found no violations in **16** scans at 320 and 1366 px with default text. Journeys checked keyboard controls, focus, associated errors and status text. Manual visual review, browser zoom, screen reader announcements, native clipboard permissions, physical devices and real Safari remain open. No WCAG, offline or public-release claim.

## Sidebar category expansion

The [typed catalog](../../src/catalog.ts) defines ordered labels separately from tool availability. All tools remains the aggregate filter, not a tool category. Category totals count visible records. At the DEV2 checkpoint of this insert, Coding Tools included two Upcoming cards; DEV3 and DEV4 have since replaced both with working tools. Searches match displayed category labels and retain the existing “developer” keyword. Empty categories have no records, imports or routes.

### Checks · 2026-12-30

- On the Phase 6C working tree with Node 26.15.1 and npm 12.2.3, `npm run verify` passed: zero-warning lint, **98/98** unit tests, strict Vue typecheck, production build (55 modules, 342 ms) and Chromium 161.0.8219.4 **28/28** (6.1 s). Firefox 162.0.1 **28/28** and WebKit WPE 27.2 **28/28** (20.4 s combined) with the same temporary engine setup. No failures or skips. [Shell journeys](../../tests/shell.spec.ts) exercise order, counts, placement, empty states, keyboard focus, search recovery, direct routes and history. All four tool suites ran, including DEV2.
- Chromium requested only the home page, entry JS/CSS and icon. Filtering made no additional requests. Node gzip per asset versus the pre-insert DEV2 build: entry JS/CSS **44,225 bytes** (+164), all JS/CSS **52,387** (+186). No new chunks, dependencies or processing code.
- Chromium with reduced motion: **128** checks across 320, 360, 390, 768, 831, 832, 1366 and 1920 px, light/dark themes, 100%/200% root text sizes and four states (All tools, empty media, Coding Tools and unmatched Text Tools search). No horizontal page overflow, clipped category controls or buttons below 44 px high detected. Axe-core 4.14.1 reported no violations in **16** scans at 320 and 1366 px with default text. Manual visual and screen reader review, actual browser zoom, physical devices and real Safari remain unverified.

## Phase 6D DEV3

The [URL component view](../../src/UrlComponent.vue) loads at `/tools/url-component` under Coding Tools. The [processor](../../src/urlComponent.ts) uses encodeURIComponent with additional uppercase escapes for `!'()*`, or decodeURIComponent once, without form decoding. Both directions reject empty input and unpaired surrogates. Invalid escapes or UTF-8 leave the original source for correction. Decoded addresses are never opened. [Shared controls](../../src/TextTool.vue) and [per-visit state](../../src/textTool.ts) handle focus, invalidation, reset and exports. Textareas normalize displayed newlines to LF. The preview is bounded at 32,768 UTF-16 units; Copy and the UTF-8 `flavio-url-component.txt` download use the complete result, including decoded CRLF.

### Verification · 2026-12-30

- Linux x64, Node 26.15.1, npm 12.2.3, unchanged dependencies. `npm run verify` passed: zero-warning ESLint, Vitest 5.1.2 **116/116** in six files including [DEV3 fixtures](../../tests/urlComponent.test.ts), strict Vue typecheck, Vite 8.4.6 build (59 modules, 342 ms), Chromium 161.0.8219.4 **31/31** (5.6 s). Same production suite with isolated executables and compatibility libraries: Firefox 162.0.1 **31/31**, WebKit WPE 27.2 **31/31** (21.6 s combined). No failures or skips in these suites. Includes TXT1, TXT2, DEV1, DEV2 and [three DEV3 journeys](../../tests/urlComponent.spec.ts).
- Discovery loaded only DEV3 and shared controls after entry JS. Direct Chromium load requested the route, icon, entry and DEV3/shared JS and CSS. No extra processing requests, clipboard reads or decoded-address navigation observed. Synthetic markers were absent from inspected URLs, history state, local/session storage, cookies, database/cache names and logs. Reload and Back/Forward cleared text. Clipboard success and denial used doubles. The downloaded bytes matched the full Unicode fixture beyond a split surrogate boundary, including CRLF.
- Node gzip per emitted asset versus the seven-category DEV2 working tree: entry JS/CSS **44,279 bytes** (+54), DEV3 JS/CSS **1,260** (2,225 raw), all JS/CSS **53,705** (+1,318). These are compressed sizes, not network transfers.
- Chromium, six runs per direction: 125,000 repetitions of “a雪🙂” (1,000,000 UTF-8 bytes) to 2,750,000 encoded characters and back. Programmatic click through the next microtask, excluding input and paint: Encode **9.3–12.6 ms**, Decode **16.5–17.1 ms**. Both full results matched via clipboard double. Conversion is synchronous; larger or punctuation-heavy inputs and slower devices may block. These measurements are not guarantees.
- The first supplementary axe injection was blocked by CSP. Using Playwright’s init script instead left production policy unchanged. Chromium with reduced motion, light/dark themes, the eight sidebar widths, 100%/200% root text and initial Decode, invalid, valid and partial states: **128** layout checks found no horizontal overflow, out-of-bounds sampled controls or sampled targets below 44 px high. Axe-core 4.14.1 detected no violations in **16** scans at 320 and 1366 px with default text. Manual visual, screen reader, browser zoom, native clipboard permissions, physical devices and Safari checks remain open. No WCAG, offline or release sign-off.

## Phase 6E DEV4

The [UUID generator](../../src/UuidGenerator.vue) loads independently under Coding Tools at `/tools/uuid`. The [processor](../../src/uuidGenerator.ts) clears stale state before each deliberate Generate action, requires a secure context and calls `crypto.randomUUID()` once. It accepts only a lowercase hexadecimal 8-4-4-4-12 UUID with version 4 and variant nibble 8, 9, a or b. Missing capabilities, exceptions and malformed output leave an actionable error and no exportable value. No fallback, settings, batch generation, uniqueness check or history.

[Shared controls](../../src/TextTool.vue) omit the source field for DEV4 and focus Generate on error or reset. [Per-visit state](../../src/textTool.ts) supplies revision-aware explicit copy, manual selection guidance, UTF-8 download (`flavio-uuid.txt`, no added newline) and clearing on reset, pagehide and exit.

### Verification · 2026-12-30

- Linux x64, Node 26.15.1, npm 12.2.3, no dependency changes. `npm run verify`: zero-warning lint, Vitest **128/128** in seven files, strict Vue typecheck, production build (62 modules, 349 ms), Chromium 161.0.8219.4 **34/34** (6.7 s). Same production suite with isolated executables and compatibility libraries: Firefox 162.0.1 **34/34**, WebKit WPE 27.2 **34/34** (25.0 s combined). Includes regression coverage for TXT1, TXT2 and DEV1–DEV3.
- [Unit tests](../../tests/uuidGenerator.test.ts) exercised platform calls, invalid output, insecure contexts, absence, exceptions, reset and independent visits. Spies observed neither `Math.random()` nor `getRandomValues()` fallback. [Browser journeys](../../tests/uuidGenerator.spec.ts) wrapped the native API to check deliberate calls and exercised keyboard focus, recovery, Back/Forward, reload, simulated pagehide, clipboard success and denial with doubles, manual selection and exact download bytes. No generation requests or automatic clipboard access observed; the sampled identifier was absent from the inspected URL, history state, local/session storage, cookies and database/cache names. No console or page errors observed in the privacy journey.
- Chromium direct load requested the route, local icon, entry JS/CSS, shared controls JS/CSS and DEV4 JS only. Node gzip per emitted asset versus the DEV3 working tree: entry JS/CSS **44,332 bytes** (+53), DEV4 JS **715** (1,219 raw), all JS/CSS **54,590** (+885). These are compressed sizes, not transfer measurements.
- Chromium: six batches of 100 programmatic Generate clicks took **3.5–7.4 ms per batch**, including a microtask and a rendered value format check after every click, excluding paint. No additional requests observed. This is not a device latency or uniqueness guarantee.
- Chromium with reduced motion, light/dark themes, eight widths (320–1920 px), 100%/200% root text and empty, generated, missing API and reset states: **128** checks found no horizontal page overflow, out-of-bounds main buttons or result fields, or sampled control heights below 44 px. Axe-core 4.14.1 detected no violations in **16** scans at 320 and 1366 px with default text. Manual visual, screen reader, browser zoom, native clipboard permissions, physical devices and real Safari remain open. No WCAG, offline or release sign-off.
