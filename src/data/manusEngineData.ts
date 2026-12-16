import type {
  ExecutionSubsystemSpec,
  FailureRecoveryFlowSpec,
  FastApiEndpointSpec,
  HumanApprovalPolicySpec,
  LangGraphEdgeSpec,
  ManusDbTableSpec,
  StateMachineStateSpec,
  TaskLifecycleStageSpec,
} from './manusEngineTypes';

export const MANUS_ENGINE_META = {
  title: 'Autonomous Task & Execution Kernel (Manus-Class Architecture)',
  summary:
    'Durable, self-healing autonomous execution architecture capable of strategic plan synthesis, recursive DAG decomposition, sandboxed multi-tool execution, deterministic result verification, human-in-the-loop capability gating, automated failure recovery, and bi-temporal memory updates.',
  stack:
    'FastAPI · LangGraph StateGraph · Celery + Redis Streams · Firecracker MicroVM · PostgreSQL 16 + pgvector · WebSocket/SSE',
};

export const MANUS_FSM_STATES: StateMachineStateSpec[] = [
  {
    id: 'CREATED',
    phaseLabel: '01. Admission',
    description: 'Task envelope persisted with tenant capability ceiling, cost budget, and idempotency key.',
    entryInvariant: 'Authenticated tenant_id + valid budget_tokens > 0 + unique idempotency_key',
    allowedNextStates: ['PLANNING', 'FAILED_HALTED'],
    checkpointPolicy: 'Synchronous PostgreSQL commit before enqueueing to P0/P1 Redis Stream',
    timeoutSla: '500ms admission',
  },
  {
    id: 'PLANNING',
    phaseLabel: '02. Create Plan',
    description: 'Synthesizes high-level execution strategy anchored in retrieved user, project, and procedural memories.',
    entryInvariant: 'Relevant memory context hydrated from pgvector + Redis L1',
    allowedNextStates: ['DECOMPOSING', 'RECOVERING', 'FAILED_HALTED'],
    checkpointPolicy: 'LangGraph Checkpoint #1 (plan_draft + memory_snapshot_ids)',
    timeoutSla: '12s planning budget',
  },
  {
    id: 'DECOMPOSING',
    phaseLabel: '03. Decompose Plan',
    description: 'Breaks strategic plan into a topological DAG of atomic subtasks with explicit pre/post-conditions.',
    entryInvariant: 'Zero cyclic dependencies; every leaf subtask maps to an allowlisted tool',
    allowedNextStates: ['EXECUTING', 'AWAITING_APPROVAL', 'FAILED_HALTED'],
    checkpointPolicy: 'Persists plan_steps rows with dependency adjacency list and risk tier',
    timeoutSla: '8s decomposition budget',
  },
  {
    id: 'EXECUTING',
    phaseLabel: '04. Execute Tasks',
    description: 'Dispatches ready subtasks to Firecracker microVMs, Playwright browser workers, or Zero-Trust API brokers.',
    entryInvariant: 'Parent dependencies COMPLETED & scoped 60s capability Macaroon valid',
    allowedNextStates: ['VERIFYING', 'AWAITING_APPROVAL', 'RECOVERING'],
    checkpointPolicy: 'Streams live stdout/DOM telemetry over WSS; snapshots tool_run artifacts',
    timeoutSla: '120s per leaf task (hard cgroup kill)',
  },
  {
    id: 'AWAITING_APPROVAL',
    phaseLabel: '05. Human Gate',
    description: 'Suspends LangGraph thread via interrupt() before executing L2/L3 external or destructive side effects.',
    entryInvariant: 'Side-effect diff preview generated + approval request signed',
    allowedNextStates: ['EXECUTING', 'RECOVERING', 'FAILED_HALTED'],
    checkpointPolicy: 'Thread serialized to PostgreSQL; zero worker slot held while paused',
    timeoutSla: '24h approval TTL (escalation at 15m)',
  },
  {
    id: 'VERIFYING',
    phaseLabel: '06. Verify Results',
    description: 'Evaluates task output against deterministic oracles (unit tests, exit codes, JSON schemas, NLI entailment).',
    entryInvariant: 'Artifact SHA-256 checksum recorded; oracle suite executed',
    allowedNextStates: ['EXECUTING', 'MEMORY_SYNC', 'RECOVERING'],
    checkpointPolicy: 'Stores VerificationVerdict (PASS | ASSERTION_FAIL | DRIFT_DETECTED)',
    timeoutSla: '30s verification budget',
  },
  {
    id: 'RECOVERING',
    phaseLabel: '07. Recover Failures',
    description: 'Diagnoses root cause, rewinds state if needed, injects corrective constraints, or retries with exponential backoff.',
    entryInvariant: 'retry_count < max_retries AND error_signature != repeated_loop_hash',
    allowedNextStates: ['EXECUTING', 'DECOMPOSING', 'AWAITING_APPROVAL', 'FAILED_HALTED'],
    checkpointPolicy: 'Appends recovery_events audit row with causal attribution',
    timeoutSla: '15s diagnostic repair window',
  },
  {
    id: 'MEMORY_SYNC',
    phaseLabel: '08. Update Memory',
    description: 'Consolidates verified outcomes, code patches, and failure lessons into bi-temporal pgvector + Redis memory.',
    entryInvariant: 'All DAG stages COMPLETED & artifact lineage verified',
    allowedNextStates: ['COMPLETED', 'FAILED_HALTED'],
    checkpointPolicy: 'Transactional outbox write to memories table + async HNSW indexing',
    timeoutSla: '3s consolidation SLA',
  },
  {
    id: 'COMPLETED',
    phaseLabel: 'Terminal · Success',
    description: 'Immutable final state; emits final cited deliverables, PR diffs, and signed audit ledger.',
    entryInvariant: 'Memory committed & zero pending approvals',
    allowedNextStates: [],
    checkpointPolicy: 'Archived to cold Parquet after 30 days',
    timeoutSla: 'Terminal',
  },
  {
    id: 'FAILED_HALTED',
    phaseLabel: 'Terminal · Halted',
    description: 'Bounded circuit breaker engaged after exhausting repair budget or user denial; preserves diagnostic trace.',
    entryInvariant: 'Halt reason logged + partial side effects rolled back',
    allowedNextStates: [],
    checkpointPolicy: 'WORM audit preserved for forensic review',
    timeoutSla: 'Terminal',
  },
];

export const EXECUTION_SUBSYSTEMS: ExecutionSubsystemSpec[] = [
  {
    code: 'SUB-01',
    name: 'Strategic Planner & Memory Hydrator',
    role: 'Creates initial multi-stage execution blueprints grounded in past episodic runs and project ADRs.',
    runtimeStack: 'FastAPI Orchestrator · Gemini Structured Output · pgvector HNSW',
    inputArtifacts: ['UserObjective', 'TenantCapabilityCeiling', 'TopK_Memories'],
    outputArtifacts: ['ExecutionPlan (v1)', 'SuccessCriteriaInvariants[]'],
    guardrails: [
      'Rejects underspecified destructive goals until scope constraints are resolved.',
      'Caps initial token and dollar spend budget before dispatching workers.',
    ],
  },
  {
    code: 'SUB-02',
    name: 'Recursive DAG Decomposer',
    role: 'Compiles monolithic plans into acyclic dependency graphs of typed leaf tasks with parallel fan-out.',
    runtimeStack: 'LangGraph Planner Node · NetworkX Topological Validator',
    inputArtifacts: ['ExecutionPlan', 'ToolRegistryManifest'],
    outputArtifacts: ['PlanStepDAG[]', 'RiskClassificationPerStep'],
    guardrails: [
      'Enforces max DAG depth <= 6 and max fan-out <= 12 concurrent leaf tasks.',
      'Statically verifies every step against registered FastAPI/MCP tool schemas.',
    ],
  },
  {
    code: 'SUB-03',
    name: 'Sandboxed Task Execution Fleet',
    role: 'Executes code, shell commands, headless browser automation, and API calls in ephemeral isolation.',
    runtimeStack: 'Celery 5.4 · Firecracker MicroVM v1.8 · Playwright Stealth · Zero-Trust Broker',
    inputArtifacts: ['PlanStep', 'AttenuatedMacaroonToken (60s)'],
    outputArtifacts: ['ExecutionArtifact', 'StdoutStderrTrace', 'ExitCode'],
    guardrails: [
      'Zero ambient credentials inside microVMs; API tokens injected at egress proxy.',
      'Default-deny egress except allowlisted artifact registries and approved endpoints.',
    ],
  },
  {
    code: 'SUB-04',
    name: 'Empirical Result Verifier & Critic',
    role: 'Prevents silent hallucinations by running compilers, test suites, HTTP assertions, and schema checks.',
    runtimeStack: 'Sandbox Test Harness · DeBERTa NLI · Pydantic / JSON Schema Validator',
    inputArtifacts: ['ExecutionArtifact', 'AcceptanceCriteria'],
    outputArtifacts: ['VerificationVerdict', 'StructuredDiagnosticDiff'],
    guardrails: [
      'Requires deterministic machine proof for code/API tasks before state advances.',
      'Computes SHA-256 error signatures to catch identical retry loops immediately.',
    ],
  },
  {
    code: 'SUB-05',
    name: 'Failure Recovery & Time-Travel Coordinator',
    role: 'Repairs failed steps via causal reflection, alternate tool routing, or LangGraph checkpoint rollback.',
    runtimeStack: 'LangGraph PostgresSaver · Dead-Letter Stream · Reflection Agent',
    inputArtifacts: ['VerificationVerdict (FAIL)', 'PriorCheckpointState'],
    outputArtifacts: ['RecoveryAction', 'RepairedSubgraph / RewindCheckpoint'],
    guardrails: [
      'Hard ceiling of 3 autonomous repair cycles per subtask before human escalation.',
      'Executes compensating rollback transactions for partial external mutations.',
    ],
  },
  {
    code: 'SUB-06',
    name: 'Bi-Temporal Memory Consolidator',
    role: 'Updates episodic, procedural, and project knowledge graphs after task completion or failure resolution.',
    runtimeStack: 'PostgreSQL 16 (valid_from/valid_to) · pgvector · Redis 7 Streams',
    inputArtifacts: ['CompletedRunTrace', 'VerifiedCodeDiffs', 'RecoveryLessons'],
    outputArtifacts: ['UpdatedMemoryNodes[]', 'SupersededMemoryEdges[]'],
    guardrails: [
      'Writes supersession edges rather than overwriting historical facts.',
      'Redacts PII/secrets via DLP scanner prior to embedding generation.',
    ],
  },
];

export const TASK_LIFECYCLE_STAGES: TaskLifecycleStageSpec[] = [
  {
    stage: 1,
    capability: 'Create Plan',
    actor: 'Strategic Planner Node',
    mechanism: 'Queries hybrid memory + codebase AST; synthesizes goal invariants, risk profile, and spend budget.',
    stateTransition: 'CREATED -> PLANNING',
    persistenceTarget: 'execution_plans (PostgreSQL)',
    slaTarget: '< 3.5s p95',
  },
  {
    stage: 2,
    capability: 'Decompose Plan',
    actor: 'DAG Decomposer Node',
    mechanism: 'Topologically sorts dependent subtasks, assigns specialist runtimes (Code/Browser/API), tags L0–L3 risk.',
    stateTransition: 'PLANNING -> DECOMPOSING',
    persistenceTarget: 'plan_steps (PostgreSQL)',
    slaTarget: '< 2.0s p95',
  },
  {
    stage: 3,
    capability: 'Execute Tasks',
    actor: 'Celery Worker + Firecracker MicroVM',
    mechanism: 'Acquires 60s Macaroon token (or pauses at AWAITING_APPROVAL for L2/L3), executes isolated action.',
    stateTransition: 'DECOMPOSING -> [AWAITING_APPROVAL] -> EXECUTING',
    persistenceTarget: 'task_executions + S3 Artifacts',
    slaTarget: '< 150ms VM boot',
  },
  {
    stage: 4,
    capability: 'Verify Results',
    actor: 'Deterministic Critic & Oracle',
    mechanism: 'Runs compiler/pytest/HTTP contract assertions and NLI grounding checks against stage invariants.',
    stateTransition: 'EXECUTING -> VERIFYING',
    persistenceTarget: 'task_executions.verdict_json',
    slaTarget: '< 1.2s p95',
  },
  {
    stage: 5,
    capability: 'Recover Failures',
    actor: 'Recovery Coordinator + Reflection',
    mechanism: 'Classifies transient vs logic failure; rewinds LangGraph checkpoint, patches parameters, or escalates.',
    stateTransition: 'VERIFYING -> RECOVERING -> EXECUTING | FAILED_HALTED',
    persistenceTarget: 'recovery_events + execution_checkpoints',
    slaTarget: '< 4.0s repair turn',
  },
  {
    stage: 6,
    capability: 'Update Memory',
    actor: 'Bi-Temporal Memory Updater',
    mechanism: 'Extracts verified procedural playbooks & facts, supersedes stale records, updates Redis + pgvector.',
    stateTransition: 'VERIFYING -> MEMORY_SYNC -> COMPLETED',
    persistenceTarget: 'episodic_memories + Redis L1',
    slaTarget: '< 900ms async',
  },
];

export const HUMAN_APPROVAL_POLICIES: HumanApprovalPolicySpec[] = [
  {
    riskTier: 'L0 · Read-Only',
    triggerCondition: 'Web search, repository read, AST scan, SELECT queries, sandbox dry-run.',
    capabilityTokenTtl: '300s (Read-Scoped)',
    langGraphInterruptBehavior: 'No interrupt; executes autonomously inside Firecracker/read proxy.',
    approverRole: 'Automated OPA Policy Engine',
    escalationSla: '0ms (Auto-Approved)',
  },
  {
    riskTier: 'L1 · Idempotent Write',
    triggerCondition: 'Creating feature branches, drafting PRs, writing scratchpad artifacts, staging test fixtures.',
    capabilityTokenTtl: '120s (Branch/Workspace Scoped)',
    langGraphInterruptBehavior: 'Auto-approved if workspace policy permits; logged to audit stream.',
    approverRole: 'Workspace Policy / Automated',
    escalationSla: '< 50ms policy check',
  },
  {
    riskTier: 'L2 · External Mutation',
    triggerCondition: 'Merging PRs, sending external Slack/email messages, updating Jira/CRM records, Terraform plan apply.',
    capabilityTokenTtl: '60s Single-Use Macaroon (minted post-approval)',
    langGraphInterruptBehavior: 'Triggers LangGraph interrupt(); serializes full state + unified diff preview to PostgreSQL.',
    approverRole: 'Task Owner / Team Lead',
    escalationSla: '15m notification -> 24h auto-expire',
  },
  {
    riskTier: 'L3 · Destructive / Financial',
    triggerCondition: 'Production DB migrations/DROP, IAM policy changes, billing/wire actions, production DNS/K8s deletes.',
    capabilityTokenTtl: '30s Hardware-Bound Single-Use Token',
    langGraphInterruptBehavior: 'Mandatory dual-control LangGraph interrupt(); requires cryptographic WebAuthn/SSO confirmation.',
    approverRole: 'Dual-Control (Owner + SecOps/Admin)',
    escalationSla: '5m PagerDuty alert -> 4h auto-abort',
  },
];

export const LANGGRAPH_WORKFLOW_CODE = `from typing import Annotated, Literal, TypedDict
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
from langgraph.types import interrupt, Command

class ExecutionGraphState(TypedDict):
    run_id: str
    objective: str
    plan_id: str
    steps: list[dict]
    current_step_idx: int
    retry_count: int
    last_error_hash: str | None
    approval_status: Literal["NOT_REQUIRED", "PENDING", "APPROVED", "DENIED"]
    verification_verdict: Literal["PASS", "RETRYABLE_FAIL", "FATAL_FAIL"]
    artifacts: list[dict]
    memory_updates: list[str]

def route_after_decompose(state: ExecutionGraphState) -> str:
    step = state["steps"][state["current_step_idx"]]
    return "human_approval_gate" if step["risk_tier"] in ("L2", "L3") else "execute_task"

def route_after_approval(state: ExecutionGraphState) -> str:
    if state["approval_status"] == "APPROVED":
        return "execute_task"
    return "failure_recovery"

def route_after_verify(state: ExecutionGraphState) -> str:
    if state["verification_verdict"] == "PASS":
        if state["current_step_idx"] + 1 < len(state["steps"]):
            return "advance_step"
        return "update_memory"
    if state["retry_count"] >= 3 or state["verification_verdict"] == "FATAL_FAIL":
        return "halt_failed"
    return "failure_recovery"

builder = StateGraph(ExecutionGraphState)
builder.add_node("create_plan", create_plan_node)
builder.add_node("decompose_plan", decompose_plan_node)
builder.add_node("human_approval_gate", hitl_interrupt_node)  # calls interrupt(diff_preview)
builder.add_node("execute_task", microvm_executor_node)
builder.add_node("verify_result", deterministic_oracle_node)
builder.add_node("failure_recovery", causal_reflection_rewind_node)
builder.add_node("advance_step", increment_cursor_node)
builder.add_node("update_memory", bitemporal_memory_sync_node)
builder.add_node("halt_failed", rollback_and_audit_node)

builder.set_entry_point("create_plan")
builder.add_edge("create_plan", "decompose_plan")
builder.add_conditional_edges("decompose_plan", route_after_decompose)
builder.add_conditional_edges("human_approval_gate", route_after_approval)
builder.add_edge("execute_task", "verify_result")
builder.add_conditional_edges("verify_result", route_after_verify)
builder.add_conditional_edges("advance_step", route_after_decompose)
builder.add_edge("failure_recovery", "execute_task")
builder.add_edge("update_memory", END)
builder.add_edge("halt_failed", END)

# Compile with durable PostgreSQL checkpointer for zero-data-loss pause/resume & rewind
graph = builder.compile(checkpointer=AsyncPostgresSaver(pg_pool))`;

export const LANGGRAPH_EDGES: LangGraphEdgeSpec[] = [
  {
    fromNode: 'create_plan',
    condition: 'Plan schema valid & budget within ceiling',
    toNode: 'decompose_plan',
    rationale: 'Transitions strategic intent into a deterministic topological subtask DAG.',
  },
  {
    fromNode: 'decompose_plan',
    condition: 'step.risk_tier in (L2, L3)',
    toNode: 'human_approval_gate',
    rationale: 'Suspends graph at PostgreSQL checkpoint and emits approval payload before mutation.',
  },
  {
    fromNode: 'decompose_plan',
    condition: 'step.risk_tier in (L0, L1)',
    toNode: 'execute_task',
    rationale: 'Permits autonomous sandbox execution without blocking the user.',
  },
  {
    fromNode: 'human_approval_gate',
    condition: 'Command(resume="APPROVED")',
    toNode: 'execute_task',
    rationale: 'Resumes from exact thread_id with freshly minted 60s attenuated Macaroon.',
  },
  {
    fromNode: 'verify_result',
    condition: 'verdict == PASS & more steps remain',
    toNode: 'advance_step',
    rationale: 'Commits step artifact and schedules next topologically ready subtask.',
  },
  {
    fromNode: 'verify_result',
    condition: 'verdict == RETRYABLE_FAIL & retry_count < 3',
    toNode: 'failure_recovery',
    rationale: 'Triggers causal root-cause reflection and checkpoint state repair.',
  },
  {
    fromNode: 'verify_result',
    condition: 'verdict == PASS & all steps complete',
    toNode: 'update_memory',
    rationale: 'Writes verified procedural playbook and facts to bi-temporal memory store.',
  },
];

export const FAILURE_RECOVERY_FLOWS: FailureRecoveryFlowSpec[] = [
  {
    id: 'rec-transient-io',
    failureCategory: 'Transient Network / Upstream 429 or 503',
    detectionSignal: 'HTTP 429/502/503 or socket timeout in Zero-Trust Egress Proxy.',
    recoveryStrategy: 'Decorrelated exponential jitter backoff (500ms -> 1.5s -> 4.5s) honoring Retry-After header.',
    checkpointRewindTarget: 'Same execute_task checkpoint (no LLM re-plan)',
    maxRetries: 3,
    circuitBreakerAction: 'Fail over to secondary provider or cached knowledge snapshot.',
  },
  {
    id: 'rec-sandbox-assertion',
    failureCategory: 'Code Compilation or Unit Test Assertion Failure',
    detectionSignal: 'Non-zero Firecracker microVM exit code + structured compiler/pytest stderr.',
    recoveryStrategy: 'Diagnostic Critic extracts failing stack frame; Reflection generates constrained patch attempt.',
    checkpointRewindTarget: 'Rewind workspace overlay to pre-step snapshot -> execute_task',
    maxRetries: 3,
    circuitBreakerAction: 'Escalate diff + compiler log to human engineer with FAILED_HALTED state.',
  },
  {
    id: 'rec-loop-cycle',
    failureCategory: 'Deterministic Infinite Retry Loop',
    detectionSignal: 'SHA-256(error_signature + tool_args) matches prior attempt within same run.',
    recoveryStrategy: 'Short-circuit identical tool invocation; force DAG re-decomposition via alternate strategy.',
    checkpointRewindTarget: 'decompose_plan checkpoint with blocked_approach constraint',
    maxRetries: 1,
    circuitBreakerAction: 'Immediately transition to FAILED_HALTED to protect token budget.',
  },
  {
    id: 'rec-approval-denied',
    failureCategory: 'Human Approval Denied or Expired',
    detectionSignal: 'Approval webhook returns DENIED with reviewer note or TTL exceeds 24h.',
    recoveryStrategy: 'Inject reviewer constraint into Reflection node to synthesize safer L1 read/draft alternative.',
    checkpointRewindTarget: 'decompose_plan (optional safe fallback) or halt_failed',
    maxRetries: 1,
    circuitBreakerAction: 'Cleanly terminate run and release locked branch/workspace leases.',
  },
  {
    id: 'rec-worker-oom',
    failureCategory: 'Worker Crash / MicroVM OOM Kill (SIGKILL 137)',
    detectionSignal: 'Celery worker heartbeat miss > 15s or cgroup OOM event from Firecracker jailer.',
    recoveryStrategy: 'Resurrect task on clean node from latest LangGraph PostgresSaver checkpoint with 2x RAM profile.',
    checkpointRewindTarget: 'Last committed PostgresSaver checkpoint_id',
    maxRetries: 2,
    circuitBreakerAction: 'Partition oversized input dataset before re-attempting or halt.',
  },
];

export const MANUS_DB_TABLES: ManusDbTableSpec[] = [
  {
    tableName: 'execution_plans',
    purpose: 'Stores top-level strategic plans, token/cost ceilings, memory lineage, and macro FSM status.',
    primaryKey: 'plan_id UUID',
    foreignKeys: 'tenant_id -> organizations(id), created_by -> users(id)',
    indexes: ['idx_exec_plans_tenant_status (tenant_id, fsm_state, created_at DESC)'],
    ddl: `CREATE TABLE execution_plans (
    plan_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    idempotency_key TEXT NOT NULL,
    objective TEXT NOT NULL,
    fsm_state TEXT NOT NULL CHECK (fsm_state IN ('CREATED','PLANNING','DECOMPOSING','EXECUTING','AWAITING_APPROVAL','VERIFYING','RECOVERING','MEMORY_SYNC','COMPLETED','FAILED_HALTED')),
    max_budget_usd NUMERIC(10,4) NOT NULL DEFAULT 5.0000,
    spent_budget_usd NUMERIC(10,4) NOT NULL DEFAULT 0.0000,
    hydrated_memory_ids UUID[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, idempotency_key)
);`,
  },
  {
    tableName: 'plan_steps',
    purpose: 'Decomposed DAG subtasks with topological dependencies, assigned runtime, and L0–L3 risk tier.',
    primaryKey: 'step_id UUID',
    foreignKeys: 'plan_id -> execution_plans(plan_id) ON DELETE CASCADE',
    indexes: ['idx_plan_steps_ready (plan_id, step_order, status)'],
    ddl: `CREATE TABLE plan_steps (
    step_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES execution_plans(plan_id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL CHECK (step_order >= 1),
    depends_on_step_ids UUID[] NOT NULL DEFAULT '{}',
    tool_name TEXT NOT NULL,
    risk_tier TEXT NOT NULL CHECK (risk_tier IN ('L0','L1','L2','L3')),
    acceptance_criteria JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING',
    retry_count INTEGER NOT NULL DEFAULT 0
);`,
  },
  {
    tableName: 'human_approvals',
    purpose: 'Tracks L2/L3 pause states, reviewer decisions, diff previews, and single-use Macaroon receipts.',
    primaryKey: 'approval_id UUID',
    foreignKeys: 'plan_id -> execution_plans(plan_id), step_id -> plan_steps(step_id)',
    indexes: ['idx_human_approvals_pending (decision, expires_at) WHERE decision = \'PENDING\''],
    ddl: `CREATE TABLE human_approvals (
    approval_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES execution_plans(plan_id) ON DELETE CASCADE,
    step_id UUID NOT NULL REFERENCES plan_steps(step_id) ON DELETE CASCADE,
    langgraph_thread_id TEXT NOT NULL,
    risk_tier TEXT NOT NULL CHECK (risk_tier IN ('L2','L3')),
    diff_preview JSONB NOT NULL,
    decision TEXT NOT NULL DEFAULT 'PENDING' CHECK (decision IN ('PENDING','APPROVED','DENIED','EXPIRED')),
    decided_by UUID,
    reviewer_note TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    decided_at TIMESTAMPTZ
);`,
  },
  {
    tableName: 'execution_checkpoints_and_recovery',
    purpose: 'Stores LangGraph time-travel checkpoint pointers, sandbox verification verdicts, and recovery audit trails.',
    primaryKey: 'recovery_id UUID',
    foreignKeys: 'plan_id -> execution_plans(plan_id), step_id -> plan_steps(step_id)',
    indexes: ['idx_recovery_plan_step (plan_id, step_id, created_at DESC)'],
    ddl: `CREATE TABLE recovery_events (
    recovery_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES execution_plans(plan_id) ON DELETE CASCADE,
    step_id UUID NOT NULL REFERENCES plan_steps(step_id) ON DELETE CASCADE,
    failure_category TEXT NOT NULL,
    error_signature_sha256 CHAR(64) NOT NULL,
    rewound_checkpoint_id TEXT NOT NULL,
    corrective_action TEXT NOT NULL,
    outcome TEXT NOT NULL CHECK (outcome IN ('RECOVERED','ESCALATED_HALTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  },
];

export const FASTAPI_ENDPOINTS: FastApiEndpointSpec[] = [
  {
    id: 'ep-create-plan',
    method: 'POST',
    path: '/api/v1/plans',
    summary: 'Create Autonomous Plan & Initialize FSM Run',
    authScope: 'plans:write',
    lifecycleStage: '01. Create Plan (CREATED -> PLANNING)',
    pathParamDefaults: {},
    sampleRequestBody: JSON.stringify(
      {
        objective: 'Refactor payment-service JWT auth to 60s attenuated capability tokens and verify pytest suite',
        max_budget_usd: 4.5,
        idempotency_key: 'req-20261216-auth-01',
        memory_scopes: ['project', 'agent'],
        auto_approve_tier: 'L1',
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        max_budget_usd: 'four-dollars',
        auto_approve_tier: 'INVALID_TIER',
      },
      null,
      2
    ),
    requestRules: [
      { field: 'objective', expectedType: 'string', required: true, description: 'Natural-language goal specification' },
      { field: 'max_budget_usd', expectedType: 'number', required: true, description: 'Hard spend ceiling in USD' },
      { field: 'idempotency_key', expectedType: 'string', required: true, description: 'Client deduplication key' },
      { field: 'memory_scopes', expectedType: 'array', required: false, description: 'Memory tiers to hydrate' },
      {
        field: 'auto_approve_tier',
        expectedType: 'string',
        required: true,
        enumValues: ['L0', 'L1'],
        description: 'Max autonomous risk tier before HITL interrupt',
      },
    ],
    responseRules: [
      { field: 'plan_id', expectedType: 'string', required: true, description: 'Generated UUID for the plan' },
      { field: 'fsm_state', expectedType: 'string', required: true, enumValues: ['CREATED', 'PLANNING'], description: 'Initial FSM state' },
      { field: 'langgraph_thread_id', expectedType: 'string', required: true, description: 'Checkpointed thread handle' },
      { field: 'stream_url', expectedType: 'string', required: true, description: 'WSS/SSE telemetry stream URI' },
    ],
    sampleSuccessStatus: 201,
    sampleSuccessResponse: {
      plan_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      fsm_state: 'PLANNING',
      langgraph_thread_id: 'lg_thr_88210a4c',
      hydrated_memories_count: 6,
      max_budget_usd: 4.5,
      stream_url: 'wss://api.condornexus.ai/api/v1/runs/7c9e6679/stream',
    },
  },
  {
    id: 'ep-decompose-plan',
    method: 'POST',
    path: '/api/v1/plans/{plan_id}/decompose',
    summary: 'Decompose Plan into Risk-Tagged Topological DAG',
    authScope: 'plans:write',
    lifecycleStage: '02. Decompose Plan (PLANNING -> DECOMPOSING)',
    pathParamDefaults: {
      plan_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
    },
    sampleRequestBody: JSON.stringify(
      {
        max_parallel_steps: 4,
        enforce_sandbox_for_code: true,
        target_repository: 'org/payment-service',
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        max_parallel_steps: 'four',
      },
      null,
      2
    ),
    requestRules: [
      { field: 'max_parallel_steps', expectedType: 'number', required: true, description: 'Concurrent leaf execution cap' },
      { field: 'enforce_sandbox_for_code', expectedType: 'boolean', required: true, description: 'Require Firecracker isolation' },
      { field: 'target_repository', expectedType: 'string', required: true, description: 'Repository slug' },
    ],
    responseRules: [
      { field: 'plan_id', expectedType: 'string', required: true, description: 'Plan identifier' },
      { field: 'fsm_state', expectedType: 'string', required: true, enumValues: ['DECOMPOSING', 'EXECUTING'], description: 'Post-decomposition state' },
      { field: 'steps', expectedType: 'array', required: true, description: 'Topologically ordered subtasks' },
      { field: 'requires_human_gate', expectedType: 'boolean', required: true, description: 'Whether any step triggers L2/L3 approval' },
    ],
    sampleSuccessStatus: 200,
    sampleSuccessResponse: {
      plan_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      fsm_state: 'DECOMPOSING',
      requires_human_gate: true,
      steps: [
        { step_order: 1, step_id: 'step-ast-scan', tool_name: 'repo_ast_scan', risk_tier: 'L0' },
        { step_order: 2, step_id: 'step-patch-code', tool_name: 'firecracker_code_patch', risk_tier: 'L1' },
        { step_order: 3, step_id: 'step-open-pr', tool_name: 'github_merge_pr', risk_tier: 'L2' },
      ],
    },
  },
  {
    id: 'ep-execute-task',
    method: 'POST',
    path: '/api/v1/tasks/{task_id}/execute',
    summary: 'Dispatch Subtask to MicroVM Sandbox & Run Oracle Verification',
    authScope: 'tasks:execute',
    lifecycleStage: '03–04. Execute & Verify (EXECUTING -> VERIFYING)',
    pathParamDefaults: {
      task_id: 'step-patch-code',
    },
    sampleRequestBody: JSON.stringify(
      {
        runtime_profile: 'firecracker-v1.8',
        timeout_seconds: 90,
        run_verification_oracle: true,
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        runtime_profile: 'unsafe-host-shell',
        timeout_seconds: 'ninety',
      },
      null,
      2
    ),
    requestRules: [
      {
        field: 'runtime_profile',
        expectedType: 'string',
        required: true,
        enumValues: ['firecracker-v1.8', 'gvisor-runsc', 'browser-stealth'],
        description: 'Isolated execution sandbox runtime',
      },
      { field: 'timeout_seconds', expectedType: 'number', required: true, description: 'Hard cgroup execution timeout' },
      { field: 'run_verification_oracle', expectedType: 'boolean', required: true, description: 'Execute test/schema verifier' },
    ],
    responseRules: [
      { field: 'task_id', expectedType: 'string', required: true, description: 'Task identifier' },
      { field: 'sandbox_vm_id', expectedType: 'string', required: true, description: 'Ephemeral microVM ID' },
      { field: 'verification_verdict', expectedType: 'string', required: true, enumValues: ['PASS', 'RETRYABLE_FAIL', 'FATAL_FAIL'], description: 'Oracle verdict' },
      { field: 'exit_code', expectedType: 'number', required: true, description: 'Process exit status' },
    ],
    sampleSuccessStatus: 200,
    sampleSuccessResponse: {
      task_id: 'step-patch-code',
      sandbox_vm_id: 'fc-vm-99412a',
      fsm_state: 'VERIFYING',
      exit_code: 0,
      verification_verdict: 'PASS',
      tests_passed: 18,
      tests_total: 18,
      artifact_sha256: '3f8a901c22e7b49d88a12004c51e9a4b',
    },
  },
  {
    id: 'ep-human-approval',
    method: 'POST',
    path: '/api/v1/approvals/{approval_id}/decision',
    summary: 'Resume Paused LangGraph Thread via Human Approval Decision',
    authScope: 'approvals:decide',
    lifecycleStage: '05. Human Approval Layer (AWAITING_APPROVAL -> EXECUTING)',
    pathParamDefaults: {
      approval_id: 'apr_4410f92b',
    },
    sampleRequestBody: JSON.stringify(
      {
        decision: 'APPROVED',
        approver_id: 'usr_cto_01',
        reviewer_note: 'Verified diff and Firecracker test coverage (18/18 passed).',
        mint_macaroon_ttl_seconds: 60,
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        decision: 'MAYBE',
      },
      null,
      2
    ),
    requestRules: [
      { field: 'decision', expectedType: 'string', required: true, enumValues: ['APPROVED', 'DENIED'], description: 'Human review decision' },
      { field: 'approver_id', expectedType: 'string', required: true, description: 'Authenticated reviewer ID' },
      { field: 'reviewer_note', expectedType: 'string', required: false, description: 'Audit justification note' },
      { field: 'mint_macaroon_ttl_seconds', expectedType: 'number', required: true, description: 'Attenuated capability TTL' },
    ],
    responseRules: [
      { field: 'approval_id', expectedType: 'string', required: true, description: 'Approval record ID' },
      { field: 'resumed_thread_id', expectedType: 'string', required: true, description: 'Resumed LangGraph thread' },
      { field: 'fsm_state', expectedType: 'string', required: true, enumValues: ['EXECUTING', 'RECOVERING'], description: 'Next graph state' },
      { field: 'capability_token_issued', expectedType: 'boolean', required: true, description: 'Whether JIT Macaroon was minted' },
    ],
    sampleSuccessStatus: 200,
    sampleSuccessResponse: {
      approval_id: 'apr_4410f92b',
      decision: 'APPROVED',
      resumed_thread_id: 'lg_thr_88210a4c',
      fsm_state: 'EXECUTING',
      capability_token_issued: true,
      macaroon_expires_in_seconds: 60,
    },
  },
  {
    id: 'ep-recover-failure',
    method: 'POST',
    path: '/api/v1/tasks/{task_id}/recover',
    summary: 'Trigger Causal Reflection & Checkpoint Rewind Recovery',
    authScope: 'tasks:recover',
    lifecycleStage: '06. Failure Recovery Flow (RECOVERING -> EXECUTING)',
    pathParamDefaults: {
      task_id: 'step-patch-code',
    },
    sampleRequestBody: JSON.stringify(
      {
        checkpoint_id: 'chk_pre_step_02',
        recovery_mode: 'REFLECTION_AND_REWIND',
        inject_constraint: 'Use decoded.capabilities and enforce TTL expiration HTTP 401 guard',
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        recovery_mode: 'IGNORE_ERRORS',
      },
      null,
      2
    ),
    requestRules: [
      { field: 'checkpoint_id', expectedType: 'string', required: true, description: 'Target LangGraph rollback checkpoint' },
      {
        field: 'recovery_mode',
        expectedType: 'string',
        required: true,
        enumValues: ['EXPONENTIAL_BACKOFF', 'REFLECTION_AND_REWIND', 'REDECOMPOSE_DAG'],
        description: 'Recovery mechanism strategy',
      },
      { field: 'inject_constraint', expectedType: 'string', required: false, description: 'Diagnostic constraint for retry' },
    ],
    responseRules: [
      { field: 'recovery_id', expectedType: 'string', required: true, description: 'Recovery audit ID' },
      { field: 'rewound_to_checkpoint', expectedType: 'string', required: true, description: 'Restored checkpoint ID' },
      { field: 'fsm_state', expectedType: 'string', required: true, enumValues: ['EXECUTING', 'DECOMPOSING', 'FAILED_HALTED'], description: 'Post-recovery state' },
      { field: 'remaining_retry_budget', expectedType: 'number', required: true, description: 'Retries left before halt' },
    ],
    sampleSuccessStatus: 202,
    sampleSuccessResponse: {
      recovery_id: 'rec_99012bc4',
      rewound_to_checkpoint: 'chk_pre_step_02',
      fsm_state: 'EXECUTING',
      remaining_retry_budget: 2,
      loop_signature_unique: true,
    },
  },
  {
    id: 'ep-memory-commit',
    method: 'POST',
    path: '/api/v1/memory/commit',
    summary: 'Consolidate Verified Run Outcomes into Bi-Temporal Memory',
    authScope: 'memory:write',
    lifecycleStage: '07. Update Memory (MEMORY_SYNC -> COMPLETED)',
    pathParamDefaults: {},
    sampleRequestBody: JSON.stringify(
      {
        plan_id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
        scope: 'project',
        summary: 'Migrated payment-service auth middleware from legacy JWT to 60s capability Macaroons.',
        importance: 9,
        supersede_previous: true,
      },
      null,
      2
    ),
    invalidRequestBody: JSON.stringify(
      {
        scope: 'global_unscoped',
        importance: 'high',
      },
      null,
      2
    ),
    requestRules: [
      { field: 'plan_id', expectedType: 'string', required: true, description: 'Completed execution plan ID' },
      { field: 'scope', expectedType: 'string', required: true, enumValues: ['user', 'project', 'agent'], description: 'Target memory partition' },
      { field: 'summary', expectedType: 'string', required: true, description: 'Verified factual lesson or ADR' },
      { field: 'importance', expectedType: 'number', required: true, description: 'Priority weight 1..10' },
      { field: 'supersede_previous', expectedType: 'boolean', required: true, description: 'Close valid_to on stale graph nodes' },
    ],
    responseRules: [
      { field: 'memory_id', expectedType: 'string', required: true, description: 'Persisted bi-temporal memory UUID' },
      { field: 'fsm_state', expectedType: 'string', required: true, enumValues: ['COMPLETED'], description: 'Terminal FSM state' },
      { field: 'indexed_dimensions', expectedType: 'number', required: true, description: 'pgvector embedding dimensions' },
    ],
    sampleSuccessStatus: 201,
    sampleSuccessResponse: {
      memory_id: 'mem_318b9a02',
      fsm_state: 'COMPLETED',
      indexed_dimensions: 768,
      superseded_nodes_count: 1,
      valid_from: '2026-12-16T11:15:00Z',
    },
  },
];
