# Repository Instructions

This file is the shared instruction entry point for coding agents. Keep it concise. Detailed policy belongs in the linked canonical documents, not in harness-specific copies.

## Source of Truth

- This repository owns discovery and documentation until [verified handoff](docs/product/open-questions.md#handoff-to-development). Under [ADR-0021](docs/architecture/decisions/ADR-0021-discovery-handoff-and-qualification.md), keep all application setup, spikes, qualification, implementation and testing in the destination. Validate documentation and specifications here.
- Read [the Product Brief](docs/product/product-brief.md), [Engineering Constitution](docs/engineering/constitution.md), and [Architecture Overview](docs/architecture/overview.md) before making material design decisions.
- Follow [Architecture Governance](docs/architecture/governance.md) and [Dependency Management](docs/engineering/dependency-management.md) for durable technology and dependency choices. Apply the Architecture Decision Quality Gate before recommending material choices: compare credible build/adopt alternatives, total lifecycle cost, hard constraints and counterarguments; identify evidence gaps and validation conditions.
- Accepted architecture decisions live in [ADRs](docs/architecture/decisions/). Proposed technologies and unresolved questions are not accepted decisions.
- OpenSpec owns specifications and change management. `openspec/changes/<change-id>/tasks.md` is the only canonical task breakdown for a change.
- Do not create parallel implementation plans, including under `docs/superpowers/plans/`.

## Product and Architecture Boundaries

- Phase 1 centers on user-facing Agentic RAG and the Knowledge Hub, with controlled ServiceDesk Plus integration as the first action capability and staged rollout across agreed active ticketing portals.
- ServiceDesk Plus remains the ticket system of record. Existing enterprise systems retain ownership of their business data.
- [ADR-0010](docs/architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md) accepts hybrid, delegated knowledge governance; resource-aware authorization; asynchronous incremental ingestion; adaptive Persian-first processing; and risk-based quality gates. [ADR-0020](docs/architecture/decisions/ADR-0020-phase-1-knowledge-scope.md) limits Phase 1 to native authoring and text PDFs. Defer OCR and external knowledge connectors. Do not select parsers, stores, queues or models by inference.
- The model must never receive direct access to operational databases, credentials, or privileged execution capabilities.
- Ticket submission requires explicit user approval and trusted backend authorization. Never report an action as successful without authoritative confirmation. [ADR-0013](docs/architecture/decisions/ADR-0013-enterprise-integration-and-action-architecture.md) accepts lightweight hybrid integration and deferred live SDP validation: no standalone Mock API; draft-first demo, focused isolated tests, and real writes disabled until required safe contract/security validation and release approval.
- Python and FastAPI are the accepted primary backend language and HTTP framework under [ADR-0007](docs/architecture/decisions/ADR-0007-python-fastapi-backend.md); [ADR-0008](docs/architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md) accepts Pyright strict and openapi-typescript, with exact pins pending compatibility validation. [ADR-0009](docs/architecture/decisions/ADR-0009-on-premises-infrastructure-container-deployment-foundation.md) accepts on-premises x86-64 Linux VMs, Ubuntu Server LTS and Docker Engine/Compose as the hosting direction. See [ADR-0018](docs/architecture/decisions/ADR-0018-phase-1-deployment-and-recovery.md) for the accepted Q-11 design. No provisioning, capacity or operational readiness is implied.
- [ADR-0011](docs/architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md) and [ADR-0017](docs/architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md) govern egress, spending and gateway qualification. [ADR-0024](docs/architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md) selects GPT-6.2 Sol via AvalAI Responses and LiteLLM Proxy OSS. No automatic fallback, paid retry or gateway bypass. [ADR-0012](docs/architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md) retains protected persistent files and tenant-aware single-organization deployment. [ADR-0023](docs/architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md) selects Docling Slim, Qdrant full-text BM25 and AvalAI `text-embedding-3-large` with RRF. Qualify the selected stack before use. [ADR-0014](docs/architecture/decisions/ADR-0014-sql-server-first-persistence.md) supersedes application persistence with a separate SQL Server database. Any further PostgreSQL use requires demonstrated need and review.
- [ADR-0015](docs/architecture/decisions/ADR-0015-agent-orchestration-and-background-processing.md) accepts bounded hybrid Agentic RAG and deterministic backend actions. Use LangChain `create_agent` for bounded decisions under ADR-0024. [ADR-0025](docs/architecture/decisions/ADR-0025-runtime-workers-and-local-development.md) selects CPython 3.15 and Linux Celery workers with RabbitMQ and a SQL Server outbox. Qualify 3.14 or pyodbc only on a documented blocker. Defer custom graphs, MCP, Dify and multi-agent execution until justified.
- [ADR-0026](docs/architecture/decisions/ADR-0026-llmops-and-evaluation.md) selects MLflow OSS on dedicated SQL Server with OpenTelemetry, pytest, deterministic scorers and human review. Git owns prompts, tool schemas, synthetic cases and evaluation code. Allowlist telemetry metadata. Keep mandatory audit and feedback independent. Apply ADR-0016 qualification gates before operational use.

## Required Engineering Workflow

1. Inspect relevant specifications, ADRs, source, tests, and documentation before changing behavior.
2. Use an OpenSpec change for new or modified observable behavior. Keep its proposal, spec deltas, design, and tasks consistent.
3. Apply the [risk-based workflow](docs/engineering/risk-based-workflow.md) and [Definition of Ready / Done](docs/engineering/definitions-of-ready-done.md).
4. Use Superpowers engineering workflows where applicable. Consolidate planning output into the OpenSpec `tasks.md`.
5. Use TDD for behavior changes and security-sensitive logic. For documentation or generated configuration, use deterministic validation appropriate to the artifact.
6. Verify the implementation against its specification and record evidence before declaring completion or archiving the change.

## Security and AI Rules

- Treat user input, retrieved documents, URLs, model output, tool arguments, and external responses as untrusted.
- Enforce identity, authorization, data isolation, and tool permissions in trusted server-side boundaries; never rely on prompt instructions as a security control.
- Apply permission-aware retrieval before content reaches the model or user.
- Require allowlisted tools, schema validation, least privilege, idempotency, auditability, and human approval for state-changing actions.
- Do not commit secrets, access tokens, credentials, private datasets, or sensitive production records. Use synthetic or appropriately de-identified evaluation data.

## Collaboration and Git Safety

- Each active change has one accountable owner. Serialize edits in this repository. Parallel investigation and review are read-only.
- Do not let multiple agents independently edit the same shared specification or task ledger.
- Work only on `main` in this discovery repository. Follow the [discovery workflow](docs/release/release-management.md#discovery-repository) for authorized commits and pushes. Do not create branches or pull requests here.
- Never force-push, rewrite history, bypass required checks, or modify repository permissions, rulesets, branch protection, or secrets without explicit authorization.
- Report actual verification results. Never claim tests, reviews, or actions that were not performed.
