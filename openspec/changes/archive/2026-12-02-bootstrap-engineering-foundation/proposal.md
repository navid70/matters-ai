# Proposal

## Why

Matters AI needs a durable engineering system that can support a multi-year enterprise product and multiple developers and AI coding agents without making any agent, model vendor, or IDE the authority for project knowledge. The repository is currently empty, so the engineering contract, product context, security baseline, and quality workflow must be established before product implementation begins.

## What Changes

- Establish the repository as the canonical source of truth for product context, specifications, architecture decisions, engineering policies, and change history.
- Adopt OpenSpec for specification and change management, Superpowers for engineering workflows, ADRs for durable architecture decisions, and TDD for behavior changes.
- Define shared agent instructions and harness compatibility rules, with minimal tool-specific adapters.
- Preserve the approved Matters AI Product Brief and record the approved Phase 1 scope interpretation.
- Establish security, AI engineering, evaluation, testing, risk, and human-approval baselines without selecting an unapproved runtime stack.
- Add documentation, OpenSpec, and secret-scanning quality gates for future changes.

## Capabilities

### New Capabilities

- `engineering-governance`: Repository-owned engineering policies, architecture governance, specification lifecycle, risk-based workflows, and quality gates.
- `agent-harness-compatibility`: Shared instructions and workflows that allow multiple coding-agent harnesses to follow one engineering contract.
- `ai-security-baseline`: Security and AI engineering requirements for permission-aware knowledge access, data isolation, safe tool use, evaluation, and human approval.

### Modified Capabilities

- None. This is the initial Engineering Foundation for an empty repository.

## Impact

- Adds product, architecture, engineering, security, AI, testing, and release documentation.
- Adds OpenSpec project configuration, active change artifacts, and official OpenSpec workflow skills.
- Adds minimal Codex/Claude compatibility entries and GitHub Actions quality gates.
- Does not add an application runtime, backend service, database, model provider, agent framework, or production integration.
