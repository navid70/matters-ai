# Initial Threat Model

## Status

Initial product-level threat model, based on the approved Product Brief and accepted data/action boundaries. It is not a completed implementation threat model. Update it when the identity, runtime, APIs, storage, or deployment topology are selected.

## Assets

- Employee identity, roles, domains, and permissions.
- Organizational documents, knowledge sources, and source metadata.
- Ticket content, attachments, status, and operational workflows.
- Service credentials, API tokens, and model-provider credentials.
- Prompts, model outputs, tool definitions, and approval state.
- AI-owned conversation, ingestion, evaluation, and audit data.

## Trust Boundaries

1. Employee browser and Matters UI.
2. Authenticated Matters session and AI backend.
3. Backend policy enforcement and agent orchestration.
4. Knowledge ingestion and retrieval services.
5. Existing enterprise systems such as ServiceDesk Plus, DEEP, and Strapi.
6. Model Gateway and any external model provider.
7. Repository, CI, developer workstations, and coding-agent tools.

## Threat Scenarios and Required Mitigations

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Direct or indirect prompt injection in user input or retrieved content | Policy override, data disclosure, unsafe tool calls | Treat content as untrusted; isolate instructions; enforce authorization outside the model; test injection scenarios |
| Cross-user, cross-domain, or cross-tenant retrieval leakage | Confidential data exposure | Permission-aware retrieval, source metadata, isolation tests, cache partitioning and invalidation |
| Model requests an unauthorized tool or changes arguments | Unauthorized system action | Tool allowlist, schema validation, backend authorization, bounded capabilities, audit |
| Forged, stale, or ambiguous user approval | Unapproved ticket submission | Bind approval to exact action payload; expire approval; reauthorize at execution |
| Duplicate or partially completed ticket submission | Duplicate records or inconsistent user state | Idempotency, authoritative response handling, reconciliation, and explicit failure states |
| Malicious URL or document parser input | SSRF, parser exploit, resource exhaustion | URL allowlists, network egress restrictions, safe parsers, size limits, scanning, isolation |
| Sensitive data sent to an external model provider | Data leakage or policy violation | Data classification, minimization, approved egress policy, redaction, provider governance |
| Secrets exposed in source, logs, or CI | Unauthorized access and persistence | Secret manager, least privilege, secret scanning, rotation and incident response |
| Model or prompt regression | Incorrect answers, fabricated citations, unsafe behavior | Versioning, evaluation dataset, regression gates, monitoring and rollback |
| Compromised or overprivileged coding agent | Unauthorized repository or environment changes | Least-privilege permissions, reviewed diffs, protected future PR workflow, no secrets in prompts, audit |

## Identity and Delegation Threats (ADR-0006)

The following are design requirements, not implemented controls or a completed security review.

| Threat | Potential impact | Required mitigation |
|---|---|---|
| Token substitution, audience confusion or algorithm/key misuse | Unauthorized service access | Resource-specific credentials; validate signature, configured issuer, audience, expiry, token type and required claims; trusted JWKS and rollover; never share legacy signing secrets |
| Confused deputy or excessive token exchange privileges | Unauthorized downstream access | Authenticate workload; constrain subject, actor, tenant, audience and scope; independently authorize operation at its owner |
| Revoked session, disabled account or stale permission cache | Access after authority withdraws permission | Reviewed token status/revocation and cache invalidation contract; reauthorize sensitive operations; fail closed when necessary |
| Browser token theft or unsafe client credentials | Session impersonation | Short-lived resource token, reviewed browser/session storage, XSS/CORS controls, no confidential client secret or refresh token in AI |
| Job payload impersonation or credential retention | Unapproved asynchronous actions | Distinct workload/user delegation, no serialized user credentials, current authorization and exact approval revalidation |
| Tenant spoofing, unsafe identity mapping or cache reuse | Cross-domain disclosure | Trusted subject/tenant mapping, resource-scoped policy, permission-aware retrieval and cache isolation tests |
| Identity authority outage or signing-key rotation | Protected operations unavailable or unsafe bypass | Bounded retries and key caching, monitored rollover, deny unauthorized fallback, explicit failure behavior |

## Security Assumptions to Validate

- [ADR-0006](../architecture/decisions/ADR-0006-enterprise-identity-and-delegated-authorization.md) accepts the enterprise identity and delegation direction. Confirm production issuer, token issuance/exchange, audience, scopes, subject/tenant mapping, workload authentication, revocation, key rotation, permission cache freshness and failure policy with DEEP owners and Security before implementation.
- Actual ServiceDesk Plus API permissions, version, licensing, and integration contracts must be verified.
- DEEP, Strapi, and other knowledge-source permissions and APIs must be inspected.
- External model data-egress policy and provider retention terms require organizational approval.
- The exact tenant/domain isolation model must be defined before shared indexes or caches are introduced.

## Required Review Triggers

Revisit this threat model when adding a data source, model provider, tool, write operation, new domain, tenant boundary, external network path, or new form of persistent memory. R3/R4 changes require a reviewed threat-model delta before release.
