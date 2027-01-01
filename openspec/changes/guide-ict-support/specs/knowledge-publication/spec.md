# Spec Delta

## Purpose

Let domain experts publish verifiable procedural guidance while keeping incomplete, withdrawn and restricted revisions out of employee answers.

## ADDED Requirements

### Requirement: Publish native guidance and text PDFs

The Knowledge Hub SHALL let authorized experts create and edit native articles, guides and FAQs and upload simple and complex text PDFs. Phase 1 SHALL exclude other file formats, OCR, image interpretation and external knowledge imports.

#### Scenario: Expert publishes a guide
- **WHEN** an authorized ICT expert publishes an eligible text PDF and processing completes
- **THEN** authorized employees can find the active revision and open the cited page
- **AND** an audit record identifies the actor, revision and publication decision

#### Scenario: Expert revises native content
- **WHEN** an authorized expert edits a published FAQ, article or guide
- **THEN** the edit stays unavailable to employees until it passes the same review, publication and processing rules as a PDF
- **AND** eligible readers can open the relevant section or entry of the active revision once published

#### Scenario: Complex Persian PDF contains a table
- **WHEN** a multi-column text PDF contains a procedure code, a quantity and a unit in a right-to-left table
- **THEN** eligibility requires the correct reading order, row, column heading, quantity, unit and page association
- **AND** a revision that loses these associations remains unavailable

#### Scenario: Unsupported input
- **WHEN** a contributor offers a non-PDF file, a scan requiring OCR or an external source for automatic import
- **THEN** the Hub cannot activate it as knowledge or start external synchronization
- **AND** the contributor can provide a text PDF or author the guidance directly

### Requirement: Enforce publication eligibility

The Knowledge Hub SHALL restrict publication to authorized domain roles and require an owner, audience, classification, revision and any required review. It SHALL show publication and processing status separately. Only complete, approved, published and successfully processed revisions SHALL be eligible for use.

#### Scenario: Processing succeeds without required approval
- **WHEN** a candidate revision finishes processing while approval is pending or an unauthorized actor tries to publish it
- **THEN** employees cannot retrieve that revision and publication controls cannot be bypassed

#### Scenario: Text cannot be used reliably
- **WHEN** a file is unsafe, image-only or fails the agreed text or page quality checks
- **THEN** the expert sees a safe failure reason and can provide a corrected file
- **AND** no partial results become available as guidance

### Requirement: Authorize external processing independently

The system SHALL require separate authorization for the data, purpose and route before sending any content for external embedding, reranking or generation.

#### Scenario: An authorized reader has no approved external route
- **WHEN** a reader may open the guide but the required external processing route is unapproved or cannot be verified
- **THEN** neither the query nor source content nor derived data is sent externally for that operation
- **AND** no automatic provider switch or gateway bypass occurs

### Requirement: Respect current publication and permissions

The system SHALL enforce current tenant, audience and resource access for retrieval, previews, citations, files and reused results. It SHALL filter each retrieval path before combining candidates and recheck current authorization and the active revision before reranking, model processing or employee disclosure.

#### Scenario: Permission changes after search
- **WHEN** a matching revision is withdrawn or access is lost after candidate selection but before evidence is used
- **THEN** the candidate cannot reach a reranker, model or employee through any retrieval path

#### Scenario: An update is retried
- **WHEN** a replacement is incomplete or a delayed job completes after a newer revision became active
- **THEN** only the current valid revision is served and the late result cannot overwrite it

#### Scenario: Processing is interrupted after accepting a revision
- **WHEN** a revision has been accepted and dispatch is interrupted, a message is lost or the worker stops
- **THEN** the committed request remains recoverable and its status is visible to authorized staff
- **AND** recovery and duplicate delivery produce at most one effective activation of that eligible revision

#### Scenario: Withdrawal or loss of access
- **WHEN** a guide is withdrawn, expires, or access is revoked or cannot be verified
- **THEN** subsequent reads, including old citation links and cached answers, reveal no protected title, content or file
- **AND** retrying an earlier processing job cannot restore eligibility

#### Scenario: Recover an index containing withdrawn evidence
- **WHEN** restored files or index entries predate a withdrawal, expiry or access change
- **THEN** the system checks the active revision and current permissions before reuse
- **AND** it quarantines unverifiable evidence and blocks disclosure through search, previews and citations
