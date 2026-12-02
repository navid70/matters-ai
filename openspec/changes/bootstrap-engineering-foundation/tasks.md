# Tasks

## 1. Repository and OpenSpec Foundation

- [x] 1.1 Create the project OpenSpec configuration and bootstrap change metadata; verify the configured schema and project context with `openspec status --change bootstrap-engineering-foundation`.
- [x] 1.2 Create and self-review the proposal, three capability specifications, design, and this task ledger; verify all required artifacts with `openspec validate bootstrap-engineering-foundation --strict`.

## 2. Product and Architecture Context

- [x] 2.1 Preserve the approved Product Brief and append the approved Phase 1 scope interpretation; verify the source content and decision addendum against the supplied Product Brief.
- [x] 2.2 Add architecture governance, the architecture overview, ADR template, and initial accepted ADRs; verify every accepted decision is consistent with the approved Design and no proposed stack is marked accepted.

## 3. Engineering Governance

- [x] 3.1 Add the Engineering Constitution, development workflow, DoR/DoD, risk-based workflow, and agent roles; verify that OpenSpec owns specifications and `tasks.md` remains the only task plan.
- [x] 3.2 Add the dependency management policy, harness compatibility strategy, and toolchain guide; verify Codex and Claude share the same canonical instructions and all native configuration remains optional.
- [x] 3.3 Add CONTRIBUTING and release-management guidance; verify the bootstrap-only direct-push exception is distinct from the future PR workflow.

## 4. Security and AI Baseline

- [x] 4.1 Add the security baseline and initial threat model; verify permission enforcement, data isolation, prompt-injection defense, tool authorization, human approval, and secret handling are covered without inventing runtime controls.
- [x] 4.2 Add the AI engineering baseline and evaluation strategy; verify prompt/model versioning, synthetic or de-identified datasets, retrieval evaluation, observability, and regression gates are defined without committing sensitive data.

## 5. OpenSpec and Harness Integration

- [x] 5.1 Install the official OpenSpec v2.2.0 core workflows plus Verify in `.agents/skills/`, configure Codex and Claude targets, and add generated Claude copies; verify required skill files exist and every Claude copy is byte-for-byte equal to its canonical source.
- [x] 5.2 Document independent Superpowers installation for Codex and Claude Code and its single-plan integration with OpenSpec; verify no Superpowers source or duplicate plan is vendored in the repository.

## 6. Quality Gates and Verification

- [x] 6.1 Add deterministic local Markdown-link validation and its tests; verify the test suite passes and the repository contains no broken local Markdown links.
- [x] 6.2 Add GitHub Actions for OpenSpec validation, documentation checks, adapter parity, and secret scanning with pinned action revisions; verify the resulting workflow runs pass on `main`.
- [x] 6.3 Run final OpenSpec strict validation, documentation tests, adapter parity, secret scanning, and a complete diff review; verify all applicable gates pass before marking this task complete.

## Workflow follow-up

- The three accepted capability specifications have been synced into `openspec/specs/` and validated with `openspec validate --specs`. Archive this change only after the archive workflow's final confirmation step, preserving the task history.
- Preserve the initial direct-to-`main` bootstrap exception; all subsequent product changes use the documented branch and pull-request workflow.
