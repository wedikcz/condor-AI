export type ArchitectureLayer =
  | 'Edge & Ingress'
  | 'Application & API'
  | 'Cognitive & LangGraph'
  | 'Data & Storage'
  | 'Execution Sandbox'
  | 'Security & Observability';

export interface SystemService {
  id: string;
  code: string;
  name: string;
  layer: ArchitectureLayer;
  techStack: string;
  scaleType: 'Stateless HPA' | 'Stateful StatefulSet' | 'DaemonSet' | 'Serverless Job';
  primaryResponsibility: string;
  interfaces: string[];
  dependencies: string[];
  sla: string;
}

export interface SystemDataFlow {
  id: string;
  title: string;
  initiator: string;
  description: string;
  steps: {
    sequence: number;
    from: string;
    to: string;
    protocol: string;
    payload: string;
    securityCheck: string;
    latencyTarget: string;
  }[];
}

export interface SecurityZone {
  id: string;
  name: string;
  trustLevel: 'Public Untrusted' | 'DMZ' | 'Internal Trusted' | 'Restricted Data Plane' | 'Isolated Sandbox';
  ingressPolicy: string;
  egressPolicy: string;
  components: string[];
  isolationControls: string[];
}

export interface DeploymentModule {
  id: string;
  moduleName: string;
  infraTool: 'Terraform' | 'Helm / K8s' | 'Docker';
  targetResource: string;
  haTopology: string;
  scalingPolicy: string;
}

export interface HighAvailabilityItem {
  subsystem: string;
  rpo: string;
  rto: string;
  haStrategy: string;
  failoverMechanism: string;
  resilienceValidation: string;
}

export interface FailureRecoveryItem {
  failureScenario: string;
  affectedLayer: ArchitectureLayer;
  detectionSignal: string;
  automatedRemediation: string;
  fallbackState: string;
}

export interface ObservabilityPillar {
  pillar: 'Metrics' | 'Traces' | 'Logs' | 'Security & Cost WORM';
  technology: string;
  retention: string;
  samplingOrGranularity: string;
  alertingThresholds: string;
}
