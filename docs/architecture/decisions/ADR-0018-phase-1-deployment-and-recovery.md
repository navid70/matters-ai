# ADR-0018: Phase 1 deployment, isolation and recovery

- **Status:** Proposed for human acceptance (Q-11 technical design selected under Product Owner delegation)
- **Date:** 2026-12-28
- **Decision owner:** Product Owner
- **Reviewers:** Engineering, Operations, independent Security and data owners. Finance reviews the paid route. Site approval and measured results are outstanding.
- **Related:** [Q-11](../../product/open-questions.md), [ADR-0009](ADR-0009-on-premises-infrastructure-container-deployment-foundation.md), [ADR-0014](ADR-0014-sql-server-first-persistence.md), [ADR-0015](ADR-0015-agent-orchestration-and-background-processing.md), [ADR-0016](ADR-0016-llmops-observability-and-evaluation.md), [ADR-0017](ADR-0017-avalai-gateway-and-spending-controls.md)

## Context and Problem Statement

The employee portal must remain useful when AI is unavailable. The pilot covers authorized Persian knowledge retrieval, ingestion and ticket drafts. Ordinary Matters forms remain available independently. [ADR-0013](ADR-0013-enterprise-integration-and-action-architecture.md) keeps real submissions disabled.

The initial estimate is under 1,000 AI requests per day. Peak demand, document volume, OCR cost, provider limits and support coverage are unknown. One backend engineer supports SQL Server. No shared monitoring service, target VM, firewall path, restore capability or recovery time has been verified. This decision refines ADR-0009 within its existing scope. It authorizes no implementation or deployment.

## Decision Drivers

Protect identity, knowledge, audit and spending boundaries first. Recover without replaying work or widening access. Prefer a pilot a small team can patch and restore from internal artifacts. Use measured demand and the business cost of downtime to justify redundancy.

## Considered Options

| Placement per environment | Isolation and recovery | Operating cost and decision |
|---|---|---|
| All services on one VM | Containers share a kernel, daemon and host network boundary. An ingestion workload and the only provider exit share a failure domain. | Cheapest to rebuild and patch. Suitable for synthetic offline exercises. Reject for a connected pilot because a single host compromise could join enterprise access with provider credentials. |
| Application VM and separate gateway VM, external authoritative storage | Separate host egress policies and deployment privileges. The gateway can be fenced without stopping authorized non-model paths. Neither host has automatic failover. | Selected for a connected pilot. One more OS and recovery procedure buys a distinct trust boundary. Reuse approved database and storage operations. |
| Redundant application and gateway nodes with replicated state | Can reduce downtime only with failover, fencing, shared budget coordination, tested data recovery and staffed response. | Defer. A scheduler alone cannot deliver these properties. Revisit on failed recovery drills or a stricter business obligation. |

The strongest case against two hosts is limited operator capacity. Offline development does not need the second host. If the connected pilot cannot support separate egress control and patching, keep paid inference disabled. Do not weaken isolation to make the demo work.

## Decision Outcome

### Placement and ownership

Use separate Staging and Production VMs, credentials, data, networks, backup access and deployment permissions. Development uses synthetic fixtures. Staging reproduces the boundaries of each enabled capability with isolated test endpoints. No Production SDP access from test. Provision only the roles required by the current slice.

| Boundary | Initial placement | Owner and failure rule |
|---|---|---|
| Application | One VM with independently supervised API and worker containers from one immutable release. One instance each to start. Limit CPU, memory, process count, scratch space, logs and concurrency separately. | Engineering owns health, idempotency and graceful drain. Operations owns host recovery. Throttle ingestion first. Move the worker off-host if contention persists. |
| Application state and source files | Dedicated AI database on the existing SQL Server installation once qualified. Versioned protected files on managed storage outside application hosts, with checksums and authoritative SQL references. | Backend database owner and named alternate own restore and access tests. No operational database reads, shared logins or cross-database joins. Keep the ADR-0014 entitlement gate. |
| Processing and retrieval, if qualified | Dedicated Celery broker on the application VM, initially Valkey. Separate Qdrant service on that VM with its own persistent [POSIX block storage](https://qdrant.tech/documentation/installation/#storage), never NFS or object storage for live index files. | Engineering reconciles work from SQL and can rebuild the index. Isolate identities, volumes and service networks. Use RabbitMQ only on the ADR-0015 fallback trigger. |
| Paid inference, if qualified | One isolated gateway VM, one LiteLLM Proxy process and its private PostgreSQL service with a dedicated, reattachable persistent volume outside the VM lifecycle. No other workloads. No shared broker. | Gateway owner manages keys and migrations. Finance reconciles independently. Block paid calls on unknown spend. Add dedicated coordination only if ADR-0017 requires it. |
| Diagnostics, if qualified | Restricted MLflow service on the application VM with independent limits, separate SQL Server database and protected artifact namespace. No model gateway here. | Engineering owns bounded OpenTelemetry export. Stop analysis before degrading serving. Keep mandatory audit separate. Monitor host loss from outside both VMs. |

Gateway and database co-location shares administrative risk. Separate runtime, migration, backup and reconciliation identities. Keep immutable recovery copies and settlement evidence outside the gateway host's write authority. If independent control or budget integrity cannot be demonstrated, separate the database and requalify before enabling paid use.

### Host and release baseline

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
| Operations services | Scoped corporate DNS, time and PKI, internal health checks, protected audit transfer, encrypted backup transfer, approved patch and artifact distribution. Financial reconciliation uses a separate tightly scoped provider path under ADR-0017. |

Filter at the upstream network and the Docker forwarding boundary. [Published traffic can bypass UFW](https://docs.docker.com/engine/network/packet-filtering-firewalls/#docker-and-ufw). Validate allowed and denied paths from each workload and an unrelated network after restart and upgrade. Include host services, cross-environment access, public telemetry and direct provider bypass. Require zero unauthorized connections.

### Secrets and workload isolation

Restrict [daemon control](https://docs.docker.com/engine/security/) to trusted operators. No workload Docker socket, privileged mode, host networking or broad mounts. Use non-root roles, dropped capabilities, no privilege escalation, read-only roots and bounded temporary storage. Apply host security profiles and patch controls.

Prefer existing approved secret management. Otherwise Operations delivers separate access-controlled, encrypted-at-rest credential files per environment and role through [read-only file mounts](https://docs.docker.com/compose/how-tos/use-secrets/). Enforce ownership and mode on the host. No secret values in Git, image layers, Compose variables, job messages, logs or model context. Verify missing, unreadable and wrong-role credentials deny access. Issue replacement, reload or recreate only affected workloads, test, revoke the old credential and verify denial. Revoke first on suspected compromise. Keep recovery keys under separate custody.

## Consequences

The core path can operate independently of analysis exports. A failed application host still interrupts AI. A gateway or provider outage disables paid generation and any retrieval that needs unavailable embeddings. Keep ordinary forms available. Offer search and draft access only where independent authorization and dependencies still work. Never silently switch providers, serve stale unauthorized results or claim a ticket was created. Missing identity or mandatory audit blocks the protected operation.

### Recovery and retention targets

These are engineering acceptance targets for a recoverable pilot, subject to owner review. They are neither measurements nor a contractual SLA. Measure RTO from loss of service to a verified working flow, including detection and operator time. Measure RPO from failure back to the latest consistent, recoverable point. A core recovery test requires an authorized, sourced Persian answer, an access denial without exposure and a draft with no submission. A working ordinary form alone cannot count as restored AI.

Ordinary forms reduce the impact of AI downtime, so allow one operator-led recovery within half a working day. Limit loss of recoverable drafts and ingestion state to a short log-restore window. The 15-minute tolerance never permits blind retries, stale authorization or an unverified budget reset. The 14-day backup window covers two weekly cycles while limiting exposure. Validate support coverage, storage cost and deletion policy before relying on these targets.

| Incident | Target and safe behavior |
|---|---|
| API or worker process exit, durable stores intact | Healthy within 2 minutes automatically. Zero lost committed intent or duplicate effects. Use supervised restart, separate readiness and progress checks. A [restart policy](https://docs.docker.com/engine/containers/start-containers-automatically/) alone cannot detect a stuck worker. |
| Application or gateway host lost | Controlled replacement within 4 hours with intact external state. Fence the old host first. No loss of committed state on compute-only failure. |
| Authoritative storage lost | RPO at most 15 minutes across SQL, versioned files and gateway state. Restore a verified core flow within 4 hours. If a consistent point or external effects cannot be proven, keep affected operations closed and record the miss. |
| Derived index or broker lost | Recover within the same core window. Reconcile SQL work intent and rebuild or restore a compatible index. Never replay an ambiguous ticket or approve a stale revision. |
| Optional diagnostics lost | RPO and RTO at most 24 hours for retained experiments and artifacts. No dependence on trace recovery for authorization, mandatory audit or spending. |

Use encrypted off-host backups with independent deletion controls and a **14-day pilot recovery window** subject to retention approval. Retain the full chain needed for that window. Use weekly full, daily differential and five-minute [SQL Server log backups](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/transaction-log-backups-sql-server) under full recovery, versioned file copies within the same RPO, and weekly gateway base backups with continuous [WAL archiving](https://www.postgresql.org/docs/current/continuous-archiving.html) bounded for quiet periods. Back up retained diagnostics daily. Monitor actual recoverable age, including transfer delay. Escrow [encryption certificates and keys](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/backup-encryption) separately. Backup expiry does not set live data retention.

Before enabling real writes, prove that an attempted action remains discoverable if the application database loses the full RPO interval. Require independently retained, access-controlled action correlation evidence before dispatch and reconcile against SDP. For paid calls reconcile with independently retained provider transactions and pending exposure. An audit row in the restored database alone cannot close either gap. Keep ambiguous writes and unverified spend blocked.

Before pilot, quarterly and after material storage changes, restore in isolation with outbound actions and paid calls blocked. Verify checksums, schema, SQL-to-file revision mapping and [snapshot version compatibility](https://qdrant.tech/documentation/snapshots/). Reapply deletions, revocations and expiry from current independently retained records, then check current source ACLs. Keep unverifiable data quarantined. Reconcile the full possible loss interval. Fence previous executors, deduplicate durable intent and resume incrementally. Require zero stale access, fabricated success, duplicate effects or unverified paid admissions. Record timings, discrepancies and operator sign-off.

## Validation and Revisit Conditions

### Before scaffolding

Operations must confirm the isolated qualification VM, technical owner, endpoint protection, patch channel, internal artifact access, PKI and isolated test routes. Verify the selected package set installs and restarts offline with vendor connectivity blocked. Record exact versions, commands and limitations alongside the [Q-13B matrix](ADR-0008-python-runtime-toolchain-baseline.md). A developer workstation cannot qualify the corporate host. Production provisioning, live provider tests and full recovery drills are not prerequisites for scaffolding.

### Before pilot

Reuse the existing [worker](ADR-0015-agent-orchestration-and-background-processing.md), [LLMOps](ADR-0016-llmops-observability-and-evaluation.md#integrated-acceptance-criteria) and [gateway](ADR-0017-avalai-gateway-and-spending-controls.md#integrated-gateway-acceptance-criteria) exercises. Use isolated synthetic fixtures and recorded model replies first. Actual provider tests require separate permission.

- **Capacity.** Start the application experiment at 4 vCPU, 16 GiB RAM and 150 GiB SSD and the gateway at 2 vCPU, 4 GiB and 50 GiB SSD. Exclude external databases, file stores and backups. These adjustable test inputs use the lower ADR-0009 Staging envelope and a separate small gateway allocation to measure contention. Do not size Production from the daily estimate. Run 1, 5 and 10 concurrent sessions for 15 minutes each alongside a representative Persian ingestion batch including scanned pages. Repeat at the observed peak if higher. Record corpus sizes, OCR mix, paid fan-out, p95, queue age, CPU, RAM, I/O, disk growth, SQL contention and provider limits.
- **Pass criteria.** At the intended pilot peak (use ten concurrent sessions for the first controlled trial) require p95 under 2 seconds for a grounded request with fixed local model replies, under 1% unexpected errors, ingestion backlog back to baseline within 15 minutes after the burst and at least 25% available memory and disk at steady state. Require no OOM, lost intent, duplicate effects or unauthorized results. Measure live time to first token and completion separately. Cap concurrency at the highest passing load or the lower limit imposed by provider or spending policy. Resize and rerun on failure.
- **Monitoring.** Verify a non-billable readiness check from a separate internal host every five minutes. Track actual model success, first-token latency, failure class, stalled work, disk pressure, backup age, certificate expiry, audit failures, spend and export loss. Reuse approved monitoring. If unavailable, qualify Prometheus and Alertmanager outside both VMs under the same independence gate. Add dashboards and a Collector only for demonstrated gaps.
- **Response.** Deliver critical alerts to Operations and Engineering within 5 minutes of detection. Exercise host loss, two consecutive failed or missing probes, queue stalls, backup age approaching the RPO, failed backups, audit failure and denied paid access. Escalate unacknowledged incidents to the named alternate after 15 minutes. Immediately isolate suspected disclosure and notify Security. Keep sensitive content out of alerts. Demonstrate continued serving during telemetry loss. For the ADR-0016 short-expiry fixture, require removal within 15 minutes of expiry and no reappearance after restore.
- **Release evidence.** Require named primary and alternate responders, reviewed network and role tests, rotation, process and host failure drills, restore and rollback from internal artifacts, verified alert delivery, resource measurements and owner acceptance of support, retention and recovery targets. Keep sanitized evidence with the corresponding change. Missing evidence blocks the affected rollout.

### During pilot

Target 99% internal readiness over each rolling 30 days. Divide successful scheduled checks by all scheduled checks, including maintenance and missing observations. Check ingress, API and required internal dependencies without paid traffic. Report user-visible success and latency separately from actual eligible requests, including provider failures and timeouts. No traffic means unknown user success. Treat a missed target as a trigger for incident analysis before expanding the pilot.

Revisit capacity or placement on repeated saturation, failure to meet recovery targets, a requirement for uninterrupted maintenance, new isolation obligations or a second product. Scale constrained roles first. Revisit multi-host HA only with an operating owner and a tested plan for state and failover. No executable specification, infrastructure provisioning, runtime selection or live release follows from this record.
