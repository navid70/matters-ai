# ADR-0014: Use SQL Server first for Matters AI application state

- **Status:** Accepted (architecture direction, subject to entitlement, operations and security gates)
- **Date:** 2026-12-27
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved the direction. Backend, Operations, licensing and independent Security review of the executable design remain pending.
- **Related:** Q-07, Q-12, [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [ADR-0012](ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md), [ADR-0013](ADR-0013-enterprise-integration-and-action-architecture.md), [governance](../governance.md)

## Context and Problem Statement

ADR-0012 explicitly allows reconsidering the relational engine when corporate support and cost justify it. The Product Owner confirmed that internal Dana Energy use comes first, an existing licensed SQL Server Standard or Enterprise installation can host a separate database, and a backend engineer experienced in .NET and SQL Server handles database operations. There is no dedicated DBA team. Equivalent PostgreSQL operations support has not been established. [DEEP's dependencies](https://github.com/Dana-Energy/DEEP/blob/develop/DeepServer/DeepServer/src/Infrastructure/Infrastructure.csproj) confirm SQL Server integration in code only. No Matters AI runtime data needs migration.

## Decision Drivers

Protect source ownership, isolation, transactional integrity and recovery first. Minimize the support burden for a small team across provisioning, patching, monitoring, incident response, backup and restore. Preserve an exit path if a required capability becomes materially harder to deliver.

## Considered Options

| Option | Benefit | Cost or limitation |
|---|---|---|
| Independent SQL Server database on approved infrastructure | Reuses existing operational expertise and permits transactional recording of work alongside application state | Licence scope, contention with existing workloads, driver compatibility and recovery capacity require evidence |
| Independent PostgreSQL | Permissive [licence](https://www.postgresql.org/about/licence/), strong Python ecosystem and options such as pgvector and DBOS | Requires an accountable operations owner and a tested maintenance and recovery process |
| Both engines from day one | Can serve specialized components | Two recovery procedures, additional access boundaries and potential cross-store delivery failures |

The strongest argument for PostgreSQL is lower lifecycle cost if several essential components require it. A common database engine can simplify approved administration, but grants no access to enterprise data. Learning value and future external distribution do not outweigh current operating constraints.

## Decision Outcome

- Supersede **only** the application database selection and PostgreSQL-specific implementation assumptions of ADR-0012, including its persistence table, RLS details, driver candidates and recovery examples. This also replaces the inherited PostgreSQL reference in ADR-0013's action lifecycle. Preserve the original records and all other boundaries.
- Use a separate SQL Server database for authoritative AI-owned knowledge metadata and access policy, revisions, conversation and action state, ingestion and dispatch state, audit and evaluation records where retention is justified. Keep module ownership logical. Separate runtime, migration and administration privileges.
- Preserve protected file storage, conditional Qdrant as a rebuildable index, tenant-aware single-organization deployment and current resource authorization before evidence exposure. Preserve existing enterprise APIs and systems of record. No cross-database joins, shared credentials or direct reads of operational tables to bypass them.
- Introduce PostgreSQL only for demonstrated functional or lifecycle benefit after review. [LiteLLM virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys) are one possible dependency. The gateway database remains isolated under ADR-0011. No second database engine, pgvector deployment, cross-engine transaction or dual-dialect application layer is approved here.

## Consequences

The team can use familiar tooling and review database design together. A shared instance still shares compute, storage and failure domains. Keep application rules in reviewed backend code and isolate database-specific operations where they are needed. A later engine change would require schema, migration, concurrency, authorization and recovery requalification.

## Security, Privacy, and Data Ownership

R3. Preserve tenant-scoped keys and references, source ACLs and backend checks. Evaluate [SQL Server RLS](https://learn.microsoft.com/en-us/sql/relational-databases/security/row-level-security) as defense in depth. Verify missing and stale context denial, pool reuse, parallel queries, cross-domain reads and writes, worker identity and privilege separation against the actual build, including [SESSION_CONTEXT limitations](https://learn.microsoft.com/en-us/sql/t-sql/functions/session-context-transact-sql). Never expose database credentials or queries to the model.

## Validation and Revisit Conditions

1. **Before relying on the installation**, verify exact version, edition, patch support, capacity, workload isolation and named operations coverage. Confirm lawful acquisition, application and indirect user access, recovery and upgrade rights under the actual agreement. Check [licensing guidance](https://www.microsoft.com/licensing/guidance/sql) and applicable [regional restrictions](https://www.microsoft.com/en-us/exporting/faq). Existing use alone does not clear the [infrastructure independence constraints](../governance.md#infrastructure-independence-hard-constraints). If a mandatory paid dependency, additional purchase, vendor connection, activation or unapproved telemetry is required, stop adoption and revisit the engine through governance.
2. **With Q-13B**, use an isolated database and synthetic data on the approved Windows development and Linux deployment targets. Assess SQLAlchemy, Alembic and a supported SQL Server driver as candidates. Verify dependency and binary licences, offline installation, TLS, Persian Unicode round trips, migration, pooled authorization, rollback and concurrent claims. [Driver licensing](https://github.com/microsoft/mssql-python/blob/main/LICENSE) must cover packaged binaries too.
3. **Before production**, measure application and worker load, agree RPO/RTO and demonstrate coordinated restore of database, protected files and index rebuild. Prevent restored permissions or stale jobs from reactivating revoked data. Require independent security review and the existing retrieval evaluation gates.

Reconsider PostgreSQL before building substantial custom infrastructure to compensate for missing integrations, or if costs, staffing, portability, isolation or recovery requirements change. No compatibility, capacity, licence or production validation is claimed.
