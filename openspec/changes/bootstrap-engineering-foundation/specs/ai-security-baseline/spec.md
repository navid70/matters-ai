# Spec Delta

## Purpose

Defines the minimum security and AI reliability constraints for an enterprise assistant that retrieves organizational knowledge and invokes approved service actions on behalf of authenticated employees.

## ADDED Requirements

### Requirement: Permission-Aware Knowledge Access

Knowledge retrieval SHALL enforce the requesting user's current authorization and the source resource's access policy before retrieved content is exposed to the model or user.

#### Scenario: User requests restricted knowledge

- **WHEN** a user asks about a resource they are not authorized to access
- **THEN** the retrieval path SHALL exclude that resource and SHALL NOT reveal its protected content

### Requirement: Operational Data and Model Isolation

The language model SHALL NOT receive direct credentials or direct access to operational databases and privileged enterprise systems.

#### Scenario: Model requests operational database access

- **WHEN** a model output or tool request attempts to access an operational database directly
- **THEN** the trusted backend SHALL deny the request and require an explicitly authorized integration path

### Requirement: Authorized and Human-Approved Actions

State-changing agent actions SHALL be authorized by trusted backend policy, and ticket submission SHALL require explicit user approval before the ServiceDesk Plus action is executed.

#### Scenario: Ticket draft has not been approved

- **WHEN** a ticket draft exists without explicit user approval
- **THEN** the system SHALL NOT submit the ticket to ServiceDesk Plus

### Requirement: AI Behavior Is Evaluated and Versioned

Material changes to models, prompts, retrieval behavior, or agent tools SHALL be versioned and evaluated against a controlled, non-sensitive regression dataset before release.

#### Scenario: Model or prompt version changes

- **WHEN** a model, prompt, retrieval, or tool behavior changes materially
- **THEN** the change SHALL run the applicable AI regression evaluation and retain its version and result metadata
