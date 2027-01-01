# Matters AI

Matters AI is an enterprise AI layer embedded in the Matters employee portal. It is intended to simplify access to organizational knowledge and services without replacing the systems that own business data or operational records.

## Product direction

The approved Phase 1 direction is:

- User-facing Agentic RAG and the Knowledge Hub as the core employee experience.
- Controlled ServiceDesk Plus integration as the first action capability.
- Staged rollout across the agreed active ticketing portals, with each domain's catalogue, templates, required fields, approvals, ownership, and permissions validated before enablement.

The authoritative product context is maintained in [the Product Brief](docs/product/product-brief.md). Proposed technologies remain options until they are explicitly accepted through architecture governance.

## Engineering foundation

This repository owns discovery and documentation through [verified handoff](docs/product/open-questions.md#handoff-to-development). Under [ADR-0021](docs/architecture/decisions/ADR-0021-discovery-handoff-and-qualification.md), all application installation, qualification, development and testing start in the destination. Test locally on Windows before organizational testing in Staging.

- [Engineering Constitution](docs/engineering/constitution.md)
- [Architecture Overview](docs/architecture/overview.md)
- [Architecture Governance](docs/architecture/governance.md)
- [Dependency Management](docs/engineering/dependency-management.md)
- [Development Workflow](docs/engineering/development-workflow.md)
- [Harness Compatibility Strategy](docs/engineering/agent-harness-compatibility.md)
- [Security Baseline](docs/security/security-baseline.md)

OpenSpec owns specifications and change management. Superpowers provides engineering workflows. ADRs record durable architecture decisions. TDD and evidence-based verification govern implementation.

## Technology decisions

Python and FastAPI are accepted under [ADR-0007](docs/architecture/decisions/ADR-0007-python-fastapi-backend.md), with Pyright strict and openapi-typescript under [ADR-0008](docs/architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md). [ADR-0019](docs/architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md) selects feature modules, SQLAlchemy ORM/Core and Alembic subject to qualification. Use standard CPython 3.15 under [ADR-0025](docs/architecture/decisions/ADR-0025-runtime-workers-and-local-development.md). Qualify 3.14 only if blocked. The application targets mssql-python first and pyodbc as fallback. [Driver qualification](docs/engineering/toolchain.md#sql-server-driver-qualification) and exact pins remain open.

[ADR-0009](docs/architecture/decisions/ADR-0009-on-premises-infrastructure-container-deployment-foundation.md) accepts on-premises x86-64 Linux VMs, Ubuntu Server LTS (26.04 preferred compatibility candidate, 24.04 fallback), Docker Engine and Docker Compose as the hosting direction.

[ADR-0010](docs/architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md) accepts hybrid knowledge governance, delegated risk-based publication, RBAC plus resource authorization, asynchronous incremental ingestion, Persian-first adaptive processing and knowledge quality gates. Source contracts, executable specifications, security review, dependency choices and empirical validation remain open. [ADR-0020](docs/architecture/decisions/ADR-0020-phase-1-knowledge-scope.md) limits Phase 1 to native articles, guides, FAQs and simple or complex text PDFs.

[ADR-0011](docs/architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md) defines Model Access and external data controls. [ADR-0012](docs/architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md) retains protected persistent file storage and a tenant-aware single-organization deployment. Route approval, security gates, retrieval evaluation, storage/retention contracts and compatibility evidence remain open.

[ADR-0013](docs/architecture/decisions/ADR-0013-enterprise-integration-and-action-architecture.md) accepts lightweight hybrid enterprise adapters, deterministic ticket preparation/confirmation/execution and deferred live SDP validation. Only Production SDP currently exists; no standalone Mock API is required. A draft-first demo may precede Test provisioning, but real writes remain disabled until safe validation and approvals.

[ADR-0014](docs/architecture/decisions/ADR-0014-sql-server-first-persistence.md) selects a separate SQL Server database for authoritative application state. PostgreSQL requires demonstrated need. [ADR-0015](docs/architecture/decisions/ADR-0015-agent-orchestration-and-background-processing.md) accepts hybrid Agentic RAG, deterministic business workflows and recoverable workers. Use Celery on Linux with RabbitMQ and a SQL Server transactional outbox.

[ADR-0026](docs/architecture/decisions/ADR-0026-llmops-and-evaluation.md) selects MLflow OSS on a dedicated SQL Server database for tracking and authentication. Use OpenTelemetry with allowlisted metadata. Git owns prompts, tool schemas, synthetic cases and evaluation code. Mandatory audit remains independent.

[ADR-0024](docs/architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md) selects LangChain `create_agent` for bounded decisions and GPT-6.2 Sol via AvalAI Responses for both direct and agentic requests. Use one LiteLLM Proxy OSS process with dedicated PostgreSQL in the pilot. Preserve [ADR-0017](docs/architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md) spending and qualification controls.

The [Q-11 design](docs/architecture/decisions/ADR-0018-phase-1-deployment-and-recovery.md) is accepted for Phase 1. Operational coverage awaits Infrastructure confirmation. Infrastructure owns operations and recovery policy. Matters supplies the application contract and checks. Corporate host compatibility, capacity and release readiness remain unverified.

[ADR-0023](docs/architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md) selects Docling Slim and Qdrant full-text BM25 with dense retrieval and RRF.

## Current status

**Discovery is complete. Handoff has not started.** The Product Owner accepted all four [technical review packages](docs/product/open-questions.md#technical-decision-review). This repository remains authoritative until [verified transfer](docs/product/open-questions.md#handoff-to-development). The [ICT change](openspec/changes/guide-ict-support/tasks.md) remains open for execution in the destination. [Qualification and release gates](docs/product/open-questions.md#documentary-readiness) still apply.
