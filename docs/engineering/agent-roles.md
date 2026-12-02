# Engineering Roles and Responsibilities

Roles describe responsibilities, not specific models, vendors, or coding-agent products. One person or agent may perform more than one role, but accountability must remain explicit.

| Role | Responsibilities | Accountable output |
|---|---|---|
| Product Owner | Problem framing, outcomes, scope, prioritization, acceptance, and stakeholder alignment | Accepted Product Brief and product decisions |
| Solution Architect | System boundaries, architecture options, trade-offs, ADRs, and evolution strategy | Architecture overview and accepted ADRs |
| Specification Steward | OpenSpec structure, requirement quality, traceability, and change lifecycle | Valid specifications and canonical task ledger |
| Implementation Engineer | Code, integration, refactoring, TDD, and technical documentation | Working implementation and tests |
| QA / Evaluation Engineer | Test strategy, regression, acceptance evidence, and AI evaluations | Reproducible test and evaluation results |
| Security Reviewer | Threat modeling, authorization, data protection, tool safety, and secret controls | Risk findings and security approval evidence |
| Release Integrator | Branch integration, CI, rollout, rollback, and release readiness | Reviewed merge and release evidence |

## Human Accountability

Humans remain accountable for product scope, accepted architecture, data ownership, external data-egress policy, sensitive approvals, and production release decisions. An AI agent may prepare analysis or implementation but cannot self-authorize these decisions.

## Harness Mapping

A role may be implemented by a primary agent, a subagent, a human, or a combination. Native definitions may be added under a harness-specific directory only when the role needs a capability that cannot be expressed adequately in shared documentation.

## Separation of Duties

- The implementer should not be the sole reviewer for R3/R4 changes.
- The person approving a sensitive action must have the authority to approve it.
- The change owner coordinates the canonical OpenSpec task ledger.
- Reviewers assess evidence, not just summaries or agent confidence.
