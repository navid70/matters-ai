# Spec Delta

## Purpose

Help an employee understand a procedure and optionally prepare an editable service draft without submitting a ticket.

## ADDED Requirements

### Requirement: Offer guidance before drafting

The assistant SHALL show a short Persian answer supported by eligible guidance with a reference to the relevant document revision and page. It SHALL distinguish insufficient evidence from a supported answer and SHALL never infer procedure from form fields.

#### Scenario: An answer resolves the question
- **WHEN** an employee asks how to send a non-confidential office parcel and the published guide answers the question
- **THEN** the employee sees the supported instructions and can open the relevant page
- **AND** the employee can indicate resolution and finish without creating a draft

#### Scenario: Employee directly requests registration
- **WHEN** the employee asks to register a shipment and a guide and service are available
- **THEN** the assistant presents guidance and its citation before the option to prepare a draft
- **AND** neither the request text nor an instruction in a PDF starts a draft

#### Scenario: No trustworthy guidance but a valid service
- **WHEN** a guide is missing, inaccessible, conflicting or insufficient and the service and template are independently verified and permitted
- **THEN** the assistant states that reliable guidance is unavailable without revealing restricted sources or inventing instructions
- **AND** the employee can still choose to prepare a template-based draft

### Requirement: Authorize the service independently

The system SHALL verify identity, requester, portal, permissions and current template before creating or revising a draft. It SHALL keep the ordinary Matters form available wherever separately permitted.

#### Scenario: A guide is readable but the service is denied
- **WHEN** an employee can read the procedure but lacks permission to use the service
- **THEN** guidance remains available without exposing restricted form data or allowing a draft

#### Scenario: Service selection is ambiguous
- **WHEN** the employee's request could match multiple permitted services
- **THEN** the assistant asks for clarification and blocks drafting until one permitted service and a valid template are established

#### Scenario: A template changes or access expires
- **WHEN** the template becomes stale or unsupported, service access changes or authorization cannot be checked
- **THEN** the system blocks further drafting until revalidated, protects existing data and offers only independently permitted alternatives

### Requirement: Prepare a private editable preview

The system SHALL require explicit selection of the draft option, collect only necessary missing or invalid values, and allow the requester to review and correct the draft. It SHALL clearly label the preview as unsubmitted and keep all ServiceDesk Plus writes disabled for the demo.

#### Scenario: Complete and correct a draft
- **WHEN** the employee selects draft preparation with a known destination, a zero parcel count and missing required details
- **THEN** the assistant retains the valid destination, asks for a positive count and requests the remaining required details without guessing
- **AND** editing a field revalidates the preview against the current authorized template

#### Scenario: Someone else requests the draft
- **WHEN** another employee or tenant supplies the draft reference
- **THEN** the system denies access without exposing the draft or its fields

#### Scenario: An employee asks to send or a session is interrupted
- **WHEN** the employee asks to submit, cancels, retries or loses the connection during preparation
- **THEN** the system makes no ticket write, issues no ticket number and reports no submission success

### Requirement: Resume personal conversations across devices

The system SHALL make retained history and saved drafts available only within the owning employee's conversation and current permissions. It SHALL recheck source eligibility before replaying or reusing derived content.

#### Scenario: An employee changes devices
- **WHEN** the same employee signs in on another device and opens an authorized conversation
- **THEN** the employee can continue from its permitted history and latest explicitly saved draft state

#### Scenario: Access changes after an answer
- **WHEN** an earlier answer relies on a withdrawn revision or a source whose current access cannot be established
- **THEN** neither history, previews nor follow-up context expose the protected answer, title, source or derived information
- **AND** unrelated permitted conversation content remains available

#### Scenario: Delete a conversation with a saved draft
- **WHEN** the owner deletes the conversation
- **THEN** the conversation and all its drafts become inaccessible across devices, including through old references
- **AND** delayed saves, retries and restored copies cannot recreate the deleted content
- **AND** required audit evidence follows its independent retention policy

### Requirement: Save draft changes explicitly

The system SHALL persist a draft or changes to it only when the employee chooses «ذخیرهٔ پیش‌نویس». It SHALL verify current ownership, service access, template and version on save, prevent silent overwrite and distinguish saving from submission.

#### Scenario: Leave without saving
- **WHEN** an employee edits a preview and leaves without saving
- **THEN** reopening the conversation restores only the previous saved version, or no draft if none was saved
- **AND** replaying chat messages does not recreate an unsaved preview

#### Scenario: Save and retry after interruption
- **WHEN** a permitted employee explicitly saves and repeats the same operation after losing the response
- **THEN** at most one saved change takes effect and success is shown only after persistence is confirmed
- **AND** no ticket approval or submission occurs

#### Scenario: Competing saves
- **WHEN** two devices change the same saved revision and one saves first
- **THEN** the stale save is rejected, the employee is informed of the conflict and the newer saved state is preserved
