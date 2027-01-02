# Flavio product requirements

**Phase 1 · Accepted product scope.** This is the single PRD. It specifies outcomes, not a technology selection or a claim that Flavio already delivers them.

## Vision and audience

Flavio is a free browser toolbox for finishing everyday digital tasks without opening an account, sending private inputs to a service, or installing a different program for each task. An occasional user should be able to find a task in everyday language. A developer should be able to inspect a transformation before copying it. A person on a phone or intermittent connection should know what will still work offline. Later, creators and document users should be able to process local files without giving up those properties.

The differentiator is the combination of a searchable catalog, predictable input-to-result interaction, visible processing boundaries and honest offline readiness. Favor a few trustworthy operations over a large directory of unfinished tools. Keep it maintainable by one person: one web experience, no required native runtime, no paid tiers or separate processing service.

## Release contract

- **Must Have:** blocks the named gate. MVP requirements carry into public release and later versions. A conditional safeguard is mandatory whenever its optional capability ships.
- **Should Have:** preferred post-launch improvement, not a public release blocker. **Could Have:** long-term option requiring new evidence and a scoped decision before scheduling.
- **Out of Scope:** intentionally excluded; not a backlog promise. A change to these boundaries needs product approval.

| Gate | User outcome | Scope |
| --- | --- | --- |
| MVP · internal evaluation | Find, run, inspect, copy or save and clear a local text operation on desktop and mobile | First three tools in the [catalog](TOOL-CATALOG.md), shared MVP requirements below. No installation or offline readiness claim. |
| Initial public release · cumulative | Use the six baseline tools and two owner-selected additions from a direct link or catalog and revisit the prepared toolbox offline | MVP plus three developer tools, QR generation and metric length conversion, offline setup, installation where supported, cache controls and update recovery. No file import or optional engines required. |
| Post-launch | Repeat common tasks and process selected files locally | Evaluate Should Have items in catalog order. Introduce file handling with the first file tool, not ahead of it. |
| Long term | Handle more specialized media, workflows and native files where justified | Could Have candidates only after compatibility, maintenance, privacy and distribution review. |

A smaller online-only preview is not the initial public release under this proposal. [Product decisions](PRODUCT-DECISIONS.md) records the timing conflict and approval items. No release dates are assumed.

## Must Have · MVP

Each ID below maps to an observable check in [acceptance criteria](ACCEPTANCE-CRITERIA.md). The [catalog](TOOL-CATALOG.md) owns tool-specific requirements. [Workflows](USER-WORKFLOWS.md) describe the paths between them.

| ID | User requirement |
| --- | --- |
| UX1 | Browse the eight [catalog categories](TOOL-CATALOG.md#sidebar-categories), identify categories with no available tools and search locally by name, category or alias, ignoring case and surrounding spaces. Show short descriptions, a resettable no-match state, stable tool links and working browser history. Never publish placeholder tools. |
| UX2 | On one screen show the purpose, processing location, labeled input or generator, relevant settings, primary action, distinct result and reset. Permit editing and rerunning without re-entry. Never present an old result as current after input, option changes or failure. |
| UX3 | Display text literally. Copy only on request, confirm only actual success and offer selectable output if clipboard access fails. Offer a user-initiated, correctly labeled local download with a safe suggested name and matching extension. Clear resets input, settings, result and errors. Do not overwrite source files. |
| UX4 | Explain invalid, empty or unsupported input next to the affected control, preserve editable input and suggest recovery. Never send input elsewhere when a capability is missing. Keep navigation usable after failure. |
| PRIV1 | The web product must run from static resources, without accounts, subscriptions, application backend, database server, remote processing, analytics, tracking, advertising or telemetry. No tool needs an external API. Explain that ordinary host requests may expose request metadata and that browser or OS behavior is separate. |
| PRIV2 | Keep user content, filenames, settings containing content, search terms and results out of URLs, application logs, persistent stores and resource caches. Treat pasted or decoded content as data, not executable markup. Do not read the clipboard automatically. Clear transient content on reset and tool exit. |
| PRIV3 | Disclose any retained local preferences and purpose. Provide clear preferences and clear all Flavio data; later include separate history and engine controls. Confirm destructive clearing, limit it to Flavio and explain its effect on offline access. Never claim to erase files, clipboard contents, browser history or host logs. Core tools must tolerate denied storage. |
| ASSET1 | Ship essential icons and icon libraries, favicon, app icons, fonts and weights, branding, illustrations, styles, scripts, dependencies and tool resources with the app. System fonts are acceptable. No external resource required for first render, processing, installation or normal desktop use. No silent CDN fallback. |
| PERF1 | Load discovery and the selected tool without executing unrelated tools or downloading heavy engines. Defer other tool resources until opened or deliberately prepared offline. Record cold start, first usable tool, repeated use, transferred bytes and main-thread stalls on representative devices. |
| PERF2 | Avoid redundant full input copies and unbounded previews. Keep navigation and cancellation responsive during expensive operations; move blocking computation to a worker when needed. Bound concurrent expensive work, release transient resources on every exit and recover from resource failure without a page reload. |
| WEB1 | Every launch operation must run in a supported browser without desktop installation, extensions or native helpers. Detect missing capabilities before use and distinguish unsupported operations from offline resources. |
| UI1 | Target WCAG 2.2 AA. Support keyboard-only operation, visible unobscured focus, logical order, meaningful headings, accessible names, associated errors and screen-reader status announcements. No pointer-only controls, color-only signals or essential animation. Respect reduced motion. |
| UI2 | Follow the [UI/UX design specification](UI-UX-DESIGN.md). Provide system, light and dark themes with consistent labels, focus states, spacing and action order. Reflow for narrow phones, desktop, zoom and touch. Keep the primary action reachable without onboarding, login or unrelated dialogs. |

## Must Have · initial public release

| ID | User requirement |
| --- | --- |
| OFF1 | First acquisition needs a connection. Explain setup, report progress truthfully and distinguish online status from local readiness. Let users prepare the shell, local assets and all eight selected tools. Mark ready only after required resources are available; support offline reload and direct navigation. |
| OFF2 | Offer PWA installation instructions where supported, with local icons and working standalone launch. Installation must be optional and must not imply resources are cached. Continue in a browser if installation is unavailable. |
| OFF3 | Show available and missing resources, storage information when available, and retry or removal controls. Handle interruption, quota denial and eviction without false readiness. Offer updates without discarding active work; retain a usable version on failed update and retire obsolete resources after successful transition. |

## Later capabilities and mandatory conditions

| ID | Priority and trigger | Requirement |
| --- | --- | --- |
| SAVE1 | Should Have · post-launch | Let people pin tools locally. Recent tools are opt-in, contain only tool identifiers and can be disabled and cleared independently of favorites. |
| FILE1 | Should Have · first file tool | Support a labeled picker and desktop drop with equivalent validation. Show name, type, size and relevant dimensions, check actual content and operation support, preview results and export without changing the original. |
| FILE2 | Must Have when processing files | Assess decoded cost, not just bytes. Give earlier warnings on constrained devices, allow safe continuation or cancel, and refuse only an unsupported or unsafe operation with a reason. Prefer incremental processing when available; do not eagerly read every queued file. |
| JOB1 | Must Have for long or queued work, including launch tools if applicable | Distinguish waiting, preparation, running, finalizing and terminal success, failure or cancellation when relevant. Show numbers only for measurable progress. Allow queued removal and active cancellation where possible. Explain non-interruptible steps, suppress abandoned results and clean up after termination. |
| BATCH1 | Should Have · after reliable single-file use | Queue compatible inputs with bounded concurrency, per-item status, cancellation, retry and individual downloads. One bad file must not invalidate other results. |
| FLOW1 | Could Have · long term | Explicitly pass one compatible result to a chosen next tool locally, preserving the previous result for recovery until the user ends the flow. Do not auto-run or auto-export. |
| ENG1 | Must Have if an optional engine ships | Check actual operation and codec support. Show purpose, download size when known, progress, cache state and removal. Fetch only a required first-party engine on request, never with the shell. Explain unavailable offline operations without blocking other tools. |
| EXT1 | Must Have if an external integration or secondary asset fallback is proposed | No launch integrations. Require documented need, destination, precise data leaving the device, purpose, limitations and affirmative consent before each transfer. Declining must send nothing and leave unrelated local tools available. No essential asset may depend on it. |
| DESK1 | Could Have · long term | Optional Tauri distribution must retain web tool behavior, privacy, accessibility and bundled assets. Add only justified native file access or processing for explicitly selected local files, with narrow permissions, no arbitrary command interface and recoverable denial. Web distribution stays independent. |

## Out of scope

Accounts, cloud history or sync, remote file conversion, advertising, subscriptions, telemetry, mandatory external services and persistent originals by default are excluded. A visual workflow builder, collaboration, desktop-only launch features and guarantees of universal codec support, unlimited file size or permanent offline storage are not part of this plan.

## Evidence before release

Use the [acceptance checks](ACCEPTANCE-CRITERIA.md) for each gate, including triggered conditions. No timing, file size or concurrency value from planning is a device guarantee. Establish reproducible baselines and a support matrix before setting release budgets. Document limitations and defer a candidate rather than silently weakening local processing or output integrity.
