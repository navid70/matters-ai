# Spec Delta

## Purpose

Defines a shared engineering contract that allows multiple coding-agent harnesses to work in the Matters AI repository without making any one vendor, model, or tool the source of truth.

## ADDED Requirements

### Requirement: Shared Agent Instructions

All supported coding agents SHALL consume the same repository-owned engineering instructions and policies, using only minimal harness-specific adapters where required.

#### Scenario: Codex and Claude work on the same repository

- **WHEN** Codex and Claude Code inspect the project instructions
- **THEN** both SHALL resolve to the same canonical `AGENTS.md` and linked engineering policies

### Requirement: Shared OpenSpec Workflows

Supported coding agents SHALL use the same project-level OpenSpec specifications, change folders, and task breakdowns.

#### Scenario: Change is continued in another harness

- **WHEN** a change created by one supported harness is continued by another
- **THEN** the second harness SHALL use the existing OpenSpec artifacts without rewriting or duplicating the specification or task plan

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
