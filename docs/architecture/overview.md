# Matters AI — Architecture Overview

## Status and Scope

This document describes the accepted product boundaries and conceptual architecture. It is not an implementation blueprint. Python and FastAPI are the accepted primary backend language and HTTP framework under [ADR-0007](decisions/ADR-0007-python-fastapi-backend.md); [ADR-0008](decisions/ADR-0008-python-runtime-toolchain-baseline.md) accepts the toolchain direction (Pyright strict and openapi-typescript). [ADR-0009](decisions/ADR-0009-on-premises-infrastructure-container-deployment-foundation.md) accepts On-premises x86-64 Linux VMs, Ubuntu Server LTS (26.04 preferred compatibility candidate; 24.04 fallback), Docker Engine and Docker Compose as the hosting direction. Exact runtime and dependency pins, provider approvals and measured capacity remain open. See the Q-11 design below for deployment targets. Model access and data architecture directions are summarized below.

The approved Product Brief and its 2 December 2026 scope addendum are the product context. Material architecture decisions must be recorded as ADRs.

## Product Boundary

Matters AI is an intelligent layer embedded in the Matters employee portal. It simplifies access to organizational knowledge and services; it does not replace the systems that own operational records or business data.

Phase 1 has three connected concerns:

1. **Core employee experience:** user-facing Agentic RAG and Knowledge Hub, including source-aware answers and governed knowledge access.
2. **First action integration:** controlled ServiceDesk Plus integration for ticket discovery, draft preparation, submission after explicit approval, and status follow-up.
3. **Staged rollout:** domain-by-domain enablement across agreed active ticketing portals after validating each catalogue, template, required field, approval, owner, and permission model.

Expert Copilot and advanced Knowledge Studio capabilities remain part of the product direction; the exact delivery scope is governed by the Product Brief and future OpenSpec changes.

## Conceptual Context

```text
Matters Portal / Frontend
  |
  +-- Existing non-AI workflows --> existing Matters APIs (unchanged)
  |
  +-- AI-specific experience
          |
          v
Independent Matters AI Backend
  |
  +-- AI API / Application Boundary
  +-- Validated Enterprise Identity Context
  +-- AI-specific Authorization and Policy Enforcement
  +-- Agent / Workflow Coordination
  +-- Knowledge Ingestion and Retrieval
  +-- Tool Registry and Integration Adapters
  +-- Audit, Observability, Evaluation, Feedback
          |
          +-- DEEP APIs (enterprise identity, authorization, existing business logic)
          +-- ServiceDesk Plus REST API (ticket system of record)
          +-- Knowledge Hub (native content and text PDFs)
          +-- AI-owned state (SQL Server), derived retrieval index (Qdrant), protected files
          +-- Model Access / LiteLLM Proxy OSS / AvalAI and data-egress policy
```

The diagram shows service and trust boundaries, not a decision to split internal capabilities into microservices. Matters continues to own the employee-facing experience and existing non-AI flows. AI-specific requests are handled by an independent Matters AI backend. DEEP remains authoritative for the enterprise identity, permissions, and business logic it currently owns; the AI backend consumes approved DEEP APIs through authenticated server-to-server calls.

## Accepted Backend Boundary

[ADR-0004](decisions/ADR-0004-independent-ai-backend-boundary.md) accepts an independent Matters AI application/service boundary rather than embedding AI modules into DEEP.

- The Matters frontend routes AI-specific requests to the AI backend; existing non-AI Matters integrations are not required to migrate as part of this decision.
- DEEP remains the owner of its existing enterprise identity, authorization, and business logic. The AI backend must reuse approved DEEP APIs rather than duplicate that logic.
- The AI backend must not connect directly to DEEP's operational database to bypass its API and authorization boundary.
- The backend's internal structure is accepted as a Modular Monolith with independently runnable API and Worker hosts, as recorded in [ADR-0005](decisions/ADR-0005-modular-monolith-with-independent-workers.md).
- [ADR-0006](decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) accepts the enterprise identity and delegated authorization direction. The executable issuance/exchange, claims, scopes, revocation, and service-authentication contract still requires DEEP-owner and Security review.
- [ADR-0007](decisions/ADR-0007-python-fastapi-backend.md) selects Python as the backend language and FastAPI as the HTTP framework.

## Accepted Internal Architecture

[ADR-0005](decisions/ADR-0005-modular-monolith-with-independent-workers.md) accepts a **Modular Monolith** for the independent Matters AI backend.

```text
Shared Matters AI Codebase
  |
  +-- API Host (independently runnable process)
  |      +-- HTTP API, request validation, interactive AI requests
  |
  +-- Worker Host (independently runnable process)
  |      +-- document processing, indexing, scheduled and other background jobs
  |
  +-- Shared Application Modules and Public Contracts
         +-- Identity & Access
         +-- Agent & Conversation
         +-- Knowledge & RAG
         +-- Integrations & Tools
         +-- Model Access
         +-- Background Processing
```

The API Host and Worker Host may run and scale as separate processes, while initially sharing one codebase, application modules, internal contracts, and coordinated release lifecycle. Separate processes do not make these modules microservices.

Architecture constraints:

- Modules own their responsibilities and expose explicit public contracts. Other modules must not depend on their internal implementation.
- Avoid circular dependencies and uncontrolled cross-module data access. Logical data ownership is required; separate databases per module are not implied.
- Synchronous module interactions remain in-process by default. Background work uses explicit job contracts.
- Worker execution must be designed for idempotency, bounded retries, observable job state, graceful shutdown, and safe failure handling.
- Sensitive or state-changing work must not treat queued payloads or model output as authorization. Do not place long-lived user credentials in job payloads; revalidate the required identity, permission, and approval before execution.
- The capability areas in the diagram are initial logical boundaries, not a mandate for one package, deployable unit, or independently versioned module per area. Their detailed decomposition is validated during implementation discovery.
- Extract a module into a separately deployed service only when measured scaling, isolation, security, team ownership, or operational needs justify the added distributed-systems cost. Extraction requires a separately reviewed contract, data ownership, migration, and reliability design.

## Backend execution and data access

[ADR-0019](decisions/ADR-0019-backend-and-sql-server-data-access.md) organizes code by capability. API and worker entry points call application services through typed module contracts. Keep SQLAlchemy mappings and queries with the owning feature, external adapters at the integration boundary and shared database configuration in platform code. Create only the modules and files a feature needs.

Async requests offload short synchronous SQLAlchemy ORM/Core operations to bounded threads. Release the session before model streaming or external calls. Use Alembic for reviewed migrations and a transactional outbox for durable worker dispatch. Use mssql-python for SQL Server, with pyodbc as a separately qualified fallback. Under [ADR-0025](decisions/ADR-0025-runtime-workers-and-local-development.md), use standard CPython 3.15 for both hosts. Qualify 3.14 or pyodbc only if the corresponding primary is blocked.

The destination layout groups API and worker entry points under `src/matters_ai/api` and `worker`, feature code under `modules`, enterprise adapters under `integrations` and shared infrastructure under `platform`. Keep migrations, tests, prompts and evaluation cases at the project boundary. Within a feature, separate routing and validation, use cases and policy, persistence and queries as needed. Host and adapter dependencies must not leak into business rules. These are layout guidelines for handoff. No application directories are required here.

## Agent orchestration and worker recovery

[ADR-0015](decisions/ADR-0015-agent-orchestration-and-background-processing.md) uses direct permission-aware retrieval for straightforward questions and bounded agent decisions for clarification and typed tool selection. Under [ADR-0024](decisions/ADR-0024-bounded-agent-and-responses-api.md), LangChain `create_agent` allows at most three generation calls and two sequential tool calls per agentic request. Demo tools are read-only. Trusted backend code owns authorization, draft revision, approval and execution. Unconfirmed external effects require reconciliation.

Workers process durable SQL Server work records. Run Celery on Linux with one dedicated RabbitMQ node on the application VM. Dispatch identifiers from the transactional outbox after commit. Verify routing and publisher confirms, reconcile lost work and handle duplicates idempotently. Never replay an uncertain paid call. Phase 1 requires automatic worker process recovery and permits controlled operator recovery after host loss.

## Accepted Enterprise Integration and Action Direction

[ADR-0013](decisions/ADR-0013-enterprise-integration-and-action-architecture.md) accepts lightweight in-process SDP and DEEP adapters, preserving existing source authority and business rules. Use source-backed catalogue/template metadata with limited explicit mappings and existing Matters form fallback; no duplicate catalogue, generic form engine or separate integration platform by default. Server-side portal/requester authorization and deterministic draft, explicit confirmation, reauthorization, idempotency, authoritative outcome and uncertain-outcome reconciliation govern ticket submission.

Only Production SDP currently exists. Deliver independent RAG and draft-first demo functionality before requesting SDP Test; no standalone Mock API or permanent fake adapter. Keep focused isolated tests and authorized read-only discovery; real writes remain disabled pending approved safe validation, executable contracts, owner/Security review and release gates. Q-03/Q-04/Q-05/Q-06 implementation evidence remains open.

## Accepted Identity and Authorization Direction

[ADR-0006](decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) defines a provider-independent Identity & Access module within the Modular Monolith. DEEP (or its approved identity provider) remains authoritative for enterprise identity and permissions it owns. Matters obtains a short-lived access token intended for Matters AI through the existing enterprise session and an approved issuance flow. AI validates this credential, resolves a trusted security context, and enforces AI-specific permissions and source-aware access. Downstream user-delegated calls use separately scoped, resource-specific credentials obtained through an authenticated exchange; never reuse an AI-audience token as a downstream API credential.

User, delegated user and workload identities are distinct. Background jobs use workload credentials or verified user delegation and reauthorize sensitive operations at execution. No user access/refresh tokens or signing credentials may be serialized into jobs or exposed to the model. The same authorization and tenant boundaries apply to retrieval, cache access and tools. The final identity contract, provider migration details and executable tenant mapping/isolation remain open for review and validation under ADR-0012.

## Accepted Hosting Direction

[ADR-0009](decisions/ADR-0009-on-premises-infrastructure-container-deployment-foundation.md) accepts on-premises x86-64 Linux VMs with Ubuntu Server LTS (26.04 preferred compatibility candidate, 24.04 fallback), Docker Engine and Docker Compose. API and Worker hosts remain independently runnable from the shared codebase.

The [Q-11 design in ADR-0018](decisions/ADR-0018-phase-1-deployment-and-recovery.md) selects one application VM and, for connected inference, a separate gateway VM per Staging or Production environment. Keep authoritative application state off the application VM. Prefer controlled host recovery over automatic failover for the pilot. Infrastructure operates the stack, promotes the validated release, monitors services and leads recovery. Matters provides application checks and resolves product defects. Kubernetes remains deferred. The Product Owner accepted this design. Infrastructure coverage remains unconfirmed. [ADR-0021](decisions/ADR-0021-discovery-handoff-and-qualification.md) separates personal tests on Windows using WSL2, Linux containers and isolated SQL Server 2025 Standard Developer from target Linux and database qualification before organizational testing. Site controls, restore times and capacity need operational evidence.

## Accepted Knowledge Architecture

[ADR-0010](decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md) retains hybrid governance. [ADR-0020](decisions/ADR-0020-phase-1-knowledge-scope.md) limits Phase 1 to native articles, guides, FAQs and uploaded text PDFs across domains. External systems retain ownership of their content. Defer automatic imports and synchronization. Keep operational records behind authorized APIs. Domain experts govern publication under shared risk-based rules. Resource-level authorization preserves source permissions and applies before protected evidence reaches rerankers, models or users, including derived artifacts and reuse paths.

Workers process approved inputs incrementally. Preserve source text and structure separately from Persian search normalization. Publish only complete, eligible revisions. Cite the revision and PDF page or native section or entry. Defer OCR and vision. Process PDFs locally with Docling Slim. Native content and parsed PDFs share a structure-aware, token-aware chunking path. Verify both with the [Persian benchmark](../ai/evaluation-strategy.md#phase-1-retrieval-comparison).

## Accepted AI and Data Foundation

[ADR-0011](decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md) governs Model Access and egress. [ADR-0024](decisions/ADR-0024-bounded-agent-and-responses-api.md) uses GPT-6.2 Sol at medium effort through AvalAI Responses for direct and agentic generation. Use strict schemas and `store=false`. SQL Server owns conversation history. The pilot runs one LiteLLM Proxy OSS process with dedicated PostgreSQL and no gateway Valkey. Enforce [ADR-0017](decisions/ADR-0017-avalai-gateway-and-spending-controls.md) spending controls and a positive AvalAI project limit. Separate inference, administration and reconciliation credentials. No automatic paid retry, model fallback or gateway bypass. Independent route, licence, security and cost checks precede use.

[ADR-0014](decisions/ADR-0014-sql-server-first-persistence.md) selects a separate SQL Server database for authoritative AI-owned state. PostgreSQL requires demonstrated need and review. [ADR-0012](decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md) retains protected persistent file storage. [ADR-0023](decisions/ADR-0023-persian-document-processing-and-retrieval.md) selects Qdrant as a rebuildable index. Use full-text BM25 over protected normalized text and cosine search over 3,072-dimensional AvalAI `text-embedding-3-large` vectors with reciprocal rank fusion. The trusted backend filters candidates and validates current access and active revision against authoritative state before protected evidence is used. Single-organization deployment is tenant-aware from the start; shared multi-tenant hosting is not approved. These infrastructure components do not split the business application into microservices. Exact schemas, index settings, file backend, retention, tenant mappings and empirical validation remain open.

## Observability and evaluation

[ADR-0026](decisions/ADR-0026-llmops-and-evaluation.md) selects MLflow OSS with a dedicated SQL Server database for tracking and authentication. Use OpenTelemetry across the API, gateway, retrieval and workers. Limit export to approved metadata. If export fails, continue authorized work and surface telemetry loss. If mandatory audit fails, block affected protected operations.

Git owns prompts, tool schemas, synthetic cases and evaluation code. Pair pytest and deterministic scorers with MLflow Evaluation and human review under the [evaluation strategy](../ai/evaluation-strategy.md). Matters retains feedback separately from traces, verified labels and audit. Preserve the [integrated gates](decisions/ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria).

## First ICT request and failure handling

The [synthetic ICT demo](../../openspec/changes/guide-ict-support/design.md) ends at a private preview. The API checks guide and service access independently. It retrieves eligible evidence, verifies citations and rechecks access and mandatory audit before releasing the complete answer. A missing guide allows a separately authorized draft choice. An identity failure blocks both protected paths. Saving requires an explicit request and a current conversation and draft version. During an AI outage the ordinary form retains its own authorization.

## Data Ownership

| Data | System of record / owner | AI-layer responsibility |
|---|---|---|
| Tickets, ticket status, catalogue, forms, and workflows | ManageEngine ServiceDesk Plus | Access through approved APIs; never replace the source of truth |
| Business data and authoritative organizational content | Existing business systems such as DEEP, Strapi, or approved APIs | Use approved operational APIs only in Phase 1. External knowledge ingestion is deferred. |
| Native knowledge, protected uploads, metadata, ingestion state, conversation/workflow state, and evaluation artifacts | Matters AI / SQL Server and approved protected storage | Store only where justified; retention and exact schemas pending |
| Model output and derived content | AI service, subject to policy and provenance | Label, validate, cite, retain, or discard under approved governance |

No AI component may silently become the authoritative owner of data that belongs to an existing enterprise system.

## Trust Boundaries

- User identity and authorization must be resolved by trusted enterprise identity and backend controls.
- Retrieved documents, links, uploaded files, user prompts, and model responses are untrusted inputs.
- Retrieval must enforce permissions before protected content reaches the model or user.
- Model output is a proposal, not an authorization decision.
- Tools execute through trusted adapters that independently authorize each operation.
- The model receives neither operational database credentials nor direct privileged system access.
- Data sent to an external model provider is subject to an explicit data-egress policy.

## Action Lifecycle

The following lifecycle covers future authorized ticket submission. The first demo stops before submission and has no write tool.

1. Resolve the user's intent and permitted service.
2. Gather required fields and validate completeness.
3. Present the exact action and relevant data to the user.
4. Obtain explicit approval for ticket submission.
5. Revalidate identity, permission, service, template, and fields in the trusted backend.
6. Submit through the approved ServiceDesk Plus API with duplicate protection.
7. Report success only after authoritative confirmation and return the actual ticket identifier.
8. Read status from the system of record.

If the action is unavailable, unauthorized, ambiguous, or fails, the system must not fabricate success. The ordinary Matters form remains a valid fallback.

## Architecture Governance

The decision lifecycle, RFC/ADR criteria, ownership, and review triggers are defined in [Architecture Governance](governance.md).

- Durable choices are recorded as [ADRs](decisions/), including the accepted [independent AI backend boundary](decisions/ADR-0004-independent-ai-backend-boundary.md).
- Product behavior is specified in OpenSpec.
- Technology options remain proposals until an ADR is accepted.
- Discovery evidence must precede decisions about APIs, orchestration, data stores, model providers, and deployment.
- Any design affecting identity, data isolation, model egress, or tool authorization requires security review and threat-model updates.
