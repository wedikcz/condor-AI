import type {
  CompetitiveRow,
  ExecutionScenario,
  ExecutiveMetric,
  ProductPillar,
  RoadmapMilestone,
  StrategicMoat,
  SystemCapability,
  UserPersona,
} from './condorTypes';

export const EXECUTIVE_SUMMARY = {
  title: 'Condor Nexus AI Operating System',
  subtitle:
    'A unified cognitive and execution kernel that eliminates enterprise AI fragmentation by fusing persistent memory, verifiable reasoning, document intelligence, software engineering, and policy-governed automation into a single deterministic-probabilistic substrate.',
  ctoThesis:
    'Enterprise AI today is trapped in an integration tax of stateless chat wrappers, brittle prompt chains, siloed RAG indices, and ungoverned agent scripts. Models are commodities; the durable operating system layer that binds institutional memory, formal verification, sandboxed code execution, and cryptographic auditability into one runtime is the defining platform of the next decade.',
  mission:
    'To convert organizational knowledge, engineering codebases, and operational workflows into a single verifiable, continuously learning AI Operating System where autonomous execution operates under deterministic security, provenance, and human-governed SLAs.',
  vision:
    'Become the canonical cognitive operating substrate for high-assurance enterprises—where every research synthesis, software commit, document decision, and multi-step workflow shares one living causal memory graph and executes with the reliability of distributed systems infrastructure.',
};

export const EXECUTIVE_METRICS: ExecutiveMetric[] = [
  {
    label: 'Unified Subsystems',
    value: '7 Planes',
    context: 'Assistant, Agents, Research, Code, Memory, Docs, Workflows',
  },
  {
    label: 'MVP Delivery Window',
    value: 'Months 1–4',
    context: 'Single-tenant kernel, hybrid graph, Firecracker tool sandboxes',
  },
  {
    label: 'Enterprise General Availability',
    value: 'Months 5–12',
    context: 'Multi-tenant RBAC/ABAC, VPC deployment, durable checkpoints',
  },
  {
    label: 'Autonomous Horizon',
    value: 'Months 13–24+',
    context: 'Procedural skill distillation, formal PR verification, federated mesh',
  },
];

export const PRODUCT_PILLARS: ProductPillar[] = [
  {
    id: 'assistant',
    index: '01',
    name: 'Conversational Executive & Engineering Assistant',
    domainOrigin: 'AI Assistant',
    thesis:
      'The low-latency interactive shell over the entire Condor Nexus kernel—translating natural intent into grounded answers, structured plans, or delegated background jobs without losing session state.',
    architecturalPrimitive: 'Stateful Multimodal Intent Router & Context Window Compiler',
    reliabilityTarget: 'TTFT < 350ms · Zero-hallucination citation mode for enterprise queries',
    interfaces: ['Web Workspace', 'CLI / Terminal Daemon', 'IDE Language Server', 'Slack & Teams Bridge'],
    synergies: [
      'Reads active episodic context from Long-Term Memory before token generation',
      'Escalates multi-minute investigations seamlessly into Autonomous Agent or Deep Research jobs',
    ],
    failureMitigation:
      'Speculative dual-route verification: lightweight fast model drafts intent decomposition while policy guard validates tool permissions prior to execution.',
  },
  {
    id: 'agents',
    index: '02',
    name: 'Autonomous Multi-Agent Runtime',
    domainOrigin: 'Autonomous Agent System',
    thesis:
      'Long-running, durable goal execution built on event-sourced state machines rather than fragile while-loops—capable of pausing for human approval, recovering from node crashes, and parallelizing sub-tasks.',
    architecturalPrimitive: 'Event-Sourced Durable Execution Graph (Temporal-grade Checkpointing)',
    reliabilityTarget: '99.95% checkpoint resumability · Bounded token/step budgets per run',
    interfaces: ['Agent Graph Inspector', 'Async Task Queue API', 'Human-in-the-Loop Approval Gate'],
    synergies: [
      'Spawns Coding Kernel sandboxes to test hypotheses empirically rather than guessing',
      'Commits verified execution trajectories back into Procedural Memory for future reuse',
    ],
    failureMitigation:
      'Loop-detection circuit breakers, deterministic budget caps, and mandatory cryptographic approval gates before irreversible external mutations.',
  },
  {
    id: 'research',
    index: '03',
    name: 'Verifiable Deep Research Engine',
    domainOrigin: 'Deep Research Engine',
    thesis:
      'Recursive multi-hop inquiry across internal corpora, codebases, and external literature—producing decision-grade dossiers where every claim is anchored to immutable source spans and confidence scores.',
    architecturalPrimitive: 'Monte Carlo Query Tree + Provenance-Tracked Claim Graph',
    reliabilityTarget: '100% claim-to-source span linkage · Explicit contradiction & gap surfacing',
    interfaces: ['Research Brief Canvas', 'Citation Graph Explorer', 'Structured JSON/Markdown Export'],
    synergies: [
      'Queries Document Intelligence Mesh for layout-aware PDF, spreadsheet, and CAD extraction',
      'Persists vetted synthesis artifacts into Semantic Memory with time-decay metadata',
    ],
    failureMitigation:
      'Independent adversarial verifier pass checks every synthesized assertion against raw retrieved passages and flags unsupported extrapolations.',
  },
  {
    id: 'coding',
    index: '04',
    name: 'Autonomous Coding & Verification Kernel',
    domainOrigin: 'Coding Assistant',
    thesis:
      'Repository-scale software engineering backed by AST/LSIF dependency graphs, isolated ephemeral microVMs, and automated build-test-critique loops rather than blind diff generation.',
    architecturalPrimitive: 'Semantic Code Graph + Ephemeral MicroVM Test Harness',
    reliabilityTarget: '100% build/lint/test verification prior to PR emission · < 8s sandbox boot',
    interfaces: ['IDE Extension', 'Headless PR Daemon', 'CI/CD Remediation Webhook'],
    synergies: [
      'Pulls architectural decision records (ADRs) and postmortems from Long-Term Memory',
      'Integrates into Workflow Automation to open, review, and monitor production rollouts',
    ],
    failureMitigation:
      'Read-only production credentials, network-egress-restricted execution containers, and deterministic static/SAST scanning before diff proposal.',
  },
  {
    id: 'memory',
    index: '05',
    name: 'Long-Term Memory Platform',
    domainOrigin: 'Long-Term Memory Platform',
    thesis:
      'A unified tri-partite cognitive memory system—Episodic (what happened), Semantic (verified entities and facts), and Procedural (reusable verified playbooks)—with strict tenant isolation and temporal validity.',
    architecturalPrimitive: 'Bi-Temporal Hybrid Vector + Property Knowledge Graph',
    reliabilityTarget: 'p99 recall < 90ms · Zero cross-tenant leakage enforced at storage/index layer',
    interfaces: ['Memory Inspector & Redaction Console', 'Bi-Temporal Recall API', 'Retention Policy Engine'],
    synergies: [
      'Eliminates cold-start prompting across Assistant, Coding, and Deep Research sessions',
      'Tracks knowledge supersession so outdated specs never poison active agent plans',
    ],
    failureMitigation:
      'ACLs evaluated inside the retrieval filter pre-ranking (late-binding RBAC is banned), paired with cryptographic provenance and right-to-be-forgotten tombstones.',
  },
  {
    id: 'documents',
    index: '06',
    name: 'Document Intelligence Mesh',
    domainOrigin: 'Document Intelligence System',
    thesis:
      'High-precision ingestion and structural understanding of complex multi-modal enterprise artifacts—financial filings, legal contracts, engineering schematics, and dense tabular spreadsheets—preserving coordinates and hierarchy.',
    architecturalPrimitive: 'Layout-Aware Multimodal Parser + Hierarchical Table/Clause Indexer',
    reliabilityTarget: '99.2% structural table fidelity · Bounding-box citation grounding',
    interfaces: ['Ingestion Pipeline Connectors', 'Clause & Schema Extractor', 'Visual Grounding Viewer'],
    synergies: [
      'Streams parsed entities and cross-document contradictions directly into Semantic Memory',
      'Feeds exact tabular cell references into Deep Research and Workflow decision nodes',
    ],
    failureMitigation:
      'Dual-pass OCR + vision-language consensus scoring on low-DPI scans, routing ambiguous regions to human review queues.',
  },
  {
    id: 'workflows',
    index: '07',
    name: 'Deterministic Workflow Automation Platform',
    domainOrigin: 'Workflow Automation Platform',
    thesis:
      'Bridges probabilistic AI reasoning with deterministic enterprise orchestration—turning validated agent workflows into versioned, observable, SLA-bound DAGs with idempotent connectors.',
    architecturalPrimitive: 'Hybrid Deterministic-Probabilistic DAG Compiler & Policy Gateway',
    reliabilityTarget: 'Idempotent replay guarantee · Full OpenTelemetry trace & cost attribution',
    interfaces: ['Visual & Code-First DAG Studio', 'Webhook / Cron / Event Triggers', 'FinOps Quota Console'],
    synergies: [
      'Executes Document Intelligence pipelines on incoming events (RFPs, PRs, incidents)',
      'Promotes proven Autonomous Agent traces into zero-drift repeatable enterprise workflows',
    ],
    failureMitigation:
      'Strict JSON Schema contract validation between every probabilistic node and downstream deterministic API sink.',
  },
];

export const USER_PERSONAS: UserPersona[] = [
  {
    id: 'staff-eng',
    shortLabel: 'Staff Engineers',
    role: 'Staff & Principal Software Engineers',
    segment: 'R&D / Platform Engineering',
    primaryPain:
      'Fragmented context across 40+ microservices, stale internal wikis, slow incident triage, and AI coding tools that hallucinate across repository boundaries.',
    dailyWorkflow:
      'Uses Coding Kernel + Long-Term Memory to trace architectural regressions, synthesize migration PRs verified in ephemeral sandboxes, and auto-update ADRs.',
    trustRequirement:
      'Every generated patch must compile, pass unit/integration suites, cite exact symbols, and never exfiltrate proprietary source.',
    targetOutcome: '45% reduction in cross-service onboarding and multi-repo refactoring cycle time.',
  },
  {
    id: 'research-lead',
    shortLabel: 'Strategy & M&A',
    role: 'Strategy, Legal & M&A Research Leads',
    segment: 'Corporate Strategy / Financial & Legal Advisory',
    primaryPain:
      'Manual synthesis of thousands of inconsistent PDFs, contracts, and market filings with high liability for missed clauses or unverified numbers.',
    dailyWorkflow:
      'Runs Verifiable Deep Research over the Document Intelligence Mesh to produce diligence matrices with bounding-box citations and anomaly flags.',
    trustRequirement:
      'Zero ungrounded assertions; every number must link back to exact page, table cell, and revision timestamp.',
    targetOutcome: '70% faster due-diligence turnaround with 100% auditable provenance.',
  },
  {
    id: 'ops-architect',
    shortLabel: 'Ops Architects',
    role: 'Operations & Automation Architects',
    segment: 'Enterprise Operations / RevOps / Supply Chain',
    primaryPain:
      'Brittle RPA scripts break whenever document formats shift, while raw LLM agents lack idempotency, retries, and SLA predictability.',
    dailyWorkflow:
      'Converts successful agent runs into versioned Hybrid DAG workflows with schema-validated extraction and human exception queues.',
    trustRequirement:
      'Deterministic retries, dead-letter queues, per-workflow cost ceilings, and zero silent data corruption.',
    targetOutcome: '60% reduction in manual exception handling across high-volume document operations.',
  },
  {
    id: 'ciso',
    shortLabel: 'CISO & Governance',
    role: 'CISO & AI Governance Architects',
    segment: 'Information Security / Risk & Compliance',
    primaryPain:
      'Shadow AI usage across teams, uncontrollable data leakage via third-party chat SaaS, and zero forensic visibility into what agents accessed or modified.',
    dailyWorkflow:
      'Configures ABAC memory partitions, zero-trust capability tokens, VPC model routing, and immutable audit ledger exports.',
    trustRequirement:
      'Pre-retrieval ACL enforcement, PII/secret redaction before external inference, and SOC2/ISO-42001 compliance telemetry.',
    targetOutcome: 'Consolidates ungoverned shadow AI tools into one auditable enterprise perimeter.',
  },
  {
    id: 'executive',
    shortLabel: 'Executive CTO / VP',
    role: 'CTO, VP Engineering & Business Executives',
    segment: 'Executive Leadership',
    primaryPain:
      'High AI spend with unclear ROI, disconnected pilot projects that never reach production, and organizational knowledge lost whenever senior staff depart.',
    dailyWorkflow:
      'Queries the Executive Assistant for live synthesis across engineering velocity, strategic research briefs, and operational bottlenecks.',
    trustRequirement:
      'Clear cost attribution per business unit, verifiable factual grounding, and compounding institutional memory.',
    targetOutcome: 'Measurable cross-org productivity lift and permanent institutional knowledge retention.',
  },
];

export const SYSTEM_CAPABILITIES: SystemCapability[] = [
  {
    id: 'cap-ctx-compiler',
    code: 'COG-01',
    name: 'Dynamic Context Window Compiler',
    plane: 'Cognitive & Reasoning',
    horizon: 'MVP',
    summary: 'Assembles optimal prompt payloads under token budgets by ranking episodic, semantic, and code-graph context.',
    technicalSpec: 'Token-budget knapsack solver + hierarchical summarization + deterministic cache-prefix pinning',
    slaTarget: '< 120ms assembly overhead',
  },
  {
    id: 'cap-model-router',
    code: 'COG-02',
    name: 'Cost & Capability Model Router',
    plane: 'Cognitive & Reasoning',
    horizon: 'MVP',
    summary: 'Routes inference across frontier reasoning, fast coding, and sovereign VPC models by task complexity and data classification.',
    technicalSpec: 'Policy-aware classifier + automatic fallback circuit breaker + semantic response cache',
    slaTarget: '99.99% routing availability',
  },
  {
    id: 'cap-adversarial-verify',
    code: 'COG-03',
    name: 'Claim-Level Adversarial Verification',
    plane: 'Cognitive & Reasoning',
    horizon: 'Enterprise',
    summary: 'Cross-checks generated research claims and numerical assertions against raw source spans before user delivery.',
    technicalSpec: 'NLI entailment verifier + numeric extraction parity check + contradiction surfacing',
    slaTarget: '100% span-linked claims',
  },
  {
    id: 'cap-formal-spec',
    code: 'COG-04',
    name: 'Invariant & Formal Spec Synthesis',
    plane: 'Cognitive & Reasoning',
    horizon: 'Future',
    summary: 'Generates property-based tests and formal state invariants alongside autonomous architecture changes.',
    technicalSpec: 'SMT-assisted contract synthesis + automated fuzzing harness generation',
    slaTarget: 'Zero regression escapes on guarded paths',
  },
  {
    id: 'cap-bi-temporal-mem',
    code: 'MEM-01',
    name: 'Bi-Temporal Episodic & Semantic Graph',
    plane: 'Memory & Document Mesh',
    horizon: 'MVP',
    summary: 'Stores facts with both event-time and ingestion-time validity so agents reason accurately over historical and current state.',
    technicalSpec: 'Hybrid vector HNSW + Neo4j/Postgres property graph with supersession edges',
    slaTarget: 'p99 recall < 90ms',
  },
  {
    id: 'cap-layout-doc',
    code: 'MEM-02',
    name: 'Layout-Aware Document Mesh',
    plane: 'Memory & Document Mesh',
    horizon: 'MVP',
    summary: 'Parses multi-column PDFs, financial tables, and engineering diagrams into hierarchical structured chunks with bounding boxes.',
    technicalSpec: 'Vision-layout segmentation + Markdown/JSON table canonicalization + SHA-256 deduplication',
    slaTarget: '99.2% table cell accuracy',
  },
  {
    id: 'cap-acl-retrieval',
    code: 'MEM-03',
    name: 'Pre-Ranking ACL & Tenant Partitioning',
    plane: 'Memory & Document Mesh',
    horizon: 'Enterprise',
    summary: 'Enforces document-level and row-level RBAC/ABAC predicates inside the vector/graph query engine prior to similarity scoring.',
    technicalSpec: 'Bitmap ACL filter pushdown + Okta/Entra group sync + KMS per-tenant envelope encryption',
    slaTarget: '0 cross-tenant leaks',
  },
  {
    id: 'cap-procedural-distill',
    code: 'MEM-04',
    name: 'Procedural Skill Distillation',
    plane: 'Memory & Document Mesh',
    horizon: 'Future',
    summary: 'Automatically compiles repeated successful agent trajectories into parameterized, low-cost deterministic playbooks.',
    technicalSpec: 'Trajectory clustering + AST/DAG extraction + regression benchmark validation',
    slaTarget: '80% token cost reduction on repeat tasks',
  },
  {
    id: 'cap-microvm-sandbox',
    code: 'EXE-01',
    name: 'Ephemeral MicroVM Execution Kernel',
    plane: 'Execution & Engineering',
    horizon: 'MVP',
    summary: 'Executes untrusted AI-generated code, shell commands, and test suites inside hardware-isolated microVMs.',
    technicalSpec: 'Firecracker/gVisor snapshots + copy-on-write repo mounts + strict egress allowlists',
    slaTarget: '< 8s cold workspace boot',
  },
  {
    id: 'cap-ast-code-graph',
    code: 'EXE-02',
    name: 'Multi-Repo Semantic Code Graph',
    plane: 'Execution & Engineering',
    horizon: 'MVP',
    summary: 'Indexes AST symbols, call graphs, and API contracts across repositories for deterministic impact analysis.',
    technicalSpec: 'Tree-sitter + SCIP/LSIF incremental indexer + dependency blast-radius resolver',
    slaTarget: '< 30s incremental commit sync',
  },
  {
    id: 'cap-durable-dag',
    code: 'EXE-03',
    name: 'Durable Checkpointed Agent & Workflow DAGs',
    plane: 'Execution & Engineering',
    horizon: 'Enterprise',
    summary: 'Persists every reasoning step and tool side-effect to an event log enabling pause/resume, human approval, and time-travel replay.',
    technicalSpec: 'Temporal-backed workflow state machine + idempotency keys + dead-letter recovery',
    slaTarget: '99.95% workflow completion durability',
  },
  {
    id: 'cap-proactive-daemon',
    code: 'EXE-04',
    name: 'Continuous Background Anomaly Daemons',
    plane: 'Execution & Engineering',
    horizon: 'Future',
    summary: 'Event-driven autonomous watchers monitoring CVEs, drift in SLAs, and contract renewals before human prompting.',
    technicalSpec: 'Streaming CDC event bus + threshold-triggered agent dispatch + batched digest synthesis',
    slaTarget: '< 60s trigger-to-triage',
  },
  {
    id: 'cap-zero-trust-cap',
    code: 'SEC-01',
    name: 'Zero-Trust Scoped Capability Tokens',
    plane: 'Security, Governance & Infra',
    horizon: 'MVP',
    summary: 'Agents never hold raw user OAuth tokens; every tool call receives a short-lived, least-privilege attenuated capability token.',
    technicalSpec: 'Macaroon/JWT short-TTL tokens (60s) + parameter-level constraint policies',
    slaTarget: 'Zero long-lived agent secrets',
  },
  {
    id: 'cap-audit-ledger',
    code: 'SEC-02',
    name: 'Immutable Forensic Execution Ledger',
    plane: 'Security, Governance & Infra',
    horizon: 'Enterprise',
    summary: 'Logs every prompt, retrieved document hash, model version, tool invocation, and human approval for compliance audits.',
    technicalSpec: 'Append-only WORM storage + OpenTelemetry spans + SIEM streaming (Splunk/Datadog)',
    slaTarget: '100% action traceability',
  },
  {
    id: 'cap-vpc-sovereign',
    code: 'SEC-03',
    name: 'Hybrid VPC & Air-Gapped Control Plane',
    plane: 'Security, Governance & Infra',
    horizon: 'Enterprise',
    summary: 'Deploys data planes inside customer AWS/GCP/Azure VPCs or on-prem GPU clusters with zero external data egress.',
    technicalSpec: 'Terraform/Helm Kubernetes operators + mTLS service mesh + local vLLM/TGI inference',
    slaTarget: 'Zero data retention outside VPC',
  },
  {
    id: 'cap-federated-mesh',
    code: 'SEC-04',
    name: 'Cross-Organization Federated Agent Protocol',
    plane: 'Security, Governance & Infra',
    horizon: 'Future',
    summary: 'Enables verified partner enterprises to negotiate scoped tasks across org boundaries via mutual cryptographic attestation.',
    technicalSpec: 'DID/mTLS agent handshakes + zero-knowledge policy proofs + bilateral audit receipts',
    slaTarget: 'Cryptographically verifiable B2B handoffs',
  },
];

export const EXECUTION_SCENARIOS: ExecutionScenario[] = [
  {
    id: 'legacy-migration',
    shortTitle: 'Legacy Monolith Migration',
    title: 'Legacy Monolith-to-Microservice Extraction',
    persona: 'Principal Software Engineer',
    objective:
      'Extract a tightly coupled billing module across 3 repositories into an isolated gRPC service with full contract parity and zero downtime.',
    summaryOutcome:
      'Produces 3 verified Pull Requests, updated architectural decision records in Long-Term Memory, and an automated canary rollback workflow.',
    steps: [
      {
        stepNumber: '01',
        subsystem: 'AI Assistant',
        action: 'Parses architectural intent, extracts target SLA constraints, and compiles workspace execution plan.',
        artifact: 'Signed Execution Plan & Token Budget',
        verificationGate: 'Scope & repository write-boundary check',
        latencyBudget: '320ms',
      },
      {
        stepNumber: '02',
        subsystem: 'Long-Term Memory',
        action: 'Recalls prior billing incident postmortems (2024–2026) and historical schema deprecations.',
        artifact: 'Tri-Partite Episodic Context Bundle',
        verificationGate: 'Bi-temporal validity & ACL filter check',
        latencyBudget: '85ms',
      },
      {
        stepNumber: '03',
        subsystem: 'Document Intelligence',
        action: 'Extracts PCI-DSS compliance clauses and payment gateway PDF specifications into structured constraints.',
        artifact: 'Validated Compliance Schema Matrix',
        verificationGate: 'Bounding-box citation alignment',
        latencyBudget: '1.4s',
      },
      {
        stepNumber: '04',
        subsystem: 'Deep Research Engine',
        action: 'Evaluates gRPC vs. REST idempotency trade-offs against internal latency benchmarks and external RFCs.',
        artifact: 'ADR-042 Architecture Recommendation',
        verificationGate: 'Adversarial claim verification pass',
        latencyBudget: '14.0s',
      },
      {
        stepNumber: '05',
        subsystem: 'Coding Assistant',
        action: 'Generates service boundaries, protobuf contracts, and migration shims inside an isolated Firecracker sandbox.',
        artifact: 'Compiled Diff + 94% Coverage Suite',
        verificationGate: 'Zero lint/type errors & 100% test pass',
        latencyBudget: '28.5s',
      },
      {
        stepNumber: '06',
        subsystem: 'Autonomous Agent',
        action: 'Coordinates multi-repo dependency bumps, runs contract fuzzing, and pauses for Staff Engineer sign-off.',
        artifact: 'Staged Multi-Repo PR Bundle',
        verificationGate: 'Human-in-the-Loop cryptographic approval',
        latencyBudget: 'Async Gate',
      },
      {
        stepNumber: '07',
        subsystem: 'Workflow Automation',
        action: 'Schedules progressive 5% -> 25% -> 100% traffic shift DAG with automated SLO rollback triggers.',
        artifact: 'Production Rollout Audit Trail',
        verificationGate: 'Idempotent SLO telemetry check',
        latencyBudget: 'Continuous',
      },
    ],
  },
  {
    id: 'ma-diligence',
    shortTitle: 'M&A Due Diligence',
    title: 'Multi-Quarter M&A Technical & Legal Due Diligence',
    persona: 'Enterprise Strategy & Research Lead',
    objective:
      'Audit 1,400 data-room PDFs, SOC2 reports, customer MSAs, and source repositories of an acquisition target within 48 hours.',
    summaryOutcome:
      'Delivers an executive risk dossier with cell-level financial reconciliation, IP license conflict detection, and automated post-close remediation tasks.',
    steps: [
      {
        stepNumber: '01',
        subsystem: 'Document Intelligence',
        action: 'Ingests 1,400 heterogeneous PDFs, scanned schedules, and Excel workbooks preserving table geometry.',
        artifact: 'Canonical Clause & Financial Table Index',
        verificationGate: 'Dual-pass OCR consensus > 98.5%',
        latencyBudget: '12m batch',
      },
      {
        stepNumber: '02',
        subsystem: 'Long-Term Memory',
        action: 'Maps target entities against acquirer M&A risk taxonomy and historical integration playbooks.',
        artifact: 'Cross-Entity Conflict Graph',
        verificationGate: 'Data-room tenant isolation boundary',
        latencyBudget: '90ms',
      },
      {
        stepNumber: '03',
        subsystem: 'Coding Assistant',
        action: 'Scans target repository ASTs for GPL/copyleft license contamination and hardcoded secret patterns.',
        artifact: 'SBOM & License Risk Ledger',
        verificationGate: 'Deterministic AST + SAST rule verification',
        latencyBudget: '42.0s',
      },
      {
        stepNumber: '04',
        subsystem: 'Deep Research Engine',
        action: 'Cross-references customer churn clauses in MSAs against reported ARR cohorts to detect undisclosed liabilities.',
        artifact: 'Cited Discrepancy & Valuation Brief',
        verificationGate: '100% cell-to-clause citation coverage',
        latencyBudget: '3m 10s',
      },
      {
        stepNumber: '05',
        subsystem: 'AI Assistant',
        action: 'Presents interactive executive brief enabling partner Q&A with instant side-by-side PDF source previews.',
        artifact: 'Interactive Investment Memo',
        verificationGate: 'Zero ungrounded numeric assertions',
        latencyBudget: '290ms',
      },
      {
        stepNumber: '06',
        subsystem: 'Autonomous Agent',
        action: 'Drafts targeted follow-up diligence questionnaire items mapped directly to unresolved evidence gaps.',
        artifact: 'Prioritized Seller Q&A Register',
        verificationGate: 'Legal counsel approval gate',
        latencyBudget: '18.0s',
      },
      {
        stepNumber: '07',
        subsystem: 'Workflow Automation',
        action: 'Monitors data-room deltas continuously and updates the deal risk register upon new file uploads.',
        artifact: 'Live Deal-Room Change Digest',
        verificationGate: 'Event-driven deduplicated trigger',
        latencyBudget: 'Event-driven',
      },
    ],
  },
  {
    id: 'security-incident',
    shortTitle: 'Zero-Day CVE Triage',
    title: 'Zero-Day Dependency Triage & Fleet Patching',
    persona: 'CISO & Platform Governance Lead',
    objective:
      'Detect exploitability of a newly disclosed critical CVE across 120 production services, patch affected codebases, and verify compliance.',
    summaryOutcome:
      'Isolates true reachable attack paths within 4 minutes, issues verified hotfix PRs, and files signed compliance evidence.',
    steps: [
      {
        stepNumber: '01',
        subsystem: 'Workflow Automation',
        action: 'Ingests NVD/vendor CVE advisory webhook and dispatches fleet triage DAG.',
        artifact: 'Correlated Incident Ticket #INC-884',
        verificationGate: 'Webhook signature & schema validation',
        latencyBudget: '180ms',
      },
      {
        stepNumber: '02',
        subsystem: 'Coding Assistant',
        action: 'Queries Multi-Repo Semantic Code Graph to separate transitive noise from reachable vulnerable call paths.',
        artifact: 'Reachability Blast-Radius Map (14/120 services)',
        verificationGate: 'Exact call-graph edge verification',
        latencyBudget: '6.2s',
      },
      {
        stepNumber: '03',
        subsystem: 'Long-Term Memory',
        action: 'Retrieves service tiering, on-call ownership, and historical breaking-change notes for affected libraries.',
        artifact: 'Service Criticality & Owner Context',
        verificationGate: 'Live CMDB bi-temporal sync check',
        latencyBudget: '70ms',
      },
      {
        stepNumber: '04',
        subsystem: 'Document Intelligence',
        action: 'Parses customer SLA contracts to determine mandatory 24-hour breach/patch notification obligations.',
        artifact: 'Contractual Notification Checklist',
        verificationGate: 'Clause extraction confidence >= 0.96',
        latencyBudget: '1.9s',
      },
      {
        stepNumber: '05',
        subsystem: 'Deep Research Engine',
        action: 'Synthesizes vendor changelogs and exploit PoCs to confirm safe patch version or WAF mitigation rule.',
        artifact: 'Verified Remediation Strategy',
        verificationGate: 'Cross-source advisory corroboration',
        latencyBudget: '11.5s',
      },
      {
        stepNumber: '06',
        subsystem: 'Autonomous Agent',
        action: 'Authors hotfix PRs in Firecracker microVMs, runs regression suites, and routes to service owners for 1-click merge.',
        artifact: '14 Verified Hotfix PRs',
        verificationGate: 'CI pass + CISO/Owner dual approval',
        latencyBudget: '48.0s',
      },
      {
        stepNumber: '07',
        subsystem: 'AI Assistant',
        action: 'Generates executive incident summary and exports immutable WORM audit package for SOC2 evidence.',
        artifact: 'Signed SOC2 Remediation Packet',
        verificationGate: 'Cryptographic log completeness check',
        latencyBudget: '400ms',
      },
    ],
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    id: 'MVP-01',
    horizon: 'MVP',
    window: 'Month 1',
    track: 'Core Kernel',
    title: 'Unified Context Compiler & Model Gateway',
    deliverables: [
      'Model-agnostic routing proxy with latency/cost telemetry and semantic caching',
      'Context window knapsack compiler with deterministic token-budget enforcement',
      'Streaming Web Workspace shell & CLI daemon sharing one session protocol',
    ],
    exitGate: 'TTFT < 350ms on interactive queries; 100% deterministic schema output on structured tool calls.',
    dependencies: [],
  },
  {
    id: 'MVP-02',
    horizon: 'MVP',
    window: 'Month 2',
    track: 'Memory & Docs',
    title: 'Bi-Temporal Memory & Layout-Aware Document Ingestion',
    deliverables: [
      'Hybrid HNSW vector + property graph schema with event-time & ingestion-time edges',
      'Layout-preserving PDF, Markdown, and spreadsheet parser with bounding-box coordinates',
      'Incremental AST/SCIP code indexer for multi-repository symbol navigation',
    ],
    exitGate: 'p99 recall < 90ms on 1M chunks; > 99% table structure parity on benchmark financial PDFs.',
    dependencies: ['MVP-01'],
  },
  {
    id: 'MVP-03',
    horizon: 'MVP',
    window: 'Month 3',
    track: 'Agents & Workflows',
    title: 'Sandboxed Coding Kernel & Deep Research Mode',
    deliverables: [
      'Ephemeral Firecracker microVM runner for isolated build, lint, and unit-test verification',
      'Recursive Deep Research tree generating cited briefs with raw passage links',
      'Single-tenant agent task runner with explicit step/token circuit breakers',
    ],
    exitGate: 'Zero unverified patches emitted; 100% of research claims linked to retrievable source spans.',
    dependencies: ['MVP-01', 'MVP-02'],
  },
  {
    id: 'MVP-04',
    horizon: 'MVP',
    window: 'Month 4',
    track: 'Security & Infra',
    title: 'Zero-Trust Capability Tokens & Design Partner Alpha',
    deliverables: [
      'Short-lived (60s) attenuated capability tokens replacing raw OAuth credentials',
      'Complete action audit log for every prompt, retrieval, and tool mutation',
      'Production onboarding of 5 engineering & research design partner teams',
    ],
    exitGate: 'Zero credential leaks in red-team pen test; > 60% weekly active retention across alpha cohorts.',
    dependencies: ['MVP-03'],
  },
  {
    id: 'ENT-01',
    horizon: 'Enterprise',
    window: 'Months 5–6',
    track: 'Security & Infra',
    title: 'Multi-Tenant RBAC/ABAC & VPC Sovereign Deployment',
    deliverables: [
      'Pre-ranking ACL pushdown inside vector & graph engines synced with Okta/Entra ID',
      'Terraform/Helm deployment bundles for AWS, GCP, and Azure private VPCs',
      'Per-tenant KMS envelope encryption and configurable PII/secret redaction proxy',
    ],
    exitGate: 'Zero cross-tenant data leakage verified by automated property tests; < 2-hour VPC install.',
    dependencies: ['MVP-04'],
  },
  {
    id: 'ENT-02',
    horizon: 'Enterprise',
    window: 'Months 7–8',
    track: 'Agents & Workflows',
    title: 'Durable Checkpointed DAGs & Human-in-the-Loop Policy Engine',
    deliverables: [
      'Temporal-backed event-sourced agent execution surviving node restarts & multi-day pauses',
      'Visual & YAML-as-code Workflow Studio bridging deterministic APIs with AI reasoning nodes',
      'Configurable approval gates for financial, production-code, and external communication actions',
    ],
    exitGate: '99.95% crash-recovery durability across 10,000 simulated long-running workflows.',
    dependencies: ['MVP-03', 'ENT-01'],
  },
  {
    id: 'ENT-03',
    horizon: 'Enterprise',
    window: 'Months 9–10',
    track: 'Memory & Docs',
    title: 'Enterprise Connector Mesh & Adversarial Claim Verifier',
    deliverables: [
      'Real-time CDC connectors for GitHub, Jira, Confluence, Google Drive, SharePoint, Slack, and Snowflake',
      'Adversarial NLI verification stage flagging contradictions across enterprise documents',
      'Memory Inspector & GDPR/Right-to-be-Forgotten tombstone propagation console',
    ],
    exitGate: 'Connector sync lag < 60s; adversarial verifier catches > 95% of synthetic citation drift.',
    dependencies: ['ENT-01'],
  },
  {
    id: 'ENT-04',
    horizon: 'Enterprise',
    window: 'Months 11–12',
    track: 'Core Kernel',
    title: 'SOC2 Type II, FinOps Quota Governance & GA Launch',
    deliverables: [
      'Immutable WORM forensic ledger streaming OpenTelemetry traces to Datadog/Splunk',
      'Department-level token budgets, chargeback reporting, and model-tier SLA routing',
      'SOC2 Type II & ISO-42001 readiness certification for regulated enterprise GA',
    ],
    exitGate: 'Full SOC2 Type II audit sign-off and 99.99% control-plane availability SLA.',
    dependencies: ['ENT-02', 'ENT-03'],
  },
  {
    id: 'FUT-01',
    horizon: 'Future',
    window: 'Months 13–16',
    track: 'Memory & Docs',
    title: 'Autonomous Procedural Skill Distillation',
    deliverables: [
      'Automatic clustering of recurring successful agent traces into deterministic parameterized skills',
      'Automated regression benchmark harness gating skill promotion to production',
      'Shared enterprise skill marketplace with versioned semantic contracts',
    ],
    exitGate: '80% reduction in inference cost and 4x speedup on distilled recurring workflows.',
    dependencies: ['ENT-02', 'ENT-04'],
  },
  {
    id: 'FUT-02',
    horizon: 'Future',
    window: 'Months 17–20',
    track: 'Core Kernel',
    title: 'Formal Verification & Proactive Background Daemons',
    deliverables: [
      'SMT-assisted invariant & property-test synthesis for mission-critical autonomous code PRs',
      'Continuous event-driven background daemons detecting SLA drift, CVE exposure, and contract risk',
      'Hybrid edge/local small-model speculative decoding paired with cloud frontier verifiers',
    ],
    exitGate: 'Zero severity-1 production regressions from autonomous PRs on formally guarded modules.',
    dependencies: ['FUT-01'],
  },
  {
    id: 'FUT-03',
    horizon: 'Future',
    window: 'Months 21–24+',
    track: 'Security & Infra',
    title: 'Federated Cross-Organization Agent Mesh',
    deliverables: [
      'Cryptographically attested agent-to-agent task negotiation across partner enterprises',
      'Zero-knowledge policy compliance proofs for regulated supply chain and financial workflows',
      'Self-healing multi-region active-active cognitive substrate',
    ],
    exitGate: 'Sub-second mutual attestation across federated enterprise tenants with bilateral audit receipts.',
    dependencies: ['FUT-02'],
  },
];

export const COMPETITIVE_MATRIX: CompetitiveRow[] = [
  {
    dimension: 'State & Memory Continuity',
    condorNexus: 'Bi-temporal Episodic, Semantic & Procedural Graph shared across all tools',
    frontierChat: 'Flat per-user conversation snippets; zero causal or structural graph',
    codingIde: 'Local workspace file index only; forgets organizational & doc history',
    agentFrameworks: 'DIY developer glue (Redis/Postgres); no native supersession or ACLs',
    enterpriseRag: 'Read-only static vector chunks; no episodic or procedural learning',
  },
  {
    dimension: 'Execution Verification',
    frontierChat: 'Probabilistic text generation; optional ephemeral Python sandbox',
    condorNexus: 'MicroVM build/test loops + NLI claim verification + schema contracts',
    codingIde: 'Manual developer review in local terminal; lacks autonomous DAG durability',
    agentFrameworks: 'Unbounded retry loops prone to silent partial failures',
    enterpriseRag: 'Search & summarize only; zero code or workflow execution kernel',
  },
  {
    dimension: 'Workflow Durability',
    condorNexus: 'Event-sourced checkpointing (pause/resume/replay) + HITL approval gates',
    frontierChat: 'Stateless request-response; times out on multi-hour enterprise tasks',
    codingIde: 'Synchronous interactive loop tied to open developer IDE session',
    agentFrameworks: 'In-memory Python/TS state lost on worker crash unless externally engineered',
    enterpriseRag: 'No multi-step stateful orchestration or external API mutation engine',
  },
  {
    dimension: 'Document & Code Unification',
    condorNexus: 'Single substrate linking PDF tables, contracts, ADRs, and multi-repo ASTs',
    frontierChat: 'Ad-hoc file uploads per thread with shallow context retention',
    codingIde: 'Strong on local code ASTs; blind to legal, financial, and compliance docs',
    agentFrameworks: 'Requires stitching third-party OCR, vector DBs, and code parsers manually',
    enterpriseRag: 'Good at document search; blind to live codebase call graphs & CI tests',
  },
  {
    dimension: 'Security & Governance',
    condorNexus: 'Pre-ranking ACL pushdown, 60s capability tokens, VPC data plane, WORM ledger',
    frontierChat: 'SaaS cloud perimeter; coarse org settings without deep ABAC pushdown',
    codingIde: 'Developer workstation security boundary; limited central CISO policy',
    agentFrameworks: 'Security left entirely to the implementing engineering team',
    enterpriseRag: 'ACL-aware retrieval, but lacks capability-scoped execution sandboxes',
  },
  {
    dimension: 'Model Economics',
    condorNexus: 'Policy-driven multi-model routing + procedural skill distillation (-80% cost)',
    frontierChat: 'Single-vendor lock-in with flat per-seat or opaque token pricing',
    codingIde: 'Margin-stacked IDE proxy tied to single-session completions',
    agentFrameworks: 'Unoptimized raw prompt loops leading to runaway token burn',
    enterpriseRag: 'Fixed embedding & LLM summarization cost with no workflow compilation',
  },
];

export const STRATEGIC_MOATS: StrategicMoat[] = [
  {
    index: '01',
    title: 'Compounding Institutional Memory Gravity',
    mechanism:
      'Every research brief, code review, incident postmortem, and approved workflow enriches a shared bi-temporal knowledge graph.',
    compoundingEffect:
      'Switching away from Condor Nexus means forfeiting years of structured, provenance-linked organizational cognition—not merely swapping an LLM API key.',
  },
  {
    index: '02',
    title: 'Deterministic-Probabilistic Verification Loop',
    mechanism:
      'Unverified model outputs are treated as untrusted proposals until validated by microVM compilers, NLI claim verifiers, and JSON Schema contracts.',
    compoundingEffect:
      'Unlocks high-consequence regulated workloads (finance, defense, healthcare, core infrastructure) where raw probabilistic chatbots are banned.',
  },
  {
    index: '03',
    title: 'Procedural Distillation Economics',
    mechanism:
      'Expensive frontier reasoning discovers solutions once; the OS compiles validated trajectories into deterministic low-cost playbooks.',
    compoundingEffect:
      'Enterprise unit economics improve continuously with usage—inverting the SaaS AI cost curve where scale normally erodes gross margins.',
  },
];
