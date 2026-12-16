export type MemoryScope =
  | 'user memory'
  | 'project memory'
  | 'agent memory'
  | 'vector memory'
  | 'conversational memory';

export type StorageSubstrate =
  | 'Redis 7 Cluster & Streams (L1 Ephemeral / Hot)'
  | 'PostgreSQL 16 + pgvector (L2 Persistent ACID & Vector)'
  | 'Encrypted Object Storage (L3 Cold / Parquet WORM)';

export interface MemoryScopeSpec {
  id: string;
  scope: MemoryScope;
  title: string;
  substrate: StorageSubstrate;
  ttlAndRetention: string;
  schemaModel: string;
  primaryKeyPattern: string;
  description: string;
  businessExample: string;
  privacyAndAcl: string;
}

export interface MemoryLifecyclePhase {
  phaseNumber: number;
  name: string;
  subsystem: string;
  triggerEvent: string;
  operation: string;
  latencyBudget: string;
  slaTarget: string;
}

export interface RetrievalStep {
  step: number;
  stageName: string;
  technology: string;
  queryAction: string;
  scoringOutput: string;
  latency: string;
}

export interface RankingParameter {
  factor: string;
  weight: number; // e.g. 0.40 for similarity
  formula: string;
  rationale: string;
  exampleValue: string;
}

export interface MemoryUpdateStrategyItem {
  scenario: string;
  writePattern: 'Write-Through' | 'Write-Back (CDC)' | 'Bi-Temporal Supersession';
  lockingMechanism: string;
  conflictResolution: string;
  consistencyModel: string;
}

export interface MemoryPruningStrategyItem {
  tier: string;
  pruningCondition: string;
  actionTaken: string;
  schedule: string;
  dataPreservation: string;
}
