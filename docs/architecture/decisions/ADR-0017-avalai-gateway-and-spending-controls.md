# ADR-0017: Use AvalAI through a conditional LiteLLM gateway with shared spending controls

- **Status:** Accepted. [ADR-0024](ADR-0024-bounded-agent-and-responses-api.md) supersedes the initial Chat Completions path and conditional gateway choice. Apply the gates below to Responses and embeddings.
- **Date:** 2026-12-28
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved the direction. Engineering, Operations, Finance, data owners and independent Security review of the executable design remain pending.
- **Related:** [Q-08](../../product/open-questions.md), [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [ADR-0014](ADR-0014-sql-server-first-persistence.md), [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md), [ADR-0016](ADR-0016-llmops-observability-and-evaluation.md)

## Context and Problem Statement

The Product Owner confirmed AvalAI API access. Approved projects, model routes, upstream processing terms, tariff and SLA are unverified. The initial estimate is fewer than 1,000 AI requests per day. Peak concurrency and paid calls per request are unknown. Additional products, a second provider and local inference are possible, with no committed demand. This decision refines ADR-0011 and preserves its security and egress gates.

## Decision Drivers

Keep provider credentials isolated, enforce one production spending limit across paid routes and reconcile charges without replaying actions. Prefer reliable streaming and tool contracts, low operating cost for a small team and transferable experience in provider integration, cost control and recovery.

## Considered Options

| Option | Benefit | Trade-off |
|---|---|---|
| Direct AvalAI via a thin OpenAI-compatible Python client | Best control of provider headers and errors, fewer services and no proxy hop | The application must meet the same independent budget and credential requirements. Avoid building a custom gateway. |
| LiteLLM Python SDK in the application | Multi-provider translation without another service | Couples API and worker upgrades to the [SDK dependency graph](https://github.com/BerriAI/litellm/blob/v1.115.1/pyproject.toml) and does not centralize secrets or spending across processes. |
| Isolated LiteLLM Proxy OSS | Central service keys, routing and shared budgets with independent upgrades | Adds a failure boundary, PostgreSQL operations, patching and possible loss of provider-specific semantics. |

The strongest case for direct integration is a single provider and limited operations capacity. Shared spending control and credential isolation justify validating the proxy first. Compare the same fixtures directly to identify where translation changes behavior.

## Decision Outcome

- Use the trusted Model Access module and an OpenAI-compatible client. Prefer self-hosted LiteLLM Proxy OSS with AvalAI first. Start validation with [chat completions](https://docs.avalai.org/en/api-reference/chat) and [embeddings](https://docs.avalai.org/en/api-reference/embeddings) behind reviewed capability aliases. The [compatible endpoint](https://docs.litellm.ai/docs/providers/openai_compatible) is a candidate integration. No specific model, route or external transfer is approved.
- Keep routing deterministic. Only allow evaluated destinations. A second model on AvalAI cannot cover an AvalAI outage. Never change embedding spaces without a compatible index generation. Retain authorized search and ordinary forms where available. No automatic direct bypass, second gateway or parallel active provider is approved.
- Bound retries, timeouts and concurrency across the client, agent, gateway and worker. Respect provider backoff. Assemble streamed tool arguments completely before schema and permission checks. Preserve ADR-0015 approval and reconciliation rules for external actions.
- Prefer dedicated PostgreSQL for gateway virtual keys, budget and spend state. The [gateway schema](https://github.com/BerriAI/litellm/blob/v1.108.35/litellm/proxy/schema.prisma#L1-L3) justifies this exception to SQL Server first. Application and conditional MLflow data stay in separate SQL Server databases. Use isolated Valkey for [shared counters](https://docs.litellm.ai/docs/proxy/coordination_redis) when multiple gateway processes or replicas require coordination, subject to compatibility tests. Do not share Celery broker state or enable semantic response caching.
- Give API, ingestion and evaluation workloads distinct scoped credentials. Limit the pilot to service identities, without employee keys or individual quotas. In testing, require attributed usage reports and alerts. Do not depend on a database-free proxy for budget enforcement.

### Production spending policy

Put every paid application route and workload under one [team budget](https://docs.litellm.ai/docs/proxy/team_budgets) per production environment. Stop admitting new paid calls once recorded spend reaches the cap. Only previously admitted work may incur a bounded, explicitly agreed overrun. Confirm unit, cap, reset window, tariff, rounding, conversion, maximum concurrency, per-call limits and overrun allowance with Finance and Operations before acceptance. None is numerically fixed here.

Validate [reservation](https://docs.litellm.ai/docs/proxy/budget_reservation) and [fail-closed enforcement](https://docs.litellm.ai/docs/proxy/fail_closed_budgets). [Whole-proxy limits](https://docs.litellm.ai/docs/proxy/proxy_budget) lack those safeguards. [AvalAI limits](https://docs.avalai.org/en/guides/organizations/budgets-and-limits) cover only that provider. Block unpriced paid routes and stop paid calls when budget state cannot be verified. A missing estimate can [skip reservation](https://github.com/BerriAI/litellm/blob/v1.108.35/litellm/proxy/spend_tracking/budget_reservation.py#L303-L313).

Use gateway estimates for admission, OpenTelemetry and MLflow for analysis, and [settled provider transactions](https://docs.avalai.org/en/resellers/cost-tracking-guide) for reconciliation. Correlate operation, attempt, idempotency key, provider request and transaction IDs. Count each charge once across spans. Keep pending or missing charges unresolved. Preserve tariff version, settlement currency and exchange rate separately.

## Consequences

A single policy boundary reduces duplicate integration code. A compromised or unavailable gateway affects all paid inference. Qualify upgrades independently, run [migrations](https://docs.litellm.ai/docs/proxy/database_migrations) once with separate privileges and verify rollback, key recovery and reconciliation before restoring paid access. No performance advantage or availability target has been demonstrated.

## Security, Privacy, and Data Ownership

R3. Only trusted workloads call the gateway. Restrict outbound destinations and accepted headers. Keep provider inference secrets in the gateway, administrative credentials off the serving path and finance credentials in a separate least-privilege reconciliation process. Deny caller overrides of destinations, credentials, model IDs and logging policy. No gateway access to business systems, application databases or protected files. The backend owns authorization, approval and audit.

Verify [route-specific data controls](https://docs.avalai.org/en/guides/data-controls), upstream providers, geography, retention, deletion, secondary use, legal terms and organizational approval before sending data. Review the exact [OSS licence and exceptions](https://github.com/BerriAI/litellm/blob/v1.108.35/LICENSE), [feature entitlements](https://docs.litellm.ai/docs/enterprise), dependencies, advisories, signatures and pinned digest against [infrastructure constraints](../governance.md#infrastructure-independence-hard-constraints). Apply ADR-0011's supply-chain review including the [March](https://github.com/advisories/GHSA-92x9-889m-jgmw) and [October](https://docs.litellm.ai/blog/security-incident-oct-21-2026-attack-chain) incidents. Source references are evidence, not version pins.

## Validation and Revisit Conditions

### Integrated gateway acceptance criteria

Extend the same [Q-13B spike](ADR-0008-python-runtime-toolchain-baseline.md) and [Q-10 fixtures and evidence](ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria). Use synthetic cases and isolated non-production stores. Run a direct reference request and the proxy equivalent only on authorized test routes from the target network. Record versions, configuration revisions, sanitized observations and failures once. No separate task ledger.

| Gate | Required evidence for acceptance |
|---|---|
| Provider contract | All required Persian chat, streaming, structured output, tool ID and argument, cancellation and embedding cases pass. Reject malformed or incomplete output safely. Verify dimensions and retrieval compatibility. Compare p50, p95, time to first token, errors and resource use against the direct baseline and agreed limits. |
| Retry and billing | Verify upstream receipt of `Idempotency-Key` and correlation of `avalai-request-id` or the original request ID, including streaming and timeout paths. The [generic forwarding filter](https://github.com/BerriAI/litellm/blob/v1.108.35/litellm/proxy/litellm_pre_call_utils.py#L1500-L1519) omits the idempotency header. Test exact replay and changed payload conflicts against [AvalAI semantics](https://docs.avalai.org/en/api-reference/organization-management). Reconcile 409 conflicts instead of blindly retrying. Require one retry owner, no duplicate charge, no partial-stream or action replay and no unexplained settled cost difference beyond approved rounding. |
| Aggregate limit | Race API and worker calls near the cap across all paid routes. Include retries, cancellations, delayed settlement, resets and restarts. Require zero newly admitted paid calls at or above the recorded limit and measured overrun within the approved allowance. Verify alerts and attribution. No acceptance without an agreed unit and bound. |
| Outage and recovery | Exercise provider, gateway, database, counter and telemetry outages, including stale counters after restore. Demonstrate bounded failure, no unapproved fallback, independent audit and no paid access on unverifiable state. Verify backup, migration, credential rotation and reconciliation against retained records. |
| Security and independence | Require zero unauthorized calls, sensitive canaries in exports or unexpected outbound connections. Verify clean install, restart and restore from approved internal artifacts without paid features or vendor connectivity. Test approved cloud inference separately. |

If safe header handling requires a private fork, costs cannot be reconciled, the budget gate fails, or security, staffing or measured overhead is unacceptable, stop adoption. Reassess direct AvalAI under the same controls and obtain approval before switching. No implementation, spike execution, infrastructure change or production release is authorized by this decision.
