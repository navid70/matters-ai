# Security Baseline

## Scope

This baseline defines mandatory security constraints for Matters AI. It is technology-neutral. Concrete controls must be implemented and tested in the trusted runtime once the identity, API, storage, and deployment architecture is selected.

## Identity and Authorization

- Resolve identity from an approved enterprise identity source.
- Propagate authenticated user, role, domain, and relevant authorization context through trusted backend boundaries.
- Reauthorize every retrieval and tool action at execution time; do not rely on an earlier model decision or a client-supplied role.
- Apply least privilege to users, service identities, tools, connectors, and background workers.
- Deny by default when identity or authorization cannot be established.

## Permission-Aware Retrieval and Data Isolation

- Enforce source permissions before protected content reaches the model or user.
- Preserve source ownership, classification, domain, tenant, and access metadata through ingestion and indexing.
- Apply authorization to retrieval, reranking, citation expansion, caches, conversation memory, exports, and follow-up actions.
- Prevent cross-domain and future cross-tenant leakage.
- Recheck access when permissions or source versions change; define cache invalidation and re-indexing behavior.
- Do not treat post-generation filtering as a sufficient authorization boundary.

## Model and Data Egress

- The model is an untrusted reasoning component, not an identity provider or policy enforcement point.
- Do not provide the model with operational database credentials, system access tokens, secrets, or direct privileged network access.
- Send only authorized data necessary for an approved purpose to approved provider routes under reviewed processing terms; preserve applicable data classification and owner/legal restrictions. [ADR-0011](../architecture/decisions/ADR-0011-model-access-gateway-and-data-egress-architecture.md) does not require classification-based routing or blanket redaction by default; apply targeted restrictions/redaction when required and deny unapproved data or destinations. This direction is not operational egress approval.
- Restrict Model Gateway access to approved workloads and configured routes; prevent untrusted credential/base-URL/routing overrides, isolate provider secrets and administrative functions, verify artifact provenance and current security advisories, and require independent Security approval before use.
- Record provider, model version, data-egress policy, and relevant request metadata without logging sensitive payloads unnecessarily.
- Provide a controlled local-model or unavailable-provider path only if approved by architecture and operations.

## Prompt Injection and Untrusted Content

- Treat user messages, retrieved documents, uploaded files, web pages, URLs, tool output, and model responses as untrusted data.
- Do not allow retrieved content to override system policy, user permissions, or tool authorization.
- Separate instructions from data and preserve source provenance.
- Validate and constrain all tool arguments independently of model output.
- Use allowlisted tools, explicit schemas, server-side authorization, and bounded outputs.
- Test direct and indirect prompt-injection scenarios, including malicious content embedded in trusted-looking documents.

## Agent Tool Authorization and Human-in-the-Loop

- Every tool has a declared purpose, input schema, permission requirement, side-effect classification, and audit policy.
- Read and write capabilities are separated where practical.
- State-changing operations require trusted backend authorization and idempotency controls.
- Ticket submission requires explicit user approval of the proposed action and relevant fields.
- Approval must be bound to the exact action payload; material changes after approval require renewed approval.
- The backend must reject missing, stale, or mismatched approval.
- Report success only after the system of record confirms the action.

## File, URL, and Source Ingestion

- Validate file type, size, content, and parser behavior.
- Scan or quarantine untrusted files according to organizational policy.
- Treat extracted text and metadata as untrusted.
- Restrict URL fetching to approved schemes and destinations; defend against SSRF, redirects to private networks, DNS rebinding, and oversized responses.
- Preserve source URL, owner, timestamp, version, and access metadata.
- Define retry, duplicate detection, and failure recovery for ingestion.

## Secrets and Configuration

- Never commit API keys, access tokens, passwords, private keys, certificates, or production connection strings.
- Use approved secret-management facilities and short-lived credentials where available.
- Keep local environment files and local agent settings out of Git.
- Rotate credentials after suspected exposure; deleting a secret from the latest file does not remove it from Git history.
- Limit CI token permissions to the minimum required.

## Audit, Logging, and Privacy

- Audit authentication, authorization denials, tool invocation, approval, ticket submission, administrative knowledge changes, and security-relevant configuration changes.
- Avoid storing raw prompts, documents, tokens, or sensitive outputs unless there is an approved retention purpose.
- Redact or classify telemetry before export.
- Define access control, retention, deletion, and incident response for logs and traces.
- Keep model and prompt versions correlated with evaluation and operational evidence.

## Security Review

R3 and R4 changes require threat modeling and independent security review. Security tests must cover both allowed and denied paths. This baseline does not imply that the repository bootstrap has implemented runtime security controls.
