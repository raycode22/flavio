# Flavio project index

Phase 1 defines the accepted scope. Phase 2 records validation and architecture decisions. The [repository overview](README.md) explains how to run the development preview.

## Current checkpoint · eight-tool development preview

The owner approved QR generation, metric length conversion and a Fluent-inspired UI refresh before publication. The [current development evidence](docs/development/DEVELOPMENT.md#eight-tool-preview--2027-01-02) and [delivery ledger](PROGRESS.md) supersede six-tool scope and next-step statements in the historical phases below. Eight tools are implemented; deployment, physical-device acceptance and release approval remain separate. File, media, PDF, history and desktop capabilities are still unselected.

| Start here | Authoritative for |
| --- | --- |
| [Product requirements](docs/product/PRODUCT-REQUIREMENTS.md) | Users, release gates, priorities, shared product constraints |
| [UI/UX design specification](docs/product/UI-UX-DESIGN.md) | Interaction, navigation, visual tokens, responsive behavior, motion and accessibility review |
| [Tool catalog](docs/product/TOOL-CATALOG.md) | Tool scope, inputs, results, limitations and candidate order |
| [User workflows](docs/product/USER-WORKFLOWS.md) | End-to-end journeys, alternatives and recovery |
| [Acceptance criteria](docs/product/ACCEPTANCE-CRITERIA.md) | Observable checks, verification methods and evidence required for release |
| [Product decisions](docs/product/PRODUCT-DECISIONS.md) | Established constraints, proposals, open decisions and Phase 2 questions |

For a change, follow the requirement or tool ID to its acceptance check. Update the owning document, affected journeys and checks together. A candidate is not a commitment. The Phase 1 decision log records the original validation questions. Use the Phase 2 evidence below for their current status.

## Phase 2 · Architecture and technical validation

| Document | Authoritative for |
| --- | --- |
| [Architecture](docs/architecture/ARCHITECTURE.md) | Proposed stack, module boundaries, local processing, privacy and offline lifecycle |
| [Technical validation](docs/architecture/TECHNICAL-VALIDATION.md) | Reproduction conditions, measurements, failures and unverified platform gates |
| [Dependency and license review](docs/architecture/DEPENDENCY-AND-LICENSE-REVIEW.md) | Tested versions, maintenance, license evidence and adoption conditions |
| [Implementation roadmap](docs/architecture/IMPLEMENTATION-ROADMAP.md) | Sequence, dependencies, acceptance gates and deferred capabilities |

## Phase 3 · Foundation

[Development guide](docs/development/DEVELOPMENT.md) · Setup, verified dependencies, build and test results, measurements and outstanding gates. [Phase 3.1 verification](docs/development/DEVELOPMENT.md#phase-31-verification) separates the Phase 3.1 browser and performance evidence from the original baseline; see the [isolated npm audit](docs/development/NPM-AUDIT.md) for the open tooling risk.

## Phase 4 · Discovery

[Discovery evidence](docs/development/DEVELOPMENT.md#phase-4-discovery) · Local search, categories, recovery and lazy information routes were verified with six Upcoming entries before TXT1. The [expanded sidebar](docs/product/TOOL-CATALOG.md#sidebar-categories) now has two populated and five empty categories. See [verification](docs/development/DEVELOPMENT.md#sidebar-category-expansion).

## Phase 8C · Current development preview

[Delivery ledger](PROGRESS.md) · [Offline setup and verification](docs/development/DEVELOPMENT.md#phase-8c--offline-distribution) · [Release blockers](docs/architecture/IMPLEMENTATION-ROADMAP.md#public-release-blockers). The earlier phase reports below describe their checkpoints, not the current distribution.

## Phase 7 · Post-MVP review

**Six working tools, not a release sign-off.** The internal MVP scope is [Case converter](docs/development/DEVELOPMENT.md#phase-5-txt1), [Text formatter](docs/development/DEVELOPMENT.md#phase-6a-txt2) and [JSON Formatter and Validator](docs/development/DEVELOPMENT.md#phase-6b-dev1). The three additional public-scope tools are also implemented: [Base64 text](docs/development/DEVELOPMENT.md#phase-6c-dev2), [URL component](docs/development/DEVELOPMENT.md#phase-6d-dev3) and [UUID generator](docs/development/DEVELOPMENT.md#phase-6e-dev4).

Start with the [checkpoint evidence and performance finding](docs/development/DEVELOPMENT.md#phase-7-review), [public release blockers](docs/architecture/IMPLEMENTATION-ROADMAP.md#public-release-blockers) and [post-launch comparison](docs/architecture/IMPLEMENTATION-ROADMAP.md#post-launch-candidates). The recommended next step is six-tool acceptance and resource inventory before offline implementation. No new milestone, deployment or publication is authorized.

## Phase 8A · six-tool acceptance investigation

The [responsiveness and resource investigation](docs/development/DEVELOPMENT.md#phase-8a-six-tool-acceptance-and-responsiveness-investigation) recorded multi-second long-input frame delays, isolated the browser/native textarea hypothesis without claiming a root cause, inventoried emitted resources, and reproduced lazy-route reload recovery. The [acceptance matrix](docs/product/ACCEPTANCE-CRITERIA.md#phase-8a-six-tool-acceptance-preparation) separates automated Chromium evidence from outstanding manual release gates. The [Phase 8B remediation evidence](docs/development/DEVELOPMENT.md#phase-8b-txt1txt2-responsiveness-remediation) reproduced the delay without a justified production change; PERF2 remains open. The [roadmap](docs/architecture/IMPLEMENTATION-ROADMAP.md#phase-8b-txt1txt2-remediation-result) prioritizes reference-device traces and acceptance evidence before offline work or another tool.
