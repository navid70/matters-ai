# ADR-0002: Keep the Engineering Contract Harness-Agnostic

- **Status:** Accepted
- **Date:** 2026-12-02
- **Decision owner:** Product / Engineering owner
- **Reviewers:** Engineering contributors
- **Related:** `bootstrap-engineering-foundation`

## Context and Problem Statement

The project may use Codex, Claude Code, Cursor, or future coding agents. Their native configuration, skill discovery, permissions, hooks, and subagent formats differ. Storing the only authoritative instructions in one tool's configuration would make migration expensive and create competing sources of truth.

## Decision Drivers

- Portability across vendors and model providers.
- One shared set of product and engineering rules.
- Minimal duplication and explicit ownership of generated adapters.
- Ability to validate new harnesses before relying on them.

## Considered Options

### Option 1 — Harness-agnostic repository contract with thin adapters

- Advantages: stable shared knowledge and low migration cost.
- Disadvantages: some harness-specific behavior requires adapters and compatibility tests.

### Option 2 — Native configuration as the primary project contract

- Advantages: direct access to each harness's capabilities.
- Disadvantages: duplicates rules and ties project knowledge to tool-specific formats.

## Decision Outcome

- The repository is the only canonical source for project knowledge and engineering policies.
- Root `AGENTS.md` is the shared instruction entry point.
- Shared skills and OpenSpec workflow files are stored in `.agents/skills/`.
- OpenSpec-generated Claude Code copies are stored under `.claude/skills/` and must remain identical to their canonical source.
- `.codex/`, `.claude/agents/`, native hooks, permissions, MCP configuration, and other harness-native settings are created only when a concrete requirement exists.
- No `CLAUDE.md` is created while the supported Claude Code version reads `AGENTS.md` in its place.
- Engineering roles are defined independently of model or harness, then mapped to native agents only when useful.

## Consequences

### Positive

- A harness can be replaced without rewriting specifications or architecture documents.
- Compatibility is measurable rather than assumed.

### Negative / Trade-offs

- Native feature parity is not guaranteed.
- Generated copies require drift detection and disciplined updates.

## Security, Privacy, and Data Ownership

Harness adapters cannot weaken the shared security contract. Native permissions are defense-in-depth and do not replace backend authorization or repository policy.

## Validation and Revisit Conditions

A new harness remains experimental until it passes the documented instruction, skill, OpenSpec, testing, Git safety, approval, and verification checks.
