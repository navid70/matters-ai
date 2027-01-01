# ADR-0024: Use GPT-6.2 Sol via Responses for direct RAG and bounded agents

- **Status:** Accepted for Phase 1. The two lower-cost alternatives are recommendations only.
- **Date:** 2027-01-01
- **Decision owner:** Navid Talebi, Product Owner
- **Reviewers:** Product Owner accepted package 2. Engineering, Infrastructure, Finance, data owners and independent Security retain their respective qualification responsibilities.
- **Related:** [ICT case](../../../openspec/changes/guide-ict-support/design.md), [retrieval](ADR-0023-persian-document-processing-and-retrieval.md), [egress](ADR-0011-model-access-gateway-and-data-egress-architecture.md)

## Context and Problem Statement

Employees need grounded Persian answers and help distinguishing similar services. A direct question should incur one generation call. Ambiguity can justify clarification or read-only tools. Preserve conversation ownership, access revocation, auditable cost and explicit user control of drafts.

## Decision Drivers

Require authorized evidence, structured results, bounded tool use, no paid replay and independent gateway operation. Prefer one model and one generation protocol across both paths. Account for latency, billed reasoning tokens, integration and maintenance cost.

## Considered Options

- Direct Python keeps predictable requests simple. A hand-built agent loop adds protocol and limit handling. Use [LangChain middleware](https://docs.langchain.com/oss/python/langchain/middleware/built-in) only for the bounded path. No custom graph or separate agent memory.
- [OpenAI recommends Sol at medium effort](https://developers.openai.com/api/docs/guides/model-selection) for general API workflows. It covers both drafting and multi-step tool use. Terra emphasizes visual work, outside the text-only scope. Astra adds cost for demanding work. Mini is cheaper, but retaining Chat Completions would constrain newer models. [GPT-6.2 tool calling requires Responses](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.2-astra).
- Direct AvalAI simplifies headers and removes a network hop. A dedicated proxy keeps inference secrets, spend enforcement and route policy outside application processes. Accept its patching, database and availability costs. Preserve the authorized direct reference test in ADR-0017.

### Lower-cost alternatives

Screened the [AvalAI provider directory](https://docs.avalai.org/en/providers) for conversational text generation, Responses, tool calling, schemas and cost. The table uses public list prices at review, USD per million tokens and 1,000 calls of 3,000 ordinary input and 500 billed output tokens each. Output includes reasoning. Actual usage, tariff and cache charges can vary.

| Model through AvalAI | Input | Output | Example USD | Role |
|---|---:|---:|---:|---|
| [`gpt-6.2-sol`](https://docs.avalai.org/en/providers/openai) | 2.00 | 10.00 | 11.00 | Selected for both paths |
| [`gpt-6-luna`](https://docs.avalai.org/en/models/gpt-6-luna) | 0.10 | 0.50 | 0.55 | First cost alternative for focused retrieval, extraction and triage within the same model family |
| [`claude-haiku-5-5`](https://docs.avalai.org/en/news/2026-10-13-claude-haiku-5-5-added) | 0.10 | 0.50 | 0.55 | Alternate upstream for short answers, summaries and classification. Low tier applies through 100K input tokens |

[Anthropic's knowledge-work results](https://www.anthropic.com/claude-haiku-5-5) support considering Haiku. No published comparison here establishes Persian ICT quality. [DeepSeek V4.1 Flash](https://docs.avalai.org/en/providers/deepseek) costs USD 0.75 in this example and lists partial Responses support. JSON output alone cannot establish strict schema fidelity. [Qwen](https://docs.avalai.org/en/providers/alibaba) offers cheaper tokens, but the selected alternatives have clearer evidence for routine support tasks and [Luna's Responses integration](https://developers.openai.com/api/docs/models/gpt-6-luna). [Mistral 5 Flash and Nano](https://docs.avalai.org/en/providers/mistralai) were announced as previews.

Keep both alternatives inactive. No parallel routing, automatic failover or scheduled model comparison. Both share the AvalAI outage boundary. A future switch needs explicit review of upstream terms, Persian quality, tool and schema fidelity, privacy and billing before activation.

## Decision Outcome

This supersedes only [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md)'s conditional agent framework choice and [ADR-0017](ADR-0017-avalai-gateway-and-spending-controls.md)'s initial Chat Completions path and conditional gateway selection. Worker decisions, spending controls and security gates remain in force.

1. Use direct authorized retrieval for straightforward questions. For clarification, query refinement and permitted service discovery use LangChain `create_agent`. Per agentic request allow at most three generation calls and two sequential tool calls. Bound total time, tokens, cost and concurrency across layers. Stop safely on invalid results or exhausted limits. Demo tools are read-only.
2. Use `gpt-6.2-sol` with `reasoning.effort=medium` on [AvalAI Responses](https://docs.avalai.org/en/api-reference/responses). Set `store=false`, `parallel_tool_calls=false`, explicit output limits and strict JSON schemas. Disable provider-hosted tools. Use [explicit Responses routing](https://docs.langchain.com/oss/python/integrations/chat/openai) with [native LiteLLM passthrough](https://docs.litellm.ai/docs/response_api_native_passthrough). Keep the ADR-0023 embedding route separate.
3. Keep conversation history in application SQL Server. Reauthorize context on reuse. Do not use provider conversation storage or `previous_response_id`. Keep required tool and reasoning items ordered within the authorized operation. Validate complete arguments and outputs with Pydantic and reauthorize at invocation. Stream progress only to the employee until the full answer, citations, audit and current permissions pass. Backend code owns draft state, approval and authoritative outcomes.
4. Use one active LiteLLM Proxy OSS process on the dedicated gateway VM with dedicated PostgreSQL. No gateway Valkey in the pilot. Isolate scoped API, ingestion and evaluation keys. Apply one production team budget across all paid routes, explicit prices, [reservations](https://docs.litellm.ai/docs/proxy/budget_reservation), [fail-closed enforcement](https://docs.litellm.ai/docs/proxy/fail_closed_budgets) and a positive [AvalAI project limit](https://docs.avalai.org/en/guides/organizations/budgets-and-limits). Zero or blank means unlimited. Reject unpriced or unverifiable spend. Disable automatic paid retries, fallback and direct bypass.

## Consequences

Sol costs more than the smaller models. The single process avoids distributed reservation coordination but limits throughput and availability. Revisit coordination before adding gateway processes. Preserve independently authorized ordinary forms during outages. Never report success from model text or an incomplete stream.

## Security, Privacy, and Data Ownership

[Storage settings](https://docs.avalai.org/en/guides/data-controls) do not guarantee zero retention. Approve upstream processing and egress separately. Keep prompts, credentials, protected payloads and reasoning out of telemetry. Require isolated, verified patched artifacts and the [gateway security and recovery checks](ADR-0017-avalai-gateway-and-spending-controls.md#integrated-gateway-acceptance-criteria). Use a distinct [idempotency key](https://docs.avalai.org/en/api-reference/organization-management) per logical paid call. Reconcile timeouts and conflicts against original provider transactions without replay.

## Validation and Revisit Conditions

After [handoff](ADR-0021-discovery-handoff-and-qualification.md), Engineering applies the [agent evaluation](../../ai/evaluation-strategy.md#phase-1-agent-evaluation) and ADR-0017 gates to Responses and embeddings. Verify native forwarding, incomplete events, strict schemas, cancellation, idempotency headers and settled charges. Finance and Operations agree cap, units, reset, conversion, concurrency and bounded in-flight overrun. Require no new paid admission at the recorded cap. Block affected paths on failure. No live access, operational clearance or release is implied.
