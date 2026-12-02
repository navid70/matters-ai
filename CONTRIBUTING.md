# Contributing to Matters AI

## Working Agreement

The repository is the shared engineering contract. Product context, accepted architecture decisions, specifications, policies, and change history must be committed here rather than left only in an agent conversation or personal workspace.

Read:

1. [AGENTS.md](AGENTS.md)
2. [Product Brief](docs/product/product-brief.md)
3. [Engineering Constitution](docs/engineering/constitution.md)
4. [Development Workflow](docs/engineering/development-workflow.md)
5. [Risk-Based Workflow](docs/engineering/risk-based-workflow.md)
6. [Architecture Governance](docs/architecture/governance.md)
7. [Dependency Management](docs/engineering/dependency-management.md)

## Developer Setup

- Install Git and a supported coding-agent harness.
- Install the OpenSpec CLI at the version recorded in [toolchain.md](docs/engineering/toolchain.md).
- Configure the OpenSpec custom profile to include the six core workflows plus Verify, then run `openspec update` from the repository root.
- Install Superpowers separately for each harness you intend to use. Follow the official installation instructions in [toolchain.md](docs/engineering/toolchain.md).
- Run the repository checks before starting work.

The OpenSpec workflow profile is stored in each developer's global CLI configuration. It is not a repository-level lockfile. CI checks the committed project skill set so that a developer's local profile cannot silently redefine the shared contract.

## Change Workflow

1. Create a change with a concise kebab-case name and a clear goal.
2. Explore when requirements or constraints are unclear.
3. Propose the change and write its specification delta, design when applicable, and task breakdown.
4. Review the change before implementation. Obtain explicit human approval for decisions that affect product scope, security boundaries, architecture, data ownership, or irreversible operations.
5. Implement the tasks in order. Keep `tasks.md` as the only task ledger.
6. Use TDD for behavior changes. Add or update tests alongside the implementation that needs them.
7. Verify the implementation against the specification and applicable quality gates.
8. Archive the change only after the tracked work and required verification are complete.

OpenSpec router invocations differ by harness. Use the native invocation shown by the installed OpenSpec skill (for example, `$openspec` in Codex or `/openspec` in Claude Code). Do not copy OpenSpec commands into a second planning system.

## Git and Review

- Product changes use a feature branch and pull request targeting `main`.
- A pull request must explain the change, link the OpenSpec change, summarize risk, list verification evidence, and identify any migration or rollback implications.
- Keep commits focused and descriptive.
- Do not force-push or rewrite shared history.
- Do not bypass checks or change repository settings to make a change pass.
- The direct-to-`main` permission granted for the initial Engineering Foundation bootstrap is a one-time exception and does not apply to future product work.

## Multi-Agent Collaboration

- Assign one accountable owner to each OpenSpec change.
- Use separate worktrees or branches for parallel implementation.
- Assign non-overlapping files or modules to concurrent agents.
- The change owner coordinates the single `tasks.md` and integrates all results.
- A reviewer should independently assess correctness, security, and maintainability.
