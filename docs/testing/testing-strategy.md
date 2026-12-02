# Testing Strategy

## Principles

- Test observable behavior and security properties, not internal implementation details alone.
- Use TDD for behavior changes and security-sensitive logic.
- Keep tests deterministic, isolated, and repeatable.
- Use synthetic or de-identified data.
- Treat authorization-denial paths as first-class tests.
- Add the tests alongside the change that introduces the behavior.

## Test Levels

| Level | Purpose | Examples |
|---|---|---|
| Unit | Verify isolated domain logic | Validation, policy decisions, idempotency keys |
| Integration | Verify component boundaries | Service adapters, persistence, identity propagation |
| Contract | Verify external and internal API agreements | ServiceDesk Plus, DEEP, model-provider contracts |
| End-to-End | Verify user-visible workflows | Retrieve knowledge, prepare ticket, approve, submit, track |
| Security | Verify abuse and denial paths | Access leakage, prompt injection, SSRF, tool authorization |
| AI Evaluation | Verify model and retrieval behavior | Groundedness, citations, Persian retrieval, regressions |
| Operational | Verify runtime behavior under failure | Timeout, retry, fallback, recovery, load and capacity |

The exact tools and frameworks are intentionally deferred until the application runtime and integration contracts are selected.

## TDD

For behavior changes:

1. Write a failing test for the intended behavior.
2. Run it and confirm the failure is meaningful.
3. Implement the smallest change that passes.
4. Run the focused test and relevant regression suite.
5. Refactor and rerun tests.
6. Record the verification evidence in the change or pull request.

For generated files, Markdown, configuration, and workflow changes, use schema validation, link checks, parity checks, workflow execution, and diff review instead of artificial unit tests.

## Security and Negative Testing

Every authorization-sensitive capability needs both allowed and denied cases. Include tests for:
- Missing or invalid identity.
- Revoked or changed permission.
- Cross-user and cross-domain access.
- Unauthorized tool invocation.
- Prompt injection in retrieved content.
- Approval missing, stale, or bound to a different payload.
- Duplicate retries and partial failures.
- Model-provider and system-of-record outages.

## AI Evaluation

AI evaluation is a separate quality dimension, not a replacement for software tests. Use versioned datasets and record model, prompt, retrieval, tool, and evaluator versions. Do not use sensitive real data in Git.

## Release Evidence

A change's verification record should identify the commands or evaluation runs performed, their result, relevant environment/version, and any skipped checks with reasons. Never report a check as passing if it was not executed.
