# Agent Harness Compatibility Specification

## Purpose

Defines a shared engineering contract that allows multiple coding-agent harnesses to work in the Matters AI repository without making any one vendor, model, or tool the source of truth.

## Requirements

### Requirement: Shared Agent Instructions

The repository SHALL maintain one canonical shared instruction entry point and document the minimum adapter needed by each supported harness without duplicating engineering policy.

#### Scenario: A harness cannot discover the shared instruction file

- **WHEN** a supported harness cannot discover the canonical `AGENTS.md`
- **THEN** the project SHALL provide a minimal harness-specific adapter that references the shared file without copying its policy

### Requirement: Shared OpenSpec Workflows

The project SHALL maintain one canonical project-level set of OpenSpec workflows and keep any harness-specific skill copies generated from that source.

#### Scenario: OpenSpec adapters are refreshed

- **WHEN** project-level OpenSpec skills are updated
- **THEN** generated harness copies SHALL match the canonical shared skill files and the repository quality gate SHALL detect drift

### Requirement: Harness Compatibility Is Evidence-Based

A coding-agent harness SHALL be classified as fully compatible only after its instruction discovery, skill discovery, OpenSpec workflow, testing, Git safety, approval, and verification behavior have been checked.

#### Scenario: A new harness is introduced

- **WHEN** a new coding-agent harness is proposed for project use
- **THEN** its compatibility status SHALL remain experimental or partial until the documented compatibility checks pass

### Requirement: Multi-Agent Changes Have Clear Ownership

Concurrent agents SHALL have explicit change ownership and isolated write scopes so that they cannot silently overwrite shared specifications or each other's implementation.

#### Scenario: Two agents implement independent tasks

- **WHEN** multiple agents work on one change concurrently
- **THEN** each SHALL use an isolated workspace and the change owner SHALL coordinate the single canonical task ledger and final integration
