# Spec Delta

## Purpose

Help an employee understand a procedure and optionally prepare an editable service draft without submitting a ticket.

## ADDED Requirements

### Requirement: Offer guidance before drafting

The assistant SHALL show a short Persian answer supported by eligible guidance with a reference to the relevant source revision and PDF page or native section or entry. It SHALL distinguish insufficient evidence from a supported answer and SHALL never infer procedure from form fields.

#### Scenario: An answer resolves the question
- **WHEN** an employee asks what to check when printing stalls and the published PDF guide answers the question
- **THEN** the employee sees the supported instructions and can open the relevant page
- **AND** the employee can indicate resolution and finish without creating a draft

#### Scenario: Native guidance answers the question
- **WHEN** the authorized employee's question is answered by an eligible native article, guide or FAQ
- **THEN** the answer links to the relevant section or entry of that revision under current permissions
- **AND** no draft starts without the employee's explicit choice

#### Scenario: Employee directly requests registration
- **WHEN** the employee asks to report a printer incident and a guide and service are available
- **THEN** the assistant presents guidance and its citation before the option to prepare a draft
- **AND** neither the request text nor an instruction in any knowledge source starts a draft

#### Scenario: No trustworthy guidance but a valid service
- **WHEN** a guide is missing, inaccessible, conflicting or insufficient and the service and template are independently verified and permitted
- **THEN** the assistant states that reliable guidance is unavailable without revealing restricted sources or inventing instructions
- **AND** the employee can still choose to prepare a template-based draft

### Requirement: Separate feedback from resolution

Matters SHALL accept optional positive or negative feedback on an authorized answer or a no-guide outcome. Only explicit confirmation of resolution without a draft SHALL count as answer-only resolution.

#### Scenario: No reliable guidance and negative feedback
- **WHEN** an employee rates the absence of reliable guidance as unhelpful
- **THEN** the rating is associated with that outcome without exposing any protected source
- **AND** the question is not counted as resolved

#### Scenario: Helpful answer without confirmation
- **WHEN** an employee rates a cited answer positively and leaves without confirming resolution
- **THEN** the rating is linked to that answer and revision without counting it as resolved

### Requirement: Protect interrupted answers and audited operations

The system SHALL release guidance only after validating the complete answer, citations and current access. It SHALL block protected operations if identity or mandatory audit cannot be established. Loss of optional telemetry alone SHALL NOT block permitted work.

#### Scenario: Generation fails or eligibility changes
- **WHEN** generation stops prematurely or a cited revision becomes ineligible before disclosure
- **THEN** no protected or partial answer is shown, persisted as guidance or reused in a follow-up
- **AND** no draft or paid retry is initiated automatically

#### Scenario: Audit and monitoring failures have different effects
- **WHEN** optional tracing fails but required audit remains available
- **THEN** authorized guidance, publishing and draft saves can continue

#### Scenario: Mandatory audit is unavailable
- **WHEN** a required audit record cannot be secured for protected disclosure, publication or draft save
- **THEN** the affected operation cannot take effect and the employee sees no false success

### Requirement: Authorize the service independently

The system SHALL verify identity, requester, portal, permissions and current template before creating or revising a draft. It SHALL keep the ordinary Matters form available wherever separately permitted.

#### Scenario: A guide is readable but the service is denied
- **WHEN** an employee can read the procedure but lacks permission to use the service
- **THEN** guidance remains available without exposing restricted form data or allowing a draft

#### Scenario: Neither guide nor incident access
- **WHEN** an employee lacks both guide and incident permissions
- **THEN** no restricted title, content, template or draft option is disclosed

#### Scenario: AI is unavailable
- **WHEN** the assistant is unavailable and the employee opens the ordinary ICT flow
- **THEN** Matters allows the ordinary form only under its own authorization and does not transfer private draft contents automatically

#### Scenario: A different service is requested
- **WHEN** the employee requests a new printer
- **THEN** the assistant does not start or offer a printer incident draft

#### Scenario: Service selection is ambiguous
- **WHEN** the employee's request could match multiple permitted services
- **THEN** the assistant asks for clarification and blocks drafting until one permitted service and a valid template are established

#### Scenario: A template changes or access expires
- **WHEN** the template becomes stale or unsupported, service access changes or authorization cannot be checked
- **THEN** the system blocks further drafting until revalidated, protects existing data and offers only independently permitted alternatives

### Requirement: Prepare a private editable preview

The system SHALL require explicit selection of the draft option, collect only necessary missing or invalid values, and allow the requester to review and correct the draft. It SHALL clearly label the preview as unsubmitted and keep all ServiceDesk Plus writes disabled for the demo.

#### Scenario: Complete and correct a draft
- **WHEN** the employee selects draft preparation with a valid title, an invalid printer ID and a missing symptom
- **THEN** the assistant retains the title, requests an eligible printer ID and a supported symptom and does not guess either value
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
- **AND** feedback linked to the deleted conversation cannot be reused, including after restore
- **AND** required audit evidence follows its independent retention policy

#### Scenario: Recover from a backup taken before deletion
- **WHEN** a backup predates a conversation deletion or permission revocation
- **THEN** recovery reapplies current deletion, expiry and access decisions from independent evidence before reopening access
- **AND** unverifiable conversations, drafts, linked feedback and evaluation samples remain quarantined
- **AND** retained audit evidence cannot re-enable deleted content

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
