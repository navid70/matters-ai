# ADR-0009: On-Premises Infrastructure and Container Deployment Foundation

- **Status:** Hosting direction accepted. Partially superseded by [ADR-0021](ADR-0021-discovery-handoff-and-qualification.md) for the timing and location of qualification. The original decision follows.
- **Date:** 2026-12-05
- **Decision owner:** Product Owner
- **Reviewers:** Product Owner approval recorded. Engineering, Infrastructure/Operations, Security and affected system owners must review applicable executable deployment and network controls before provisioning and release.
- **Related:** [ADR-0004](ADR-0004-independent-ai-backend-boundary.md), [ADR-0005](ADR-0005-modular-monolith-with-independent-workers.md), [ADR-0006](ADR-0006-enterprise-identity-and-delegated-authorization.md), [ADR-0007](ADR-0007-python-fastapi-backend.md), [ADR-0008](ADR-0008-python-runtime-toolchain-baseline.md), [Open Questions](../../product/open-questions.md) (Q-11), [Security Baseline](../../security/security-baseline.md), [Release Management](../../release/release-management.md).

## Context and Problem Statement

The Product Owner confirms that Matters AI may request suitable corporate infrastructure rather than being restricted to the operating systems or servers currently used by Matters and DEEP. This confirms freedom to propose a target, not that resources are already provisioned, approved by Operations, or reachable from any specific network.

Matters AI is an independent on-premises application backend with independently runnable API and Worker hosts in a Modular Monolith. ADR-0007 and ADR-0008 establish the Python/FastAPI and developer-toolchain direction. Initial model inference is cloud-first; future local inference is a separate capability and capacity decision.

Repository discovery found IIS configuration in Matters' dev branch and Dockerfile/Compose files in DEEP's develop branch. These artifacts are not evidence that the actual production environment uses these exact configurations or that a Linux host, Kubernetes cluster, registry, backup service, or approved outbound route already exists.

Select a portable, maintainable hosting baseline before dependency compatibility validation and detailed data/workflow decisions. Q-11A and Q-11B are discussion labels; Q-11 remains one canonical open question.

## Decision Drivers

- Reliable support for the Python and native document-processing ecosystem, reproducible application packaging and independent API/Worker execution.
- Low operational burden for the initial delivery team, with a measurable path to growth and failure isolation.
- Preserve existing enterprise identity, integration boundaries and system-of-record ownership.
- On-premises control of application state and access, with approved cloud inference and controlled external dependencies.
- Ability to redeploy previously approved artifacts even when upstream package or image registries are temporarily unavailable.
- Supported OS lifecycle, security tooling, licensing, backup/recovery, infrastructure ownership and total operational cost.

## Considered Options

### Option 1 — Linux VM with Docker Engine and Docker Compose (selected direction)

- Advantages: reproducible Linux containers, independent service lifecycle, familiar developer tooling, relatively low single-host operational complexity and portable OCI images.
- Disadvantages: Compose is not a multi-host scheduler or a high-availability solution; host failure, persistent state and disaster recovery require explicit design and verification.
- Operational and security implications: requires supported host OS, Docker access controls, network policy, approved image supply chain and resource limits. Ubuntu Server LTS is preferred; Debian Stable and RHEL-compatible distributions remain credible alternatives where corporate support and compatibility evidence justify reconsideration.

### Option 2 — Linux VM with Podman and Quadlet

- Advantages: daemonless container tooling and systemd integration; rootless execution may reduce some privilege exposure.
- Disadvantages: differences in Compose tooling, developer workflows and operational conventions require validation.
- Operational and security implications: a valid alternative if corporate infrastructure standardizes on it; rootless operation does not replace network, workload or secret isolation.

### Option 3 — Kubernetes or K3s

- Advantages: multi-node orchestration, declarative rollout and workload scheduling; suitable when availability, workload scale or organizational platform maturity justify it.
- Disadvantages: extra control-plane, networking, storage, upgrades, security and support complexity. A single-node cluster does not solve host failure.
- Operational and security implications: requires a supported operating model, monitored control plane, tested storage and recovery. Do not select solely from employee count or future growth expectations.

### Option 4 — Native Windows or Linux processes

- Advantages: avoids a container engine; may fit an existing native service-management standard.
- Disadvantages: greater responsibility for reproducible environments, system dependencies and consistent deployments. Windows-hosted native runtime requires separate compatibility evidence; Docker Desktop is not a supported Windows Server production solution.
- Operational and security implications: needs explicit process isolation, service accounts, lifecycle management, patching and rollback.

## Decision Outcome

Accept Q-11A as a hosting and deployment direction, not a production topology or authorization to provision infrastructure.

| Concern | Accepted direction |
|---|---|
| Application hosting | Corporate on-premises Linux VMs; x86-64 target architecture |
| Host OS | Ubuntu Server LTS; 26.04 LTS preferred compatibility candidate, 24.04 LTS fallback candidate |
| Container runtime | Docker Engine with Docker Compose for the initial deployment baseline |
| Application structure | Independently runnable API and Worker hosts from the shared Modular Monolith codebase |
| Environments | Development, Staging and Production with isolated configuration, credentials, data and access |
| Release direction | Existing GitHub Actions foundation; immutable, versioned container artifacts promoted from Staging to Production after required validation and approval |
| Model inference | Cloud-first initial direction; no initial GPU requirement for application hosting; local inference remains conditional |
| Orchestration growth | Defer Kubernetes or other multi-host orchestration until evidence and Operations support justify adoption |

The host OS version and exact Docker/Compose versions are not validated or pinned. Select the final supported version after checking corporate endpoint security, monitoring, backup tooling, package access, support lifecycle and the Q-13 compatibility matrix. The Python runtime is pinned independently inside the application image rather than dictated by the host's Python installation.

API and Worker hosts must be independently executable and scalable. Separate images or separate physical machines are not required by this decision. Determine process/container placement, resource isolation, replica counts and persistent service placement from workload and availability evidence. Do not equate a single VM, restart policies or Compose with high availability. A single-VM pilot may be evaluated with explicit recovery and availability constraints; no production single point of failure is accepted implicitly.

Development may use Windows with uv and a local virtual environment; Linux containers are the reproducible target for integration and deployment. Staging and Production must not share credentials, persistent data or permissions in a way that undermines isolation. Use synthetic or explicitly approved data for non-production validation.

The existing GitHub Actions quality gates remain unchanged. Future delivery should build, scan and identify immutable images, publish to an approved registry, validate the same digest in Staging, and promote that artifact after required human approval. Retain previously approved deployable artifacts and verify rollback, including state/schema compatibility. Keep build-time package/image acquisition separate from runtime inference access. No specific registry, runner, reverse proxy, certificate infrastructure, secret store, monitoring backend, IaC tool or deployment transport is selected here.

If internal deployment requires a self-hosted runner, keep it isolated from Production application hosts, restrict trusted workflows and network permissions, and avoid exposing internal credentials or networks to untrusted pull-request jobs. Runner topology and execution permissions require a separate review.

### Capacity hypotheses (not approved sizing)

For initial provisioning discussions only, consider 4–8 vCPU, 16 GB RAM and 150 GB SSD for Staging; consider 8–16 vCPU, 32–64 GB RAM and 250–500 GB SSD as a Production pilot candidate envelope. Prefer adjustable VM allocations. These estimates are not measured capacity, procurement approval, an availability design or a guarantee of support for any number of concurrent users. They exclude dedicated local LLM serving and unmeasured organizational document volumes. OCR, embedding, indexing, database and background workloads may materially alter the envelope.

## Consequences

### Positive

- Establishes a concrete Linux/container compatibility target without committing to unmeasured production topology.
- Preserves independent API and Worker execution and makes environment reproduction and artifact promotion easier.
- Reduces initial orchestration overhead while retaining a portable path to larger deployments.

### Negative / Trade-offs

- Corporate infrastructure must operate and patch hosts, container engines, networking, storage and recovery.
- Compose has limited multi-host scheduling and failover capabilities.
- Container packaging, registries and dependency acquisition add supply-chain and operational responsibilities.
- External model inference remains subject to provider availability and approved egress; containerization does not eliminate that dependency.

### Risks and Mitigations

- **Unsupported host tooling or native dependencies:** confirm target OS, architecture, lifecycle, licences and actual compatibility with Q-13 before scaffolding.
- **Host or storage failure:** define availability and recovery objectives, placement, off-host backups and tested restoration before production approval.
- **Resource contention:** isolate and limit API/Worker resources, measure queue lag and latency, and scale using representative load tests.
- **Registry or international connectivity disruption:** retain verified artifacts and use approved package/image mirrors or acquisition paths; test redeployment without live upstream pulls. Model-provider outage handling belongs to Q-08.
- **Container privilege or port exposure:** apply least privilege, host hardening, restricted Docker control-plane access, explicit ingress/egress and firewall validation; do not rely on a host firewall rule alone when publishing container ports.
- **CI compromise:** isolate deployment credentials and trusted runners, scan artifacts and verify provenance, restrict permissions and require release approval.
- **Premature platform complexity:** revisit orchestration only when measured reliability, capacity, isolation or operations requirements justify it.

## Security, Privacy, and Data Ownership

Preserve all existing identity, authorization, data isolation, source ownership and model-egress constraints. This ADR neither authorizes a new external destination nor changes the existing classification, minimization or provider approval policy; Q-08 and Security review govern the concrete model access and egress design.

Use corporate HTTPS ingress and approved internal routes to DEEP, ServiceDesk Plus and other authorized systems. Restrict administration and service-to-service network access; databases, queues and internal control interfaces must not be publicly exposed. Use approved TLS/certificate and secret-management facilities, dedicated workload identities, least privilege, environment-specific credentials and documented rotation. Do not expose credentials to models or commit them to Git or images. Avoid direct operational database access that bypasses enterprise API boundaries.

Future deployment must provide appropriate health checks, bounded resources, patching, telemetry, audit, recovery and secret handling. Data owners and Security must review persistent state, retention, backup access, recovery and cross-environment data transfers. Exact products and configurations remain open.

## Validation and Revisit Conditions

Q-11 remains open for executable infrastructure and operational decisions. Before scaffolding, establish the approved Linux target, access and acquisition constraints required for Q-13 compatibility validation; before release, obtain the relevant Operations and Security approvals and record observed evidence.

1. Confirm corporate VM provisioning, supported OS/architecture, Docker/Compose compatibility, endpoint protection, patching, backup and monitoring integration, and ownership/support responsibilities.
2. Verify DNS, TLS, internal integration connectivity, permitted model-provider egress and approved registry/package access from the relevant environments. Do not assume connectivity from developer machines proves server connectivity.
3. Validate environment isolation, least privilege, published ports, firewall behavior, workload identities and secrets through a reviewed deployment design and negative tests.
4. After Q-06, Q-07, Q-08, Q-09 and Q-10 discovery, size API, Worker, persistent services and network capacity using representative requests, document workloads, provider rate limits, resource measurements, latency and cost. Determine service placement and replica counts based on evidence.
5. Agree availability targets, RPO/RTO, backup retention, restore tests, failure recovery, alerting and operational escalation; include provider disruption and host failure. No target values are accepted yet.
6. Validate immutable artifact promotion, dependency and image provenance, vulnerability scanning, registry retention, Staging integration/security/AI tests, approved release and rollback with state compatibility. Define runner and deployment permissions before implementing them.
7. Coordinate with Q-13B to verify the exact Python runtime, application image and dependencies on Windows development and the approved Linux target. Record commands, versions, results and unresolved gaps.

Revisit if Ubuntu or Docker is unsupported by corporate Operations, the selected runtime cannot satisfy compatibility or security requirements, or measured availability, workload growth or operating cost warrants a different topology or orchestrator. Record changes to durable decisions in a new ADR.

This ADR does not authorize application scaffolding, Dockerfile or Compose implementation, runtime CI changes, infrastructure provisioning, registry setup, installation, network/security configuration, or deployment. Database, vector store, queue, orchestration framework, model provider, exact versions, capacity, high availability, recovery targets and operational tooling remain undecided.

## References

- [Ubuntu release lifecycle](https://ubuntu.com/about/release-cycle)
- [Docker Compose in production](https://docs.docker.com/compose/how-tos/production/)
- [Docker Desktop Windows requirements](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Docker packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
- [Podman Quadlet documentation](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html)
- [Kubernetes production environment](https://kubernetes.io/docs/setup/production-environment/)
- [GitHub Actions secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)
