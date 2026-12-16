export type AgentRoleId =
  | 'research'
  | 'planner'
  | 'memory'
  | 'builder'
  | 'reviewer'
  | 'security'
  | 'knowledge'
  | 'devops';

export interface MultiAgentSpec {
  id: AgentRoleId;
  order: string;
  name: string;
  plane: 'Cognitive & Planning' | 'Memory & Knowledge' | 'Execution & Delivery' | 'Governance & Reliability';
  primaryModel: string;
  mission: string;
  responsibilities: string[];
  inputs: string[];
  outputs: string[];
  tools: string[];
  memory: string;
  kpis: string[];
  failureModes: string[];
}

export interface LangGraphRouteEdge {
  fromNode: string;
  condition: string;
  toNode: string;
  handoffPayload: string;
}

export interface RedisTierQuota {
  id: 'free' | 'pro' | 'enterprise';
  label: string;
  windowSeconds: number;
  maxRequestsPerWindow: number;
  maxTokensPerWindow: number;
  burstAllowance: string;
}

export interface AiMiddlewareToolSpec {
  id: string;
  name: string;
  endpoint: string;
  requiredScope: string;
  estimatedTokens: number;
  latencyMs: number;
  description: string;
}

export interface SlidingWindowEntry {
  requestId: string;
  toolId: string;
  toolName: string;
  tokens: number;
  timestampMs: number;
}

export interface SlidingWindowSimulationState {
  nowMs: number;
  entries: SlidingWindowEntry[];
  lastResponse: SlidingWindowDecision | null;
  totalAllowed: number;
  totalBlocked: number;
}

export interface SlidingWindowDecision {
  allowed: boolean;
  statusCode: 200 | 429;
  reason: string;
  activeRequestCount: number;
  activeTokenCount: number;
  remainingRequests: number;
  remainingTokens: number;
  retryAfterSeconds: number;
  redisCommands: string[];
  headers: Record<string, string>;
  responseBody: Record<string, unknown>;
}
