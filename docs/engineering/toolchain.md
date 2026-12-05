# Engineering Toolchain and Version Policy

This document records the versions used to bootstrap the repository; it is not the application runtime version lock. Python and FastAPI are selected for the application backend under [ADR-0007](../architecture/decisions/ADR-0007-python-fastapi-backend.md). The accepted application toolchain direction is recorded below; the exact Python runtime and dependency versions will be recorded after compatibility validation (Q-13).

## OpenSpec

| Item | Baseline |
|---|---|
| CLI | `2.2.0` |
| Upstream | [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) |
| Release | [v2.2.0](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.2.0) |
| Source commit | `f1cd852f4edce22b8df9548a4df889172ca8ff25` |
| Schema | Built-in `spec-driven` |
| Scope | Project |
| Tools | Codex and Claude Code |
| Profile | Core six workflows plus optional Verify |

OpenSpec v2.2.0 introduced the `openspec` skill router and reference files for skills. The official workflow skills are sourced from the v2.2.0 release and committed under `.agents/skills/`; Claude-specific copies are generated under `.claude/skills/`.

### Developer setup

The OpenSpec profile is global to each developer machine. Before updating project skills:

```bash
openspec config profile
# Select the six core workflows plus Verify and save as the custom profile.

openspec update --dry-run
openspec update
openspec validate --all --strict
```

For a fresh project, the equivalent initial setup is:

```bash
openspec init --scope project --tools codex,claude --profile custom
```

Do not run `init` over an already initialized clone. Use `update` after selecting the custom profile. The project CI checks that the committed Verify skill remains present.

The npm distribution requires Node.js 22.20.0 or newer. A pinned installation is:

```bash
npm install --global @fission-ai/openspec@2.2.0
```

The OpenSpec CLI also provides standalone binaries; if using them, pin the exact release and verify its published checksum. Do not use `latest` in reproducible automation.

## Superpowers

| Item | Baseline |
|---|---|
| Release | `v7.0.2` |
| Upstream | [obra/superpowers](https://github.com/obra/superpowers) |
| Source commit | `22f0b463e7a5e579904dd6211a520321035526f7` |
| Installation | Separate installation in each harness |
| Repository vendoring | Not allowed |

The upstream v7.0.2 tag currently reports as unsigned in GitHub's tag verification metadata. The commit SHA identifies the reviewed source revision but is not a cryptographic authenticity guarantee. Review upstream provenance and source before adopting or upgrading the plugin.

Install through the official harness distribution paths:

- **Codex App / CLI:** install Superpowers from the official Codex plugin marketplace.
- **Claude Code:** install from the official Claude plugin marketplace with `/plugin install superpowers@claude-plugins-official`.

The marketplace installation is separate per harness. The repository does not control a marketplace lockfile or guarantee that a marketplace install remains on v7.0.2. Treat v7.0.2 and its source commit as the compatibility baseline; before upgrading, inspect the upstream release, verify the installed version in each harness, run the compatibility checks, and update this document in a reviewed change.

Superpowers is not copied into the repository. Do not create a second local fork or commit its skills. The ChatGPT Superpowers plugin and local Codex/Claude installations are separate installations.

## GitHub Actions

Third-party actions are pinned to full commit SHAs rather than mutable version tags.

| Action | Release | Pinned commit |
|---|---|---|
| `actions/checkout` | `v7.0.1` | `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| `actions/setup-node` | `v7.1.0` | `949feb2413d6458794dcd2491c4babbbce0c15c1` |
| `gitleaks/gitleaks-action` | `v3.0.0` | `e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` |

The pinned action releases use the Node 24 Actions runtime. The OpenSpec CLI itself runs under the explicitly selected Node.js 22.20.0 toolchain. GitHub-hosted runners support the action runtime requirements.

Dependabot is configured to propose updates for GitHub Actions. Review the release, source, permissions, and changelog before accepting an update.

Gitleaks Action v3 does not require a license for a personal-account repository. If this repository is moved to a GitHub organization, its licensing requirements must be reviewed before relying on the workflow.

## Application Toolchain Direction

[ADR-0008](../architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md) accepts the following direction, not an installed or tested runtime baseline.

| Item | Baseline |
|---|---|
| CPython | Standard GIL-enabled build; 3.14 preferred compatibility candidate, 3.15 comparison candidate; 3.13 documented contingency only |
| Python project/environment management | uv; `pyproject.toml`, `uv.lock`, `.python-version` when introduced |
| HTTP / validation / ASGI | FastAPI, Pydantic v2, Uvicorn (ADR-0007) |
| Lint / format | Ruff |
| Static type checking | Pyright strict |
| Tests | pytest |
| API contracts | Deterministic backend-generated OpenAPI and openapi-typescript |
| CI | Locked synchronization, lint, format, type checks, tests, contract drift and relevant supply-chain checks; preserve existing repository gates |

Exact runtime and tool/dependency versions, Python and platform compatibility, Pyright distribution, and cross-repository API artifact delivery are pending Q-13 compatibility validation. Record the verified versions and commands here before scaffolding. No application manifest, dependency installation, lockfile or runtime CI configuration is introduced by this decision.

## Upgrade Policy

- Pin exact CLI, action, and plugin versions where the distribution mechanism permits it.
- Where a marketplace does not expose version locking, record the tested baseline and verify the installed version.
- Review release notes, security advisories, compatibility, and generated-file diffs before upgrading.
- Upgrade one tool at a time and run the full repository validation workflow.
- Never update generated OpenSpec skill copies by hand; use the pinned CLI and review the result.
- Do not couple application runtime versions to these repository-tooling versions.
