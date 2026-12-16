export type GatewayChannelStatus = 'HEALTHY' | 'DEGRADED' | 'CIRCUIT_OPEN' | 'MAINTENANCE';

export type AgentTaskPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL_P0';

export type AIHackOpsThreatLevel = 'CLEAN' | 'LOW_RISK' | 'SUSPICIOUS' | 'BLOCKED_CRITICAL';

export interface GrpcServiceMethod {
  name: string;
  rpcType: 'UNARY' | 'SERVER_STREAMING' | 'CLIENT_STREAMING' | 'BIDI_STREAMING';
  requestType: string;
  responseType: string;
  description: string;
  latencySlaMs: number;
}

export interface GrpcServiceContract {
  serviceName: string;
  package: string;
  port: number;
  methods: GrpcServiceMethod[];
}

export interface GatewayProxyChannel {
  channelId: string;
  targetAddress: string;
  protocol: 'gRPC/HTTP2' | 'gRPC-Web' | 'UnixDomainSocket';
  status: GatewayChannelStatus;
  activeStreams: number;
  latencyP99Ms: number;
  circuitBreakerTripped: boolean;
  consecutiveFailures: number;
  weight: number;
}

export interface AgentDispatchPayload {
  taskId?: string;
  agentId: string;
  goal: string;
  priority: AgentTaskPriority;
  maxExecutionTimeSec: number;
  tokenBudget: number;
  allocatedMemoryMb: number;
  sandboxIsolation: 'MICRO_VM' | 'CONTAINER' | 'PROCESS_ISOLATED';
  allowLevel3SideEffects: boolean;
  idempotencyKey?: string;
}

export interface AgentDispatchResponse {
  taskId: string;
  status: 'ACCEPTED' | 'QUEUED' | 'RUNNING' | 'REJECTED_POLICY';
  assignedNode: string;
  macaroonToken: string;
  estimatedCompletionMs: number;
  gRpcChannel: string;
  threatAssessment: {
    status: AIHackOpsThreatLevel;
    detectedPatterns: string[];
    riskScore: number;
  };
  timestamp: string;
}

export interface AgentInferenceStreamEvent {
  step: number;
  timestamp: string;
  agentNode: string;
  eventType: 'THOUGHT' | 'TOOL_CALL' | 'TOOL_RESULT' | 'ORACLE_VERIFY' | 'COMPLETED' | 'SECURITY_TRIPWIRE';
  content: string;
  tokensConsumed: number;
  executionMs: number;
}

export interface WebhookEventPayload {
  eventId: string;
  eventType: 'TOOL_ASYNC_COMPLETED' | 'HITL_HUMAN_APPROVAL' | 'CONTAINER_ALERT' | 'GITHUB_WEBHOOK';
  sourceSystem: string;
  payload: Record<string, unknown>;
  timestamp: string;
  hmacSignature?: string;
}

export interface WebhookVerificationResult {
  valid: boolean;
  computedSignature: string;
  receivedSignature?: string;
  reason?: string;
  processedAt: string;
}

export interface AIHackOpsThreatLog {
  id: string;
  timestamp: string;
  category: 'PROMPT_INJECTION' | 'TOKEN_EXHAUSTION' | 'SANDBOX_ESCAPE' | 'EXFILTRATION_SSRF' | 'WORM_AUDIT';
  severity: 'INFO' | 'WARN' | 'CRITICAL';
  sourceIp: string;
  targetAgent: string;
  rawPayloadSample: string;
  mitigationAction: 'BLOCKED' | 'FLAGGED_MONITORED' | 'SANDBOX_CONTAINED' | 'QUARANTINED';
  forensicHash: string;
}
