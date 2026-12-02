# Risk-Based Engineering Workflow

## Risk Assessment

Assign the highest applicable risk level. Consider data sensitivity, authorization impact, external exposure, blast radius, reversibility, operational criticality, and AI autonomy. The change owner proposes the level; a human reviewer may raise it.

| Level | Typical change | Required workflow |
|---|---|---|
| **R0 — Editorial** | Typo, wording, non-normative documentation correction | Focused diff review, link/format validation |
| **R1 — Low** | Non-behavioral UI or tooling change with limited impact | Root-cause/context inspection, focused tests, regression check |
| **R2 — Standard** | New user-facing behavior, business rule, API behavior, or normal refactor | Full OpenSpec change, TDD where behavioral, code review, OpenSpec Verify, CI |
| **R3 — High** | Identity, authorization, sensitive data, retrieval permissions, model egress, agent tools, ticket creation, database or cross-domain isolation | Full OpenSpec, ADR when architectural, threat model, security review, negative tests, integration/contract tests, AI evaluation where relevant, human approval |
| **R4 — Critical** | Irreversible migration, production-wide permission change, high-impact autonomous action, destructive operation, or major trust-boundary change | R3 controls plus formal human authorization, rollout controls, backup/recovery, rollback or compensating-action plan, staged execution and post-change verification |

## Required Risk Questions

- What data and users are affected?
- Can this expose data across users, domains, or future tenants?
- Does it change identity, authorization, or a system-of-record boundary?
- Can model output cause a state-changing action?
- Is the action reversible and idempotent?
- Can an attacker influence retrieved content, URLs, tool arguments, or external responses?
- What is the blast radius if the integration or model behaves incorrectly?
- What evidence proves the mitigations work?

## Risk-Based Gates

- R0/R1 may use lightweight documentation or test workflows when behavior is unchanged.
- R2 requires an OpenSpec change, appropriate tests, review, and verification.
- R3 requires explicit security review and threat modeling before release.
- R4 requires explicit human authorization before execution and a verified recovery strategy.
- A risk level does not waive the Definition of Ready or Done; it determines the depth of evidence and review.

## Escalation

If a change reveals a higher-risk data flow, permission boundary, external dependency, or irreversible effect during implementation, pause, update the risk assessment and OpenSpec design, and obtain the required review before continuing.
