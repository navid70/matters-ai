# ADR-0013: Enterprise Integration and Action Architecture

- **Status:** Partially superseded. Integration direction and deferred live validation remain accepted, subject to contract, owner, security and operational review. [ADR-0014](ADR-0014-sql-server-first-persistence.md) supersedes only the inherited PostgreSQL reference for action state. [ADR-0020](ADR-0020-phase-1-knowledge-scope.md) supersedes the Phase 1 knowledge connector scope. The original decision follows.
- **Date:** 2026-12-13
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. DEEP, ServiceDesk Plus (SDP), DeepCMS and affected domain/system owners, Engineering and Security must review applicable executable contracts and validation evidence. Independent Security review remains pending.
- **Related:** [ADR-0003](ADR-0003-enterprise-data-and-action-boundaries.md), [ADR-0004](ADR-0004-independent-ai-backend-boundary.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md), [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [ADR-0012](ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md), [Open Questions](../../product/open-questions.md) (Q-03, Q-04, Q-05, Q-06), [Testing Strategy](../../testing/testing-strategy.md), [Threat Model](../../security/threat-model.md).

## Context and Problem Statement

Phase 1 combines Agentic RAG and the Knowledge Hub with controlled SDP ticketing across agreed active portals. Existing ticketing logic is distributed between Matters frontend, SDP and DEEP. Repository inspection confirms service categories, templates, request creation/list/detail, attachments and approval/status paths in Matters; DEEP supplies user mapping and supplementary business rules including picklists, template restrictions and approver selection. Some UDF and template-specific behavior resides in the frontend. A raw template response is not evidence of a complete executable form contract.

The supplied SDP About and REST documentation screenshots identify on-premises Enterprise 16.0 Build 16000, registered, API-key authentication, JSON input_data and Request/Solutions modules. Build 16050 was advertised in the supplied About screenshot; the actual upgrade and security patch status remain unverified. The Product Owner confirmed that the seven displayed instances correspond to the Matters portals below and that only Production SDP currently exists. The owner intends to request a Test server after a demonstrable product increment. No live SDP requests, credentials, production records or API response validation were used in this discovery.

DeepCMS repository discovery found Strapi 5.66.0 in its manifest, 90 content schemas, MySQL and filesystem-backed media, including published ICT/IFS guides, dictionary, regulations and articles. This is schema/configuration evidence, not proof of live content, scopes, publication or ACLs. DeepCMS is undergoing refactoring; recheck the actual contract before implementing a connector. Its documented development/production database sharing must not be used to launch a second Strapi instance against operational data.

## Decision Drivers

- Current: preserve authoritative ownership and existing business rules; deliver a useful employee-facing demo and controlled ticket lifecycle without a duplicate service catalog or form platform.
- Approved future: staged enablement of the seven domains and additional integrations without rewriting the core application.
- Hard constraints: trusted identity/delegation, source permissions, explicit user confirmation, reauthorization, duplicate protection and authoritative success evidence; no uncontrolled Production writes or false claims of operational readiness.
- Minimize total lifecycle cost, including custom code, contract drift, operational dependencies and test maintenance. Prefer reuse of existing APIs, vendor capabilities and established libraries where adequate; validate assumptions with owners and actual contracts.

## Considered Options

| Decision | Viable alternatives and trade-offs | Selected direction |
|---|---|---|
| Integration boundary | Direct calls to every system are simple but may duplicate DEEP rules; routing everything through DEEP concentrates policy but adds coupling; an ESB/integration platform can serve larger integration needs but adds a service and governance | Hybrid, lightweight in-process adapters; consume approved SDP/DeepCMS APIs and DEEP-owned rules through secure contracts |
| Catalogue and forms | Duplicate catalogue or generic dynamic form engine offers control but creates synchronization and maintenance; raw live metadata alone may miss rules; reuse source metadata and small explicit mappings | Source-backed metadata with explicit overrides and existing Matters form fallback; cache or semantic catalogue index only if evidence justifies |
| Identity | Extend existing identity using mature standards-based .NET libraries, adopt a dedicated approved identity provider, or implement custom protocol | Preserve ADR-0006; compare established options (e.g. OpenIddict, Keycloak, Duende subject to licence/support) with DEEP owner, not a new IAM or cryptographic implementation by default |
| Action execution | Model-driven direct writes are unsafe; vendor workflow owns business approval; dedicated workflow engine can help complex durable processes but is not yet justified | Deterministic application action lifecycle with authoritative vendor workflows and durable AI-owned action state; select runtime/queue in Q-09 |
| Development without SDP Test | Independent mock server may enable early integration work but duplicates vendor behavior; direct Production experiments risk real side effects; defer live write validation while delivering useful independent functionality | Deferred Live Integration Validation; no standalone Mock API or permanent fake adapter; retain focused isolated tests and require real contract/security evidence before enablement |

Strongest counterargument: deferring real SDP write validation risks discovering incompatible contracts late. Limit that risk through early documentation/code review, approved read-only discovery where possible, a narrow first ticket flow, explicit blockers, and requesting an isolated Test instance after the first demo. If a necessary contract cannot be established safely, defer the affected capability rather than inventing behavior or bypassing the gate.

## Decision Outcome

### Integration ownership and scope (Q-03, Q-04, Q-06)

Keep SDP, DEEP and DeepCMS adapters/connectors as logical modules in the existing Modular Monolith. No independent integration gateway, ESB, generic connector framework, separate service for every adapter or per-system MCP server is required by this decision. Reuse supported vendor APIs and DEEP-owned business rules. Add or revise DEEP endpoints only where reviewed existing contracts cannot meet the need; no unrestricted forwarding, shared signing keys, direct operational database access or model-selected arbitrary endpoints. Existing non-AI Matters workflows need not migrate for this decision.

SDP remains authoritative for catalogue, templates, requests, status, vendor workflow and organizational approvals. DEEP remains authoritative for enterprise identity, user-to-SDP requester mapping, and rules it owns. DeepCMS remains authoritative for its content. Matters AI owns drafts, action execution records, AI-specific permissions, derived knowledge and orchestration state; Matters frontend presents the experience and explicit user confirmation.

The initial portal mapping is based on inspected Matters code and Product Owner confirmation of the displayed instances:

| SDP instance | Matters domain | Portal ID in existing code |
|---|---|---:|
| ICT ServiceDesk | ICT | 1 |
| BE ServiceDesk | IFS | 301 |
| HR ServiceDesk | HR | 601 |
| Facility ServiceDesk | Facility | 901 |
| Comms ServiceDesk | Communications | 1201 |
| Risk | Risk Report | 1501 |
| B2B | International Services | 1801 |

Use an approved server-side mapping; verify actual portal identifiers and effective permissions in the target instance before enabling each domain. Do not trust browser paths, model-generated IDs or implicit default portal fallback. Request/template IDs are scoped to the validated portal; verify requester/resource ownership. Organizational domains are not separate tenants by default (ADR-0012).

Use the supported SDP REST API v3 contract, with a restricted server-side credential and explicit portal scope. Existing frontend calls demonstrate candidate operations, not guaranteed permissions or response semantics. Initially cover authorized service discovery, template/required-field lookup, preparation, submission and status follow-up. Attachment, notes and approval-related reads are enabled only where needed and validated; changes, approvals on behalf of others, deletion and unrelated SDP modules are not implied by this decision. Preserve source workflows, approval routing and required fields; use source-controlled metadata plus minimal explicit template mappings for UDFs and rules that are not available through metadata. Do not duplicate catalogue administration, build a generic form engine or copy all frontend rules into AI indiscriminately. If a template is unsupported, incomplete, ambiguous or unauthorized, do not submit; offer the existing Matters form where permitted. Cache/catalogue semantic indexing only on demonstrated benefit and with correct scope/freshness.

Preserve ADR-0006's resource-specific, asymmetric, short-lived token and trusted delegation direction. Reuse approved identity infrastructure and standard libraries; concrete issuer/audience, claims, user/actor/workload identity, downstream credentials, revocation, role/tenant mapping and provider/tool choice remain open with DEEP owner and Security. Existing legacy browser tokens, client-side integration credentials and caller-supplied user IDs are not a trusted AI authorization contract. No credential values are included in this ADR.

For initial knowledge sources, prefer a scoped read-only DeepCMS REST connector and selected published ICT/IFS guides, IFS dictionary, regulations and approved posts; confirm owner, effective ACL, publication, revisions, media access and source-specific freshness before activation. A published record or public media URL is not blanket permission. Guide links are references until the linked content and destination are independently approved; no broad crawl or full 90-type ingestion. Use documentId/revision or verified change signals, bounded pagination, explicit field/relation mappings, optional authenticated webhooks and reconciliation under ADR-0010. SDP Solutions is a conditional knowledge source pending actual read access and publication/ACL contract; historical tickets are not automatically indexed. No direct MySQL/filesystem access to bypass source controls, no DeepCMS plugin or schema change by default. Ingestion credentials are separate from user delegation.

### Deterministic Action Lifecycle (Q-05)

Use the simplest sufficient application-level action state and PostgreSQL persistence (ADR-0012). The model proposes a service and draft fields; trusted code resolves authorized portal/template/requester and validates input, current required fields, allowlisted values, resource scope, source rules and permissions. Do not invent approvers or bypass SDP business workflow. Distinguish the employee's confirmation to submit a particular payload from downstream organizational approval of the service request.

1. Discover authorized service and collect missing information.
2. Prepare a validated draft, showing material fields and effects to the user. Store only justified data.
3. Bind explicit confirmation to the authenticated actor, intended portal/action, exact draft revision/payload and validity window. Require renewed confirmation if material fields change or approval expires.
4. Reauthorize at execution; validate current template/rules, identity, permission, confirmation and idempotency; durably record execution intent before a state-changing external call. Never let model/tool arguments alone authorize execution.
5. Execute through the approved SDP contract. Treat HTTP status alone as insufficient: check the documented operation-level result and authoritative ticket identifier. Report success only after confirmed creation. Distinguish submission from later vendor approval.
6. Record outcome and correlation without secrets. If timeout, disconnect or partial failure leaves the outcome uncertain, preserve an explicit unknown/pending reconciliation state; do not automatically resend. Reconcile using a verified destination-supported identifier/query or authorized operator review. Internal idempotency prevents repeated local dispatch but does not prove exactly-once remote creation. Native SDP idempotency/correlation, reconciliation and attachment/approval failure semantics remain unverified.

Enforce bounded retries for safe operations, explicit failure states, current authorization on status/notes/attachments and no unsafe workflow replay. Exact state schema, concurrency control, confirmation expiry, durable dispatch/outbox and orchestration remain for OpenSpec and Q-09. A separate workflow engine is neither selected nor forbidden.

### Deferred Live Integration Validation

Only Production SDP exists at discovery. Do not make a separate SDP Test server a prerequisite for building the Foundation, approved RAG/Knowledge Hub features or a demo that prepares and displays a ticket draft. After a demonstrable increment, the Product Owner will request an isolated SDP Test environment from ICT management; availability and licence are not confirmed. The demo must clearly distinguish prepared drafts from real tickets; no fabricated success response or ticket ID.

Develop the actual adapter against documented contracts and code evidence. Where needed, use small synthetic fixtures or in-process test doubles within focused automated tests for validation, authorization, confirmation binding, idempotency and error handling. Do not introduce a standalone Mock API, simulator service, permanent fake adapter, mock-only dependency or separate vendor replica solely for the demo. Tests remain deterministic and isolated; no live Production calls in routine CI. Deferring external verification does not waive TDD, contract tests, negative tests, Definition of Ready/Done or security review.

Production read-only discovery requires explicit system-owner permission, a least-privilege credential, verified effective read scope, approved data handling and controlled request limits. Do not run experimental write calls, use test accounts to generate unapproved Production effects, or enable real ticket submission before isolated or equivalently controlled owner-approved non-production validation and applicable release/security gates. Keep writes disabled by default at trusted execution boundaries, not merely hidden in UI. The same real adapter is validated when the Test environment is available. If an isolated environment is not available, real submission remains blocked unless an explicitly reviewed alternative provides equivalent safe evidence; no automatic Production fallback.

## Consequences

- Reuse reduces duplicated business logic, infrastructure and catalogue maintenance; source-specific contract work and template mappings remain necessary.
- A draft-first demo allows meaningful delivery before SDP Test provisioning; late discovery of contract differences may require adapter changes.
- Explicit confirmation, durable execution state and reconciliation reduce unsafe duplicate actions but cannot guarantee remote exactly-once effects without destination support.
- Security and source-owner reviews may block specific integration paths or templates independently of progress elsewhere. Staged rollout preserves the agreed Phase 1 scope, not simultaneous enablement.

## Security, Privacy, and Data Ownership

R3 design direction only. Preserve ADR-0003, ADR-0006, ADR-0010, ADR-0011 and ADR-0012. Use least-privilege workload/delegated credentials, trusted portal and requester mapping, parameter/schema validation, scoped authorization, safe HTML/file/URL handling, bounded pagination/requests and audit of actor, approval, resource, action and outcome. Do not expose credentials, raw sensitive records or private security findings in Git, jobs, logs or model context. Source authorization alone does not authorize external model transfer. Validate actual installed SDP security/patch status and upgrade requirements with the owner before operational enablement. No production access, security approval or configuration change is granted by this ADR.

## Validation and Revisit Conditions

Before implementing affected identity/action/source behavior, establish proportionate owner/Security-reviewed executable contracts and OpenSpec changes; preserve existing mandatory release gates. Record actual versions, sanitized contract evidence, environment, commands and results, not inferred capabilities.

- Confirm deployed SDP build, supported API routes, token role/scopes, portal/requester/template mappings, field and approver rules, operation-level responses, attachment handling, pagination and safe reconciliation. Review relevant advisories and patch status; no automatic upgrade authorization. Start with one simple ICT template and a representative complex template, then validate each enabled domain.
- Obtain DEEP owner and independent Security review of ADR-0006 executable issuance/delegation and identity/business-rule APIs; verify denial, revocation, actor/subject/tenant scope, no credential leakage and safe unavailable behavior.
- Confirm selected DeepCMS/Solutions source contracts, effective permissions, ownership, revision/publication, unpublish/deletion and media behavior. Review current DeepCMS revision after refactoring; test incremental sync/reconciliation on approved data.
- Verify draft/confirmation binding, missing/stale approval, forged portal/requester, changed template, repeated/concurrent dispatch, destination error, ambiguous timeout, reconciliation, partial attachments, and denied status access. Use focused isolated tests before live validation; verify real integration behavior in an approved isolated Test environment before enabling writes.
- Keep Q-03/Q-05 executable contracts and evidence open; Q-04 and Q-06 retain prior accepted directions with concrete identity/source contracts and security review pending. Q-09 selects orchestration/dispatch details; Q-11/Q-13 cover readiness and compatibility. Revisit if vendor limitations, identity policy, missing Test infrastructure or measured complexity make this approach insufficient.

No implementation, runtime scaffold, dependency installation, new credentials, network changes, source activation, operational API calls or Production writes are authorized by this decision.

## Discovery References

- [Matters portal mapping](https://github.com/Dana-Energy/matters/blob/ee4febb817eecf3fe6614847c5534ddff8a223eb/src/hooks/common/useTicketingPortal.ts)
- [Matters ticketing service](https://github.com/Dana-Energy/matters/blob/ee4febb817eecf3fe6614847c5534ddff8a223eb/src/services/ticketing.ts)
- [DEEP SCM controller](https://github.com/Dana-Energy/DEEP/blob/b927d00c8d58d31bd0ccb932f17eb9ee40085669/DeepServer/DeepServer/src/Host/Controllers/SCM/SCMController.cs)
- [DeepCMS integrations](https://github.com/Dana-Energy/DeepCMS/blob/71d3e134980c6fd2347623d53c44ba46546757ef/docs/integrations.md) and [content model](https://github.com/Dana-Energy/DeepCMS/blob/71d3e134980c6fd2347623d53c44ba46546757ef/docs/content-model.md)
- Product Owner-provided SDP About, REST API Documentation and portal screenshots; explicit portal mapping and Production-only environment confirmation in discovery.

These are source-level and stakeholder observations, not executable contract, integration or security test evidence.
