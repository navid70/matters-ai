# Definition of Ready and Definition of Done

## Definition of Ready (DoR)

A change is Ready when all applicable criteria are satisfied:

- [ ] The user or business problem and intended outcome are explicit.
- [ ] Scope, non-goals, affected users, and affected domains are identified.
- [ ] Observable requirements and acceptance scenarios are recorded in OpenSpec.
- [ ] Dependencies, source systems, ownership, and external contracts are understood or explicitly tracked as blockers.
- [ ] The risk level is assessed using the risk-based workflow.
- [ ] Architecture decisions that materially affect the approach are accepted or the remaining alternatives are safely bounded.
- [ ] Security, privacy, data isolation, and threat-model implications are assessed for the change's risk.
- [ ] Verification methods and required test levels are identified.
- [ ] Rollback, recovery, or feature-disable strategy is defined where applicable.
- [ ] Human approvals and accountable owners are identified.

A change MUST NOT enter implementation when unresolved ambiguity could materially change behavior, security boundaries, data ownership, or the architecture. Minor uncertainties may be recorded as assumptions only when they do not change those outcomes.

## Definition of Done (DoD)

A change is Done when all applicable criteria are satisfied:

- [ ] All tracked OpenSpec tasks are complete and the task ledger is accurate.
- [ ] Implementation matches the accepted requirements and design.
- [ ] Applicable unit, integration, contract, E2E, security, and AI evaluation checks pass.
- [ ] Regression impact has been assessed.
- [ ] Security and privacy review is complete for the change's risk.
- [ ] Documentation, OpenSpec specs, ADRs, and operational guidance are updated.
- [ ] Observability, audit, and failure behavior are addressed where applicable.
- [ ] Migration, rollout, rollback, and recovery instructions exist where applicable.
- [ ] No secrets or unauthorized sensitive data are committed.
- [ ] CI and required quality gates pass.
- [ ] Verification evidence is recorded and review feedback is resolved.
- [ ] Human approvals required by policy are obtained.

## Risk Overrides

R3 and R4 changes require explicit security review and threat-model coverage. R4 changes also require an approved rollback/recovery plan and explicit human authorization before irreversible execution.

A passing test suite alone does not make a change Done if its specification, security review, operational readiness, or required approvals are incomplete.
