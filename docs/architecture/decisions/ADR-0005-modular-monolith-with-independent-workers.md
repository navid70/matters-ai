# ADR-0005: Adopt a Modular Monolith with Independently Runnable Workers

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Detailed runtime, deployment, and operational design remains subject to engineering and operations review.
- **Related:** ADR-0004; Q-02; Architecture Overview

## Context and Problem Statement

ADR-0004 established Matters AI as an independent backend boundary from DEEP. Q-02 asked how the internals of that backend should be structured. Matters AI is expected to grow across user-facing Agentic RAG, Knowledge Hub, enterprise integrations, and future agent capabilities. It needs clear module ownership and the ability to isolate background workloads without taking on the operational and distributed-systems cost of microservices before there is evidence for them.

The architecture must also support long-running and resource-intensive work such as document processing, indexing, synchronization, and evaluation without requiring those workloads to execute inside the interactive API process.

## Decision Drivers

- Strong module boundaries and maintainable ownership within a growing codebase.
- Independently runnable and scalable API and background worker processes.
- Shared application logic and contracts without duplicated implementations.
- Low initial operational and deployment complexity.
- A credible path to extract selected capabilities later when evidence justifies it.
- No premature commitment to a programming language, framework, database, broker, or deployment platform.

## Considered Options

### Option 1 — Modular Monolith with separate API and Worker hosts

- **Advantages:** one codebase and coordinated release lifecycle; explicit module boundaries; shared application logic; API and worker processes can run and scale independently; lower initial operational complexity than distributed services.
- **Disadvantages:** modules initially share a codebase and release lifecycle; module isolation depends on enforced boundaries and engineering discipline; independent scaling is limited to process/host boundaries rather than arbitrary module-level scaling.
- **Operational and security implications:** background execution needs explicit job contracts, idempotency, retry and failure handling, observability, and authorization revalidation. These can be introduced without selecting a specific broker in this decision.

### Option 2 — Microservices from the beginning

- **Advantages:** independent deployment and release lifecycles; service-level scaling and failure isolation; clearer independent ownership where multiple mature teams exist.
- **Disadvantages:** introduces network boundaries, service authentication, distributed tracing, versioned contracts, partial failures, deployment coordination, and data consistency concerns before workload and team boundaries are known.
- **Operational and security implications:** requires mature platform operations, service-to-service identity, secrets management, network policy, and distributed failure handling from the start.

### Option 3 — Single-process monolith for API and background work

- **Advantages:** simplest initial runtime and deployment model.
- **Disadvantages:** interactive requests and resource-intensive jobs compete in the same process; independent worker scaling and process-level failure isolation are unavailable.
- **Operational and security implications:** long-running or memory-intensive jobs can degrade API latency and availability.

## Decision Outcome

Adopt **Option 1 — Modular Monolith with independently runnable API and Worker hosts**.

1. Matters AI will have one shared codebase and a modular internal architecture with explicit responsibilities and public contracts.
2. The API Host and Worker Host will be separate process entry points that can be run and scaled independently when required.
3. Initially, both hosts share the same application modules, internal contracts, and coordinated release lifecycle. Separate process execution does not create independently deployed microservices.
4. Synchronous interactions between modules remain in-process by default. Modules communicate through their public application contracts, not by reaching into one another's internal implementation.
5. Modules must avoid circular dependencies and uncontrolled cross-module data access. Each module has logical ownership of its business responsibilities and data access; this does not require a separate physical database per module.
6. Background work uses explicit job contracts. The job queue, broker, persistence mechanism, and scheduling technology remain undecided.
7. Worker design must account for idempotency, bounded retries, observable job state, graceful shutdown, concurrency/resource limits, and safe failure handling.
8. Long-lived user credentials must not be embedded in job payloads. Before sensitive or state-changing work executes, the backend must validate the relevant identity, current permission, and any required human approval. Model output and queued data are not authorization controls.
9. Initial capability areas may include Identity & Access, Agent & Conversation, Knowledge & RAG, Integrations & Tools, Model Access, and Background Processing. These are candidate logical boundaries, not a fixed package layout or a requirement to create a separate deployable unit for each area. Cross-cutting concerns such as audit, security policy, observability, and evaluation may be shared capabilities rather than standalone modules.
10. A module may be extracted into a separately deployed service only when measured scaling, isolation, security, team ownership, or operational needs justify the additional distributed-systems complexity. Such extraction requires a separately reviewed contract, data ownership, migration, reliability, and operational design.

## Consequences

### Positive

- The codebase can grow through cohesive modules rather than a single undifferentiated application.
- API responsiveness can be protected from resource-intensive background workloads by running Worker processes separately.
- Worker capacity can be scaled independently from interactive API capacity.
- Shared application logic and contracts reduce duplication between API and Worker execution.
- The architecture preserves an incremental path toward selective service extraction without requiring microservices infrastructure at the outset.

### Negative / Trade-offs

- API and Worker hosts initially share codebase, dependency management, and release coordination.
- Independent scaling is available at the host/process level, not at arbitrary module granularity.
- Strong module boundaries require automated checks, code review, and discipline; a modular monolith can otherwise decay into a tightly coupled monolith.
- Extracting a module later will still require explicit network contracts, data ownership and migration, failure handling, and operational work; it is not merely moving a folder.

### Risks and Mitigations

- **Module boundary erosion** → define public contracts, restrict internal imports, detect dependency cycles, and add architecture checks proportionate to the selected language and tooling.
- **Worker duplicates or retries causing repeated effects** → require idempotency keys or equivalent deduplication for state-changing jobs, bounded retry policies, and explicit terminal failure handling.
- **Worker overload affecting API resources** → run API and Worker hosts as separate processes and measure resource consumption and queue lag before tuning capacity.
- **Stale or over-privileged user context in asynchronous work** → avoid storing long-lived credentials; minimize job context and revalidate authorization and approval at execution time.
- **Premature microservice extraction** → require measurable evidence and a new ADR before creating an independently deployed service.

## Security, Privacy, and Data Ownership

- Module boundaries do not replace authorization. Every externally reachable operation and sensitive tool action must enforce trusted server-side identity and permission checks.
- Retrieved content, prompts, model outputs, and job payloads are untrusted inputs.
- Worker payloads must contain only the minimum information needed to identify and process a job; secrets and long-lived credentials must be retrieved through approved runtime mechanisms, not serialized into jobs.
- Sensitive actions must revalidate permission and any required human approval immediately before execution.
- Logical data ownership is required, but this ADR does not select physical database boundaries, schemas, storage technology, retention, or backup strategy.
- Existing systems remain authoritative for their own operational records, consistent with ADR-0003 and ADR-0004.

## Validation and Revisit Conditions

During implementation discovery and before production rollout, validate:

1. The API Host and Worker Host can start independently from the same codebase and use the same application contracts.
2. Automated architecture checks detect prohibited cross-module imports and dependency cycles.
3. Worker tests cover duplicate delivery, retries, terminal failures, graceful shutdown, and resource/concurrency limits.
4. Sensitive jobs revalidate user authorization and required approvals without relying on serialized long-lived credentials.
5. Observability correlates the originating request and background job while excluding secrets and unnecessary sensitive payloads.
6. Load and operational evidence demonstrates whether separate Worker capacity is sufficient or a stronger isolation boundary is required.

Revisit this ADR if independent module deployment, service-level failure isolation, separate team ownership, or workload-specific scaling becomes a demonstrated requirement. Any change to the accepted internal architecture must be recorded in a new ADR; this accepted record remains immutable history.

## Explicitly Out of Scope

This ADR does not select a programming language, web framework, database, message broker, job queue, workflow or agent orchestration framework, model provider, container platform, deployment topology, or high-availability design.
