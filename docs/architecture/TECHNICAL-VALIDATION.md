# Phase 2 technical validation

**Scope:** disposable fixtures, not a Civit build. Repository baseline `6ebe8c7` plus Phase 1 specifications. No application acceptance, device certification, deployment or desktop build. [Architecture](ARCHITECTURE.md) separates recommendations from observations. [Dependency review](DEPENDENCY-AND-LICENSE-REVIEW.md) records versions and licensing. [Release checks](../product/ACCEPTANCE-CRITERIA.md) remain binding.

## Reproduction conditions

- Probe environment reported 2026-12-29 UTC, Fedora Linux 45 x86_64, Ryzen 5 PRO 4650G, 12 logical processors, approximately 14 GiB RAM, Node 26.13.1, npm 11.20.0. Shared host, no throttling or controlled mobile/network laboratory. Versions and dates are observations of that environment. No production lockfile or retained harness; re-resolve and record transitive versions on repetition.
- In a disposable directory outside the repository, use the [listed packages](DEPENDENCY-AND-LICENSE-REVIEW.md) with npm. Run `npm ls --all`, `npx vue-tsc --noEmit`, `npx vitest run smoke.test.ts` and `npx vite build`. Use strict ES2022, ESNext modules, bundler resolution, unchecked index access checks, exact optional properties, no emit, skipped library checking. Include Vue templates and generated component declarations. One intentional incompatible assignment produced TS2322; the valid baseline and corrected UI fixture typechecked. One Vitest numeric-token smoke case passed. This is not a suite for the product.
- One history route with an optional segment lazy-loads a Vue counter, marks `usable` on mount and displays a local PNG. Tailwind scans only fixture sources. Bundle Inter Latin 400 WOFF2, PNG icons at 192 and 512 px, and a standalone manifest starting at root. Compare native button plus Tailwind Vite plugin with standalone Nuxt UI Vite integration, UI CSS, Vue plugin and UButton. The unexported `@nuxt/ui/vue` path failed; `@nuxt/ui/vue-plugin` and generated UButton typing worked. No Nuxt server. Separate JSON library probe, not part of either bundle.
- Playwright headless Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2 on Linux, in that order. WebKit required temporary ICU 74, JPEG and XML libraries within its WPE bundle and explicit executable selection; missing GStreamer libav precludes media conclusions. This is not Safari. Serve production files uncompressed over loopback HTTP on an ephemeral port. Hashed assets cached for one hour, other resources revalidated. Return HTML for extensionless navigation only, correct JS/CSS/WOFF2/PNG/manifest types, and 404 for missing JS. Simulate network loss by refusing server connections.

## Startup and local resources · PERF1, ASSET1, UI1

Bytes from file lengths and per-file Node gzip, not edge transfer estimates. Each distribution had ten files. Totals include worker, Workbox helper, icons, manifest, HTML and font. The panel loads immediately because this fixture opens a tool route, not a discovery page.

| Fixture | Entry JS raw / gzip | Panel JS raw / gzip | CSS raw / gzip | Full raw bytes |
| --- | ---: | ---: | ---: | ---: |
| Native | 89,070 / 33,840 | 316 / 264 | 4,383 / 1,498 | 136,937 |
| Nuxt UI | 148,125 / 55,238 | 76,745 / 22,197 | 215,008 / 27,378 | 483,046 |

Five fresh contexts per variant per engine, each followed by one same-page reload; browser process reused, native first. Navigation start to mounted panel in rounded ms, **median (min–max)**. Not paint, usable search, installed launch or user-perceived latency.

| Engine | Native cold | Native reload | UI cold | UI reload |
| --- | ---: | ---: | ---: | ---: |
| Chromium | 30 (25–33) | 14 (13–17) | 51 (45–57) | 24 (22–27) |
| Firefox | 53 (49–196) | 37 (36–48) | 90 (78–109) | 67 (62–77) |
| WebKit | 29 (28–47) | 14 (12–14) | 93 (72–95) | 38 (36–39) |

First cold Chromium resource timing reported panel transfers of 616 vs 77,045 bytes including overhead. All observed page HTTP origins were loopback; both variants requested the 23,184-byte local font and local image. No captured page errors or console warnings/errors in the startup runs. First Tab then Enter changed A0 to A1 with 8 px button padding in both variants on each engine. This tests a button, not themes, icon libraries, a screen reader, all privacy surfaces or a full design system. The UI variant added 346,109 raw distribution bytes and 69,211 gzip bytes across entry, panel and CSS combined. This is a configuration comparison, not a universal library cost.

## Local API and fidelity results

All three engines gave the following results on synthetic probes unless noted. These cover primitives, not complete forms or fallback messaging.

| Contract | Observed | Still to test |
| --- | --- | --- |
| TXT1, TXT2 | `Été 42!` upper/lower and CRLF lines with outer tabs/spaces, internal double space and blank line matched the catalog. | Empty states, multiline preservation, Unicode expansion and large rendering. |
| DEV1 | Native parse then stringify reduced `{"n":9007199254740993,"n":1e3,"s":"a  b"}` to `{"n":1000,"s":"a  b"}`. Strict visitor, two-space LF edits and non-trivia scanner slices round-tripped the original exactly, plus `null` and an array with `1e-2`, `-0`, `1.00`, a Unicode escape, escaped quote, booleans and empty object. | Differential grammar and token tests, string escapes, malformed surrogate handling, depth, long lines and location UX. |
| DEV1 invalid | Native parse and visitor rejected missing value `{"x":}` (visitor offset 5, zero-based), `[1,]`, a block comment before null, `01`, `1 2`, a literal newline inside quotes, `[NaN]`, `1e` and empty input. Visitor settings disallowed comments, trailing commas and empty content. | Do not treat JSONC defaults or this finite corpus as strict JSON conformance. |
| DEV2, DEV3 | UTF-8 and canonical Base64 round-tripped `café` as `Y2Fmw6k=`; rejected `%%%`, `YQ=`, `/w==`, `YQ`, `YR==`. Component round-trip `a+b /é` → `a%2Bb%20%2F%C3%A9`; plus stayed plus; `%ZZ`, `%FF` failed. | Punctuation beyond native URI escaping, BOM, invalid Unicode, stale result and literal markup cases. |
| DEV4, WEB1 | One platform random UUID per engine matched lowercase v4 and variant pattern. Secure-context loopback exposed clipboard write, service workers, Cache Storage and storage estimates. | Missing capabilities, insecure origins, private modes and no insecure fallback. |
| UX3 | Four characters selectable for `café`; Blob URL read back intact. Playwright captured `sample.json` with exact duplicate-key fixture on disk. Chromium empty permission grant produced `NotAllowedError` on clipboard write; the first protocol override alone did not deny it. | Actual copy/paste, device save UI, permission prompts and object URL lifetime across browsers. |

## Workloads and memory · PERF2, JOB1

Five synchronous trials per engine separated by 15 ms yields. Uppercase `éabc` repeated 262,144 times (1,048,576 code units, 1,310,720 UTF-8 bytes). Parse an array containing `{"n":9007199254740993,"s":"a  b"},` repeated 30,000 times followed by `null` and closing bracket (1,020,006 ASCII bytes). Parsing here measures cost only. One disposable worker parsed that array 20 times; count sum 600,020. A second was terminated after about 15 ms and sent no observed late result during the first worker's duration plus 50 ms. Both terminated and the worker URL was revoked.

| Engine | Uppercase ms range | Parse ms range | Worker elapsed ms / main 5 ms timer ticks |
| --- | ---: | ---: | ---: |
| Chromium | 1.7–3.3 | 3.8–4.9 | 100.1 / 19 |
| Firefox | 1–2 | 8–12 | 192 / 37 |
| WebKit | 4–7 | 2–2 | 44 / 5 |

Chromium observed no long-task entries during this short workload; unavailable in the other two. Timer activity is not interaction latency. Chromium DevTools used JS heap after forced collection started at 2,051 KiB. Across five independent source-plus-parsed-array holds, live samples were 4,190–4,191 KiB and post-release forced collections 2,051 KiB. Not peak process memory, worker heap, natural GC, formatter retention or proof of leak freedom.

**Formatting counterexample:** three Chromium runs of `jsonc-parser` format plus `applyEdits` on the same array shape at 100, 1,000 and 3,000 records took 1–5, 33–36 and **754–808 ms** respectively. A separate three-run probe per size used native validation, format, ordered whitespace edit checks and forward slice assembly with one join. At 102,006 bytes: Chromium 5–7, Firefox 7, WebKit 3–6 ms. At 1,020,006 bytes: 50–56, 79–89 and 30–47 ms respectively; output length 1,560,010. Large-run comparison stripped spaces and line breaks, so only the small exact-token cases establish string fidelity. Do not extrapolate time or memory to deeply nested input. The [long-task threshold](https://www.w3.org/TR/longtasks-1/) makes UI-thread formatting risky even with forward assembly.

## Offline experiments · OFF1–3, PRIV3

Use Vite PWA `generateSW`, prompt updates, disabled registration injection, fixture cache prefix, clients claim, outdated cache cleanup and HTML navigation fallback. Explicitly register at root in a new profile. Include HTML, JS, CSS, PNG, WOFF2 and webmanifest. Eleven reported entries deduplicated to eight cached URLs (manifest and both PNGs repeated). A and B differ in the lazy counter label and related hashes.

1. **Failure worth preserving:** serving 503 for an already visited A chunk still yielded activation on Chromium and Firefox (HTTP cache could satisfy it). WebKit failed installation; an immediate retry without staging cleanup yielded only four cached resources and offline navigation failed. Registration or `ready` alone is insufficient. Cause of the partial cache was not isolated.
2. **Controlled retry:** fail the previously unused 512 px icon instead. All three installing workers became redundant. Restore the resource, remove only the failed fixture precache with no good prior installation, register again and inspect the eight keys after activation settled. Close the tab, refuse connections, reopen `/deep` in the same context: A0 appeared on all three. This is not a full browser restart. Use lifecycle events and inventory checks in the product, not experiment delays.
3. Serve B but return 503 for its new panel. Each update became redundant; offline reload still showed A0. Restore B, increment A to A1 and update. A1 persisted with B installed and waiting. Explicit skip-waiting message then offline reload showed B0, eight current entries and no A-only hashes. This did not simulate simultaneous editors or post-activation failure.
4. Delete the active panel cache entry and check for it: absent on all three. Unregister and remove the fixture namespace; unrelated cache `other` survived. Chromium origin quota override to one byte caused a 1 MiB Cache API write to throw `QuotaExceededError`. No readiness UI, selective repair or real device eviction was tested.
5. Standalone display, root scope/start URL and local 192/512 PNGs were present. Placeholder icons are not branding. OS installation, offline standalone reopen, all six real routes, export offline, denied storage UX, multi-tab transition and recovery after a lost controller remain public blockers.

## Platform evidence and limits

- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [Pages limits](https://developers.cloudflare.com/pages/platform/limits/): 25 MiB per static asset, 20,000 files on Free. Largest fixture file 215,008 bytes. Check raw emitted files, not gzip estimates, on every release. Future WASM needs its own distribution decision; do not silently switch to a CDN.
- [Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) supports navigation fallback; [headers](https://developers.cloudflare.com/workers/static-assets/headers/) describe MIME determination and revalidation. [Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) falls back without a top-level 404; a nested asset 404 can protect missing chunks. Loopback served a deep route and returned 404 for missing JS on each engine. No Cloudflare preview, policy/plan entitlement, edge cache, MIME, header or rollback test took place. Verify JS, CSS, fonts, manifest, worker scope and later `application/wasm` before claims.
- A 2×2 canvas exported PNG on each engine. AudioContext and VideoEncoder existed, but none was cross-origin isolated. No codec, container, library, thread or real media compatibility inferred. Defer Mediabunny and FFmpeg.wasm trials until a named operation warrants download, resource and licensing review.
- [Tauri frontend](https://v2.tauri.app/start/frontend/) accepts static frontend output; [platform webviews](https://v2.tauri.app/reference/webview-versions/) differ across Windows WebView2, macOS WKWebView and Linux WebKitGTK. Documentation evidence only; routing, permissions, native packaging, signing and parity are untested.

## Proposed evaluation matrix and budgets · owner approval required

Target current and previous stable Chrome and Firefox on desktop, Safari on macOS, Chrome on Android and Safari on iOS at release freeze. Record exact versions at freeze; include only maintained combinations that pass. [Vite defaults](https://vite.dev/guide/build.html) and [Tailwind compatibility](https://tailwindcss.com/docs/compatibility) imply a combined planning floor of Chrome 111, Firefox 128 and Safari 16.4, **not** a support promise or API polyfill. Test a 4 GB Android handset, an older supported iPhone and a reference laptop; include NVDA/Firefox, VoiceOver/Safari and TalkBack/Chrome. These devices were not available in this run.

Propose zero unrelated tool or engine payloads at discovery, zero user-data requests, one expensive job per tab, zero stale writes or retained owned jobs/URLs after reset, and investigation of every processing-related main-thread task at or above 50 ms. These are design checks, not deadlines. Repeat the workloads above plus invalid, nested, cancelled and expanded outputs on real devices. Measure cold search, first tool, warm repeat, transfer, control delay, peak and settled memory separately. Compare matched builds over at least five trials with range and median; repeat outliers, investigate growth beyond repeat variation and record disposition. Set numerical startup, memory and warning thresholds only after owner review of those runs. No mobile or release budget is certified here.
