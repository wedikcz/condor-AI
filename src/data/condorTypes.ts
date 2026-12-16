export type RoadmapHorizon = 'MVP' | 'Enterprise' | 'Future';

export type RoadmapTrack =
  | 'Core Kernel'
  | 'Memory & Docs'
  | 'Agents & Workflows'
  | 'Security & Infra';

export type ArchitecturePlane =
  | 'Cognitive & Reasoning'
  | 'Memory & Document Mesh'
  | 'Execution & Engineering'
  | 'Security, Governance & Infra';

export interface ExecutiveMetric {
  label: string;
  value: string;
  context: string;
}

export interface ProductPillar {
  id: string;
  index: string;
  name: string;
  domainOrigin: string;
  thesis: string;
  architecturalPrimitive: string;
  reliabilityTarget: string;
  interfaces: string[];
  synergies: string[];
  failureMitigation: string;
}

export interface UserPersona {
  id: string;
  shortLabel: string;
  role: string;
  segment: string;
  primaryPain: string;
  dailyWorkflow: string;
  trustRequirement: string;
  targetOutcome: string;
}

export interface SystemCapability {
  id: string;
  code: string;
  name: string;
  plane: ArchitecturePlane;
  horizon: RoadmapHorizon;
  summary: string;
  technicalSpec: string;
  slaTarget: string;
}

export interface ExecutionStep {
  stepNumber: string;
  subsystem: string;
  action: string;
  artifact: string;
  verificationGate: string;
  latencyBudget: string;
}

export interface ExecutionScenario {
  id: string;
  shortTitle: string;
  title: string;
  persona: string;
  objective: string;
  summaryOutcome: string;
  steps: ExecutionStep[];
}

export interface RoadmapMilestone {
  id: string;
  horizon: RoadmapHorizon;
  window: string;
  track: RoadmapTrack;
  title: string;
  deliverables: string[];
  exitGate: string;
  dependencies: string[];
}

export interface CompetitiveRow {
  dimension: string;
  condorNexus: string;
  frontierChat: string;
  codingIde: string;
  agentFrameworks: string;
  enterpriseRag: string;
}

export interface StrategicMoat {
  index: string;
  title: string;
  mechanism: string;
  compoundingEffect: string;
}
