# Product and Architecture Open Questions

This document tracks the resolution status of the questions in [Product Brief](product-brief.md), Section 11. The Product Brief remains the canonical wording and context; this file is a status index, not a second requirements document.

| ID | Topic | Status | Expected decision artifact |
|---|---|---|---|
| Q-01 | Boundary between the AI backend and existing Matters APIs/BFF | Resolved (ADR-0004) | ADR-0004 |
| Q-02 | Modular monolith versus separately deployed services | Resolved (ADR-0005) | ADR-0005 |
| Q-03 | ServiceDesk Plus API contracts, templates, catalogues, and write capabilities | Open | Integration contract and ADR |
| Q-04 | Secure propagation and delegation of user authorization context from DEEP to the AI backend | Architecture accepted (ADR-0006); executable contract and security review pending | [ADR-0006](../architecture/decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) / API contract |
| Q-05 | Ticket approval, idempotency, duplicate prevention, and failure recovery | Open | OpenSpec change and ADR |
| Q-06 | Knowledge sources, ownership, review, publication, and access policy | Open | Knowledge governance specification |
| Q-07 | Data owned by the AI layer versus data retained by systems of record | Open | Data architecture ADR |
| Q-08 | Model Gateway, provider routing, egress policy, and fallback | Open | ADR and security review |
| Q-09 | Need for durable workflow or agent orchestration infrastructure | Open | Discovery record and ADR |
| Q-10 | Observability, audit, Persian AI evaluation, feedback, and prompt/tool versioning | Open | Evaluation and observability design |
| Q-11 | Deployment, network, secrets, backup/recovery, high availability, monitoring, and capacity | Open | Infrastructure ADR |
| Q-12 | Future tenant and product-level identity/data isolation | Open | Multi-tenancy ADR |

## Resolution Rules

- Do not resolve a question by inference from a demo, pitch slide, or unverified integration assumption.
- Record evidence from the actual system, API, license, environment, or stakeholder.
- A decision that changes a durable architecture constraint requires an ADR.
- A decision that changes observable product behavior requires an OpenSpec change.
- Keep FastAPI, LangGraph, MCP, Dify, Hybrid Search, Metis API, Local LLM, and database choices open until discovery and evaluation support a decision.
