export type ExecutionNodeStatus =
  | 'idle'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'retrying'
  | 'paused_for_approval';

export interface LangGraphNodeSpec {
  id: string;
  name: string;
  role: string;
  model: string;
  responsibilities: string[];
  inputChannels: string[];
  outputChannels: string[];
  errorFallbackEdge: string;
}

export interface WorkerQueueSpec {
  queueName: string;
  priority: 'P0 Critical' | 'P1 Normal' | 'P2 Background';
  backend: 'Redis Stream' | 'Celery with Redis Broker';
  concurrencyModel: string;
  prefetchCount: number;
  autoscalingTrigger: string;
  maxWaitSla: string;
}

export interface FirecrackerSandboxSpec {
  subsystem: string;
  isolationLayer: string;
  bootTime: string;
  memoryLimit: string;
  cpuQuota: string;
  filesystem: string;
  networkPolicy: string;
  securityControls: string[];
}

export interface WebSocketTelemetryEvent {
  eventType:
    | 'task_created'
    | 'step_start'
    | 'tool_invoked'
    | 'sandbox_executing'
    | 'validation_failed'
    | 'self_correction_triggered'
    | 'diff_generated'
    | 'step_completed'
    | 'task_completed';
  timestamp: string;
  node: string;
  payload: Record<string, any>;
}

export interface SimulationStep {
  stepIndex: number;
  nodeId: string;
  nodeName: string;
  actionDescription: string;
  toolCalled?: string;
  sandboxStatus?: 'Compiling' | 'Running Tests' | 'Assertion Error' | 'Tests Passed' | 'Clean';
  tokensDelta: number;
  latencyMs: number;
  logMessage: string;
  isSelfCorrectionAttempt?: boolean;
  diffSnippet?: {
    filename: string;
    beforeCode: string;
    afterCode: string;
    compilerError?: string;
    criticVerdict?: string;
  };
}

export interface SimulationWorkflow {
  id: string;
  title: string;
  category: string;
  description: string;
  initialObjective: string;
  steps: SimulationStep[];
}
