# Matters AI — Architecture Overview

## Status and Scope

This document describes the accepted product boundaries and a technology-neutral conceptual architecture. It is not an implementation blueprint and does not approve a runtime, framework, database, vector store, orchestration library, model provider, or deployment topology.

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
          +-- Strapi / approved organizational sources
          +-- AI-owned state and knowledge metadata (if approved)
          +-- Model Gateway and data-egress policy
```

The diagram shows service and trust boundaries, not a decision to split internal capabilities into microservices. Matters continues to own the employee-facing experience and existing non-AI flows. AI-specific requests are handled by an independent Matters AI backend. DEEP remains authoritative for the enterprise identity, permissions, and business logic it currently owns; the AI backend consumes approved DEEP APIs through authenticated server-to-server calls.

## Accepted Backend Boundary

[ADR-0004](decisions/ADR-0004-independent-ai-backend-boundary.md) accepts an independent Matters AI application/service boundary rather than embedding AI modules into DEEP.

- The Matters frontend routes AI-specific requests to the AI backend; existing non-AI Matters integrations are not required to migrate as part of this decision.
- DEEP remains the owner of its existing enterprise identity, authorization, and business logic. The AI backend must reuse approved DEEP APIs rather than duplicate that logic.
- The AI backend must not connect directly to DEEP's operational database to bypass its API and authorization boundary.
- The backend boundary is independent, but its internal architecture is not yet selected. Modular monolith versus separately deployed internal services remains open under Q-02.
- The exact SSO, token exchange, claims, scopes, and delegated user-context contract remains open under Q-04 and requires DEEP-owner and security review before implementation.
- This ADR does not select a language, framework, database, vector store, model provider, orchestration framework, or deployment topology.

## Data Ownership

| Data | System of record / owner | AI-layer responsibility |
|---|---|---|
| Tickets, ticket status, catalogue, forms, and workflows | ManageEngine ServiceDesk Plus | Access through approved APIs; never replace the source of truth |
| Business data and authoritative organizational content | Existing business systems such as DEEP, Strapi, or approved APIs | Retrieve or index only within approved ownership and permission rules |
| AI-managed knowledge metadata, ingestion state, conversation/workflow state, and evaluation artifacts | To be decided for each data class | Store only where there is a justified AI-owned need |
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

A state-changing action follows this conceptual sequence:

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
