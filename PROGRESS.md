STATUS: BLOCKED

# Flavio delivery ledger

Scope: [index](INDEX.md), [requirements](docs/product/PRODUCT-REQUIREMENTS.md), [decisions](docs/product/PRODUCT-DECISIONS.md) and [roadmap](docs/architecture/IMPLEMENTATION-ROADMAP.md). Each ID below incorporates its full [acceptance fixture and methods](docs/product/ACCEPTANCE-CRITERIA.md). Implementation checks and release evidence are separate; a passing automated check is not manual approval.

## Current checkpoint · 2027-01-02

The owner approved additional tools and a Fluent-inspired refresh, with deployment deferred. Eight tools now populate four of eight categories. Historical six-tool results below describe earlier builds, not this distribution. STATUS remains BLOCKED for public release, not for local development.

- [x] CODE1: local lazy QR encoder, inert UTF-8 payload, explicit 2,331-byte capacity, PNG preview/download, stale invalidation, reset and recoverable canvas/export failure. Independent jsQR decoding verifies the actual downloaded Unicode PNG. A fresh offline tab generates and exports.
- [x] MATH1: exact decimal km/m/cm conversion, unit labels, swap, stale invalidation, input validation, copy/download and default restoration. Unit and browser fixtures cover 1.25 km to meters/centimeters and back; offline export is exercised.
- [x] UI integration: bundled Fluent icons, neutral light/dark surfaces, primary actions and panels, 44 px controls, responsive category disclosure with Escape/focus recovery. New tool views reflow at 320 px with 200% root text. These are automated probes, not manual accessibility sign-off.
- [x] Distribution: cache the Fluent, dependency, stylesheet and Vite notices alongside all eight tools. Update-host fixtures serve them with correct MIME types.
- [x] Current local verification: `npm run verify` passed lint, 130 unit tests, strict Vue type checking, build and 57 Chromium journeys. The update-only suite passed 6/6 with one worker. Node 26.13.1/npm 11.20.0 differ from the pinned release toolchain; Firefox/WebKit executables were absent. Inventory: 28 resources, 10 paths and 260,346 resource-body bytes for `0ad76fabdd292161`. See [current evidence](docs/development/DEVELOPMENT.md#eight-tool-preview--2027-01-02).
- [x] Interrupted-session recovery: full verification repeated successfully on 2027-01-02; inspected the light desktop catalog and dark mobile length workspace in the integrated browser. No horizontal overflow in these spot checks; 1.25 km produced 1250 m. No staging, commit, push or deployment.
- [ ] Remaining release work: reference-device responsiveness, physical Safari/Android/iOS and screen-reader acceptance, native installation/storage-pressure checks, rights and authorized staging. No deployment or publication performed.

## Six-tool implementation

Sources: [catalog](docs/product/TOOL-CATALOG.md), [journeys](docs/product/USER-WORKFLOWS.md), [design](docs/product/UI-UX-DESIGN.md), [architecture](docs/architecture/ARCHITECTURE.md).

- [x] UX1: local trimmed keyword search, seven filters, empty/reset states, direct links, reload and history.
- [x] UX2–4: labeled local operation, stale invalidation, recoverable errors, selection after denied copy, exact UTF-8 export, reset and fresh visits.
- [x] TXT1: Unicode upper/lower, significant whitespace and punctuation, reject blank.
- [x] TXT2: trim horizontal edges per line, retain internal spaces and blank lines, normalize LF, valid empty output.
- [x] DEV1: validate, indent and compact exact JSON tokens including duplicate keys and large numbers; cancel and retry.
- [x] DEV2: strict canonical Base64 and UTF-8, preserve BOM and whitespace; reject malformed data.
- [x] DEV3: strict component escaping and one decode, literal plus, Unicode and malformed escapes.
- [x] DEV4 / WEB1: one secure v4 UUID per action; unsupported capability fails locally without a substitute.
- [x] PRIV1–2 / ASSET1: inert content; only local static requests; no user data in URLs, logs, caches or storage, no automatic clipboard reads.
- [x] PRIV3: legacy theme restoration, denial and confirmed scoped clearing including offline resources and concurrent tabs. `npm run build && npm run test:e2e -- tests/offline.spec.ts tests/update.spec.ts --workers=1 --max-failures=1` passed 10/10; `npm run verify` passed (128 unit, 45 Chromium). Cancel preserves working state. Confirmation aborts stalled preparation and a simulated JSON job in another live tab, retains edits and unrelated storage, reports failed cache deletion and supports retry. Web Locks serialize registration changes; BroadcastChannel notifies live tabs. Suspended clients and unavailable coordination APIs are not a guaranteed barrier; close other tabs and recheck.
- [x] Failed route: retry, return to catalog and navigate elsewhere without losing current work.
- [x] Failed entry script: reproduced a blank direct visit with zero recovery links. Static HTML now offers same-page retry and catalog navigation before Vue mounts. `npm run verify` passed lint, 128 unit tests, strict types, build and 52 Chromium journeys including keyboard recovery at `/tools/base64`.
- [x] OFF1 automated: explicit preparation, interrupt/retry, verified inventory; reopen all direct routes, run and export offline.
- [x] OFF1 / OFF3: display connectivity separately from readiness and announce staged updates to active editors without navigating. `npm run verify` passed (128 unit, 48 Chromium); [five-profile startup and cache measurements](docs/development/DEVELOPMENT.md#phase-8c--offline-distribution).
- [x] OFF2 implementation: local valid manifest, icons and instructions with optional prompt and usable browser fallback. Installed-device verification remains separate.
- [x] OFF3 Chromium: quota, missing/corrupt entries, targeted repair, failed update retains working build; defer across tabs, activate and retire only after verification.
- [x] OFF3 transition: verified inventory metadata enables a complete previous build to boot after candidate damage. `npm run verify` passed (128 unit, 42 Chromium); `npm run test:e2e -- tests/update.spec.ts --workers=1` passed 4/4. Removed a staged stylesheet, reopened offline, ran TXT1, repaired online and confirmed retirement only after new offline startup. An initial synthetic JS rename broke lazy back-imports; the fixture now varies HTML and a standalone CSS URL. Recovery needs a retained inventory-bearing build; older caches without one or total eviction can require reconnection.

## Release verification

Sources: [development](docs/development/DEVELOPMENT.md), [README](README.md), [technical validation](docs/architecture/TECHNICAL-VALIDATION.md), [dependency review](docs/architecture/DEPENDENCY-AND-LICENSE-REVIEW.md), [tooling review](docs/development/NPM-AUDIT.md) and roadmap public release blockers.

- [x] [Pinned three-engine verification](docs/development/DEVELOPMENT.md#three-engine-production-verification): Node 26.15.1/npm 12.2.3, lint, 128 unit tests, strict types and build passed. Fixed Firefox retaining prior caches when navigation timing was zero. Made permission denial, manifest and targeted-repair tests portable. Chromium, Firefox and WebKit WPE each passed 52/52 production scenarios, no skips. Not manual sign-off.
- [x] PERF1 / ASSET1 / OFF1: [mapped eight routes](docs/development/DEVELOPMENT.md#production-route-inventory) to shared, lazy and worker dependencies. The pinned root build matched the tested distribution byte for byte. Verified all 20 resource revisions and worker source for `4a785002871676e1`.
- [x] PERF1 local baseline and PERF2/JOB1 probe: [method and results](docs/development/DEVELOPMENT.md#production-measurements--chromium). `npm run verify` passed (128 unit, 45 Chromium); `node tests/measure.ts` completed five cold/warm/offline profiles and 25 transform/edit/download/reset cycles. No tracked worker or object URL left active on reset. Short-line stalls reproduced. Approved reference baseline and budgets still needed.
- [x] PERF2 / JOB1 automated: bounded shared previews, full exports and cancellation/cleanup. `npm run verify` passed (128 unit, 47 Chromium). `node tests/measure.ts --interactions` completed 25 cycles; dense action-to-result dropped from 98–1,127 ms to 18–73 ms. Reused existing partial-preview behavior without limiting inputs or outputs.
- [ ] BLOCKED PERF1–2: no approved budgets/reference devices. Dense source entry still stalls 1.38–1.54 s. CSS probes, temporary read-only layout and a non-equivalent plaintext div did not establish a safe editor replacement. See [measurements](docs/development/DEVELOPMENT.md#production-measurements--chromium). Need physical typing, IME, paste and selection evidence.
- [x] UI1–2 / UX1–4 automated: [narrow-screen probes](docs/development/DEVELOPMENT.md#narrow-screen-acceptance-probes) reproduced and corrected skip-link and route scrolling. Verified forced-color keyboard navigation, 320 px reflow, offline touch emulation, denied clipboard and UTF-8 download. `npm run verify` passed lint, 128 unit tests, strict types, build and 51 Chromium journeys.
- [ ] BLOCKED UI1–2 / UX1–4 / WEB1 / TXT1–2 / DEV1–4: no approved support matrix or access to real Safari, physical Android/iOS and target screen readers. Run the [four journeys](docs/product/USER-WORKFLOWS.md) with keyboard, focus and announcement checks, motion, contrast, themes, 320 px, 200% browser zoom, touch, native clipboard decisions and reopened downloads. Emulation and WebKit WPE do not certify these.
- [ ] BLOCKED OFF1–3 manual: requires supported devices with native installation and storage controls. Verify installed icon and standalone offline restart separately from browser readiness. Repeat interruption, real storage pressure, eviction, repair, removal and failed/deferred updates across tabs and installed windows. Simulated quota and browser restarts passed only in automation.
- [x] [Distribution review](docs/architecture/DEPENDENCY-AND-LICENSE-REVIEW.md#six-tool-distribution--2027-01-01): reconciled installed versions, optional records, asset copies and runtime/CSS notices. Added the missing Vite preload helper notice and a served-notice regression. Existing CLI risk disposition retained. Lint, 128 unit tests, strict build and targeted Chromium notice check passed.
- [ ] BLOCKED publication rights: owner must confirm application license, artwork and brand rights, hosting terms and acceptance of tooling risk.
- [x] Local preview: corrected HTTP 200 HTML for missing root resources. `npm run verify` passed (128 unit, 51 Chromium, lint, strict types and build). [Preview checks](docs/development/DEVELOPMENT.md#phase-8c--offline-distribution) confirmed 29 conditional responses and seven missing paths. Not hosting approval.
- [ ] BLOCKED staging / PRIV1–3 / ASSET1: no approved host, update policy or staging target. Verify HTTPS, CSP, MIME, direct links, missing assets, revalidation and mixed versions; rehearse rollback to a retained build. Repeat privacy and scoped clearing checks before and after preparation, then the full approved matrix. Record actual versus expected outcomes per the [release gates](docs/architecture/IMPLEMENTATION-ROADMAP.md#public-release-blockers). Publication requires separate owner approval.

## Conditional and unselected scope

Per catalog and roadmap, these are not launch tasks. Track gates rather than ship speculative tools.

- [ ] If triggered: JOB1 queued removal and abandonment, FILE1–2 picker/drop, original preservation, decoded-cost warnings and cancellation; ENG1 optional codec cache and recovery; EXT1 per-transfer consent.
- [ ] After selection: SAVE1 pins/opt-in history; BATCH1 bounded retries; FLOW1 confirmed compatible handoff; DESK1 restricted native parity.
- [ ] Still unselected: SEC1 digest comparison, IMG1 resize fidelity, PDF1 ordered pages, AUD1 clip tolerance, VID1 oriented frame, CODE2 inert barcode read, ART1 gradient endpoints. CODE1 and MATH1 are implemented above; physical-device acceptance remains open.

## Assumptions and conflicts

- The owner's later approval selected CODE1, MATH1 and the UI refresh, superseding the earlier no-expansion recommendation. Phase 8C code at `922ef47` supersedes online-only README and missing-worker observations. Historical evidence stays historical. Crucial release decisions remain with the owner; no commits, pushes or publication are part of this checkpoint.
- Preserve existing dependencies and local work. Only isolated browser profiles with synthetic fixtures are used for destructive clearing tests.

## Verified checkpoints

- `922ef47`: existing `npm run verify` log confirms lint, 128 unit cases, strict types, production build and 34 Chromium journeys. Node 26.13.1/npm 11.20.0 differ from the required 26.15.1/12.2.3; not a locked release rehearsal. Firefox/WebKit binaries absent. Checked implementation boxes refer to automated coverage only.

- Navigation recovery: `npm run verify` passed (128 unit, 35 Chromium). A failed lazy import keeps the mounted page and search usable; direct failures recover to the catalog. Retry uses a user-initiated fresh document because failed module imports can remain cached; a visible warning precedes it.

- OFF1–3 baseline: `npm run verify` passed (128 unit, 38 Chromium), including explicit setup, closed-tab offline reopen of six direct routes, exact exports, empty filters, manifest parsing/icon decoding, eviction, corruption and targeted repair.

- Update lifecycle: `npm run test:e2e -- tests/update.spec.ts --workers=1` (3/3) and `npm run verify` (128 unit, 41 Chromium). Loopback fixture changed shell and revision, injected 503 or simulated Cache.put quota rejection, observed retry, prior offline reload, two-tab deferral and offline activation with retirement. Not physical storage pressure.
