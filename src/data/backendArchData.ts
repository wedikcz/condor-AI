import type {
  BackendServiceSpec,
  CeleryJobSpec,
  DeploymentComponentSpec,
  FolderEntry,
  GrpcRpcSpec,
  SecurityControlSpec,
  TestingLayerSpec,
  WebSocketChannelSpec,
} from './backendArchTypes';

export const BACKEND_ARCH_META = {
  title: 'Production Python Backend & gRPC All-in-One Architecture',
  subtitle:
    'Clean-architecture FastAPI + grpc.aio backend powered by PostgreSQL 16 (async SQLAlchemy + RLS), Redis 7.2 (cache, rate limiting, Pub/Sub), Celery 5.4 workers, and a live Gemini SSE chat vertical slice.',
  stack:
    'Python 3.12 · FastAPI 0.115 · Pydantic v2 · grpc.aio (Protobuf v3) · PostgreSQL 16 · Redis 7.2 · Celery 5.4 · Docker / Kubernetes',
};

export const BACKEND_FOLDER_STRUCTURE: FolderEntry[] = [
  {
    path: 'backend/app/api/v1/',
    layer: 'API & Transport',
    purpose: 'Thin HTTP/REST, SSE streaming, WebSocket routers, and OpenAPI schema hooks.',
    keyModules: ['auth.py', 'conversations.py', 'chat_stream.py', 'ws_events.py', 'jobs.py'],
  },
  {
    path: 'backend/app/grpc_services/',
    layer: 'gRPC & Protos',
    purpose: 'Async grpc.aio servers, Auth/OTel ServerInterceptors, health checks, and Protobuf stubs.',
    keyModules: ['execution_servicer.py', 'interceptors.py', 'health.py', 'gateway_bridge.py'],
  },
  {
    path: 'backend/protos/condor/v1/',
    layer: 'gRPC & Protos',
    purpose: 'Versioned Protobuf v3 contracts + buf.yaml lint/breaking-change governance.',
    keyModules: ['agent_execution.proto', 'memory_service.proto', 'common_types.proto'],
  },
  {
    path: 'backend/app/services/',
    layer: 'Domain & Services',
    purpose: 'Pure application orchestration services decoupled from transport (HTTP vs gRPC).',
    keyModules: ['chat_service.py', 'provider_router.py', 'auth_service.py', 'authz_service.py'],
  },
  {
    path: 'backend/app/repositories/',
    layer: 'Data & Workers',
    purpose: 'Async SQLAlchemy 2.0 repositories with PostgreSQL RLS session binding and pgvector queries.',
    keyModules: ['conversation_repo.py', 'user_repo.py', 'audit_repo.py', 'unit_of_work.py'],
  },
  {
    path: 'backend/app/workers/',
    layer: 'Data & Workers',
    purpose: 'Celery 5.4 task definitions, Redis broker routing, Beat schedules, and DLQ handlers.',
    keyModules: ['celery_app.py', 'ingest_tasks.py', 'distill_tasks.py', 'cleanup_beat.py'],
  },
  {
    path: 'backend/app/core/',
    layer: 'API & Transport',
    purpose: 'Settings (Pydantic BaseSettings), Redis pools, structured JSON logging, and OTel tracing.',
    keyModules: ['config.py', 'security.py', 'redis_client.py', 'exceptions.py'],
  },
  {
    path: 'backend/tests/ & deploy/',
    layer: 'Tests & Deploy',
    purpose: 'Pytest async + Testcontainers suites, gRPC contract tests, Helm charts, and Dockerfiles.',
    keyModules: ['test_chat_sse.py', 'test_grpc_streaming.py', 'Dockerfile.api', 'helm/values-prod.yaml'],
  },
];

export const BACKEND_SERVICES: BackendServiceSpec[] = [
  {
    id: 'svc-chat',
    name: 'Conversation & Streaming Orchestrator',
    modulePath: 'app/services/chat_service.py',
    responsibilities: [
      'Persist user and assistant turns transactionally in PostgreSQL before and after streaming.',
      'Propagate client AbortSignal / ASGI disconnect events to upstream LLM streams immediately.',
      'Bind grounded citations returned by hybrid retrieval onto immutable assistant message rows.',
    ],
    dependencies: ['PostgreSQL (asyncpg)', 'Redis L1 Cache', 'ProviderRouterService'],
    slaTarget: 'TTFT <= 350ms · 99.95% persistence durability',
  },
  {
    id: 'svc-provider',
    name: 'Resilient Provider Router & Fallback Service',
    modulePath: 'app/services/provider_router.py',
    responsibilities: [
      'Route primary inference to Gemini with deadline enforcement and jittered retry policy.',
      'Detect upstream 429/5xx/timeouts and trigger explicit circuit-breaker fallback with error provenance.',
      'Track per-tenant input/output token metering into Redis sliding-window ZSETs.',
    ],
    dependencies: ['Gemini Interactions API', 'Redis Token Limiter', 'OpenTelemetry'],
    slaTarget: 'Fallback cutover <= 120ms on primary error',
  },
  {
    id: 'svc-auth',
    name: 'Identity, Token & Session Service',
    modulePath: 'app/services/auth_service.py',
    responsibilities: [
      'Issue short-lived EdDSA/RS256 JWT access tokens (15m) paired with rotating Redis refresh tokens.',
      'Verify Argon2id user passwords, OIDC/SAML assertions, and SHA-256 hashed machine API keys.',
      'Support instant token family revocation on suspected refresh token reuse.',
    ],
    dependencies: ['PostgreSQL users/api_keys', 'Redis Refresh Store', 'JWKS Vault'],
    slaTarget: 'Token verification p99 <= 4ms',
  },
  {
    id: 'svc-authz',
    name: 'Tenant RBAC/ABAC & RLS Policy Service',
    modulePath: 'app/services/authz_service.py',
    responsibilities: [
      'Evaluate workspace role permissions + resource ownership before service execution.',
      'Execute SET LOCAL app.current_tenant_id on every PostgreSQL transaction for RLS enforcement.',
      'Enforce attenuated Macaroon scopes across both REST dependencies and gRPC interceptors.',
    ],
    dependencies: ['PostgreSQL RLS', 'OPA / Policy Cache (Redis)'],
    slaTarget: 'Zero cross-tenant data leakage · <= 3ms check',
  },
  {
    id: 'svc-grpc-gw',
    name: 'gRPC Execution Gateway & Bidirectional Bridge',
    modulePath: 'app/grpc_services/execution_servicer.py',
    responsibilities: [
      'Serve high-throughput HTTP/2 Protobuf RPCs between FastAPI edge and internal agent workers.',
      'Stream live tool logs, memory deltas, and HITL interrupts over bidirectional gRPC streams.',
      'Expose grpc.health.v1 HealthServicer and Prometheus interceptor metrics.',
    ],
    dependencies: ['grpc.aio', 'Celery Broker', 'Redis Streams'],
    slaTarget: '50,000+ msg/sec per pod · p99 hop <= 4ms',
  },
];

export const GRPC_RPC_CONTRACTS: GrpcRpcSpec[] = [
  {
    rpcName: 'CreateExecutionPlan',
    streamingPattern: 'Unary',
    requestMessage: 'CreatePlanRequest',
    responseMessage: 'ExecutionPlanResponse',
    deadlineMs: 3000,
    idempotent: true,
    useCase: 'FastAPI BFF invokes Planner service with idempotency_key to compile a topological DAG.',
  },
  {
    rpcName: 'StreamInferenceTokens',
    streamingPattern: 'Server Streaming',
    requestMessage: 'InferenceRequest',
    responseMessage: 'stream TokenChunkEvent',
    deadlineMs: 60000,
    idempotent: false,
    useCase: 'Streams incremental tokens, citations, and fallback notices; client context cancel propagates via context.cancelled().',
  },
  {
    rpcName: 'IngestDocumentChunks',
    streamingPattern: 'Client Streaming',
    requestMessage: 'stream DocumentChunkFrame',
    responseMessage: 'IngestionReceipt',
    deadlineMs: 30000,
    idempotent: true,
    useCase: 'Knowledge worker streams parsed PDF layout blocks and AST nodes back to PostgreSQL + pgvector.',
  },
  {
    rpcName: 'AgentControlSession',
    streamingPattern: 'Bidirectional Streaming',
    requestMessage: 'stream ControlFrame',
    responseMessage: 'stream ExecutionTelemetry',
    deadlineMs: 300000,
    idempotent: false,
    useCase: 'Full-duplex control plane for live microVM tool execution, AbortSignal cancel frames, and HITL approvals.',
  },
];

export const AUTH_AND_AUTHZ_SPECS: SecurityControlSpec[] = [
  {
    layer: 'Authentication',
    mechanism: 'Ed25519 / RS256 JWT + Rotating Refresh Token Family',
    implementation: '15-min stateless JWT validated locally via JWKS; 14-day opaque refresh token stored as SHA-256 hash in Redis.',
    enforcementPoint: 'FastAPI Security Dependency + gRPC AuthServerInterceptor (metadata authorization)',
    failureBehavior: '401 Unauthorized / grpc.StatusCode.UNAUTHENTICATED; reuse triggers family wipe.',
  },
  {
    layer: 'Authentication',
    mechanism: 'Machine API Keys (Prefix + SHA-256 Digest)',
    implementation: 'Format cn_live_<8char_id>_<secret>; only HMAC/SHA-256 digest stored in PostgreSQL api_keys.',
    enforcementPoint: 'Ingress SlidingWindowTokenMiddleware + gRPC API-Key validator',
    failureBehavior: 'Immediate 401/429 rejection with zero raw key persistence.',
  },
  {
    layer: 'Authorization',
    mechanism: 'Layered RBAC + ABAC Scope Guards',
    implementation: 'Role matrix (Owner, Admin, Builder, Viewer) combined with resource scope tags (chat:write, jobs:run, admin:audit).',
    enforcementPoint: 'Route-level Depends(require_scopes(...)) and gRPC method metadata policy table',
    failureBehavior: '403 Forbidden / grpc.StatusCode.PERMISSION_DENIED + WORM audit event.',
  },
  {
    layer: 'Authorization',
    mechanism: 'PostgreSQL Row-Level Security (RLS)',
    implementation: 'UnitOfWork sets SET LOCAL app.current_tenant_id = :tid before every query; enforced even against ORM bugs.',
    enforcementPoint: 'PostgreSQL storage engine on conversations, messages, documents, jobs',
    failureBehavior: 'Zero rows returned on tenant mismatch; cross-tenant writes rejected by WITH CHECK.',
  },
];

export const CELERY_JOBS: CeleryJobSpec[] = [
  {
    taskName: 'workers.ingest.parse_and_embed_document',
    queue: 'celery.ingest',
    retryPolicy: 'autoretry_for=(TransientError,), max_retries=5, retry_backoff=True, retry_jitter=True',
    idempotencyKey: 'sha256(tenant_id + doc_id + content_hash)',
    purpose: 'Extracts layout tables, chunks text, embeds via Gemini Embedding 2, and upserts pgvector rows.',
  },
  {
    taskName: 'workers.llm.distill_conversation_memory',
    queue: 'celery.llm',
    retryPolicy: 'max_retries=3, countdown=10, soft_time_limit=45, time_limit=60',
    idempotencyKey: 'conversation_id + turn_seq',
    purpose: 'Summarizes completed conversations into bi-temporal episodic & semantic memory nodes.',
  },
  {
    taskName: 'workers.critical.dispatch_webhook_audit',
    queue: 'celery.critical',
    retryPolicy: 'max_retries=6, exponential_backoff, dlq_queue=celery.dlq',
    idempotencyKey: 'audit_event_uuid',
    purpose: 'Reliably delivers signed HMAC-SHA256 compliance webhooks and escalates failures to DLQ.',
  },
];

export const WEBSOCKET_CHANNELS: WebSocketChannelSpec[] = [
  {
    channel: '/ws/v1/conversations/{conversation_id}',
    direction: 'Bidirectional',
    redisPubSubTopic: 'ws:conv:{tenant_id}:{conversation_id}',
    payloadContract: '{ type: "delta" | "citation" | "abort" | "heartbeat", seq, payload }',
    reconnectStrategy: 'Client reconnects with ?last_seq=N; server replays missed events from Redis Stream (5m TTL).',
  },
  {
    channel: '/ws/v1/jobs/{run_id}/telemetry',
    direction: 'Server -> Client',
    redisPubSubTopic: 'ws:run:{tenant_id}:{run_id}',
    payloadContract: '{ type: "celery_state" | "grpc_step" | "hitl_required", ts, progress }',
    reconnectStrategy: 'Backpressure-bounded asyncio.Queue(maxsize=256) drops stale heartbeats before slow clients.',
  },
];

export const TESTING_STRATEGY_TIERS: TestingLayerSpec[] = [
  {
    tier: '1. Fast Unit Tests',
    tooling: 'pytest + pytest-asyncio + polyfactory + FakeRedis',
    scope: 'Domain services, JWT/RBAC policy rules, provider fallback router, and AbortSignal state transitions.',
    ciGate: '< 8s runtime · >= 90% branch coverage on app/services/',
  },
  {
    tier: '2. PostgreSQL + Redis + Celery Integration',
    tooling: 'pytest + testcontainers (postgres:16, redis:7.2) + celery eager/worker fixture',
    scope: 'Alembic migrations, RLS cross-tenant isolation tests, optimistic locking, and idempotent Celery retries.',
    ciGate: 'Zero unapplied migrations · 100% RLS tenant isolation assertions pass',
  },
  {
    tier: '3. gRPC & SSE Contract / Fault-Injection Tests',
    tooling: 'grpcio-testing + httpx.AsyncClient (ASGITransport)',
    scope: 'All 4 gRPC streaming RPCs, Protobuf buf breaking checks, SSE mid-stream abort, and upstream 503 fallback.',
    ciGate: 'buf breaking pass · 0 leaked asyncio tasks after client disconnect',
  },
  {
    tier: '4. End-to-End Browser Verification',
    tooling: 'Playwright (Chromium) against real backend + persistent store',
    scope: 'Create persistent chat, stream tokens + citations, reload page, test Stop/Abort, and verify error/fallback UI.',
    ciGate: '0 console/network 500 errors · mobile + desktop layout verified',
  },
];

export const DEPLOYMENT_COMPONENTS: DeploymentComponentSpec[] = [
  {
    component: 'FastAPI + SSE/WebSocket Edge Pods',
    runtime: 'Python 3.12 non-root Docker · Gunicorn + UvicornWorker (uvloop)',
    replicasAndScaling: 'HPA 3 -> 24 pods on CPU 65% + active SSE connections metric',
    haAndDrain: 'PodDisruptionBudget minAvailable=2 · preStop 25s graceful SSE/WS drain on SIGTERM',
  },
  {
    component: 'gRPC Agent Execution Pods (grpc.aio)',
    runtime: 'HTTP/2 TLS/mTLS server on :50051 + Envoy/Linkerd L7 load balancing',
    replicasAndScaling: 'HPA 3 -> 16 pods on gRPC concurrent stream queue depth',
    haAndDrain: 'grpc.health.v1 NOT_SERVING flip 10s prior to channel shutdown',
  },
  {
    component: 'Celery Workers + Beat Scheduler',
    runtime: 'Dedicated pools per queue (critical, llm, ingest) + singleton Beat lock in Redis',
    replicasAndScaling: 'KEDA ScaledObject driven by Redis LLEN per queue depth',
    haAndDrain: 'acks_late=True + reject_on_worker_lost=True prevents task loss during spot preemption',
  },
  {
    component: 'PostgreSQL 16 + PgBouncer & Redis Cluster',
    runtime: 'Managed Multi-AZ Primary + Read Replica + PgBouncer transaction pool; Redis Sentinel/Cluster',
    replicasAndScaling: 'PgBouncer 500 client conns -> 60 DB conns; Redis partitioned across 3 shards',
    haAndDrain: 'Automated < 30s Multi-AZ failover + PITR WAL archiving every 60s',
  },
];

export const GRPC_MASTER_PROTO_CODE = `syntax = "proto3";
package condor.v1;

import "google/protobuf/timestamp.proto";

service AgentExecutionService {
  // 1. Unary: synchronous topological plan creation
  rpc CreateExecutionPlan(CreatePlanRequest) returns (ExecutionPlanResponse);

  // 2. Server Streaming: real-time LLM token chunks + citations + fallback notice
  rpc StreamInferenceTokens(InferenceRequest) returns (stream TokenChunkEvent);

  // 3. Client Streaming: high-throughput document chunk & AST ingestion
  rpc IngestDocumentChunks(stream DocumentChunkFrame) returns (IngestionReceipt);

  // 4. Bidirectional Streaming: full-duplex agent control, abort & HITL approvals
  rpc AgentControlSession(stream ControlFrame) returns (stream ExecutionTelemetry);
}

message CreatePlanRequest {
  string tenant_id = 1;
  string conversation_id = 2;
  string objective = 3;
  string idempotency_key = 4;
}

message ExecutionPlanResponse {
  string plan_id = 1;
  repeated string step_ids = 2;
  int32 estimated_tokens = 3;
}

message InferenceRequest {
  string tenant_id = 1;
  string conversation_id = 2;
  string prompt = 3;
  string model_preference = 4;
  bool allow_fallback = 5;
}

message CitationRef {
  string id = 1;
  string title = 2;
  string section = 3;
  string excerpt = 4;
  double score = 5;
}

message TokenChunkEvent {
  uint64 seq = 1;
  string delta_text = 2;
  string active_model = 3;
  bool fallback_used = 4;
  repeated CitationRef citations = 5;
  bool is_final = 6;
}

message DocumentChunkFrame {
  string doc_id = 1;
  uint32 chunk_index = 2;
  bytes content_utf8 = 3;
  string sha256_checksum = 4;
}

message IngestionReceipt {
  string doc_id = 1;
  uint32 accepted_chunks = 2;
  google.protobuf.Timestamp committed_at = 3;
}

message ControlFrame {
  oneof action {
    string start_run_id = 1;
    string abort_run_id = 2;
    bool hitl_approved = 3;
  }
}

message ExecutionTelemetry {
  string run_id = 1;
  string state = 2;
  string detail = 3;
  google.protobuf.Timestamp emitted_at = 4;
}`;

export const GRPC_ASYNC_SERVER_CODE = `import asyncio
import logging
import grpc
from grpc_health.v1 import health, health_pb2, health_pb2_grpc
from condor.v1 import agent_execution_pb2 as pb2
from condor.v1 import agent_execution_pb2_grpc as pb2_grpc

class AuthAndTelemetryInterceptor(grpc.aio.ServerInterceptor):
    """Validates Bearer JWT/API-key metadata and propagates OpenTelemetry tenant context."""
    async def intercept_service(self, continuation, handler_call_details):
        meta = dict(handler_call_details.invocation_metadata or [])
        method = handler_call_details.method
        if method.startswith("/grpc.health.v1.Health/"):
            return await continuation(handler_call_details)

        token = meta.get("authorization", "").removeprefix("Bearer ").strip()
        tenant_id = meta.get("x-tenant-id", "")
        if not token or not tenant_id:
            async def deny_unauthenticated(request, context):
                await context.abort(grpc.StatusCode.UNAUTHENTICATED, "Missing token or x-tenant-id")
            return grpc.unary_unary_rpc_method_handler(deny_unauthenticated)
        return await continuation(handler_call_details)

class AgentExecutionServicer(pb2_grpc.AgentExecutionServiceServicer):
    async def StreamInferenceTokens(self, request, context):
        # Propagate client deadline / cancellation directly to provider stream
        cancel_event = asyncio.Event()
        context.add_done_callback(lambda _: cancel_event.set())

        seq = 0
        try:
            async for chunk in provider_router.stream_with_fallback(
                prompt=request.prompt,
                allow_fallback=request.allow_fallback,
                cancel_event=cancel_event,
            ):
                if context.cancelled():
                    break
                seq += 1
                yield pb2.TokenChunkEvent(
                    seq=seq,
                    delta_text=chunk.text,
                    active_model=chunk.model,
                    fallback_used=chunk.fallback_used,
                    is_final=False,
                )
        except asyncio.CancelledError:
            logging.info("gRPC stream aborted cleanly by client for %s", request.conversation_id)
            raise

    async def AgentControlSession(self, request_iterator, context):
        async for frame in request_iterator:
            if frame.HasField("abort_run_id"):
                await execution_manager.cancel(frame.abort_run_id)
                yield pb2.ExecutionTelemetry(run_id=frame.abort_run_id, state="ABORTED", detail="Signal propagated")
            elif frame.HasField("hitl_approved"):
                yield pb2.ExecutionTelemetry(run_id="active", state="RESUMED", detail=f"HITL={frame.hitl_approved}")

async def serve_grpc() -> None:
    server = grpc.aio.server(
        interceptors=[AuthAndTelemetryInterceptor()],
        options=[
            ("grpc.keepalive_time_ms", 15_000),
            ("grpc.keepalive_timeout_ms", 5_000),
            ("grpc.max_concurrent_streams", 256),
            ("grpc.max_receive_message_length", 16 * 1024 * 1024),
        ],
    )
    pb2_grpc.add_AgentExecutionServiceServicer_to_server(AgentExecutionServicer(), server)

    health_servicer = health.aio.HealthServicer()
    health_pb2_grpc.add_HealthServicer_to_server(health_servicer, server)
    await health_servicer.set("", health_pb2.HealthCheckResponse.SERVING)

    server.add_secure_port("[::]:50051", load_mtls_server_credentials())
    await server.start()
    await server.wait_for_termination()`;

export const FASTAPI_OPENAPI_CODE = `from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

class CitationSchema(BaseModel):
    id: str = Field(..., examples=["C1"])
    title: str
    section: str
    excerpt: str
    score: float = Field(..., ge=0.0, le=1.0)

class ChatStreamRequest(BaseModel):
    conversation_id: str
    message: str = Field(..., min_length=1, max_length=8000)
    allow_fallback: bool = True
    simulate_primary_error: bool = False

class ProblemDetail(BaseModel):
    type: str = "https://condor.ai/errors/provider-failure"
    title: str
    status: int
    detail: str
    instance: str

app = FastAPI(
    title="Condor Nexus Backend API",
    version="1.0.0",
    responses={422: {"model": ProblemDetail}, 502: {"model": ProblemDetail}},
)

@app.post(
    "/api/v1/chat/stream",
    summary="Stream grounded assistant reply via SSE",
    responses={200: {"content": {"text/event-stream": {}}}},
)
async def stream_chat(
    payload: ChatStreamRequest,
    request: Request,
    principal: Principal = Depends(require_scopes("chat:write")),
):
    async def event_generator():
        async for ev in chat_service.stream_turn(
            tenant_id=principal.tenant_id,
            req=payload,
            is_disconnected=request.is_disconnected,
        ):
            yield f"event: {ev.type}\\ndata: {ev.model_dump_json()}\\n\\n"
    return StreamingResponse(event_generator(), media_type="text/event-stream")`;
