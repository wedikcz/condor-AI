import type {
  BackupStrategyItem,
  DbTableSpec,
  DisasterRecoveryPhase,
  ErRelationship,
  PartitioningPlan,
} from './databaseArchTypes';

export const DATABASE_ARCH_META = {
  engine: 'PostgreSQL 16.4 Enterprise',
  extensions: ['uuid-ossp', 'vector (0.7.4)', 'pg_trgm', 'btree_gist'],
  embeddingDimensions: 768, // Gemini text-embedding-004 standard dimensions
  multiTenantArchitecture: 'Shared Database, Isolated Schemas / Row-Level Security with Tenant ID bitmap filtering',
};

export const DB_TABLES: DbTableSpec[] = [
  {
    tableName: 'organizations',
    category: 'Core Tenancy & Auth',
    description: 'Top-level enterprise tenant boundary. Enforces billing, quota limits, and data sovereignty policies.',
    estimatedGrowth: '1,000 – 10,000 enterprise tenants',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Unique organization identifier' },
      { name: 'slug', type: 'VARCHAR(64)', nullable: false, description: 'URL-friendly unique tenant slug' },
      { name: 'name', type: 'VARCHAR(255)', nullable: false, description: 'Legal enterprise entity name' },
      { name: 'tier', type: 'VARCHAR(32)', nullable: false, defaultValue: "'enterprise'", description: 'Pricing tier (starter, scale, enterprise, sovereign)' },
      { name: 'data_residency_region', type: 'VARCHAR(32)', nullable: false, defaultValue: "'us-east-1'", description: 'Cloud region constraint for VPC data isolation' },
      { name: 'settings', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Tenant settings, SSO configs, and DLP policies' },
      { name: 'monthly_budget_usd', type: 'NUMERIC(10,2)', nullable: false, defaultValue: '5000.00', description: 'Hard cost ceiling for AI inference' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation timestamp' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Last modification timestamp' },
      { name: 'deleted_at', type: 'TIMESTAMPTZ', nullable: true, description: 'Soft-deletion timestamp for GDPR tombstones' },
    ],
    indexes: [
      { name: 'idx_orgs_slug_unique', type: 'B-Tree', columns: ['slug'], rationale: 'Fast tenant lookup during subdomain/slug routing' },
      { name: 'idx_orgs_settings_gin', type: 'GIN', columns: ['settings'], rationale: 'Querying dynamic tenant policy flags in JSONB' },
    ],
    constraints: [
      { name: 'pk_organizations', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'uq_organizations_slug', type: 'UNIQUE', definition: 'UNIQUE (slug)' },
      { name: 'chk_orgs_budget_positive', type: 'CHECK', definition: 'CHECK (monthly_budget_usd >= 0)' },
    ],
  },
  {
    tableName: 'users',
    category: 'Core Tenancy & Auth',
    description: 'Human enterprise users, service accounts, and administrators within an organization.',
    estimatedGrowth: '100,000 – 1,000,000 active accounts',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Unique user identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Parent organization reference' },
      { name: 'email', type: 'VARCHAR(255)', nullable: false, description: 'Corporate email address' },
      { name: 'full_name', type: 'VARCHAR(255)', nullable: false, description: 'Full name' },
      { name: 'role', type: 'VARCHAR(32)', nullable: false, defaultValue: "'member'", description: 'Role (owner, admin, member, auditor, service_account)' },
      { name: 'status', type: 'VARCHAR(32)', nullable: false, defaultValue: "'active'", description: 'Status (active, invited, suspended, deactivated)' },
      { name: 'auth_provider_id', type: 'VARCHAR(255)', nullable: true, description: 'External Okta / Entra / Google Workspace OIDC subject' },
      { name: 'avatar_url', type: 'TEXT', nullable: true, description: 'Profile picture CDN URI' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Account creation timestamp' },
      { name: 'updated_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Account update timestamp' },
    ],
    indexes: [
      { name: 'idx_users_org_email_unique', type: 'B-Tree', columns: ['organization_id', 'email'], rationale: 'Enforces unique email per tenant with fast login lookup' },
      { name: 'idx_users_auth_provider_id', type: 'B-Tree', columns: ['auth_provider_id'], rationale: 'Fast OIDC SSO subject resolution' },
    ],
    constraints: [
      { name: 'pk_users', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'fk_users_organization', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT' },
      { name: 'chk_users_email_valid', type: 'CHECK', definition: "CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')" },
    ],
  },
  {
    tableName: 'workspaces',
    category: 'Core Tenancy & Auth',
    description: 'Collaborative team or department boundaries within an organization (e.g. Platform Engineering, M&A Diligence).',
    estimatedGrowth: '10,000 – 50,000 workspaces',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Workspace identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Parent organization' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Workspace display name' },
      { name: 'description', type: 'TEXT', nullable: true, description: 'Purpose and team ownership' },
      { name: 'is_private', type: 'BOOLEAN', nullable: false, defaultValue: 'false', description: 'Restricts visibility to explicit workspace members' },
      { name: 'created_by_user_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'users(id)', description: 'Creator user ID' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_workspaces_org_name', type: 'B-Tree', columns: ['organization_id', 'name'], rationale: 'Tenant workspace listing and uniqueness check' },
    ],
    constraints: [
      { name: 'pk_workspaces', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'fk_workspaces_organization', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE' },
    ],
  },
  {
    tableName: 'projects',
    category: 'Core Tenancy & Auth',
    description: 'Specific initiatives, repositories, or deal rooms contained inside a workspace.',
    estimatedGrowth: '50,000 – 250,000 projects',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Project identifier' },
      { name: 'workspace_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'workspaces(id)', description: 'Parent workspace' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Parent organization' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Project name' },
      { name: 'repository_urls', type: 'TEXT[]', nullable: false, defaultValue: "'{}'::text[]", description: 'Associated git repositories' },
      { name: 'config', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Tool permissions and model overrides' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_projects_workspace_created', type: 'B-Tree', columns: ['workspace_id', 'created_at DESC'], rationale: 'Chronological workspace project listing' },
    ],
    constraints: [
      { name: 'pk_projects', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'fk_projects_workspace', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE' },
    ],
  },
  {
    tableName: 'api_keys',
    category: 'Core Tenancy & Auth',
    description: 'Programmatic machine-to-machine authentication keys with short prefixes and cryptographically hashed secrets.',
    estimatedGrowth: '20,000 keys',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Key identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'user_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'users(id)', description: 'Issuing user' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Key label (e.g. CI/CD GitHub Action Daemon)' },
      { name: 'key_prefix', type: 'VARCHAR(16)', nullable: false, description: 'Public identifier prefix (e.g. cnx_live_abc1)' },
      { name: 'key_hash', type: 'VARCHAR(255)', nullable: false, description: 'Argon2id or SHA-256 hash of secret key' },
      { name: 'scopes', type: 'TEXT[]', nullable: false, description: 'Attenuated scopes (e.g. [read:memory, run:agent])' },
      { name: 'expires_at', type: 'TIMESTAMPTZ', nullable: true, description: 'Expiration date' },
      { name: 'last_used_at', type: 'TIMESTAMPTZ', nullable: true, description: 'Last active access timestamp' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_api_keys_prefix', type: 'B-Tree', columns: ['key_prefix'], rationale: 'Fast key lookup before hash verification' },
      { name: 'idx_api_keys_org_active', type: 'B-Tree', columns: ['organization_id', 'expires_at'], rationale: 'Tenant key audit and cleanup' },
    ],
    constraints: [
      { name: 'pk_api_keys', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'fk_api_keys_organization', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE' },
    ],
  },
  {
    tableName: 'sources',
    category: 'Knowledge & Documents',
    description: 'External or internal data connectors (GitHub repo, Jira project, Google Drive folder, Snowflake warehouse).',
    estimatedGrowth: '100,000 sources',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Source identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'workspace_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'workspaces(id)', description: 'Workspace scoping' },
      { name: 'source_type', type: 'VARCHAR(64)', nullable: false, description: 'Type (github, google_drive, confluence, jira, web, local_upload)' },
      { name: 'name', type: 'VARCHAR(255)', nullable: false, description: 'Source name' },
      { name: 'uri', type: 'TEXT', nullable: false, description: 'Connector URI or base path' },
      { name: 'sync_status', type: 'VARCHAR(32)', nullable: false, defaultValue: "'idle'", description: 'Sync status (idle, syncing, error, paused)' },
      { name: 'last_synced_at', type: 'TIMESTAMPTZ', nullable: true, description: 'Timestamp of last successful CDC sync' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_sources_org_type', type: 'B-Tree', columns: ['organization_id', 'source_type'], rationale: 'Filter sources by connector type' },
    ],
    constraints: [
      { name: 'pk_sources', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'fk_sources_organization', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE' },
    ],
  },
  {
    tableName: 'files',
    category: 'Knowledge & Documents',
    description: 'Physical binary file objects stored in S3/GCS with deduplicated content-addressable SHA-256 hashes.',
    estimatedGrowth: '5,000,000 files',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'File identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'storage_uri', type: 'TEXT', nullable: false, description: 'S3/GCS immutable object URI' },
      { name: 'sha256_hash', type: 'CHAR(64)', nullable: false, description: 'Cryptographic SHA-256 payload hash' },
      { name: 'filename', type: 'VARCHAR(255)', nullable: false, description: 'Original uploaded filename' },
      { name: 'mime_type', type: 'VARCHAR(128)', nullable: false, description: 'MIME type' },
      { name: 'size_bytes', type: 'BIGINT', nullable: false, description: 'File byte size' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Upload time' },
    ],
    indexes: [
      { name: 'idx_files_org_sha256', type: 'B-Tree', columns: ['organization_id', 'sha256_hash'], rationale: 'Enables tenant-scoped deduplicated uploads' },
    ],
    constraints: [
      { name: 'pk_files', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'chk_files_size_positive', type: 'CHECK', definition: 'CHECK (size_bytes >= 0)' },
    ],
  },
  {
    tableName: 'documents',
    category: 'Knowledge & Documents',
    description: 'Parsed document entities containing structural layouts, hierarchical sections, and extracted tables.',
    estimatedGrowth: '10,000,000 documents',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Document identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'workspace_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'workspaces(id)', description: 'Workspace reference' },
      { name: 'source_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'sources(id)', description: 'Origin connector source' },
      { name: 'file_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'files(id)', description: 'Backing physical file' },
      { name: 'title', type: 'VARCHAR(255)', nullable: false, description: 'Document title' },
      { name: 'page_count', type: 'INTEGER', nullable: false, defaultValue: '1', description: 'Number of pages' },
      { name: 'status', type: 'VARCHAR(32)', nullable: false, defaultValue: "'indexed'", description: 'Status (pending, parsing, indexed, error)' },
      { name: 'metadata', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Author, confidentiality tags, extracted entities' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Indexing timestamp' },
    ],
    indexes: [
      { name: 'idx_docs_org_status', type: 'B-Tree', columns: ['organization_id', 'status'], rationale: 'Poll unindexed documents and monitor failures' },
      { name: 'idx_docs_metadata_gin', type: 'GIN', columns: ['metadata'], rationale: 'Filter documents by extracted JSON tags and author' },
    ],
    constraints: [
      { name: 'pk_documents', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'memories',
    category: 'Knowledge & Documents',
    description: 'Bi-temporal knowledge substrate containing Episodic, Semantic, and Procedural memory chunks with pgvector embeddings.',
    estimatedGrowth: '100,000,000 vector chunks',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Memory node identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant isolation' },
      { name: 'workspace_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'workspaces(id)', description: 'Workspace scope' },
      { name: 'document_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'documents(id)', description: 'Parent document chunk' },
      { name: 'memory_type', type: 'VARCHAR(32)', nullable: false, description: 'Type (episodic, semantic, procedural)' },
      { name: 'content', type: 'TEXT', nullable: false, description: 'Raw textual passage or markdown representation' },
      { name: 'embedding', type: 'vector(768)', nullable: false, description: '768-dim dense embedding generated by Gemini text-embedding-004' },
      { name: 'valid_from', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Bi-temporal event time: when fact became true' },
      { name: 'valid_to', type: 'TIMESTAMPTZ', nullable: true, description: 'Bi-temporal supersession time: when fact expired' },
      { name: 'ingested_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'System time: when record entered DB' },
      { name: 'metadata', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Chunk tokens, page coordinates, entity relations' },
    ],
    indexes: [
      { name: 'idx_memories_embedding_hnsw', type: 'HNSW (Cosine)', columns: ['embedding vector_cosine_ops'], rationale: 'Sub-90ms approximate nearest neighbor vector search' },
      { name: 'idx_memories_org_validity', type: 'B-Tree', columns: ['organization_id', 'valid_from', 'valid_to'], rationale: 'Pre-ranking temporal validity filter before vector distance ranking' },
    ],
    constraints: [
      { name: 'pk_memories', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'chk_memories_validity_range', type: 'CHECK', definition: 'CHECK (valid_to IS NULL OR valid_to > valid_from)' },
    ],
  },
  {
    tableName: 'citations',
    category: 'Knowledge & Documents',
    description: 'Exact visual coordinates and textual spans connecting generated assertions to raw document source pages.',
    estimatedGrowth: '25,000,000 citations',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Citation identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'document_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'documents(id)', description: 'Source document' },
      { name: 'page_number', type: 'INTEGER', nullable: false, description: '1-indexed document page number' },
      { name: 'bounding_box', type: 'JSONB', nullable: false, description: '{ x, y, width, height } normalized coordinates' },
      { name: 'exact_text_quote', type: 'TEXT', nullable: false, description: 'Raw source text span quoted' },
      { name: 'confidence_score', type: 'NUMERIC(4,3)', nullable: false, defaultValue: '1.000', description: 'NLI verification score (0.000 - 1.000)' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Citation creation time' },
    ],
    indexes: [
      { name: 'idx_citations_doc_page', type: 'B-Tree', columns: ['document_id', 'page_number'], rationale: 'Fast lookup when rendering PDF preview highlights' },
    ],
    constraints: [
      { name: 'pk_citations', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
      { name: 'chk_citation_confidence', type: 'CHECK', definition: 'CHECK (confidence_score >= 0.0 AND confidence_score <= 1.0)' },
    ],
  },
  {
    tableName: 'agents',
    category: 'Agent Execution & Workflow',
    description: 'Autonomous specialist agent definitions and role prompt configurations.',
    estimatedGrowth: '50,000 configured agents',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Agent identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Agent name (e.g. gRPC Migration Specialist)' },
      { name: 'role_type', type: 'VARCHAR(64)', nullable: false, description: 'Role (supervisor, researcher, coder, reviewer, orchestrator)' },
      { name: 'model_tier', type: 'VARCHAR(64)', nullable: false, defaultValue: "'gemini-1.5-pro'", description: 'Preferred LLM model' },
      { name: 'system_prompt', type: 'TEXT', nullable: false, description: 'Governing prompt and behavioral boundaries' },
      { name: 'allowed_tool_ids', type: 'UUID[]', nullable: false, defaultValue: "'{}'::uuid[]", description: 'Array of permitted tool IDs' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_agents_org_role', type: 'B-Tree', columns: ['organization_id', 'role_type'], rationale: 'Tenant agent directory lookup' },
    ],
    constraints: [
      { name: 'pk_agents', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'tasks',
    category: 'Agent Execution & Workflow',
    description: 'High-level objectives submitted by users or scheduled workflows.',
    estimatedGrowth: '50,000,000 tasks',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Task identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'workspace_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'workspaces(id)', description: 'Workspace scoping' },
      { name: 'user_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'users(id)', description: 'Initiator user' },
      { name: 'title', type: 'VARCHAR(255)', nullable: false, description: 'Task title' },
      { name: 'objective', type: 'TEXT', nullable: false, description: 'Detailed user intent' },
      { name: 'priority', type: 'VARCHAR(16)', nullable: false, defaultValue: "'medium'", description: 'Priority (low, medium, high, critical)' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation timestamp' },
    ],
    indexes: [
      { name: 'idx_tasks_org_created', type: 'B-Tree', columns: ['organization_id', 'created_at DESC'], rationale: 'Tenant task history pagination' },
    ],
    constraints: [
      { name: 'pk_tasks', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'runs',
    category: 'Agent Execution & Workflow',
    description: 'Execution instance of a task or agent DAG. Tracks state transitions, token cost, and SLA durability.',
    estimatedGrowth: '100,000,000 runs (High volume)',
    partitionStrategy: 'Declarative Range (Monthly)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Run instance ID' },
      { name: 'task_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'tasks(id)', description: 'Parent task' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'agent_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'agents(id)', description: 'Primary assigned agent' },
      { name: 'status', type: 'VARCHAR(32)', nullable: false, defaultValue: "'pending'", description: 'Status (pending, running, paused_hitl, succeeded, failed, canceled)' },
      { name: 'total_tokens', type: 'INTEGER', nullable: false, defaultValue: '0', description: 'Total LLM token usage' },
      { name: 'cost_usd', type: 'NUMERIC(8,4)', nullable: false, defaultValue: '0.0000', description: 'Total dollar cost' },
      { name: 'execution_duration_ms', type: 'INTEGER', nullable: true, description: 'Total runtime milliseconds' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', isPrimaryKey: true, description: 'Partition key: run start timestamp' },
      { name: 'completed_at', type: 'TIMESTAMPTZ', nullable: true, description: 'Run termination timestamp' },
    ],
    indexes: [
      { name: 'idx_runs_org_status_created', type: 'B-Tree', columns: ['organization_id', 'status', 'created_at DESC'], rationale: 'Filter active and historical runs per tenant' },
    ],
    constraints: [
      { name: 'pk_runs', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id, created_at)' },
    ],
  },
  {
    tableName: 'tools',
    category: 'Agent Execution & Workflow',
    description: 'Registry of executable capabilities, APIs, and microVM test harnesses.',
    estimatedGrowth: '10,000 tools',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Tool identifier' },
      { name: 'organization_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'organizations(id)', description: 'Tenant (NULL for global tools)' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Tool identifier (e.g. firecracker_run_tests)' },
      { name: 'risk_tier', type: 'VARCHAR(16)', nullable: false, defaultValue: "'Tier 0'", description: 'Risk classification (Tier 0: Read, Tier 1: Draft, Tier 2: Irreversible)' },
      { name: 'schema_spec', type: 'JSONB', nullable: false, description: 'JSON Schema parameters contract' },
      { name: 'is_active', type: 'BOOLEAN', nullable: false, defaultValue: 'true', description: 'Enable/disable switch' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_tools_name_unique', type: 'B-Tree', columns: ['name'], rationale: 'Fast tool registry resolution by name' },
    ],
    constraints: [
      { name: 'pk_tools', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'tool_runs',
    category: 'Agent Execution & Workflow',
    description: 'Individual tool invocation within a run with parameters, output hash, and execution duration.',
    estimatedGrowth: '300,000,000 executions (High volume)',
    partitionStrategy: 'Declarative Range (Monthly)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Tool run execution ID' },
      { name: 'run_id', type: 'UUID', nullable: false, description: 'Parent run ID' },
      { name: 'tool_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'tools(id)', description: 'Invoked tool reference' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'status', type: 'VARCHAR(32)', nullable: false, description: 'Status (succeeded, failed, timed_out, rejected)' },
      { name: 'input_params', type: 'JSONB', nullable: false, description: 'Input arguments JSON' },
      { name: 'output_payload', type: 'JSONB', nullable: true, description: 'Tool result or error structure' },
      { name: 'duration_ms', type: 'INTEGER', nullable: false, description: 'Execution duration in milliseconds' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', isPrimaryKey: true, description: 'Partition key: tool execution timestamp' },
    ],
    indexes: [
      { name: 'idx_tool_runs_run_id', type: 'B-Tree', columns: ['run_id', 'created_at'], rationale: 'Reconstruct tool call timeline for a run' },
    ],
    constraints: [
      { name: 'pk_tool_runs', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id, created_at)' },
    ],
  },
  {
    tableName: 'workflows',
    category: 'Agent Execution & Workflow',
    description: 'Versioned deterministic Directed Acyclic Graph (DAG) pipelines promoting successful agent trajectories into recurring enterprise workflows.',
    estimatedGrowth: '100,000 workflows',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Workflow identifier' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'workspace_id', type: 'UUID', nullable: true, isForeignKey: true, references: 'workspaces(id)', description: 'Workspace scoping' },
      { name: 'name', type: 'VARCHAR(128)', nullable: false, description: 'Workflow name' },
      { name: 'version', type: 'INTEGER', nullable: false, defaultValue: '1', description: 'Semantic monotonic version' },
      { name: 'dag_spec', type: 'JSONB', nullable: false, description: 'Nodes, edges, retries, and schema contracts' },
      { name: 'trigger_config', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Cron schedule, webhook secrets, or event topic' },
      { name: 'is_active', type: 'BOOLEAN', nullable: false, defaultValue: 'true', description: 'Schedule enabled flag' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_workflows_org_active', type: 'B-Tree', columns: ['organization_id', 'is_active'], rationale: 'Cron dispatcher query for active workflows' },
    ],
    constraints: [
      { name: 'pk_workflows', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'notifications',
    category: 'Observability & Audit',
    description: 'Real-time human-in-the-loop alerts, approval requests, and budget threshold warnings.',
    estimatedGrowth: '10,000,000 notifications',
    partitionStrategy: 'Non-Partitioned (B-Tree Sharded by org_id)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Notification ID' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'user_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'users(id)', description: 'Target recipient user' },
      { name: 'title', type: 'VARCHAR(255)', nullable: false, description: 'Notification title' },
      { name: 'body', type: 'TEXT', nullable: false, description: 'Notification message' },
      { name: 'notification_type', type: 'VARCHAR(64)', nullable: false, description: 'Type (hitl_approval_required, budget_alert, run_succeeded, run_failed)' },
      { name: 'is_read', type: 'BOOLEAN', nullable: false, defaultValue: 'false', description: 'Read receipt flag' },
      { name: 'action_url', type: 'TEXT', nullable: true, description: 'Deep link to approval drawer or run trace' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', description: 'Creation time' },
    ],
    indexes: [
      { name: 'idx_notifications_user_unread', type: 'B-Tree', columns: ['user_id', 'is_read', 'created_at DESC'], rationale: 'Fast unread notification badge query' },
    ],
    constraints: [
      { name: 'pk_notifications', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)' },
    ],
  },
  {
    tableName: 'logs',
    category: 'Observability & Audit',
    description: 'High-volume diagnostic, tracing, and agent reasoning logs partitioned by month.',
    estimatedGrowth: '1,000,000,000+ rows (High velocity)',
    partitionStrategy: 'Declarative Range (Monthly)',
    columns: [
      { name: 'id', type: 'BIGSERIAL', nullable: false, isPrimaryKey: true, description: 'Sequential log sequence ID' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'trace_id', type: 'VARCHAR(64)', nullable: true, description: 'W3C OpenTelemetry trace ID' },
      { name: 'span_id', type: 'VARCHAR(32)', nullable: true, description: 'Span ID' },
      { name: 'level', type: 'VARCHAR(16)', nullable: false, defaultValue: "'INFO'", description: 'Log level (DEBUG, INFO, WARN, ERROR, FATAL)' },
      { name: 'subsystem', type: 'VARCHAR(64)', nullable: false, description: 'Emitting subsystem (langgraph, gateway, firecracker, postgres)' },
      { name: 'message', type: 'TEXT', nullable: false, description: 'Diagnostic log message' },
      { name: 'context', type: 'JSONB', nullable: false, defaultValue: "'{}'::jsonb", description: 'Structured JSON context' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', isPrimaryKey: true, description: 'Partition key: log timestamp' },
    ],
    indexes: [
      { name: 'idx_logs_trace_id', type: 'B-Tree', columns: ['trace_id', 'created_at'], rationale: 'Retrieve complete distributed trace log timeline' },
      { name: 'idx_logs_org_level_created', type: 'B-Tree', columns: ['organization_id', 'level', 'created_at DESC'], rationale: 'Tenant error log monitoring' },
    ],
    constraints: [
      { name: 'pk_logs', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id, created_at)' },
    ],
  },
  {
    tableName: 'audit_logs',
    category: 'Observability & Audit',
    description: 'Immutable, tamper-evident forensic audit ledger for SOC2/ISO-42001 recording every user action and external side effect.',
    estimatedGrowth: '500,000,000 rows (High volume)',
    partitionStrategy: 'Declarative Range (Monthly)',
    columns: [
      { name: 'id', type: 'UUID', nullable: false, isPrimaryKey: true, defaultValue: 'gen_random_uuid()', description: 'Audit record ID' },
      { name: 'organization_id', type: 'UUID', nullable: false, isForeignKey: true, references: 'organizations(id)', description: 'Tenant ownership' },
      { name: 'actor_type', type: 'VARCHAR(32)', nullable: false, description: 'Actor (user, agent, system, api_key)' },
      { name: 'actor_id', type: 'VARCHAR(128)', nullable: false, description: 'User UUID, Agent UUID, or Key prefix' },
      { name: 'action', type: 'VARCHAR(128)', nullable: false, description: 'Action (tool.executed, pr.merged, prompt.submitted, doc.downloaded)' },
      { name: 'resource_type', type: 'VARCHAR(64)', nullable: false, description: 'Target entity (repository, document, budget, user)' },
      { name: 'resource_id', type: 'VARCHAR(128)', nullable: false, description: 'Target entity ID' },
      { name: 'payload_hash', type: 'CHAR(64)', nullable: false, description: 'SHA-256 hash of full request/response diff' },
      { name: 'ip_address', type: 'INET', nullable: true, description: 'Origin client IP address' },
      { name: 'user_agent', type: 'TEXT', nullable: true, description: 'Origin user agent' },
      { name: 'created_at', type: 'TIMESTAMPTZ', nullable: false, defaultValue: 'NOW()', isPrimaryKey: true, description: 'Partition key: audit timestamp' },
    ],
    indexes: [
      { name: 'idx_audit_logs_org_created', type: 'B-Tree', columns: ['organization_id', 'created_at DESC'], rationale: 'Compliance export filtering by tenant and date range' },
      { name: 'idx_audit_logs_resource', type: 'B-Tree', columns: ['resource_type', 'resource_id'], rationale: 'Forensic audit trail for a specific resource' },
    ],
    constraints: [
      { name: 'pk_audit_logs', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id, created_at)' },
    ],
  },
];

export const ER_RELATIONSHIPS: ErRelationship[] = [
  { sourceTable: 'organizations', targetTable: 'users', cardinality: '1:N', foreignKey: 'users.organization_id', onDelete: 'RESTRICT', businessMeaning: 'An organization contains multiple enterprise users; cannot delete org with active users' },
  { sourceTable: 'organizations', targetTable: 'workspaces', cardinality: '1:N', foreignKey: 'workspaces.organization_id', onDelete: 'CASCADE', businessMeaning: 'Deleting an organization cascades to its workspaces' },
  { sourceTable: 'workspaces', targetTable: 'projects', cardinality: '1:N', foreignKey: 'projects.workspace_id', onDelete: 'CASCADE', businessMeaning: 'Workspaces contain projects' },
  { sourceTable: 'organizations', targetTable: 'api_keys', cardinality: '1:N', foreignKey: 'api_keys.organization_id', onDelete: 'CASCADE', businessMeaning: 'Machine credentials bound to an organization' },
  { sourceTable: 'organizations', targetTable: 'sources', cardinality: '1:N', foreignKey: 'sources.organization_id', onDelete: 'CASCADE', businessMeaning: 'Ingestion connectors belong to a tenant' },
  { sourceTable: 'sources', targetTable: 'documents', cardinality: '1:N', foreignKey: 'documents.source_id', onDelete: 'SET NULL', businessMeaning: 'Documents originate from a specific connector source' },
  { sourceTable: 'files', targetTable: 'documents', cardinality: '1:N', foreignKey: 'documents.file_id', onDelete: 'SET NULL', businessMeaning: 'Parsed document references an underlying binary file' },
  { sourceTable: 'documents', targetTable: 'memories', cardinality: '1:N', foreignKey: 'memories.document_id', onDelete: 'CASCADE', businessMeaning: 'Vector memory chunks are derived from documents' },
  { sourceTable: 'documents', targetTable: 'citations', cardinality: '1:N', foreignKey: 'citations.document_id', onDelete: 'CASCADE', businessMeaning: 'Citations link back to specific document pages' },
  { sourceTable: 'organizations', targetTable: 'agents', cardinality: '1:N', foreignKey: 'agents.organization_id', onDelete: 'CASCADE', businessMeaning: 'Custom agents scoped to organization' },
  { sourceTable: 'organizations', targetTable: 'tasks', cardinality: '1:N', foreignKey: 'tasks.organization_id', onDelete: 'CASCADE', businessMeaning: 'User objectives scoped to tenant' },
  { sourceTable: 'tasks', targetTable: 'runs', cardinality: '1:N', foreignKey: 'runs.task_id', onDelete: 'CASCADE', businessMeaning: 'A task may have multiple execution run attempts' },
  { sourceTable: 'runs', targetTable: 'tool_runs', cardinality: '1:N', foreignKey: 'tool_runs.run_id', onDelete: 'CASCADE', businessMeaning: 'A run executes multiple discrete tool actions' },
  { sourceTable: 'tools', targetTable: 'tool_runs', cardinality: '1:N', foreignKey: 'tool_runs.tool_id', onDelete: 'RESTRICT', businessMeaning: 'Tool runs reference the registered tool schema' },
  { sourceTable: 'organizations', targetTable: 'workflows', cardinality: '1:N', foreignKey: 'workflows.organization_id', onDelete: 'CASCADE', businessMeaning: 'Scheduled DAG workflows belong to a tenant' },
  { sourceTable: 'users', targetTable: 'notifications', cardinality: '1:N', foreignKey: 'notifications.user_id', onDelete: 'CASCADE', businessMeaning: 'Direct notifications for human users' },
  { sourceTable: 'organizations', targetTable: 'logs', cardinality: '1:N', foreignKey: 'logs.organization_id', onDelete: 'CASCADE', businessMeaning: 'Diagnostic logs scoped by organization' },
  { sourceTable: 'organizations', targetTable: 'audit_logs', cardinality: '1:N', foreignKey: 'audit_logs.organization_id', onDelete: 'RESTRICT', businessMeaning: 'Compliance audit trail cannot be silently cascaded' },
];

export const PARTITIONING_PLANS: PartitioningPlan[] = [
  {
    tableName: 'logs',
    partitionKey: 'created_at (TIMESTAMPTZ Range)',
    interval: 'Monthly (e.g. logs_y2026m12, logs_y2027m01)',
    retentionPeriod: '90 days hot in PostgreSQL, then exported to S3 Parquet',
    archivalTarget: 'AWS S3 / GCS Glacier (Vector / Athena queryable)',
    maintenanceJob: 'pg_partman daemon running daily at 02:00 UTC to pre-create +3 months',
  },
  {
    tableName: 'audit_logs',
    partitionKey: 'created_at (TIMESTAMPTZ Range)',
    interval: 'Monthly (e.g. audit_logs_y2026m12, audit_logs_y2027m01)',
    retentionPeriod: '365 days hot in PostgreSQL, 7 years in immutable S3 Object Lock',
    archivalTarget: 'Immutable WORM S3 Bucket (Compliance Mode, locked against deletion)',
    maintenanceJob: 'pg_partman daily pre-create + automated SHA-256 hash validation job',
  },
  {
    tableName: 'runs',
    partitionKey: 'created_at (TIMESTAMPTZ Range)',
    interval: 'Monthly (e.g. runs_y2026m12, runs_y2027m01)',
    retentionPeriod: '180 days hot in PostgreSQL',
    archivalTarget: 'Cold storage compressed JSONB ledger',
    maintenanceJob: 'pg_partman creates partitions dynamically 60 days ahead of time',
  },
  {
    tableName: 'tool_runs',
    partitionKey: 'created_at (TIMESTAMPTZ Range)',
    interval: 'Monthly (e.g. tool_runs_y2026m12, tool_runs_y2027m01)',
    retentionPeriod: '90 days hot in PostgreSQL',
    archivalTarget: 'S3 cold storage',
    maintenanceJob: 'pg_partman with automated drop of detached partitions older than 90 days',
  },
];

export const BACKUP_STRATEGY: BackupStrategyItem[] = [
  {
    tier: 'Continuous WAL Archival',
    mechanism: 'pgBackRest streaming Write-Ahead Logs (WAL) continuously to S3/GCS',
    frequency: 'Every 16MB WAL segment or every 60 seconds (archive_timeout = 60s)',
    retention: '30 days continuous history',
    storageTarget: 'S3 Standard Multi-AZ Bucket (Cross-Region Replicated)',
    rpoImpact: 'RPO < 60 seconds (near zero loss)',
  },
  {
    tier: 'Daily Differential Backup',
    mechanism: 'pgBackRest differential physical copy of modified database blocks',
    frequency: 'Daily at 01:00 UTC (off-peak hours)',
    retention: '14 days',
    storageTarget: 'S3 Standard-Infrequent Access',
    rpoImpact: 'Fast restore baseline reducing replay time',
  },
  {
    tier: 'Weekly Full Backup',
    mechanism: 'pgBackRest full cluster backup with parallel compression (lz4/zstd)',
    frequency: 'Every Sunday at 00:00 UTC',
    retention: '90 days standard, 7 years annual compliance archive',
    storageTarget: 'S3 Glacier Flexible Archive / GCS Coldline',
    rpoImpact: 'Point-in-time recovery base image',
  },
  {
    tier: 'Logical Schema Dump',
    mechanism: 'pg_dump schema-only and critical metadata exclusion of partitioned logs',
    frequency: 'Every 6 hours',
    retention: '30 days',
    storageTarget: 'S3 Encrypted Bucket',
    rpoImpact: 'Enables rapid disaster recovery schema re-creation',
  },
];

export const DISASTER_RECOVERY_PLAN: DisasterRecoveryPhase[] = [
  {
    phase: 'Phase 1: Automated Health Check & Failure Triage',
    slaTarget: 'T + 0 to T + 3 minutes',
    actions: [
      'Patroni Raft/etcd consensus prober detects primary database node unresponsive (> 10s heartbeat loss).',
      'Confirms healthy synchronous standby in secondary AZ has replicated up to current LSN.',
      'Blocks split-brain scenarios using fencing agent (AWS STONITH / IAM instance reboot).',
    ],
    verificationCriteria: 'Patroni consensus logs show uncontested leader election lock acquired.',
  },
  {
    phase: 'Phase 2: Automated Standby Promotion & VIP Shift',
    slaTarget: 'T + 3 to T + 5 minutes',
    actions: [
      'Synchronous standby promoted to Primary (Read/Write) master.',
      'pgBouncer connection pools receive SIGTERM/reload to flush dead connections and route traffic to new Primary.',
      'Kubernetes Service endpoints and Route53 private hosted zone DNS records switch to new leader IP.',
    ],
    verificationCriteria: 'FastAPI gateway health check /health/db succeeds; write transactions resume.',
  },
  {
    phase: 'Phase 3: Cross-Region Catastrophic Failover (Full Region Outage)',
    slaTarget: 'T + 5 to T + 15 minutes (RTO < 15 min)',
    actions: [
      'If primary cloud region (e.g. us-east-1) experiences total failure, DR orchestrator activates standby region (e.g. us-west-2).',
      'pgBackRest initiates Point-in-Time Recovery (PITR) using latest S3 cross-region WAL stream.',
      'Global Route53 latency-based routing shifts ingress traffic to standby Kubernetes cluster.',
    ],
    verificationCriteria: 'Full transactional replay completed with RPO < 60s; all 19 tables consistent.',
  },
  {
    phase: 'Phase 4: Post-Failover Integrity Audit & Replacement Node Seeding',
    slaTarget: 'T + 15 to T + 60 minutes',
    actions: [
      'Automated data integrity audit queries verify latest task and run hashes against WORM ledger.',
      'Terraform provisions replacement standby nodes in remaining healthy availability zones.',
      'pgBackRest seeds new read replicas via pg_basebackup over private network.',
    ],
    verificationCriteria: 'High availability quorum restored to 1 Primary + 2 Standbys across 3 AZs.',
  },
];

export const GENERATED_SQL_DDL = `-- ============================================================================
-- CONDOR NEXUS AI — PRODUCTION POSTGRESQL SCHEMA DDL
-- Database: PostgreSQL 16.4 | Extensions: uuid-ossp, vector (0.7.4), pg_trgm
-- Enterprise Multi-Tenant Architecture with Partitioning & pgvector HNSW
-- ============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 2. Organizations Table (Root Multi-Tenant Boundary)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    tier VARCHAR(32) NOT NULL DEFAULT 'enterprise',
    data_residency_region VARCHAR(32) NOT NULL DEFAULT 'us-east-1',
    settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    monthly_budget_usd NUMERIC(10,2) NOT NULL DEFAULT 5000.00 CHECK (monthly_budget_usd >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);
CREATE INDEX idx_orgs_slug_unique ON organizations (slug);
CREATE INDEX idx_orgs_settings_gin ON organizations USING GIN (settings);

-- 3. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'member',
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    auth_provider_id VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_org_email UNIQUE (organization_id, email),
    CONSTRAINT chk_users_email_valid CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')
);
CREATE INDEX idx_users_auth_provider_id ON users (auth_provider_id);

-- 4. Workspaces Table
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    is_private BOOLEAN NOT NULL DEFAULT FALSE,
    created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_workspaces_org_name ON workspaces (organization_id, name);

-- 5. Projects Table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    repository_urls TEXT[] NOT NULL DEFAULT '{}'::text[],
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_projects_workspace_created ON projects (workspace_id, created_at DESC);

-- 6. API Keys Table
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(128) NOT NULL,
    key_prefix VARCHAR(16) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,
    scopes TEXT[] NOT NULL,
    expires_at TIMESTAMPTZ,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_api_keys_prefix ON api_keys (key_prefix);
CREATE INDEX idx_api_keys_org_active ON api_keys (organization_id, expires_at);

-- 7. Sources Table (Connectors)
CREATE TABLE sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    source_type VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    uri TEXT NOT NULL,
    sync_status VARCHAR(32) NOT NULL DEFAULT 'idle',
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_sources_org_type ON sources (organization_id, source_type);

-- 8. Files Table
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    storage_uri TEXT NOT NULL,
    sha256_hash CHAR(64) NOT NULL,
    filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_files_org_sha256 ON files (organization_id, sha256_hash);

-- 9. Documents Table
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    source_id UUID REFERENCES sources(id) ON DELETE SET NULL,
    file_id UUID REFERENCES files(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    page_count INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'indexed',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_docs_org_status ON documents (organization_id, status);
CREATE INDEX idx_docs_metadata_gin ON documents USING GIN (metadata);

-- 10. Memories Table (pgvector 768-dim embeddings + Bi-Temporal validity)
CREATE TABLE memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    memory_type VARCHAR(32) NOT NULL,
    content TEXT NOT NULL,
    embedding vector(768) NOT NULL,
    valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    valid_to TIMESTAMPTZ,
    ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT chk_memories_validity_range CHECK (valid_to IS NULL OR valid_to > valid_from)
);
CREATE INDEX idx_memories_embedding_hnsw ON memories USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_memories_org_validity ON memories (organization_id, valid_from, valid_to);

-- 11. Citations Table
CREATE TABLE citations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    bounding_box JSONB NOT NULL,
    exact_text_quote TEXT NOT NULL,
    confidence_score NUMERIC(4,3) NOT NULL DEFAULT 1.000 CHECK (confidence_score >= 0.0 AND confidence_score <= 1.0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_citations_doc_page ON citations (document_id, page_number);

-- 12. Agents Table
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    role_type VARCHAR(64) NOT NULL,
    model_tier VARCHAR(64) NOT NULL DEFAULT 'gemini-1.5-pro',
    system_prompt TEXT NOT NULL,
    allowed_tool_ids UUID[] NOT NULL DEFAULT '{}'::uuid[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_agents_org_role ON agents (organization_id, role_type);

-- 13. Tasks Table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    objective TEXT NOT NULL,
    priority VARCHAR(16) NOT NULL DEFAULT 'medium',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_tasks_org_created ON tasks (organization_id, created_at DESC);

-- 14. Runs Table (Declarative Monthly Partitioned Table)
CREATE TABLE runs (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    total_tokens INTEGER NOT NULL DEFAULT 0,
    cost_usd NUMERIC(8,4) NOT NULL DEFAULT 0.0000,
    execution_duration_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_runs_org_status_created ON runs (organization_id, status, created_at DESC);

-- Sample Monthly Partitions for Runs
CREATE TABLE runs_y2026m12 PARTITION OF runs
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');
CREATE TABLE runs_y2027m01 PARTITION OF runs
    FOR VALUES FROM ('2027-01-01 00:00:00+00') TO ('2027-02-01 00:00:00+00');

-- 15. Tools Table
CREATE TABLE tools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL UNIQUE,
    risk_tier VARCHAR(16) NOT NULL DEFAULT 'Tier 0',
    schema_spec JSONB NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Tool Runs Table (Monthly Partitioned)
CREATE TABLE tool_runs (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    run_id UUID NOT NULL,
    tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE RESTRICT,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    status VARCHAR(32) NOT NULL,
    input_params JSONB NOT NULL,
    output_payload JSONB,
    duration_ms INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_tool_runs_run_id ON tool_runs (run_id, created_at);

CREATE TABLE tool_runs_y2026m12 PARTITION OF tool_runs
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');

-- 17. Workflows Table
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    name VARCHAR(128) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    dag_spec JSONB NOT NULL,
    trigger_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_workflows_org_active ON workflows (organization_id, is_active);

-- 18. Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    notification_type VARCHAR(64) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_unread ON notifications (user_id, is_read, created_at DESC);

-- 19. Logs Table (High-Velocity Partitioned by Month)
CREATE TABLE logs (
    id BIGSERIAL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    trace_id VARCHAR(64),
    span_id VARCHAR(32),
    level VARCHAR(16) NOT NULL DEFAULT 'INFO',
    subsystem VARCHAR(64) NOT NULL,
    message TEXT NOT NULL,
    context JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_logs_trace_id ON logs (trace_id, created_at);
CREATE INDEX idx_logs_org_level_created ON logs (organization_id, level, created_at DESC);

CREATE TABLE logs_y2026m12 PARTITION OF logs
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');

-- 20. Audit Logs Table (Immutable Forensic WORM Partitioned by Month)
CREATE TABLE audit_logs (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    actor_type VARCHAR(32) NOT NULL,
    actor_id VARCHAR(128) NOT NULL,
    action VARCHAR(128) NOT NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(128) NOT NULL,
    payload_hash CHAR(64) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_audit_logs_org_created ON audit_logs (organization_id, created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs (resource_type, resource_id);

CREATE TABLE audit_logs_y2026m12 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-12-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');
`;
