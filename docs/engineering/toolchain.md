# Engineering Toolchain and Version Policy

This document records the versions used to bootstrap the repository; it is not the application runtime version lock. Python and FastAPI are selected for the application backend under [ADR-0007](../architecture/decisions/ADR-0007-python-fastapi-backend.md). The accepted application toolchain direction is recorded below; the exact Python runtime and dependency versions will be recorded after compatibility validation (Q-13).

## OpenSpec

| Item | Baseline |
|---|---|
| CLI | `2.5.0` |
| Upstream | [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) |
| Release | [v2.5.0](https://github.com/Fission-AI/OpenSpec/releases/tag/v2.5.0) |
| Source commit | `7c853de78c51fc31a2728296f38eae754b9798d5` |
| Schema | Built-in `spec-driven` |
| Scope | Project |
| Tools | Codex and Claude Code |
| Profile | Core six workflows plus optional Verify |

The official OpenSpec v2.5.0 skills are committed under `.agents/skills/`; Claude-specific copies are generated under `.claude/skills/`.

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
npm install --global @fission-ai/openspec@2.5.0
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
| `actions/setup-node` | `v7.2.0` | `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` |
| `gitleaks/gitleaks-action` | `v3.0.0` | `e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e` |

The pinned action releases use the Node 24 Actions runtime. The OpenSpec CLI itself runs under the explicitly selected Node.js 22.20.0 toolchain. GitHub-hosted runners support the action runtime requirements.

Dependabot is configured to propose updates for GitHub Actions. Review the release, source, permissions, and changelog before accepting an update.

The [Gitleaks Action](https://github.com/gitleaks/gitleaks-action) requires a licence for organization repositories. The current personal repository uses the Action. At handoff verify destination entitlement. If the organization lacks an Action licence, use a reviewed, pinned [Gitleaks CLI](https://github.com/gitleaks/gitleaks) and preserve full-history scanning and failure enforcement.

## Application Toolchain Direction

[ADR-0008](../architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md) and [ADR-0019](../architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md) as updated by [ADR-0025](../architecture/decisions/ADR-0025-runtime-workers-and-local-development.md) define the direction below. Runtime qualification is pending.

| Item | Baseline |
|---|---|
| CPython | Standard GIL-enabled build. Use 3.15 for both hosts. Qualify 3.14 only on a documented blocker. |
| Background processing | Celery 5.7 on Linux with RabbitMQ OSS 4.4 and SQL Server outbox |
| Python project/environment management | uv; `pyproject.toml`, `uv.lock`, `.python-version` when introduced |
| HTTP / validation / ASGI | FastAPI, Pydantic v2, Uvicorn (ADR-0007) |
| Data access and migrations | SQLAlchemy ORM/Core and Alembic with mssql-python as primary and pyodbc as fallback, subject to Q-13B |
| Lint / format | Ruff |
| Static type checking | Pyright strict |
| Tests | pytest |
| API contracts | Deterministic backend-generated OpenAPI and openapi-typescript |
| CI | Locked synchronization, lint, format, type checks, tests, contract drift and relevant supply-chain checks; preserve existing repository gates |

[ADR-0021](../architecture/decisions/ADR-0021-discovery-handoff-and-qualification.md) places all executable Q-13B work in the development repository after verified handoff and authorization. Record reviewed local versions and commands there before local scaffolding. Keep target compatibility and release pins open until Linux qualification. No application manifest, installation, lockfile or runtime CI belongs in discovery.

## Q-13B documentary screening

Reviewed 2026-12-28 for the [first employee journey](../product/open-questions.md#current-discovery-focus). Version examples are screening inputs. ADR-0023 selects the PDF and retrieval components. Windows inventory reported Python 3.15.2 and 3.12.16 (`py -0p`, `py -3.15 -V`) and uv 0.13.8 (`uv --version`). Python 3.14 was absent from that listing. A read-only file inventory on 2026-12-30 also found CPython 3.14.10 and 3.15.3 on Windows. File presence does not verify selection, imports or compatibility. Availability of an approved Linux VM, internal artifacts and isolated SQL Server is unknown.

| Boundary | Evidence and consequence |
|---|---|
| Runtime | Screened [CPython 3.15.3 and 3.14.11](https://blog.python.org/2026/12/python-3153-31411/). Start with [3.15 for its longer support window](https://devguide.python.org/versions/). Recheck patch releases before qualification. |
| API and worker | [FastAPI 0.169.1](https://pypi.org/project/fastapi/0.169.1/) and [Pydantic 2.14.4](https://pypi.org/project/pydantic/2.14.4/) list both minors. [pydantic-core 2.50.5](https://pypi.org/project/pydantic-core/2.50.5/#files) publishes matching wheels. [Celery 5.7](https://docs.celeryq.dev/en/stable/history/whatsnew-5.7.html#supported-python-versions) lists both. Exercise worker recovery on Linux even for Windows development given [Celery's platform limitation](https://docs.celeryq.dev/en/stable/getting-started/introduction.html#what-do-i-need). |
| Data access | [SQLAlchemy 2.1.10](https://pypi.org/project/SQLAlchemy/2.1.10/) and [Alembic 1.20.1](https://pypi.org/project/alembic/1.20.1/) are MIT-licensed comparison inputs. Check the [driver qualification](#sql-server-driver-qualification) below. |
| Text PDF | Under [ADR-0023](../architecture/decisions/ADR-0023-persian-document-processing-and-retrieval.md), qualify [Docling Slim](https://pypi.org/project/docling-slim/) with `format-pdf,models-local`, local layout and table models, OCR and image interpretation off. Review [model licences](https://github.com/docling-project/docling#license) separately. Verify pinned [offline artifacts](https://docling-project.github.io/docling/usage/advanced_options/), restricted worker resources and no external downloads at runtime. |
| Retrieval | Verify matching Python SDK and self-hosted Qdrant support for [full-text BM25 scoring](https://qdrant.tech/documentation/manage-data/indexing/) (introduced in 1.20), filtered hybrid queries, cosine and RRF. Test authenticated isolation, capacity and rebuild with protected payloads. |
| Optional inference dependencies | [ONNX Runtime 1.32.0](https://pypi.org/project/onnxruntime/1.32.0/#files) publishes standard 3.14 wheels for both targets but no 3.15 wheel in this release. This matters only if a required path selects that runtime. Text PDF extraction alone does not require it. Exclude OCR from the Phase 1 dependency matrix. |

For each package, inspect `https://pypi.org/pypi/{name}/{version}/json` for Python constraints, dependency markers and non-yanked files. The targets above are Windows amd64 and Linux glibc x86-64. [uv required environments](https://docs.astral.sh/uv/concepts/projects/config/#required-environments) alone cannot establish wheel coverage where a source distribution exists. No lock, install, vulnerability clearance, transitive licence review or runtime test is claimed.

### SQL Server driver qualification

**Primary: mssql-python. Fallback: pyodbc.** The Product Owner accepted this order in [ADR-0019](../architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md#sql-server-driver). The versions below are screening inputs. Both candidates publish wheels for the two target Python minors and OS families. Both are synchronous and use Microsoft ODBC in the configurations under review.

| Candidate | Developer and operations impact | What could rule it out |
|---|---|---|
| [mssql-python 1.20.0](https://pypi.org/project/mssql-python/1.20.0/#files) via `mssql+mssqlpython` | [Windows needs no separate driver install](https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/installation). Linux still needs system libraries. [SQLAlchemy 2.1.10 disables internal pooling by default](https://github.com/sqlalchemy/sqlalchemy/blob/rel_2_1_10/lib/sqlalchemy/dialects/mssql/mssqlpython.py#L105-L108). Use one pool owner before any connection. | Newer dialect, bundled patch cadence and extra dependencies. [Microsoft's support matrix](https://learn.microsoft.com/en-us/sql/connect/python/mssql-python/support-lifecycle) excludes Always Encrypted and MARS at this version. Assess procedure output handling if required. |
| [pyodbc 5.5.0](https://pypi.org/project/pyodbc/5.5.0/#files) via `mssql+pyodbc` | Established dialect. Separately install and patch the approved ODBC driver and Linux driver manager. [Disable pyodbc pooling before connecting](https://docs.sqlalchemy.org/en/21/dialects/mssql.html#pyodbc-pooling-connection-close-behavior). The dialect exposes fast_executemany for eligible bounded batches. | Requires reproducible OS packages and driver registration across workstations and images. Local 64-bit Windows inventory showed only “SQL Server”, with no ODBC Driver 18 entry. |

[Microsoft's release](https://github.com/microsoft/mssql-python/releases/tag/v1.20.0) pins [mssql-python-odbc 18.7.2.1](https://pypi.org/project/mssql-python-odbc/18.7.2.1/) and [mssql-python-rs 0.6.0](https://pypi.org/project/mssql-python-rs/0.6.0/). Package metadata also requires azure-identity >=1.12.0. Verify the approved on-premises path with external access blocked. The [pyodbc MIT-0 licence](https://pypi.org/project/pyodbc/5.5.0/) and [Microsoft source licence](https://github.com/microsoft/mssql-python/blob/v1.20.0/LICENSE) do not clear proprietary binaries. Review internal use and redistribution rights for each artifact. Compare [ODBC 18.7.1.1 on Windows and 18.7.2.1 on Linux](https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server). Verify the container OS against the [support matrix](https://learn.microsoft.com/en-us/sql/connect/odbc/linux-mac/system-requirements) separately from the VM.

Use an authorized, isolated SQL Server in the destination workflow. Before driver approval, limit database access to qualification with synthetic data. Local tests of application logic do not establish database correctness. Confirm server version, edition, patch, authentication, required features, procedure and DDL policies with Infrastructure. Screen unsupported paths out before testing. Qualify mssql-python first. The Product Owner reported no special driver requirement on 2027-01-01. Only qualify pyodbc on a documented primary blocker, using the same harness, SQL Server build, authentication, TLS, isolation, mappings, migrations and synthetic data. Vary only driver configuration and required artifacts. Recheck error mapping, binding and batching. Avoid driver-specific bulk APIs without measured need.

- Verify clean offline installation and restart, trusted certificate success, wrong-host and untrusted certificate rejection, account rotation and credential renewal where relevant. Require no unexpected egress, credential disclosure or privilege escalation.
- Run identical fresh and upgrade migrations and rehearse recovery. Round-trip Persian mixed text, long NVARCHAR, dates, decimals, NULLs and rowversion. Test stale writes, affected-row detection and any required triggers or procedures. Test alternating identities, failed transactions, connection loss and cancellation. Require exact expected values, zero unauthorized reads or writes and no leaked connections.
- Reuse the [ADR-0019 concurrency and recovery cases](../architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md#validation-and-revisit-conditions). Agree on limits before testing. Record setup steps, artifact inventory, sanitized diagnostics, p95, pool waits, memory and ingestion throughput. Require bounded recovery and all agreed limits to pass. Retain mssql-python when it qualifies. Document any fallback trigger and require pyodbc to pass the same gates before use. Block adoption if neither qualifies. No runtime results are recorded yet.

### Shared acceptance evidence

**Windows before local scaffolding.** In the destination, Engineering qualifies CPython 3.15 using the [ADR-0008 checks](../architecture/decisions/ADR-0008-python-runtime-toolchain-baseline.md#validation-and-revisit-conditions). Check required artifacts and licences, locked installation, imports, Pyright strict, Ruff, pytest, OpenAPI generation and TypeScript compilation. Record results and Engineering/Operations review. Use a compatible reviewed baseline or stop the affected work.

**Personal tests.** Use WSL2 and Linux containers under ADR-0025. Verify the approved Docker setup, Linux volumes, CPU-only PDF dependencies, isolated SQL Server 2025 Standard Developer and RabbitMQ recovery. Use synthetic data only. Reuse a synthetic multi-page ICT PDF, its replacement and a rejected image-only control. Include complex RTL tables and native guidance from the [retrieval comparison](../ai/evaluation-strategy.md#phase-1-retrieval-comparison). Mark page or section, reading order, half-spaces, end-of-line Persian numbers, mixed Latin codes, quantities, dates and table relationships in advance. Require all marked values and references to match, no partial activation and no protected evidence after revocation. Measure extraction memory and API responsiveness during retries against agreed limits. A parser failure blocks that path until corrected or replaced.

**Target before organizational testing.** Repeat the applicable checks on approved Linux after personal testing. Verify [host controls](../architecture/decisions/ADR-0018-phase-1-deployment-and-recovery.md#before-organizational-testing) and qualify the selected driver on isolated SQL Server. Exercise the [worker recovery cases](../architecture/decisions/ADR-0025-runtime-workers-and-local-development.md#validation-and-revisit-conditions). Reuse those revisions for the [integrated gates](../product/open-questions.md#current-discovery-focus). Qualify client dependencies with the application and verify separately deployed services through their contracts. Record the locked graph, platform artifacts, commands, results and review here after an authorized run. Verify offline sync, imports, strict tooling and generated contract compilation on the actual targets before accepting pins.

## Upgrade Policy

- Pin exact CLI, action, and plugin versions where the distribution mechanism permits it.
- Where a marketplace does not expose version locking, record the tested baseline and verify the installed version.
- Review release notes, security advisories, compatibility, and generated-file diffs before upgrading.
- Upgrade one tool at a time and run the full repository validation workflow.
- Never update generated OpenSpec skill copies by hand; use the pinned CLI and review the result.
- Do not couple application runtime versions to these repository-tooling versions.
