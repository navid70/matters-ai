# ADR-0011: Model Access, Gateway and Data Egress Architecture

- **Status:** Accepted (preferred architecture direction; LiteLLM security and provider compatibility gates, executable contracts and security approval pending)
- **Date:** 2026-12-05
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Security, Engineering, Operations and relevant data owners must review the executable design and provider terms; independent Security review remains pending.
- **Related:** [ADR-0003](ADR-0003-enterprise-data-and-action-boundaries.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [ADR-0007](ADR-0007-python-fastapi-backend.md), [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md), [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md), [ADR-0012](ADR-0012-data-persistence-retrieval-and-tenant-isolation-architecture.md), [Open Questions](../../product/open-questions.md) (Q-08), [Architecture Governance](../governance.md), [Security Baseline](../../security/security-baseline.md), [Threat Model](../../security/threat-model.md).

## Context and Problem Statement

Matters AI is an on-premises Modular Monolith with separate API and Worker hosts and cloud-first model inference. Phase 1 requires Persian grounded answers, controlled tool calling, embedding and potentially approved vision, reranking and evaluation calls. The approved long-term direction is an enterprise AI platform, not merely a chatbot. Metis and AvalAI are regional model-access candidates; their actual model routes, terms, availability, upstream processing, pricing and support are unverified. Local inference remains a future option, not a Phase 1 GPU commitment.

The initial recommendation favored a thin internal gateway; the Product Owner requested deeper comparison of specialized components. Applying the Architecture Decision Quality Gate, the revised preference is LiteLLM Proxy as a separately operated infrastructure component, not a custom business-logic microservice. Documented features and security advisories inform this direction, but no provider traffic, artifact execution, benchmark or procurement has occurred.

## Decision Drivers

- Current: approved model routes, consistent API/streaming/tool contracts, bounded retries, observability, cost accounting and secure credentials.
- Approved future: replace or add cloud/local models and providers, support additional enterprise AI workloads without duplicating gateway code.
- Hard constraints: trusted backend authorization, approved egress/provider terms, no enterprise secrets or unauthorized content in inference, verifiable artifacts and independent security review.
- Compare total lifecycle cost and complexity, including custom gateway code, network hop, state, security upgrades, operations, portability and replacement. Actual traffic and cost envelopes are unknown.

## Considered Options

| Option | Capability and lifecycle trade-off | Security / operational consideration |
|---|---|---|
| Direct provider SDK/client | Minimal deployment; appropriate for one stable provider and small workload; application must own route changes, usage and resilience | Fewer components, but credentials and provider-specific behavior spread without an explicit boundary |
| Thin internal Model Access gateway | Retains provider independence; inexpensive for a small set of routes; recurring custom code/testing for policy, usage and routing | Simple initial deployment; can be fallback if a dedicated proxy fails gates |
| LiteLLM SDK in application | Unified provider integration and routing without another service; less suitable for centrally managed keys/budgets | Adds provider dependency tree to application runtime; upgrades coupled to product |
| LiteLLM Proxy (preferred conditional direction) | Documented unified API, aliases, routing/fallback, keys, usage and rate controls; avoids recreating mature gateway capabilities | Separate service, privileged provider secrets, database for stateful features, extra hop and material supply-chain exposure |

A bespoke enterprise gateway is not justified now. Direct SDKs or another reviewed gateway remain viable if LiteLLM cannot pass security, compatibility or cost/operations gates. The strongest counterargument is that LiteLLM introduces a high-trust component and a documented history of compromised artifacts; a simpler client boundary may be preferable if actual needs are small or independent security approval cannot be obtained. The choice is conditional, not proof of lower measured total cost.

## Decision Outcome

1. Prefer self-hosted LiteLLM Proxy in a separate restricted container as the initial gateway candidate, subject to the hard validation gates below. Start with the open-source edition if the required features and licence terms are verified; commercial features, SSO, external multi-product management and enterprise licence are not committed. Do not install the LiteLLM SDK in the main application environment by default.
2. Keep a thin Model Access module in the Python application. Use a standard OpenAI-compatible client or an already justified framework client where adequate; avoid duplicate SDK abstractions and custom routing logic. The module owns capability-level request contracts, authorized context, safe tool/action semantics and provider-independent failure behavior; the proxy owns technical provider translation, configured aliases, routing, bounded resilience and usage controls. Neither proxy nor model is an enterprise identity or authorization authority.
3. Evaluate Metis and AvalAI as candidates, not approved destinations. Use versioned capability/model aliases and explicit supported-route configuration. Test chat, streaming, tool call IDs/arguments, structured output, cancellation, error semantics, token accounting and custom pricing for actual routes. Choose primary and alternate only from approved observed results, including Persian evaluation, network reachability from the company server, provider terms, availability, latency and cost. Prefer one primary model and evaluated fallback per required capability; stronger reasoning, vision, reranking and judge models only when justified.
4. Embedding model/version, dimension, normalization and similarity configuration are bound to each index generation. Do not automatically fall back to an incompatible embedding space. Rebuild/evaluate a separate index before switching models. Any reranking, vision, embedding or evaluator endpoint processing company data follows the same approval and egress rules. A specialized approved local inference route may later be added via the same logical Model Access boundary; no local server/GPU procurement is selected.
5. Routing is deterministic and based on approved capability, configured model/route, availability and operational limits. Do not introduce another agent to route requests. Apply bounded retries/backoff, explicit timeouts, concurrency and rate/cost budgets, cancellation and circuit breaking where justified. Coordinate retry responsibility between client, proxy and worker to avoid retry multiplication; never automatically replay a whole agent workflow after partial streaming or a state-changing tool action. Preserve safe partial-result/failure semantics, action idempotency, and authoritative outcome checks. If no approved route is available, fail safely and keep authorized direct knowledge search and ordinary Matters forms available where their dependencies permit.
6. For virtual keys, budgets and persistent gateway usage tracking, prefer a dedicated logical PostgreSQL database and least-privilege credentials, on an approved PostgreSQL server if operational/security isolation is acceptable. No access to the Matters AI application database, Qdrant, document storage or enterprise APIs. Separate gateway runtime/migration/admin identities and secret scopes. Redis is not an initial default: assess actual proxy mode, replica/worker coordination, distributed rate limits and queue needs in Q-09/Q-11. Do not claim distributed budget enforcement without evidence.
7. Apply default-deny network and configuration policy. Only trusted backend/worker identities call the gateway; no employee browser access or direct client-supplied provider keys, base URLs, routing parameters, arbitrary models or privileged admin endpoints. Constrain and validate outbound destinations, redirects, provider parameters and request schemas; disable client credential/route overrides. Use approved TLS/PKI, credentials from secret management, isolated administrative interface, restrictive container privileges and egress. No Docker socket, broad filesystem mounts or privileged workload identities. Logs, callbacks, integrations, telemetry and caches must not transmit or retain prompts, documents, tokens or sensitive outputs without an approved purpose and destination; do not use shared semantic response caching for protected answers.
8. Preserve configuration and model-route versions, provider/model IDs, request correlation, latency, error and usage/cost evidence without indiscriminate payload logging. OpenTelemetry remains the accepted standard. Exact features/edition, configuration, gateway database migration mechanism, software versions, image digest, client dependency, network topology, limits and operational runbook remain open.

## Consequences

### Positive

- Standard gateway capabilities can reduce custom development, support and integration work as models and workloads grow.
- Separate deployment and credentials can contain provider-specific changes and decouple application Python dependencies from gateway internals.
- Capability-based aliases, controlled fallback and consistent telemetry support planned enterprise evolution.

### Negative / Trade-offs

- Additional trust boundary, latency, patching, monitoring, state and failure mode; shared use by other products would increase blast radius and requires separate review.
- Provider compatibility is partial and route-dependent; proxy normalization does not guarantee uniform model semantics or correct cost.
- Gateway supply-chain compromise can expose payloads and provider credentials even inside an isolated container. Signature alone is insufficient.

### Risks and Mitigations

- Compromised package/image or vulnerable gateway → review current advisories and release provenance, verify signatures/attestations where available, scan and independently approve immutable image digest via approved registry, restrict access and egress, maintain rotation/rollback procedures; never use floating latest or unattended upgrades.
- Credential leakage or malicious route override → trusted workload access only, explicit request/route allowlists, disable client credential overrides, validate nested parameters, isolate secrets and admin access; verify denied paths.
- Provider outage, hidden upstream or retry storm → route-specific approval, bounded retry and rate policies, tested alternate or unavailable behavior, no unsafe replay.
- Unsupported capabilities or untrustworthy usage accounting → route-specific contract and cost validation; disable unsupported routes and features.
- Overengineering → deploy only the capability set justified for Phase 1; retain a thin client fallback rather than two simultaneous production gateways.

## Security, Privacy, and Data Ownership

R3 direction accepted by the Product Owner; production egress and independent Security approval are not granted here. Corporate cloud-first direction permits authorized data necessary for an approved purpose to be processed by approved cloud providers under reviewed terms. Keep source classification and permissions for knowledge governance and applicable obligations; do not introduce classification-based model routing or blanket content-redaction pipelines by default. Minimize to needed authorized context, exclude secrets/credentials, apply any mandatory restrictions or targeted redaction required by data owners, law or provider policy, and deny unapproved data/destinations. Source authorization does not by itself authorize external transfer.

Review data processing terms for each route including upstream providers/subprocessors, geography, retention/deletion, training/secondary use, incident handling, access and contract restrictions. A local intermediary is not proof of local processing or zero retention. Apply this policy to all model-related calls and telemetry exports. Operational systems remain systems of record; gateway has no authority to execute tools, read enterprise records or alter permissions. The gateway's own usage/configuration state is separate from AI-owned application state under ADR-0012. Any use of real company data in validation requires explicit applicable approvals.

## Validation and Revisit Conditions

Before accepting executable use, complete a bounded Q-13B/Q-08 spike and owner/independent Security review, with actual versions, commands, environment, results and limitations. Existing architecture and release gates remain in force.

- **Supply chain hard gate:** review current vendor security policy, March 2026 package compromise and October 2026 release compromise notices, advisories (including credential exfiltration/SSRF), supported stable/LTS status, licence boundaries and patch/maintenance evidence. Verify the selected artifact's exact digest and trusted provenance/signature, vulnerability assessment, registry acquisition and deployment isolation; confirm no known unresolved unacceptable exposure. Verify credential rotation and rollback procedures. If the gate fails, do not deploy LiteLLM; revisit a thin provider client or alternative gateway under governance.
- **Capability and provider gate:** compare approved test routes for Metis/AvalAI using synthetic or explicitly approved inputs, from the target network; validate chat/streaming/tool/structured output/embedding and conditional capabilities, timeouts, cancellation, rate limits, fallback, price accounting, representative Persian quality and upstream/contract terms. Unknown or unapproved routes stay disabled. Measure gateway overhead, resource use and operating cost; verify whether PostgreSQL and Redis/replica coordination are required for selected features.
- **Security and reliability gate:** test unauthorized callers/admin actions, provider/base-URL overrides, credential access, unexpected external egress, payload logging/export, route isolation, stale keys/budget state, retries and partial streaming/tool failures. Verify that no protected data or enterprise tokens reach unauthorized destinations. Obtain source/data-owner and Security approval for actual routes and retention. Define applicable numerical targets from measured baseline with Q-10/Q-11.
- Specify observable behavior in future OpenSpec changes and use risk-based negative/integration tests, evaluation and human release approval. Review if provider conditions, licence, security posture, resource overhead, compatibility or workload changes make the alternative preferable.

Q-08 remains open for executable configuration, selected provider/model routes, data contracts, egress approval and observed validation. No installation, package pinning, Docker/Compose changes, network change, production data access, provider subscription, credential creation or scaffolding is authorized by this ADR.

## Evidence and References

- [LiteLLM proxy request architecture](https://docs.litellm.ai/docs/proxy/architecture) and [virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys)
- [LiteLLM security policy](https://github.com/BerriAI/litellm/security/policy), [advisories](https://github.com/BerriAI/litellm/security/advisories) and [malicious package advisory](https://github.com/advisories/GHSA-92x9-889m-jgmw)
- [March 2026 security update](https://github.com/BerriAI/litellm-docs/blob/main/blog/security_update_march_2026/index.md) and [image security guidance](https://github.com/BerriAI/litellm-docs/blob/main/docs/proxy/docker_image_security.md)
- [Metis documentation](https://docs.metisai.ir/) and [AvalAI documentation](https://docs.avalai.org/en/) (candidate sources; actual routes/terms not validated)

References describe available functionality and known risks as of discovery, not evidence that a specific release or configuration passes the gates.
