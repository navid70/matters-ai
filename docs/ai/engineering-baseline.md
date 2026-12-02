# AI Engineering Baseline

## 1. Knowledge Ingestion

Every source must have an identifiable owner, source type, provenance, version or freshness signal, classification, and access policy. Ingestion should be idempotent, observable, recoverable, and safe to retry.

The ingestion lifecycle should account for discovery, authorization, fetch, validation, parsing, normalization, metadata extraction, chunking, indexing, publication, update, deletion, and failure recovery. A source must not become retrievable before its ownership and permissions are known.

## 2. Knowledge and Retrieval

- Preserve source identifiers and provenance through parsing, chunking, retrieval, reranking, and citation.
- Treat extracted content as untrusted.
- Enforce authorization before content is exposed to the model or user.
- Keep retrieval filters consistent across search, reranking, citation expansion, caches, and memory.
- Evaluate Persian-language retrieval with representative, permission-labelled datasets before selecting lexical, vector, or hybrid techniques.
- Support abstention when evidence is missing, stale, conflicting, or inaccessible.
- Distinguish source-backed facts from model inference.

## 3. Answer Quality

Evaluate at least:

- Answer correctness and completeness.
- Groundedness against retrieved sources.
- Citation and source-attribution accuracy.
- Relevance and freshness of evidence.
- Appropriate abstention and uncertainty.
- Consistency across domains and user permission levels.
- Robustness to ambiguous questions and prompt injection.

The assistant must not fabricate ticket identifiers, source references, service availability, or action outcomes.

## 4. Agent and Tool Safety

- Model output is untrusted input to the tool layer.
- Each tool has a declared contract, schema, permission, side-effect level, and audit policy.
- Backend authorization is checked at invocation time.
- State-changing operations use idempotency and explicit confirmation.
- Tool errors, timeouts, and partial failures are represented accurately.
- Human approval is required for ticket submission and other actions according to risk policy.
- Provide a safe fallback to the normal Matters workflow when AI actions are unavailable or unauthorized.

## 5. Model and Prompt Governance

- Record model provider, model identifier/version, configuration, prompt version, tool schema version, and relevant retrieval/index version for material evaluations and production traces.
- Keep prompts in version-controlled artifacts when they become reusable runtime assets; do not create a generic `prompts/` directory before real prompt artifacts exist.
- Separate provider-specific integration from domain logic.
- Evaluate model and prompt changes before release.
- Define rollback or routing fallback for material regressions.
- Do not place secrets or privileged policy in user-editable prompts.

## 6. Evaluation and Regression

Maintain versioned evaluation cases for retrieval, answer quality, citations, permissions, prompt injection, tool selection, action authorization, and failure handling. Use synthetic or appropriately de-identified data in the repository. Sensitive production data must remain in approved protected systems.

Evaluation should include deterministic checks where possible and human review for subjective or high-impact outcomes. Thresholds must be established from a measured baseline and agreed acceptance criteria, not invented in advance.

## 7. Observability

Use OpenTelemetry as the vendor-neutral instrumentation standard when runtime implementation begins. Correlate a request across identity, retrieval, orchestration, model inference, tool authorization, external integration, and final response.

Capture traces, metrics, and structured logs for latency, errors, retries, token usage, cost, retrieval quality signals, tool outcomes, and safety events. Do not indiscriminately log raw prompts, retrieved confidential content, or credentials.

## 8. Reliability and Operations

Define timeouts, bounded retries, idempotency, circuit breaking where appropriate, provider fallback, queue behavior, cancellation, and graceful degradation based on actual runtime requirements. Do not add orchestration infrastructure until statefulness, durability, or human-interaction requirements justify it.

## 9. Product Evaluation

Measure outcomes rather than conversation volume. Relevant measures include time to find an answer or service, request completeness, first-contact resolution where applicable, user satisfaction, source quality, authorization denials, action success/failure, latency, and cost per useful interaction.
