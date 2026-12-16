export type ResearchComponentId =
  | 'search-engine'
  | 'source-evaluation'
  | 'reranking'
  | 'citation'
  | 'fact-verification';

export type ReliabilityTier =
  | 'Tier 1: Primary & Peer-Reviewed'
  | 'Tier 2: Established Technical & Trade'
  | 'Tier 3: Community & Unverified Blogs'
  | 'Tier 4: SEO Farm / Quarantined';

export type NliStance = 'ENTAILMENT' | 'CONTRADICTION' | 'NEUTRAL';

export interface ResearchComponentSpec {
  id: ResearchComponentId;
  order: string;
  name: string;
  tagline: string;
  openSourceStack: string;
  latencyBudget: string;
  throughputTarget: string;
  primaryResponsibility: string;
  inputContract: string;
  outputContract: string;
  engineeringDetails: string[];
  failureFallback: string;
}

export interface ResearchWorkflowStage {
  stage: number;
  name: string;
  layer: string;
  executionModel: string;
  operation: string;
  gateCondition: string;
  p95Latency: string;
}

export interface ResearchDataModelSpec {
  id: string;
  name: string;
  layer: string;
  storageTarget: string;
  purpose: string;
  pydanticSchema: string;
  sqlOrIndexDdl: string;
}

export interface TrustFactorSpec {
  symbol: string;
  factor: string;
  weight: string;
  range: string;
  formula: string;
  rationale: string;
}

export interface ContradictionProtocolSpec {
  id: string;
  conflictType: string;
  detectionSignal: string;
  resolutionRule: string;
  confidenceThreshold: string;
  exampleResolution: string;
}

export interface SourceReliabilityTierSpec {
  tier: ReliabilityTier;
  priorTrust: string;
  freshnessHalfLife: string;
  allowedDomainsExample: string;
  crawlAndVerificationPolicy: string;
  quarantineTrigger: string;
}

export interface ScenarioSourceHit {
  sourceId: string;
  citationNumber: number;
  title: string;
  domain: string;
  tier: ReliabilityTier;
  publishedDate: string;
  authorityScore: number;
  primaryProvenance: boolean;
  ageDays: number;
  corroborations: number;
  contradictions: number;
  spamRisk: number;
  excerpt: string;
  contentHash: string;
}

export interface ScenarioEvidenceLink {
  sourceId: string;
  citationNumber: number;
  stance: NliStance;
  nliConfidence: number;
  charSpan: string;
  verbatimQuote: string;
}

export interface ScenarioClaim {
  claimId: string;
  claimText: string;
  verificationStatus: 'Verified' | 'Contradiction Resolved' | 'Rejected (Ungrounded)';
  resolutionSummary: string;
  evidenceLinks: ScenarioEvidenceLink[];
}

export interface VerificationScenario {
  id: string;
  title: string;
  query: string;
  queryIntent: string;
  synthesizedAnswer: string;
  sources: ScenarioSourceHit[];
  claims: ScenarioClaim[];
}
