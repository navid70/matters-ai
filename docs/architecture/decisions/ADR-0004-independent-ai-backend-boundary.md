# ADR-0004: Establish an Independent Matters AI Backend Boundary

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded; DEEP/API owner and Security review of the detailed identity integration contract remain required before implementation.
- **Related:** ADR-0003; Product Brief §§5–7 and §§10–13; Q-01; Q-04

## Context and Problem Statement

Matters AI is intended to grow from an employee-facing knowledge and ticketing assistant into a broader enterprise AI capability. The existing Matters frontend provides the employee experience, while DEEP already owns enterprise identity, authorization, and existing business logic. Embedding AI runtime responsibilities into DEEP would couple two different product and operational lifecycles. Running AI calls directly from the browser would expose privileged integration concerns and weaken trusted authorization and audit boundaries.

The architecture therefore needs a clear service boundary that allows Matters AI to evolve independently without replacing existing enterprise systems or forcing a rewrite of current Matters workflows.

## Decision Drivers

- Independent evolution, release, and scaling of AI capabilities.
- Preserve DEEP as the owner of existing enterprise identity, authorization, and business logic.
- Preserve Matters as the employee-facing product and avoid unnecessary migration of existing non-AI flows.
- Reuse existing system APIs and avoid duplicating business rules or system-of-record data.
- Keep the design extensible without prematurely adopting a microservices topology or selecting an unapproved technology stack.

## Considered Options

### Option 1 — Implement AI modules inside DEEP

- Advantages: direct reuse of existing identity and business services; fewer independently operated applications at the start.
- Disadvantages: couples AI runtime and release lifecycle to the enterprise business backend; increases the risk of mixing AI-specific dependencies and orchestration with existing business responsibilities; makes independent evolution and scaling harder.
- Operational and security implications: authorization reuse is convenient, but AI-specific runtime and failure modes become more tightly coupled to DEEP.

### Option 2 — Build an independent Matters AI backend

- Advantages: independent application and service boundary; independent release and scaling lifecycle; clear ownership of AI-specific capabilities; freedom to select the appropriate runtime later; reduced coupling to DEEP.
- Disadvantages: requires explicit API contracts, trusted identity-context propagation, server-to-server authentication, observability, and inter-service failure handling.
- Operational and security implications: the AI backend must not become a second identity or business-logic authority; authorization must be enforced at trusted backend boundaries.

### Option 3 — Call model providers and enterprise tools directly from the frontend

- Advantages: superficially simpler initial wiring.
- Disadvantages: exposes credentials or privileged integration details to the browser; weakens server-side authorization, audit, tool governance, and reliable action handling.
- Operational and security implications: unacceptable for the enterprise AI boundary.

## Decision Outcome

Adopt **Option 2 — an independent Matters AI backend**.

- **Matters Frontend** remains the employee-facing interface. Existing non-AI workflows and their current API integrations remain unchanged unless a separate approved change requires otherwise. AI-specific requests are sent to the Matters AI backend through its API.
- **Matters AI Backend** is an independent application/service boundary from DEEP. It owns AI-specific application capabilities such as agent execution, retrieval and RAG, AI-specific policy enforcement, tool integration, and related observability and evaluation.
- **DEEP** remains authoritative for the enterprise identity, authorization, and business logic it currently owns. The AI backend consumes approved DEEP APIs through authenticated server-to-server communication and must not duplicate DEEP business rules.
- The AI backend must not connect directly to DEEP's operational database to bypass DEEP's API, identity, or authorization boundary.
- Existing systems remain the systems of record for their respective operational data. In particular, ServiceDesk Plus remains authoritative for tickets, catalogues, workflows, and ticket status, consistent with ADR-0003.
- User identity and authorization context must be conveyed to the AI backend through a trusted server-side integration. The exact SSO, token exchange or delegation, claims, scopes, audiences, and authorization-check contract remain open and require DEEP-owner and Security review before implementation.
- Independence means a distinct application/service boundary and lifecycle. It does **not** decide whether the backend is internally implemented as a modular monolith or as multiple services; that question remains open under Q-02.
- This decision does not select a programming language, framework, database, vector store, model provider, orchestration framework, or physical deployment topology.

## Consequences

### Positive

- AI capabilities can evolve without forcing DEEP to adopt AI-specific runtime dependencies.
- Matters can adopt AI functionality while preserving existing non-AI user journeys.
- Business data ownership and identity responsibilities remain with their existing authoritative systems.
- Future AI capabilities can be added behind one controlled backend boundary before there is evidence to split internal modules into separate services.

### Negative / Trade-offs

- A separately operated backend introduces deployment, monitoring, and support overhead.
- Calls to DEEP and other enterprise systems introduce network latency and partial-failure scenarios.
- Identity-context delegation and permission consistency require explicit design and security testing.
- API contracts between Matters, the AI backend, and DEEP must be versioned and maintained.

### Risks and Mitigations

- **Incomplete DEEP API coverage** → perform API discovery with the DEEP owner; add or approve narrowly scoped APIs rather than bypassing the service boundary.
- **Incorrect identity or permission propagation** → define the token/context contract with Security and DEEP owners; validate issuer, audience, scopes, expiry, and user delegation; fail closed when context is missing or invalid.
- **Duplicate business logic** → keep DEEP-owned rules in DEEP and call its approved APIs.
- **Inter-service outage or timeout** → define bounded timeouts, safe retry/idempotency behavior, clear error handling, and observability; do not report an action as successful without authoritative confirmation.
- **Premature service decomposition** → keep the internal structure as simple as requirements allow; resolve Q-02 separately using operational evidence.

## Security, Privacy, and Data Ownership

- The model never receives enterprise credentials, API tokens, database credentials, or direct privileged execution capabilities.
- Browser code must not contain privileged DEEP, ServiceDesk Plus, or model-provider credentials.
- The AI backend must authenticate and authorize each request and tool invocation using trusted identity context; client-supplied role claims or prompt instructions are not authorization controls.
- Permission-aware retrieval must be enforced before protected content reaches the model or user.
- DEEP remains the authority for its existing enterprise identity, authorization, and business data. ServiceDesk Plus and other systems retain ownership of their own records.
- Any AI-owned persistence must be justified by a distinct AI-specific need and governed separately; this ADR does not approve a database or define the final AI data model.
- No direct connection from the AI backend to DEEP's operational database is approved by this decision.

## Validation and Revisit Conditions

Before production implementation, validate:

1. A documented, security-reviewed API contract between Matters, the AI backend, and DEEP.
2. Trusted user-context propagation with positive and negative authorization tests, including missing, expired, malformed, and insufficiently scoped credentials.
3. Server-side enforcement of AI-specific permissions and permission-aware retrieval.
4. Audit correlation across the frontend, AI backend, and DEEP without logging secrets or unnecessary sensitive payloads.
5. Failure behavior for DEEP/API timeouts, denied requests, and partial failures.
6. Evidence that DEEP-owned business logic is reused rather than copied into the AI backend.

Revisit this ADR only if the ownership of enterprise identity or business logic changes, DEEP cannot expose required capabilities through an approved API contract, or measured operational requirements show that this service boundary is no longer appropriate. Any change must be recorded through a new ADR; this accepted record remains immutable history.