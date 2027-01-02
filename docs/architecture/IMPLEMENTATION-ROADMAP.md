# Implementation roadmap · owner gates

## Current direction · eight-tool preview

The owner's later approval selected CODE1, MATH1 and a Fluent-inspired UI refresh, with deployment deferred. The [current checkpoint](../development/DEVELOPMENT.md#eight-tool-preview--2027-01-02) covers eight implemented tools, responsive category controls, local icons and offline resources. The earlier Phase 7–8 proposals below are historical and no longer prohibit these approved additions. Shared acceptance requirements now cover all eight selected tools. No file/media/PDF/desktop work or publication is implied.

Next: retain the working preview, collect physical-device/accessibility and reference-workload evidence, then address measured issues. Hosting, rights, deployment and release approval remain owner gates rather than reasons to invent additional features. Earlier route byte counts and browser results describe their named builds; use the current inventory after UI or dependency changes.

## Historical Phase 7 · Post-MVP review, not release approval

[Checkpoint evidence](../development/DEVELOPMENT.md#phase-7-review) confirmed six working tools. Neither manual acceptance nor offline readiness followed from implementation. Scope recommendations in this historical review are superseded only by the current owner direction above.

## Implemented through Phase 6E

The following rows record implementation order and intended checks, not a claim that all exits passed. See [development evidence](../development/DEVELOPMENT.md) and the [acceptance criteria](../product/ACCEPTANCE-CRITERIA.md).

## Phase 8A · investigation result

The six-tool acceptance and responsiveness investigation is complete as an evidence-gathering phase. `npm run lint`, `npm test` (**128/128**), `npm run build`, and the isolated production Chromium suite (**34/34**) passed. Chromium **161.0.8219.4** was available; configured Firefox **162.0.1** and WebKit **27.2** executables were unavailable, so cross-engine, real Safari and physical-device evidence remains open.

Synthetic 100 kB fixtures showed short-input next-frame timings around **16–17 ms**, but 12,500-line source updates reached a later observed frame in approximately **1.4–6.3 s** and action-to-frame timings were approximately **1.05–2.06 s**. Listener and synchronous action timings were much shorter. A bare-textarea comparison showed a similar delayed second frame (**about 1.95 s** versus **about 2.06 s** in the application), making browser/native textarea rendering or deferred layout/paint a substantial hypothesis without proving a root cause. No source, scheduling, worker or preview change was made; these measurements are not a resolution claim.

The production inventory found a **106,050-byte** raw entry JS file, **11,891-byte** raw entry CSS, independent tool chunks from **966 to 2,636 bytes**, shared text resources of **3,911 / 526 bytes**, and a **2,812-byte** JSON worker. No service worker, manifest, fonts or remote processing resources were observed. This is an inventory, not offline-readiness evidence. Aborting a TXT1 lazy chunk reached the accessible **Reload the catalog** fallback and restored `/`; same-route retry, input preservation and deployment recovery remain unverified.

### Phase 8B · TXT1/TXT2 remediation result

The remediation investigation reproduced the long-input observations without changing application behavior. Source listeners remained approximately **0–0.2 ms** and action-to-microtask work approximately **5–10 ms**, while later-frame delays remained approximately **1.4–6.3 s** after source update and **1.0–2.1 s** after action for the synthetic 100 kB / 12,500-line fixture. Chromium traces and a bare-textarea comparison support deferred native textarea style/layout/paint as the leading hypothesis, but do not prove it. Style variants did not produce a reliable improvement, and read-only mode is not an acceptable editing fix. No worker, scheduler, input limit, truncation or production CSS change was made. **PERF2 remains open.**

### Prioritized recommendations

1. **P0 — acceptance evidence:** agree reference devices and workload budgets, then close the manual matrix for visual/zoom, keyboard/focus, screen reader, native clipboard/downloads, Firefox/WebKit or real Safari, physical Android/iOS, hosting and rollback/recovery. Keep the public gate open until evidence is recorded.
2. **P0 — responsiveness diagnosis:** measure physical typing and native paste on reference devices with paint/compositor traces that separate CPU work from browser rendering. Only implement a behavior-preserving correction after repeatable evidence identifies a production bottleneck.
3. **P1 — recovery verification:** test same-route lazy-chunk retry, Back/Forward, refresh, entry-resource failure and in-memory input preservation on the intended host. Keep the existing reload fallback unless a measured gap requires a minimal correction.
4. **P1 — resource/offline preparation:** map transitive resources and cache behavior on a release candidate before any service-worker work. If offline support remains in scope, design its update, interruption, quota, eviction and rollback behavior from this inventory.
5. **P2 — release operations:** reconcile dependency/licensing evidence and rehearse deployment, cache revalidation and rollback on authorized staging.

## Proposed next milestone · awaiting owner approval

Continue with **six-tool acceptance and responsiveness remediation**, not a seventh tool: first close the P0 evidence and reproduce the long-input delay on reference devices, then make only measured recovery or responsiveness changes. After acceptance, the next infrastructure milestone is offline preparation and update recovery if the owner retains offline scope. QR generation remains the first post-launch feature candidate only after the release gate; checksums and unit conversion remain alternatives, not parallel commitments.

| Milestone | Depends on | Smallest useful outcome and exit evidence |
| --- | --- | --- |
| 3 · Foundation | Owner approval | Verify supported Node LTS and current peers, license and script policy. Establish npm reproducibility, strict typecheck, build, lint, focused unit and browser smoke tests. Navigable responsive shell, real local assets, tokens, focus and theme controls. Check direct reload, no remote dependencies, preference denial and scoped clearing. Record initial transfer and cold/warm shell timings. No PWA or unused engine packages. |
| 4 · Discovery | Navigable shell | Single typed catalog and lazy routes, local alias search, category browsing, empty result recovery and Back behavior. Exercise UX1 with test metadata; expose only working tools. Inspect network for unrelated chunks and search markers. No pins/history. |
| 5 · Processing slice | Tool route and view | Exercise TXT1 end to end first: validation, result invalidation, literal display, selection, copy denial, UTF-8 download, reset and exit. Extract repeated UI only when TXT2 needs it. Confirm UX2–4 and PRIV2 before extending. File handling is dormant. |
| 6A · Text formatter | Working text slice | TXT2 shares the text controls with TXT1. Verify exact line preservation, empty output and recovery. |
| 6B · Internal MVP | Shared text controls | DEV1 uses forward assembly in a dedicated worker. Validate exact tokens, errors, duplicate keys, depth, export and JOB1 cancellation, failure and retry. Pass all MVP checks below on the agreed matrix. No offline claim. |
| 6C · DEV2 | Shared text controls | Base64 text implemented locally. Verify canonical padding, strict UTF-8, whitespace preservation, recovery and full exports. MVP sign-off remains separate. |
| 6D · DEV3 | Shared text controls | URL component implemented locally. Verify UTF-8 escapes, literal plus, invalid input recovery, inert output and full exports. |
| 6E · DEV4 | Shared result controls | UUID generator implemented locally. Verify deliberate secure v4 generation, invalid and unavailable results, retry, reset and exports. Automated regression checks cover six tools; manual acceptance and the MVP gate remain separate. |

## Public release blockers

Use the [workflows](../product/USER-WORKFLOWS.md) and [acceptance checks](../product/ACCEPTANCE-CRITERIA.md) on an agreed supported matrix. The Phase 7–8B proposals above predate the [offline implementation](../development/DEVELOPMENT.md#phase-8c--offline-distribution). Current [automated results](../../PROGRESS.md) are not acceptance. Every internal Must Have carries forward. Record build, environment, fixture, expected and actual outcome, variance and disposition; skipped checks stay open.

| Gate | Current evidence and gap | Evidence needed to close |
| --- | --- | --- |
| Internal and public · UX1–4, UI1–2, WEB1, TXT1–2, DEV1; public adds DEV2–4 | Six working routes; automation covers navigation, focus, export and simulated clipboard failure. No manual sign-off. | Review visual hierarchy, themes, motion, reflow at browser zoom, keyboard order, screen-reader announcements, touch, native clipboard grants/denials and actual saved files. Include real Safari and physical Android and iOS; WebKit automation is not a substitute. Keep unsupported capabilities recoverable. |
| Internal and public · PERF1–2, JOB1 | Independent lazy views, cancellable JSON worker, bounded previews with full exports and [navigation recovery](../../src/main.ts). The [short-line probe](../development/DEVELOPMENT.md#production-measurements--chromium) still shows source-entry stalls at 100 kB. | Agree budgets; measure cold/warm loads, actual transfers, stalls, memory, cancellation and cleanup on reference devices. Address source delays and confirm lazy-load recovery on staging. |
| Internal and public · PRIV1–3, ASSET1 | Sampled markers stayed local, static assets are local and the app saves only theme overrides. Preview headers and browser doubles do not verify the deployed product. | Repeat request, URL, logging, clipboard, storage-denial and scoped clearing checks on the candidate host and after offline setup. Cache only app resources. Check disclosures, no third-party requests and no publication of Upcoming tools. |
| Public · OFF1–3 | [Chromium, Firefox and WebKit](../development/DEVELOPMENT.md#three-engine-production-verification) verify explicit setup, all six offline routes and exports, local manifest/icons, repair, scoped clearing and deferred multi-tab updates. | Repeat on supported devices. Confirm installation and standalone launch where supported, interruption, actual storage pressure, eviction, targeted repair/removal and unaffected tools. Defer updates around edits in two tabs; retain a working version on failure. |
| Publication · distribution and operations | Locked build and emitted notices verified; production hosting, distribution rights and rollback not signed off. | Reconcile the final lockfile and notices with the [dependency review](DEPENDENCY-AND-LICENSE-REVIEW.md), disposition the [tooling risk](../development/NPM-AUDIT.md), confirm app license and branding. On authorized staging verify HTTPS, headers including CSP, MIME, direct-link fallback versus missing assets, cache revalidation and mixed versions. Rehearse rollback to a retained distribution with compatible caches and repeat smoke tests. Require owner approval. |

The tooling finding needs a documented decision, not an assumption of runtime exposure. Optional installation on unsupported platforms, a new tool, desktop packaging and cosmetic deduplication do not block release. A failed required check does; changing scope requires product approval.

## Proposed sequence · awaiting approval

1. **Six-tool acceptance and resource inventory first.** Agree devices and budgets; investigate the measured responsiveness and recovery gaps before freezing assets. Recheck the [production route inventory](../development/DEVELOPMENT.md#production-route-inventory) against the final build, separating the JSON compute worker from offline infrastructure. No seventh tool addresses these blockers.
2. **Offline preparation and update recovery.** Complete device verification of OFF1–3. Confirm optional installation separately from offline readiness. Rebuild the inventory on distribution changes.
3. **Release rehearsal.** Review rights and hosting in parallel with acceptance; validate the integrated build on authorized staging, repeat the full matrix and rehearse recovery before requesting a separate publication decision.
4. **After launch**, evaluate CODE1 first, then SEC1, MATH1, IMG1 and PDF1 in [catalog order](../product/TOOL-CATALOG.md). These are evaluation priorities, not mandatory serial dependencies. Add BATCH1 only for a proven operation.

## Post-launch candidates

Relative costs are architectural estimates, not measured demand, dependency selections or deadlines. Each candidate needs an independent lazy entry, local assets, offline coverage and accessible errors. Compare actual added bytes and support costs before adoption.

| Candidate and value | Browser fit, offline cost and dependencies | Privacy, accessibility and maintenance |
| --- | --- | --- |
| CODE1 · QR generation for moving text between devices | Medium. Reuse text entry; canvas can render, not encode QR. Evaluate a maintained local encoder, its license and lazy bytes; no file import needed. | Keep payload inert; offer readable text alongside the image and a labeled download. Verify capacity, contrast and scans on real devices. |
| SEC1 · compare a download with a known SHA-256 digest | Medium. Native Web Crypto supports local whole-buffer digesting, not streaming. First file tool activates FILE1–2; measure memory before considering extra code. | Keep names and bytes transient. Provide keyboard picker and textual match/mismatch, not a safety or authorship verdict. Test limits and cancellation. |
| MATH1 · everyday metric length conversion | Low. Native arithmetic and formatting, minimal offline payload, independent of file work. Agree catalog placement before changing the seven filters. | Label units and announce rounding; test decimal conventions and precision. Low maintenance but narrower than general cross-device sharing. |
| IMG1 · resize or convert a static image | High. FILE1–2 plus browser decoding and canvas export; native-first keeps offline cost down but format support varies. | Show dimensions, byte counts and loss warnings in text. Check orientation, metadata, transparency, decoded memory and actual output type across devices. |
| PDF1 · merge or extract pages locally | High. Reuse file safeguards, not image codecs. Browser viewing does not supply editing; assess a separately cached library, notices, fidelity and memory. | Keep documents private, reject unsupported protection, allow keyboard ordering and announce page errors. Ongoing compatibility and library review. |
| BATCH1 · repeat a validated operation | High, cross-cutting. Requires reliable single-item cleanup, JOB1 and bounded scheduling, not another engine. Reuse prepared resources; no eager file reads. | Avoid retained queues. Provide per-item status, failure isolation and cancellation. Test partial results, cleanup and peak memory for each operation. |

**First post-launch choice: QR**, conditional on reliable scanning and acceptable encoder cost. It adds a distinct cross-device use case without first building a file pipeline. Checksums are the better first file slice; unit conversion can proceed independently if the encoder review fails. Reassess with user evidence rather than assuming demand.

Earlier master-plan numbers are historical: Phase 7 here means review, not audio/video. Core offline (formerly 9) precedes public hardening and release (10/12). SAVE1 remains independent. AUD1/VID1 need codec and ENG1 review; FLOW1 (formerly 8) needs compatible handoffs. CODE2, ART1 and DESK1 (formerly 11) remain deferred; desktop requires stable web behavior and packaging review. EXT1 requires separate consent.
