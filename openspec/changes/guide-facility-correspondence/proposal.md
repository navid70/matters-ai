# Proposal

## Why

An employee asking how to send a non-confidential office parcel may only need instructions. Measure whether a cited answer resolves the question and whether employees who need service can prepare an accurate draft without knowing the Facility catalogue.

## What Changes

The Product Owner selected this first demonstration within the [Phase 1 scope](../../../docs/product/product-brief.md). Use synthetic data throughout.

- A domain expert publishes a text PDF through the Knowledge Hub.
- Show a short Persian answer and supporting page before offering a draft, even for direct requests. Let the employee finish with the answer.
- When no usable guide is available, say so. An independently authorized, valid template can still support drafting.
- Only an explicit employee choice starts an editable draft. Keep actual submission disabled under [ADR-0013](../../../docs/architecture/decisions/ADR-0013-enterprise-integration-and-action-architecture.md).
- Continue personal conversations across devices. Persist draft edits only on explicit save within the conversation. Protect concurrent edits and remove access to drafts when their conversation is deleted.

## Capabilities

### New Capabilities

- `knowledge-publication` governs eligibility, revision changes and withdrawal for expert-published guidance.
- `guided-service-drafts` covers cited guidance, personal history, service selection, explicit draft saves and safe fallback.

### Modified Capabilities

None.

## Impact

Proposed R3 behavior spans Matters, the AI API and worker, DEEP identity, protected documents and the Facility template contract. The first example does not limit subsequent portal rollout. The real procedure, permissions and template contract need owner and Security review. Runtime qualification remains open. This proposal authorizes no provisioning, live calls, production content or implementation.
