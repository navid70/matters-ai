# ADR-0010: Enterprise Knowledge Governance and Ingestion Architecture

- **Status:** Partially superseded by [ADR-0020](ADR-0020-phase-1-knowledge-scope.md) for Phase 1 sources, formats and related evaluation and [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md) for the timing and location of qualification. The original decision follows.
- **Date:** 2026-12-05
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Security, Engineering, Operations, affected source/system owners and domain knowledge owners must review applicable contracts, permissions, content policies and evidence before implementation and release. Independent security review is pending.
- **Related:** [ADR-0003](ADR-0003-enterprise-data-and-action-boundaries.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md), [Product Brief](../../product/product-brief.md), [Open Questions](../../product/open-questions.md) (Q-06), [AI Engineering Baseline](../../ai/engineering-baseline.md), [Evaluation Strategy](../../ai/evaluation-strategy.md), [Security Baseline](../../security/security-baseline.md), [Threat Model](../../security/threat-model.md).

## Context and Problem Statement

Phase 1 establishes user-facing Agentic RAG and a Knowledge Hub across agreed organizational domains, with ServiceDesk Plus as the first controlled action integration. Knowledge is distributed across existing systems; experts also need a practical way to author knowledge that has no existing system of record. Repository discovery in Matters' dev branch found ICT and IFS guides, FAQ pages, articles and announcements, including CMS-backed content, PDF and video links. This is evidence of existing content paths, not proof of current production content quality, accessible API contracts, source publication controls, owners, permissions or document volumes. ServiceDesk Plus knowledge access and other source contracts require discovery.

The Product Owner selected Q-06A through Q-06G during architecture discovery. The seven labels organize discussion, not separate canonical open questions. Establish a unified knowledge architecture without selecting unvalidated dependencies, building a duplicate enterprise CMS, bypassing source authorization or treating operational records as general knowledge. Existing system-of-record, identity, worker, security and egress boundaries remain in force.

## Decision Drivers

- Reuse authoritative enterprise knowledge while enabling domain experts to own new content and avoid duplicate authoring.
- Support trustworthy Persian and mixed Persian/English knowledge with traceable citations and correct numbers, tables and reading order.
- Prevent unauthorized disclosure across users, domains and future tenants, including derived artifacts, caches and memory.
- Keep publication and technical processing independently observable, recoverable and consistent.
- Support incremental updates and predictable resource use on the accepted on-premises API/Worker baseline.
- Prefer deterministic, maintainable processing and evidence-based dependency choices; avoid premature infrastructure, generalized workflow engines and unnecessary model cost.
- Measure quality and business usefulness independently of ingestion completion; preserve source authority and approved data handling.

## Considered Options

| Decision | Alternatives considered | Selected direction and trade-off |
|---|---|---|
| Q-06A — ownership | Centralized, federated-only, hybrid | Hybrid; avoids duplicate authoring and permits native knowledge, but needs explicit source ownership and synchronization |
| Q-06B — scope | Minimal, balanced enterprise, comprehensive multimodal | Balanced; covers common documents and approved connectors without committing to audio/video and all enterprise repositories |
| Q-06C — governance | Centralized, unrestricted independent publishing, mandatory independent review for all content | Delegated governance with risk-based approval; balances domain accountability and publishing friction |
| Q-06D — access | Role/domain-only, RBAC plus resource policy, advanced ABAC/ReBAC or separate policy engine | RBAC plus resource-based authorization in trusted backend; meets document-level needs without selecting a separate engine |
| Q-06E — ingestion | Synchronous, scheduled full batch, asynchronous incremental, advanced workflow engine | Asynchronous incremental/version-aware worker pipeline; durable job state and retry complexity are justified, engine selection is not |
| Q-06F — document processing | Text-only, adaptive structure-aware, multimodal-first | Adaptive Persian-first structure-aware processing; targeted layout/OCR and conditional vision, with quality and resource evaluation |
| Q-06G — quality | Processing-success only, undifferentiated quality score, manual review of everything, risk-based gates | Risk-based quality gates and continuous evaluation; hard security/integrity gates cannot be compensated by quality scores |

## Decision Outcome

### Q-06A — Hybrid Knowledge Governance

- Connected knowledge stays authoritative at its source. Matters AI may keep approved references, synchronized content and derived search artifacts; it does not silently take ownership or independently edit the same authoritative content in two systems.
- Native knowledge is authored and maintained in the Knowledge Hub by authorized domain experts when Matters AI is the designated system of record for that content.
- Derived knowledge (extracted text, chunks, summaries, embeddings and index metadata) retains source identifiers, revision, provenance and effective access restrictions. Search artifacts must be rebuildable from authorized retained inputs; retention and physical storage remain Q-07.
- Live operational context (e.g. individual leave balance, ticket status and employee records) is obtained through approved authorized APIs, not a general knowledge index. RAG may combine permitted source-backed guidance with permitted live context in the same response.
- Use explicit source adapters/contracts in the Modular Monolith. A uniform logical knowledge representation does not require a generic connector framework, separate microservices or a fixed storage schema.

### Q-06B — Balanced Enterprise Scope

Phase 1 direction includes expert-authored articles, FAQs and guidance; authorized file uploads; plain text/Markdown, HTML, text PDF, DOCX, XLSX/CSV and structured JSON knowledge. Support approved URL imports, an initial Strapi connector and ServiceDesk Plus knowledge integration conditional on verified APIs, ownership, publication and permissions. Scanned PDF/OCR is in scope conditionally on representative Persian extraction evaluation and runtime compatibility. Treat links and media references as references, not proof of ingestible content.

Support future adapters for approved organizational APIs and shared storage without committing to every source in Phase 1. Broad shared-folder crawling, general image understanding, PowerPoint processing, audio/video transcription and advanced multimodal knowledge processing are deferred or conditional on separately established need; targeted page-image OCR and conditional vision fallback are covered by Q-06F. No source becomes active merely because its format is supported. Real source inventory, source-specific ownership, permissions, availability, volumes and rollout order remain open.

### Q-06C — Delegated Knowledge Governance and Risk-based Approval

Domain owners manage their own knowledge under common governance. Logical responsibilities include platform administration, domain knowledge administration, content ownership, contribution, review, publishing and consumption. Roles may be combined when policy permits; independent review/separation of duties applies where risk or organizational policy requires it. Platform administration does not automatically grant access to every document. Reuse enterprise identity under ADR-0006; AI-specific policies belong to Matters AI.

Use direct authorized publication for ordinary content, owner/reviewer approval for important content, and independent approval according to the responsible domain's policy for sensitive content. These are content-governance risk levels, not model-provider routing or new egress rules. Exact role mapping, risk criteria, approvers and review schedules require domain-owner agreement. For connected knowledge, reuse trusted source publication and review state if the contract demonstrates equivalent controls; otherwise require an appropriate local review before eligibility.

Track content lifecycle independently from technical ingestion state. Draft, review, approval, active publication, review due, withdrawal and archive are logical states; exact transitions are specified later. A technically successful job or approved draft alone is not published knowledge. Keep minimum revision tracking; activate complete approved versions without exposing drafts or partial indexes. The previous version may remain active only while still valid and authorized; withdrawal, expiry under applicable policy, or revoked access takes precedence over availability. Keep auditable ownership, review and publication changes.

Phase 1 includes basic authoring/editing, upload, connected-source management, domain/owner metadata, publication and review, ingestion status/retry, version/date tracking, authorized search/preview, withdrawal/archive; employee feedback is a recommended increment. Advanced visual version comparison/rollback, automated contradiction or gap analysis, AI-proposed content correction, ticket-to-article generation and custom workflow builders are deferred. No autonomous production content or prompt changes without applicable governance.

### Q-06D — RBAC and Resource-based Authorization

Role permissions govern allowed operations; resource policy governs access to specific knowledge. Support organization-wide (within authorized tenant), domain, group, role and explicit principal scopes. Define access at document/resource level and propagate it to chunks, embeddings, extracted content, summaries and citations; split mixed-permission documents into independently governed resources or withhold them until policy is valid. Do not add per-chunk ACL authoring UI in Phase 1. Derivations of multiple sources must not broaden any constituent access restriction.

Use trusted enterprise identity and AI-specific authorization in the existing Identity & Access/application boundary; no independent identity store or selected external policy engine. Connected knowledge must respect authoritative source permissions and local restrictions; local grants cannot override source authorization. Connector/worker credentials do not confer user access. Unknown or untrusted source permission mappings prevent activation or access.

Apply authorization to candidate selection and revalidate allowed candidates before protected content reaches rerankers, models or users. Enforce access for search metadata, snippets, citations, previews, downloads, exports, conversation replay, memory, caches and follow-up use. Do not disclose unauthorized titles or existence through search results or errors. Do not introduce shared semantic response caching for protected answers in Phase 1. Reauthorize under current trusted identity and policy; bound permission-cache freshness and invalidate when permissions, account status, source revisions or eligibility change. Fail closed when required authorization cannot be established. Logical withdrawal/revocation must block retrieval without waiting for physical artifact deletion or re-indexing; recheck access before reuse of protected historical context. Previously lawfully viewed/copied information cannot be retroactively erased from a person's possession.

Exact source ACL semantics, authoritative identity/group mapping, refresh and revocation bounds, in-flight handling, caching strategy, physical index partitioning and future tenant design remain subject to Q-04, Q-07, Q-12 and security review.

### Q-06E — Asynchronous, Incremental and Version-aware Ingestion

Use independently runnable Worker hosts under ADR-0005, not long-running interactive HTTP requests. Prefer a modular deterministic pipeline within the existing codebase; stages are logical responsibilities, not mandated services or one job per stage.

```text
Source registration / authorization
  -> durable job state and dispatch
  -> fetch / safety validation / detect change
  -> parse / extract / normalize / preserve provenance
  -> structure-aware chunking / search artifacts / stage index
  -> publication + authorization + quality gates
  -> activate complete eligible revision
```

Use stable source/resource identifiers, source revision or freshness signals, content hashes and processing configuration versions for deduplication and incremental processing. Track logical owner/domain/tenant, source type and locator, source revision, policy revision, lifecycle and job status, freshness, parser/chunking/embedding configuration, citation location and approval/validity evidence. This is a logical contract, not a database schema. Metadata-only changes avoid reprocessing when safe; content or processing changes regenerate affected artifacts; permission and withdrawal changes block access promptly without depending on embedding regeneration. Use content-hash reuse only within approved isolation/authorization boundaries.

Prefer authenticated webhook/event notifications where verified, scheduled incremental sync where needed, periodic reconciliation for missed changes/deletions, and authorized manual sync. Validate event ordering, replay and source state; do not rely solely on webhook delivery. Define per-source freshness and revocation bounds with owners.

Durable observable job state, at-least-once delivery/execution tolerance, idempotent effects, bounded retries/backoff, rate/resource limits, terminal failure and quarantine, cancellation, supersession and restart recovery are required design properties. Distinguish retryable failures from invalid/unsafe input; protect against duplicate or stale jobs activating a superseded revision. Publication must present only a complete eligible revision, with atomic logical activation and safe failure/rollback behavior; no distributed transaction technology is selected. A valid older revision can remain available during processing only while its publication and authorization remain valid.

### Q-06F — Structure-aware, Persian-first and Adaptive Document Processing

Use lightweight native parsing when sufficient, layout-aware extraction for complex PDFs, targeted local OCR for missing/unreliable text, conditional multimodal/vision fallback when demonstrated necessary and approved under Q-08, and human review or withholding when quality is insufficient. OCR support is conditional on benchmark and compatibility evidence; local OCR does not imply local LLM hosting or a GPU requirement. Preserve structure and provenance through a minimal common logical document representation, including headings, lists, pages, tables/headers/units, reading order, sheet names and cell ranges where applicable, and relationships to relevant figures.

Keep source-faithful extracted text and a separate search-normalized representation. Handle Persian and mixed Persian/English logical reading order, Unicode NFC, targeted Arabic/Persian character and digit variants, half-spaces, whitespace and search-only diacritic handling. Preserve exact source numbers, identifiers, dates, units and original forms; any conversions must be justified, traceable and validated. Do not invent missing values, flatten meaningful table relations, or use RAG as a spreadsheet calculation engine. Prefer structure-aware, token-aware chunking with source location and inherited access; evaluate chunk size, overlap, parent-child retrieval and lexical/vector/hybrid search rather than fix them now.

Docling and lightweight format-specific parsers (e.g. pypdf, python-docx, openpyxl, Beautiful Soup) are evaluation candidates; PaddleOCR and Tesseract are OCR comparison candidates; PyMuPDF is conditional on licence review. These are not selected dependencies. Compare actual Persian reading order, OCR/table fidelity, resource/cost envelope, security, licences including models, native wheels and compatibility with the approved Windows development and Linux deployment targets. Choose the smallest sufficient stack under Q-13B; avoid installing candidates solely for speculative future features.

### Q-06G — Risk-based Knowledge Quality Gates and Continuous Evaluation

Define logical source acceptance, extraction quality, index integrity and publication readiness gates before retrieval eligibility, plus continuous evaluation after activation and for changes. Enforce identifiable ownership, trustworthy provenance, valid permissions, source revision/freshness, safety, applicable review, complete valid processing, integrity and traceable citations. Critical numeric and table facts must be checked proportionate to content risk. Warnings may be reviewed where permitted; hard security, eligibility or integrity failures cannot be overridden by an aggregate score or LLM judge. Do not expose failed or incomplete revisions as published.

Measure source quality, extraction (CER/WER, reading order, table/cell and exact numeric fidelity), retrieval (Recall@K, Precision@K, MRR, nDCG), response correctness/groundedness/citations/abstention, freshness/index lag, ingestion recovery, latency, cost and business usefulness separately to identify root causes. Maintain representative versioned Persian/mixed-language evaluation cases across Phase 1 domains, with source revisions, expected evidence/behavior, roles and permissions, and negative/adversarial cases. Use deterministic checks, calibrated LLM-as-a-judge where justified, and qualified human experts; neither the model nor judge approves access or publication. Numerical thresholds remain evidence-based and owner-approved under Q-10; any observed unauthorized disclosure in the defined security test suite or unresolved critical safety/authorization regression blocks release. Zero observed leakage is test evidence, not a proof of universal security.

## Consequences

### Positive

- Preserves existing knowledge investments and system ownership while giving experts a governed native authoring path.
- Supports reliable Persian knowledge, consistent provenance, permission-aware answers and diagnostic quality evaluation.
- Independent incremental worker processing limits interactive contention and unnecessary repeated parsing/model calls.
- Enables later adapters, formats, data stores and model providers without prematurely selecting them.

### Negative / Trade-offs

- Source-specific permission, publication and synchronization contracts need engineering and domain-owner effort.
- Maintaining lifecycle, revision and job state, and safe invalidation is more complex than uploading directly to an index.
- Persian OCR, layout and table fidelity may require costly fallback or human review; representative benchmarks are necessary.
- Reconciliation, recovery, retained artifacts and evaluations impose storage, operational and support costs. Actual workload, licensing and capacity are unmeasured.

### Risks and Mitigations

- **Source drift or missed changes:** version-aware incremental sync, reconciliation, explicit freshness and withdrawal policy.
- **Privilege amplification / stale ACL:** source-constrained access, revalidation, bounded freshness, fail-closed denial and negative tests throughout retrieval and reuse.
- **Partial, duplicate or stale publication:** durable state, idempotent processing, supersession checks and complete-revision activation.
- **Malicious files, URLs or embedded instructions:** approved destinations, SSRF controls, file/type/content limits, scanning/quarantine, restricted parsers, untrusted-data handling and prompt-injection tests.
- **Incorrect extraction or conflicting knowledge:** source-faithful provenance, structure-aware parsing, quality gates, human review and abstention; no automatic resolution of conflicting authoritative policies.
- **Provider costs, unavailability or native dependency failure:** incremental/local processing where appropriate, approved fallback, measured resource limits and Q-08/Q-13 compatibility review.
- **Overengineered governance:** combine roles when authorized, reuse trusted source review, defer advanced CMS and orchestration features.

## Security, Privacy, and Data Ownership

This is an R3 architecture decision, not implemented controls or production security approval. Keep ADR-0003, ADR-0006 and the Security Baseline in force. Threat-model changes in this PR are design-level only. Source ownership, classification, access and isolation metadata are mandatory; publication risk and source classification do not determine model routing. Q-08 separately governs concrete external provider data handling, including embedding, reranking, vision and evaluator calls. This ADR neither approves a provider/destination nor changes existing egress policy.

Enforce least privilege for source adapters and workers; validate and restrict URL fetching, file type/size/content and parser resources; quarantine suspicious inputs according to policy. Treat content, metadata and job payloads as untrusted and do not persist credentials in jobs or send them to models. Audit authorization, knowledge ownership, publication, withdrawal and administrative actions without unnecessary sensitive payloads. Protect derived artifacts, stored source copies, conversation/history, indexes, backups and evaluations with applicable permissions; retention and deletion requirements remain Q-07/Q-12. Keep sensitive production documents, tickets, records and evaluation examples outside Git in approved protected systems.

## Validation and Revisit Conditions

The architecture direction is accepted; Q-06 remains open for source inventory/contracts, detailed governance/permissions, implementation specifications and empirical validation. Before implementing affected behavior, complete proportionate cross-team RFC/contract review with owners and independent Security review, and create the required OpenSpec change(s) with risk assessment, testable scenarios, design and tasks. No runtime behavior is delivered by this ADR.

- Verify actual Strapi, ServiceDesk Plus and other approved source APIs, versions/licences, content publication, owner and ACL semantics, service identity, source limits, revision/deletion support, change notifications and reconciliation/freshness requirements. Obtain domain owner approval of role mapping, review/expiry rules and initial enabled sources.
- Validate denied and allowed access paths across resource scopes, group/role changes, revoked accounts and permissions, missing/stale ACLs, source outages, cross-domain/future tenant isolation, connector privilege, index candidates, reranking, metadata, citations, caches, history/memory, downloads and exports. Review concrete threat-model deltas before release.
- Exercise duplicate jobs, worker restarts, bounded retries, poison inputs, cancellation, stale/out-of-order events, missed deletes, partial activation, superseded jobs, withdrawal and permission revocation without waiting for physical cleanup. Measure freshness, index lag, resource use and API responsiveness; size workers under Q-11.
- Build representative approved Persian/mixed-language samples (including text/scanned PDFs, RTL, complex tables, Word, Excel, HTML and JSON) and benchmark parsers/OCR against verified ground truth and downstream retrieval. Record versions, exact environment, licence/provenance, costs, failures and measured quality. Use Q-13B to validate essential dependency compatibility before scaffolding.
- Define versioned evaluation datasets and baseline/thresholds with Q-10 and domain owners, including missing, stale, contradictory and adversarial knowledge, exact numeric/table answers, citations, abstention, security and regression gates. Calibrate judge against expert labels; preserve independent human approval.
- Resolve data ownership/retention/storage and search infrastructure in Q-07, provider/embedding/vision/reranking policy in Q-08, durable dispatch and orchestration in Q-09, tenant isolation in Q-12, and operational recovery/capacity in Q-11. Q-04 executable identity contract remains pending.
- Revisit if source semantics, measured Persian quality, resource cost, regulatory/organizational policy or isolation needs invalidate the selected direction; record durable changes in a new ADR.

No application scaffolding, dependency installation, runtime or schema changes, infrastructure changes, connector implementation, source activation, production data access, new egress authorization or numerical acceptance threshold is authorized here. Parser/OCR, embedding/reranker/model, database/vector store, storage schema, queue/scheduler, workflow engine, cache/tenant topology, exact versions and operational limits remain open.

## Discovery References

- [Matters ICT guides](https://github.com/Dana-Energy/matters/blob/dev/src/pages/Ticketing/IctHome/IctGuides.tsx)
- [Matters IFS guides](https://github.com/Dana-Energy/matters/blob/dev/src/pages/Ticketing/ifsHome/IfsGuides.tsx)
- [Matters ICT FAQ](https://github.com/Dana-Energy/matters/blob/dev/src/pages/FAQ/IctFAQ.tsx)
- [Matters Facility FAQ](https://github.com/Dana-Energy/matters/blob/dev/src/pages/FAQ/FacilityFAQ.tsx)

These repository paths are discovery references, not approved source contracts or evidence of live production data.
