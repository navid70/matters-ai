# ADR-0006: Enterprise Identity Federation and Delegated Authorization

- **Status:** Accepted (architecture direction; implementation and security approval pending)
- **Date:** 2026-12-02
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. DEEP owner, Security, and Operations review and acceptance of the executable contract remain required before implementation and production rollout.
- **Related:** [ADR-0003](ADR-0003-enterprise-data-and-action-boundaries.md), [ADR-0004](ADR-0004-independent-ai-backend-boundary.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md); Q-04.

## Context and Problem Statement

Matters AI is a separate application boundary with independently runnable API and Worker hosts. Employees should reuse their existing enterprise session; they must not acquire a second independent account or share enterprise credentials with the AI system. DEEP is the authority for identity and the permissions it owns. Product Owner confirms that coordinated changes to DEEP Authentication and APIs are feasible and a broader DEEP refactor is anticipated.

Repository discovery indicates that the existing DEEP JWT path uses symmetric signing and does not establish a dedicated AI audience and issuer validation contract. Repository configuration does not establish production configuration or effective permissions. No existing standards-compliant token-exchange endpoint has been verified. This is a new integration contract, not a claim that DEEP already implements it. Detailed findings affecting the enterprise trust boundary must be handled through the authorized DEEP/security workflow, not copied into this repository.

## Decision Drivers

- Reuse the enterprise session without duplicating authentication and identity lifecycle.
- Establish explicit resource audiences, least privilege and trusted authorization.
- Support user requests, delegated calls and separately authorized background workloads.
- Keep application modules independent of legacy DEEP claim formats and signing secrets.
- Enable incremental migration without requiring the full DEEP refactor first.
- Preserve future identity-provider replacement without changing domain logic unnecessarily.

## Considered Options

### Option 1 — Accept legacy JWTs and share the existing symmetric signing key

- Advantages: limited initial integration work.
- Disadvantages: expands signing trust, couples the AI backend to a legacy contract, and lacks a verified resource-specific audience boundary.
- Operational and security implications: rejected; compromise of a shared signing secret could affect multiple services.

### Option 2 — Online validation / introspection through DEEP

- Advantages: avoids distributing legacy signing secrets, supports centrally managed token status.
- Disadvantages: availability and latency depend on the validation service; alone it does not establish downstream delegation.
- Operational and security implications: may complement the accepted design for revocation/status checks; any fallback must preserve audience restriction and deny-by-default authorization.

### Option 3 — Resource-specific issuance and standards-based token exchange

- Advantages: separates resource trust boundaries, enables scoped delegation, supports asymmetric signing and provider migration.
- Disadvantages: requires coordinated changes, service authentication, key lifecycle management, and contract testing.
- Operational and security implications: selected, subject to security review and verified implementation.

### Option 4 — Replace enterprise authentication immediately with a dedicated identity provider

- Advantages: potentially simplifies long-term enterprise federation.
- Disadvantages: broader migration and organizational dependencies; delays the initial AI product.
- Operational and security implications: evaluate during the future DEEP refactor; no provider is selected here.

## Decision Outcome

Adopt **Option 3 — standards-based enterprise identity federation and delegated authorization**.

1. DEEP remains the enterprise identity authority for the capabilities it currently owns. DEEP or an approved identity provider acting in that trust boundary issues AI-specific access tokens from a valid enterprise session. Reuse established libraries and standards rather than constructing a custom authorization server or cryptographic protocol.
2. Matters obtains an AI-audience access token through an authorized issuance flow using the existing enterprise session. The exact browser/session integration is a reviewed contract, not a requirement to migrate current non-AI login flows. The browser is a public client and must not contain confidential client credentials. Matters AI accepts only credentials intended for its resource, not unrestricted legacy DEEP bearer tokens. Refresh tokens remain outside Matters AI.
3. Use short-lived, audience-restricted access tokens, asymmetric signing and trusted JWKS discovery. The initial proposed lifetime is 5–15 minutes; the exact lifetime, issuer, audiences, claims, algorithms, scopes, key rollover and revocation/status contract require security approval. Validate signature, configured issuer, intended audience, expiry, token type and required claims; deny unknown or invalid credentials. Do not fetch keys from arbitrary token-supplied URLs.
4. For approved downstream DEEP calls on behalf of a user, authenticate the calling workload and obtain a distinct least-privilege credential for the downstream resource using a standards-based exchange/delegation contract (RFC 8693 where applicable). The AI-audience token must not be replayed as a DEEP API credential. DEEP must validate the subject and actor, requested audience and scopes, tenant, account status and delegation policy. Effective delegated privileges must not exceed the permitted intersection of user, actor, resource and operation permissions.
5. The Identity & Access module is part of the accepted Modular Monolith. It exposes a provider-independent, trusted security context to application modules. The conceptual context identifies subject, principal type, tenant, verified scopes/roles/attributes, delegation actor/reference where applicable and request correlation. This is not a fixed schema. Domain modules do not independently decode JWTs or use unverified client-supplied identity attributes.
6. DEEP remains authoritative for enterprise permissions and business rules it owns. Matters AI owns AI-specific policies, knowledge access decisions constrained by authoritative source permissions, conversation access and tool authorization. The owner of a downstream operation enforces its own authorization. A valid token is not sufficient permission for every resource or action.
7. Distinguish user, delegated user and workload identities. API and Worker hosts authenticate with separately scoped workload identities where appropriate; a workload must not impersonate a user by supplying a user ID. Background ingestion and indexing use approved workload permissions. User-bound jobs retain only minimal identity/reference information and must re-establish current authorization and required approval at execution. If valid delegation is unavailable, deny or request renewed user interaction. Never persist user access/refresh tokens or signing credentials in job payloads, checkpoints, model context or logs.
8. Enforce tenant and domain isolation from the start, using trusted identity context rather than caller-supplied tenant identifiers. The final tenancy model remains Q-12. Enforce permission-aware retrieval before content is exposed to models or users, including caches, citation expansion and follow-up access. Bind approvals to the exact actor, tenant and action payload/version; reauthorize sensitive actions immediately before execution.
9. Maintain bounded permission caching with an approved freshness and invalidation strategy. Define account disablement, permission changes, session termination, revocation and key rotation behavior; short token lifetimes alone do not guarantee immediate revocation. Fail closed when required authorization cannot be established. Audit decisions, actor, resource, action, correlation and outcome without storing credentials or unnecessary sensitive payloads.
10. Prefer asymmetric service authentication, such as mTLS or private-key JWT; the exact method is open. Keep the identity-provider integration behind explicit adapters and contracts so that a future approved provider migration can preserve stable subject/tenant mappings and application authorization behavior.

## Consequences

### Positive

- Independent evolution of the AI backend and future DEEP authentication refactor.
- Explicit separation of resource credentials and authorization ownership.
- One reusable security context for interactive requests and background work.
- No dependency on a shared legacy JWT signing secret.

### Negative / Trade-offs

- Coordinated DEEP changes and cross-team contract testing are prerequisites.
- Key management, token lifecycle and current-permission checks add operational work.
- DEEP/identity-service outages may interrupt protected operations; safety takes precedence over unauthorized fallback.
- Identity-provider migration still requires subject mapping, compatibility tests and controlled rollout; adapters do not make migration free.

### Risks and Mitigations

- Token substitution or confused-deputy behavior: enforce resource audiences, token types, explicit delegation policy and actor authentication.
- Stale authorization: define revocation, cache freshness and current-permission checks with fail-closed behavior.
- Key compromise or rotation failure: use protected keys, configured key discovery, bounded key caching and reviewed rollover/incident procedures.
- Browser token theft: minimize token lifetime and exposure, prohibit confidential client credentials in browser code, and review token storage, XSS, CORS and session handling before implementation.
- Cross-tenant leakage or forged approval: authorize by verified tenant/resource/actor and test denial paths; approvals are not substitutes for permissions.
- Excessive asynchronous privileges: separate workload and user-delegated execution, prohibit serialized user credentials, and reauthorize at execution.
- Dependency on unfinished DEEP refactoring: implement the narrowly scoped integration incrementally; preserve existing non-AI flows and verify backward compatibility.

## Security, Privacy, and Data Ownership

This is an R3 identity/security architecture decision, not a production security approval. Existing systems retain their data and permission ownership. Identity attributes and delegation metadata are minimized. No token, signing key, service credential or private security finding may be sent to a model or committed to this repository. Apply the [Security Baseline](../../security/security-baseline.md) and [Threat Model](../../security/threat-model.md). External model-provider data handling is outside this ADR.

## Validation and Revisit Conditions

Before implementation, obtain DEEP-owner and Security review of the RFC and concrete API/token contract; confirm the deployed identity configuration, supported issuance/exchange flows, permitted resources, tenant/subject mapping, signing/JWKS, service authentication, revocation, cache semantics, rate limits, audit and failure behavior. Resolve trust-path security findings, including any exposed credentials and broken access controls, through the authorized system-owner process before trusting affected paths in production.

Use a dedicated OpenSpec change for observable identity/authorization behavior, with positive and negative contract/integration tests before release. Include at minimum: wrong issuer/audience/token type, expired or tampered tokens, unknown signing keys and key rollover, revoked/disabled users, scope escalation and unauthorized actor, forged tenant, cross-tenant retrieval and cache access, mismatched/stale approval, duplicate/retried background work, missing delegation, identity-provider outage, absence of credentials in logs/jobs/model inputs, and migration/backward compatibility. Confirm latency, availability and resource costs with measured evidence. Document rollback and staged deployment with DEEP owners.

Q-04 architecture direction is accepted; the concrete executable contract and integration/security evidence remain pending. Do not mark the integration implemented or the production gate passed on the basis of this ADR.

Revisit if DEEP's identity authority changes, delegated access cannot be implemented safely, revocation/availability requirements change materially, or the enterprise chooses a new identity provider. Record subsequent durable choices in new ADRs.

## Standards References

- [RFC 8693 — OAuth 2.0 Token Exchange](https://www.rfc-editor.org/rfc/rfc8693)
- [RFC 8725 — JSON Web Token Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725)
- [RFC 9700 — Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700)
- [RFC 7517 — JSON Web Key (JWK)](https://www.rfc-editor.org/rfc/rfc7517)

No identity-provider product, runtime framework, token library, policy engine, or physical deployment topology is selected by this ADR.
