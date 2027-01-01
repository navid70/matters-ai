# Initial Threat Model

## Status

Initial product-level threat model, based on the approved Product Brief and accepted data/action boundaries. It is not a completed implementation threat model. Update it when the identity, runtime, APIs, storage, or deployment topology are selected.

## Assets

- Employee identity, roles, domains, and permissions.
- Organizational documents, knowledge sources, and source metadata.
- Ticket content, attachments, status, and operational workflows.
- Service credentials, API tokens, and model-provider credentials.
- Prompts, model outputs, tool definitions, and approval state.
- AI-owned conversation, ingestion, evaluation, and audit data.

## Trust Boundaries

1. Employee browser and Matters UI.
2. Authenticated Matters session and AI backend.
3. Backend policy enforcement and agent orchestration.
4. Knowledge ingestion and retrieval services.
5. Existing enterprise systems such as ServiceDesk Plus, DEEP, and Strapi.
6. Model Gateway and any external model provider.
7. Repository, CI, developer workstations, and coding-agent tools.

## Threat Scenarios and Required Mitigations

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Direct or indirect prompt injection in user input or retrieved content | Policy override, data disclosure, unsafe tool calls | Treat content as untrusted; isolate instructions; enforce authorization outside the model; test injection scenarios |
| Cross-user, cross-domain, or cross-tenant retrieval leakage | Confidential data exposure | Permission-aware retrieval, source metadata, isolation tests, cache partitioning and invalidation |
| Model requests an unauthorized tool or changes arguments | Unauthorized system action | Tool allowlist, schema validation, backend authorization, bounded capabilities, audit |
| Forged, stale, or ambiguous user approval | Unapproved ticket submission | Bind approval to exact action payload; expire approval; reauthorize at execution |
| Duplicate or partially completed ticket submission | Duplicate records or inconsistent user state | Idempotency, authoritative response handling, reconciliation, and explicit failure states |
| Malicious URL or document parser input | SSRF, parser exploit, resource exhaustion | URL allowlists, network egress restrictions, safe parsers, size limits, scanning, isolation |
| Sensitive data sent to an external model provider | Data leakage or policy violation | Authorized necessary context, approved route and processing terms, applicable classification/owner restrictions and targeted redaction where required; no implicit external approval |
| Secrets exposed in source, logs, or CI | Unauthorized access and persistence | Secret manager, least privilege, secret scanning, rotation and incident response |
| Model or prompt regression | Incorrect answers, fabricated citations, unsafe behavior | Versioning, evaluation dataset, regression gates, monitoring and rollback |
| Compromised or overprivileged coding agent | Unauthorized repository or environment changes | Least-privilege permissions, reviewed diffs, protected future PR workflow, no secrets in prompts, audit |

## Identity and Delegation Threats (ADR-0006)

The following are design requirements, not implemented controls or a completed security review.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Token substitution, audience confusion or algorithm/key misuse | Unauthorized service access | Resource-specific credentials; validate signature, configured issuer, audience, expiry, token type and required claims; trusted JWKS and rollover; never share legacy signing secrets |
| Confused deputy or excessive token exchange privileges | Unauthorized downstream access | Authenticate workload; constrain subject, actor, tenant, audience and scope; independently authorize operation at its owner |
| Revoked session, disabled account or stale permission cache | Access after authority withdraws permission | Reviewed token status/revocation and cache invalidation contract; reauthorize sensitive operations; fail closed when necessary |
| Browser token theft or unsafe client credentials | Session impersonation | Short-lived resource token, reviewed browser/session storage, XSS/CORS controls, no confidential client secret or refresh token in AI |
| Job payload impersonation or credential retention | Unapproved asynchronous actions | Distinct workload/user delegation, no serialized user credentials, current authorization and exact approval revalidation |
| Tenant spoofing, unsafe identity mapping or cache reuse | Cross-domain disclosure | Trusted subject/tenant mapping, resource-scoped policy, permission-aware retrieval and cache isolation tests |
| Identity authority outage or signing-key rotation | Protected operations unavailable or unsafe bypass | Bounded retries and key caching, monitored rollover, deny unauthorized fallback, explicit failure behavior |

## Knowledge Governance and Ingestion Threats (ADR-0010)

The following are design requirements; independent security review of executable source contracts and controls remains pending. See [ADR-0010](../architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md).

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Untrusted source ACL mapping, overly broad connector privileges or unauthorized publication | Cross-domain disclosure | Verify source contracts and ownership; restrict workload identities; use source-constrained resource policy and authorized review/publication |
| Revoked or withdrawn content remains in index, cache, history or citations | Unauthorized reuse or disclosure | Recheck current policy/eligibility, bound freshness, invalidate access independently of artifact cleanup, deny when authorization is unknown |
| Another device saves stale edits or replays a request after conversation deletion | Lost work or restored private content | Revalidate tenant, owner, live parent and template on every save. Atomically check the expected version and deduplicate retries. Verify deletion wins against delayed updates and restores. |
| Blocking database work outlives a cancelled stream | Pool exhaustion or unconfirmed writes | Bound checkout and statement waits. Keep connections out of external waits. Reconcile uncertain commits by operation ID before retry. |
| Partial model output or access loss before delivery | Unsupported guidance or disclosure | Withhold protected guidance until complete and reauthorized. Never recover incomplete output as a message, tool instruction or draft. |
| Duplicate/stale jobs, missed source deletion or partial index activation | Incorrect or ineligible knowledge exposed | Version-aware idempotency, reconciliation, supersession guards and complete-revision activation |
| Document/URL parser exploitation, resource exhaustion, forged webhooks | Unauthorized network access or service disruption | Approved destinations, SSRF controls, input validation and quarantine, limited parser resources/privileges, authenticated event validation and reconciliation |
| Corrupted PDF reading order or table relationships, forged provenance or conflicting policy | Incorrect grounded-looking advice | Source-faithful PDF and native evidence, extraction/quality gates, traceable revisions, domain review and abstention |
| Unauthorized content exposed to rerankers, embeddings, vision or evaluator providers | External disclosure | Trusted authorization where applicable, approved workload permissions and Q-08 egress policy; no implicit provider approval |
| Compensating security failures with aggregate quality scores or AI approval | Unsafe publication | Non-overridable hard gates, human approval when required, calibrated evaluations and negative tests |

## Model Gateway, Data and Tenant Threats (ADR-0011 / ADR-0012 / ADR-0014 / ADR-0017 / ADR-0024)

Design requirements under [ADR-0011](../architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md), [ADR-0012](../architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md), [ADR-0014](../architecture/decisions/ADR-0014-sql-server-first-persistence.md), [ADR-0017](../architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md) and [ADR-0024](../architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md). Executable controls and independent Security review are pending.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Gateway artifact compromise or credential/route override | Provider credential theft or unauthorized egress | Verified approved immutable artifact, advisory review, trusted workload authentication, explicit route/parameter allowlists, isolated secrets/admin and restricted egress |
| Unapproved upstream provider, logging/callback or retry replay | Unauthorized disclosure or duplicate effects | Route-specific terms and approval, payload minimization, controlled telemetry and retry boundaries, authoritative action-state checks |
| Stored provider state or incomplete tool streams bypass current checks | Revoked evidence reused or invalid action proposed | Use `store=false`, no provider conversation chain, reauthorize local history, validate complete items and enforce sequential read-only demo tools |
| Readable normalized text in Qdrant payloads or snapshots | Protected knowledge copied, retained or restored outside its audience | Minimize indexed text, restrict network and backup access, enforce source retention and deletion, test direct ID reads and recheck eligibility after restore under [ADR-0023](../architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md) |
| Stale Qdrant candidate, partial activation or inconsistent restore | Invalid or unauthorized evidence | Authoritative SQL Server access/revision checks, versioned idempotent index updates, reconciliation and fail-closed retrieval |
| Tenant context spoofing, RLS bypass, shared index or file/cache leakage | Cross-tenant or cross-domain disclosure | Trusted tenant context, non-bypass runtime roles, filters on all retrieval branches, source-constrained backend authorization, partitioned storage and negative tests |
| Incompatible embedding or failed index migration | Incorrect retrieval or availability loss | Versioned embedding/index generations, staged evaluation, controlled activation and recovery |
| Lost idempotency key or ambiguous provider outcome | Duplicate charges or replayed work | Correlate attempts to provider transactions, reconcile conflicts and prevent automatic replay |
| Unpriced route, stale counter or unscoped credential | Unbounded spend across services | Scope every paid route to the shared budget, reject unverifiable spend and reconcile before recovery |

## Agent and worker threats (ADR-0015)

Apply [ADR-0015](../architecture/decisions/ADR-0015-agent-orchestration-and-background-processing.md) to tool calls and background work.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Excessive or parallel tool calls | Cost escalation or bypass of approval | Shared request budgets, typed allowlisted tools, invocation-time authorization and independent backend confirmation |
| Forged or stale work item | Unauthorized processing or publication | Private authenticated RabbitMQ, validated identifiers only, trusted worker identity, current tenant, ACL and revision checks |
| Lost message, duplicate delivery or worker crash | Missing updates, stale evidence or repeated side effects | SQL outbox, routing checks and publisher confirms, reconciliation, idempotent handlers, guarded activation and no automatic replay of uncertain paid calls or SDP writes |

## Integration and Action Threats (ADR-0013)

Design-level controls under [ADR-0013](../architecture/decisions/ADR-0013-enterprise-integration-and-action-architecture.md); executable contracts and independent Security review remain pending.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Incorrect portal/requester mapping, stale template rules or untrusted tool fields | Cross-domain disclosure or incorrect ticket | Trusted scoped mapping, source rules, server-side validation and reauthorization; no implicit portal default |
| Ambiguous remote write, duplicate dispatch or fabricated success | Duplicate or misleading ticket outcome | Exact draft confirmation, durable execution intent, operation-level success and authoritative ID; no blind retry, verified reconciliation |
| Development/demo call reaches Production write endpoint | Unapproved operational effects | Writes disabled until safe live validation and approvals; isolated tests, no live Production CI, approved least-privilege read-only discovery |

## Observability and evaluation threats (ADR-0016)

Apply [ADR-0026](../architecture/decisions/ADR-0026-llmops-and-evaluation.md) and the [integrated controls](../architecture/decisions/ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria) across the API, gateway, workers and analysis tools.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Automatic capture of input, output or error payloads | Sensitive text in logs, traces or artifacts | Allowlist metadata at source and verify zero sensitive canaries on success and failure |
| Broad experiment access or lost auth state | Unauthorized reads, writes or trace ingestion | Explicit tracking and auth stores, default deny, scoped grants, negative UI/API/OTLP/artifact tests and permission restore |
| Recovery from a snapshot taken before deletion or revocation | Expired samples or protected content reappear | Reconcile against independent current evidence before reopening access. Quarantine unverifiable records and derived copies |
| Untrusted feedback or mutable prompt alias | Poisoned evaluation or unreviewed production change | Reviewed labels, immutable Git revisions and regression checks before promotion |
| Export outage, duplicate spans or lost audit | Blocked work, incorrect spend or untraceable actions | Bounded export, usage reconciliation per attempt and independent mandatory audit. Block affected protected actions when required audit is unavailable. Keep independently authorized ordinary forms available. |

## Deployment and recovery

The [Q-11 design](../architecture/decisions/ADR-0018-phase-1-deployment-and-recovery.md) assigns operational checks and incident response to Infrastructure. Matters supplies application-level assertions. Security independently reviews the controls. No site enforcement has been verified.

| Threat | Potential impact | Required mitigation and evidence |
|---|---|---|
| Published port, shared administration or compromised ingestion process | Lateral access to production credentials or provider egress | Separate hosts and deployment permissions, least-privilege mounts, test denied traffic from each role and outside the host after restart |
| Compromised release, secret rotation failure or registry outage | Unauthorized code, leaked keys or failed recovery | Verify provenance and digest, deny stale credentials, rehearse offline rollback with compatible state |
| Restore resurrects withdrawn knowledge, expired samples, approvals or old spend | Disclosure, duplicate ticket or excess charges | Fence old hosts and external effects, reapply current policy and deletion records, reconcile missing attempts independently before resuming |
| Host loss silences local monitoring or a stuck worker still appears healthy | Silent outage and stalled ingestion | Off-host checks, progress and backup age alerts, timed failure and recovery drills with named responders |

## Security Assumptions to Validate

- [ADR-0006](../architecture/decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) accepts the enterprise identity and delegation direction. Confirm production issuer, token issuance/exchange, audience, scopes, subject/tenant mapping, workload authentication, revocation, key rotation, permission cache freshness and failure policy with DEEP owners and Security before implementation.
- Actual ServiceDesk Plus API permissions, version, licensing, and integration contracts must be verified.
- Verify Knowledge Hub roles, publication, file access and revocation with domain owners. Review external knowledge permissions and APIs only if connectors return to scope under [ADR-0020](../architecture/decisions/ADR-0020-phase-1-knowledge-scope.md).
- Actual model routes, upstream processing, retention/training terms, gateway artifact, egress controls and independent Security review require organizational approval under ADR-0011 and ADR-0017.
- Executable tenant/domain mapping, RLS, search filters, authoritative revalidation, file isolation and recovery require review under ADR-0012 and ADR-0014. No shared multi-tenant index/cache or second tenant is approved.

## Required Review Triggers

Revisit this threat model when adding a data source, model provider, tool, write operation, new domain, tenant boundary, external network path, or new form of persistent memory. R3/R4 changes require a reviewed threat-model delta before release.
