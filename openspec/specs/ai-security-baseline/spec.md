# AI Security Baseline Specification

## Purpose

Defines the repository-level security and AI engineering policies that future Matters AI product changes must preserve and verify at their trusted runtime boundaries.

## Requirements

### Requirement: Security and Data Boundaries Are Documented

The Engineering Foundation SHALL document permission-aware retrieval, data isolation, system-of-record ownership, and the prohibition on direct model access to operational databases or credentials as mandatory product constraints.

#### Scenario: A new knowledge source is proposed

- **WHEN** a new knowledge source or domain is added to the product scope
- **THEN** its owner, classification, permissions, isolation boundary, and retrieval authorization requirements SHALL be documented before implementation

### Requirement: State-Changing Agent Actions Require Trusted Authorization

The Engineering Foundation SHALL define server-side tool authorization and explicit human approval as mandatory constraints for state-changing agent actions, including ServiceDesk Plus ticket submission.

#### Scenario: A ticket action is specified

- **WHEN** a change introduces or modifies ticket submission
- **THEN** its specification SHALL require explicit user approval, backend reauthorization, and authoritative confirmation from ServiceDesk Plus before success is reported

### Requirement: AI Evaluation and Version Governance Are Defined

The Engineering Foundation SHALL define versioning and regression-evaluation requirements for material model, prompt, retrieval, and tool changes, using non-sensitive repository datasets.

#### Scenario: A model or prompt change is proposed

- **WHEN** a material model, prompt, retrieval, or tool behavior change is proposed
- **THEN** the change SHALL identify the applicable evaluation dataset, versions, acceptance evidence, and regression gate without committing sensitive production data
