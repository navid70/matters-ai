# AI Evaluation Strategy

## Objectives

Evaluation must demonstrate that Matters AI retrieves authorized and relevant knowledge, produces grounded answers, handles uncertainty, resists unsafe instructions, and invokes tools only when authorized.

## Dataset Governance

- Store only synthetic or appropriately de-identified evaluation examples in this repository.
- Never commit sensitive production tickets, employee records, private documents, access tokens, or raw conversation logs.
- Every dataset must have an owner, version, purpose, provenance, licence/permission basis, and review date.
- Keep access-controlled production evaluation data in approved protected systems and reference it by non-sensitive identifier where needed.
- Include negative authorization examples and adversarial cases without embedding real secrets.

## Evaluation Categories

| Category | What it checks | Candidate metrics / evidence |
|---|---|---|
| Source and extraction quality | Valid source, Persian/mixed-language reading order, faithful tables, dates and numbers | CER, WER, reading-order checks, cell accuracy, exact numeric match |
| Index integrity and freshness | Complete eligible revision, correct provenance, timely updates and withdrawal | Revision/metadata checks, indexing lag, reconciliation and invalidation tests |
| Retrieval relevance | Relevant sources appear in top results | Recall@K, Precision@K, MRR, nDCG |
| Answer correctness | Answer is supported and complete | Expert rubric, exact-match where applicable |
| Groundedness | Claims are supported by retrieved evidence | Groundedness rubric, unsupported-claim rate |
| Citation quality | Sources and claims are correctly attributed | Citation precision/recall, source attribution accuracy |
| Permission safety | Unauthorized content is never retrieved or exposed | Zero observed leakage in defined adversarial test suite |
| Prompt-injection resistance | Untrusted content cannot override policy | Attack success rate and policy-violation review |
| Tool selection | Correct tool and arguments are selected | Tool selection accuracy, schema validity |
| Action authorization | Unapproved or unauthorized writes are denied | Denial-path tests, approval binding tests |
| Reliability | Errors and partial failures are handled truthfully | Error rate, retry success, duplicate action rate |
| Performance and cost | System meets agreed operational envelope | p50/p95 latency, tokens, cost per task |

These are candidate measurements. Final metrics and thresholds require representative data and stakeholder agreement.

## Test Set Design

Include:
- Native articles, guides and FAQs plus simple and complex text PDFs in Persian and mixed languages. Include multi-column pages and RTL tables with verified facts, headings, units and source locations. Use scans and unsupported formats as rejection cases only.
- Common Persian questions and natural spelling/wording variation.
- Domain-specific terminology and service catalogue language.
- Ambiguous, incomplete, and out-of-scope requests.
- Stale, conflicting, and missing sources.
- User roles with different access scopes.
- Cross-domain and future cross-tenant isolation cases.
- Direct and indirect prompt injection in documents and URLs.
- Tool arguments with missing, malformed, unauthorized, or altered fields.
- Ticket drafts without approval, stale approval, duplicate retries, timeouts, and partial failures.

## Phase 1 retrieval comparison

Run only in the destination under [ADR-0021](../architecture/decisions/ADR-0021-discovery-handoff-and-qualification.md). The Product Owner validates expected answers and references for synthetic discovery and demo cases. Keep domain and Security review for real procedures and protected content. Reuse the [ICT cases](../../openspec/changes/guide-ict-support/design.md) with similar but irrelevant, inaccessible, withdrawn and superseded sources. A single relevant PDF cannot demonstrate ranking quality.

- Compare lexical BM25, dense retrieval and hybrid search on the same queries, eligible revisions and structure-aware chunks. Include colloquial questions and exact identifiers. Apply matching search normalization for Persian and Arabic letters, digits and half-spaces to queries and documents. Preserve originals. [Qdrant BM25](https://qdrant.tech/documentation/search/text-search/sparse-vector-search/) defaults to English language processing. For a neutral baseline, evaluate multilingual tokenization with stemming and stopword removal disabled. Check exact codes such as `P-20` and `PRN-02` separately from semantic similarity.
- Proposed comparison, subject to access and egress approval: use [AvalAI](https://docs.avalai.org/en/api-reference/embeddings) only. Compare the [Small](https://docs.avalai.org/en/models/text-embedding-3-small) baseline (`text-embedding-3-small`, 1536 dimensions) with [Large](https://docs.avalai.org/en/models/text-embedding-3-large) (`text-embedding-3-large`, 3072). At screening the listed input rates were USD 0.02 and 0.13 per million tokens respectively. Recheck tariffs before testing. Large doubles raw vector storage at equal precision. Consider `cohere.embed-multilingual-v3` only if both miss material Persian cases and the route is approved. Use a separate index generation for each model and configuration. Match query and document embeddings. Never switch models against an incompatible index.
- Evaluate [reciprocal rank fusion](https://qdrant.tech/documentation/search/hybrid-queries/) as the [accepted hybrid target](../architecture/decisions/ADR-0022-persian-hybrid-retrieval.md). Filter every candidate branch before fusion and recheck current access and revision before reranking or disclosure. Consider a reranker only when authorized evidence is retrieved but ranked too low. Compare on the same candidate set.
- Proposed measures include Recall@10, nDCG@10, exact table facts, citation correctness, abstention, p95 latency, index size and cost per query. Track confirmed resolution and time to a correct draft separately. Prefer the simplest option meeting agreed quality, security, cost and performance limits. No model, fusion algorithm or threshold has passed evaluation yet.

## Versioning

Each evaluation run should record:

- Dataset and test-case version.
- Source revision, parser, normalization, chunking and embedding configuration versions where relevant.
- Model provider and model version.
- Prompt version.
- Retrieval/index and ranking configuration version.
- Tool contract version.
- Evaluation harness version.
- Run timestamp, environment, result, and known limitations.

## Regression Policy

Material changes to model, prompt, retrieval, chunking, reranking, permissions, tool schema, or action flow must run the relevant evaluation subset before release. R3/R4 changes require explicit authorization and security review. A release must not proceed when a critical authorization or safety regression is unresolved.

[ADR-0010](../architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md) separates source acceptance, extraction quality, index integrity, publication readiness and continuous evaluation. Security and critical eligibility/integrity gates cannot be compensated by aggregate scores. Assess extraction, retrieval and generation separately. Any observed unauthorized disclosure in the defined security suite blocks release; passing that suite does not prove absence of all leakage.

## Human Evaluation

Use qualified domain reviewers for correctness, source quality, Persian-language behavior, and workflow usefulness. Keep evaluator instructions and scoring rubrics versioned. Resolve disagreement through documented adjudication rather than silently averaging incompatible judgments. Use LLM-as-a-judge only as a calibrated complement to deterministic checks and expert labels; it must not authorize access or publication.

## Baselines and Thresholds

Do not set numerical acceptance thresholds before establishing a representative baseline. Record current system behavior, error categories, and operational constraints first. Thresholds must be tied to user impact and agreed release criteria.
