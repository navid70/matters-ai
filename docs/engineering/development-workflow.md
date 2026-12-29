# Development Workflow

## Ownership of the Workflow

- **OpenSpec:** canonical specification and change management.
- **Superpowers:** engineering execution practices and skills.
- **ADR:** durable architecture decisions.
- **TDD:** default test-first method for behavior changes.
- **Human owner:** accountable for product scope, accepted architecture, sensitive approvals, and release decisions.

## Standard Change Lifecycle

1. **Explore (optional):** inspect the problem, current specifications, source, tests, constraints, and evidence. Resolve material ambiguity before committing to a design.
2. **Propose:** create an OpenSpec change with a concise proposal and capability list.
3. **Specify:** describe observable behavior and acceptance scenarios in the change's spec deltas.
4. **Design:** document architecture, data flow, trust boundaries, alternatives, risks, and migration considerations when the change is cross-cutting or material.
5. **Review:** obtain human review for product scope, architecture, security, privacy, data ownership, and irreversible decisions.
6. **Apply:** implement the tasks in dependency order, using TDD and other relevant Superpowers workflows.
7. **Verify:** check implementation against the spec, tests, security controls, documentation, and quality gates.
8. **Archive:** sync accepted spec deltas and archive the completed change.

`sync` may be used before final archive when the accepted requirements need to be reflected in the main specs while work remains open. It is not a mandatory step for every change.

## Artifact Ownership

| Artifact | Canonical owner | Rule |
|---|---|---|
| Product context | `docs/product/product-brief.md` | Preserve accepted context and distinguish proposals |
| Product behavior | `openspec/specs/` | Current accepted behavior |
| Active change | `openspec/changes/<id>/` | Proposal, spec deltas, design, tasks |
| Task breakdown | `openspec/changes/<id>/tasks.md` | Only task ledger and implementation plan |
| Architecture decisions | `docs/architecture/decisions/` | Accepted durable decisions; governed by RFC/ADR policy |
| Dependency policy | `docs/engineering/dependency-management.md` | Selection, pinning, updates, security, and licensing |
| Engineering rules | `docs/engineering/` | Shared policies |
| Shared agent entry point | `AGENTS.md` | Short routing and mandatory rules |
| Shared OpenSpec skills | `.agents/skills/` | Canonical skill files |
| Claude skill copies | `.claude/skills/` | Generated adapter; never edit manually |

Do not create `docs/superpowers/plans/`, a second task checklist, or harness-specific copies of project requirements.

## Superpowers Integration

| Superpowers practice | OpenSpec destination / evidence |
|---|---|
| Brainstorming | Refine proposal and design |
| Writing Plans | Consolidate the plan into the same OpenSpec `tasks.md` |
| TDD | Tests and implementation tasks |
| Systematic Debugging | Root-cause analysis; update the change if scope or requirements change |
| Code Review | Review the diff and record evidence under the [applicable Git workflow](../release/release-management.md) |
| Verification Before Completion | OpenSpec Verify, CI, test output, and acceptance evidence |
| Subagent / parallel work | Read-only investigation and review here, coordinated through the same `tasks.md` |

Superpowers does not own a second specification or task system.

## TDD and Verification

- Write a failing test before implementing a behavior change.
- Observe the failure and confirm it represents the intended behavior.
- Implement the smallest change that passes.
- Refactor without changing the behavior and rerun relevant tests.
- For documentation, schemas, generated files, and workflows, use deterministic validators rather than artificial unit tests.
- Run the OpenSpec Verify workflow before archive for changes at R2 or higher, and for any change whose risk or acceptance criteria warrant it.

## Multi-Agent Execution

- Assign one accountable owner to each active change.
- Serialize edits on `main` during discovery. Use isolated worktrees or branches for parallel implementation in the destination under its own Git policy.
- Do not let two agents independently modify the same spec, ADR, or `tasks.md`.
- The change owner maintains the canonical task ledger and integrates work.
- A reviewer should independently assess correctness, security, and maintainability.

## Stop Conditions

Pause and seek human input when implementation would require changing approved product scope, a security boundary, system-of-record ownership, an irreversible data migration, a material architecture decision, or an unapproved external data transfer.
