# ADR-0019: Backend modules, execution and SQL Server data access

- **Status:** Accepted direction, including mssql-python as primary and pyodbc as fallback. [ADR-0025](ADR-0025-runtime-workers-and-local-development.md) selects the runtime and limits fallback qualification to documented blockers. Q-13B qualification and exact pins remain open.
- **Date:** 2026-12-28
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Engineering, Infrastructure, independent Security and data-owner reviews of executable contracts remain pending.
- **Related:** [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0007](ADR-0007-python-fastapi-backend.md), [ADR-0014](ADR-0014-sql-server-first-persistence.md), [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md), [Q-07, Q-09 and Q-13](../../product/open-questions.md)
- **Partially supersedes:** [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md) only for Python candidate priority. Preserve its standard build, comparison, contingency and toolchain gates.

## Context and Problem Statement

The [Facility journey](../../product/open-questions.md#current-discovery-focus) combines a published Persian PDF, permission-aware retrieval, streamed answers and private drafts resumed across devices. A slow model, an interrupted save or a lost broker message must not exhaust connections, overwrite newer work or lose a committed publication request. Fewer than 1,000 daily AI requests is an estimate. Peak concurrency and database capacity are unknown.

## Decision Drivers

Enforce ownership and recoverability first. Keep the event loop responsive and changes reviewable on the existing SQL Server. Prefer transferable Python and SQL skills when operational fit is comparable. [Prefect](https://github.com/PrefectHQ/prefect/blob/main/pyproject.toml) and [MLflow](https://github.com/mlflow/mlflow/blob/master/mlflow/store/db_migrations/README.md) illustrate reuse of this tooling. Neither establishes compatibility with this deployment.

## Considered Options

| Choice | Benefit | Cost or limitation |
|---|---|---|
| SQLAlchemy ORM and Core with Alembic | Typed mappings, transactions, explicit SQL for critical paths and reviewable migrations | Developers must understand generated queries, lazy loading and SQL Server dialect details. |
| [SQLModel](https://pypi.org/project/sqlmodel/) | Less boilerplate for simple CRUD | Adds a layer over the same foundations. Public payloads, private fields and persistence evolve independently here. |
| Raw SQL or stored procedures throughout | Direct control and a viable option for a procedure-only policy | More manual mapping, split business rules and coordinated database releases. Retain targeted parameterized SQL where justified. |
| Async sessions throughout | Consistent async call sites and natural composition with concurrent I/O | [aioodbc wraps pyodbc in threads](https://docs.sqlalchemy.org/en/21/dialects/mssql.html#aioodbc). [Microsoft also documents synchronous I/O](https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/asynchronous-patterns). An async facade still requires concurrency limits and cancellation tests. |

## Decision Outcome

1. Organize the modular monolith by capability. API and worker entry points call the same application services. Use FastAPI dependency injection at the edge, typed contracts between modules and adapters for external systems. Keep rules independently testable. Introduce specialized repositories only for reusable or complex operations. Avoid a generic repository, a second unit of work, a mediator, event sourcing or separate read/write services without a demonstrated need.
2. Use SQLAlchemy 2.1 ORM for routine state, Core for projections, conditional and set-based writes, and Alembic for schema evolution. Separate Pydantic API contracts from persistence models. The application service owns the transaction through a SQLAlchemy Session. Helpers never commit independently.
3. Use async HTTP, retrieval clients where supported and model streaming. Offload the **whole** synchronous database operation, including session creation, transaction, mapping and cleanup, to a bounded thread pool. Return materialized values. No shared Session, lazy database calls in response serialization or connection held across external calls, stream waits or document processing. Run blocking document work in a worker. Bound admission, checkout, connection and statement waits. [Cancelling a caller does not stop a running thread](https://anyio.readthedocs.io/en/stable/threads.html#reacting-to-cancellation-in-worker-threads).
4. Let SQLAlchemy own one bounded pool per process and database identity. Initialize after worker fork or discard the inherited pool before use. Prevent double pooling. Budget the sum of pool sizes and overflow across processes against approved capacity. Verify rollback and session state cleanup on reuse. Discard connections whose cleanup cannot be verified. See [pooling](https://docs.sqlalchemy.org/en/21/core/pooling.html) and [session concurrency](https://docs.sqlalchemy.org/en/21/orm/session_basics.html).
5. Use [rowversion](https://learn.microsoft.com/en-us/sql/t-sql/data-types/rowversion-transact-sql) for optimistic concurrency on mutable drafts. Use an opaque strong ETag covering the editable representation and [If-Match](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) on updates. Check ownership and expected version in the write itself. Reject stale authorized writes with 412. A version token is neither a timestamp nor authorization. Explicitly guard Core and bulk writes outside [ORM version checking](https://docs.sqlalchemy.org/en/21/orm/versioning.html).
6. Use a transactional outbox for background work. Commit a uniquely identified work intent with the domain change. Prefer the work record itself if it also supports reliable dispatch and reconciliation. Claim in a short transaction, publish after commit and recover stalled or lost deliveries. Fence stale executors and deduplicate by operation and revision. Recheck current permissions and revision before activation. A broker acknowledgement proves neither completion nor publication. No automatic replay of ambiguous external effects.
7. Prefer the newest stable release satisfying the [dependency policy](../../engineering/dependency-management.md). Start with standard CPython 3.15, compare 3.14 and document concrete blockers before falling back. Review actual releases and lock validated artifacts.

### SQL Server driver

The Product Owner selected **mssql-python** for the application API and worker, with **pyodbc** as the fallback. The [bundled ODBC layer](https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/installation) simplifies Windows setup and lets the Python lock capture the native driver versions across both targets. The [SQLAlchemy dialect](https://github.com/sqlalchemy/sqlalchemy/blob/rel_2_1_10/lib/sqlalchemy/dialects/mssql/mssqlpython.py#L105-L108) disables internal pooling by default. Linux system libraries and binary licensing still require review.

The stronger case for pyodbc is its established dialect and the ability to patch the system driver independently. Use the fallback if Infrastructure mandates that model, a required feature such as Always Encrypted or MARS is unavailable, or the primary fails a mandatory gate. Require the same evidence for the fallback. Choose one driver per release. Never switch drivers on a request failure or replay an uncertain write. This decision does not select drivers for independently operated services such as MLflow.

## Consequences

One database programming model serves the API and worker. Thread saturation and pool contention remain possible. Revisit async database access if measured queueing violates agreed service limits despite bounded queries and appropriate sizing, or a supported native async path materially improves operation. Revisit persistence if mandatory stored procedures or a driver restriction changes the design.

Infrastructure applies reviewed migrations under a separate identity. Never migrate at API or worker startup. Review [autogenerated changes](https://alembic.sqlalchemy.org/en/latest/autogenerate.html) manually. Test clean creation, upgrade and rollback or forward recovery. Use [offline SQL](https://alembic.sqlalchemy.org/en/latest/offline.html) when required, verified from the intended starting revision.

## Security, Privacy, and Data Ownership

R3. Scope keys, references, queries and mutations by trusted tenant, owner and resource policy. No direct enterprise database access. Keep conversation history and explicitly saved drafts within their owning conversation. Reauthorize derived answers, citations and reused context. Keep audit obligations independent of user deletion. Retention and deletion deadlines require owner approval. Preserve original Unicode in NVARCHAR, validate collation and keep search normalization separate.

Use distinct least-privilege service, migration and administration identities, verified TLS and protected credentials. Evaluate [RLS filter and block predicates](https://learn.microsoft.com/en-us/sql/relational-databases/security/row-level-security) as defense in depth under ADR-0014. Test missing or stale context, parallel plans and pool reuse on the actual build. Never rely on RLS alone.

## Validation and Revisit Conditions

Use the [shared Q-13B evidence](../../engineering/toolchain.md#shared-acceptance-evidence) and [driver comparison](../../engineering/toolchain.md#sql-server-driver-qualification). Require the following in the same authorized run.

- No checked-out connection while waiting on a stalled model. Cancel and exhaust capacity under concurrent ingestion. Require bounded failures, recovery to baseline, no leaked sessions and event-loop lag and p95 within limits agreed before testing.
- Race two edits and a deletion. Require at most one successful mutation per expected version, no resurrected draft, no silent overwrite and no duplicate effect after uncertain commit. Verify original values and permission isolation after upgrade and recovery.
- Interrupt dispatch before and after broker publication, lose a message, crash the worker and deliver a superseded revision. Require zero lost committed intents, duplicate effective activations or stale publications. Verify retry limits, quarantine and reconciliation under ADR-0015.

Missing evidence blocks final qualification. No implementation, infrastructure change or live access is authorized by this decision.
