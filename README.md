# Matters AI

Matters AI is an enterprise AI layer embedded in the Matters employee portal. It is intended to simplify access to organizational knowledge and services without replacing the systems that own business data or operational records.

## Product direction

The approved Phase 1 direction is:

- User-facing Agentic RAG and the Knowledge Hub as the core employee experience.
- Controlled ServiceDesk Plus integration as the first action capability.
- Staged rollout across the agreed active ticketing portals, with each domain's catalogue, templates, required fields, approvals, ownership, and permissions validated before enablement.

The authoritative product context is maintained in [the Product Brief](docs/product/product-brief.md). Proposed technologies remain options until they are explicitly accepted through architecture governance.

## Engineering foundation

This repository is the canonical source of truth for product requirements, specifications, architecture decisions, engineering policies, and change history.

- [Engineering Constitution](docs/engineering/constitution.md)
- [Architecture Overview](docs/architecture/overview.md)
- [Architecture Governance](docs/architecture/governance.md)
- [Dependency Management](docs/engineering/dependency-management.md)
- [Development Workflow](docs/engineering/development-workflow.md)
- [Harness Compatibility Strategy](docs/engineering/agent-harness-compatibility.md)
- [Security Baseline](docs/security/security-baseline.md)

OpenSpec owns specifications and change management. Superpowers provides engineering workflows. ADRs record durable architecture decisions. TDD and evidence-based verification govern implementation.

## Technology decisions

Python is the accepted primary backend language and FastAPI the accepted HTTP API framework under [ADR-0007](docs/architecture/decisions/ADR-0007-python-fastapi-backend.md). Exact runtime/dependency versions, type checker, database, vector store, queue, orchestration framework, model provider, and deployment topology remain subject to compatibility validation and separate decisions.

## Current status

The repository is being initialized with its Engineering Foundation. Product implementation is not part of this bootstrap.
