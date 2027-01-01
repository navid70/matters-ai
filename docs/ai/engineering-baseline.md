# AI Engineering Baseline

## 1. Knowledge Ingestion

Every source must have an identifiable owner, source type, provenance, version or freshness signal, classification, and access policy. Ingestion should be idempotent, observable, recoverable, and safe to retry.

The ingestion lifecycle should account for discovery, authorization, fetch, validation, parsing, normalization, metadata extraction, chunking, indexing, publication, update, deletion, and failure recovery. A source must not become retrievable before its ownership and permissions are known.

[ADR-0010](../architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md) defines the accepted hybrid knowledge and ingestion direction. Use durable, asynchronous, incremental and version-aware worker processing, independent content/publication and job state, complete eligible revision activation, bounded retry/recovery and source reconciliation. Use a minimal structure-aware document representation with source-faithful and search-normalized Persian/mixed-language text; preserve exact numeric facts, tables and citation locations. Apply source acceptance, extraction, index integrity and publication gates before retrieval eligibility. [ADR-0020](../architecture/decisions/ADR-0020-phase-1-knowledge-scope.md) limits Phase 1 to native articles, guides, FAQs and text PDFs. Parse PDFs locally with Docling Slim. Preserve page, native section or FAQ entry references.

## 2. Knowledge and Retrieval

- Preserve source identifiers and provenance through parsing, chunking, retrieval, reranking, and citation.
- Treat extracted content as untrusted.
- Enforce authorization before content is exposed to the model or user.
- Keep retrieval filters consistent across search, reranking, citation expansion, caches, and memory.
- Follow [ADR-0023](../architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md) for full-text BM25, cosine search and RRF. Use the [Persian benchmark](evaluation-strategy.md#phase-1-retrieval-comparison) to measure the contribution of each branch. Phase 1 has no reranker.
- Support abstention when evidence is missing, stale, conflicting, or inaccessible.
- Distinguish source-backed facts from model inference.
- Preserve authoritative resource permissions for connected and derived knowledge. Apply RBAC plus resource policy before protected content reaches rerankers or models; reauthorize citations, preview, export and historical reuse. Block withdrawn/revoked resources independently of physical index cleanup. Do not introduce shared semantic response caching for protected answers in Phase 1.
- Keep live operational context behind authorized system APIs instead of indexing it as general knowledge.
- Under [ADR-0012](../architecture/decisions/ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md) and [ADR-0014](../architecture/decisions/ADR-0014-sql-server-first-persistence.md), use SQL Server as authoritative state and Qdrant as a derived index. Filter each retrieval branch and revalidate current resource authorization and active revision before protected evidence reaches rerankers/models/users. Tune retrieval parameters on representative data.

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
- Separate provider-specific integration from domain logic. [ADR-0011](../architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md) governs egress. [ADR-0024](../architecture/decisions/ADR-0024-bounded-agent-and-responses-api.md) selects one generation route via Model Access and LiteLLM Proxy OSS. Allow only approved aliases. Disable automatic paid retries and model fallback. Version model and index migrations. Do not duplicate gateway capabilities or treat gateway/model as an authorization authority. Apply [ADR-0017](../architecture/decisions/ADR-0017-avalai-gateway-and-spending-controls.md) to paid routes. Preserve provider idempotency and request correlation, reconcile settled charges once and stop new paid calls when recorded spend reaches the shared cap or cannot be verified.
- Evaluate model and prompt changes before release.
- Define rollback or routing fallback for material regressions.
- Do not place secrets or privileged policy in user-editable prompts.

## 6. Evaluation and Regression

Maintain versioned evaluation cases for retrieval, answer quality, citations, permissions, prompt injection, tool selection, action authorization, and failure handling. Use synthetic or appropriately de-identified data in the repository. Sensitive production data must remain in approved protected systems.

Evaluation should include deterministic checks where possible and human review for subjective or high-impact outcomes. Thresholds must be established from a measured baseline and agreed acceptance criteria, not invented in advance.

Under [ADR-0026](../architecture/decisions/ADR-0026-llmops-and-evaluation.md), use pytest and deterministic scorers with human review over curated Persian and mixed-language cases. Add MLflow Evaluation at the first reproducible comparison. Git owns prompts, tool schemas, synthetic cases and evaluation code. Follow the [evaluation strategy](evaluation-strategy.md) and qualify the platform before operational use.

## 7. Observability

Use OpenTelemetry as the vendor-neutral instrumentation standard when runtime implementation begins. Correlate a request across identity, retrieval, orchestration, model inference, tool authorization, external integration, and final response.

Use allowlisted metadata in traces, metrics and structured logs for latency, errors, retries, token usage, cost, retrieval quality, tool outcomes and safety events. Exclude credentials, identifiers of employees, prompts, documents, answers, reasoning and tool payloads, including on failure. Keep mandatory audit and employee feedback separate.

## 8. Reliability and Operations

Under [ADR-0015](../architecture/decisions/ADR-0015-agent-orchestration-and-background-processing.md), bound model and tool calls, time, cost and retries across the full request. Use a direct path when agent decisions add no measurable value. Keep approval and execution in the trusted backend. Preserve durable work intent, reconcile lost deliveries and handle duplicate jobs idempotently. Never replay an uncertain external write. Define cancellation, circuit breaking and safe fallback per workflow.

## 9. Product Evaluation

Measure outcomes rather than conversation volume. Relevant measures include time to find an answer or service, request completeness, first-contact resolution where applicable, user satisfaction, source quality, authorization denials, action success/failure, latency, and cost per useful interaction.
