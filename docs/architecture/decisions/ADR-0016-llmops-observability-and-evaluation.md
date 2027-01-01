# ADR-0016: Trace and evaluate Matters AI with OpenTelemetry and conditional MLflow OSS

- **Status:** Accepted. [ADR-0026](ADR-0026-llmops-and-evaluation.md) supersedes the conditional platform selection and fallback order. Integrated acceptance criteria remain in force.
- **Date:** 2026-12-28
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved the conditional direction. Engineering, Operations, data owners and independent Security review remain pending for adoption.
- **Related:** [Q-10](../../product/open-questions.md), [evaluation strategy](../../ai/evaluation-strategy.md), [security baseline](../../security/security-baseline.md), [infrastructure constraints](../governance.md#infrastructure-independence-hard-constraints)

## Context and Problem Statement

The team needs to trace a Persian answer or draft across the API, retrieval, model and worker, explain its cost and detect regressions before release. The Product Owner estimates fewer than 1,000 initial AI requests per day. Peak concurrency, span volume, retention and available monitoring capacity are unknown. A small technical team will use the analysis tools. Employees give feedback in Matters. No existing monitoring service is confirmed for reuse.

## Decision Drivers

Preserve authorization, auditable actions, independent operation and recovery. Minimize the number of stores and services the team must support. Build transferable skills in distributed tracing, reproducible evaluation and measuring business outcomes. Keep the application usable during telemetry outages.

## Considered Options

Extending Git, pytest and logs alone minimizes services but leaves trace inspection and experiment comparison to the team. Avoid building a custom platform. MLflow OSS documents [OTLP/HTTP ingestion](https://mlflow.org/docs/latest/genai/tracing/opentelemetry/ingest/) and [evaluation datasets on MSSQL](https://mlflow.org/docs/latest/genai/concepts/evaluation-datasets). This fits existing SQL Server expertise. The strongest objection is the cost of qualifying SQL Server migrations, Persian search and deletion. In [3.19.0](https://github.com/mlflow/mlflow/blob/v3.19.0/mlflow/store/tracing/sqlalchemy_store.py#L2391-L2399), MSSQL span content escapes non-ASCII text. Correct display alone does not establish searchability. These references are evidence for testing, not version pins.

## Decision Outcome

- Prefer MLflow OSS with a **dedicated SQL Server database**, isolated credentials and protected artifact storage. Keep application and gateway state separate. MLflow supports tracing, experiment comparison, version tracking and evaluation results. Do not use its gateway or make application requests depend on MLflow availability.
- Keep OpenTelemetry (OTel) as the instrumentation standard. Use standard context propagation and narrowly scoped attributes. Confine destination settings to telemetry configuration. Avoid a custom tracing abstraction and overlapping automatic instrumentation.
- Git owns prompt definitions, evaluation code and reviewed release revisions. Link runs to immutable revisions and the dataset, source, model route, retrieval and tool versions in the evaluation strategy. MLflow may mirror versions. A registry edit or mutable alias cannot promote a production prompt. Review, regression-test and roll back through the release workflow.
- Start with pytest, MLflow Evaluation, deterministic scorers and a curated Persian and mixed-language dataset. Use domain review for correctness and usefulness. Add Ragas, DeepEval or a calibrated LLM judge only for a demonstrated gap, with measured benefit against reviewed cases, acceptable cost and approved egress. Keep authorization and critical safety checks deterministic.
- Start with correlated structured logs, metrics and traces. Reuse available operations tooling first. Add a Collector for routing, buffering or central controls, Prometheus for time-series monitoring, Grafana for recurring dashboards and Alertmanager for alert delivery only as needed. Agree alert ownership and test delivery before relying on it. No component bundle is required.

## Consequences

One database engine reduces support overhead but a shared instance can still contend for CPU, I/O, space and backup windows. Measure cost per confirmed outcome alongside latency, errors, retrieval quality and feedback. Preserve the distinction between estimated and billed cost. Sampled telemetry cannot serve as the billing ledger or security audit. Keeping prompts, test fixtures and scorers portable limits migration work to instrumentation mapping, retained evidence and operational changes.

## Security, Privacy, and Data Ownership

R3 for executable changes. Restrict the internal UI and APIs to authorized technical roles and scoped workload identities. Verify deny-by-default access including artifacts and experiment boundaries. MLflow's [reference auth configuration](https://github.com/mlflow/mlflow/blob/v3.19.0/mlflow/server/auth/basic_auth.ini) defaults to READ. Keep mandatory audit in the trusted application, independent of trace sampling and export. Fail closed for actions that cannot record required audit.

Allowlist operational metadata at source. Exclude credentials, raw prompts, documents, responses and tool payloads from routine telemetry, including errors. Matters owns feedback. Treat selected sanitized quality samples separately, subject to approved purpose, access, retention, deletion and data-owner review. Do not copy real conversations into Git or automatically promote feedback to verified labels. Use synthetic or approved de-identified cases. Actual retention periods and sampling rules remain open.

## Validation and Revisit Conditions

### Integrated acceptance criteria

Extend the [Q-13B compatibility spike](ADR-0008-python-runtime-toolchain-baseline.md) using the same [gateway](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [SQL Server](ADR-0014-sql-server-first-persistence.md) and [agent and worker](ADR-0015-agent-orchestration-and-background-processing.md) cases. Reuse an isolated database, approved target environments, a synthetic document revision, an authorized question, a denied request, a draft and a retried job. Use recorded synthetic model responses offline. Live route evidence requires separate authorization. Do not create another task ledger or require the entire monitoring stack.

| Gate | Pass condition and evidence |
|---|---|
| Persian and mixed text | Round-trip all fixtures including RTL, Latin identifiers, digits, ZWNJ and Arabic/Persian letter variants. Compare retrieved text, UI rendering, search and filter result IDs to declared expectations. Record screenshots and mismatches. No corruption or missing required matches. |
| Trace continuity | In an unsampled test, map every expected FastAPI, retrieval, LangChain and underlying LangGraph, LiteLLM and Celery execution to its request via parent or explicit link. Verify retry boundaries, no unrelated context reuse and no duplicate instrumentation. No custom graph is required. |
| Usage and cost | Reconcile each billable attempt once across gateway and application, including streaming, retry and failure. Match reference token counts exactly and totals to the versioned tariff's rounding unit. Flag missing usage as unknown. Record any gap against approved provider statements. |
| Versions and evaluation | Compare two Git prompt revisions on the same dataset, link feedback to the intended case, detect a seeded regression and restore the previous version. Repeated fixed inputs must yield identical deterministic scores and complete version attribution. Apply existing security and evaluation release gates. |
| Access and privacy | Test unauthenticated, wrong-role and cross-scope UI, API, ingestion and artifact access. Require zero unauthorized successes, zero sensitive canaries in exported spans, logs, errors or artifacts and no protected evidence at the model on denial. Verify required audit events independently. |
| Retention and recovery | Use short test expiries. Confirm eligible records and artifacts are removed by the agreed deadline and restored data cannot re-expose expired content or revoked access. Test both fresh schema creation and an upgrade from the declared prior version. Match retained records, permissions and artifact checksums to a manifest after migration and restore. Archiving alone is insufficient. |
| Capacity and outages | Compare the same workload with export off, healthy, unavailable and recovered. Record concurrency, API p95, worker lag, CPU, RAM, disk growth, SQL load, dropped spans and recovery time. Require bounded queues, observable loss, resumed export, no telemetry-induced failed requests, lost committed jobs or duplicate effects. |
| Offline operation | Verify clean install, migration, restart, tracing, evaluation and recovery from approved internal artifacts with public egress blocked. Check browser, server and SDK traffic, [disable usage telemetry](https://mlflow.org/docs/latest/community/usage-tracking/) and require no unapproved outbound calls, paid feature, vendor account or activation. Verify exact licences, drivers, transitive dependencies, provenance and advisories. |

Record commands, versions, fixture IDs, expected versus observed results and gaps with Q-13B evidence. Agree numerical capacity, latency, recovery and deletion limits with Operations under Q-11 before judging the run. Missing limits, incomplete tests or unresolved failures block final approval. A synthetic pass cannot certify a live route. No spike, implementation, provisioning or production access is authorized here.

### Fallback order

1. For a demonstrated SQL Server-specific blocker, keep MLflow and assess PostgreSQL for its store only.
2. For a material MLflow limitation independent of the database, assess [Phoenix with PostgreSQL](https://arize.com/docs/phoenix/self-hosting/architecture). Skip an irrelevant database-only trial.
3. Consider Langfuse only if measured LLM-specific benefits justify its [additional services](https://langfuse.com/self-hosting/security/networking) and the permitted edition meets all [required controls](https://langfuse.com/self-hosting/license-key).

Review the failing evidence and obtain approval before switching. Reuse applicable checks, repeat affected gates and preserve SQL Server application ownership. Never weaken controls to pass a fallback.
