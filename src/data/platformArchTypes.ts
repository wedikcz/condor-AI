export type PlatformCategory =
  | 'Containers & Docker'
  | 'Kubernetes & Service Mesh'
  | 'Infrastructure as Code'
  | 'CI/CD & Supply Chain'
  | 'Observability & Telemetry'
  | 'Disaster Recovery & BCDR'
  | 'Security Hardening & Zero-Trust'
  | 'Production Deployment';

export type RepoSection =
  | 'Apps & Services'
  | 'Packages & Shared'
  | 'Infrastructure & K8s'
  | 'Observability'
  | 'CI/CD & Tooling';

export interface DockerServiceSpec {
  service: string;
  baseImage: string;
  multiStageStages: string[];
  securityControls: string[];
  cachingStrategy: string;
  runtimeUser: string;
  dockerfileSnippet: string;
}

export interface K8sWorkloadSpec {
  name: string;
  kind: 'Deployment' | 'StatefulSet' | 'DaemonSet' | 'Ingress/Gateway' | 'NetworkPolicy';
  namespace: string;
  replicasOrScale: string;
  resourceLimits: { cpu: string; memory: string };
  haAndPdb: string;
  storageOrNetwork: string;
  manifestSnippet: string;
}

export interface TerraformModuleSpec {
  moduleName: string;
  cloudProvider: 'GCP' | 'AWS' | 'Multi-Cloud';
  purpose: string;
  managedResources: string[];
  stateBackend: string;
  tfCodeSnippet: string;
}

export interface CiCdStageSpec {
  stage: string;
  runner: string;
  tooling: string;
  enforcedGates: string[];
  artifactProduced: string;
}

export interface ObservabilityComponentSpec {
  pillar: 'Monitoring (Prometheus)' | 'Logging (Loki)' | 'Tracing (OpenTelemetry)' | 'Dashboards (Grafana)';
  technology: string;
  dataIngest: string;
  queryLanguage: string;
  alertingOrSLO: string;
  sampleConfig: string;
}

export interface DisasterRecoveryTierSpec {
  component: string;
  rpo: string;
  rto: string;
  replicationMechanism: string;
  backupCadence: string;
  failoverPlaybook: string;
}

export interface SecurityControlSpec {
  domain: string;
  standardOrFramework: string;
  controlMeasure: string;
  implementationTool: string;
  auditEvidence: string;
}

export interface RepoFileNode {
  path: string;
  section: RepoSection;
  languageOrType: string;
  purpose: string;
  criticalDependencies: string[];
}

export interface ImplementationPhase {
  phase: number;
  name: string;
  focusArea: string;
  keyDeliverables: string[];
  exitCriteria: string;
}

export interface AdaptiveGrpcSimulationState {
  concurrency: number;
  p99LatencyMs: number;
  circuitBreakerState: 'CLOSED' | 'HALF_OPEN' | 'OPEN';
  loadSheddingActive: boolean;
  rateLimitTokensRemaining: number;
  history: Array<{
    id: string;
    rpc: string;
    status: 'OK' | 'RESOURCE_EXHAUSTED' | 'CIRCUIT_OPEN' | 'DEADLINE_EXCEEDED' | 'FALLBACK_OK';
    latencyMs: number;
    tokensUsed: number;
    interceptorActions: string[];
    timestamp: string;
  }>;
}
