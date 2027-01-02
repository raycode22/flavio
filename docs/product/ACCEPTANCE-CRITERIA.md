# Acceptance criteria

The tables define required checks. Phase notes link to evidence for the builds tested. IDs match the [PRD](PRODUCT-REQUIREMENTS.md) and [catalog](TOOL-CATALOG.md); use [workflows](USER-WORKFLOWS.md) for end-to-end runs. Each row is required at its gate or when its capability ships. A failed Must Have blocks that gate. Do not count a skipped or unsupported case as a pass.

**Methods:** F = functional fixture; B = browser compatibility; P = performance/resource measurement; S = security, privacy or data-integrity check; M = manual verification, including assistive technology. Record build, OS, browser/version, device, input fixture, steps, expected and actual outcome, and evidence. Use synthetic inputs only. Record unsupported cases and their visible fallback. Phase 2 must define supported versions, representative devices and workload budgets before release evaluation.

## Current review · six tools

[Three-engine production verification](../development/DEVELOPMENT.md#three-engine-production-verification) supersedes the historical browser availability and online-only observations below. OFF1–3 are mandatory for public release. Chromium, Firefox and WebKit automation covers preparation, verified restart and export, interrupted updates, repair and deferral while editing. It does not establish standalone installation or supported-device behavior. [Bounded preview measurements](../development/DEVELOPMENT.md#production-measurements--chromium) improve result display but leave PERF2 open for source entry. Track remaining gates in the [ledger](../../PROGRESS.md).

## Phase 8A · six-tool acceptance preparation

This matrix separates automated evidence from manual release gates. A checked automated row records evidence available on **2026-12-30**; it does not imply real Safari, physical-device, screen-reader, visual, or offline verification.

| Area | Repeatable check | Current evidence | Release gate |
| --- | --- | --- | --- |
| Tool discovery and routing | Run `npm test`; run the browser suite on a clean production preview; visit all six routes and use Back/Forward | **Automated: pass** — unit **128/128**, isolated Chromium suite **34/34** | Re-run on supported browser matrix |
| Visual layout and responsive states | Review each six-tool route at default size, narrow viewport, and representative long content | **Manual: outstanding** | Required before public release |
| Browser zoom | Review 200% and intermediate zoom levels; confirm no clipped controls or lost focus | **Manual: outstanding** | Required before public release |
| Keyboard and focus | Navigate shell, source, actions, result, clipboard, download and reset without a pointer; record focus after errors and reset | **Automated coverage exists; manual: outstanding** | Required before public release |
| Screen reader | Test labels, descriptions, status/error announcements, result association and route changes with a supported screen reader | **Manual: outstanding** | Required before public release; no WCAG claim yet |
| Native clipboard permissions | Exercise allow, deny and unavailable clipboard states in Chromium, Firefox, WebKit/real Safari where available; confirm manual-selection fallback | **Simulated denial: automated pass; native permissions: outstanding** | Required before public release |
| Downloads | Trigger each documented download in Chromium, Firefox, WebKit/real Safari and on physical mobile devices; verify UTF-8 bytes and filename | **Simulated download failures: automated coverage; native downloads: outstanding** | Required before public release |
| Browser compatibility | Run the same suite in Chromium, Firefox and WebKit; record versions and failures | **Chromium pass; Firefox/WebKit unavailable in this environment** | Required before public release |
| Physical devices | Repeat core flows on current Android and iOS devices, including touch, keyboard/virtual keyboard, rotation and downloads | **Manual: outstanding** | Required before public release |
| Real Safari | Repeat routing, focus, clipboard, download, zoom and long-input checks in current macOS/iOS Safari | **Manual: outstanding** | Required before public release |
| Privacy | Inspect browser network logs during source entry/actions; search code for persistence and clipboard reads | **Automated/static sampled checks pass; no input-related requests or automatic reads observed** | Re-run in release candidate |
| Offline/PWA | Verify manifest/service worker/cache inventory, cold reload without network, navigation and refresh recovery | **Not established; no service worker or manifest observed** | Blocks offline claim and any offline release scope |
| Hosting and recovery | Deploy the built artifact to the intended host; rehearse failed lazy chunk, refresh, same-route retry, Back/Forward, rollback and recovery | **Lazy-chunk reload fallback reproduced; remaining host/recovery checks outstanding** | Required before public release |
| Dependencies and licensing | Review lockfile, production dependency tree and applicable licenses for the release artifact | **Dependency inventory run; formal license review outstanding** | Required before public release |

The minimum evidence to close the public-release gate is a recorded manual pass for visual/zoom/keyboard/screen reader, native clipboard and downloads, current Firefox/WebKit or real Safari, physical Android/iOS, intended hosting and rollback/recovery. Offline/PWA checks are a separate blocker only if offline support is included in the release scope.

## Phase 8B · TXT1/TXT2 responsiveness remediation

The remediation investigation was completed on **2026-12-30** against the existing checkpoint. It changed no application source, tests, dependencies or build configuration. Synthetic 100 kB / 12,500-line source updates reproduced approximately **1.4–6.3 s** later-frame delays, while source listeners remained approximately **0–0.2 ms** and action-to-microtask work approximately **5–10 ms**. A bare-textarea comparison and Chromium traces pointed toward deferred native textarea style/layout/paint, but did not prove a root cause. Containment, sizing, overflow, text-rendering and related style probes did not produce a reliable improvement. Read-only behavior improved one sample but is not an acceptable editing experience.

Therefore **PERF2 remains open**. No worker, scheduler, arbitrary input limit, truncation or production CSS change was introduced. Closure requires repeatable physical typing and native-paste measurements on agreed reference devices, traces that separate CPU work from rendering, and a behavior-preserving improvement if a production bottleneck is demonstrated. Existing functional evidence for TXT1/TXT2 and DEV1–DEV4 remains valid; no remediation regression claim is made beyond the existing automated baseline.

For UI1–2 use the [design review checklist](UI-UX-DESIGN.md#review-before-extending). In the preview, combine a category with an unmatched query, clear both in one action and verify focus returns to search. Resize with a category selected; selection must remain perceivable without color. With reduced motion the card arrow must remain stationary. Preview checks do not substitute for working-tool journeys.

**Phase 4 · UX1 preview:** Exercise the search, category and recovery cases below against upcoming metadata. Category changes retain the query. Leaving the catalog discards both filters; Back returns to an unfiltered catalog and Forward restores the selected destination. Verify each preview identifies itself as Upcoming and has no processing controls. Search must not issue requests; the first preview loads only its shared view. [Recorded results](../development/DEVELOPMENT.md#phase-4-discovery) cover these checks, not the MVP working-tool or manual gates.

**Phase 5 · TXT1:** The functional fixtures passed: `Été 42!` → `ÉTÉ 42!` → `été 42!`, including separate checks for surrounding whitespace and line breaks. [Unit cases](../../tests/caseConverter.test.ts) and [browser journeys](../../tests/caseConverter.spec.ts) cover rejection and retry, stale-result removal, literal output, clipboard fallback, UTF-8 download, reset and navigation. See [results and limitations](../development/DEVELOPMENT.md#phase-5-txt1) for browser versions, privacy probes, accessibility and performance. Manual and physical-device checks remain open.

**Phase 6A · TXT2:** The [formatter fixtures](../../tests/textFormatter.test.ts) passed the TXT2 example below, including exact line preservation across LF, CRLF and CR. [Browser journeys](../../tests/textFormatter.spec.ts) distinguish missing input from an empty formatted result and check recovery, export, privacy and navigation. See [verification and manual gaps](../development/DEVELOPMENT.md#phase-6a-txt2).

**Phase 6B · DEV1:** The [JSON fixtures](../../tests/jsonFormatter.test.ts) passed both modes of the DEV1 example below. [Browser journeys](../../tests/jsonFormatter.spec.ts) verified error recovery, stale-result protection, cancellation and exact UTF-8 downloads. All three internal MVP tools are implemented; [manual checks and owner review](../development/DEVELOPMENT.md#phase-6b-dev1) remain open.

**Phase 6C · DEV2:** The [Base64 fixtures](../../tests/base64Text.test.ts) passed in both directions. [Browser journeys](../../tests/base64Text.spec.ts) checked discovery, keyboard recovery, invalidation, export, privacy and navigation. See [measurements and manual gaps](../development/DEVELOPMENT.md#phase-6c-dev2). This does not close the public gate.

**Phase 6D · DEV3:** [Component fixtures](../../tests/urlComponent.test.ts) and [browser journeys](../../tests/urlComponent.spec.ts) passed the DEV3 case below. See [verification and manual gaps](../development/DEVELOPMENT.md#phase-6d-dev3).

**Phase 6E · DEV4:** [UUID fixtures](../../tests/uuidGenerator.test.ts) and [browser journeys](../../tests/uuidGenerator.spec.ts) passed the automated checks below. See [measurements and manual gaps](../development/DEVELOPMENT.md#phase-6e-dev4).

## MVP · shared requirements

| ID | Method | Pass condition |
| --- | --- | --- |
| UX1 | B, M | Search `  TrIm  ` and find the formatter; browse Coding Tools and find JSON; enter an unmatched string and clear it to restore all shipped tools. Open a result directly, reload and use Back from catalog navigation. Verify all seven [categories](TOOL-CATALOG.md#sidebar-categories) in order after All tools. Check Text Tools and Coding Tools placement and totals independent of search. Each empty category shows zero, announces its empty state, preserves the query and loads no tool or route. No placeholder tool is offered at launch. |
| UX2 | F, M | Open each launch tool. Its purpose, local handling, labeled controls, action, result and reset are identifiable. Change input or settings after success: the old output cannot be copied or exported as current. Rerunning uses the new values. |
| UX3 | B, M | Copy a Unicode result and compare pasted text. Deny clipboard permission: no false success, and manual selection works. Download and reopen the UTF-8 result with the advertised extension; content matches the output. Reset returns to initial settings with no data or errors. |
| UX4 | F, B | Submit an empty transformation and then invalid JSON after a prior success. Each explains the correction, retains entered input and offers no stale output. Correct and retry without refreshing. A different tool remains usable. |
| PRIV1 | S, B, M | Run the production distribution on a static host without credentials or backend. Inspect requests during discovery, all launch operations, failure, reset and export. Only expected first-party resource or update requests occur; no input-related request, tracker or ad appears. Privacy text distinguishes host metadata from app processing. |
| PRIV2 | S, B | Use distinct synthetic markers in search, source, decoded markup and results. No markup executes or fetches resources. Inspect URLs, history entries, requests, app logs, browser stores and caches for markers: none persist. Reset or navigate away and back; content is absent. Opening a tool does not read the clipboard. |
| PRIV3 | S, B | Review stored preferences, cancel clearing, then clear preferences. Confirm defaults return. On a light system, seed `civit:theme=dark` before first navigation and verify dark startup without errors. Seed an unrelated same-origin item and confirm clear-all removes only Flavio data, including caches once present. Recheck before fresh setup. Deny storage and complete a text operation; no persistence or deletion success is falsely reported. |
| ASSET1 | B, S | Inspect production assets, styles and request origins. With third-party traffic blocked and an empty cache, render each theme, icons, favicon, fonts, branding and every shipped tool using only local or first-party resources. Repeat offline after preparation at the public gate. |
| PERF1 | P, B | From a cold profile record shell transfer, time to usable search and first usable tool. Before offline preparation, unrelated tool-specific payloads and optional engines are absent from startup requests. Compare repeated runs against the approved baseline; document any regression and its disposition. |
| PERF2 | P, B | Repeat a representative large transform, cancellation or failure and reset. Record peak and settled memory where observable, main-thread long tasks, active jobs and retained resources. Confirm controls respond during expensive work, heavy computation is off the UI thread when needed, active job counts return to idle and completed jobs do not accumulate retained inputs, workers or object URLs. |
| WEB1 | B | Run each shipped tool in a plain supported browser without a desktop installation. With a required capability unavailable, only the affected action is disabled or refused with a specific reason; no remote fallback is invoked. |
| UI1 | M, B | Complete discovery, run, error correction, copy or save, and reset by keyboard and with a screen reader. Verify labels, focus order, visible focus, announced status and no traps. Audit applicable WCAG 2.2 A/AA criteria; check text contrast ≥4.5:1 (large ≥3:1), essential controls ≥3:1, non-color cues and reduced motion. |
| UI2 | M, B | At 320 CSS pixels, desktop widths and 200% text zoom, complete the same task with no clipped controls or page-wide horizontal scrolling. Test touch, system theme changes and manual light/dark choices. No sign-in or onboarding interrupts the primary action. |

## Launch tool fixtures

For large results verify a labeled partial preview (up to 512 line breaks or 32,768 UTF-16 units, without splitting a surrogate pair). Include case expansion at the boundary and formatted text beyond line 512. Check full copy and download, and that editing clears the preview warning. [Latest measurements](../development/DEVELOPMENT.md#production-measurements--chromium) improve result rendering, not source entry.

| ID | Gate · method | Pass condition |
| --- | --- | --- |
| TXT1 | MVP · F | Uppercase `Été 42!` → `ÉTÉ 42!`; lowercase that result → `été 42!`. Preserve line breaks and surrounding spaces. |
| TXT2 | MVP · F | For lines `  a  b  `, a blank line and a tab followed by `c `, output `a  b`, a blank line and `c` separated by LF. A spaces-only input reports an empty result, not a crash. |
| DEV1 | MVP · F, S | Format and compact `{"n":9007199254740993,"n":1e3,"s":"a  b"}`. Check two-space indentation in formatted output and exact original tokens in compact output. Accept `null`. Reject `{"x":}` with a location and no replacement value. Reopen a downloaded `.json` result and compare. |
| DEV2 | Public · F, S | `café` encodes to `Y2Fmw6k=` and decodes back. Reject empty input in either mode and unpaired surrogates on encode. Preserve whitespace and leading U+FEFF in text. Reject `%%%`, `YQ=`, `YR==`, URL-safe characters and whitespace on decode. Reject `/w==` as invalid UTF-8 without substitution. Keep the source for retry; edits, mode changes and failures must clear output and disable export. Verify exact UTF-8 `flavio-base64.txt` bytes including decoded CRLF. |
| DEV3 | Public · F, S | `a+b /é` becomes `a%2Bb%20%2F%C3%A9` and reverses exactly. Encode `!'()*` as `%21%27%28%29%2A`. Decoding `+` keeps `+`; `%252F` becomes `%2F`. Reject empty input, incomplete Unicode, `%ZZ` and `%FF` without losing the source. Edits, direction changes and failure leave no exportable result. Retry and check exact UTF-8 `flavio-url-component.txt` bytes beyond the preview. No navigation or URL fetch occurs. |
| DEV4 | Public · F, B, S | Each Generate action produces one lowercase hexadecimal UUID with group lengths 8-4-4-4-12, third group beginning `4`, fourth beginning `8`, `9`, `a` or `b`. Verify one secure-context `crypto.randomUUID()` call per action, none on entry or reset, and no automatic copy. An insecure context, absent API, exception or invalid return leaves an actionable error, no identifier and disabled exports. Retry successfully. Verify `flavio-uuid.txt` contains only the current identifier. |

## Public release · offline and installation

| ID | Method | Pass condition |
| --- | --- | --- |
| OFF1 | B, M | Start with empty storage online. Interrupt preparation: no ready label. Resume or retry; after confirmed readiness close the app, disable networking and reopen each of the six direct routes. Run its fixture and export locally. Missing resources must not be shown as ready. |
| OFF2 | B, M | On an install-capable browser, follow instructions, check local app icon and open standalone after preparation while offline. On a browser without installation, no dead install prompt blocks ordinary navigation. |
| OFF3 | B, S | Simulate quota denial, evict one tool resource and inspect status on next access. Identify the missing item, keep unaffected tools usable and restore it on retry. Defer an update during editing without data loss. Interrupt an update and reopen the prior cached version; complete the update and verify old Flavio resources are retired. |

## Conditional checks · mandatory whenever triggered

| ID | Method | Pass condition |
| --- | --- | --- |
| JOB1 | F, P, M | With a controllable long job, observe meaningful state changes and no invented percentage. Remove a queued job, cancel a running job and abandon a non-interruptible step. No cancelled output appears, including after a later run; temporary resources are released when processing stops. |
| FILE2 | P, B | Compare small and high-decoded-cost fixtures on mobile and desktop. Warnings precede costly allocation and use the approved device profile. Cancel before starting. A safe above-warning file can proceed; an unsafe operation is refused with a reason. A queue does not load every file at once. |
| ENG1 | B, P | In a clean profile, no optional engine downloads until requested. Distinguish unsupported codec from missing engine. Interrupt, retry, reopen cached operation offline and remove the engine. Status tracks each transition; base tools remain usable. |
| EXT1 | S, M | Inspect traffic before consent and after refusal: no third-party request. Review destination, data, purpose and limits before accepting. Only the declared transfer occurs; a second transfer needs new consent. Block the provider and verify core tools still work. |

## Selected addition checks

CODE1 and MATH1 are selected for the eight-tool preview; the other candidates remain unselected. Automated evidence is recorded in the [current checkpoint](../development/DEVELOPMENT.md#eight-tool-preview--2027-01-02), not a physical-device or manual release sign-off.

| ID | Method | Pass condition |
| --- | --- | --- |
| CODE1 | F, B | Independently scan the downloaded PNG for `Flavio café` and Unicode/line-break payloads; exact text returns. Accept 2,331 UTF-8 bytes and reject 2,332, including multibyte cases, without truncation. Exercise blank/incomplete Unicode, edits/reset, canvas/export denial and fresh offline generation/export. |
| MATH1 | F, B | Convert 1.25 km to 1250 m and 125000 cm, then back. Show units and the exact/no-rounding policy. Invalidate on source, unit and swap changes. Reject ambiguous/nonnumeric/over-limit input, preserve edits, export zero, and reset to km/m defaults. Reopen and export offline. |

## Candidate checks · not launch commitments

| ID | Method | Pass condition if selected |
| --- | --- | --- |
| SAVE1 | B, S | Pin a tool and reopen. History is off initially; enable it, visit tools and inspect records for tool IDs only. Disable and clear history without removing pins. |
| FILE1 | B, S, M | Pick and drop the same valid file; metadata and result agree. A misleading extension does not override detected content. Export a previewed result and compare original bytes before and after. No filename is retained in application storage. |
| BATCH1 | P, B | Queue two valid files, one invalid and one to cancel. Stay within the approved concurrency bound. Both valid outputs download separately. Correct and retry the failed item without rerunning successes. |
| FLOW1 | F, S | Pass a resized image to a compatible converter only after confirmation. An incompatible destination is unavailable. Fail the second operation; the prior result remains exportable until the flow is ended, then both are cleared. |
| DESK1 | B, S, M | Compare launch fixtures with the standalone web build. Launch desktop without a network, deny file access and verify recovery. Confirm native operations are restricted to selected files and permitted actions; the web build works without the wrapper. |
| SEC1 | F, S | Compare a known file with a published SHA-256 test vector. Matching and altered expected digests produce distinct outcomes. Invalid digest length is rejected; no claim of authenticity appears. |
| IMG1 | F, B, P | Resize a 400×200 static image to width 100 with lock on; reopen at 100×50. Check exported bytes match the selected format, both sizes are reported and loss of transparency is disclosed before export. Exercise two supported quality settings. |
| PDF1 | F, S | Merge labeled pages B then A and reopen in that order. Export page 2 alone and see A. Reject out-of-range and unsupported protected inputs without partial results. |
| AUD1 | B, P | Inspect a known-duration clip, select an interval and replay the export. Compare its endpoints with the declared tolerance for that codec pair. Refuse an unsupported pair before processing. |
| VID1 | B, P | Select a labeled frame in a supported test video and reopen the exported image. Verify label and orientation. Unsupported video produces an explanation, not a blank successful image. |
| CODE2 | F, S | Round-trip `FLAVIO-123` through a Code 128 image and read a QR containing a URL. Show the literal value and do not open it. Explain unreadable images. |
| ART1 | F, M | Choose two known colors, apply the copied declaration to a test surface and compare endpoints with the preview. Invalid colors produce a correction message. |

For performance evidence, keep cold and warm measurements separate. Record device class, browser, cache state, network conditions, input bytes and decoded dimensions where relevant. Repeat identical trials and report variation, not a single fastest run. If a measurement is unavailable, name the gap and use an appropriate alternative before declaring the gate met.
