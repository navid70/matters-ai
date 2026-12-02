# Design

## Context

The repository was empty at bootstrap. The product context exists in the approved Matters AI Product Brief and management pitch, but no application runtime or backend implementation is established in this repository. The Foundation must preserve the product direction while keeping unapproved implementation choices open.

The approved Phase 1 interpretation is: user-facing Agentic RAG and the Knowledge Hub form the core employee experience; controlled ServiceDesk Plus integration is the first action capability; rollout across agreed active ticketing portals is staged and subject to domain-specific validation.

## Goals / Non-Goals

### Goals

- Make the repository the canonical, version-controlled source of truth.
- Keep engineering contracts, product context, specifications, and decisions independent of any coding-agent harness.
- Establish one specification lifecycle and one task breakdown per change.
- Define security and AI reliability constraints before choosing a runtime.
- Add deterministic repository-level validation and secret scanning.

### Non-Goals

- Implement the Matters AI application or any production integration.
- Select FastAPI, LangGraph, MCP, Dify, a database, vector store, model provider, or deployment topology.
- Configure GitHub permissions, branch protection, rulesets, repository secrets, or organization policies.
- Vendor or fork Superpowers into this repository.
- Create native agent definitions, hooks, permissions, or settings without a demonstrated harness-specific need.

## Decisions

### 1. Repository-owned engineering contract

Product context lives in `docs/product/`; durable architecture decisions in `docs/architecture/decisions/`; engineering policies in `docs/engineering/`; security and AI baselines in their respective documentation areas; specifications and active changes in `openspec/`.

`AGENTS.md` is the shared instruction entry point. It stays concise and links to canonical policy documents. Claude Code's current documentation states that it can read `AGENTS.md` in place of `CLAUDE.md`, so no duplicate `CLAUDE.md` is created. If a future harness cannot consume the shared entry point, add only a thin adapter that references the canonical source.

### 2. OpenSpec is the specification and change-management authority

Use OpenSpec CLI v2.2.0, the built-in `spec-driven` schema, and project-level skills. The shared skill source is `.agents/skills/`; OpenSpec-generated Claude Code copies live under `.claude/skills/`. `.agents/skills/.openspec-target` records the configured tools. On Windows, OpenSpec uses copies for tool-specific skill folders; CI checks that generated copies match the canonical shared skills.

Install the core six workflows plus optional Verify. The workflow profile is global per developer machine, so onboarding must select and save a custom profile containing core plus Verify before running `openspec update`. CI verifies that the project contains the required workflows.

### 3. Superpowers complements OpenSpec

Use Superpowers v7.0.2 as the initial compatibility baseline and install it independently through the official Codex and Claude Code plugin distribution paths. Do not copy Superpowers into the repository or maintain a second fork. Marketplace installations are harness-specific and do not provide a repository-controlled lockfile; record the approved version and source commit, then validate upgrades through the harness compatibility checklist.

OpenSpec owns proposal, specification, design, task breakdown, and change lifecycle. Superpowers supplies brainstorming, planning discipline, TDD, debugging, code review, and verification techniques. When Superpowers planning applies to an OpenSpec change, its output is consolidated into that change's `tasks.md`; no parallel plan is committed.

### 4. Shared roles, native adapters only when needed

Engineering roles and responsibilities are defined in `docs/engineering/agent-roles.md`. Codex TOML subagents, Claude Markdown subagents, hooks, permissions, MCP settings, and other native configuration remain outside the shared contract and are added only when a concrete need is proven.

### 5. Keep product and technology decisions distinct

The Product Brief is preserved as the source context. The approved Phase 1 scope is recorded explicitly. FastAPI, LangGraph, MCP, Dify, Hybrid Search, Metis API, Local LLM, and other implementation options remain proposals until accepted through architecture governance and ADRs.

### 6. Security and AI safety are architectural constraints

The model is untrusted and must not directly access operational databases, credentials, or privileged execution tools. Identity, authorization, data isolation, retrieval filtering, and tool authorization are enforced by trusted backend boundaries. Ticket creation requires an explicit user approval step and a successful response from ServiceDesk Plus before success is reported.

### 7. Evidence-based quality gates

Initial CI validates OpenSpec artifacts, generated skill parity, local Markdown links, repository tests, whitespace, and secrets. Runtime-specific test, build, deployment, and AI evaluation gates are added only after a runtime and evaluation harness are selected.

## Risks / Trade-offs

- **Global OpenSpec profile can differ between developers** → onboarding documents the custom core-plus-Verify profile; CI checks the required skill files.
- **Claude skill copies can drift on Windows** → OpenSpec remains the generator and CI compares copies against `.agents/skills/`.
- **Superpowers marketplace version cannot be locked by this repository** → maintain a version baseline and require compatibility verification before upgrades.
- **GitHub branch protection and rulesets were not readable through the connected API** → do not change settings; report the limitation and rely on observed push/CI results only.
- **No runtime exists yet** → CI is limited to repository and documentation contracts; do not invent build or application test commands.

## Migration Plan

No application migration is required. Bootstrap the repository in logical commits, install OpenSpec project skills from the pinned upstream release, add documentation and CI, run validation, then archive this initial change. Future harness migration changes only adapter/configuration files and the compatibility matrix; product requirements, ADRs, OpenSpec specifications, and task history remain unchanged.

## Open Questions

Product and runtime discovery questions remain in `docs/product/open-questions.md`. They do not block this documentation and governance bootstrap. No runtime technology choice is implied by this design.
