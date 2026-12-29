# Spec Delta

## Purpose

Let domain experts publish verifiable procedural guidance while keeping incomplete, withdrawn and restricted revisions out of employee answers.

## ADDED Requirements

### Requirement: Publish an eligible text PDF

The Knowledge Hub SHALL restrict publication to authorized domain roles and require an owner, audience, classification, revision and any required review. It SHALL show publication and processing status separately. Only complete, approved, published and successfully processed revisions SHALL be eligible for use.

#### Scenario: Expert publishes a guide
- **WHEN** an authorized Facility expert publishes an eligible text PDF and processing completes
- **THEN** authorized employees can find the active revision and open the cited page
- **AND** an audit record identifies the actor, revision and publication decision

#### Scenario: Processing succeeds without required approval
- **WHEN** a candidate revision finishes processing while approval is pending or an unauthorized actor tries to publish it
- **THEN** employees cannot retrieve that revision and publication controls cannot be bypassed

#### Scenario: Text cannot be used reliably
- **WHEN** a file is unsafe, image-only or fails the agreed text or page quality checks
- **THEN** the expert sees a safe failure reason and can provide a corrected file
- **AND** no partial results become available as guidance

### Requirement: Respect current publication and permissions

The system SHALL enforce current tenant, audience and resource access for retrieval, previews, citations, files and reused results. It SHALL exclude ineligible evidence before reranking, model processing or employee disclosure.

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
