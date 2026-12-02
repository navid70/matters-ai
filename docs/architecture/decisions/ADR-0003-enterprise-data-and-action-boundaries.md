# ADR-0003: Preserve Enterprise Data Ownership and Trusted Action Boundaries

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owner:** Product / Engineering owner
- **Reviewers:** Security and system owners
- **Related:** Product Brief §§5–7; `bootstrap-engineering-foundation`

## Context and Problem Statement

Matters AI retrieves organizational knowledge and may invoke service actions. Existing enterprise systems already own operational records, business data, user permissions, and workflows. Giving the model direct database access or treating generated text as authorization would create unacceptable security and consistency risks.

## Decision Drivers

- Preserve existing systems of record.
- Enforce authorization at trusted boundaries.
- Prevent cross-domain or cross-tenant data leakage.
- Ensure user-visible actions are explicit, auditable, and based on authoritative outcomes.

## Considered Options

### Option 1 — Trusted backend and approved system APIs

- Advantages: central authorization, validation, audit, idempotency, and consistent ownership.
- Disadvantages: integration contracts and backend controls must be built and maintained.

### Option 2 — Direct model access to databases or operational credentials

- Advantages: superficially simpler tool wiring.
- Disadvantages: bypasses trusted policy, increases data-exfiltration and mutation risk, and makes actions difficult to audit or constrain.

## Decision Outcome

- ServiceDesk Plus remains the system of record for tickets, ticket status, catalogues, forms, and workflows.
- Existing business systems remain the owners of their business data.
- The model does not receive direct operational database access, database credentials, system tokens, or privileged execution credentials.
- Retrieval and tool execution pass through trusted backend components that enforce identity, authorization, data isolation, schema validation, and audit.
- Permission-aware retrieval is enforced before protected content reaches the model or user.
- Ticket submission requires explicit user approval, server-side reauthorization, duplicate protection, and successful confirmation from ServiceDesk Plus before success is reported.
- Data sent to an external model provider is subject to an explicit data-egress policy.

This ADR records product and security boundaries; it does not select a backend framework, database, model provider, or deployment design.

## Consequences

### Positive

- Enterprise systems retain authoritative ownership.
- AI actions can be constrained, audited, and disabled independently.

### Negative / Trade-offs

- Backend integration and policy enforcement add implementation work.
- Permission synchronization and failure handling require explicit design and testing.

## Security, Privacy, and Data Ownership

These controls are mandatory design constraints. Prompt instructions alone are not security controls; enforcement must exist in trusted services and integration adapters.

## Validation and Revisit Conditions

Revisit only through explicit product and security governance if system owners approve a different source of record or action boundary. No model or agent implementation may override this decision.
