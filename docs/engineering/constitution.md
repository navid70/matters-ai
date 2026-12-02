# Engineering Constitution

**Status:** Accepted  
**Established:** 2026-12-02

These principles govern all Matters AI changes, regardless of programming language, framework, model provider, IDE, or coding-agent harness.

## 1. Repository as the Source of Truth

Accepted product context, requirements, specifications, architecture decisions, engineering rules, and change history MUST be version-controlled in this repository. Chat history and agent memory are not authoritative project storage.

## 2. One Canonical Artifact per Concern

Each concern MUST have one canonical owner. OpenSpec owns specifications and change management; `tasks.md` owns the task breakdown; ADRs own durable architecture decisions; `AGENTS.md` points agents to shared policy. Generated adapters and copies MUST NOT become competing sources.

## 3. Harness and Vendor Independence

Engineering principles and product artifacts MUST NOT depend on a specific coding agent, company, model, or IDE. Native capabilities may be used through thin adapters when they do not weaken the shared contract.

## 4. Specification Before Behavioral Change

Changes to observable behavior MUST have clear requirements and acceptance scenarios before implementation. Implementation MUST NOT silently redefine the specification.

## 5. Explicit and Reviewable Architecture

Material architecture choices MUST be recorded as ADRs with context, alternatives, rationale, consequences, security implications, and revisit conditions. Unapproved options MUST remain visibly unapproved.

## 6. Security and Privacy by Design

Identity, authorization, data isolation, least privilege, data-egress controls, secret handling, and auditability MUST be designed and verified at the appropriate trust boundaries. Prompts are not authorization controls.

## 7. Enterprise Data Ownership

Existing systems remain authoritative for their operational and business data. AI-owned state MUST be justified and MUST NOT silently replace a system of record.

## 8. Testable and Evidence-Based Engineering

Behavior changes MUST have repeatable tests. TDD is the default for new behavior and security-sensitive logic. Completion claims MUST be supported by observed verification evidence.

## 9. Risk-Proportionate Governance

Discovery, reviews, threat modeling, testing, human approvals, and release controls MUST scale with impact, sensitivity, reversibility, and blast radius.

## 10. Reliable AI Behavior

AI capabilities MUST be evaluated for retrieval quality, groundedness, citation accuracy, authorization, safety, reliability, latency, and cost. Material model, prompt, retrieval, or tool changes MUST be versioned and regression-tested.

## 11. Human Accountability

AI output is advisory unless an explicitly authorized workflow says otherwise. Sensitive or state-changing actions MUST have a named accountable human and the required approval. Ticket submission requires explicit user approval.

## 12. Simplicity and Maintainability

Prefer the smallest architecture that satisfies proven requirements. Do not introduce frameworks, services, abstractions, data stores, or agent orchestration solely because they are available. Preserve migration options when evidence is insufficient.

## Amendment

Changes to this Constitution require an OpenSpec change and human approval. A material amendment should also be recorded in an ADR.
