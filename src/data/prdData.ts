import type {
  OrchestrationNode,
  PrdGoal,
  PrdRequirement,
  PrdSuccessMetric,
  PrdUserStory,
  SelfCorrectionStage,
  SelfCorrectionTrace,
  ToolExecutionStep,
  ToolRiskTier,
} from './prdTypes';

export const PRD_DOCUMENT_META = {
  documentId: 'PRD-CNX-2026-SA',
  stage: 'Series A Production Specification',
  owner: 'Office of the CTO & VP Product',
  targetRelease: 'Condor Nexus OS v1.0 (MVP -> Enterprise GA)',
};

export const PRD_PROBLEM_STATEMENT = {
  headline:
    'Enterprise AI adoption stalls between impressive single-turn demos and reliable production execution.',
  summary:
    'Modern knowledge-intensive enterprises deploy 5–12 disconnected AI tools—consumer chat interfaces, local IDE copilots, bespoke RAG pipelines, and brittle automation scripts. Each tool operates over an isolated context slice with no shared institutional memory, no empirical verification of generated outputs, and no unified security perimeter.',
  rootCauses: [
    {
      title: 'Context & Memory Fragmentation',
      detail:
        'Decisions made in research briefs, incident postmortems, and architecture docs are invisible to coding assistants and workflow engines, forcing repeated manual context assembly.',
    },
    {
      title: 'Probabilistic Hallucination in High-Consequence Flows',
      detail:
        'Unverified LLM outputs fail silently on multi-hop technical dependencies, financial table extraction, and cross-repository code refactors.',
    },
    {
      title: 'Fragile Agent Loops Without Durability',
      detail:
        'Standard while-loop agent frameworks lose execution state on worker crashes, lack idempotency keys, and burn unbounded tokens on cyclic tool failures.',
    },
    {
      title: 'Governance & Credential Exposure',
      detail:
        'Granting autonomous agents broad OAuth tokens or late-binding vector ACLs creates unacceptable lateral-movement and cross-tenant data leakage risks for CISOs.',
    },
  ],
};

export const PRD_GOALS: PrdGoal[] = [
  {
    id: 'G-01',
    objective: 'Unify 7 cognitive and execution capabilities over one bi-temporal memory & policy substrate.',
    targetMetric: '100% shared entity/provenance graph across Assistant, Research, Code, Docs, and Workflows',
    timeframe: 'MVP (Month 4)',
  },
  {
    id: 'G-02',
    objective: 'Eliminate unverified code and research outputs in production workflows.',
    targetMetric: '100% PR build/test verification in Firecracker sandboxes; >= 99% span-linked research claims',
    timeframe: 'MVP -> GA (Months 4–12)',
  },
  {
    id: 'G-03',
    objective: 'Achieve enterprise-grade multi-tenant security and zero-trust tool execution.',
    targetMetric: '0 cross-tenant retrieval leaks; 60s max TTL on capability tokens; SOC2 Type II readiness',
    timeframe: 'Enterprise GA (Month 12)',
  },
  {
    id: 'G-04',
    objective: 'Drive durable Series A product-led and enterprise expansion economics.',
    targetMetric: '>= 65% WAU/MAU on design partner cohorts; >= 55% gross margin via routing & skill distillation',
    timeframe: 'Series A Benchmark (Months 9–12)',
  },
];

export const PRD_NON_GOALS: string[] = [
  'Training proprietary frontier foundation models from scratch (Condor Nexus is model-agnostic and routes across frontier and sovereign open-weight models).',
  'Building a consumer B2C social chatbot or unverified general-purpose web wrapper.',
  'Replacing deterministic system-of-record databases (ERP, CRM, Git); Condor Nexus acts as the cognitive orchestration and verification layer above them.',
  'Unrestricted autonomous external mutations (financial transfers, production deploys) without explicit policy-configured human cryptographic approval.',
];

export const PRD_USER_STORIES: PrdUserStory[] = [
  {
    id: 'US-01',
    persona: 'Staff Software Engineer',
    priority: 'P0',
    story:
      'As a Staff Engineer, I want to delegate a multi-repo API migration to Condor Nexus so that it recalls prior architectural decisions, verifies every change inside an isolated microVM test suite, and opens linked PRs for my review.',
    acceptanceCriteria: [
      'Recalls relevant ADRs and service dependency edges from the Semantic Code Graph within 150ms.',
      'Executes full build, lint, and integration test suite inside an ephemeral Firecracker microVM prior to proposing any diff.',
      'Pauses at a Human-in-the-Loop approval gate before pushing branches or opening Pull Requests.',
    ],
  },
  {
    id: 'US-02',
    persona: 'M&A & Legal Research Lead',
    priority: 'P0',
    story:
      'As a Research Lead, I want to run Deep Research across 1,000+ heterogeneous PDFs and financial spreadsheets so that every synthesized risk assertion links directly to exact page bounding boxes and table cells.',
    acceptanceCriteria: [
      'Preserves multi-page table geometry and footnotes during Document Intelligence ingestion with >= 99% structural fidelity.',
      'Adversarial NLI verifier flags any synthesized statement lacking direct source entailment before brief finalization.',
      'Clicking any citation in the brief opens the exact source document page with highlighted coordinates.',
    ],
  },
  {
    id: 'US-03',
    persona: 'Operations & Automation Architect',
    priority: 'P0',
    story:
      'As an Operations Architect, I want to promote a validated autonomous agent run into a deterministic, scheduled DAG workflow so that recurring exceptions are handled with predictable cost and idempotency.',
    acceptanceCriteria: [
      'Exports an audited agent execution trace into a versioned YAML/Visual DAG definition in one action.',
      'Enforces strict JSON Schema validation between probabilistic reasoning nodes and downstream REST/SQL sinks.',
      'Supports crash-safe checkpoint replay and dead-letter queue routing on transient upstream API failures.',
    ],
  },
  {
    id: 'US-04',
    persona: 'CISO & Governance Lead',
    priority: 'P0',
    story:
      'As a CISO, I want every AI retrieval and API tool call constrained by pre-ranking ACLs and short-lived scoped tokens so that agents can never leak unauthorized documents or hold persistent credentials.',
    acceptanceCriteria: [
      'Vector and graph retrieval filters evaluate Okta/Entra group ACLs prior to similarity scoring.',
      'Tool execution receives attenuated JWT/Macaroon tokens valid for <= 60 seconds and restricted to specific resource IDs.',
      'Every prompt, retrieved document hash, and tool mutation streams to SIEM in immutable WORM format.',
    ],
  },
  {
    id: 'US-05',
    persona: 'Executive CTO / VP Engineering',
    priority: 'P1',
    story:
      'As a CTO, I want department-level visibility into token spend, workflow completion durability, and automated verification pass rates so that I can enforce FinOps budgets and quantify ROI.',
    acceptanceCriteria: [
      'Attributes inference, sandbox compute, and storage costs per team, workflow, and model tier in real time.',
      'Enforces hard per-run and monthly department budget caps with automatic graceful model-tier fallback.',
    ],
  },
];

export const PRD_REQUIREMENTS: PrdRequirement[] = [
  // Functional Requirements
  {
    id: 'FR-01',
    category: 'Functional',
    priority: 'P0',
    subsystem: 'AI Assistant & Context Compiler',
    title: 'Unified Session Shell & Intent Routing',
    specification:
      'System must expose a unified session protocol across Web Workspace, CLI daemon, and IDE LSP that classifies user queries into instant grounded Q&A, Deep Research trees, Coding Sandbox tasks, or Durable Workflow triggers.',
    verificationMethod: 'Integration test suite verifying state continuity across CLI-to-Web session handoff.',
  },
  {
    id: 'FR-02',
    category: 'Functional',
    priority: 'P0',
    subsystem: 'Long-Term Memory Platform',
    title: 'Bi-Temporal Tri-Partite Memory Graph',
    specification:
      'System must persist Episodic events, Semantic entity-relation triples, and Procedural playbooks with explicit valid_from/valid_to and ingested_at timestamps, automatically marking superseded specifications.',
    verificationMethod: 'Point-in-time temporal query tests asserting historical state reconstruction accuracy.',
  },
  {
    id: 'FR-03',
    category: 'Functional',
    priority: 'P0',
    subsystem: 'Document Intelligence Mesh',
    title: 'Layout-Aware Multimodal Ingestion & Grounding',
    specification:
      'Ingestion pipeline must parse PDFs, DOCX, XLSX, and Markdown preserving nested tables, headings, and bounding-box coordinates (page, x, y, w, h) for every indexed chunk.',
    verificationMethod: 'Benchmark evaluation on DocVQA & custom financial table extraction suite (>= 99% cell parity).',
  },
  {
    id: 'FR-04',
    category: 'Functional',
    priority: 'P0',
    subsystem: 'Autonomous Coding Kernel',
    title: 'Ephemeral MicroVM Build-Test Verification',
    specification:
      'Every autonomous code modification must execute inside an isolated Firecracker/gVisor microVM with copy-on-write repository mount, running compiler, linter, and unit tests before emitting a PR.',
    verificationMethod: 'Automated harness confirming 0 unverified patches pass the PR gate.',
  },
  {
    id: 'FR-05',
    category: 'Functional',
    priority: 'P0',
    subsystem: 'Deep Research Engine',
    title: 'Recursive Claim-Verified Brief Synthesis',
    specification:
      'Deep Research mode must decompose complex queries into a multi-hop search DAG across internal memory, code graphs, and approved web sources, linking every factual claim to immutable passage IDs.',
    verificationMethod: 'Automated citation coverage audit requiring 100% of numeric and factual claims to carry valid span refs.',
  },
  {
    id: 'FR-06',
    category: 'Functional',
    priority: 'P1',
    subsystem: 'Workflow Automation Platform',
    title: 'Trace-to-DAG Promotion & Idempotent Execution',
    specification:
      'Users must be able to convert any completed agent run into a versioned Hybrid DAG supporting cron/webhook triggers, schema-validated edges, and idempotency keys.',
    verificationMethod: 'Replay tests injecting duplicate webhook events and verifying exactly-once external side effects.',
  },

  // Non-Functional Requirements
  {
    id: 'NFR-01',
    category: 'Non-Functional',
    priority: 'P0',
    subsystem: 'Core Control Plane',
    title: 'Control Plane Availability & Checkpoint Durability',
    specification:
      'Core API gateway and durable workflow orchestrator must maintain >= 99.95% monthly uptime (99.99% Enterprise GA) with zero state loss on single-node worker termination.',
    verificationMethod: 'Chaos fault-injection tests killing active agent pods mid-execution and verifying clean resume.',
  },
  {
    id: 'NFR-02',
    category: 'Non-Functional',
    priority: 'P0',
    subsystem: 'Inference & Recall Path',
    title: 'Interactive Latency Budgets',
    specification:
      'Interactive Assistant Time-to-First-Token (TTFT) <= 350ms p95; hybrid memory recall <= 90ms p99; ephemeral coding microVM cold boot <= 8s p95.',
    verificationMethod: 'Continuous synthetic load probes measured via OpenTelemetry histograms.',
  },
  {
    id: 'NFR-03',
    category: 'Non-Functional',
    priority: 'P1',
    subsystem: 'Observability',
    title: 'End-to-End Distributed Tracing & Cost Attribution',
    specification:
      'Every agent step, memory query, sandbox execution, and LLM call must emit correlated W3C TraceContext spans with token counts and USD cost metadata.',
    verificationMethod: 'Trace completeness audit verifying zero orphaned sub-agent spans.',
  },

  // UX Requirements
  {
    id: 'UX-01',
    category: 'UX',
    priority: 'P0',
    subsystem: 'Provenance & Trust UI',
    title: 'Inline Side-by-Side Source Grounding',
    specification:
      'Every synthesized research claim, extracted contract clause, or code symbol reference must render as an interactive citation opening a side-by-side preview scrolled to the exact bounding box or AST line.',
    verificationMethod: 'Playwright end-to-end UI verification across PDF and code citation drawers.',
  },
  {
    id: 'UX-02',
    category: 'UX',
    priority: 'P0',
    subsystem: 'Human-in-the-Loop Console',
    title: 'Diff & Side-Effect Preview Before Approval',
    specification:
      'Whenever an agent pauses at an approval gate, the UI must display the exact payload, affected resources, reversibility classification, and estimated blast radius with one-click Approve, Edit, or Reject actions.',
    verificationMethod: 'Usability & accessibility audit confirming WCAG AA contrast and keyboard-only approval flow.',
  },
  {
    id: 'UX-03',
    category: 'UX',
    priority: 'P1',
    subsystem: 'Workspace Ergonomics',
    title: 'Live Execution Step Inspector & Resumability',
    specification:
      'Long-running agent and research tasks (> 5s) must stream live step state, elapsed latency, and budget consumption without blocking concurrent workspace navigation.',
    verificationMethod: 'Browser verification of concurrent multi-tab background run state.',
  },

  // Security Requirements
  {
    id: 'SEC-01',
    category: 'Security',
    priority: 'P0',
    subsystem: 'Memory & Retrieval Engine',
    title: 'Pre-Ranking ACL Pushdown & Tenant Isolation',
    specification:
      'All vector and graph queries must enforce tenant ID and Okta/Entra RBAC/ABAC predicates inside the storage index filter prior to top-k ranking, backed by per-tenant KMS envelope encryption.',
    verificationMethod: 'Automated cross-tenant negative retrieval suite attempting unauthorized inference extraction.',
  },
  {
    id: 'SEC-02',
    category: 'Security',
    priority: 'P0',
    subsystem: 'Tool Execution Broker',
    title: 'Short-Lived Attenuated Capability Tokens',
    specification:
      'Autonomous agents must never access raw OAuth refresh tokens or API keys; the Capability Broker must mint task-scoped tokens (<= 60s TTL) bound to exact HTTP verbs, endpoints, and parameter constraints.',
    verificationMethod: 'Security unit & penetration tests validating token rejection on out-of-scope URLs or expired TTLs.',
  },
  {
    id: 'SEC-03',
    category: 'Security',
    priority: 'P0',
    subsystem: 'Sandbox & Network Layer',
    title: 'Zero-Egress MicroVM Isolation & SSRF Guard',
    specification:
      'Code execution sandboxes must run without public internet egress by default, blocking RFC1918/link-local metadata IPs (169.254.169.254) and permitting only allowlisted package registries via inspected proxy.',
    verificationMethod: 'Red-team SSRF and container-escape verification suite on every kernel release.',
  },
  {
    id: 'SEC-04',
    category: 'Security',
    priority: 'P1',
    subsystem: 'Compliance & Audit',
    title: 'Immutable WORM Forensic Ledger & PII Redaction',
    specification:
      'Pre-inference proxy must mask secrets/PII per tenant policy before third-party model calls, while writing tamper-evident audit records to append-only WORM storage.',
    verificationMethod: 'DLP regex/NER test suite + WORM retention immutability check.',
  },

  // Scalability Requirements
  {
    id: 'SCL-01',
    category: 'Scalability',
    priority: 'P0',
    subsystem: 'Memory & Document Mesh',
    title: 'Sharded Multi-Million Vector & Graph Scale',
    specification:
      'Storage tier must scale horizontally to >= 100M indexed document/code chunks and >= 500M graph edges per enterprise cluster without breaching p99 < 90ms recall SLA.',
    verificationMethod: 'Scale benchmark with 100M synthetic embeddings under concurrent 500 QPS load.',
  },
  {
    id: 'SCL-02',
    category: 'Scalability',
    priority: 'P0',
    subsystem: 'Agent & Sandbox Fleet',
    title: 'Elastic MicroVM Pool & Backpressure Queuing',
    specification:
      'Execution plane must auto-scale from 0 to 1,000+ concurrent Firecracker sandboxes using warm snapshot pools, enforcing per-tenant concurrency quotas and Kafka/NATS backpressure.',
    verificationMethod: 'Burst load test spawning 500 parallel repo test sandboxes within 20 seconds.',
  },
  {
    id: 'SCL-03',
    category: 'Scalability',
    priority: 'P1',
    subsystem: 'Hybrid Control/Data Plane',
    title: 'Stateless Control Plane & Multi-Region VPC Data Planes',
    specification:
      'Control plane services must be horizontally stateless behind L7 load balancers while tenant data planes deploy regionally inside customer AWS/GCP/Azure VPCs for data residency.',
    verificationMethod: 'Multi-region failover drill verifying < 60s RTO and zero cross-region data drift.',
  },

  // AI Requirements
  {
    id: 'AI-01',
    category: 'AI',
    priority: 'P0',
    subsystem: 'Model Gateway & Router',
    title: 'Multi-Model Capability & Cost Routing',
    specification:
      'Router must dynamically dispatch subtasks across frontier reasoning models (planning/synthesis), fast low-latency models (classification/extraction), and sovereign VPC models based on data sensitivity and latency budgets.',
    verificationMethod: 'Routing accuracy & fallback failover tests across simulated provider rate-limit errors.',
  },
  {
    id: 'AI-02',
    category: 'AI',
    priority: 'P0',
    subsystem: 'Verification & Quality',
    title: 'Adversarial NLI Claim Entailment & Schema Contracts',
    specification:
      'All research briefs must pass an independent NLI entailment check against retrieved spans; all agent tool calls must pass strict JSON Schema validation with bounded auto-repair.',
    verificationMethod: 'Golden eval harness measuring hallucination rate (< 1.5% ungrounded rate target).',
  },
  {
    id: 'AI-03',
    category: 'AI',
    priority: 'P0',
    subsystem: 'Evaluation & Regression',
    title: 'Continuous Golden Eval Gate (CI for Prompts & Agents)',
    specification:
      'No prompt template, routing policy, or memory ranking change may promote to production without passing deterministic regression benchmarks across coding, research, and safety refusal suites.',
    verificationMethod: 'Automated CI eval pipeline blocking deploys on > 1% pass-rate regression.',
  },
  {
    id: 'AI-04',
    category: 'AI',
    priority: 'P2',
    subsystem: 'Procedural Memory',
    title: 'Autonomous Trajectory Distillation into Deterministic Skills',
    specification:
      'Recurring verified agent trajectories (>= 5 successful runs on similar schemas) must be eligible for compilation into parameterized workflows that bypass expensive frontier planning calls.',
    verificationMethod: 'A/B equivalence eval verifying >= 98% output parity at <= 20% token cost.',
  },
];

export const PRD_SUCCESS_METRICS: PrdSuccessMetric[] = [
  {
    category: 'North Star',
    metric: 'Verified Autonomous Tasks Completed / Week',
    baseline: '0 (Manual fragmented tools)',
    seriesATarget: '>= 25,000 verified runs / week across design partners',
    telemetrySource: 'Durable Execution Ledger (WORM)',
  },
  {
    category: 'Engagement',
    metric: 'Weekly-to-Monthly Active Ratio (WAU / MAU)',
    baseline: '28% industry chat benchmark',
    seriesATarget: '>= 65% among onboarded engineering & research seats',
    telemetrySource: 'Session Gateway Telemetry',
  },
  {
    category: 'Trust & Quality',
    metric: 'Verified Coding PR First-Pass Acceptance Rate',
    baseline: '~22% raw copilot suggestion merge rate',
    seriesATarget: '>= 68% merged without manual logic rewrites',
    telemetrySource: 'GitHub/GitLab Webhook + Sandbox Harness',
  },
  {
    category: 'Trust & Quality',
    metric: 'Research Claim Grounding Precision',
    baseline: '~82% unverified LLM synthesis',
    seriesATarget: '>= 99.0% span-verified factual assertions',
    telemetrySource: 'Adversarial NLI Verifier Logs',
  },
  {
    category: 'Reliability',
    metric: 'Long-Running Agent Crash-Recovery Durability',
    baseline: 'Single-process failure loses state',
    seriesATarget: '>= 99.95% workflow completion across node restarts',
    telemetrySource: 'Temporal Workflow Engine Metrics',
  },
  {
    category: 'Unit Economics',
    metric: 'Blended Gross Margin After Inference & Sandbox Compute',
    baseline: '~35% naive frontier-only agent wrapper',
    seriesATarget: '>= 58% via multi-tier routing & semantic cache',
    telemetrySource: 'FinOps Token & Compute Attribution Ledger',
  },
];

// Google DeepMind CTO Technical Architecture Data for the Autonomous Agent System
export const ORCHESTRATION_NODES: OrchestrationNode[] = [
  {
    id: 'supervisor',
    code: 'ORC-01',
    name: 'Hierarchical Supervisor & Planner',
    layer: 'Control Plane',
    responsibility:
      'Decomposes user objectives into a typed Directed Acyclic Graph (DAG) of sub-goals, assigns bounded token/time budgets, and arbitrates cross-agent conflicts.',
    stateContract: 'Immutable PlanSpec JSON + monotonic step sequence IDs persisted prior to worker dispatch.',
    concurrencyModel: 'Single-writer per root task ID backed by optimistic concurrency locks in the durable event log.',
    failureBoundary: 'Re-plans only on explicit worker escalation; capped at max 3 macro-replan cycles per objective.',
  },
  {
    id: 'temporal-runtime',
    code: 'ORC-02',
    name: 'Event-Sourced Durable Execution Engine',
    layer: 'Durability Substrate',
    responsibility:
      'Persists every LLM decision, tool invocation request, sandbox exit code, and human approval signal as an append-only event stream enabling deterministic replay and multi-day pauses.',
    stateContract: 'Idempotency-keyed Activity Results; deterministic workflow history replay.',
    concurrencyModel: 'Horizontally sharded Temporal worker pools partitioned by tenant_id and priority queue.',
    failureBoundary: 'Automatic exponential backoff on transient 429/503 errors; dead-letter quarantine on schema violation.',
  },
  {
    id: 'specialist-pool',
    code: 'ORC-03',
    name: 'Typed Specialist Agent Pool',
    layer: 'Cognitive Workers',
    responsibility:
      'Isolated stateless worker roles—Researcher, Code Architect, Document Extractor, and Adversarial Verifier—each constrained to minimal role-specific prompts and tool manifests.',
    stateContract: 'Stateless execution receiving narrowed ContextSlices and returning schema-enforced ArtifactDiffs.',
    concurrencyModel: 'Parallel fan-out across independent DAG branches (e.g., scanning 10 microservices concurrently).',
    failureBoundary: 'Role isolation prevents prompt injection in a Document worker from invoking Coding shell tools.',
  },
  {
    id: 'memory-scratchpad',
    code: 'ORC-04',
    name: 'Shared Bi-Temporal Scratchpad & Memory Bus',
    layer: 'State & Provenance',
    responsibility:
      'Provides an active working-memory namespace per task linked directly to the enterprise Bi-Temporal Knowledge Graph so intermediate artifacts carry full ACL and source lineage.',
    stateContract: 'CAS (Content-Addressable Storage) artifact hashes + typed provenance pointers.',
    concurrencyModel: 'MVCC snapshot isolation ensuring parallel workers read consistent repository/doc revisions.',
    failureBoundary: 'Unverified worker hypotheses stay quarantined in task scratchpad; only verified outputs commit to global memory.',
  },
  {
    id: 'capability-broker',
    code: 'ORC-05',
    name: 'Zero-Trust Capability & Policy Broker',
    layer: 'Security Perimeter',
    responsibility:
      'Intercepts every external API and sandbox call, evaluates OPA/Cedar policies, mints 60s attenuated Macaroon tokens, and halts execution for cryptographic HITL sign-off on Tier-2 mutations.',
    stateContract: 'Signed CapabilityGrant + WORM AuditRecord written synchronously before external network egress.',
    concurrencyModel: 'Stateless sidecar/gateway mesh deployed with sub-5ms policy evaluation cache.',
    failureBoundary: 'Fail-closed default: any policy ambiguity, missing idempotency key, or expired grant immediately aborts tool call.',
  },
];

export const SELF_CORRECTION_STAGES: SelfCorrectionStage[] = [
  {
    step: '01',
    name: 'Structured Proposal Generation',
    actor: 'Specialist Worker (Coder / Researcher / Planner)',
    mechanism:
      'Generates a candidate artifact (code diff, SQL query, cited brief, or tool call JSON) constrained by grammar/JSON-Schema decoding.',
    exitCondition: 'Candidate artifact serialized with declared assumptions and expected postconditions.',
  },
  {
    step: '02',
    name: 'Empirical Critic & Deterministic Oracle',
    actor: 'Firecracker Sandbox / NLI Verifier / AST Linter',
    mechanism:
      'Evaluates the proposal against ground-truth deterministic oracles—never relying solely on LLM self-critique ("LLM-as-judge" alone is banned for code/schemas).',
    exitCondition: 'Returns binary Pass or structured FailureDiagnostic (compiler stderr, failing assertion, or unentailed claim span).',
  },
  {
    step: '03',
    name: 'Causal Root-Cause Attribution',
    actor: 'Diagnostic Analyzer',
    mechanism:
      'Classifies failure into Syntax/Schema Drift, Missing Context, Logic/Invariant Bug, or Permission/Environment Block—preventing blind retry loops.',
    exitCondition: 'Produces targeted minimal repair directive or triggers fresh memory/code-graph lookup.',
  },
  {
    step: '04',
    name: 'Bounded Targeted Refinement',
    actor: 'Specialist Worker (Repair Mode)',
    mechanism:
      'Patches only the failing slice using the structured oracle diff and updated context, incrementing the per-node retry counter and checking semantic-cycle hashes.',
    exitCondition: 'Loop terminates immediately if identical error hash repeats twice (anti-thrash circuit breaker).',
  },
  {
    step: '05',
    name: 'Confidence Gate & HITL Escalation',
    actor: 'Supervisor & Policy Gateway',
    mechanism:
      'Promotes verified artifacts downstream; if max_iterations (default 3) or budget ceiling is reached without convergence, suspends durable state and escalates diagnostic bundle to human owner.',
    exitCondition: 'Zero unverified artifacts silently promoted; full diagnostic trace preserved for human resolution.',
  },
];

export const SELF_CORRECTION_TRACES: SelfCorrectionTrace[] = [
  {
    id: 'code-sandbox-fix',
    shortTitle: 'MicroVM Test Failure',
    title: 'Autonomous Patch Fails Integration Test in MicroVM',
    triggerFailure: 'Billing service refactor breaks idempotent invoice retry contract in integration suite.',
    oracleSignal:
      'Firecracker exit code 1: AssertionError in test_duplicate_webhook_idempotency (expected 200 cached receipt, got 409 Conflict).',
    diagnosticAttribution:
      'Logic Bug: New handler bypassed the distributed Redis idempotency lock key during middleware extraction.',
    correctiveAction:
      'Queries Semantic Code Graph for original lock key format, restores IdempotencyGuard middleware, and re-runs targeted + full suite inside Firecracker.',
    convergenceResult: 'Passed 142/142 unit & integration tests, 0 lint warnings; promoted to PR approval gate.',
    iterationsUsed: '2 / 3 max iterations (11.4s total)',
  },
  {
    id: 'nli-claim-repair',
    shortTitle: 'NLI Claim Contradiction',
    title: 'Deep Research Synthesis Flags Unsupported Numeric Extrapolation',
    triggerFailure: 'Draft M&A diligence memo states target net dollar retention (NDR) improved to 124% in FY2025.',
    oracleSignal:
      'Adversarial NLI Verifier score 0.18 (Contradiction): Cohort table p.42 row 7 reports gross retention 94% and expansion 18% -> net 112%, not 124%.',
    diagnosticAttribution:
      'Extrapolation Drift: Worker conflated Q4 enterprise-only cohort figure with full-year blended NDR.',
    correctiveAction:
      'Re-queries Document Intelligence table cell (p.42, B7:D7), rewrites claim with explicit cohort split (112% blended vs. 124% enterprise segment), and attaches dual bounding-box citations.',
    convergenceResult: 'NLI entailment score 0.98 across all 18 numeric assertions; brief published.',
    iterationsUsed: '1 / 3 max iterations (3.8s total)',
  },
  {
    id: 'schema-contract-repair',
    shortTitle: 'ERP Schema Mismatch',
    title: 'Workflow Tool Call Violates Downstream ERP Schema',
    triggerFailure: 'Agent attempts to emit purchase-order sync payload with unnormalized currency string "$14,200 USD".',
    oracleSignal:
      'JSON Schema Validator error at $.amount_cents: expected integer >= 0; $.currency: expected ISO-4217 3-letter enum.',
    diagnosticAttribution:
      'Schema Drift: Upstream PDF invoice parser passed raw display string instead of canonical minor-unit integer.',
    correctiveAction:
      'Deterministic normalizer transforms "$14,200 USD" -> { amount_cents: 1420000, currency: "USD" } and validates against target OpenAPI spec.',
    convergenceResult: 'Schema validation passed; idempotent Tier-1 draft payload queued for finance review.',
    iterationsUsed: '1 / 3 max iterations (210ms total)',
  },
];

export const TOOL_EXECUTION_PIPELINE: ToolExecutionStep[] = [
  {
    step: '01',
    component: 'Tool Manifest & Schema Validator',
    operation: 'Validates agent-generated tool call arguments against strict JSON Schema / OpenAPI contract.',
    securityControl: 'Rejects unknown fields, prototype-pollution keys, and unescaped injection payloads.',
    latencyOverhead: '< 2ms',
  },
  {
    step: '02',
    component: 'OPA / Cedar Policy Engine',
    operation: 'Evaluates user RBAC/ABAC identity, tenant boundaries, resource ownership, and side-effect risk tier.',
    securityControl: 'Enforces parameter-level predicates (e.g., repo_org == "acme-corp", amount_usd <= 5000).',
    latencyOverhead: '< 4ms',
  },
  {
    step: '03',
    component: 'Zero-Trust Capability Broker',
    operation: 'Exchanges policy decision for a single-use or short-TTL (<= 60s) attenuated Macaroon/JWT credential.',
    securityControl: 'Agents never possess raw OAuth refresh tokens or long-lived service API keys.',
    latencyOverhead: '< 6ms',
  },
  {
    step: '04',
    component: 'Egress Proxy & SSRF Firewall',
    operation: 'Routes outbound tool HTTP/API calls through an authenticating reverse proxy injecting real credentials at the edge.',
    securityControl: 'DNS rebinding protection, RFC1918/cloud-metadata blocklist, domain allowlist.',
    latencyOverhead: '< 8ms',
  },
  {
    step: '05',
    component: 'Idempotency & WORM Audit Commit',
    operation: 'Executes request with deterministic Idempotency-Key and commits full request/response hash to immutable WORM ledger.',
    securityControl: 'Prevents duplicate mutations on retry; guarantees 100% forensic non-repudiation.',
    latencyOverhead: 'Async stream (< 3ms sync)',
  },
];

export const TOOL_RISK_TIERS: ToolRiskTier[] = [
  {
    tier: 'Tier 0',
    classification: 'Read-Only & Pure Compute',
    examples: 'Semantic graph query, SQL SELECT on read-replica, codebase AST search, Firecracker unit test run',
    tokenScope: 'Read-only attenuated token (60s TTL) + pre-ranking ACL filter',
    approvalPolicy: 'Autonomous execution within per-run token & QPS rate limits',
    auditRequirement: 'Span logged with queried resource IDs and row/chunk counts',
  },
  {
    tier: 'Tier 1',
    classification: 'Reversible & Draft Mutations',
    examples: 'Create draft Jira issue, open staging git branch/PR, post internal Slack summary, write to task scratchpad',
    tokenScope: 'Single-resource write scope (e.g., branches: refs/heads/condor/* only)',
    approvalPolicy: 'Policy-configurable: autonomous in staging or batched review digest',
    auditRequirement: 'Full payload diff + causal parent agent step recorded in WORM ledger',
  },
  {
    tier: 'Tier 2',
    classification: 'Irreversible & High-Impact External Mutations',
    examples: 'Merge to main & deploy prod, execute SQL WRITE/DELETE, send external customer email, transfer funds',
    tokenScope: 'Zero ambient authority; token minted ONLY after signed human approval event',
    approvalPolicy: 'Mandatory cryptographic Human-in-the-Loop (HITL) sign-off with diff preview',
    auditRequirement: 'Dual-signed WORM record (Agent Trace Hash + Approver OIDC/WebAuthn signature)',
  },
];
