# Dependency Management Policy

## Current Scope

The repository currently contains engineering documentation and repository-validation tooling, not an application runtime. Python and FastAPI are selected under [ADR-0007](../architecture/decisions/ADR-0007-python-fastapi-backend.md), and uv is the accepted Python project/dependency manager. Exact Python and package versions remain pending compatibility validation under Q-13. This policy governs future dependencies.

## Principles

- Add a dependency or external service only when it provides material value compared with existing platform capabilities, mature alternatives and custom implementation. Apply the [Architecture Decision Quality Gate](../architecture/governance.md#architecture-decision-quality-gate) for durable choices; assess total lifecycle cost including custom code, testing, upgrades, operations and replacement, not just dependency count.
- Prefer maintained, well-supported packages with clear ownership, release history, security response, documentation, and compatible licences.
- Evaluate direct and transitive dependencies, maintenance activity, known vulnerabilities, licence obligations, provenance, install scripts, permissions, runtime compatibility, performance, and operational cost.
- Avoid overlapping libraries, unnecessary wrappers, abandoned packages, and dependencies used for trivial functionality.
- Prefer official registries and verifiable release artifacts. Do not install untrusted packages or execute unreviewed installation scripts.
- Do not use floating `latest` references in reproducible automation.

## Package Manager and Lockfile

When an application workspace is introduced:

- Select one package manager per workspace and document the decision.
- Commit the canonical lockfile and use frozen/immutable installation in CI.
- Keep package-manager and runtime versions explicit and reproducible.
- Do not maintain competing lockfiles for different package managers in the same workspace.
- Record important tooling versions in `docs/engineering/toolchain.md`.

## Version and Update Policy

- Prefer the newest stable release that meets compatibility, security, licensing, independent operation and support requirements. Document the reason and revisit trigger when selecting an older release. Keep reviewed versions reproducible. Among viable options, consider transferable production skills and evidence of real use.
- Apply security fixes according to severity and exposure; do not defer a known exploitable vulnerability merely to preserve a routine update cadence.
- Group low-risk patch updates when appropriate and verify them with the full relevant test suite.
- Handle major upgrades as explicit changes with release-note review, migration analysis, regression testing, and rollback considerations.
- Do not combine unrelated dependency upgrades with feature work.
- Pin GitHub Actions to full commit SHAs and use Dependabot to propose updates; review the action source, permissions, release, and changelog before accepting them.

## Supply-Chain and Licence Review

For material dependencies, record:

- Package name, exact version, source and maintainer.
- Licence and compatibility with the product's distribution model.
- Known vulnerabilities and maintenance status.
- Transitive dependency and install-script risks.
- Whether the package handles sensitive data, credentials, network access, or code execution.
- Upgrade and replacement options.

A software bill of materials (SBOM) may be introduced when the runtime and release process justify it. Do not create a placeholder SBOM or dependency inventory before application dependencies exist.

## Automation

Dependabot currently updates GitHub Actions only. Enable package-ecosystem updates after a real package manifest and lockfile are introduced. CI should use deterministic installs and appropriate vulnerability, licence, and provenance checks once the runtime stack is selected.
