import type {
  MemoryLifecyclePhase,
  MemoryPruningStrategyItem,
  MemoryScopeSpec,
  MemoryUpdateStrategyItem,
  RankingParameter,
  RetrievalStep,
} from './memoryArchTypes';

export const MEMORY_ENGINE_META = {
  architectureName: 'Condor Nexus Tri-Partite Bi-Temporal Memory Engine',
  engineVersion: '2.4.0-production',
  embeddingModel: 'Gemini text-embedding-004 (768 dimensions, normalized)',
  vectorIndex: 'pgvector HNSW (m=16, ef_construction=64, vector_cosine_ops)',
  primarySubstrates: {
    l1: 'Redis 7.2 Cluster + RedisJSON + Streams (Session & Short-Term)',
    l2: 'PostgreSQL 16.4 + pgvector + pg_trgm (Episodic & Semantic Long-Term Graph)',
    l3: 'AWS S3 Object Lock / GCS Coldline Parquet (Procedural Archive & Forensic WORM)',
  },
  rankingAlgorithm: 'Reciprocal Rank Fusion (RRF) with Exponential Recency Decay',
};

export const MEMORY_SCOPES: MemoryScopeSpec[] = [
  {
    id: 'scope-user',
    scope: 'user memory',
    title: 'User Memory (Personal & Cross-Project Cognition)',
    substrate: 'PostgreSQL 16 + pgvector (L2 Persistent ACID & Vector)',
    ttlAndRetention: 'Permanent until user deletion / GDPR purge',
    schemaModel: 'memories (memory_type = user_profile | user_preference | user_expertise)',
    primaryKeyPattern: 'memories.id (UUID), scoped by organization_id and user_id in metadata',
    description:
      'Persists user engineering preferences, code styles, review habits, domain specialties, and explicit directives across all sessions and projects.',
    businessExample:
      'User prefers strict TypeScript types, prefers pnpm over npm, avoids premature microservice decomposition, and requires all unit tests to use node:test.',
    privacyAndAcl: 'Strict row-level isolation; readable only by the authenticated user and authorized enterprise auditors.',
  },
  {
    id: 'scope-project',
    scope: 'project memory',
    title: 'Project Memory (Codebase, ADRs & Repository State)',
    substrate: 'PostgreSQL 16 + pgvector (L2 Persistent ACID & Vector)',
    ttlAndRetention: 'Retained across full project lifecycle + 7 years compliance archive',
    schemaModel: 'memories (memory_type = project_adr | code_ast | schema_contract)',
    primaryKeyPattern: 'memories.id (UUID), foreign-keyed to projects.id and workspace_id',
    description:
      'Indexes architecture decision records (ADRs), codebase abstract syntax trees (ASTs), service boundary contracts, and migration history.',
    businessExample:
      'Project billing-service deprecates v1 REST endpoint on 2026-10-01 in favor of gRPC OrderService. Ingested AST symbol map contains 1,240 linked methods.',
    privacyAndAcl: 'Workspace membership ACLs; pushed down as pre-ranking bitmap filter prior to vector similarity ranking.',
  },
  {
    id: 'scope-agent',
    scope: 'agent memory',
    title: 'Agent Memory (Procedural Trajectories & Tool Reflections)',
    substrate: 'PostgreSQL 16 + pgvector (L2 Persistent ACID & Vector)',
    ttlAndRetention: '90 days hot PostgreSQL, archived to S3 Parquet; distilled skills retained indefinitely',
    schemaModel: 'memories (memory_type = agent_trajectory | tool_reflection | verified_skill)',
    primaryKeyPattern: 'memories.id (UUID), tagged with agent_id and run_id',
    description:
      'Records successful agent problem-solving trajectories, tool failure reflections, self-correction traces, and compiled multi-step playbooks.',
    businessExample:
      'Specialist Coder Agent learned that compiling Firecracker guest kernels on Linux 6.8 requires mounting /sys with rslave flag to avoid mount namespace leaks.',
    privacyAndAcl: 'Enterprise-wide tenant scope; procedural skills distilled without private payload tokens.',
  },
  {
    id: 'scope-vector',
    scope: 'vector memory',
    title: 'Vector Memory (Dense HNSW Semantic Embeddings)',
    substrate: 'PostgreSQL 16 + pgvector (L2 Persistent ACID & Vector)',
    ttlAndRetention: 'Bi-temporal validity: active while valid_to IS NULL or valid_to > NOW()',
    schemaModel: 'memories.embedding vector(768) USING hnsw (embedding vector_cosine_ops)',
    primaryKeyPattern: 'memories.id with HNSW index idx_memories_embedding_hnsw',
    description:
      'High-dimensional semantic representation of all document chunks, chat turns, code symbols, and facts using Gemini 768-dim dense embeddings.',
    businessExample:
      'Nearest-neighbor cosine retrieval matches query "How do we handle idempotency in payment webhooks?" to ADR-042 with 0.912 cosine similarity in 24ms.',
    privacyAndAcl: 'Pre-filtered by organization_id and bi-temporal validity before vector index scan to eliminate cross-tenant leakage.',
  },
  {
    id: 'scope-conversational',
    scope: 'conversational memory',
    title: 'Conversational Memory (Sliding Window & Entity Buffer)',
    substrate: 'Redis 7 Cluster & Streams (L1 Ephemeral / Hot)',
    ttlAndRetention: 'Configurable session TTL (default 24h idle sliding expiration)',
    schemaModel: 'RedisJSON session:state:{session_id} + Redis Stream session:stream:{session_id}',
    primaryKeyPattern: 'session:state:{session_id} with HSET & EXPIRE',
    description:
      'Ultra-low-latency in-memory buffer holding immediate conversation turns, active scratchpad tool calls, and running entity state.',
    businessExample:
      'User references "the migration we discussed earlier"—L1 Redis extracts active entity pointer {service: "billing-service", PR: "#108"} in 1.2ms without DB query.',
    privacyAndAcl: 'Session token bearer authentication; encrypted in transit with TLS 1.3 and at rest with Redis AES-256.',
  },
];

export const MEMORY_LIFECYCLE_PHASES: MemoryLifecyclePhase[] = [
  {
    phaseNumber: 1,
    name: 'Capture & Ingestion',
    subsystem: 'FastAPI Gateway / Redis Stream',
    triggerEvent: 'User chat turn, file upload, or agent tool execution completion',
    operation:
      'Ingests raw payload, extracts metadata (tenant ID, author, timestamps), and pushes to processing queue with SHA-256 deduplication.',
    latencyBudget: '< 15ms',
    slaTarget: '99.99% ingress capture',
  },
  {
    phaseNumber: 2,
    name: 'Semantic Synthesis & Entity Extraction',
    subsystem: 'FastAPI / Gemini Flash Worker',
    triggerEvent: 'Message queue consumer worker dequeue',
    operation:
      'Decomposes text into semantic propositions, identifies named entities (services, users, ADRs), and scores initial importance weight (1–10).',
    latencyBudget: '< 250ms',
    slaTarget: '>= 95% entity resolution accuracy',
  },
  {
    phaseNumber: 3,
    name: 'Vector Embedding & HNSW Indexing',
    subsystem: 'Gemini text-embedding-004 & pgvector',
    triggerEvent: 'Entity extraction completion',
    operation:
      'Generates 768-dim normalized dense vector and performs atomic SQL INSERT into PostgreSQL memories table with HNSW index update.',
    latencyBudget: '< 80ms',
    slaTarget: '100% embedding dimensional integrity',
  },
  {
    phaseNumber: 4,
    name: 'Multi-Stage Contextual Retrieval',
    subsystem: 'PostgreSQL + Redis Semantic Cache',
    triggerEvent: 'Incoming prompt context compilation',
    operation:
      'Executes hybrid BM25 + HNSW vector query with tenant pre-filtering, applies Reciprocal Rank Fusion, and injects relevant memories into context window.',
    latencyBudget: '< 65ms',
    slaTarget: 'p95 retrieval latency < 75ms',
  },
  {
    phaseNumber: 5,
    name: 'Bi-Temporal Supersession & Decay',
    subsystem: 'Memory Mutation Manager / pg_cron',
    triggerEvent: 'Contradicting knowledge update or retention horizon reached',
    operation:
      'Never overwrites in-place: sets valid_to = NOW() on superseded memory and creates new memory version with valid_from = NOW().',
    latencyBudget: '< 30ms',
    slaTarget: 'Zero historical provenance loss',
  },
];

export const RETRIEVAL_PIPELINE_STEPS: RetrievalStep[] = [
  {
    step: 1,
    stageName: 'L1 Semantic Cache Lookup',
    technology: 'Redis 7 Cluster (RESP3)',
    queryAction: 'Checks Redis for exact query embedding hash match within tenant namespace.',
    scoringOutput: 'Cache hit returns pre-computed memory bundle (100% confidence).',
    latency: '2ms',
  },
  {
    step: 2,
    stageName: 'Tenant & Temporal Pre-Filtering',
    technology: 'PostgreSQL 16 B-Tree Index',
    queryAction:
      'Applies WHERE organization_id = $1 AND valid_from <= NOW() AND (valid_to IS NULL OR valid_to > NOW()) AND deleted_at IS NULL.',
    scoringOutput: 'Filters candidate pool from 100M rows down to authorized tenant partition.',
    latency: '8ms',
  },
  {
    step: 3,
    stageName: 'Hybrid Dual-Track Retrieval',
    technology: 'pgvector HNSW (Dense) + pg_trgm (Sparse BM25)',
    queryAction:
      'Runs dense cosine distance (1 - (embedding <=> $query_vec)) parallel with trigram fuzzy lexical rank.',
    scoringOutput: 'Top 50 dense candidates + Top 50 sparse keyword candidates.',
    latency: '35ms',
  },
  {
    step: 4,
    stageName: 'Reciprocal Rank Fusion (RRF) & Re-Ranking',
    technology: 'FastAPI / Python uvloop',
    queryAction:
      'Combines rank positions using RRF(d) = 1 / (60 + rank_dense) + 1 / (60 + rank_sparse) and multiplies by decay factor.',
    scoringOutput: 'Normalized fused score (0.000 to 1.000) for top 15 candidate passages.',
    latency: '6ms',
  },
  {
    step: 5,
    stageName: 'Knapsack Token Budget Assembly',
    technology: 'LangGraph Dynamic Context Compiler',
    queryAction:
      'Selects top ranked passages fitting within allocated model context budget (e.g. 8,000 memory tokens), appending provenance citations.',
    scoringOutput: 'Final prompt injection payload with verified bounding coordinates.',
    latency: '10ms',
  },
];

export const RANKING_PARAMETERS: RankingParameter[] = [
  {
    factor: 'Vector Cosine Similarity',
    weight: 0.40,
    formula: 'CosineSim(q, m) = 1 - (q_vec <=> m_vec)',
    rationale: 'Primary semantic relevance match between query intent and memory content.',
    exampleValue: '0.892 (High semantic alignment)',
  },
  {
    factor: 'Exponential Recency Decay',
    weight: 0.25,
    formula: 'Decay(t) = exp(-lambda * delta_hours), where lambda = 0.005 (half-life ~ 138h / ~5.7 days)',
    rationale: 'Recent decisions and recent code changes take precedence over historical patterns.',
    exampleValue: '0.941 (Fact created 12 hours ago)',
  },
  {
    factor: 'Inherent Importance Weight',
    weight: 0.15,
    formula: 'ImportanceNorm = importance_score / 10.0 (where 10 = architectural rule, 1 = transient banter)',
    rationale: 'Critical ADRs and security policies resist decay longer than informal meeting notes.',
    exampleValue: '0.900 (Architectural decision record)',
  },
  {
    factor: 'Access Frequency Reinforcement',
    weight: 0.10,
    formula: 'FreqFactor = min(1.0, log2(1 + access_count) / 6.0)',
    rationale: 'Heuristic memory reinforcement: repeatedly referenced patterns gain retrieval priority.',
    exampleValue: '0.730 (Referenced 21 times)',
  },
  {
    factor: 'Explicit Contextual Affinity',
    weight: 0.10,
    formula: 'Affinity = (project_id_match ? 0.6 : 0) + (user_id_match ? 0.4 : 0)',
    rationale: 'Memories created within the active project and active user are prioritized over broader org knowledge.',
    exampleValue: '1.000 (Exact user and project match)',
  },
];

export const MEMORY_UPDATE_STRATEGIES: MemoryUpdateStrategyItem[] = [
  {
    scenario: 'Bi-Temporal Knowledge Supersession (e.g. ADR update, API deprecation)',
    writePattern: 'Bi-Temporal Supersession',
    lockingMechanism: 'Optimistic Concurrency Control (OCC) via version column',
    conflictResolution:
      'Existing record receives valid_to = NOW(); new record inserted with valid_from = NOW(), version = version + 1.',
    consistencyModel: 'Strict ACID Serializability in PostgreSQL; zero historical overwrite.',
  },
  {
    scenario: 'Active Conversation Sliding Buffer Updates',
    writePattern: 'Write-Through',
    lockingMechanism: 'Redis distributed lock (Redlock) with 2,000ms lease time',
    conflictResolution:
      'Appends new turn to session stream, updates sliding token counter, triggers async background summarization when tokens > 8,000.',
    consistencyModel: 'Strong consistency in Redis; async eventual flush to PostgreSQL.',
  },
  {
    scenario: 'Automated Skill Trajectory Distillation from Autonomous Runs',
    writePattern: 'Write-Back (CDC)',
    lockingMechanism: 'PostgreSQL row-level advisory locks during skill compilation',
    conflictResolution:
      'De-duplicates similar successful tool sequences (cosine similarity > 0.95); merges new failure edge cases into procedural graph.',
    consistencyModel: 'Eventual consistency within 60 seconds of task completion.',
  },
  {
    scenario: 'User Profile & Preference Modification',
    writePattern: 'Write-Through',
    lockingMechanism: 'Pessimistic row lock (SELECT FOR UPDATE) on user_id key',
    conflictResolution:
      'Explicit user setting overrides inferred model preference; invalidates user cache namespace in Redis.',
    consistencyModel: 'Immediate read-after-write consistency.',
  },
];

export const MEMORY_PRUNING_STRATEGIES: MemoryPruningStrategyItem[] = [
  {
    tier: 'Tier 1: Ephemeral Redis Session Eviction',
    pruningCondition: 'Session idle time > 24 hours OR session memory usage > 64MB',
    actionTaken:
      'Executes sliding window compression: extracts named facts to PostgreSQL, evicts raw chat tokens from Redis.',
    schedule: 'Continuous via Redis EXPIRE TTL and periodic Redis Streams trim (XTRIM MAXLEN ~ 200).',
    dataPreservation: 'All synthesized entities and action plans saved to L2 PostgreSQL before memory drop.',
  },
  {
    tier: 'Tier 2: Semantic Deduplication & Cluster Merging',
    pruningCondition: 'Vector cosine distance between two facts < 0.04 (CosineSim > 0.96) within same project',
    actionTaken:
      'Merges duplicate facts into single canonical memory node, increments access_count, and links sources in metadata.',
    schedule: 'Nightly pg_cron batch job at 02:00 UTC.',
    dataPreservation: 'Consolidates citations without information loss; reduces vector index search bloat by ~35%.',
  },
  {
    tier: 'Tier 3: Temporal Decay & Cold Archival',
    pruningCondition: 'Memory age > 180 days AND access_count < 3 AND importance_score < 4',
    actionTaken:
      'Exports memory rows to compressed Parquet files in S3/GCS Coldline, deletes from active PostgreSQL memories table.',
    schedule: 'Monthly rolling maintenance partition job (1st of each month).',
    dataPreservation: 'Queryable on demand via external DuckDB/Athena table; frees hot SSD storage.',
  },
  {
    tier: 'Tier 4: GDPR & Enterprise Right-to-be-Forgotten',
    pruningCondition: 'Explicit user deletion request OR enterprise tenant offboarding',
    actionTaken:
      'Executes cryptographic wipe: purges user rows from PostgreSQL, evicts Redis keys, and invalidates KMS data key.',
    schedule: 'Synchronous execution with signed compliance audit receipt.',
    dataPreservation: 'Audit receipt retains non-invertible SHA-256 hash for SOC2 verification without PII.',
  },
];

export const HYBRID_RETRIEVAL_SQL_SAMPLE = `-- ============================================================================
-- CONDOR NEXUS AI — PRODUCTION HYBRID MEMORY RETRIEVAL (RRF + BI-TEMPORAL)
-- Combines pgvector HNSW cosine ranking with pg_trgm fuzzy keyword search
-- ============================================================================
WITH
-- 1. Dense Semantic Retrieval via pgvector HNSW
dense_candidates AS (
  SELECT
    id,
    content,
    memory_type,
    metadata,
    importance_score,
    access_count,
    valid_from,
    1 - (embedding <=> $query_embedding::vector(768)) AS dense_score,
    ROW_NUMBER() OVER (
      ORDER BY embedding <=> $query_embedding::vector(768) ASC
    ) AS dense_rank
  FROM memories
  WHERE organization_id = $organization_id
    AND ($workspace_id::uuid IS NULL OR workspace_id = $workspace_id)
    AND valid_from <= NOW()
    AND (valid_to IS NULL OR valid_to > NOW())
    AND deleted_at IS NULL
  ORDER BY embedding <=> $query_embedding::vector(768) ASC
  LIMIT 50
),
-- 2. Sparse Lexical Search via pg_trgm
sparse_candidates AS (
  SELECT
    id,
    content,
    memory_type,
    metadata,
    importance_score,
    access_count,
    valid_from,
    similarity(content, $query_text) AS sparse_score,
    ROW_NUMBER() OVER (
      ORDER BY similarity(content, $query_text) DESC
    ) AS sparse_rank
  FROM memories
  WHERE organization_id = $organization_id
    AND ($workspace_id::uuid IS NULL OR workspace_id = $workspace_id)
    AND valid_from <= NOW()
    AND (valid_to IS NULL OR valid_to > NOW())
    AND deleted_at IS NULL
    AND content % $query_text
  ORDER BY similarity(content, $query_text) DESC
  LIMIT 50
),
-- 3. Reciprocal Rank Fusion (RRF) with Exponential Recency Decay
fused AS (
  SELECT
    COALESCE(d.id, s.id) AS memory_id,
    COALESCE(d.content, s.content) AS content,
    COALESCE(d.memory_type, s.memory_type) AS memory_type,
    COALESCE(d.metadata, s.metadata) AS metadata,
    COALESCE(d.importance_score, s.importance_score, 5) AS importance,
    COALESCE(d.access_count, s.access_count, 0) AS access_count,
    COALESCE(d.valid_from, s.valid_from) AS valid_from,
    COALESCE(d.dense_score, 0.0) AS dense_score,
    COALESCE(s.sparse_score, 0.0) AS sparse_score,
    (
      COALESCE(1.0 / (60.0 + d.dense_rank), 0.0) +
      COALESCE(1.0 / (60.0 + s.sparse_rank), 0.0)
    ) AS rrf_score
  FROM dense_candidates d
  FULL OUTER JOIN sparse_candidates s ON d.id = s.id
)
SELECT
  memory_id,
  content,
  memory_type,
  metadata,
  dense_score,
  sparse_score,
  rrf_score,
  -- Composite Final Rank Score
  (
    (0.40 * dense_score) +
    (0.25 * EXP(-0.005 * EXTRACT(EPOCH FROM (NOW() - valid_from)) / 3600.0)) +
    (0.15 * (importance / 10.0)) +
    (0.10 * LEAST(1.0, LOG(2, 1 + access_count) / 6.0)) +
    (0.10 * rrf_score * 30.0)
  ) AS composite_rank_score
FROM fused
ORDER BY composite_rank_score DESC
LIMIT $limit_count;`;
