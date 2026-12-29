# Tasks

## 1. Discovery and qualification before handoff

- [ ] 1.1 Assign one change owner. Review the synthetic procedure, example template and ordinary form baseline with Facility. Record expected page references, field rules, audience and confirmed resolution criteria.
- [ ] 1.2 Review identity, file, draft, service and egress boundaries with DEEP, data owners and independent Security. Update the threat model and record approved contracts, retention, audit behavior and negative cases before affected implementation.
- [ ] 1.3 After separate authorization, use these fixtures for the [driver comparison](../../../docs/engineering/toolchain.md#sql-server-driver-qualification) and [ADR-0019 gates](../../../docs/architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md#validation-and-revisit-conditions) in Q-13B. Qualify mssql-python first. Record observed results and any fallback trigger, require the same gates for pyodbc before use, resolve failures and verify [handoff readiness](../../../docs/product/open-questions.md#handoff-to-development).

## 2. Destination repository after verified transfer and authorization

- [ ] 2.1 Write failing permission and contract tests first. Implement scoped identity and separate document and template checks. Verify all four access combinations, wrong tenant, expired identity and stale template rejection.
- [ ] 2.2 Test then implement protected expert upload, approval and outbox-backed processing. Verify page fidelity, rejection, interrupted dispatch, lost and duplicate delivery, replacement, withdrawal, audit and denial through old links.
- [ ] 2.3 Test then implement Persian guidance and feedback in Matters. Verify grounded citations, neutral absence, direct requests and confirmed answer-only resolution with no automatic draft.
- [ ] 2.4 Test then implement explicit selection and editable private previews against the versioned fixture. Check invalid count, missing fields, edits, forged identity, cancellation, retry and independently authorized form fallback. Assert zero SDP writes.
- [ ] 2.5 Test then implement history and explicit conversation-owned saves. Verify two-device resume, unsaved edits, stale writes, permission changes, save retries and deletion racing with saves. Confirm restore cannot revive deleted content.
- [ ] 2.6 Run both capabilities end to end with versioned synthetic cases. Compare time and correctness against the baseline. Verify migration recovery, bounded database use during streaming, no denied content in model or telemetry, no false success, independent audit and safe disablement. Record R3 review, CI and OpenSpec verification evidence before archive.
