export type RequirementCategory =
  | 'Functional'
  | 'Non-Functional'
  | 'UX'
  | 'Security'
  | 'Scalability'
  | 'AI';

export type RequirementPriority = 'P0' | 'P1' | 'P2';

export interface PrdGoal {
  id: string;
  objective: string;
  targetMetric: string;
  timeframe: string;
}

export interface PrdUserStory {
  id: string;
  persona: string;
  priority: RequirementPriority;
  story: string;
  acceptanceCriteria: string[];
}

export interface PrdRequirement {
  id: string;
  category: RequirementCategory;
  priority: RequirementPriority;
  subsystem: string;
  title: string;
  specification: string;
  verificationMethod: string;
}

export interface PrdSuccessMetric {
  category: string;
  metric: string;
  baseline: string;
  seriesATarget: string;
  telemetrySource: string;
}

export interface OrchestrationNode {
  id: string;
  code: string;
  name: string;
  layer: string;
  responsibility: string;
  stateContract: string;
  concurrencyModel: string;
  failureBoundary: string;
}

export interface SelfCorrectionStage {
  step: string;
  name: string;
  actor: string;
  mechanism: string;
  exitCondition: string;
}

export interface SelfCorrectionTrace {
  id: string;
  shortTitle: string;
  title: string;
  triggerFailure: string;
  oracleSignal: string;
  diagnosticAttribution: string;
  correctiveAction: string;
  convergenceResult: string;
  iterationsUsed: string;
}

export interface ToolExecutionStep {
  step: string;
  component: string;
  operation: string;
  securityControl: string;
  latencyOverhead: string;
}

export interface ToolRiskTier {
  tier: string;
  classification: string;
  examples: string;
  tokenScope: string;
  approvalPolicy: string;
  auditRequirement: string;
}
