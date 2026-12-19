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

## Infrastructure Independence Hard Constraints

For all new or upgraded Matters AI infrastructure and runtime dependencies, the required production capabilities MUST be legally usable for internal commercial operations without purchasing a commercial licence, a foreign cloud account, online activation, periodic licence validation, or mandatory connectivity to a vendor-operated service. Self-hosting and a no-cost licence alone are insufficient: verify the exact edition, version, required feature entitlements, transitive dependencies and applicable licence and legal restrictions. Optional paid or hosted features must not be required for the accepted operating model. Do not bypass licence or access restrictions.

Infrastructure must support independent installation, operation, restart, recovery, backup/restore, maintenance and upgrades inside the approved internal network. Acquire verified, pinned artifacts and dependencies through approved channels and retain or mirror them internally; separate acquisition from runtime operation. Disable external telemetry and optional vendor integrations; default-deny public egress, including browser-side calls where applicable. Verify required functionality with vendor/public internet access blocked, including failure behavior, licensing and outbound traffic. Essential security, isolation, retention, audit and recovery capabilities must work in the permitted edition; do not compensate for unavailable paid capabilities by introducing a bespoke control plane or weakening required controls.

Approved cloud inference and related model calls remain governed exclusively by [ADR-0011](decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md); use only approved routes and handling policies. Existing enterprise source systems and development/CI services are not newly selected Matters AI runtime infrastructure; their existing contracts remain subject to applicable approvals and do not authorize new vendor-runtime dependencies. Apply the constraints to previously accepted conditional technology directions at their existing compatibility/security gates; preserve accepted ADR history and revisit through governance if a hard constraint cannot be met.

## Architecture Decision Quality Gate

Before recommending a material architecture or technology decision, apply this gate proportionately to its risk and reversibility. Record the evidence and rationale in the existing RFC/ADR, not a parallel document or approval ceremony.

1. Define requirements and hard constraints first. Distinguish current needs, approved long-term product needs, speculative growth and unknowns. Choose decision criteria and their relative importance before comparing candidates; do not invent scores or measurements.
2. Survey credible alternatives using current primary documentation, actual system evidence and relevant independent evidence where useful. Compare existing platform capabilities, mature libraries/SDKs, specialized services and custom development where viable; include doing less or deferring if appropriate. Explain material exclusions rather than exhaustively listing products.
3. Compare viable candidates on the same criteria, including capability/quality, total lifecycle cost (development, testing, operations, support, security, migration and replacement), maturity, compatibility, licensing, supply-chain exposure and operational constraints. Count custom code and operational complexity together, not just services or dependencies. Security, legal, authorization and other mandatory requirements are non-compensable gates.
4. Challenge the preferred option before seeking approval: state its strongest counterargument, material failure modes, when an alternative wins, and whether a mature tool removes more complexity than it adds. Challenge both an agent's initial preference and a stakeholder's preferred technology. Use independent review when warranted; disclose when it was unavailable and never substitute self-review for required independent security review.
5. Distinguish verified facts, documented capabilities, assumptions and measured results. Specify a bounded spike with representative workloads, required evidence, acceptance/revisit conditions and a fallback when a material uncertainty affects the choice. Mark conditional directions as such; human approval of direction is not evidence of executable readiness.

Use one coherent decision package for related choices. Routine reversible implementation choices do not require this full gate. Preserve existing review, OpenSpec, testing and approval requirements; do not reopen accepted ADRs absent a material finding or revisit trigger.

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

Do not select microservices, workflow engines, vector databases, message brokers, model gateways, or orchestration frameworks solely because they are available. Require evidence that the capability is needed. Prefer the lowest sufficient total system complexity and lifecycle cost across development, operations, security and evolution, not automatically the fewest services. A mature specialized component may be simpler overall than maintaining equivalent custom code; apply the Architecture Decision Quality Gate.
