# ADR-0021: Complete discovery before executable qualification in the development repository

- **Status:** Accepted for handoff and validation sequence
- **Date:** 2026-12-30
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved the sequence. Engineering, Infrastructure, Security and system owners retain their gates.
- **Related:** [Handoff](../../product/open-questions.md#handoff-to-development), [toolchain](../../engineering/toolchain.md), [deployment](ADR-0018-phase-1-deployment-and-recovery.md), [ICT tasks](../../../openspec/changes/guide-ict-support/tasks.md)

## Context and Problem Statement

Development starts on the company Windows workstation. Infrastructure can be requested, but an approved Linux VM and isolated SQL Server environment are unconfirmed. Requiring executable evidence here would make the discovery repository a second development workspace.

## Decision Drivers

Keep a single source of truth, decide architectural boundaries before transfer and avoid blocking independent local work on server provisioning. Retain security, compatibility and release evidence at the point each dependency matters.

## Considered Options

- Qualify both platforms before transfer. This exposes incompatibilities earliest but couples discovery to provisioning and duplicates environment setup.
- Run a Windows spike here. This reduces local uncertainty but splits executable work and evidence across repositories.
- Transfer reviewed decisions once and qualify in the destination. This avoids duplicate work and permits local progress. Linux incompatibility may require rework, so keep local selections provisional and block affected integration until tested.

## Decision Outcome

Supersede only the timing and location of pre-scaffolding qualification in [ADR-0007](ADR-0007-python-fastapi-backend.md), [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md) and [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md). Preserve technical criteria and review responsibilities.

1. **Discovery.** Finalize product scope, architecture, contracts, engineering decisions, acceptance scenarios and the first OpenSpec change here. For each conditional choice identify its owner, primary option, fallback or disabled behavior, evidence and decision point. Resolve material design ambiguity before transfer. Check documentation and specifications only.
2. **Verified handoff.** Transfer one reviewed revision and verify it under the handoff rules. The destination then becomes authoritative. All application dependency installation, spikes, compatibility tests, benchmarks, scaffolding and development belong there.
3. **Local development.** Start Q-13B on Windows after authorization. Review local compatibility before scaffolding. Use synthetic inputs and recorded replies. Develop and personally test ready paths locally. Keep work requiring unverified systems or unresolved security contracts blocked. Infrastructure planning can proceed separately.
4. **Organizational testing.** After personal tests, qualify the target environment in isolation before admitting organizational users to Staging. Verify the release candidate against Linux, SQL Server and the enabled services. Apply [ADR-0018](ADR-0018-phase-1-deployment-and-recovery.md) for deployment, recovery and pilot gates. Production has separate approval.

## Consequences

Handoff readiness and implementation readiness are distinct. Apply the [Definition of Ready](../../engineering/definitions-of-ready-done.md) to the first change, identify blocked work explicitly and recheck before implementation. Transfer open tasks without marking them done. A successful Windows test cannot establish target compatibility.

## Security, Privacy, and Data Ownership

Keep owner and independent Security review before affected implementation. Require separate authorization for execution, live access and infrastructure changes. Keep real ticket writes disabled pending safe validation and release approval. No credentials, private documents or production fixtures travel with the handoff.

## Validation and Revisit Conditions

Record reproducible evidence in the destination against the [Q-13B criteria](../../engineering/toolchain.md#shared-acceptance-evidence) and [SQL Server gates](ADR-0019-backend-and-sql-server-data-access.md#validation-and-revisit-conditions). If a candidate fails, qualify its fallback under the same controls or block the capability. Reopen the decision if failure changes a trust boundary, system ownership or the accepted architecture.
