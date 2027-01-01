# ADR-0022: Target Qdrant with hybrid retrieval for Persian knowledge

- **Status:** Superseded by [ADR-0023](ADR-0023-persian-document-processing-and-retrieval.md). The full-text BM25 index replaces sparse BM25. The hybrid search and authorization boundaries remain in force.
- **Date:** 2026-12-31
- **Decision owner:** Navid Talebi, Product Owner
- **Reviewers:** Product Owner accepted the target during initial screening. Engineering, independent Security, Infrastructure and data owners retain their qualification responsibilities.
- **Related:** [Data boundaries](ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md), [SQL Server first](ADR-0014-sql-server-first-persistence.md), [ICT case](../../../openspec/changes/guide-ict-support/design.md#synthetic-reference-case), [technical review](../../product/open-questions.md#technical-decision-review)

## Context and Problem Statement

Employees use everyday Persian and exact identifiers such as `P-20`. Both questions about a procedure and lookups by code must cite the currently authorized source. The ICT example tests correctness and withdrawal. Ranking quality needs a broader corpus.

## Decision Drivers

Access and revision integrity are mandatory. Compare recall, ranking, exact facts, latency, operating cost and recovery burden on the same permitted data.

## Considered Options

- BM25 alone handles literal terms economically but may miss paraphrases. Dense retrieval alone can recover paraphrases but confuse nearby codes. Both remain baselines.
- [Qdrant hybrid search](https://qdrant.tech/documentation/search/hybrid-queries/) combines ranked sparse and dense candidates with reciprocal rank fusion (RRF) without calibrating their raw scores. It adds a service and requires synchronization, access controls and recovery.
- A small corpus could favor [exact search](https://learn.microsoft.com/en-us/sql/t-sql/functions/vector-distance-transact-sql?view=sql-server-ver17) in an eligible SQL Server 2025 installation. Its [float32 limit](https://learn.microsoft.com/en-us/sql/t-sql/data-types/vector-data-type?view=sql-server-ver17) is 1,998 dimensions. Full 3,072-dimensional vectors exceed it. Float16 and [vector indexes](https://learn.microsoft.com/en-us/sql/t-sql/statements/create-vector-index-transact-sql?view=sql-server-ver17) are preview features on that release. The organization's version is unconfirmed. Adding PostgreSQL for pgvector requires separate justification under ADR-0014.

## Decision Outcome

Target Qdrant as the rebuildable search index with sparse BM25 and dense retrieval combined by RRF. SQL Server remains authoritative. This refines ADR-0012. Parser, embedding model, dimensions, tokenization, chunking, ranking parameters and reranking remain open. No benchmark or deployment is approved by this decision.

## Consequences

The extra index must earn its operating cost over a simpler path. Reconcile index generations against authoritative revisions and exclude stale candidates even while cleanup is pending. Protect backups and rehearse rebuilding before relying on the service.

## Security, Privacy, and Data Ownership

Filter every branch by tenant and resource access before fusion. Recheck current permission and active revision before reranking, model use, disclosure and reuse. Deny when uncertain. [Self-hosted Qdrant](https://qdrant.tech/documentation/security/) requires explicit network isolation, authentication and transport protection. External processing retains its own approval boundary.

## Validation and Revisit Conditions

After [verified transfer](ADR-0021-discovery-handoff-and-qualification.md), Engineering and domain reviewers compare the target with both baselines under the [evaluation strategy](../../ai/evaluation-strategy.md#phase-1-retrieval-comparison). Require exact marked facts and citations, zero observed unauthorized disclosures, safe revocation and recovery, and agreed quality, latency and cost limits. Block failing paths. Revisit the target if a simpler qualified alternative meets the requirements at lower lifecycle cost. No automatic fallback to an unqualified index.
