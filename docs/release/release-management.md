# Release and GitHub Workflow

## Bootstrap Exception

The initial Engineering Foundation bootstrap was explicitly authorized for direct commits and pushes to `main`, without a feature branch or pull request. This is a one-time exception for the initial repository setup only.

No repository permissions, rulesets, branch protection, secrets, or other GitHub settings may be changed as part of this exception. If GitHub blocks a direct push, stop and report the exact limitation.

## Standard Development Workflow

All future product and engineering changes use:

1. Create an OpenSpec change and confirm its Definition of Ready.
2. Create a feature branch or isolated worktree.
3. Implement against the canonical `tasks.md`.
4. Run tests, security checks, documentation validation, and OpenSpec Verify as required by risk.
5. Open a pull request to `main`.
6. Obtain independent review and all required human approvals.
7. Merge only after required checks pass.
8. Archive the OpenSpec change and update release documentation where needed.

## Pull Request Requirements

A pull request should include:

- Linked OpenSpec change and affected capabilities.
- Problem and scope summary.
- Risk level and security/privacy impact.
- Architecture decisions and migration implications.
- Tests and verification evidence actually run.
- Rollback, recovery, or feature-disable plan where applicable.
- Confirmation that no secrets or sensitive datasets were committed.

## CI and Branch Protection

GitHub Actions provide automated checks, but required-check enforcement depends on repository settings. The connected GitHub API did not allow the current ruleset/branch-protection state to be verified. Do not claim that `main` is protected and do not modify those settings without explicit approval.

Before relying on required checks for production releases, a repository administrator must review the branch protection and ruleset configuration through GitHub's UI or an authorized API.

## Release Readiness

A release is ready only when applicable DoD criteria are met, required checks pass, security and AI evaluations are accepted, operational owners approve the rollout, and rollback/recovery arrangements are documented. Runtime-specific deployment and release automation will be defined after the runtime and hosting architecture are approved.
