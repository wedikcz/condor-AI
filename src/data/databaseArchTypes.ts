export type DbPartitionStrategy =
  | 'Declarative Range (Monthly)'
  | 'Declarative Range (Quarterly)'
  | 'Non-Partitioned (B-Tree Sharded by org_id)';

export interface ColumnDefinition {
  name: string;
  type: string;
  nullable: boolean;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  references?: string;
  defaultValue?: string;
  description: string;
}

export interface TableIndex {
  name: string;
  type: 'B-Tree' | 'GIN' | 'HNSW (Cosine)' | 'Partial B-Tree';
  columns: string[];
  rationale: string;
}

export interface TableConstraint {
  name: string;
  type: 'PRIMARY KEY' | 'FOREIGN KEY' | 'UNIQUE' | 'CHECK';
  definition: string;
}

export type TableCategory =
  | 'Core Tenancy & Auth'
  | 'Knowledge & Documents'
  | 'Agent Execution & Workflow'
  | 'Observability & Audit';

export interface DbTableSpec {
  tableName: string;
  category: TableCategory;
  description: string;
  estimatedGrowth: string;
  partitionStrategy: DbPartitionStrategy;
  columns: ColumnDefinition[];
  indexes: TableIndex[];
  constraints: TableConstraint[];
}

export interface ErRelationship {
  sourceTable: string;
  targetTable: string;
  cardinality: '1:1' | '1:N' | 'N:M';
  foreignKey: string;
  onDelete: 'CASCADE' | 'SET NULL' | 'RESTRICT';
  businessMeaning: string;
}

export interface PartitioningPlan {
  tableName: string;
  partitionKey: string;
  interval: string;
  retentionPeriod: string;
  archivalTarget: string;
  maintenanceJob: string;
}

export interface BackupStrategyItem {
  tier: string;
  mechanism: string;
  frequency: string;
  retention: string;
  storageTarget: string;
  rpoImpact: string;
}

export interface DisasterRecoveryPhase {
  phase: string;
  slaTarget: string;
  actions: string[];
  verificationCriteria: string;
}
