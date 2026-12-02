# ADR-0001: Adopt OpenSpec, Superpowers, ADRs, and TDD

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owner:** Product / Engineering owner
- **Reviewers:** Engineering contributors
- **Related:** `bootstrap-engineering-foundation`

## Context and Problem Statement

Matters AI needs a repeatable engineering method that supports multiple developers and coding-agent harnesses while keeping requirements, design decisions, implementation work, and verification traceable. A tool-specific workflow or multiple parallel planning systems would create drift and make long-term maintenance dependent on individual agents.

## Decision Drivers

- One canonical specification and change lifecycle.
- Clear separation between product requirements, architecture decisions, and implementation tasks.
- Test-first implementation for behavior changes.
- Proportionate workflow depth based on risk.
- Reusable engineering practices across different coding agents.

## Considered Options

### Option 1 — OpenSpec + Superpowers + ADR + TDD

- Advantages: clear artifact ownership, explicit change lifecycle, composable engineering skills, durable decision history, and test-first implementation.
- Disadvantages: developers must learn and maintain the workflow; integration rules are needed to avoid duplicate plans.

### Option 2 — Harness-native planning only

- Advantages: lower initial setup for one tool.
- Disadvantages: creates vendor coupling and weakens portability across agents.

## Decision Outcome

Adopt **OpenSpec + Superpowers + ADR + TDD**.

- OpenSpec owns product specifications, change proposals, design artifacts, task breakdowns, and change lifecycle.
- Superpowers supplies engineering workflows such as brainstorming, systematic debugging, TDD, code review, and verification.
- ADRs record accepted architecture decisions and their trade-offs.
- TDD is the default for behavior changes and security-sensitive logic.
- Risk-based governance determines which additional reviews and evidence are required.

For an OpenSpec change, `tasks.md` is the sole canonical implementation plan. Superpowers planning output must be consolidated into that file; no parallel plan is committed.

## Consequences

### Positive

- Changes are traceable from requirement to implementation and verification.
- The project can replace or add coding-agent harnesses without replacing its engineering method.

### Negative / Trade-offs

- Initial onboarding and documentation require effort.
- OpenSpec and Superpowers versions must be updated deliberately and compatibility-tested.

## Security, Privacy, and Data Ownership

The workflow does not grant agents additional system permissions. Human approval and trusted backend authorization remain mandatory for sensitive or state-changing operations.

## Validation and Revisit Conditions

Revisit this ADR only if OpenSpec or Superpowers becomes unavailable, cannot satisfy the canonical artifact contract, or a material workflow limitation is demonstrated. Any alternative must preserve the repository-owned specification and task source of truth.
