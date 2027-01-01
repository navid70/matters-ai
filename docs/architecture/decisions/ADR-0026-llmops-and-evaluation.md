# ADR-0026: Evaluate Persian RAG with MLflow OSS and OpenTelemetry

- **Status:** Accepted for Phase 1. Supersedes the conditional platform selection and fallback order in [ADR-0016](ADR-0016-llmops-observability-and-evaluation.md). Its integrated acceptance criteria remain in force.
- **Date:** 2027-01-02
- **Decision owner:** Navid Talebi, Product Owner
- **Reviewers:** Product Owner accepted package 4. Domain, DEEP, SDP, data-owner, Infrastructure and independent Security reviews remain required for their respective paths.
- **Related:** [ICT change](../../../openspec/changes/guide-ict-support/design.md), [evaluation strategy](../../ai/evaluation-strategy.md), [handoff](ADR-0021-discovery-handoff-and-qualification.md)

## Context and Problem Statement

The team must explain how a Persian answer or draft changed across revisions, detect access failures and measure cost per confirmed outcome. The first demonstration uses synthetic ICT cases. The organization already operates SQL Server. Monitoring capacity, retention periods and representative performance baselines remain unverified.

## Decision Drivers

Protect employees and source permissions, preserve independent audit and keep service available during diagnostic outages. Make experiments reproducible across local development and deployment. Minimize new stores, custom tooling and operational dependencies.

## Considered Options

Git and pytest alone keep local testing simple but leave experiment comparison and trace inspection to the team. [MLflow](https://mlflow.org/docs/latest/self-hosting/architecture/backend-store/) supports SQL Server, [OTLP trace ingestion](https://mlflow.org/docs/latest/genai/tracing/opentelemetry/ingest/) and [code-based scorers](https://mlflow.org/docs/latest/genai/eval-monitor/scorers/custom/). Its main cost is qualifying the driver, migrations, permissions, Persian search and deletion. [Phoenix](https://arize.com/docs/phoenix/self-hosting/architecture) recommends PostgreSQL for production. [Langfuse](https://langfuse.com/self-hosting) adds ClickHouse, PostgreSQL, Redis-compatible coordination and object storage. Those operating costs have no demonstrated benefit for this scope.

## Decision Outcome

1. Use OpenTelemetry from the first instrumented request. Correlate API, retrieval, model gateway and workers with opaque identifiers. Export bounded batches of allowlisted trace metadata to MLflow OSS over OTLP/HTTP. Use structured logs and operational metrics. Reuse existing monitoring where adequate. Add a Collector, Prometheus or Grafana only for a demonstrated operational gap.
2. Start local checks with pytest, deterministic scorers and reviewed synthetic cases. Introduce MLflow Evaluation and experiment tracking for the first reproducible comparison. Keep human review for Persian meaning, factual support and usefulness. No scheduled Langfuse, Phoenix, Ragas or DeepEval trials. A model judge would require a demonstrated gap, calibration and separate egress approval.
3. Git owns prompts, tool schemas, synthetic cases, scorers and release revisions. Record immutable revisions and measured results in runs. The application owns feedback and mandatory audit independently of telemetry. A rating cannot establish resolution, authorize a change or supply a verified label.
4. Use a dedicated MLflow SQL Server database for tracking and authentication, separate from application state, with protected artifact storage. Set both store URIs explicitly. The [3.19.0 reference configuration](https://github.com/mlflow/mlflow/blob/v3.19.0/mlflow/server/auth/basic_auth.ini) defaults to READ and local SQLite for auth. Use [Basic Auth](https://mlflow.org/docs/latest/self-hosting/security/basic-http-auth/) over verified TLS, `NO_PERMISSIONS` by default, explicit scoped grants, separate workload identities and restricted administration. Keep fail-closed authorization enabled.

## Consequences

The application can serve authorized requests without MLflow. Limit export buffering, surface dropped spans and stop unsafe exports. If qualification fails, keep MLflow disabled and retain local deterministic checks and human review. Review actual failure evidence before changing the platform or database. No automatic substitution. Missing mandatory audit blocks affected protected operations.

## Security, Privacy, and Data Ownership

Allowlist non-sensitive identifiers, timings, outcomes, version references, token counts and costs at source. Exclude credentials, user identifiers, prompts, documents, answers, tool payloads and reasoning from telemetry, including errors and artifacts. Avoid [automatic input and output capture](https://mlflow.org/docs/latest/genai/tracing/app-instrumentation/manual-tracing/). Disable [usage tracking](https://mlflow.org/docs/latest/community/usage-tracking/) and verify blocked public egress. Use separate approval, access and expiry for any real evaluation sample. Keep billing reconciliation and protected audit independent of sampled traces.

## Validation and Revisit Conditions

After verified handoff, Engineering and Infrastructure apply the [ADR-0016 gates](ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria) in the destination. Verify the selected MLflow build, its own SQL driver, licences, offline operation and both tracking and auth migrations. Require exact Persian fixture retrieval and expected filter results. Test search independently of rendering because the [MSSQL store escapes span content](https://github.com/mlflow/mlflow/blob/v3.19.0/mlflow/store/tracing/sqlalchemy_store.py). Prove denial across UI, API, OTLP and artifacts, zero sensitive canaries, trace continuity and safe outage recovery.

Before real collection, data owners, Infrastructure and Security approve retention and deletion. Restore permissions and artifacts together. Reapply current deletion, expiry and revocation evidence before reuse and quarantine unverifiable records. Obtain independent Security review. Require representative baselines before setting performance thresholds. No operational clearance, transfer or execution is implied.
