# ADR-0012: Data Persistence, Retrieval and Tenant Isolation Architecture

- **Status:** Partially superseded by [ADR-0014](ADR-0014-sql-server-first-persistence.md) for the application database and engine-specific assumptions. Retrieval, protected files, ownership and isolation decisions remain accepted. The original decision follows.
- **Date:** 2026-12-05
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Engineering, Security, Operations and affected system/data owners must review executable contracts and evidence; independent Security review remains pending.
- **Related:** [ADR-0003](ADR-0003-enterprise-data-and-action-boundaries.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md), [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md), [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md), [Open Questions](../../product/open-questions.md) (Q-07, Q-12), [Architecture Governance](../governance.md), [Security Baseline](../../security/security-baseline.md), [Threat Model](../../security/threat-model.md).

## Context and Problem Statement

Knowledge Hub and Agentic RAG are core Phase 1 capabilities. ADR-0010 requires permission-aware retrieval, Persian structure-aware ingestion, incremental revision activation, reliable job state, source ownership and quality evaluation. The product also requires transactional state for native knowledge, conversations, approvals and audit. Source APIs, ACL semantics, volumes, workload and recovery requirements remain unverified. Phase 1 serves one organization; future independent organizations or products are an approved direction, not a commitment to deploy a shared SaaS platform.

An initial recommendation favored PostgreSQL with pgvector for fewer services. The Product Owner requested deeper comparison of Qdrant. The revised preference is PostgreSQL as the authoritative transactional store and Qdrant as a dedicated, rebuildable search index, conditional on Persian retrieval, permission safety, consistency and operational validation. No database, service or dependency has been installed.

## Decision Drivers

- Current: transaction integrity, document/version ownership, ACL and publication, reliable retrieval and Arabic/Persian/English terminology, exact identifiers, citations and lifecycle safety.
- Approved future: independent retrieval scaling, model/index replacement, more knowledge domains, tenant and product boundaries without rewriting business state.
- Hard constraints: source permissions and authorization before evidence exposure, no stale unauthorized revision, separate runtime identities, approved retention and recovery, verified licensing and compatible artifacts.
- Compare total lifecycle cost across query and fusion code, testing, synchronization, network/storage/backup, operations, migration and portability. Do not assume specialized retrieval is faster or better without representative benchmarks.

## Considered Options

| Option | Capability and lifecycle trade-off | Isolation / operational consideration |
|---|---|---|
| PostgreSQL with pgvector and native text search | Exact/approximate vector search and relational joins in one store; hybrid fusion and Persian search require suitable query/index design | Fewer services, transactional coordination and RLS; selective ANN filters need tuning and measured recall |
| PostgreSQL plus Qdrant (preferred conditional direction) | Dedicated dense/sparse, BM25 and hybrid/multi-stage search capabilities, payload indexes/filters and collection lifecycle; independent scaling | More services, two-store consistency and recovery; payload filtering is not authorization |
| PostgreSQL plus OpenSearch or equivalent search service | Broad full-text and search analytics capabilities; potentially useful for advanced search workloads | Additional operational complexity; no proven need for a broad search platform now |
| Custom vector/search engine | Maximum control | Reimplements mature capabilities, testing and operations without a demonstrated advantage |

PostgreSQL is preferred for the transactional system of record rather than a vector store as the primary database. Existing SQL Server/MySQL infrastructure or another relational option may be reconsidered if corporate support and measured cost/compatibility justify it, without mixing AI ownership into operational databases. Qdrant's strongest counterargument is that the extra store imposes synchronization, backup, network, security and support cost and can lower availability. At a small corpus with simple queries and strong transactional consistency requirements, pgvector may be better overall. No blanket performance claim is made. Do not deploy pgvector alongside Qdrant as a default; retain it as a fallback candidate.

## Decision Outcome

### Persistence and ownership (Q-07)

- Use an independent PostgreSQL database for Matters AI authoritative state. Application module ownership remains logical, not one database per module. Evaluate SQLAlchemy, psycopg 3 and Alembic as primary data access/migration candidates in Q-13B; exact dependencies, versions, async/sync strategy, connection pooling, schema and migration contract remain open. Use a separate least-privilege database/credential boundary for LiteLLM state under ADR-0011; same physical PostgreSQL server only if approved isolation, capacity and recovery permit.
- Prefer protected persistent file storage independent of container lifecycle, with authoritative metadata and version references in PostgreSQL. Use existing approved S3-compatible storage if suitable; otherwise a managed persistent filesystem accessible to authorized workers may suffice. Keep files outside web roots, no public bucket/direct arbitrary file access; use authorized backend delivery, path/object isolation and integrity checks. Do not introduce MinIO/Ceph or another new object-storage service without evidence.
- Prefer self-hosted Qdrant as the specialized derived search-index candidate, subject to validation. Do not use it as the authority for ACL, document publication, revision activation or business records. Maintain stable resource/revision/chunk IDs and source provenance. PostgreSQL owns authoritative content and access state; Qdrant stores only needed vectors and search payloads, with no unnecessary sensitive metadata or operational record replication.
- Keep DEEP/Strapi/SDP authoritative for existing identity, business data, connected content and operational actions. Use approved APIs and permitted source copies/references only; no direct operational DB access or general indexing of live personal/operational context. Native knowledge is AI-owned when designated; connected knowledge stays source-owned.

| Data class | Authoritative owner and proposed persistence |
|---|---|
| Native knowledge, revision/approval, owner/access policy, source mapping | Matters AI PostgreSQL |
| Extracted text/chunk content, provenance and processing configuration | AI-managed retained PostgreSQL/file artifacts as approved; source-bound and rebuildable |
| Dense/sparse vectors and necessary search payload | Qdrant derived index |
| Conversations, drafts, workflow/approval, ingestion status, application metadata | Matters AI PostgreSQL, limited to justified retention purposes |
| Evaluation, audit and usage | AI-owned PostgreSQL and approved protected observability storage; gateway-specific state separate |
| Original uploads and large permitted artifacts | Protected persistent file storage with metadata in PostgreSQL |
| Tickets, business records, enterprise identity and authoritative connected content | Existing systems of record; permitted references/copies, not independent authority |

### Retrieval and consistency

- Use Qdrant's documented dense/sparse/BM25/hybrid capabilities as candidates, not a commitment to enable all features. Compare dense-only, lexical/sparse and hybrid on representative Persian mixed-language data, exact codes, numerical/table queries and selective ACLs; choose ranking/fusion/reranking only on measured quality and cost. Apply required tenant/domain/resource filters to every candidate branch before fusion/reranking. Configure payload indexes for actual query fields, validate filter semantics and result completeness. Do not expose Qdrant directly to browser, model or untrusted tools.
- Retrieve minimal candidate identifiers/revisions/metadata from Qdrant; trusted backend revalidates current authorization, active complete revision, freshness and source restrictions against authoritative state before protected text is supplied to a reranker, model, user, preview or citation. If state/authorization cannot be established, deny or abstain; stale candidate metadata may reduce recall but must not broaden access. Never authorize by vector similarity or cached ACL alone. Avoid shared semantic response cache for protected answers (ADR-0010). Bound in-flight handling and reauthorization against revocation through a reviewed contract.
- Version embedding space, chunking, index configuration and provenance; maintain separate compatible generations when changing vector models. Collection/alias switch may be useful for whole-index migration after evaluation, but does not make PostgreSQL/Qdrant updates transactional. Activate only complete validated eligible document revisions via authoritative state. Prevent old/incomplete index generations or late jobs from serving as active knowledge.
- Prefer durable transactionally recorded change intent, idempotent index writes, version-aware reconciliation and retry/recovery rather than distributed transactions. Transactional outbox is a serious candidate; exact queue, job dispatch, outbox implementation and scheduling remain Q-09. Known deletion, revocation, unpublish or invalidation must deny retrieval independent of physical index cleanup. Coordinate snapshot/restore or rebuild with authoritative version state; never make restored old permissions authoritative.
- Do not introduce dedicated Redis/cache service just for data access; decide if needed for queue or gateway coordination under Q-09/Q-11. Apply any approved cache isolation, TTL/invalidation and data retention requirements.

### Tenant and product isolation (Q-12)

- Adopt single-organization initial deployment with tenant-aware application and data contracts. Dana Energy organizational units are domains/access scopes, not independent tenants by default. Tenant identity derives from trusted enterprise mapping under ADR-0006, never from unverified client input. Stable tenant/product and domain boundaries apply to applicable records, keys, foreign references, jobs, indexes, files, cache, conversation history, citations, audit, evaluations and provider configuration/usage attribution. Prevent cross-tenant references and reuse.
- Use resource authorization and source-constrained policy from ADR-0010; tenant filtering alone is not authorization. Prefer PostgreSQL Row-Level Security for tenant-scoped tables as defense in depth, subject to executable policy review. Ensure runtime role is non-owner and lacks superuser/BYPASSRLS; isolate migration/admin roles, handle pooled connection context without tenant leakage and test missing-context denial, reads, writes and cross-tenant relationships. RLS does not replace application authorization.
- Start with a single tenant's isolated Qdrant index generation and tenant-scoped payload/query filters; no implicit shared cross-tenant index or shared cache. Evaluate physical collection/shard/database/deployment separation before adding another organization/product. Payload-based partitioning is a performance/logical mechanism, not an independent security boundary; shared sparse/BM25 scoring statistics, privileged access and backups require review. No second tenant enabled until isolation and source ownership are explicitly approved and tested. No SaaS tenant administration, cross-tenant search, billing or automated tenant provisioning in Phase 1.
- Use separate environment state and credentials; separate application/worker/index read/write identities where supported. Restrict Qdrant and PostgreSQL to approved internal endpoints and service networks, authenticate, enforce TLS/PKI as required, protect persistent volumes and backups, and prohibit broad access by LiteLLM. Scope file paths/object namespaces and restore/delete operations to authorized tenant/resources. Do not assume application containers alone provide a tenant security boundary.

## Consequences

### Positive

- PostgreSQL retains transaction and authorization integrity while Qdrant can provide mature retrieval features with less custom search/fusion code if evaluation confirms the fit.
- Separate derived indexes allow independent retrieval capacity, index migration and rebuild without changing authoritative business state.
- Tenant-aware contracts and explicit ownership reduce future isolation migration risk without a full multi-tenant SaaS implementation.

### Negative / Trade-offs

- Two data stores require consistency management, failure/recovery tests, operational support and additional storage/network capacity.
- Filters, payload duplication, model/index migration and revalidation can affect quality, latency and throughput; evidence is required.
- RLS and tenant context add security-sensitive complexity. A single organization does not prove future multi-tenant isolation.
- File/database/index backups have coordinated recovery and retention implications; exact RPO/RTO and capacity are unknown.

### Risks and Mitigations

- Stale index or partial revision → authoritative version/ACL checks, idempotent processing, durable change intent, reconciliation and withdrawal before cleanup.
- Cross-tenant, cross-domain or source-ACL leakage → trusted scope, least privilege, all-branch filters, backend reauthorization, RLS where applicable, deny-path tests, no shared protected response cache.
- Malicious/incorrect payload or query → schema/parameter validation, approved adapters, minimum payload, no untrusted collection/tenant selector; protect storage and credentials.
- Embedding space mismatch or failed migration → versioned compatible generations, staged evaluation and reversible activation; no arbitrary embedding fallback.
- Store outage or inconsistent restore → safe unavailable behavior, coordinated version-aware restore/rebuild, tested RPO/RTO and revocation protection; never rely on a stale index for authorization.
- Added service not justified → benchmark against simpler PostgreSQL/pgvector baseline when needed; revisit if Qdrant cannot pass mandatory gates or total cost is unacceptable.

## Security, Privacy, and Data Ownership

R3 architecture direction; no runtime isolation or operational approval is established. Preserve ADR-0003, ADR-0006, ADR-0010 and Security Baseline. Treat vector representations, payloads, snapshots, chunks, logs and evaluation artifacts as potentially sensitive source-derived data. Define retention, access, erasure, audit integrity, backup expiry, legal/organizational obligations and source deletion/withdrawal behavior with owners; no indefinite default retention. Keep real confidential datasets and credentials out of Git. Provider-bound data follows ADR-0011; database ownership does not imply external egress permission. Avoid copying full enterprise operational records. No direct model database credentials.

## Validation and Revisit Conditions

Before executable acceptance, use Q-13B and Q-06/Q-07/Q-12 validation with representative approved/synthetic data, actual target environment and recorded versions, commands, results and limitations.

- Confirm supported PostgreSQL/Qdrant releases, open-source/other licence obligations, supply-chain and vulnerability status, Python client/SQLAlchemy/psycopg/Alembic compatibility, network availability, operational ownership and backup integration. Verify deterministic schema migration and storage access. Select exact versions only with evidence.
- Compare Persian/mixed-language dense, lexical/sparse/BM25 and hybrid retrieval, using approved evaluation cases, normalization and known answers. Measure recall/ranking, exact terminology, citation evidence, selective ACL filtering, p95 latency, memory, disk, ingestion throughput and operating effort; compare pgvector if Qdrant's incremental benefit is uncertain. Establish agreed quality/performance/cost thresholds under Q-10/Q-11, not invented numbers.
- Mandatory security/consistency cases: tenant spoofing, missing/pooled scope, RLS role bypass, cross-resource references, unauthorized query branches, stale ACL/active version, connector/worker privilege, revocation in-flight and during cache/history/citation use, failed index writes, duplicate/reordered jobs, missed deletes, restart/restore and cross-tenant file access. Zero observed unauthorized disclosure in the defined suite and no unresolved critical regression are release gates, not proof of absolute security. Obtain independent Security and data-owner approval of executable controls.
- Verify coordinated PostgreSQL/file backup and Qdrant restore or rebuild from approved retained inputs, index generation compatibility, deletion propagation, recovery resource/time requirements and fail-safe availability. Confirm provider/database separation and operational network controls in Q-11. Define real source contracts and ACL authority in Q-06/Q-04; Q-09 selects durable dispatch/outbox details.
- Revisit before enabling another tenant/product, major workload/quality change, incompatible dependency, unacceptable operating cost, isolation or consistency failure; record changed durable choices in a new ADR. If Qdrant fails mandatory gates, do not deploy it; evaluate PostgreSQL with pgvector or other approved search alternative. Do not silently drop quality/security constraints.

Q-07 and Q-12 remain open for executable data/schema/storage/retention contracts, index/search configuration, identity/tenant mappings, recovery and practical/security validation. No implementation, migrations, database/container provisioning, dependency installation or tenant activation is authorized.

## Evidence and References

- [Qdrant hybrid queries](https://qdrant.tech/documentation/hybrid-queries/), [payload indexing](https://qdrant.tech/documentation/manage-data/payload/) and [multitenancy design](https://qdrant.tech/documentation/deploy-and-scale/multitenant-search/)
- [Qdrant repository and licence](https://github.com/qdrant/qdrant)
- [pgvector documentation](https://github.com/pgvector/pgvector) (hybrid search and iterative scans)
- [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)

Documentation evidence identifies capabilities and limitations; no benchmark or deployed contract is established.
