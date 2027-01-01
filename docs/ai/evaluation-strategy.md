# AI Evaluation Strategy

## Objectives

Under [ADR-0026](../architecture/decisions/ADR-0026-llmops-and-evaluation.md), start offline with pytest and deterministic scorers. Use MLflow Evaluation to compare versioned runs and human reviewers to assess Persian meaning, factual support and usefulness. Keep critical safety checks deterministic. Do not send cases to an external judge by default.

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

Use the Phase 1 comparisons below for the first change. Remaining metrics are candidates. Set statistical thresholds with stakeholders after a representative baseline. Critical authorization and integrity checks apply from the first test.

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

- Verify extraction before ranking. Cover simple PDFs, multi-column layouts, mixed RTL and Latin text, borderless and multi-page tables, merged cells and native sections. Check heading, row, value, unit, page and revision together. In the ICT guide require `P-10` to stay at 2 minutes while `P-20` changes from 5 to 3 on page 2. Reject broken associations and suppress stale answers on replacement or withdrawal.
- Run one ablation of the [ADR-0023](../architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md) pipeline using full-text BM25 alone, dense alone and both fused with RRF. Reuse the same authorized corpus, revisions, chunks, questions, relevance labels and index generation. Keep held-out cases separate from tuning. Include colloquial Persian, digit and half-space variants, similar codes, ambiguous and unanswerable questions. No parser or embedding model comparison.
- Filter each branch before fusion. Recheck current eligibility before model use, disclosure and history reuse. Exercise revocation during retrieval, direct ID reads, denied egress, interrupted activation and recovery. Require exact marked facts and citations and zero observed unauthorized disclosure. Block affected paths on failure.
- Report Recall@10 and nDCG@10 on answerable queries. Score groundedness, citations and abstention separately. Measure p95 latency, index size and cost per query. Track confirmed resolution and time to a correct draft separately. Offline replay cannot establish live route quality, latency or charges.

## Phase 1 agent evaluation

Under [ADR-0024](../architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md), compare direct retrieval with bounded agent decisions on the same permitted evidence and GPT-6.2 Sol route. Reuse the ICT cases for a straightforward question, ambiguous service, new printer versus incident, missing evidence and revoked access. Report correct clarification and service selection, grounding, citations, abstention, calls, latency and cost per resolved case. Retain the direct path for simple questions. No alternate model trial is required.

Reject malformed arguments, parallel calls, incomplete streams, unverified citations and exhausted limits. Verify no more than three generation calls and two sequential tool calls per agentic request, no unauthorized disclosure, false success, paid replay or SDP write. Apply the [gateway checks](../architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md#integrated-gateway-acceptance-criteria) to Responses and embeddings only in authorized destination tests.

## Versioning

Git owns prompt definitions, tool schemas, synthetic cases, evaluation code and reviewed revisions. Link each MLflow run to the immutable Git commit. Exclude real conversations, protected evidence and credentials from run metadata and artifacts. Treat feedback as a review signal only.

Each evaluation run must record the following.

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
