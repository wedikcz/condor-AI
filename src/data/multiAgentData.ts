import type {
  AiMiddlewareToolSpec,
  LangGraphRouteEdge,
  MultiAgentSpec,
  RedisTierQuota,
} from './multiAgentTypes';

export const MULTI_AGENT_META = {
  title: 'Eight-Agent Autonomous Architecture & FastAPI Redis Token Protection',
  subtitle:
    'Production specification of eight specialized autonomous agents orchestrated over a cyclic LangGraph StateGraph and protected at ingress by an atomic Redis ZSET sliding-window AI token middleware in FastAPI.',
  stack:
    'LangGraph StateGraph · FastAPI BaseHTTPMiddleware · Redis 7.2 Lua ZSET · PostgreSQL + pgvector · Firecracker MicroVM · OpenTelemetry',
};

export const MULTI_AGENT_SPECS: MultiAgentSpec[] = [
  {
    id: 'research',
    order: '01',
    name: 'Research Agent',
    plane: 'Cognitive & Planning',
    primaryModel: 'Gemini 2.5 Pro + DeBERTa-v3 NLI Verifier',
    mission:
      'Acquire, cross-examine, and synthesize primary external and internal evidence with zero ungrounded claims before architecture or code mutations begin.',
    responsibilities: [
      'Decompose ambiguous objectives into verifiable sub-queries across internal RAG and web/API corpora.',
      'Score source provenance, detect numerical/temporal contradictions, and assemble citation-locked evidence packs.',
      'Surface library deprecations, CVE advisories, and API breaking changes prior to planning.',
    ],
    inputs: [
      'Objective brief & scope constraints from Planner Agent',
      'Tenant-scoped ACL token & allowed domain policy',
      'Prior episodic research trails from Memory Agent',
    ],
    outputs: [
      'Citation-locked EvidenceBundle JSON with confidence scores',
      'Contradiction matrix flagging conflicting specs or RFCs',
      'Structured technical constraints payload for Planner Agent',
    ],
    tools: [
      'searxng_hybrid_search',
      'playwright_headless_scraper',
      'arxiv_rfc_fetcher',
      'bge_reranker_cross_encoder',
      'nli_entailment_checker',
    ],
    memory:
      'Reads Redis L1 research cache (1h TTL) and Semantic Corpus (pgvector); writes verified source reputation deltas via Knowledge Agent.',
    kpis: [
      'Citation grounding rate >= 99.2% on verified claims',
      'Zero Tier-4 quarantined domain leakage into final context',
      'p95 multi-hop evidence synthesis latency <= 18.0s',
    ],
    failureModes: [
      'Paywalled or rate-limited external docs -> fallback to cached mirrors & mark partial confidence.',
      'Conflicting upstream documentation -> halt synthesis and emit ContradictionCluster for human or Planner arbitration.',
      'Prompt injection inside crawled HTML -> stripped by zero-trust sanitizer before LLM context assembly.',
    ],
  },
  {
    id: 'planner',
    order: '02',
    name: 'Planner Agent',
    plane: 'Cognitive & Planning',
    primaryModel: 'Gemini 2.5 Pro (Structured DAG Mode)',
    mission:
      'Translate user intent, institutional memory, and research evidence into a topologically sorted, risk-tagged, cost-bounded execution DAG.',
    responsibilities: [
      'Synthesize explicit goal invariants, acceptance criteria, and token/USD ceiling budgets.',
      'Decompose work into atomic subtasks assigned to Builder, Knowledge, or DevOps agents.',
      'Assign L0–L3 side-effect risk tiers and wire mandatory HITL interrupts and rollback checkpoints.',
    ],
    inputs: [
      'Validated user objective & tenant budget quota',
      'EvidenceBundle from Research Agent',
      'Historical failure playbooks & preferences from Memory Agent',
    ],
    outputs: [
      'Topological ExecutionDAG JSON persisted to execution_plans & plan_steps',
      'Per-step acceptance assertions for Reviewer Agent',
      'Re-plan delta patch when Builder/Reviewer triggers escalation',
    ],
    tools: [
      'dag_topological_validator',
      'token_budget_knapsack_estimator',
      'risk_tier_policy_classifier',
      'postgres_plan_writer',
    ],
    memory:
      'Reads Procedural Skill Graph & Episodic failure traces to avoid repeated dead-end plans; writes active plan graph to LangGraph Thread State.',
    kpis: [
      'First-pass DAG completion rate >= 84% without re-planning',
      'Token budget variance within +/- 12% of estimate',
      'Plan synthesis p95 latency <= 3.2s',
    ],
    failureModes: [
      'Cyclic dependency in generated task graph -> rejected deterministically by topological validator before dispatch.',
      'Underestimated token budget -> triggers FinOps circuit breaker and requests user budget extension.',
      'Infinite re-plan oscillation -> SHA-256 plan-hash detector caps re-plans at 2 cycles and escalates.',
    ],
  },
  {
    id: 'memory',
    order: '03',
    name: 'Memory Agent',
    plane: 'Memory & Knowledge',
    primaryModel: 'Gemini 2.5 Flash + text-embedding-004',
    mission:
      'Curate bi-temporal episodic, user, project, and procedural state across runs while enforcing strict pre-ranking tenant and user ACL boundaries.',
    responsibilities: [
      'Hydrate bounded, deduplicated context bundles at run start using hybrid pgvector + BM25 + graph traversal.',
      'Distill completed execution traces into reusable procedural playbooks after Reviewer sign-off.',
      'Supersede stale facts cleanly (valid_to = NOW()) and prune decayed low-importance entries.',
    ],
    inputs: [
      'Tenant/User/Project ACL context & semantic intent query',
      'Completed run transcripts, diffs, and oracle verdicts',
      'Explicit user corrections or preference overrides',
    ],
    outputs: [
      'Token-budgeted HydratedMemoryContext (Redis L1 + pgvector)',
      'Bi-temporal supersession transactions in PostgreSQL memories table',
      'Procedural skill templates indexed for future Planner runs',
    ],
    tools: [
      'redis_working_memory_store',
      'pgvector_hybrid_rrf_retriever',
      'bitemporal_supersession_writer',
      'pii_redaction_scrubber',
    ],
    memory:
      'Owns the 5-tier memory substrate directly: Conversational (Redis), User, Project, Agent Procedural, and Vector Semantic (pgvector HNSW).',
    kpis: [
      'Hybrid recall retrieval p95 <= 65ms',
      '100% ACL isolation (zero cross-tenant or cross-role leakage)',
      'Context token reduction >= 42% via deduplicated memory distillation',
    ],
    failureModes: [
      'Stale memory poisoning a new refactor -> mitigated via bi-temporal decay penalty and explicit code-AST freshness override.',
      'Write contention on hot project records -> resolved using optimistic version CAS + advisory locks.',
      'PII/secret accidentally present in trace -> intercepted by regex + NER scrubber before embedding.',
    ],
  },
  {
    id: 'builder',
    order: '04',
    name: 'Builder Agent',
    plane: 'Execution & Delivery',
    primaryModel: 'Gemini 2.5 Pro (Code & Tool Specialist)',
    mission:
      'Implement code changes, migrations, infrastructure manifests, and deterministic tests inside isolated Firecracker MicroVMs.',
    responsibilities: [
      'Query multi-repo AST/SCIP code graphs to compute exact blast radius before editing files.',
      'Generate atomic patches, API handlers, SQL migrations, and unit/integration test suites.',
      'Execute builds, typechecks, and test runners locally inside the sandbox prior to submitting for review.',
    ],
    inputs: [
      'Assigned DAG step spec & acceptance invariants from Planner Agent',
      'Relevant repository files & AST symbols from Knowledge Agent',
      'Reviewer/Security rejection diffs during cyclic self-correction turns',
    ],
    outputs: [
      'Unified Git diff patch + newly added unit/integration tests',
      'Deterministic sandbox execution transcript (exit codes, coverage, stdout/stderr)',
      'Updated artifact checksums stored in ephemeral workspace',
    ],
    tools: [
      'firecracker_microvm_shell',
      'tree_sitter_ast_editor',
      'scip_symbol_navigator',
      'pytest_vitest_runner',
      'openapi_schema_validator',
    ],
    memory:
      'Reads Project Coding Conventions & Procedural Tool Playbooks; writes ephemeral scratchpads to Redis and verified patch patterns back on success.',
    kpis: [
      'First-attempt compile & lint pass rate >= 91%',
      'Patch convergence within <= 3 self-correction iterations >= 96%',
      'MicroVM cold boot + workspace hydration <= 180ms',
    ],
    failureModes: [
      'Infinite edit-fail loop on identical stack trace -> halted by SHA-256 error-signature loop detector.',
      'Sandbox OOM or runaway process -> kernel cgroup v2 kills VM at 4GB / 60s ceiling and returns diagnostic trace.',
      'Hallucinated symbol or import -> caught immediately by tsc/pyright static check inside sandbox.',
    ],
  },
  {
    id: 'reviewer',
    order: '05',
    name: 'Reviewer Agent',
    plane: 'Governance & Reliability',
    primaryModel: 'Gemini 2.5 Pro (Deterministic Critic)',
    mission:
      'Act as an adversarial quality oracle that verifies every Builder artifact against functional contracts, edge cases, and regression suites before promotion.',
    responsibilities: [
      'Run independent test verification, static typing, and contract assertions inside a clean sandbox.',
      'Audit diffs for subtle race conditions, N+1 queries, missing error handling, and scope creep.',
      'Emit structured pass/fail verdicts with exact file/line repair instructions on rejection.',
    ],
    inputs: [
      'Builder diff patch & sandbox execution logs',
      'Step acceptance invariants from Planner Agent',
      'Domain architectural standards from Knowledge Agent',
    ],
    outputs: [
      'Signed ReviewVerdict (APPROVED | CHANGES_REQUESTED | ESCALATE)',
      'Machine-readable fault localization list (file, line, failing assertion)',
      'Regression & test coverage delta report',
    ],
    tools: [
      'clean_sandbox_test_harness',
      'ast_complexity_linter',
      'sql_explain_plan_analyzer',
      'semantic_diff_comparator',
    ],
    memory:
      'Reads recurring bug postmortems from Project Memory; logs defect categories to tune future Builder prompts.',
    kpis: [
      'Escaped defect rate in production PRs < 0.8%',
      'False-positive rejection rate < 4%',
      'Verification cycle p95 latency <= 6.5s',
    ],
    failureModes: [
      'Flaky non-deterministic test -> isolated via 2x deterministic retry in clean seed environment before flagging failure.',
      'Rubber-stamping empty/stubbed tests -> blocked by minimum assertion-count & diff-coverage AST check.',
      'Max 3 review rejections reached -> triggers escalation to Planner Agent or Human Engineer.',
    ],
  },
  {
    id: 'security',
    order: '06',
    name: 'Security Agent',
    plane: 'Governance & Reliability',
    primaryModel: 'Policy Engine + Gemini 2.5 Pro (AppSec)',
    mission:
      'Enforce zero-trust capability boundaries, secret/PII protection, dependency hygiene, and L2/L3 Human-in-the-Loop approval gates across every run.',
    responsibilities: [
      'Scan all generated diffs, containers, and dependencies for OWASP Top 10 flaws, SSRF, SQLi, and hardcoded credentials.',
      'Mint short-lived (60s) attenuated Macaroon capability tokens scoped strictly to approved API paths and parameters.',
      'Intercept L2/L3 mutations via LangGraph interrupt() until cryptographic human approval is recorded.',
    ],
    inputs: [
      'Proposed tool call parameters & Macaroon capability request',
      'Builder diff, Dockerfile/Terraform changes, & dependency lockfiles',
      'Tenant RBAC/ABAC policy graph & SIEM threat alerts',
    ],
    outputs: [
      'SecurityAttestation (ALLOW | QUARANTINE | REQUIRE_HITL)',
      'Attenuated 60s Macaroon token with parameter caveats',
      'Immutable WORM audit_logs entry for compliance review',
    ],
    tools: [
      'semgrep_sast_scanner',
      'trivy_sbom_cve_auditor',
      'gitleaks_entropy_detector',
      'macaroon_token_minter',
      'opa_rego_policy_evaluator',
    ],
    memory:
      'Maintains zero-trust policy cache in Redis + immutable audit ledger in WORM PostgreSQL partitions (7-year retention).',
    kpis: [
      'Zero unapproved L2/L3 side-effects executed',
      '100% detection of leaked test secrets / high-entropy keys prior to commit',
      'Policy evaluation & token minting overhead <= 18ms p99',
    ],
    failureModes: [
      'OPA policy store unreachable -> fail-closed (deny all L1–L3 external mutations automatically).',
      'Token replay attempt -> rejected via Redis single-use nonce tracking.',
      'Critical CVE in newly added package -> blocks PR merge and sends exact pinned safe version to Builder.',
    ],
  },
  {
    id: 'knowledge',
    order: '07',
    name: 'Knowledge Agent',
    plane: 'Memory & Knowledge',
    primaryModel: 'Layout VLM + SCIP/Tree-sitter Indexer',
    mission:
      'Continuously parse enterprise documents, schemas, architectural decision records, and multi-repo ASTs into a structured, queryable knowledge substrate.',
    responsibilities: [
      'Ingest PDFs, OpenAPI specs, Confluence wikis, and Git repositories with layout-preserving table and symbol extraction.',
      'Maintain live incremental SCIP/Tree-sitter code graphs so Builder and Planner see real-time call paths.',
      'Link newly created ADRs, postmortems, and API contracts back to existing organizational entities.',
    ],
    inputs: [
      'Git push webhooks, S3 document uploads, & SaaS connector CDC events',
      'Verified new specs & ADRs emitted by Builder/Reviewer runs',
      'Symbol impact queries from Planner & Builder agents',
    ],
    outputs: [
      'Structured AST symbol graphs & blast-radius dependency maps',
      'Hierarchical parent-child document chunks with bounding-box provenance',
      'Knowledge graph entity/edge upserts in PostgreSQL + pgvector',
    ],
    tools: [
      'tree_sitter_scip_indexer',
      'docling_layout_pdf_parser',
      'openapi_ast_extractor',
      'entity_resolution_linker',
    ],
    memory:
      'Maintains Semantic Document & Code Graph indexes; tracks document lineage and SHA-256 content hashes to avoid duplicate re-embedding.',
    kpis: [
      'Incremental Git commit AST index lag <= 25s',
      'Table & code-block structural extraction fidelity >= 97%',
      'Zero stale deleted-file ghost references in retrieval',
    ],
    failureModes: [
      'Corrupted or encrypted PDF upload -> routes to OCR fallback queue and flags unreadable pages explicitly.',
      'Monorepo force-push causing index drift -> triggers incremental tree-diff reconciliation job.',
      'Embedding API 429 burst -> buffered smoothly via Redis Stream backpressure queue.',
    ],
  },
  {
    id: 'devops',
    order: '08',
    name: 'DevOps Agent',
    plane: 'Execution & Delivery',
    primaryModel: 'Gemini 2.5 Flash + Deterministic IaC Runners',
    mission:
      'Safely package, verify, canary-deploy, and monitor approved artifacts across Kubernetes and Terraform environments with automated SLO rollback.',
    responsibilities: [
      'Build reproducible OCI containers, generate SBOM attestations, and validate Kubernetes/Terraform dry-run plans.',
      'Orchestrate progressive canary rollouts (5% -> 25% -> 100%) gated by Prometheus error-rate & p99 latency checks.',
      'Execute instant automated rollback and emit incident context to Memory & Planner agents on SLO breach.',
    ],
    inputs: [
      'Reviewer-approved & Security-attested code/IaC diffs',
      'Signed 60s deployment Macaroon after Human Approval (L3)',
      'Live Prometheus, OpenTelemetry & Kubernetes health metrics',
    ],
    outputs: [
      'Signed container image digest & ArgoCD/Helm sync receipt',
      'Canary SLO telemetry verdict (PROMOTED | ROLLED_BACK)',
      'Production deployment audit record & post-deploy health snapshot',
    ],
    tools: [
      'docker_buildx_cosign',
      'terraform_plan_validator',
      'kubernetes_argocd_rollout',
      'prometheus_slo_watcher',
      'redis_rate_limit_configurator',
    ],
    memory:
      'Reads past deployment incidents & infra topology from Project Memory; writes rollout outcomes and MTTR metrics to Episodic Memory.',
    kpis: [
      'Canary SLO rollback reaction time <= 15s on 5xx spike',
      'Zero unverified Terraform apply runs without diff approval',
      'Deployment pipeline success rate >= 99.4%',
    ],
    failureModes: [
      'Image vulnerability or Cosign verification mismatch -> deployment aborted prior to Kubernetes apply.',
      '5xx error rate > 0.5% during 5% canary -> immediate traffic shift back to stable ReplicaSet & incident thread created.',
      'Kubernetes API timeout -> idempotent retry with Helm release lock guard.',
    ],
  },
];

export const MULTI_AGENT_LANGGRAPH_CODE = `from typing import TypedDict, Annotated, Literal
import operator
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

class MultiAgentState(TypedDict):
    run_id: str
    tenant_id: str
    objective: str
    hydrated_memory: dict
    code_context: dict
    evidence_bundle: dict
    plan_dag: list[dict]
    active_step_idx: int
    patch_diff: str
    review_verdict: Literal["APPROVED", "CHANGES_REQUESTED", "ESCALATE"]
    security_verdict: Literal["ALLOW", "REQUIRE_HITL", "QUARANTINE"]
    deploy_status: str
    retry_count: int
    replan_count: int
    trace_log: Annotated[list[str], operator.add]

# 1. Parallel Context Hydration (Memory + Knowledge) -> Research
async def memory_hydrate_node(state: MultiAgentState) -> dict:
    ctx = await memory_agent.hydrate(state["tenant_id"], state["objective"])
    return {"hydrated_memory": ctx, "trace_log": ["[Memory] Hydrated bi-temporal context"]}

async def knowledge_context_node(state: MultiAgentState) -> dict:
    ast_ctx = await knowledge_agent.query_code_graph(state["objective"])
    return {"code_context": ast_ctx, "trace_log": ["[Knowledge] Resolved AST blast radius"]}

async def research_node(state: MultiAgentState) -> dict:
    bundle = await research_agent.synthesize(state["objective"], state["hydrated_memory"])
    return {"evidence_bundle": bundle, "trace_log": ["[Research] Grounded evidence bundle"]}

# 2. Strategic Planning & Topological DAG Synthesis
async def planner_node(state: MultiAgentState) -> dict:
    dag = await planner_agent.build_dag(
        objective=state["objective"],
        memory=state["hydrated_memory"],
        code_ctx=state["code_context"],
        evidence=state["evidence_bundle"],
    )
    return {
        "plan_dag": dag,
        "active_step_idx": 0,
        "retry_count": 0,
        "replan_count": state.get("replan_count", 0) + 1,
        "trace_log": [f"[Planner] Synthesized {len(dag)} DAG steps"],
    }

# 3. Sandboxed Build + Dual Verification Gates (Security HITL + Reviewer Oracle)
async def builder_node(state: MultiAgentState) -> dict:
    step = state["plan_dag"][state["active_step_idx"]]
    diff = await builder_agent.implement_in_microvm(step, state["code_context"])
    return {"patch_diff": diff, "trace_log": [f"[Builder] Patch ready for step {step['id']}"]}

async def security_gate_node(state: MultiAgentState) -> dict:
    verdict = await security_agent.audit_diff_and_policy(state["patch_diff"], state["tenant_id"])
    if verdict == "REQUIRE_HITL":
        decision = interrupt({"gate": "security_l3", "diff": state["patch_diff"]})
        verdict = "ALLOW" if decision.get("approved") else "QUARANTINE"
    return {"security_verdict": verdict, "trace_log": [f"[Security] Verdict={verdict}"]}

async def reviewer_gate_node(state: MultiAgentState) -> dict:
    verdict = await reviewer_agent.verify_tests_and_contract(state["patch_diff"])
    next_idx = state["active_step_idx"] + (1 if verdict == "APPROVED" else 0)
    retries = 0 if verdict == "APPROVED" else state["retry_count"] + 1
    return {
        "review_verdict": verdict,
        "active_step_idx": next_idx,
        "retry_count": retries,
        "trace_log": [f"[Reviewer] Verdict={verdict}"],
    }

# 4. Canary Delivery & Bi-Temporal Memory Consolidation
async def devops_node(state: MultiAgentState) -> dict:
    status = await devops_agent.canary_rollout(state["patch_diff"])
    return {"deploy_status": status, "trace_log": [f"[DevOps] Rollout={status}"]}

async def memory_commit_node(state: MultiAgentState) -> dict:
    await memory_agent.distill_and_commit(state)
    await knowledge_agent.index_verified_artifacts(state["patch_diff"])
    return {"trace_log": ["[Memory+Knowledge] Procedural skill distilled"]}

def route_after_gates(state: MultiAgentState) -> str:
    if state["security_verdict"] == "QUARANTINE":
        return "memory_commit"  # Abort delivery cleanly with WORM audit trace
    if state["review_verdict"] == "APPROVED":
        if state["active_step_idx"] < len(state["plan_dag"]):
            return "builder"    # Advance to next topological DAG step
        return "devops"         # All steps verified -> canary rollout
    if state["retry_count"] >= 3:
        if state["replan_count"] >= 2:
            return "memory_commit"  # Escalation cap reached -> persist failure trace
        return "planner"        # Re-plan strategy after 3 builder repair failures
    return "builder"            # Cyclic self-correction repair loop

def build_multi_agent_graph(checkpointer: AsyncPostgresSaver):
    g = StateGraph(MultiAgentState)
    for name, fn in [
        ("memory_hydrate", memory_hydrate_node),
        ("knowledge_context", knowledge_context_node),
        ("research", research_node),
        ("planner", planner_node),
        ("builder", builder_node),
        ("security_gate", security_gate_node),
        ("reviewer_gate", reviewer_gate_node),
        ("devops", devops_node),
        ("memory_commit", memory_commit_node),
    ]:
        g.add_node(name, fn)

    # Parallel fan-out from START, converging via research -> planner
    g.add_edge(START, "memory_hydrate")
    g.add_edge(START, "knowledge_context")
    g.add_edge("memory_hydrate", "research")
    g.add_edge("knowledge_context", "planner")
    g.add_edge("research", "planner")

    g.add_edge("planner", "builder")
    g.add_edge("builder", "security_gate")
    g.add_edge("security_gate", "reviewer_gate")
    g.add_conditional_edges(
        "reviewer_gate",
        route_after_gates,
        {"devops": "devops", "builder": "builder", "planner": "planner", "memory_commit": "memory_commit"},
    )
    g.add_edge("devops", "memory_commit")
    g.add_edge("memory_commit", END)
    return g.compile(checkpointer=checkpointer)`;

export const MULTI_AGENT_EDGES: LangGraphRouteEdge[] = [
  {
    fromNode: 'START -> memory_hydrate + knowledge_context',
    condition: 'parallel fan-out at run entry',
    toNode: 'research -> planner',
    handoffPayload: 'HydratedMemory + ASTCodeContext + GroundedEvidenceBundle (barrier join)',
  },
  {
    fromNode: 'planner',
    condition: 'dag_valid == True && budget_reserved == True',
    toNode: 'builder',
    handoffPayload: 'Topological ExecutionDAG + Step Acceptance Invariants',
  },
  {
    fromNode: 'builder',
    condition: 'sandbox_patch_emitted',
    toNode: 'security_gate',
    handoffPayload: 'Unified Patch Diff + SBOM + Test Transcript',
  },
  {
    fromNode: 'security_gate',
    condition: 'verdict == REQUIRE_HITL',
    toNode: 'interrupt() -> reviewer_gate',
    handoffPayload: 'Paused LangGraph Thread awaiting 60s signed Macaroon decision',
  },
  {
    fromNode: 'reviewer_gate',
    condition: 'review_verdict == CHANGES_REQUESTED && retry_count < 3',
    toNode: 'builder',
    handoffPayload: 'Fault localization trace for cyclic self-correction',
  },
  {
    fromNode: 'reviewer_gate',
    condition: 'review_verdict == APPROVED && active_step_idx < len(plan_dag)',
    toNode: 'builder',
    handoffPayload: 'Advance execution pointer to next topological DAG step',
  },
  {
    fromNode: 'reviewer_gate',
    condition: 'retry_count >= 3 && replan_count < 2',
    toNode: 'planner',
    handoffPayload: 'Escalation trigger to synthesize alternative plan architecture',
  },
  {
    fromNode: 'reviewer_gate',
    condition: 'security_verdict == ALLOW && review_verdict == APPROVED && all_steps_done',
    toNode: 'devops',
    handoffPayload: 'Signed OCI build instructions + Prometheus canary SLO thresholds',
  },
  {
    fromNode: 'devops',
    condition: 'canary_promoted || safe_rollback_completed',
    toNode: 'memory_commit',
    handoffPayload: 'Deployment receipt -> distill procedural playbook & refresh AST index',
  },
];

export const REDIS_SLIDING_WINDOW_LUA = `-- Atomic Redis Sliding-Window Dual Limiter (Requests + AI Tokens)
-- KEYS[1] = rl:req:{key_hash}   KEYS[2] = rl:tok:{key_hash}
-- ARGV[1] = now_ms, ARGV[2] = window_ms, ARGV[3] = max_req, ARGV[4] = max_tok,
-- ARGV[5] = est_tokens, ARGV[6] = req_member_id

local now_ms = tonumber(ARGV[1])
local window_ms = tonumber(ARGV[2])
local cutoff = now_ms - window_ms
local max_req = tonumber(ARGV[3])
local max_tok = tonumber(ARGV[4])
local est_tok = tonumber(ARGV[5])

-- 1. Evict expired timestamps outside the sliding window
redis.call("ZREMRANGEBYSCORE", KEYS[1], 0, cutoff)
redis.call("ZREMRANGEBYSCORE", KEYS[2], 0, cutoff)

-- 2. Inspect active window request count and summed AI token spend
local curr_req = redis.call("ZCARD", KEYS[1])
local tok_members = redis.call("ZRANGE", KEYS[2], 0, -1)
local curr_tok = 0
for _, m in ipairs(tok_members) do
  local sep = string.find(m, ":")
  if sep then
    curr_tok = curr_tok + tonumber(string.sub(m, sep + 1))
  end
end

-- 3. Enforce both RPM and TPM sliding bounds atomically
if (curr_req + 1) > max_req or (curr_tok + est_tok) > max_tok then
  local oldest = redis.call("ZRANGE", KEYS[1], 0, 0, "WITHSCORES")
  local retry_ms = window_ms
  if #oldest >= 2 then
    retry_ms = math.max(1000, window_ms - (now_ms - tonumber(oldest[2])))
  end
  return {0, curr_req, curr_tok, math.ceil(retry_ms / 1000)}
end

-- 4. Record request timestamp & estimated token reservation
redis.call("ZADD", KEYS[1], now_ms, ARGV[6])
redis.call("ZADD", KEYS[2], now_ms, ARGV[6] .. ":" .. tostring(est_tok))
local ttl_sec = math.ceil(window_ms / 1000) + 5
redis.call("EXPIRE", KEYS[1], ttl_sec)
redis.call("EXPIRE", KEYS[2], ttl_sec)

return {1, curr_req + 1, curr_tok + est_tok, 0}`;

export const FASTAPI_REDIS_MIDDLEWARE_CODE = `import hashlib
import time
import uuid
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import redis.asyncio as redis

TOOL_TOKEN_ESTIMATES = {
    "/api/v1/agents/research": 3200,
    "/api/v1/agents/builder": 6500,
    "/api/v1/agents/memory": 1200,
    "/api/v1/agents/devops": 2400,
}

class SlidingWindowTokenMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, redis_client: redis.Redis, lua_sha: str):
        super().__init__(app)
        self.redis = redis_client
        self.lua_sha = lua_sha

    async def dispatch(self, request: Request, call_next):
        if not request.url.path.startswith("/api/v1/agents"):
            return await call_next(request)

        raw_token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
        if not raw_token:
            return JSONResponse(status_code=401, content={"error": "Missing API Bearer token"})

        # Never store raw API keys in Redis — hash with SHA-256
        key_hash = hashlib.sha256(raw_token.encode()).hexdigest()[:24]
        tier = await self.redis.hgetall(f"tenant:quota:{key_hash}")
        window_ms = int(tier.get("window_ms", 60_000))
        max_req = int(tier.get("max_req", 10))
        max_tok = int(tier.get("max_tok", 20_000))
        est_tokens = TOOL_TOKEN_ESTIMATES.get(request.url.path, 2000)

        now_ms = int(time.time() * 1000)
        member_id = f"{now_ms}-{uuid.uuid4().hex[:8]}"
        allowed, used_req, used_tok, retry_after = await self.redis.evalsha(
            self.lua_sha,
            2,
            f"rl:req:{key_hash}",
            f"rl:tok:{key_hash}",
            now_ms,
            window_ms,
            max_req,
            max_tok,
            est_tokens,
            member_id,
        )

        rate_headers = {
            "X-RateLimit-Limit-Requests": str(max_req),
            "X-RateLimit-Remaining-Requests": str(max(0, max_req - used_req)),
            "X-AI-Tokens-Limit": str(max_tok),
            "X-AI-Tokens-Remaining": str(max(0, max_tok - used_tok)),
            "X-RateLimit-Window-Seconds": str(window_ms // 1000),
        }

        if int(allowed) == 0:
            rate_headers["Retry-After"] = str(retry_after)
            return JSONResponse(
                status_code=429,
                headers=rate_headers,
                content={
                    "error_code": "AI_TOKEN_SLIDING_WINDOW_EXCEEDED",
                    "retry_after_seconds": retry_after,
                    "active_window_tokens": used_tok,
                    "max_window_tokens": max_tok,
                },
            )

        response = await call_next(request)
        for k, v in rate_headers.items():
            response.headers[k] = v
        return response`;

export const TOKEN_PROTECTION_TIERS: RedisTierQuota[] = [
  {
    id: 'free',
    label: 'Sandbox / Trial Tier',
    windowSeconds: 60,
    maxRequestsPerWindow: 4,
    maxTokensPerWindow: 10000,
    burstAllowance: 'Strict 60s sliding ceiling (no burst)',
  },
  {
    id: 'pro',
    label: 'Production Pro Tier',
    windowSeconds: 60,
    maxRequestsPerWindow: 8,
    maxTokensPerWindow: 22000,
    burstAllowance: 'Atomic ZSET pre-reservation + post-run token reconcile',
  },
  {
    id: 'enterprise',
    label: 'Enterprise Dedicated',
    windowSeconds: 60,
    maxRequestsPerWindow: 20,
    maxTokensPerWindow: 60000,
    burstAllowance: 'Multi-region Redis Cluster + FinOps soft alert at 85%',
  },
];

export const AI_MIDDLEWARE_TOOLS: AiMiddlewareToolSpec[] = [
  {
    id: 'tool-research',
    name: 'Research Synthesis Call',
    endpoint: '/api/v1/agents/research',
    requiredScope: 'agents:research',
    estimatedTokens: 3200,
    latencyMs: 140,
    description: 'Hybrid SearXNG + NLI verification pipeline reservation.',
  },
  {
    id: 'tool-builder',
    name: 'Builder MicroVM Patch',
    endpoint: '/api/v1/agents/builder',
    requiredScope: 'agents:build',
    estimatedTokens: 6500,
    latencyMs: 210,
    description: 'High-token AST diff generation & pytest execution inside Firecracker.',
  },
  {
    id: 'tool-memory',
    name: 'Memory Hybrid Recall',
    endpoint: '/api/v1/agents/memory',
    requiredScope: 'memory:read',
    estimatedTokens: 1200,
    latencyMs: 42,
    description: 'Lightweight pgvector + Redis working memory context hydration.',
  },
  {
    id: 'tool-security',
    name: 'Security SAST & Macaroon',
    endpoint: '/api/v1/agents/security',
    requiredScope: 'security:attest',
    estimatedTokens: 2100,
    latencyMs: 65,
    description: 'Semgrep + Trivy + OPA policy gate & 60s capability minting.',
  },
  {
    id: 'tool-devops',
    name: 'DevOps Canary Rollout',
    endpoint: '/api/v1/agents/devops',
    requiredScope: 'devops:deploy',
    estimatedTokens: 2400,
    latencyMs: 95,
    description: 'Terraform/ArgoCD rollout gate protected by L3 Macaroon scope.',
  },
];
