# Product and Architecture Open Questions

This document tracks the resolution status of the questions in [Product Brief](product-brief.md), Section 11. The Product Brief remains the canonical wording and context; this file is a status index, not a second requirements document.

| ID | Topic | Status | Expected decision artifact |
|---|---|---|---|
| Q-01 | Boundary between the AI backend and existing Matters APIs/BFF | Resolved (ADR-0004) | ADR-0004 |
| Q-02 | Modular monolith versus separately deployed services | Resolved (ADR-0005) | ADR-0005 |
| Q-03 | ServiceDesk Plus API contracts, templates, catalogues, and write capabilities | Open | Integration contract and ADR |
| Q-04 | Secure propagation and delegation of user authorization context from DEEP to the AI backend | Architecture accepted (ADR-0006); executable contract and security review pending | [ADR-0006](../architecture/decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) / API contract |
| Q-05 | Ticket approval, idempotency, duplicate prevention, and failure recovery | Open | OpenSpec change and ADR |
| Q-06 | Knowledge sources, ownership, review, publication, and access policy | Architecture and Phase 1 scope accepted ([ADR-0010](../architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md)); source contracts, executable specifications, owner/security review and empirical validation remain open | ADR-0010 / knowledge governance specification / source contracts and evaluation evidence |
| Q-07 | Data owned by the AI layer versus data retained by systems of record | Direction accepted ([ADR-0012](../architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md)); PostgreSQL and conditional Qdrant, executable data/storage/retention contracts and validation open | ADR-0012 / data contracts and evaluation evidence |
| Q-08 | Model Gateway, provider routing, egress policy, and fallback | Direction accepted ([ADR-0011](../architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md)); preferred conditional LiteLLM Proxy, provider/model routes, supply-chain gates, egress contracts and security review open | ADR-0011 / provider contracts and security/compatibility evidence |
| Q-09 | Need for durable workflow or agent orchestration infrastructure | Open | Discovery record and ADR |
| Q-10 | Observability, audit, Persian AI evaluation, feedback, and prompt/tool versioning | Open | Evaluation and observability design |
| Q-11 | Deployment, network, secrets, backup/recovery, high availability, monitoring, and capacity | Hosting direction accepted ([ADR-0009](../architecture/decisions/ADR-0009-on-premises-infrastructure-container-deployment-foundation.md)); executable infrastructure, network, operations, capacity and HA remain open | Infrastructure ADR / operational validation and capacity evidence |
| Q-12 | Future tenant and product-level identity/data isolation | Direction accepted ([ADR-0012](../architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md)); single-organization tenant-aware architecture, executable mapping/isolation and security validation open | ADR-0012 / isolation design and tests |
| Q-13 | Supported Python runtime, AI/document dependency compatibility, static type checker, and OpenAPI TypeScript generation baseline | Backend language/framework accepted (ADR-0007); toolchain direction accepted ([ADR-0008](../architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md)); Q-13 remains open for runtime compatibility and exact versions | Runtime compatibility matrix and toolchain baseline |

## Resolution Rules

- Do not resolve a question by inference from a demo, pitch slide, or unverified integration assumption.
- Record evidence from the actual system, API, license, environment, or stakeholder.
- A decision that changes a durable architecture constraint requires an ADR.
- A decision that changes observable product behavior requires an OpenSpec change.
- Python and FastAPI are accepted under [ADR-0007](../architecture/decisions/ADR-0007-python-fastapi-backend.md). Pyright strict and openapi-typescript are accepted under ADR-0008; Python 3.14 and 3.15 are compatibility candidates, not final runtime selections. Keep exact runtime/dependency and tool versions, LangGraph, MCP, Dify, retrieval configuration, provider/model routes, Local LLM, exact database/index configuration, queue, and detailed deployment choices open until discovery and compatibility validation support a decision. The hosting direction is accepted under ADR-0009; exact host OS/tool versions, infrastructure availability, network/operations controls, capacity and HA remain open.
