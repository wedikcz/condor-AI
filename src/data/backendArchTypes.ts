export interface FolderEntry {
  path: string;
  layer: 'API & Transport' | 'Domain & Services' | 'Data & Workers' | 'gRPC & Protos' | 'Tests & Deploy';
  purpose: string;
  keyModules: string[];
}

export interface BackendServiceSpec {
  id: string;
  name: string;
  modulePath: string;
  responsibilities: string[];
  dependencies: string[];
  slaTarget: string;
}

export interface GrpcRpcSpec {
  rpcName: string;
  streamingPattern: 'Unary' | 'Server Streaming' | 'Client Streaming' | 'Bidirectional Streaming';
  requestMessage: string;
  responseMessage: string;
  deadlineMs: number;
  idempotent: boolean;
  useCase: string;
}

export interface SecurityControlSpec {
  layer: 'Authentication' | 'Authorization';
  mechanism: string;
  implementation: string;
  enforcementPoint: string;
  failureBehavior: string;
}

export interface CeleryJobSpec {
  taskName: string;
  queue: 'celery.critical' | 'celery.llm' | 'celery.ingest';
  retryPolicy: string;
  idempotencyKey: string;
  purpose: string;
}

export interface WebSocketChannelSpec {
  channel: string;
  direction: 'Server -> Client' | 'Client -> Server' | 'Bidirectional';
  redisPubSubTopic: string;
  payloadContract: string;
  reconnectStrategy: string;
}

export interface TestingLayerSpec {
  tier: string;
  tooling: string;
  scope: string;
  ciGate: string;
}

export interface DeploymentComponentSpec {
  component: string;
  runtime: string;
  replicasAndScaling: string;
  haAndDrain: string;
}
