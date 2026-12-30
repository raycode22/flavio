# Implementation roadmap · owner gates

**Phase 6E: internal MVP tools, [DEV2 Base64 text](../development/DEVELOPMENT.md#phase-6c-dev2), [DEV3 URL component](../development/DEVELOPMENT.md#phase-6d-dev3) and [DEV4 UUID generator](../development/DEVELOPMENT.md#phase-6e-dev4) implemented for review.** See [discovery evidence](../development/DEVELOPMENT.md#phase-4-discovery), [TXT1](../development/DEVELOPMENT.md#phase-5-txt1), [TXT2](../development/DEVELOPMENT.md#phase-6a-txt2) and [DEV1 results and limitations](../development/DEVELOPMENT.md#phase-6b-dev1). Manual acceptance remains open. Resource inventory freeze, offline preparation and public gates are pending. No milestone below authorizes code, dependency installation, deployment or publication. The [PRD](../product/PRODUCT-REQUIREMENTS.md) controls release scope. Use [architecture](ARCHITECTURE.md), [technical evidence](TECHNICAL-VALIDATION.md) and [dependency review](DEPENDENCY-AND-LICENSE-REVIEW.md) for decisions, not as substitutes for [acceptance checks](../product/ACCEPTANCE-CRITERIA.md).

## Before implementation

Owner reviews the native-control choice versus Nuxt UI, compatible compiler line, reference devices and provisional budget method. Confirm the static web path and early offline gate. Record explicit Phase 3 authorization separately. Do not infer approval of later packages, public name, license, hosting account or release from foundation approval.

## Dependency order and exits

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
| 9 · Core offline, brought forward | Six working routes and approved worker dependency | Explicit preparation, verified coverage, repair, removal, installation help and safe deferred updates. Reproduce partial install, quota, eviction, offline restart, rollback and two-tab edits. Pass OFF1–3; installation alone never counts. |
| 10 / 12 · Public hardening and release review | Six tools plus verified offline behavior | Repeat device measurements, assistive technology and privacy checks. On separately authorized hosting preview verify MIME, HTTPS, CSP, missing chunks, revalidation, version skew and rollback. Review notices, branding, storage and privacy wording. Confirm all Must Have results and request independent publication approval. |

This deliberately moves the master roadmap's core Phase 9 work before the public release and does not make Phases 7, 8 or 11 launch dependencies. Phase 5 picker/drop work moves to the first file tool. Phase 10 measurements begin with the shell; later optimization follows evidence, not estimates.

## Verification gates

- **Internal:** UX1–4, PRIV1–3, ASSET1, PERF1–2, WEB1, UI1–2, TXT1, TXT2, DEV1 and JOB1 when triggered. Run the [workflows](../product/USER-WORKFLOWS.md) on agreed desktop and physical mobile devices. No placeholder tools. Block on changed JSON tokens, stale output, retained content, unsupported required actions or trapped focus.
- **Public:** repeat the internal gate, plus DEV2–4 and OFF1–3. Exercise all six direct links from closed and reopened offline sessions, including local export. Deny storage and clipboard, evict one chunk, keep unaffected tools usable, retry and verify scoped clearing. Prove no unsolicited network fallback or lost edits on update. Resolve actual supported versions and budgets before evaluation.
- **Evidence:** use functional fixtures in Vitest, production browser journeys in Playwright, request/storage marker checks, repeated device traces and manual screen-reader, keyboard, touch and installation checks. Record exact environment, fixture, expected/actual, variation, unsupported cases and disposition. Skips are not passes. A failed Must Have blocks its gate; narrow scope only by explicit product revision. Preserve the last verified distribution for rollback.

## After launch · separate decisions

Evaluate CODE1, SEC1, MATH1, IMG1 and PDF1 in [catalog](../product/TOOL-CATALOG.md) order. Consider SAVE1 independently. Activate FILE1–2 with the first file operation; assess decoded memory and output fidelity before expanding. BATCH1 requires proven single-item cleanup and bounded resource tests. Phase 7 audio/video (AUD1, VID1) needs named codecs, local distribution and ENG1 checks. Phase 8 FLOW1 needs explicit compatible handoffs. CODE2 and ART1 remain candidates. EXT1 is a separate consent gate, never a workaround for unsupported processing. Phase 11 DESK1 follows web stability, narrow permissions and independent packaging review. No dates or expansion commitments.
