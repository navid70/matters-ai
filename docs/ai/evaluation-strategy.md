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
- Common Persian questions and natural spelling/wording variation.
- Domain-specific terminology and service catalogue language.
- Ambiguous, incomplete, and out-of-scope requests.
- Stale, conflicting, and missing sources.
- User roles with different access scopes.
- Cross-domain and future cross-tenant isolation cases.
- Direct and indirect prompt injection in documents and URLs.
- Tool arguments with missing, malformed, unauthorized, or altered fields.
- Ticket drafts without approval, stale approval, duplicate retries, timeouts, and partial failures.

## Versioning

Each evaluation run should record:

- Dataset and test-case version.
- Model provider and model version.
- Prompt version.
- Retrieval/index and ranking configuration version.
- Tool contract version.
- Evaluation harness version.
- Run timestamp, environment, result, and known limitations.

## Regression Policy

Material changes to model, prompt, retrieval, chunking, reranking, permissions, tool schema, or action flow must run the relevant evaluation subset before release. R3/R4 changes require explicit authorization and security review. A release must not proceed when a critical authorization or safety regression is unresolved.

## Human Evaluation

Use qualified domain reviewers for correctness, source quality, Persian-language behavior, and workflow usefulness. Keep evaluator instructions and scoring rubrics versioned. Resolve disagreement through documented adjudication rather than silently averaging incompatible judgments.

## Baselines and Thresholds

Do not set numerical acceptance thresholds before establishing a representative baseline. Record current system behavior, error categories, and operational constraints first. Thresholds must be tied to user impact and agreed release criteria.
