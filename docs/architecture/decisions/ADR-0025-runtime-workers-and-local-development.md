# ADR-0025: Run the API and recoverable workers on CPython 3.15 with RabbitMQ

- **Status:** Accepted for Phase 1. Executable qualification remains open.
- **Date:** 2027-01-01
- **Decision owner:** Navid Talebi, Product Owner
- **Reviewers:** Product Owner accepted package 3 and reported no special database driver requirement. Engineering, Infrastructure and independent Security retain their respective checks.
- **Related:** [ICT tasks](../../../openspec/changes/guide-ict-support/tasks.md), [handoff](ADR-0021-discovery-handoff-and-qualification.md), [model gateway](ADR-0024-bounded-agent-and-responses-api.md)

## Context and Problem Statement

The first ICT journey processes Persian PDFs on a Windows workstation before organizational Linux testing. Ingestion can outlive a request. Queue loss, duplicate delivery or a worker crash must never lose a committed publication intent, activate stale evidence or repeat an uncertain paid call. Peak demand and local capacity are unknown.

## Decision Drivers

Protect permissions and committed work first. Keep the API responsive, the runtime reproducible offline and recovery manageable by Infrastructure. Prefer one supported path across development and deployment. Minimize custom scheduling code and duplicated qualification.

## Considered Options

- Standard [CPython 3.15](https://devguide.python.org/versions/) has a longer support window than 3.14. [Celery 5.7](https://docs.celeryq.dev/en/stable/history/whatsnew-5.7.html), [Microsoft's driver](https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/support-lifecycle) and [Docling Parse wheels](https://pypi.org/project/docling-parse/7.29.1/#files) support starting there. Metadata cannot establish a working lock.
- SQL-only polling saves a service but adds responsibility for worker distribution, scheduling and flow control. Valkey is operationally attractive, but the [released Kombu transport](https://github.com/celery/kombu/blob/v5.7.0/kombu/transport/redis.py) lacks the explicit Valkey statement on [main](https://github.com/celery/kombu/blob/main/kombu/transport/redis.py). The [Redis visibility timeout](https://docs.celeryq.dev/en/stable/getting-started/backends-and-brokers/redis.html) trades long-job redelivery against recovery delay. [RabbitMQ has stable Celery support](https://docs.celeryq.dev/en/stable/getting-started/backends-and-brokers/index.html) and native publication controls. Neither broker removes the need for SQL reconciliation.
- Native Windows simplifies debugging but [Celery excludes Windows](https://docs.celeryq.dev/en/stable/getting-started/introduction.html). Local Linux containers preserve the worker execution model without waiting for a server.

## Decision Outcome

This supersedes the mandatory runtime comparison in [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md) and [ADR-0019](ADR-0019-backend-and-sql-server-data-access.md) and limits driver qualification to the selected path. It supersedes the conditional worker and broker choices in [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md) and [ADR-0018](ADR-0018-phase-1-deployment-and-recovery.md). Keep the existing qualification, isolation and recovery requirements for the selected path.

1. Use one standard GIL-enabled CPython 3.15 baseline and uv lock for the modular monolith. Retain FastAPI, Pydantic v2, Uvicorn, Ruff, Pyright strict, pytest and deterministic OpenAPI to TypeScript generation. Keep heavy PDF dependencies out of the API installation.
2. Keep SQL Server authoritative with SQLAlchemy 2.1 ORM/Core, Alembic and mssql-python. Use bounded threads for complete synchronous database operations, one SQLAlchemy pool per process and identity initialized after fork, and no open session during inference or parsing. Keep reviewed migrations separate from startup.
3. Deploy one bounded Linux Celery 5.7 worker and one dedicated RabbitMQ OSS 4.4 node on the application VM. Use durable queues, persistent messages, publisher confirms and detection of unroutable messages. A [confirm](https://www.rabbitmq.com/docs/confirms) alone cannot establish routing or completion. No second broker, cluster, result backend, Beat or Flower in the pilot.
4. Commit the revision and work intent together in SQL Server. Dispatch after commit. Reconcile lost or stalled work, fence stale workers and deduplicate by operation and revision. Bound retries to safe work and quarantine terminal failures. Revalidate authorization and current revision before atomic activation. Reconcile uncertain external outcomes without automatic replay.
5. Develop on Windows with WSL2 and Linux containers. Use [Compose profiles](https://docs.docker.com/compose/how-tos/profiles/) for optional services, [CPU-only PyTorch](https://docs.astral.sh/uv/guides/integration/pytorch/) for local Docling and [SQL Server 2025 Standard Developer](https://learn.microsoft.com/en-us/sql/linux/sql-server-linux-editions-and-components-2025) only for isolated development and testing. Store Qdrant data on a Linux POSIX volume. [Windows directory mounts risk data loss](https://qdrant.tech/documentation/installation/#storage). Target Ubuntu Server 26.04 LTS x86-64 with Docker Engine and Compose under ADR-0018.

## Consequences

RabbitMQ adds [Erlang compatibility](https://www.rabbitmq.com/docs/which-erlang), patching and [release lifecycle](https://www.rabbitmq.com/release-information) work. One node provides no host failover. During an outage keep work pending in SQL, recover the worker automatically on process failure and use controlled host recovery. Suspend unsafe processing. Revisit topology if recovery targets require redundancy.

## Security, Privacy, and Data Ownership

Use a private authenticated broker and scoped identities. Queue validated identifiers only. Keep document content, credentials and authorization decisions out of messages. Preserve independent audit, verified TLS and protected files. Check [Docker Desktop entitlement](https://docs.docker.com/subscription-billing/desktop-license/) before company use or use approved standalone Linux Docker Engine. Review [RabbitMQ licensing](https://github.com/rabbitmq/rabbitmq-server/blob/v4.4.2/LICENSE), Erlang, ODBC binaries and model artifacts separately. No production use of Developer edition.

## Validation and Revisit Conditions

After verified handoff and authorization, Engineering runs [Q-13B](../../engineering/toolchain.md#shared-acceptance-evidence) locally with synthetic cases and recorded responses. Use 3.14 only for a documented 3.15 blocker. Qualify pyodbc with approved ODBC 18 only if mssql-python fails a required gate or a newly mandated feature or driver servicing policy excludes it. Apply identical gates to a replacement before use. Never switch drivers on request failure.

Before organizational testing, Engineering and Infrastructure repeat the selected path on approved Linux and isolated SQL Server. Exercise interrupted dispatch, unroutable messages, broker loss, duplicate delivery, worker death, long PDFs, revocation and superseded revisions. Require zero lost intents, duplicate activations, stale publication or unsafe paid replay and recovery within agreed limits. Verify offline restart, resource bounds, pool cleanup and API responsiveness. Block failing paths. No runtime tests, version pins, licence clearance or deployment approval are implied.
