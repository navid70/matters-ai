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
Matters Portal
  |
  +-- Employee Assistant
  +-- Expert Copilot (progressive capability)
  +-- Knowledge Hub / Knowledge Studio
          |
          v
Matters AI Service Boundary
  |
  +-- Identity Context and Authorization Policy
  +-- Agent / Workflow Coordination
  +-- Knowledge Ingestion and Retrieval
  +-- Tool Registry and Integration Adapters
  +-- Audit, Observability, Evaluation, Feedback
          |
          +-- ServiceDesk Plus REST API (ticket system of record)
          +-- DEEP / Strapi / approved organizational sources
          +-- AI-owned state and knowledge metadata (if approved)
          +-- Model Gateway and data-egress policy
                    +-- Metis API (candidate)
                    +-- Local LLM (candidate)
```

The diagram describes responsibilities and trust boundaries only. It does not imply that each box is a separate service or that any listed technology has been selected.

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

- Durable choices are recorded as [ADRs](decisions/).
- Product behavior is specified in OpenSpec.
- Technology options remain proposals until an ADR is accepted.
- Discovery evidence must precede decisions about APIs, orchestration, data stores, model providers, and deployment.
- Any design affecting identity, data isolation, model egress, or tool authorization requires security review and threat-model updates.
