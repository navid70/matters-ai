# Tasks

Navid Talebi is Product Owner and sole change owner. Keep all executable tasks open through verified handoff.

## 1. Discovery and documentary readiness before handoff

- [x] 1.1 Recorded Product Owner acceptance of the [reference case](design.md#synthetic-reference-case), including the ICT guide, expected answers and citations, audience, draft rules and ordinary form comparison.
- [x] 1.2 Reviewed the [design](design.md) and both spec deltas against the [threat model](../../../docs/security/threat-model.md) for identity, files, history, retention, feedback, audit, incomplete responses, service access and egress. Documented owners, blocked paths and negative cases, including denied egress and feedback after restore. Independent Security approval remains in 2.3.
- [x] 1.3 Completed the [documentary review](../../../docs/product/open-questions.md#documentary-readiness) for the R3 scope, conditional decisions, release gates and blocked paths. Strict OpenSpec and local link validation passed. Execution, independent Security review and transfer remain open.

### Next stage before handoff

- [ ] 1.4 Complete the [technical decision review](../../../docs/product/open-questions.md#technical-decision-review). The Product Owner accepted package 1 in [ADR-0023](../../../docs/architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md), package 2 in [ADR-0024](../../../docs/architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md) and package 3 in [ADR-0025](../../../docs/architecture/decisions/ADR-0025-runtime-workers-and-local-development.md). Package 4 remains open. Verify each outstanding choice has a justified decision or an explicit destination evidence requirement with owner, acceptance criteria and fallback. Record Product Owner acceptance before handoff.

## 2. Destination repository after verified transfer and authorization

- [ ] 2.1 Run [local Q-13B](../../../docs/engineering/toolchain.md#shared-acceptance-evidence) on Windows before scaffolding. Record reviewed Python compatibility, locked tooling, OpenAPI generation and TypeScript compilation results.
- [ ] 2.2 Test text PDF extraction and native article, guide and FAQ revisions with synthetic cases. Verify RTL order, code and table integrity, original locations and rejection of scans and unsupported inputs.
- [ ] 2.3 Obtain ICT, DEEP, SDP, data-owner and independent Security review before affected implementation. Check contracts, threat model, retention, audit and denial cases against the documented boundaries. Keep unapproved paths disabled.

- [ ] 2.4 Write failing permission and contract tests first. Implement scoped identity and separate document and template checks. Verify all four access combinations, wrong tenant, expired identity and stale template rejection.
- [ ] 2.5 Test then implement expert upload, native editing, approval and outbox logic. Use isolated tests for page and section fidelity, rejection, interrupted dispatch, unroutable messages, broker loss, worker crashes, lost and duplicate delivery, replacement, withdrawal, audit and denial through old links. Verify persistence in 3.2.
- [ ] 2.6 Test then implement Persian guidance and feedback in Matters. Verify grounded PDF and native citations, neutral absence, direct requests, negative and positive feedback, explicit resolution, interrupted generation, revoked access before disclosure, audit versus telemetry outages and no automatic draft or paid replay.
- [ ] 2.7 Test then implement explicit selection and editable private previews against the versioned fixture. Check invalid printer ID, missing fields, edits, forged identity, cancellation, retry, new equipment requests and independently authorized form fallback during AI outages. Assert zero SDP writes.
- [ ] 2.8 Test then implement history and explicit conversation-owned saves. Use isolated tests for resume on a second device, unsaved edits, stale writes, permission changes, save retries, deletion racing with saves, feedback expiry and blocked reuse after deletion. Verify database races and restore in 3.2.
- [ ] 2.9 Run personal tests on Windows with WSL2 and Linux containers. Verify worker recovery with RabbitMQ and Linux volumes. Record local results and blocked paths separately. Run [BM25, dense and RRF ablation](../../../docs/ai/evaluation-strategy.md#phase-1-retrieval-comparison) and the [direct versus agentic evaluation](../../../docs/ai/evaluation-strategy.md#phase-1-agent-evaluation) on approved inputs. Use recorded responses offline. Require separate permission for route-dependent tests.

## 3. Destination qualification before organizational testing

- [ ] 3.1 Verify [Linux host readiness](../../../docs/architecture/decisions/ADR-0018-phase-1-deployment-and-recovery.md#before-organizational-testing) with Infrastructure. Complete the [driver qualification](../../../docs/engineering/toolchain.md#sql-server-driver-qualification) and [ADR-0019 gates](../../../docs/architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md#validation-and-revisit-conditions) on isolated SQL Server. Qualify mssql-python first and require the same evidence for pyodbc if needed. Restrict unqualified drivers to isolated qualification tests with synthetic data.
- [ ] 3.2 Test the SQL Server integration with the qualified driver. Verify atomic revision and outbox writes, recovery after interrupted dispatch, concurrent saves and deletion, and that restore cannot revive deleted content, linked feedback or revoked access.
- [ ] 3.3 Run both capabilities end to end in isolation with versioned synthetic cases. Compare time and correctness against the baseline. Verify migration recovery, bounded database use during streaming, no denied content in model or telemetry, zero external calls or bypass for an authorized reader without route approval, no false success, independent audit, blocked publication and saves during audit failure and safe disablement. Verify [gateway acceptance](../../../docs/architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md#integrated-gateway-acceptance-criteria) for Responses and embeddings with separate live authorization. Record R3 review, CI and OpenSpec verification evidence before archive.
