# ADR-0015: Bound agent decisions and run recoverable background work

- **Status:** Accepted. [ADR-0024](ADR-0024-bounded-agent-and-responses-api.md) supersedes the conditional agent framework choice. [ADR-0025](ADR-0025-runtime-workers-and-local-development.md) supersedes the worker and broker selection and the Valkey-specific checks.
- **Date:** 2026-12-27
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved the direction. Engineering, Operations, source owners and independent Security review remain pending for execution.
- **Related:** [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md), [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [ADR-0013](ADR-0013-enterprise-integration-and-action-architecture.md), [ADR-0014](ADR-0014-sql-server-first-persistence.md), [open questions](../../product/open-questions.md)

## Context and Problem Statement

The employee assistant needs grounded answers, clarification and authorized service discovery. A ticket draft can outlive a conversation. Document extraction, embedding, source synchronization, reindexing and evaluation can outlive an HTTP request. These activities have different failure and replay rules. The team has limited broker experience and no measured queue workload yet.

## Decision Drivers

Preserve permission-aware retrieval, deterministic action approval, bounded inference cost, API responsiveness and recoverable work. Prefer a small operating footprint on the accepted modular monolith and independent Python workers. Develop transferable skills in typed tools, evaluation and reliable message processing without adding infrastructure for training alone.

## Considered Options

| Option | Value | Trade-off and decision |
|---|---|---|
| Direct Python and model client | Predictable control for simple retrieval and business rules | Keep this path. A general custom agent loop would add middleware, error handling and tool protocol maintenance |
| LangChain create_agent | Configurable tool loop with middleware for ambiguous or multi-step requests | Preferred conditionally. Adds dependencies including LangGraph. PydanticAI is a credible typed alternative if compatibility or lifecycle cost fails |
| Direct LangGraph, MCP servers, Dify or multiple agents | More control, reuse or independent workflow tooling | Defer until a concrete graph, external tool consumer or measured product benefit justifies the additional state, security and operating boundaries |
| SQL Server work records and Python polling | Atomic intent with no external broker | Strongest simpler alternative for a few workloads. The team owns claiming, leases, recovery, fairness and scheduling. Avoid growing a general queue framework |
| Celery with Valkey | Python task distribution, concurrency and retries with a familiar Redis-compatible interface | Preferred conditional starting point. Visibility, memory pressure, delivery and recovery require validation |
| Celery with RabbitMQ | Mature AMQP delivery, publisher confirms and queue controls | First broker fallback. Adds AMQP and Erlang operations. Still requires durable intent and idempotent handlers |
| Hangfire with SQL Server | Existing [DEEP integration](https://github.com/Dana-Energy/DEEP/blob/develop/DeepServer/DeepServer/src/Infrastructure/BackgroundJobs/Startup.cs) and .NET expertise | [Job contracts](https://docs.hangfire.io/en/latest/background-methods/index.html) would add a .NET execution boundary for Python work. Production use in DEEP is unverified |
| DBOS, Procrastinate or Temporal | Durable steps or mature job recovery | Revisit for complex resumable workflows or justified additional stores. [DBOS atomic enqueue](https://docs.dbos.dev/python/reference/client#enqueue_in_transaction) cannot span the SQL Server application database and a separate DBOS database |

## Decision Outcome

### Agent and business boundaries

- Use hybrid Agentic RAG. Direct, authorized retrieval and grounded generation handle straightforward questions. Allow bounded clarification, query refinement and selection among permitted tools where the agent adds measurable value. This does not select a lexical/vector retrieval algorithm.
- Prefer LangChain `create_agent` conditionally for the agentic path. Its [LangGraph dependency](https://docs.langchain.com/oss/python/langchain/overview) is distinct from authoring custom graphs. Limit model and tool calls, time, cost and retries across the application and approved model gateway. Validate parallel calls and incomplete responses. Abstain or fall back safely.
- Keep typed internal tool contracts with schemas, side-effect classification, invocation-time authorization, timeouts and audit. Keep them usable by a future MCP adapter without deploying MCP now. The model can propose a service and draft fields. Trusted Python application code owns identity, policy, draft revision, confirmation and execution state in SQL Server.
- Preserve ADR-0013. Bind explicit approval to the actor, exact draft, destination and validity window. Reauthorize and record intent before a permitted write. An uncertain SDP outcome requires reconciliation, never generic task replay. Only authoritative confirmation permits a success claim. Real writes remain disabled.

### Background processing and recovery

- Prefer Celery with a dedicated Valkey broker, subject to the gates below. Use RabbitMQ if the Valkey transport fails the required compatibility or recovery tests. Do not deploy both by default. Keep domain handlers independent of Celery.
- Commit work intent with the application change in SQL Server. Reconcile undispatched and stalled work after outages, including lost messages after publication. A transactional outbox or equivalent durable state is a candidate. Exact dispatch, concurrency and scheduling contracts belong in the relevant OpenSpec change.
- Expect duplicate deliveries. Use stable operation and revision identifiers, bounded retries with backoff, terminal failure and quarantine, cancellation and supersession. Guard activation against late results. Persist enough progress to resume safely and repeat only idempotent work. A task acknowledgement cannot establish publication or action success.
- Recover a failed worker process automatically. Controlled operator recovery after host loss is acceptable in Phase 1. Detect stalled work, confirm or fence the previous executor and reconcile from durable state before resuming. This does not set RTO/RPO or approve a production topology.
- Start validation with one broker and one worker deployment with bounded concurrency. No separate cache, result backend, scheduler, Flower, cluster or dedicated worker per stage is required by this decision. Introduce scheduling when the first periodic sync needs it. Keep broker memory and eviction policy independent of cache workloads.

## Consequences

The API and workers can scale separately. SQL Server remains authoritative if the broker is lost. Compared with polling, the broker introduces a new failure boundary, dependency patching, monitoring and restore obligations. Valkey simplicity is a hypothesis. Long visibility delays can slow recovery, short ones can duplicate expensive work. A broker change requires delivery and recovery retesting.

## Security, Privacy, and Data Ownership

R3. Keep the broker private, authenticated and least-privileged. Use validated, allowlisted message types and minimal identifiers. Never queue credentials, untrusted executable payloads or unnecessary document text. Resolve trusted workload or delegated identity and recheck tenant, resource policy, freshness and active revision before sensitive work, use and publication. Correlate retries, denials, outcomes and cost without logging protected payloads.

## Validation and Revisit Conditions

Combine the following evidence with Q-13B and the applicable Q-08/Q-10 checks. No spike, runtime pin or production approval is implied.

1. **Compatibility and independence.** On the approved Linux target, verify exact Python, Celery, Kombu, Redis client and Valkey versions, transitive licences, artifact provenance, offline restart, disabled external telemetry and blocked public egress. Test Windows development parity using a Linux worker. [Celery 5.7](https://docs.celeryq.dev/en/stable/history/whatsnew-5.7.html) and [Kombu's release transport](https://github.com/celery/kombu/blob/v5.7.0/kombu/transport/redis.py) are evidence to check, not pins. Explicit Valkey wording on [main](https://github.com/celery/kombu/blob/main/kombu/transport/redis.py) alone does not establish released compatibility. Review [Celery BSD](https://github.com/celery/celery/blob/v5.7.0/LICENSE), [Valkey BSD](https://github.com/valkey-io/valkey/blob/unstable/COPYING) and [RabbitMQ MPL](https://github.com/rabbitmq/rabbitmq-server/blob/main/LICENSE) for selected artifacts.
2. **Agent value.** Compare simple and ambiguous Persian cases on the same permitted evidence and approved model route. Measure grounding, citations, tool choice, abstention, latency, calls and cost. Test revoked access, injection, malformed arguments and exhausted budgets. Block on unauthorized disclosure, action or false success. Retain the direct path where agent overhead brings no measured benefit.
3. **Recovery.** Use synthetic revisions and an isolated SQL Server. Test rollback, publish interruption, broker outage and memory pressure, child and whole-worker crashes, host recovery, long jobs, duplicate delivery, poison input, permission changes and version upgrade. Record state transitions, queue lag, processing cost, recovery time and resource use. Require no lost committed intent, duplicate effective publication, stale activation or unsafe write replay. Verify bounded failure and recovery within agreed targets. Review [worker-loss behavior](https://docs.celeryq.dev/en/stable/userguide/configuration.html#task-retry-on-worker-lost), [visibility timeout](https://docs.celeryq.dev/en/stable/getting-started/backends-and-brokers/redis.html), [eviction](https://valkey.io/topics/lru-cache/) and [persistence](https://valkey.io/topics/persistence/).

Revisit broker cost if the workload stays small, specialized orchestration if checkpoint complexity grows, and topology if automatic host failover becomes necessary. Resolve hard-gate failures before adoption. Test the fallback only when the preferred path fails or requirements change.
