# ADR-0018: Phase 1 deployment, isolation and recovery

- **Status:** Accepted by the Product Owner on 2026-12-30 for the Phase 1 architecture. [ADR-0025](ADR-0025-runtime-workers-and-local-development.md) supersedes the broker choice. Infrastructure coverage, site approval and measured readiness remain open.
- **Date:** 2026-12-28
- **Decision owner:** Product Owner
- **Reviewers:** Matters Engineering, Infrastructure (Operations), independent Security and data owners. Finance reviews the paid route. Site approval and measured results are outstanding.
- **Related:** [Q-11](../../product/open-questions.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md), [ADR-0014](ADR-0014-sql-server-first-persistence.md), [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md), [ADR-0016](ADR-0016-llmops-observability-and-evaluation.md), [ADR-0017](ADR-0017-avalai-gateway-and-spending-controls.md)

## Context and Problem Statement

The employee portal must remain useful when AI is unavailable. The pilot covers authorized Persian knowledge retrieval, ingestion and ticket drafts. Ordinary Matters forms remain available independently. [ADR-0013](ADR-0013-enterprise-integration-and-action-architecture.md) keeps real submissions disabled.

The initial estimate is under 1,000 AI requests per day. Peak demand, document volume, PDF processing cost, provider limits and support coverage are unknown. Current SQL Server expertise does not establish operational coverage for the pilot. No shared monitoring service, target VM, firewall path, restore capability or recovery time has been verified. This decision refines ADR-0009 within its existing scope. It authorizes no implementation or deployment.

## Decision Drivers

Protect identity, knowledge, audit and spending boundaries first. Recover without replaying work or widening access. Use existing Infrastructure services and support processes. Keep privileged operations out of the product team. Use measured demand and the business cost of downtime to justify redundancy.

## Considered Options

| Placement per environment | Isolation and recovery | Operating cost and decision |
|---|---|---|
| All services on one VM | Containers share a kernel, daemon and host network boundary. An ingestion workload and the only provider exit share a failure domain. | Cheapest to rebuild and patch. Suitable for synthetic offline exercises. Reject for a connected pilot because a single host compromise could join enterprise access with provider credentials. |
| Application VM and separate gateway VM, external authoritative storage | Separate host egress policies and deployment privileges. The gateway can be fenced without stopping authorized non-model paths. Neither host has automatic failover. | Selected for a connected pilot. One more OS and recovery procedure buys a distinct trust boundary. Reuse approved database and storage operations. |
| Redundant application and gateway nodes with replicated state | Can reduce downtime only with failover, fencing, shared budget coordination, tested data recovery and staffed response. | Defer. A scheduler alone cannot deliver these properties. Revisit on failed recovery drills or a stricter business obligation. |

The strongest case against two hosts is limited operator capacity. Offline development does not need the second host. If the connected pilot cannot support separate egress control and patching, keep paid inference disabled. Do not weaken isolation to make the demo work.

## Decision Outcome

### Operating responsibility

Infrastructure is the primary operator and first responder for the entire deployed stack, including self-hosted dependencies. It can use existing corporate service owners. Matters supplies the application release contract and repeatable product checks. Routine operation must work without a Matters engineer on call or privileged access for developers.

| Area | Infrastructure owns | Matters supplies |
|---|---|---|
| Hosting and security | VM lifecycle, OS, Docker, resource limits, network policy, ingress, certificates, secret delivery and rotation, patching and hardening | Required endpoints, identity scopes and application behavior on denied access |
| Release | Trusted build and scanning facilities, internal artifact retention, environment configuration, deployment, migration execution, smoke checks and rollback | Versioned application source and build definition, compatible application migrations, rollback constraints and automated checks |
| Data and supporting services | Operation of SQL Server, storage, broker, Qdrant, gateway, PostgreSQL and MLflow when enabled. Includes access administration, upgrades, backup, restore and running recovery procedures | Application schema, data dependencies, safe replay and reindex behavior, authorization and audit rules |
| Reliability | Availability and recovery policy, HA, sizing, load and failure exercises, monitoring stack, health probes, alerts, escalation, incident coordination and evidence | Safe health and progress signals, bounded application telemetry, representative scenarios and expected outcomes |

Infrastructure runs the supplied checks on release and recovery. Escalate to Matters only when evidence points to an application defect or a product-specific ambiguity. Security, data owners, Finance and release approvers retain their respective authorities. Operational access does not grant business permissions or approval to send data.

Matters owns application development and correctness. Assign one accountable owner per change. Infrastructure owns database administration and platform operations.

Confirm service coverage and named responders with Infrastructure before enabling each capability. Missing coverage blocks that capability.

### Placement

Use separate Staging and Production VMs, credentials, data, networks, backup access and deployment permissions. Development uses synthetic fixtures. Staging reproduces enabled boundaries with isolated test endpoints. No Production SDP access from test.

| Boundary | Initial placement and constraints |
|---|---|
| Application | One VM with independently supervised API and worker containers from one immutable release. Limit resources separately. Throttle ingestion first and move the worker off-host if contention persists. |
| Application state and files | Dedicated AI database on the existing SQL Server installation once qualified under ADR-0014. Versioned protected files on managed storage outside application hosts with checksums and authoritative SQL references. No operational database reads, shared logins or cross-database joins. |
| Processing and retrieval, if qualified | Dedicated Celery broker on the application VM, initially Valkey with RabbitMQ as the ADR-0015 fallback. Separate Qdrant service on that VM with its own persistent [POSIX block storage](https://qdrant.tech/documentation/installation/#storage). Isolate identities, volumes and service networks. |
| Paid inference, if qualified | One isolated gateway VM with LiteLLM Proxy and its private PostgreSQL service on a reattachable volume. No other workloads or shared broker. Add dedicated coordination only if ADR-0017 requires it. Block paid calls on unknown spend. |
| Diagnostics, if qualified | Restricted MLflow service on the application VM with independent limits, separate SQL Server database and protected artifact namespace. Shed analysis load first. Keep mandatory audit separate. |

Gateway and database co-location shares administrative risk. Separate runtime, migration, backup and reconciliation identities. Keep immutable recovery copies and settlement evidence outside the gateway host's write authority. If independent control or budget integrity cannot be demonstrated, separate the database and requalify before enabling paid use.

### Host and release baseline

Infrastructure qualifies the host and manages release execution under the following constraints.

- Target Ubuntu Server 26.04 LTS amd64 for qualification. Use 24.04 LTS only on a documented endpoint, driver, monitoring, backup or support blocker. Both appear in [Docker's support matrix](https://docs.docker.com/engine/install/ubuntu/). [Standard maintenance](https://ubuntu.com/about/release-cycle) runs to May 2031 and May 2029 respectively. Confirm package-specific coverage.
- Retain native Linux [Docker Engine](https://docs.docker.com/engine/#licensing) and [Compose](https://github.com/docker/compose) under Apache-2.0. Use [Engine 29.10.2](https://docs.docker.com/engine/release-notes/29/#29102) and [Compose 5.8.1](https://github.com/docker/compose/releases/tag/v5.8.1) as review baselines, not deployment pins. Recheck supported patches at qualification. No Docker Desktop, paid add-on or vendor account requirement. Apply the [independence gate](../governance.md#infrastructure-independence-hard-constraints) to the actual OS packages, CLI, containerd, runc, plugins, drivers and images, including regional rights, entitlements, advisories and offline recovery.
- Keep acquisition separate. Retain verified internal packages, checksums, signatures, provenance, SBOM, configuration revision, schema compatibility and current/previous approved image digests. Prefer an existing approved internal registry. A verified offline bundle with equivalent identity checks is sufficient. No public pull, build or online activation at startup.
- Run GitHub Actions checks for untrusted changes without corporate network access or deployment secrets. Use a trusted release build and operator-controlled promotion of the same Staging digest. No runner on serving hosts. Under [release management](../../release/release-management.md), drain work, check backups, run compatible migrations once with temporary privileges, smoke-test before admitting traffic and record the approver. On failure disable the affected feature and restore the previous compatible release. If state is incompatible, fence writers and use the rehearsed restore or forward repair. Never roll back an image across an incompatible schema.

## Security, Privacy, and Data Ownership

### Allowed flows

Default deny for inbound, lateral and outbound traffic including IPv6, redirects, DNS and browser-side integrations. Permit only the enabled subset below. Record direction, identity, exact endpoint, port, purpose, expiry and owner in the site change. Use corporate DNS, time, PKI and verified TLS for network services. Do not equate a private address with authorization.

| Source | Destination and constraint |
|---|---|
| Matters browser | For AI requests, corporate HTTPS ingress on 443 only. The host-local reverse proxy forwards to the loopback API listener. Enforce allowed origins, trusted forwarded headers, request limits, streaming timeouts and cancellation. No direct worker, control or storage ports. |
| API and authorized workers | Role-scoped AI database, broker, index, protected storage, approved identity and source APIs, internal telemetry and gateway inference endpoint only as needed. Reauthorize at use. No public internet or direct provider route. |
| Gateway | Its own database, restricted internal operational metrics and approved inference destinations via restricted HTTPS egress. No business API, enterprise identity, AI database, file or index access. Reject caller-supplied destinations and credentials. |
| MLflow | Dedicated SQL Server database and its protected artifact namespace only. No enterprise connectors, inference credentials or direct external access. |
| Evaluation workload | Approved cases, internal MLflow tracking and, only for authorized live runs, gateway inference with its own scoped identity under the shared budget. No access to raw production conversations. |
| Technical team and service operators | Audited management path with individual strong authentication. Separate monitoring, MLflow, backup, finance and gateway administration from inference. No general employee access to these interfaces. |
| Infrastructure services | Scoped corporate DNS, time and PKI, internal health checks, protected audit transfer, encrypted backup transfer, approved patch and artifact distribution. Financial reconciliation uses a separate tightly scoped provider path under ADR-0017. |

Filter at the upstream network and the Docker forwarding boundary. [Published traffic can bypass UFW](https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw). Validate allowed and denied paths from each workload and an unrelated network after restart and upgrade. Include host services, cross-environment access, public telemetry and direct provider bypass. Require zero unauthorized connections.

### Secrets and workload isolation

Restrict [daemon control](https://docs.docker.com/engine/security/) to trusted operators. No workload Docker socket, privileged mode, host networking or broad mounts. Use non-root roles, dropped capabilities, no privilege escalation, read-only roots and bounded temporary storage. Apply host security profiles and patch controls.

Prefer existing approved secret management. Otherwise Infrastructure delivers separate access-controlled, encrypted-at-rest credential files per environment and role through [read-only file mounts](https://docs.docker.com/compose/how-tos/use-secrets/). Enforce ownership and mode on the host. No secret values in Git, image layers, Compose variables, job messages, logs or model context. Verify missing, unreadable and wrong-role credentials deny access. Issue replacement, reload or recreate only affected workloads, test, revoke the old credential and verify denial. Revoke first on suspected compromise. Keep recovery keys under separate custody.

## Consequences

The core path can operate independently of analysis exports. A failed application host still interrupts AI. A gateway or provider outage disables paid generation and any retrieval that needs unavailable embeddings. Keep ordinary forms available. Offer search and draft access only where independent authorization and dependencies still work. Never silently switch providers, serve stale unauthorized results or claim a ticket was created. Missing identity or mandatory audit blocks the protected operation.

### Recovery contract

Infrastructure sets and maintains RPO, RTO, availability, HA, backup schedules, recovery windows, retention and drill frequency under corporate policy and applicable owner approvals. Reference the approved policy and observed results in release evidence. Keep schedules, thresholds and operator procedures in the Infrastructure team's own systems. Backup expiry does not replace application deletion obligations.

| Failure | Infrastructure response | Required product outcome |
|---|---|---|
| Process exit or stall | Supervise automatic restart on exit and monitor progress independently of process status. | With durable state intact, resume committed work without loss or duplicate effects. |
| Host loss | Fence the old executor and perform controlled replacement under ADR-0015. | Verify a sourced Persian answer, an access denial without exposure and a draft without submission before declaring core recovery. |
| Authoritative storage loss | Restore SQL, versioned files and gateway state in isolation to verified recovery points. Keep external effects and paid calls blocked during reconciliation. | Check schema, checksums and active revisions. Reapply current deletions, expiry, revocations and source permissions. Quarantine unverifiable data. |
| Broker or index loss | Restore or rebuild from retained inputs using the supported application procedure and verify [snapshot compatibility](https://qdrant.tech/documentation/snapshots/). | Reconcile jobs from SQL, tolerate duplicate delivery and reject stale index generations. |
| Diagnostics loss | Restore approved experiments and artifacts within policy. | Serving remains independent of telemetry. Expired samples cannot reappear. |

Require encrypted off-host copies, independent deletion controls and separate recovery key custody. Infrastructure verifies restorability and performs the drills. Infrastructure protects independent audit copies. Matters defines the events and correlation identifiers needed to reconcile the full possible loss interval. Before enabling real writes, prove attempted actions remain discoverable even if application audit rows are lost. Resolve uncertain outcomes against SDP without blind replay. Finance verifies provider settlements and pending exposure independently. Keep unverifiable paid access blocked.

## Validation and Revisit Conditions

### Before organizational testing

After verified transfer and personal testing, apply [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md) in the destination. Infrastructure confirms the isolated qualification VM, endpoint protection, patch channel, internal artifacts, PKI and test routes. It verifies offline installation and restart without vendor connectivity. Matters uses the resulting environment and version evidence in the [Q-13B matrix](ADR-0008-python-runtime-toolchain-baseline.md). Local Windows work can proceed independently. Target qualification must pass before opening Staging to organizational testers.

### Before pilot

Infrastructure runs the operational parts of the existing [worker](ADR-0015-agent-orchestration-and-background-processing.md), [LLMOps](ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria) and [gateway](ADR-0017-avalai-gateway-and-spending-controls.md#integrated-gateway-acceptance-criteria) exercises. Reuse synthetic fixtures and recorded replies. Live routes require separate permission.

- **Capacity.** Use the ADR-0009 envelope as a starting hypothesis. Exercise concurrent Persian requests alongside text PDF ingestion and native knowledge indexing. Measure p95, failures, queue recovery, CPU, memory, disk growth, SQL contention and provider limits. Verify the supported peak against agreed latency, error, resource and spending limits. Record the safe operating range.
- **Monitoring and response.** Verify off-host detection of host loss, stalled work, failed backups, audit failure, blocked paid access and export loss. Test notification and escalation to Infrastructure under its response policy. Route suspected disclosure to Security. Keep sensitive content out of alerts. Require continued serving during telemetry loss.
- **Recovery and release.** Demonstrate the recovery contract, denied network paths, secret rotation and offline rollback with compatible state. Record actual recovery times and data loss against approved targets. Require zero unauthorized exposure, duplicate effects or unverified paid admissions. Verify deletion by the approved deadline and after restore.

Reference sanitized Infrastructure evidence in the release record. Missing owners, undefined limits or failed checks block the affected rollout. Do not duplicate operational checklists in Matters.

### During pilot

Infrastructure tracks availability against its agreed service objectives, including how missing observations and maintenance are treated. Report actual user success and latency separately, including provider failures. No traffic means unknown user success.

Revisit placement if recovery, isolation or capacity requirements change. Infrastructure qualifies any HA expansion, including state recovery and fencing. Changes to durable boundaries follow architecture governance. This record grants no release approval.
