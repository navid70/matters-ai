# ADR-0008: Python Runtime and Developer Toolchain Baseline

- **Status:** Partially superseded by [ADR-0019](ADR-0019-backend-and-sql-server-data-access.md) for Python candidate order and [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md) for the timing and location of qualification. [ADR-0025](ADR-0025-runtime-workers-and-local-development.md) supersedes the mandatory minor-version comparison. The original decision follows.
- **Date:** 2026-12-05
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Engineering and Operations review the executable compatibility baseline before application scaffolding and deployment.
- **Related:** [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0007](ADR-0007-python-fastapi-backend.md), [Open Questions](../../product/open-questions.md) (Q-13), [Toolchain Policy](../../engineering/toolchain.md), [Dependency Management](../../engineering/dependency-management.md).

## Context and Problem Statement

ADR-0007 accepts Python, FastAPI, Pydantic v2, Uvicorn, uv, Ruff, pytest, strict static typing, and OpenAPI-generated TypeScript types. The exact runtime and tooling baseline remains open. The repository currently contains engineering foundations, not an application runtime.

The API and independently runnable Worker hosts share a Python codebase. Cloud-first inference is the initial direction; local model serving remains a future option, not a requirement to couple GPU dependencies to the application runtime. Document parsing, OCR, retrieval, database drivers, provider SDKs, deployment OS, and native dependencies are not yet selected. Windows development and the approved on-premises target must both be supported. Matters' existing dev branch declares TypeScript, Axios, TanStack Query, and Yarn; this is manifest evidence, not proof of installed versions or integration behavior.

Separate decisions that can be made now (Q-13A, a discussion label) from compatibility evidence and version selection (Q-13B). Keep Q-13 as one canonical open-question entry. This ADR complements rather than supersedes ADR-0007.

## Decision Drivers

- Supported CPython lifecycle, ecosystem compatibility, and reproducible builds over newest-version adoption.
- One strict, IDE- and harness-independent static checker, alongside runtime validation and tests.
- Explicit backend/frontend contracts with minimal duplication and no forced replacement of existing frontend networking patterns.
- Minimal dependency overlap, controlled package provenance, and independent repository tooling and application runtime.
- Evidence-based acceptance before scaffolding; no speculative AI dependencies.

## Considered Options

### Python runtime

- **CPython 3.14 (preferred candidate):** supported release line with more time for ecosystem adoption than 3.15; may have a shorter remaining support window. Native wheel availability and actual dependency behavior still require verification.
- **CPython 3.15 (comparison candidate):** newer release line and longer support horizon; potential gaps in native AI/document dependencies and tooling must be assessed rather than assumed. Prefer it if the relevant compatibility evidence and operational review justify it.
- **CPython 3.13 (contingency):** consider only if an essential dependency or deployment constraint rules out both newer candidates; review support horizon and upgrade path. No older runtime or free-threaded build is selected.

### Static type checker

- **Pyright strict (selected):** strong inference and narrowing, standard Python typing, unknown-type diagnostics, and IDE-independent CI. Its Node-based distribution needs an explicit, reproducible development setup; it does not require Node in the Python production runtime.
- **mypy strict:** credible alternative with a dedicated Pydantic plugin and Python-native distribution; plugin configuration and behavior add a tool-specific dimension. Do not run both without demonstrated value.
- Other checkers (including ty) may be reconsidered if maturity, compatibility, or measured workflow benefits warrant it; not part of the baseline.

### TypeScript contract generation

- **openapi-typescript (selected):** generate types from OpenAPI while keeping transport, authentication, error handling, and query conventions in the existing frontend. Types alone do not validate network data at runtime or implement streaming.
- **Orval or Hey API:** richer client/SDK or query generation may reduce boilerplate at scale; introduces generated behavior and integration choices not yet justified.
- **OpenAPI Generator or manual models:** a full multi-language generator is unnecessary for this initial types-only requirement; manual duplication risks contract drift.

## Decision Outcome

Accept Q-13A as follows:

| Concern | Accepted direction |
|---|---|
| Runtime selection policy | Standard CPython (GIL-enabled); 3.14 preferred candidate, 3.15 comparison candidate; 3.13 only a documented contingency |
| Static type checker | Pyright in strict mode |
| API contract | Backend-generated OpenAPI; deterministic generation without production network access |
| Frontend type generation | openapi-typescript, types-first; preserve existing Axios / TanStack Query conventions |
| Python environment | uv, `pyproject.toml`, committed `uv.lock`, project runtime pin in `.python-version` when introduced |
| Quality gates | Locked dependency synchronization, Ruff lint and format checks, strict Pyright, pytest, contract drift checks, and applicable dependency/security checks |

The runtime candidates are not a final Python version selection. Exact CPython minor/patch version, compatible dependency/tool versions, Pyright distribution and invocation, and OpenAPI schema/type artifact ownership and cross-repository delivery remain open for validation.

Use Python type annotations on application and public contracts. Contain untyped third-party interfaces in integration adapters; do not use broad `Any` or ignore directives to defeat the checker. Document narrowly scoped exceptions. Pydantic validation and tests remain mandatory at relevant boundaries; a successful static check does not establish runtime or business correctness.

Use uv as the single Python project manager. Keep the runtime pin, `requires-python`, checker target, lockfile, CI and deployment artifacts consistent. Resolve exact reproducible versions in the lockfile; choose manifest constraints deliberately rather than requiring redundant exact pins for every direct package. Use locked installs that reject an out-of-date lockfile. Preserve existing repository quality gates and keep development-only tools out of the deployed application where appropriate.

Generate the OpenAPI schema deterministically from the application contract, then generate TypeScript types with a pinned generator. Verify contract drift and TypeScript compilation in the relevant CI workflow once the artifacts exist. Do not introduce a parallel HTTP client or generated hooks without a demonstrated need. Cross-repository artifact distribution, versioning, breaking-change policy, SSE event contracts, cancellation, error semantics, and runtime validation require separate contract design and verification.

No application scaffold, dependency installation, runtime CI change, OpenSpec behavior change, or deployment configuration is authorized by this ADR. Database, OCR, document, search, orchestration, model provider, queue, and deployment choices remain open. Do not introduce optional dependencies merely to test hypothetical future features.

## Consequences

### Positive

- Establishes consistent development and API-contract standards before the first scaffold.
- Preserves existing Matters frontend conventions and avoids duplicate client infrastructure.
- Keeps Python selection reversible until relevant dependencies and environments are known.

### Negative / Trade-offs

- Pyright introduces a development-tool distribution choice; strict typing requires disciplined handling of untyped libraries.
- Types-only generation leaves transport and runtime validation to application code.
- Deferring exact pins means the compatibility task remains a prerequisite to scaffolding.

### Risks and Mitigations

- **Native dependency gaps:** compare actual selected dependencies on Windows and the approved deployment OS; avoid assuming a classifier or wheel listing establishes functionality.
- **Lockfile drift / supply chain:** pin runtime and tools, use locked resolution, review provenance, vulnerabilities and licences, and verify reproducible installs.
- **Type suppressions:** isolate external boundaries and review narrowly justified exceptions.
- **Contract drift:** generate from the backend contract, verify deterministic artifacts and frontend compilation, and review breaking changes.
- **Scope creep:** keep unrelated architecture questions open; avoid a second checker, package manager, or generated client absent evidence.

## Security, Privacy, and Data Ownership

The decision changes development standards, not trust boundaries, egress permissions, data ownership, or authorization. Generated contracts must contain no credentials or sensitive example payloads. Compatibility tests use synthetic data and require no production credentials. Package downloads and CI permissions follow existing dependency and security policies. Static typing and OpenAPI schemas do not replace server-side authorization or runtime validation.

## Validation and Revisit Conditions

Q-13B remains open. Before application scaffolding, record a bounded compatibility spike and evidence in the existing toolchain/decision workflow:

1. Identify essential Phase 1 dependencies and serious candidates after relevant knowledge, data, model-access and deployment discovery. Check supported versions, licences, vulnerabilities, provenance, native wheels and system prerequisites for Windows and the actual approved target OS/architecture.
2. Compare standard CPython 3.14 and 3.15 with the relevant dependency set; record exact versions, lock resolution, locked synchronization, installation/import and representative smoke tests. Document any fallback to 3.13 and upgrade plan. Select the final supported runtime only from observed evidence.
3. Validate FastAPI/Pydantic request and response contracts and deterministic OpenAPI generation; verify pinned openapi-typescript output and TypeScript compilation on representative schemas, including errors and streaming event contracts where applicable.
4. Select and pin the Pyright distribution and tooling versions; verify strict checks, Ruff, pytest and locked CI execution without unnecessary suppressions or weakened existing gates.
5. Verify basic timeout/cancellation behavior and relevant API/Worker execution boundaries; preserve the later requirement in ADR-0007 to measure event-loop responsiveness under document-processing workloads.
6. Record exact commands, target environments, results, unresolved gaps and Engineering/Operations review. Do not claim compatibility from metadata alone. Runtime and dependency pins remain unapproved until this evidence is reviewed.

Revisit if essential dependencies cannot be supported safely, a checker or generator cannot express required contracts, tooling creates unacceptable operational burden, or support/security conditions materially change. Record a new ADR for a changed durable decision.

## References

- [Python version status](https://devguide.python.org/versions/)
- [uv project synchronization](https://docs.astral.sh/uv/concepts/projects/sync/)
- [Pyright configuration](https://github.com/microsoft/pyright/blob/main/docs/configuration.md)
- [mypy documentation](https://mypy.readthedocs.io/en/stable/)
- [Pydantic mypy integration](https://docs.pydantic.dev/latest/integrations/mypy/)
- [openapi-typescript documentation](https://openapi-ts.dev/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
