# Product decisions and review items

**Status:** Phase 1 scope accepted. The owner confirmed **Flavio** as the official name; Civit in historical evidence refers to the earlier working name. See the [PRD](PRODUCT-REQUIREMENTS.md) for normative requirements and the [index](../../INDEX.md) for document ownership.

## Current owner direction · 2027-01-02

The owner approved continuing product development, adding tools and applying a Fluent 2-inspired, inclusive UI with locally bundled Fluent icons. Deployment concerns are deferred, and crucial release decisions remain with the owner. CODE1 (QR generation) and MATH1 (metric length conversion) are selected and implemented in the eight-tool preview. This supersedes the earlier recommendation to defer them until after launch; it does not select file, media, PDF, history, desktop or external-integration scope. The baseline six launch tools retain their contracts, and shared privacy, offline and accessibility checks also apply to the two additions. No publication approval or manual acceptance is implied.

## Evidence and established constraints

- Phase 0 and the Phase 1 inspection of `main` at `6ebe8c7` found only the tracked [Flavio overview](../../README.md). It expresses an online, offline and cross-platform toolbox goal. No existing tool behavior, build, technical baseline, license file or migration contract was found.
- The Civit master brief establishes free, browser-first, local processing, no account or application backend, no tracking, locally distributed assets, offline use after preparation and optional desktop support. Hosting metadata and browser-managed storage are not under full application control.
- The Phase 1 request names this product documentation set more specifically than the earlier proposed `docs/PRD.md` layout. Keep a single PRD here. The Phase 0 stack, milestones and numerical targets were recommendations, not approvals or measurements.

## Proposed resolutions for owner review

| Issue | Phase 1 position | Trade-off or risk |
| --- | --- | --- |
| Broad catalog versus a solo-maintained launch | Use the first two Phase 0 tool groups as cumulative internal and public gates. Keep QR, file checksums, images and PDFs post-launch. | Text and developer tasks need no file pipeline or codec downloads. The smaller launch serves fewer creators; do not advertise deferred categories as available. |
| Offline promise versus later PWA milestone | Permit an online internal MVP. Require an explicit offline preparation path for all six tools before the initial public release. Installation is optional. | Moves offline verification earlier than the tentative Phase 0 schedule, without silently caching heavy engines. Approval needed before schedule changes. |
| JSON fidelity versus simpler parsing | Formatting changes only insignificant whitespace. Never silently round numbers or collapse duplicate keys. | A naive parse-and-reserialize approach may change data. If fidelity is not feasible, narrow the approved contract before shipping rather than return altered data. |
| Convenience versus privacy | Keep working data transient. No automatic history, persistent drafts, cloud fallback or cross-tool transfer. Local pins and opt-in tool history can follow launch. | Reloading loses work. Make download, clear and deferred updates visible. Explicit future handoffs end when the user ends the flow. |
| Performance targets versus evidence | Do not adopt Phase 0 byte or timing proposals or the master brief's example file thresholds as hard limits. Use measured budgets by workload and device. | Compressed size alone can miss expensive decoding. Aggressive limits may block safe work; loose limits can exhaust mobile memory. |
| Consistency versus platform differences | Use the same core web operations and accessible controls. Gate optional installation, clipboard and native conveniences by actual capability. | Platform differences require visible alternatives, not a required wrapper or external API. |

## Open decisions and assumptions

| Decision owner or checkpoint | Unresolved item | Working position until resolved |
| --- | --- | --- |
| Owner · before scope sign-off | Accept the three-tool MVP, six-tool public gate, offline timing and fidelity requirements | Planning proposal only. Adding a file tool also activates file safety and resource checks. |
| Owner · before branding or distribution | Product name availability, repository identity, license and rights to distributed assets | Flavio is the official name. No license grant or trademark clearance assumed. |
| Owner with Phase 2 evidence | Supported browsers, minimum versions, mobile reference devices, accessibility test combinations and approved resource budgets | Plan to evaluate Chromium, Firefox and Safari on desktop plus Android and iOS. No version or device is certified. |
| Owner · before release | Static host, update policy and public wording about host requests and storage | No provider selected. Document actual behavior before making privacy or offline claims. |
| Before candidate promotion | Exact media formats, document fidelity, output quality, native permissions and external-service justification | No launch commitment. Unsupported operations must not be outsourced silently. |

## Phase 2 validation backlog — not performed

1. Check maintained releases, runtime requirements, license terms and build compatibility for the proposed Vue, TypeScript, Vite, routing, styling and test stack. Compare standalone component library costs with native controls, including local fonts and icons. No package selection is final.
2. Establish the browser/device matrix. Verify Unicode, JSON token preservation, secure UUID generation, clipboard and download fallbacks and keyboard/screen-reader support. Connect results to the [launch fixtures](ACCEPTANCE-CRITERIA.md).
3. Validate static direct links, cache preparation, offline navigation, installation differences, storage denial and eviction, safe updates and scoped clearing. Inspect production asset origins and content handling against the privacy checks.
4. Measure cold and warm usability, transfer sizes, large-input responsiveness, memory retention, cancellation and bounded processing on representative devices. Propose reproducible budgets, warning profiles and test fixtures; do not turn a planning estimate into a guarantee.
5. Review hosting behavior, MIME types, asset limits and distribution terms. Record feasibility risks for later file, media and desktop work. Defer detailed codec, engine and native integration trials until a specific candidate warrants them.

Approval of Phase 2 authorizes only the agreed validation scope. Implementation, publication and changes to product boundaries remain separate decisions.
