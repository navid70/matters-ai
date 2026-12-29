# Design

## Context

The [proposal](proposal.md) covers a synthetic Facility demonstration. [Matters at f138dea](https://github.com/Dana-Energy/matters/blob/f138dea4b9ecfe97fbf7aa2b6329a39c5be0592e/src/pages/Ticketing/Facility/FacilityRequestForm.tsx#L135-L203) associates correspondence with template `300001816`. The form checks a positive quantity and collects title, urgency, sender, recipient, destination, request type, contents, count, description and packaging choice. Select options come from field metadata. This is frontend evidence only. No live procedure, required field list, portal mapping or requester permission has been verified.

## Goals / Non-Goals

Exercise guidance and draft preparation across two devices for one employee, with another employee as a denial case. Use invented identities, destinations, procedure text and form values. Exclude confidential shipments from this demonstration. No ticket submission, standalone SDP mock service, OCR dependency or CMS integration is needed for this example. Other Phase 1 sources and portals retain their existing scope.

## Decisions

1. **Publication.** Apply [ADR-0010](../../../docs/architecture/decisions/ADR-0010-enterprise-knowledge-governance-and-ingestion-architecture.md). A designated Facility content owner controls the native guide, audience and risk review. Store the file in protected storage with a revision reference in the AI database. Use durable work intent and bounded worker processing. Preserve original text and page numbers separately from normalized search text. A failed or superseded job cannot activate content.
2. **Guidance.** For «چطور یک مرسولهٔ اداری غیرمحرمانه بفرستم؟», resolve enterprise identity through the DEEP trust boundary. Restrict retrieval to permitted active revisions and recheck before use. Link to an access-checked page, never a public storage URL. Show the supported answer or a neutral absence message. Preserve the same order for «درخواست ارسال مرسوله ثبت کن». This avoids silently initiating a workflow from free text.
3. **Draft.** The server determines service eligibility independently of document availability. Present «تهیهٔ پیش‌نویس» only for a permitted supported template. On selection, bind to the authenticated requester, tenant, Facility portal and validated template revision. Recheck on edit. Use deterministic validation and allowlisted choices. Do not copy browser identifiers, derive permissions from a guide or let a model fabricate field values. Use an isolated, versioned template fixture for the demo. No write tool or production credentials.
4. **Evaluation.** Compare against finding the same guide and completing the ordinary form up to review on identical synthetic cases. Measure median time to a correct preview, corrections and completeness separately from confirmed answer-only resolution. An abandoned session is not a resolution. Attach feedback to the answer and revision or the no-guide outcome. No production response capture is implied.

### Persistence and execution

Follow [ADR-0019](../../../docs/architecture/decisions/ADR-0019-backend-and-sql-server-data-access.md). The API and worker use the same feature services and one qualified SQL Server driver per release. Use mssql-python first, with pyodbc as a fallback only after [qualification](../../../docs/engineering/toolchain.md#sql-server-driver-qualification). Offload synchronous SQLAlchemy operations as bounded units, close the session before streaming and persist allowed results in a new transaction. Preserve source revision references for current authorization on history reads and follow-up requests. Suppress derived answers if any required permission cannot be established.

The knowledge service commits revision state and outbox intent together. Reconcile interrupted dispatch and stale jobs using stable operation and revision identifiers. Check eligibility at activation. Neither a file write nor an index update participates in the SQL transaction.

The conversation owns messages, source references and saved drafts. Keep unsaved form state transient. Do not persist it through assistant messages, telemetry or checkpoints. Normal user messages remain subject to history policy. On «ذخیرهٔ پیش‌نویس», check the live conversation and owner, reauthorize the template and atomically apply the expected version with a scoped operation ID. Return a new ETag after commit. Reject stale edits without overwriting. Reconcile ambiguous results before retrying. Never treat a save as confirmation.

Serialize deletion against saves through the parent conversation. Deny subsequent access to the conversation and child drafts together, invalidate reuse paths and enforce deletion after restore. Physical purge timing and separate audit retention need owner review. No independent draft library.

## Risks / Trade-offs

- Incorrect procedure or lost digits → compare each expected claim, page and critical value against expert-checked ground truth. Reject unsupported claims. Use the [Q-13B evidence](../../../docs/engineering/toolchain.md#q-13b-documentary-screening) before selecting a parser.
- Disclosure through files, prompts or draft reuse → isolate and bound parsing, treat instructions in documents as untrusted, enforce access on each read and exclude raw content from telemetry. Require separate egress approval. Use recorded synthetic replies offline. A failed identity check blocks protected operations even when a template is cached.
- Fixture drift → confirm authoritative metadata, access and allowed values before enabling a real service. Require Facility, DEEP and independent Security review of ownership, classifications, retention, authorization, threat model and contracts before affected implementation. Keep the existing [readiness gates](../../../docs/product/open-questions.md#handoff-to-development).

## Migration Plan

No existing application data to migrate. Verify the initial Alembic revision, upgrade and recovery with synthetic data. Infrastructure applies reviewed changes separately from application startup. Qualify the flow in the development repository after handoff. Disable guidance or drafting independently on failure, invalidate affected links and previews, and preserve ordinary Matters access and required audit evidence.
