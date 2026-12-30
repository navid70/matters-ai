# ADR-0007: Python and FastAPI for the Matters AI Backend

- **Status:** Partially superseded by [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md) for the timing and location of qualification. The original decision follows.
- **Date:** 2026-12-02
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Engineering and Operations review the concrete runtime and dependency baseline before application scaffolding and production deployment.
- **Related:** [ADR-0004](ADR-0004-independent-ai-backend-boundary.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [Product Brief](../../product/product-brief.md), [Open Questions](../../product/open-questions.md) (Q-13).

## Context and Problem Statement

Matters AI requires an independent backend for an enterprise product whose initial experience is user-facing Agentic RAG and a governed Knowledge Hub, followed by controlled ServiceDesk Plus actions across agreed active ticketing portals. Its longer-term direction includes document intelligence, integrations, evaluation, and additional agent-enabled workflows.

The backend boundary is independent of DEEP (ADR-0004). Its internal structure is a Modular Monolith with independently runnable API and Worker hosts from one codebase (ADR-0005). Enterprise identity and delegated authorization follow ADR-0006. The Matters frontend remains TypeScript-based; the AI backend does not need to share its language.

The workload combines I/O-bound API and provider calls with document parsing, OCR, indexing, evaluation, and other background work that may be CPU- or memory-intensive. Initial model inference is cloud-first; local inference is a future option and is not a reason to couple model serving to the application runtime. Deployment remains on-premises within approved company infrastructure, but the operating system, container topology, and production hosting design are not selected here.

The decision must balance AI/document ecosystem maturity, maintainability, security, explicit module boundaries, worker execution, team capability, and long-term cost. The AI Engineering Knowledge Base advises choosing runtime separately from model inference (SYS-002), selecting execution mechanisms from workflow constraints (SYS-004), preferring portable on-prem equivalents where appropriate (SYS-005), and avoiding speculative frameworks or agent hierarchies (SYS-001). The UnderCover course repository's FastAPI pilot is an example, not a stack mandate; this decision is based on Matters AI's requirements and does not copy its complete technology stack.

## Decision Drivers

- Strong ecosystem for RAG, document processing, OCR, model evaluation, and future local-model integration.
- Clear HTTP API contracts and reliable streaming for the existing TypeScript frontend.
- Support for a Modular Monolith with separately runnable API and Worker hosts.
- Explicit typing, validation, testing, dependency reproducibility, and architecture enforcement.
- Compatibility with approved on-premises deployment and Windows-based developer workflows.
- Avoidance of an unnecessary second backend runtime or cross-language service boundary in the first phase.
- Maintainability by human engineers and harness-agnostic coding agents.

## Considered Options

### Option 1 — Python + FastAPI (selected)

- **Advantages:** Direct access to the broad Python AI, ML, document-processing, OCR, retrieval, and evaluation ecosystem; lightweight ASGI API framework; strong runtime schema validation with Pydantic; one language for API and background workers.
- **Disadvantages:** Requires stronger project-level architecture and static typing discipline than a convention-heavy framework may enforce by default; Python ecosystem and native dependencies need compatibility and supply-chain review; additional learning investment for the current frontend-focused owner.
- **Operational and security implications:** I/O-bound work can use async APIs; CPU-heavy or blocking document work must not block the API event loop and belongs in isolated worker execution. Python itself does not provide authorization or tenant isolation; those remain application and integration responsibilities.

### Option 2 — TypeScript + NestJS

- **Advantages:** Strong fit with the existing frontend language and the Product Owner's current expertise; structured modules, dependency injection, guards, interceptors, and a mature application architecture; simpler sharing of language-level conventions across frontend and backend.
- **Disadvantages:** Less direct ecosystem coverage for parts of document intelligence, OCR, ML, and local inference; specialized Python processing may introduce a second runtime later anyway.
- **Operational and security implications:** A strong alternative for API-heavy products, but choosing it here risks making AI/document workloads cross-runtime integrations before there is a demonstrated need.

### Option 3 — C# + ASP.NET Core

- **Advantages:** Mature enterprise runtime, strong typing, performance, dependency injection, authentication/authorization primitives, and background service support; established organizational familiarity through DEEP and the Microsoft ecosystem.
- **Disadvantages:** Sharing a language with DEEP is not a requirement because the AI backend is an independently governed service boundary; some AI and document workflows may still require Python integration.
- **Operational and security implications:** A credible enterprise option, but not the best fit for the product's AI/document-processing center of gravity under the current team and delivery constraints.

### Other framework consideration — Django

Django is not selected over FastAPI for this product because the current architecture already has an existing frontend and enterprise identity authority, while the backend's primary role is an API, AI orchestration boundary, integration layer, and worker host rather than a Django full-stack application or Django-admin-centered product. This is a product-fit decision, not a general judgment that Django is unsuitable for AI systems.

## Decision Outcome

Adopt **Python as the primary implementation language and FastAPI as the HTTP API framework** for the independent Matters AI backend.

The accepted baseline direction is:

| Concern | Decision |
|---|---|
| Backend language | Python |
| HTTP application framework | FastAPI |
| Runtime data validation and API schemas | Pydantic v2 |
| ASGI server | Uvicorn |
| Python project and dependency management | uv |
| Project metadata and tool configuration | `pyproject.toml` |
| Dependency lock | `uv.lock` |
| Linting and formatting | Ruff |
| Automated test framework | pytest |
| Static type safety | Strict static type checking is mandatory; exact checker remains open |
| Frontend API types | Generate from the backend's OpenAPI contract; exact generator remains open |

These are technology choices, not a claim that an application scaffold or dependencies have already been created. Exact compatible stable releases and lockfile contents must be established during the runtime-baseline task.

### Application and execution boundaries

1. The API Host and Worker Host use Python and the same application codebase, in accordance with ADR-0005. They remain independently runnable processes; this does not authorize a microservice split.
2. FastAPI is the HTTP API framework for the API Host. Uvicorn is the initial ASGI server baseline, subject to deployment compatibility and operational validation.
3. Pydantic v2 is the baseline for runtime validation at API, integration, configuration, and other trust boundaries. Do not confuse runtime validation with static type checking.
4. Use Python type annotations throughout application code and enforce static type checking in CI. Pyright versus mypy is not selected by this ADR; choose one before the first application scaffold, configure it consistently, and avoid running multiple overlapping checkers without a demonstrated need.
5. uv is the single Python project, environment, and dependency manager. Use `pyproject.toml` for project metadata and tool configuration and commit the canonical `uv.lock` once dependencies are introduced. Do not maintain competing pip/Poetry/uv lockfiles for the same workspace.
6. Ruff is the default linter and formatter. pytest is the default test framework. Async, integration, contract, and architecture tests must be added where the relevant behavior and boundaries are introduced.
7. FastAPI's OpenAPI document is the API contract source for frontend integration. Generate TypeScript types or clients from that contract rather than manually maintaining duplicate request/response models. The generator and regeneration workflow are implementation choices to validate during scaffolding.
8. CPU-bound, blocking, memory-intensive, and long-running document processing must not execute on the interactive API event loop. Place it behind explicit worker/job contracts and independently runnable worker processes. The job broker, queue, persistence, and task library are not selected.
9. Use async for genuinely I/O-bound operations where supported by the dependency. Do not make every function asynchronous by default, and do not assume that an async wrapper makes CPU-bound or blocking native code non-blocking.
10. Enforce the accepted module boundaries, public contracts, dependency direction, identity and authorization checks, data ownership, and tool restrictions regardless of framework. FastAPI routers must not become the location for domain logic.

### Runtime version and compatibility policy

- Do not automatically select the newest Python major release merely because it is stable. Select a supported bug-fix release after checking compatibility of FastAPI, Pydantic, OCR/document libraries, database drivers, model SDKs, and any native wheels needed by the target deployment.
- As of this ADR, Python 3.14 and 3.15 are in bug-fix support. FastAPI release notes report Python 3.15 support and a Pydantic 2.14.3 update in the 0.162.3 release line. This does not establish that every intended AI, OCR, and document dependency supports Python 3.15 on the target operating system.
- Keep exact Python, FastAPI, Pydantic, Uvicorn, uv, Ruff, pytest, and type-checker versions in the runtime/toolchain baseline after compatibility verification. Pin and lock the selected dependencies; do not use floating `latest` versions in reproducible CI or deployment.
- Validate local developer support on Windows and deployment support on the actual approved on-premises operating system. The production OS and container strategy remain outside this ADR.

## Consequences

### Positive

- Aligns the primary backend runtime with the AI, retrieval, document, OCR, and evaluation ecosystem.
- Keeps API and worker execution in one language and codebase while preserving separate process lifecycles.
- Retains a clear OpenAPI contract for the TypeScript frontend.
- Preserves the ability to use cloud model APIs initially and add an approved local inference endpoint later without changing the application language.
- Avoids introducing a Python sidecar solely for document/AI workloads at the start of a TypeScript or .NET backend.

### Negative / Trade-offs

- The Product Owner and other TypeScript-focused engineers must invest in Python, async execution, packaging, debugging, and runtime operations.
- Python's dynamic nature requires deliberate type-checking, validation, module-boundary enforcement, and tests.
- Native AI/document dependencies may complicate Windows development and on-premises packaging; compatibility must be proven rather than assumed.
- The frontend and backend remain different languages, so API contracts and generated types must be kept synchronized.

### Risks and Mitigations

- **Uncontrolled modularity or dependency direction:** define module ownership and public contracts; enforce dependency rules with tests before the codebase grows.
- **Runtime type errors:** use type annotations, strict static analysis, Pydantic at untrusted boundaries, and focused tests.
- **Blocking the API event loop:** isolate CPU-bound and blocking work in worker processes or appropriate execution pools; measure event-loop lag and request latency.
- **Dependency or supply-chain risk:** pin dependencies, review provenance/licences/security advisories, scan dependencies, and upgrade with compatibility tests.
- **Version incompatibility in OCR/ML packages:** maintain a tested runtime compatibility matrix for the actual operating systems and deployment artifacts.
- **Inconsistent frontend contracts:** treat OpenAPI as the contract source and validate generated TypeScript artifacts in CI.
- **Overengineering the AI stack:** do not add orchestration, queue, vector, model gateway, ORM, or policy products merely because Python makes them available; require a separate evidence-based decision.

## Explicitly Not Decided

This ADR does not select:

- Exact Python patch/minor version or the final dependency versions.
- Static type checker (Pyright or mypy).
- OpenAPI TypeScript generator.
- Database, ORM, migration tool, vector store, search engine, or cache.
- Queue, broker, scheduler, worker framework, or durable workflow engine.
- Agent framework or orchestration library (including LangGraph or PydanticAI).
- MCP, Dify, model gateway, provider routing, Metis configuration, or local inference runtime.
- Container platform, production operating system, deployment topology, or infrastructure sizing.
- Separate microservices or independently versioned modules.

Each of these remains subject to discovery and, where it creates a durable architecture constraint, a separate ADR.

## Validation and Revisit Conditions

Before application scaffolding:

1. Produce a compatibility matrix for supported Python versions and the required stable releases of FastAPI, Pydantic, Uvicorn, document parsing, OCR, model SDK, database drivers, and test/type-check tooling.
2. Verify installation and import/build behavior on the developer's Windows environment and the actual target on-premises operating system; test native wheels and any system-level dependencies.
3. Select one static type checker and configure a strict, documented baseline.
4. Verify OpenAPI generation and TypeScript type/client generation with a representative API contract.
5. Establish deterministic uv lock/sync behavior in CI, test execution, lint/format, static typing, and dependency/security checks.
6. Add representative API/worker integration tests and measure event-loop responsiveness when document-processing workloads are active.
7. Confirm operational ownership, monitoring, backup/recovery, deployment and rollback responsibilities before production rollout.

Revisit this decision if measured evidence shows that Python creates an unacceptable operational burden, required AI/document libraries cannot be supported safely, another runtime materially reduces total cost or improves reliability, or the long-term ownership/team model changes substantially. Any change must be recorded in a new ADR; do not silently rewrite this accepted decision.

## References

- [Python version status](https://devguide.python.org/versions/)
- [Python release versions](https://www.python.org/doc/versions/)
- [FastAPI release notes](https://fastapi.tiangolo.com/release-notes/)
- [Pydantic documentation](https://docs.pydantic.dev/latest/)
- [Uvicorn documentation](https://www.uvicorn.org/)
- [uv documentation](https://docs.astral.sh/uv/)
- [Ruff documentation](https://docs.astral.sh/ruff/)
- [pytest documentation](https://docs.pytest.org/en/stable/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
