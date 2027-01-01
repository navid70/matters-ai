# ADR-0023: Use Docling Slim and Qdrant full-text hybrid search for Persian knowledge

- **Status:** Accepted. Supersedes [ADR-0022](ADR-0022-persian-hybrid-retrieval.md).
- **Date:** 2027-01-01
- **Decision owner:** Navid Talebi, Product Owner
- **Reviewers:** Product Owner approved technical review package 1. Engineering, data owners, Infrastructure and independent Security retain their implementation and release responsibilities.
- **Related:** [Knowledge scope](ADR-0020-phase-1-knowledge-scope.md), [ICT example](../../../openspec/changes/guide-ict-support/design.md#synthetic-reference-case), [evaluation](../../ai/evaluation-strategy.md#phase-1-retrieval-comparison)

## Context and Problem Statement

The same search must answer everyday Persian questions and exact code lookups across native content and simple or complex text PDFs. A citation to the right page can still attribute a delay to the wrong row. Representative organizational PDFs and measured load are unavailable. The design must preserve evidence through publication, replacement and withdrawal.

## Decision Drivers

Authorization, offline operation of local components, licence compliance and faithful evidence are mandatory. Prioritize multilingual retrieval quality, maintainable layout handling and one production path. Keep runtime tuning separate from technology selection.

## Considered Options

- [pypdf](https://pypdf.readthedocs.io/en/stable/user/extract-text.html) is light, but positioned text often lacks table semantics. [pdfplumber](https://github.com/jsvine/pdfplumber) can extract cells from lines or alignment. Maintaining layout rules across varied templates risks building a custom parser. [Docling Slim](https://pypi.org/project/docling-slim/) brings local layout and table models at the cost of larger artifacts, CPU, memory and model licence review. Mixed RTL and Latin reading order still needs verification.
- [Full-text BM25](https://qdrant.tech/documentation/search/text-search/full-text-search/) derives document length statistics from indexed text and supports query-time tuning. Sparse BM25 avoids retaining a readable search copy but requires separate sparse vector generation and average length configuration. Accept the extra protected text copy for the simpler indexing path.
- [OpenAI reports](https://openai.com/index/new-embedding-models-and-api-updates/) multilingual MIRACL averages of 54.9 for Large and 44.0 for Small. [MIRACL includes Persian](https://aclanthology.org/2023.tacl-1.63.pdf). Local accuracy remains unmeasured. [Large](https://docs.avalai.org/en/models/text-embedding-3-large) and [Small](https://docs.avalai.org/en/models/text-embedding-3-small) listed USD 0.13 and 0.02 per million input tokens respectively at review. Large doubles raw float32 storage to 12 KiB per vector. Favor the stronger multilingual result over a smaller footprint. A second model would add another route and index lifecycle.

## Decision Outcome

1. Process text PDFs in a restricted worker with Docling Slim, local layout and table recognition, OCR and image interpretation off. Map native articles, guides and FAQs directly into the same structure. Retain original text, order, headings, revision, permissions and page or native section/entry references.
2. Apply Unicode NFC and targeted Persian letter, digit, whitespace and half-space normalization symmetrically to search text and queries. Preserve source forms. Chunk by structure within token limits. Keep each FAQ pair, dependent steps and table rows with their headings, units and locations. Verify associations even when [table headers can be omitted](https://docling-project.github.io/docling/concepts/chunking/).
3. Use Python and the Qdrant SDK. Index normalized text with [BM25 scoring](https://qdrant.tech/documentation/manage-data/indexing/) on a full-text payload field, multilingual tokenization, no stemming or stopword removal. Preserve exact identifiers such as `P-20` in keyword fields.
4. Embed documents and queries with [AvalAI](https://docs.avalai.org/en/api-reference/embeddings) `text-embedding-3-large`, 3,072 dimensions and cosine similarity through approved Model Access. Fuse both ranked lists with [RRF](https://qdrant.tech/documentation/search/hybrid-queries/). Omit a reranker in Phase 1.

## Consequences

One parser and embedding space simplify regression testing and recovery. Version processing settings and index generations. Rebuild incompatible generations from authorized retained inputs and verify completeness before activation. Never mix incompatible query and document vectors. Tune chunk size, overlap, candidate counts and capacity in the destination.

## Security, Privacy, and Data Ownership

SQL Server owns publication, active revisions and application access state under [ADR-0014](ADR-0014-sql-server-first-persistence.md). Qdrant is rebuildable. Minimize and protect readable payloads, vectors and snapshots under source retention and deletion rules. Centrally restrict network access, authenticate clients and protect transport. Apply tenant and resource filters to **each** branch before fusion. [Tenant filter enforcement](https://qdrant.tech/documentation/ops-configuration/administration/) does not cover individual prefetches or reads by ID. Recheck authoritative access and revision before model use, disclosure, citations and history reuse. Deny on uncertainty even during cleanup or restore. External processing needs independent authorization under [ADR-0017](ADR-0017-avalai-gateway-and-spending-controls.md).

## Validation and Revisit Conditions

After [verified handoff](ADR-0021-discovery-handoff-and-qualification.md), Engineering verifies [compatibility and offline operation](../../engineering/toolchain.md#shared-acceptance-evidence) and the Persian benchmark with domain reviewers. Obtain owner and Security approval for derived text, permissions, retention and egress before affected use. Infrastructure verifies isolation, capacity and recovery. Reject incomplete or incorrect revisions. Block failing paths without switching parsers, indexes or models automatically. Revisit the decision only if a requirement cannot be met. No runtime qualification or external calls are authorized here.
