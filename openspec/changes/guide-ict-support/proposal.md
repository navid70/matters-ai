# Proposal

## Why

An employee whose print job is stuck may only need a short guide. Measure whether a cited answer resolves the issue and whether someone who still needs help can prepare an accurate ICT incident draft without knowing the catalogue.

## What Changes

Navid Talebi is the Product Owner and sole change owner. He selected ICT for the first synthetic demonstration. This replaces the Facility example while preserving [Phase 1 scope](../../../docs/product/product-brief.md). He approved the synthetic printer incident, acceptance rules, failure behavior and both spec deltas for [the demo](design.md).

- A domain expert publishes a text PDF through the Knowledge Hub for the first example. The Product Owner approved the synthetic answers and page references.
- Apply the same publication controls to simple and complex text PDFs and directly authored articles, guides and FAQs. Defer other uploads, OCR, image interpretation and external knowledge imports under [ADR-0020](../../../docs/architecture/decisions/ADR-0020-phase-1-knowledge-scope.md).
- Show a short Persian answer and supporting page or native reference before offering a draft, even for direct requests. Let the employee finish with the answer.
- When no usable guide is available, say so. An independently authorized, valid template can still support drafting.
- Collect optional feedback separately from confirmed resolution. Keep the authorized ordinary form reachable during AI outages. Prevent incomplete answers from becoming guidance.
- Only an explicit employee choice starts an editable draft. Keep actual submission disabled under [ADR-0013](../../../docs/architecture/decisions/ADR-0013-enterprise-integration-and-action-architecture.md).
- Continue personal conversations across devices. Persist draft edits only on explicit save within the conversation. Protect concurrent edits and remove access to drafts when their conversation is deleted.

## Capabilities

### New Capabilities

- `knowledge-publication` governs eligibility, revision changes and withdrawal for expert-published guidance.
- `guided-service-drafts` covers cited guidance, personal history, service selection, explicit draft saves and safe fallback.

### Modified Capabilities

None.

## Impact

This R3 change spans Matters, the AI API and worker, DEEP identity, protected documents and the ICT template contract. The first example does not limit subsequent portal rollout. The real procedure, permissions and template contract need owner and Security review. All executable work follows [verified transfer](../../../docs/architecture/decisions/ADR-0021-discovery-handoff-and-qualification.md) to the development repository. This proposal authorizes no provisioning, live calls, production content or implementation.
