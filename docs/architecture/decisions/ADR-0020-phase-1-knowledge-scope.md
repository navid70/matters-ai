# ADR-0020: Native-first knowledge in Phase 1

- **Status:** Accepted for product scope. Implementation and retrieval qualification remain open.
- **Date:** 2026-12-30
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approved scope. Domain owners, Engineering and independent Security review affected contracts and evidence.
- **Related:** [ADR-0010](ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md), [ADR-0013](ADR-0013-enterprise-integration-and-action-architecture.md), [ICT proposal](../../../openspec/changes/guide-ict-support/proposal.md), [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md)

## Context and Problem Statement

The first demonstration uses one synthetic ICT guide. The Product Owner clarified that all participating domains need a common place to manage knowledge. The only required uploaded files are simple and complex text PDFs. Experts also need to write guidance without producing a file. No required Phase 1 source depends on automatic synchronization.

## Decision Drivers

Preserve accuracy of Persian procedures, permissions, ownership and traceable citations. Keep publishing practical for experts and avoid operating unused parsers and synchronization jobs. Additional formats are expected later.

## Considered Options

- PDF uploads alone reduce editing work for the product team but force experts to generate and replace files for short answers.
- Native authoring and text PDFs share one publication workflow. Owners must maintain content, and some existing material will remain unavailable.
- Adding connectors, Office parsers and OCR now would reduce manual work for some sources. Each adds validation, patching and support costs. Connected content also requires verified ACL mappings, freshness bounds and deletion reconciliation. Reconsider if an essential source cannot be maintained safely in the Hub.

## Decision Outcome

This decision supersedes the Phase 1 source, format and corresponding evaluation scope of ADR-0010 and the initial knowledge connectors in ADR-0013. Keep their governance, ingestion, source authority and action controls.

- Authorized domain experts create and edit articles, guides and FAQs in the Knowledge Hub or upload text PDFs, including multi-column pages and tables. Apply the same review, processing, publication, revision, access and withdrawal rules to both paths.
- Defer scanned documents, OCR, image interpretation, additional file formats, URL imports and external knowledge synchronization, including DeepCMS and SDP Solutions. Keep DEEP identity, live authorized business APIs and the controlled SDP ticket workflow in scope.
- Preserve the shared logical representation in ADR-0010. Keep extraction specific to the input. Preserve original text, structure, source location and revision independently of search normalization. For a PDF, retain page references. For native content, identify the relevant section or FAQ entry. No separate connector platform is needed.

## Consequences

A single publication policy reduces duplication. The principal risk is outdated copies of externally owned procedures. Leave externally owned content at its source unless its owner explicitly transfers authority. A missing or unreliable guide cannot establish procedure. An independently permitted template can still support an explicitly requested draft.

## Security, Privacy, and Data Ownership

Enforce tenant and resource filters on every retrieval branch. Recheck active revision and current permissions before protected evidence reaches rerankers, models or users, including citations and history. Withhold unreliable or incomplete revisions. Never resolve conflicting authoritative policies by model preference.

The Product Owner reported no special document restriction and access to all AvalAI models. Limit embedding candidates to AvalAI. These statements grant no permission to export content. Review embedding inputs and answer context separately under [ADR-0011](ADR-0011-model-access-gateway-and-data-egress-architecture.md) and [ADR-0017](ADR-0017-avalai-gateway-and-spending-controls.md).

## Validation and Revisit Conditions

Use the [evaluation strategy](../../ai/evaluation-strategy.md) in the destination. Parser, embedding, ranking and reranking choices remain conditional. Require exact marked numeric facts, table associations and citations and no observed unauthorized disclosure in the defined cases. Reject failing paths. Revisit this scope if required content depends on scans, other formats or a separately governed source.
