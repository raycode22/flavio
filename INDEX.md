# Flavio project index

Phase 1 defines the accepted scope. Phase 2 records validation and architecture decisions. The [repository overview](README.md) explains how to run the discovery preview.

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

[Implementation and verification](docs/development/DEVELOPMENT.md#phase-4-discovery) · Local search, category filtering, recovery and lazy information routes are implemented for six upcoming entries. No working tools ship. See the [UX1 preview checks](docs/product/ACCEPTANCE-CRITERIA.md) and [roadmap](docs/architecture/IMPLEMENTATION-ROADMAP.md). Phase 5 (TXT1) requires separate approval. No deployment or release is authorized.
