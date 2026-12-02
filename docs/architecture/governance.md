# Architecture Governance

## Purpose

Architecture governance keeps system boundaries, technology choices, data ownership, and operational trade-offs explicit and reviewable as Matters AI evolves.

## Decision Authority

- The Product Owner is accountable for product outcomes, scope, priorities, and acceptance.
- The Solution Architect leads technical discovery and prepares architecture options and recommendations.
- Security, data owners, operations, and affected system owners review decisions within their responsibility.
- A human decision owner accepts material architecture decisions. An AI agent may analyze and draft but cannot self-approve them.

## RFC and ADR

Use an **RFC** when a decision is broad, cross-team, high-impact, or has multiple viable options that need structured review. An RFC should describe the problem, constraints, options, security/privacy impact, data ownership, cost, operational impact, migration, rollout, and open questions.

Use an **ADR** to record the durable decision outcome, including context, alternatives, rationale, consequences, risks, and revisit conditions. The RFC is a decision proposal; the ADR is the accepted decision record.

Small local implementation choices do not require an ADR unless they create a durable boundary or meaningful future constraint.

## Decision Lifecycle

1. Identify the decision and its business or technical trigger.
2. Gather evidence from actual systems, APIs, workloads, licences, constraints, and stakeholders.
3. Separate facts, assumptions, options, and unresolved questions.
4. Create an RFC when cross-team review or structured option analysis is warranted.
5. Complete security, privacy, data ownership, cost, and operational review proportionate to risk.
6. Record the accepted outcome in an ADR with an explicit status and owner.
7. Link the ADR to affected OpenSpec changes and implementation work.
8. Validate the decision after implementation and revisit it when its stated conditions occur.

## Required Decision Content

Material decisions should address:

- Functional and non-functional requirements.
- Security, privacy, identity, authorization, and trust boundaries.
- Data ownership, classification, retention, and egress.
- Reliability, availability, recovery, scalability, latency, and observability.
- Developer experience, maintainability, operational burden, and migration cost.
- Licensing, support lifecycle, ecosystem maturity, and supply-chain risk.
- Cost, capacity, regional constraints, and relevant infrastructure limitations.
- Alternatives considered and why they were rejected.

## ADR Lifecycle

- ADRs are numbered sequentially and use the shared template.
- Accepted ADRs are immutable decision history. Do not silently rewrite a decision after implementation.
- A changed decision creates a new ADR that marks the previous one as Superseded and links to it.
- Proposed ADRs are not accepted architecture.
- Exceptions must have an owner, scope, expiry or revisit date, and compensating controls.

## Architecture Review Triggers

An ADR or formal architecture review is expected for changes to:

- Service boundaries, deployment topology, or inter-service communication.
- Identity, authorization, data isolation, or system-of-record ownership.
- Database, storage, indexing, retrieval, or caching architecture.
- Model provider, model gateway, agent orchestration, or tool execution.
- External data egress, sensitive data handling, or retention.
- Major dependencies or platform choices that create long-term constraints.
- Availability, disaster recovery, capacity, or cost envelopes.

## Avoiding Premature Architecture

Do not select microservices, workflow engines, vector databases, message brokers, model gateways, or orchestration frameworks solely because they are available. Require evidence that the capability is needed and compare the simplest viable option against the expected growth and operational cost.
