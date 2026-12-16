export type ManusFsmStateId =
  | 'CREATED'
  | 'PLANNING'
  | 'DECOMPOSING'
  | 'EXECUTING'
  | 'AWAITING_APPROVAL'
  | 'VERIFYING'
  | 'RECOVERING'
  | 'MEMORY_SYNC'
  | 'COMPLETED'
  | 'FAILED_HALTED';

export interface StateMachineStateSpec {
  id: ManusFsmStateId;
  phaseLabel: string;
  description: string;
  entryInvariant: string;
  allowedNextStates: ManusFsmStateId[];
  checkpointPolicy: string;
  timeoutSla: string;
}

export interface ExecutionSubsystemSpec {
  code: string;
  name: string;
  role: string;
  runtimeStack: string;
  inputArtifacts: string[];
  outputArtifacts: string[];
  guardrails: string[];
}

export interface TaskLifecycleStageSpec {
  stage: number;
  capability:
    | 'Create Plan'
    | 'Decompose Plan'
    | 'Execute Tasks'
    | 'Verify Results'
    | 'Recover Failures'
    | 'Update Memory';
  actor: string;
  mechanism: string;
  stateTransition: string;
  persistenceTarget: string;
  slaTarget: string;
}

export interface HumanApprovalPolicySpec {
  riskTier: 'L0 · Read-Only' | 'L1 · Idempotent Write' | 'L2 · External Mutation' | 'L3 · Destructive / Financial';
  triggerCondition: string;
  capabilityTokenTtl: string;
  langGraphInterruptBehavior: string;
  approverRole: string;
  escalationSla: string;
}

export interface LangGraphEdgeSpec {
  fromNode: string;
  condition: string;
  toNode: string;
  rationale: string;
}

export interface FailureRecoveryFlowSpec {
  id: string;
  failureCategory: string;
  detectionSignal: string;
  recoveryStrategy: string;
  checkpointRewindTarget: string;
  maxRetries: number;
  circuitBreakerAction: string;
}

export interface ManusDbTableSpec {
  tableName: string;
  purpose: string;
  primaryKey: string;
  foreignKeys: string;
  indexes: string[];
  ddl: string;
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface JsonSchemaFieldRule {
  field: string;
  expectedType: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  enumValues?: string[];
  description: string;
}

export interface FastApiEndpointSpec {
  id: string;
  method: HttpMethod;
  path: string;
  summary: string;
  authScope: string;
  lifecycleStage: string;
  pathParamDefaults: Record<string, string>;
  requestRules: JsonSchemaFieldRule[];
  responseRules: JsonSchemaFieldRule[];
  sampleRequestBody: string;
  invalidRequestBody: string;
  sampleSuccessStatus: number;
  sampleSuccessResponse: Record<string, unknown>;
}
