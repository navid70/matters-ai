# Agent Harness Compatibility Strategy

## Objective

Allow Codex, Claude Code, Cursor, and future coding agents to operate against one repository-owned engineering contract. The goal is shared requirements, decisions, specifications, and workflows—not identical native capabilities or identical agent behavior.

## Shared Contract

| Concern | Canonical source |
|---|---|
| Project instructions | Root `AGENTS.md` |
| Product context | `docs/product/` |
| Architecture decisions | `docs/architecture/decisions/` |
| Engineering and security policies | `docs/engineering/`, `docs/security/`, `docs/ai/` |
| Specifications and changes | `openspec/` |
| Shared workflow skills | `.agents/skills/` |
| Task breakdown | OpenSpec change `tasks.md` |

## Harness-Specific Adapters

Adapters may contain only the minimum configuration needed for native discovery or execution. They must reference or be generated from the shared contract rather than restating it.

| Harness | Shared instructions | OpenSpec skills | Native configuration location | Current project status |
|---|---|---|---|---|
| Codex | `AGENTS.md` | `.agents/skills/` | `.codex/` only when needed | Upstream-supported; project smoke test required |
| Claude Code | Reads `AGENTS.md` in place of `CLAUDE.md` | `.claude/skills/` generated copies | `.claude/agents/`, `.claude/settings.json` only when needed | Upstream-supported; project smoke test required |
| Cursor | Shared instructions/skills where supported | `.agents/skills/` | `.cursor/` only when needed | Candidate; not yet project-validated |
| Future harness | Shared files where supported | Native adapter or manual invocation if required | Harness-owned directory only | Experimental until assessed |

No `CLAUDE.md` is maintained while Claude Code supports reading `AGENTS.md` in its place. If a future Claude Code version changes this behavior, add a minimal `CLAUDE.md` adapter that imports or points to `AGENTS.md`; do not duplicate the policy.

## OpenSpec Adapter Rules

- OpenSpec CLI version and project-level skills are recorded in [toolchain.md](toolchain.md).
- `.agents/skills/` is the canonical shared skill source.
- `.claude/skills/` contains OpenSpec-generated copies for Claude Code on environments where symlinks are not used.
- `.agents/skills/.openspec-target` records the configured tool targets.
- Do not edit generated skill copies manually.
- After an OpenSpec upgrade, inspect the generated diff and verify parity before committing.
- The optional Verify workflow is part of the project's required skill set. Each developer must select a custom global profile containing core plus Verify before running `openspec update`. CI checks the committed result.

## Compatibility Levels

- **Full:** all required compatibility checks pass on the exact harness version and repository state.
- **Partial:** the harness can follow the contract with documented manual steps or limitations.
- **Experimental:** initial support exists, but required checks are incomplete.
- **Unsupported:** the harness cannot reliably satisfy the minimum contract.

Upstream support is not the same as project validation. A harness remains Experimental or Partial until the project smoke tests are recorded.

## Required Compatibility Checks

1. **Instruction discovery:** the harness reads `AGENTS.md` and follows its canonical links.
2. **Skill discovery:** the harness discovers or can explicitly invoke the installed shared OpenSpec workflows.
3. **Specification access:** it reads active and archived OpenSpec artifacts without changing their meaning.
4. **Change continuity:** it can continue an existing change created by another harness.
5. **Task integrity:** it uses the existing `tasks.md` and does not create a parallel plan.
6. **Verification:** it runs the repository's tests and quality gates and reports actual evidence.
7. **Git safety:** it respects branch/worktree rules and never force-pushes or bypasses checks.
8. **Approval boundaries:** it pauses for required human decisions and does not infer approval from silence.
9. **Security contract:** it follows least privilege, data isolation, retrieval permissions, tool authorization, and secret-handling rules.
10. **Native adapter isolation:** harness-specific configuration stays in its own directory and does not become a source of truth.

## Migration Procedure

1. Install the new harness and record its exact version.
2. Run the compatibility checks against a disposable test change.
3. Add only the adapter required for instruction or skill discovery.
4. Verify that the same OpenSpec change can be continued and completed.
5. Update the compatibility matrix with evidence and known limitations.
6. Keep the existing harness until the new one reaches the required compatibility level.

Migration must not require rewriting product context, ADRs, specifications, tests, or task history.
