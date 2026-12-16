import type {
  ContradictionProtocolSpec,
  ResearchComponentSpec,
  ResearchDataModelSpec,
  ResearchWorkflowStage,
  SourceReliabilityTierSpec,
  TrustFactorSpec,
  VerificationScenario,
} from './deepResearchTypes';

export const DEEP_RESEARCH_META = {
  title: 'Condor Deep Research Engine — Open-Source Verifiable Search & Fact Synthesis',
  positioning:
    'Zero-hallucination, deterministic open-source alternative to Perplexity AI Pro powered by federated meta-search, headless extraction, BGE cross-encoder reranking, DeBERTa NLI contradiction detection, and span-anchored citation binding.',
  coreStack:
    'SearXNG + Meilisearch · Crawl4AI + Trafilatura · Qdrant + pgvector · BGE-Reranker-v2-m3 · DeBERTa-v3-large-mnli · FastAPI + Temporal',
};

export const RESEARCH_COMPONENTS: ResearchComponentSpec[] = [
  {
    id: 'search-engine',
    order: 'Layer 01',
    name: 'Search Engine Layer',
    tagline: 'Federated Meta-Search, Query Decomposition & Hybrid Sparse-Dense Retrieval',
    openSourceStack: 'SearXNG (30+ engines) · Meilisearch (BM25) · Qdrant + pgvector (HNSW) · Crawl4AI + Trafilatura',
    latencyBudget: '380ms – 950ms p95 (parallel fan-out)',
    throughputTarget: '1,200 concurrent multi-hop query plans / sec',
    primaryResponsibility:
      'Transforms ambiguous natural-language queries into typed sub-queries with temporal bounds, executes parallel federated search across SearXNG, internal Meilisearch lexical indices, and Qdrant dense vectors, and ingests full HTML/PDF bodies via headless Chromium and Trafilatura.',
    inputContract: 'UserQuery + TenantPolicy + FreshnessWindow (e.g., 7d | 90d | all)',
    outputContract: 'Deduplicated SearchHit[] + Normalized SourceDocument[] with SHA-256 content hashes',
    engineeringDetails: [
      'HyDE & Multi-Query Expansion generates 3–5 orthogonal sub-queries (canonical terms, exact phrase anchors, site/date operators) executed concurrently over asyncio.',
      'MinHash LSH (128-perm Jaccard threshold >= 0.85) + canonical URL normalization strips UTM parameters, AMP mirrors, and syndicated duplicates before chunking.',
      'Two-tier fetch pipeline: fast HTTPX + Trafilatura readability parser (<120ms) with automatic fallback to Crawl4AI Playwright stealth worker for JS-hydrated SPAs and PDF OCR.',
      'Strict robots.txt & SSRF egress proxy blocks RFC1918/metadata IPs (169.254.169.254) and enforces per-domain token-bucket rate limits in Redis.',
    ],
    failureFallback:
      'If SearXNG upstream meta-engine throttles (HTTP 429), router circuit-breaks to cached Qdrant enterprise corpus + CommonCrawl/arXiv local snapshots with explicit freshness warning.',
  },
  {
    id: 'source-evaluation',
    order: 'Layer 02',
    name: 'Source Evaluation Layer',
    tagline: 'Domain Authority Profiling, Provenance Classification & Anti-SEO Spam Gate',
    openSourceStack: 'PostgreSQL Source Reliability Registry · CommonCrawl Hostgraph · FastText Classifier · TLS/DNS Verifier',
    latencyBudget: '< 45ms p95 (Redis-cached domain priors + streaming heuristics)',
    throughputTarget: '25,000 candidate URLs evaluated / sec',
    primaryResponsibility:
      'Grades every fetched document before embeddings enter reranking. Separates Tier-1 primary sources (official documentation, RFCs, SEC/EUR-Lex filings, peer-reviewed papers) from Tier-4 AI-generated SEO content farms and affiliate listicles.',
    inputContract: 'SourceDocument (URL, HTTP headers, DOM metadata, extracted prose)',
    outputContract: 'SourceReliabilityProfile + TrustScoreBreakdown (quarantines domains < 0.25)',
    engineeringDetails: [
      'Primary vs. Secondary Provenance Classifier inspects canonical citations, outbound reference density, DOI/arXiv/gov/edu identifiers, and author bylines.',
      'AI-Slop & SEO Content Farm Detector evaluates boilerplate-to-prose ratio, keyword stuffing entropy, affiliate link density (>12%), and missing publication timestamps.',
      'Temporal Anchor Parser resolves HTTP Last-Modified, JSON-LD dateModified, and inline date strings to UTC ISO-8601 for deterministic recency decay.',
      'Bayesian Domain Reputation Ledger updates source reliability priors asynchronously whenever downstream NLI fact verification logs confirmed contradictions or retractions.',
    ],
    failureFallback:
      'Unknown domains with clean TLS and non-spam DOM metrics receive a neutral Tier-3 prior (0.48) and require >= 2 independent corroborations before driving factual synthesis.',
  },
  {
    id: 'reranking',
    order: 'Layer 03',
    name: 'Reranking Layer',
    tagline: 'Reciprocal Rank Fusion, Cross-Encoder Pairwise Scoring & MMR Diversity Packing',
    openSourceStack: 'BAAI/bge-reranker-v2-m3 (vLLM / Triton FP16) · Reciprocal Rank Fusion · Maximal Marginal Relevance',
    latencyBudget: '110ms – 190ms p95 (batched top-100 -> top-12 chunks)',
    throughputTarget: '8,500 query-passage pairs / sec on 1x L40S GPU',
    primaryResponsibility:
      'Fuses sparse BM25 lexical rankings and dense cosine similarity candidates via Reciprocal Rank Fusion (RRF), then scores query-chunk pairs using a multilingual cross-encoder weighted by source trust and diversity.',
    inputContract: 'Top-100 Hybrid Candidate Chunks + SourceReliabilityProfile[]',
    outputContract: 'Top-12 Contextually Diverse, Trust-Weighted RerankedChunk[] (< 6,000 tokens)',
    engineeringDetails: [
      'Hybrid RRF merges lexical BM25 scores and 1024-dim BGE-M3 dense scores using score = sum(1 / (k + rank_i)) with k = 60, preventing single-retriever blind spots on exact error codes or part numbers.',
      'Cross-Encoder Pairwise Scoring (bge-reranker-v2-m3) jointly attends across [Query, Passage] tokens to eliminate bi-encoder semantic drift, calibrated via Platt sigmoid scaling.',
      'Trust-Modulated Final Rank combines relevance (0.68), source trust score (0.22), and section structural prominence (0.10) so low-trust clickbait cannot outrank primary specs.',
      'Maximal Marginal Relevance (lambda = 0.72) penalizes near-duplicate passages from the same domain, guaranteeing multi-perspective coverage inside the synthesis context budget.',
    ],
    failureFallback:
      'If GPU Triton reranker queue exceeds 250ms SLA, degrades gracefully to quantized ONNX MiniLM-L6 CPU cross-encoder or pure RRF + trust multiplier.',
  },
  {
    id: 'citation',
    order: 'Layer 04',
    name: 'Citation Layer',
    tagline: 'Character-Offset Span Binding, Evidence Graph Mapping & Quote Grounding',
    openSourceStack: 'Deterministic Span Aligner · Diff-Match-Patch · Content-Addressable Blob Store (SHA-256)',
    latencyBudget: '< 35ms p95 (post-synthesis deterministic verification)',
    throughputTarget: '15,000 claim-span bindings / sec',
    primaryResponsibility:
      'Enforces strict sentence-level provenance. Every synthesized factual assertion must bind to one or more exact character-offset evidence spans in the immutable fetched source snapshot—never hallucinated URLs or fabricated bracket numbers.',
    inputContract: 'Synthesized Draft Sentences + RerankedChunk[] with source character offsets',
    outputContract: 'CitationBinding[] (char_start, char_end, verbatim_quote, snapshot_hash)',
    engineeringDetails: [
      'Zero-Free-Generation URLs: The synthesis LLM outputs structured internal chunk IDs ([C14]); the Citation Layer deterministically resolves IDs to verified URLs, titles, and SHA-256 archived excerpts.',
      'Exact & Fuzzy Substring Span Matcher locates the supporting sentence inside the archived SourceDocument and records [char_start, char_end] offsets for highlight rendering.',
      'Multi-Source Consolidation merges redundant citations across identical facts while preserving distinct primary vs. corroborating evidence links.',
      'Ungrounded Claim Gate strips or flags any numerical statistic, date, or entity claim lacking at least one bound evidence span before streaming completes.',
    ],
    failureFallback:
      'Claims with broken or unresolvable chunk IDs are automatically quarantined into an "Unverified Context" footnote or regenerated with constrained evidence decoding.',
  },
  {
    id: 'fact-verification',
    order: 'Layer 05',
    name: 'Fact Verification Layer',
    tagline: 'Atomic Claim Decomposition, DeBERTa NLI Matrix & Contradiction Resolution',
    openSourceStack: 'MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli · Atomic Claim Decomposer · Temporal Reasoner',
    latencyBudget: '140ms – 260ms p95 (batched entailment inference)',
    throughputTarget: '4,200 claim-evidence NLI pairs / sec',
    primaryResponsibility:
      'Decomposes every synthesized answer into atomic propositions and verifies each proposition against retrieved source spans via Natural Language Inference (Entailment, Neutral, Contradiction), surfacing and resolving inter-source conflicts.',
    inputContract: 'Draft Answer + CitationBinding[] + Competing SourceChunks[]',
    outputContract: 'AtomicClaim[] + ContradictionCluster[] + VerifiedReport with Confidence Ledger',
    engineeringDetails: [
      'Atomic Claim Decomposition splits compound prose into single-predicate statements (e.g., Subject + Metric + Value + Timeframe) so partial hallucinations cannot hide inside true sentences.',
      'Batched NLI Stance Matrix evaluates every claim against both cited chunks and un-cited high-authority chunks to actively hunt for counter-evidence.',
      'Numeric & Unit Normalizer converts units (MB vs MiB, Q1 vs Jan–Mar, % deltas) and flags variance > 2.5% between sources as an explicit numeric contradiction.',
      'Temporal Supersession Engine resolves conflicting claims across publication dates (e.g., 2024 draft spec vs. 2026 final gazetted rule) while preserving transparent conflict annotations for the user.',
    ],
    failureFallback:
      'When two Tier-1 primary sources exhibit unresolved high-confidence contradiction (>0.80 NLI score), the verifier blocks single-answer synthesis and emits a structured Disputed Claim Matrix.',
  },
];

export const RESEARCH_WORKFLOW_STAGES: ResearchWorkflowStage[] = [
  {
    stage: 1,
    name: 'Intent Parsing & Multi-Hop Query Decomposition',
    layer: 'Search Engine Layer',
    executionModel: 'Async FastAPI + Structured Output Planner',
    operation:
      'Classifies query complexity (single-fact vs. comparative vs. multi-hop) and emits 3–5 orthogonal search sub-queries with explicit temporal constraints and domain hints.',
    gateCondition: 'Valid JSON QueryPlan with >= 1 canonical query & freshness policy',
    p95Latency: '85ms',
  },
  {
    stage: 2,
    name: 'Federated Search Fan-Out & Headless Crawl',
    layer: 'Search Engine Layer',
    executionModel: 'asyncio Fan-Out · SearXNG · Meilisearch · Qdrant · Crawl4AI',
    operation:
      'Queries federated web engines alongside internal semantic/lexical indices; fetches top 30 candidate URLs concurrently via Trafilatura or headless Chromium stealth workers.',
    gateCondition: '>= 5 clean non-empty SourceDocuments with HTTP 200 & SHA-256 hash',
    p95Latency: '720ms',
  },
  {
    stage: 3,
    name: 'Deduplication, Chunking & Domain Evaluation',
    layer: 'Source Evaluation Layer',
    executionModel: 'MinHash LSH + PostgreSQL Trust Registry + Spam Classifier',
    operation:
      'Eliminates syndicated mirrors via MinHash LSH, chunks clean markdown into 350-token overlapping windows with character offsets, and scores domain reliability & SEO spam heuristics.',
    gateCondition: 'Quarantine Tier-4 spam farms (TrustScore < 0.25); retain vetted pool',
    p95Latency: '45ms',
  },
  {
    stage: 4,
    name: 'Hybrid RRF, Cross-Encoder Reranking & MMR Packing',
    layer: 'Reranking Layer',
    executionModel: 'RRF (k=60) + BGE-Reranker-v2-m3 (Triton) + MMR (lambda=0.72)',
    operation:
      'Merges sparse BM25 + dense BGE-M3 rankings, scores top-100 passages pairwise with cross-encoder * trust multiplier, and selects 12 maximally diverse evidence chunks.',
    gateCondition: 'Context window <= 6,000 tokens with >= 3 independent source domains',
    p95Latency: '165ms',
  },
  {
    stage: 5,
    name: 'Grounded Evidence Synthesis with Chunk Handles',
    layer: 'Citation Layer',
    executionModel: 'Constrained Decoder Synthesis',
    operation:
      'Synthesizes structured answer referencing only explicit internal chunk handles ([C1]..[C12]) with strict instruction forbidding extrapolation beyond retrieved text.',
    gateCondition: 'Every factual paragraph carries >= 1 valid chunk handle',
    p95Latency: '540ms',
  },
  {
    stage: 6,
    name: 'Atomic Claim Decomposition & NLI Contradiction Scan',
    layer: 'Fact Verification Layer',
    executionModel: 'Claim Splitter + DeBERTa-v3-large-mnli Batch Inference',
    operation:
      'Splits synthesis into atomic claims, evaluates pairwise NLI entailment/contradiction against all vetted chunks, normalizes numbers/dates, and clusters conflicting sources.',
    gateCondition: 'Entailment score >= 0.72 OR explicit ContradictionCluster resolution',
    p95Latency: '210ms',
  },
  {
    stage: 7,
    name: 'Span-Anchored Citation Binding & Report Emission',
    layer: 'Citation & Verification Gate',
    executionModel: 'Deterministic Offset Aligner + SSE Stream',
    operation:
      'Resolves chunk handles to canonical [1]..[N] citations bound to exact [char_start, char_end] verbatim quotes and emits final report with per-claim trust audit metadata.',
    gateCondition: '100% of numeric/date claims span-bound; zero dangling citation indices',
    p95Latency: '30ms',
  },
];

export const RESEARCH_DATA_MODELS: ResearchDataModelSpec[] = [
  {
    id: 'model-source-document',
    name: 'SourceDocument & ReliabilityProfile',
    layer: 'Search & Source Evaluation Layers',
    storageTarget: 'PostgreSQL 16 (sources, domain_trust_registry) + S3 Content-Addressable Store',
    purpose:
      'Immutable record of every crawled web/enterprise artifact with cryptographic content hash, resolved publication date, provenance tier, and itemized trust penalty breakdown.',
    pydanticSchema: `class SourceReliabilityProfile(BaseModel):
    domain: str
    tier: Literal["TIER_1_PRIMARY", "TIER_2_TRADE", "TIER_3_COMMUNITY", "TIER_4_QUARANTINE"]
    authority_score: float = Field(ge=0.0, le=1.0)
    primary_provenance: bool
    spam_risk_score: float = Field(ge=0.0, le=1.0)
    bayesian_accuracy_prior: float = Field(default=0.70, ge=0.0, le=1.0)
    historical_contradiction_rate: float = Field(ge=0.0, le=1.0)

class SourceDocument(BaseModel):
    source_id: UUID
    canonical_url: HttpUrl
    domain: str
    content_sha256: str = Field(min_length=64, max_length=64)
    title: str
    published_at: datetime | None
    fetched_at: datetime
    clean_markdown: str
    reliability: SourceReliabilityProfile
    composite_trust_score: float = Field(ge=0.0, le=1.0)`,
    sqlOrIndexDdl: `CREATE TABLE research_sources (
    source_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_url TEXT NOT NULL,
    domain TEXT NOT NULL,
    content_sha256 CHAR(64) NOT NULL UNIQUE,
    published_at TIMESTAMPTZ,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reliability_tier TEXT NOT NULL CHECK (reliability_tier IN ('TIER_1_PRIMARY','TIER_2_TRADE','TIER_3_COMMUNITY','TIER_4_QUARANTINE')),
    composite_trust_score NUMERIC(5,4) NOT NULL CHECK (composite_trust_score BETWEEN 0 AND 1),
    s3_snapshot_uri TEXT NOT NULL
);
CREATE INDEX idx_research_sources_domain_trust ON research_sources (domain, composite_trust_score DESC);`,
  },
  {
    id: 'model-reranked-chunk',
    name: 'RerankedChunk & SpanOffset',
    layer: 'Reranking & Citation Layers',
    storageTarget: 'Qdrant Collection (dense 1024-dim + sparse SPLADE) / pgvector HNSW',
    purpose:
      'Connects retrieval scores (BM25, dense cosine, RRF, cross-encoder logit, MMR penalty) directly to exact byte/character offsets inside SourceDocument for deterministic citation highlighting.',
    pydanticSchema: `class RerankedChunk(BaseModel):
    chunk_id: UUID
    source_id: UUID
    citation_index: int = Field(ge=1)
    char_start: int = Field(ge=0)
    char_end: int = Field(gt=0)
    text: str
    bm25_rank: int | None
    dense_cosine_sim: float = Field(ge=0.0, le=1.0)
    rrf_score: float
    cross_encoder_logit: float
    trust_weighted_score: float = Field(ge=0.0, le=1.0)
    mmr_selected: bool = True`,
    sqlOrIndexDdl: `CREATE TABLE research_chunks (
    chunk_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES research_sources(source_id) ON DELETE CASCADE,
    char_start INTEGER NOT NULL CHECK (char_start >= 0),
    char_end INTEGER NOT NULL CHECK (char_end > char_start),
    chunk_text TEXT NOT NULL,
    embedding vector(1024) NOT NULL,
    tsv_tokens tsvector GENERATED ALWAYS AS (to_tsvector('english', chunk_text)) STORED
);
CREATE INDEX idx_research_chunks_hnsw ON research_chunks USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 128);
CREATE INDEX idx_research_chunks_gin ON research_chunks USING gin (tsv_tokens);`,
  },
  {
    id: 'model-verification-ledger',
    name: 'AtomicClaim, ContradictionCluster & CitationBinding',
    layer: 'Citation & Fact Verification Layers',
    storageTarget: 'PostgreSQL 16 (atomic_claims, contradiction_clusters) + Audit Ledger',
    purpose:
      'Audit-grade verification ledger storing every extracted atomic proposition, pairwise DeBERTa NLI entailment/contradiction probabilities, verbatim quote spans, and conflict resolution decisions.',
    pydanticSchema: `class EvidenceSpan(BaseModel):
    source_id: UUID
    citation_number: int
    stance: Literal["ENTAILMENT", "CONTRADICTION", "NEUTRAL"]
    nli_confidence: float = Field(ge=0.0, le=1.0)
    char_start: int
    char_end: int
    verbatim_quote: str

class ContradictionCluster(BaseModel):
    cluster_id: UUID
    conflict_type: Literal["TEMPORAL_SUPERSESSION", "NUMERIC_VARIANCE", "FACTUAL_NEGATION"]
    supporting_sources: list[UUID]
    dissenting_sources: list[UUID]
    resolution_rule_applied: str
    winning_stance_summary: str

class AtomicClaim(BaseModel):
    claim_id: UUID
    session_id: UUID
    claim_text: str
    verification_status: Literal["VERIFIED", "CONTRADICTION_RESOLVED", "DISPUTED", "REJECTED_UNGROUNDED"]
    trust_score: float = Field(ge=0.0, le=1.0)
    evidence_spans: list[EvidenceSpan]
    contradiction_cluster: ContradictionCluster | None = None`,
    sqlOrIndexDdl: `CREATE TABLE verified_claims (
    claim_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL,
    claim_text TEXT NOT NULL,
    verification_status TEXT NOT NULL,
    entailment_confidence NUMERIC(5,4) NOT NULL,
    contradiction_detected BOOLEAN NOT NULL DEFAULT FALSE,
    resolution_notes TEXT,
    evidence_bindings JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_verified_claims_session ON verified_claims (session_id, verification_status);`,
  },
];

export const TRUST_SCORE_FACTORS: TrustFactorSpec[] = [
  {
    symbol: 'A',
    factor: 'Domain Authority & Bayesian Prior',
    weight: '+0.30',
    range: '[0.00, 1.00]',
    formula: '0.30 * authorityScore',
    rationale: 'Anchors trust in curated hostgraph authority and historical verification accuracy over past runs.',
  },
  {
    symbol: 'P',
    factor: 'Primary Source Provenance',
    weight: '+0.20',
    range: '{0, 1}',
    formula: '0.20 * (primaryProvenance ? 1.0 : 0.35)',
    rationale: 'Rewards primary specifications, peer-reviewed papers, RFCs, and official filings over secondary commentary.',
  },
  {
    symbol: 'F',
    factor: 'Temporal Freshness Decay',
    weight: '+0.15',
    range: '(0.00, 1.00]',
    formula: '0.15 * exp(-0.0025 * ageDays)',
    rationale: 'Half-life ~277 days prevents stale 2022 documentation from beating current 2026 releases.',
  },
  {
    symbol: 'C',
    factor: 'Independent Corroboration',
    weight: '+0.35',
    range: '[0.00, 1.00]',
    formula: '0.35 * min(1.0, log2(1 + corroborations) / 2.5)',
    rationale: 'Sub-linear saturation rewards agreement across >= 3 distinct domain families without gaming.',
  },
  {
    symbol: 'K',
    factor: 'NLI Contradiction Penalty',
    weight: '-0.35',
    range: '[0, N]',
    formula: '-0.35 * min(1.0, contradictions * 0.45)',
    rationale: 'Heavily penalizes sources directly contradicted by Tier-1 evidence in DeBERTa-v3 entailment checks.',
  },
  {
    symbol: 'S',
    factor: 'SEO Farm / AI-Slop Risk',
    weight: '-0.25',
    range: '[0.00, 1.00]',
    formula: '-0.25 * spamRisk',
    rationale: 'Suppresses keyword-stuffed listicles, high affiliate density, and synthetic scraper domains.',
  },
];

export const CONTRADICTION_PROTOCOLS: ContradictionProtocolSpec[] = [
  {
    id: 'proto-temporal',
    conflictType: 'Temporal Supersession Conflict',
    detectionSignal: 'DeBERTa NLI Contradiction (> 0.78) + publication date delta > 90 days on evolving API/law/version.',
    resolutionRule: 'Prefer newer Tier-1 primary documentation; annotate deprecated figure as superseded historical context.',
    confidenceThreshold: 'NLI >= 0.78 & Date Delta >= 90d',
    exampleResolution: '2024 EU AI Act draft timeline overridden by Official Journal gazetted 2024/1689 entry-into-force schedule.',
  },
  {
    id: 'proto-numeric',
    conflictType: 'Quantitative / Benchmark Variance',
    detectionSignal: 'Normalized numeric extractor detects > 2.5% divergence on identical entity + metric + hardware/unit.',
    resolutionRule: 'Require methodology provenance (batch size, quantization, hardware SKU). Present range if contexts differ; prefer primary benchmark over third-party estimate.',
    confidenceThreshold: 'Normalized Delta > 2.5%',
    exampleResolution: 'Distinguishes FP8 TensorRT-LLM peak tok/s on H200 SXM vs. BF16 vLLM baseline on MI300X.',
  },
  {
    id: 'proto-authority',
    conflictType: 'Primary Spec vs. Secondary Rumor',
    detectionSignal: 'Tier-1 primary source NLI contradicts Tier-3 blog or social post with score >= 0.75.',
    resolutionRule: 'Elevate Tier-1 source to Verified Primary; mark contradicting Tier-3 claim as refuted and record penalty in Domain Bayesian Reputation Ledger.',
    confidenceThreshold: 'Tier Gap >= 2 & NLI >= 0.75',
    exampleResolution: 'Official CUDA 12.6 Release Notes supersede unverified forum speculation on Blackwell FP4 support.',
  },
  {
    id: 'proto-disputed',
    conflictType: 'Unresolved Peer Disagreement',
    detectionSignal: 'Two Tier-1 primary sources conflict within same 30-day window without supersession.',
    resolutionRule: 'Halt single-answer convergence; render explicit side-by-side Disputed Claim Matrix citing both primary sources verbatim.',
    confidenceThreshold: 'Both Tier 1 & NLI >= 0.80',
    exampleResolution: 'Conflicting academic ablation results reported across two concurrent ICML preprints.',
  },
];

export const SOURCE_RELIABILITY_TIERS: SourceReliabilityTierSpec[] = [
  {
    tier: 'Tier 1: Primary & Peer-Reviewed',
    priorTrust: '0.88 – 0.99',
    freshnessHalfLife: '540 days (Specs / Laws)',
    allowedDomainsExample: 'arxiv.org, eur-lex.europa.eu, sec.gov, docs.nvidia.com, ietf.org, github.com (official orgs)',
    crawlAndVerificationPolicy: 'Full-text archival + SHA-256 immutable snapshot; authoritative tie-breaker in NLI contradiction clusters.',
    quarantineTrigger: 'Only upon official retraction notice or cryptographic TLS chain compromise.',
  },
  {
    tier: 'Tier 2: Established Technical & Trade',
    priorTrust: '0.68 – 0.86',
    freshnessHalfLife: '270 days',
    allowedDomainsExample: 'engineering.fb.com, cloud.google.com/blog, lwn.net, semianalysis.com, nature.com/news',
    crawlAndVerificationPolicy: 'Standard Crawl4AI extraction + publication date verification; requires 1 corroboration for hard financial/legal numbers.',
    quarantineTrigger: 'Demoted to Tier 3 if historical NLI contradiction rate exceeds 18% over 30-day rolling window.',
  },
  {
    tier: 'Tier 3: Community & Unverified Blogs',
    priorTrust: '0.40 – 0.65',
    freshnessHalfLife: '120 days',
    allowedDomainsExample: 'medium.com, dev.to, news.ycombinator.com, reddit.com, stackoverflow.com, personal substacks',
    crawlAndVerificationPolicy: 'Allowed for anecdotal debugging/experience signals only; blocked from sole factual citation unless corroborated by >= 2 independent sources.',
    quarantineTrigger: 'Auto-demoted if affiliate density > 10% or missing primary references across 5 consecutive runs.',
  },
  {
    tier: 'Tier 4: SEO Farm / Quarantined',
    priorTrust: '0.00 – 0.24',
    freshnessHalfLife: 'N/A (Blocked)',
    allowedDomainsExample: 'Synthetic scraper mirrors, programmatic "Best X in 2026" listicles, unattributed AI rewrite farms',
    crawlAndVerificationPolicy: 'Excluded pre-reranking at Source Evaluation Gate; never enters synthesis context window or citation output.',
    quarantineTrigger: 'Triggered automatically by SpamRisk >= 0.70, MinHash duplicate ring membership, or >= 3 confirmed NLI fabrications.',
  },
];

export const VERIFICATION_SCENARIOS: VerificationScenario[] = [
  {
    id: 'scenario-cuda-rocm',
    title: 'CUDA 12.6 vs. ROCm 6.2 LLM Inference Throughput & Memory Claims',
    query: 'Compare official Llama-3.1-70B FP8 inference throughput benchmarks on NVIDIA H200 (CUDA 12.6) vs AMD MI300X (ROCm 6.2).',
    queryIntent: 'Comparative Technical Benchmark · Hardware & Kernel Verification',
    synthesizedAnswer:
      'On single-node 8x GPU configurations running Llama-3.1-70B in FP8, NVIDIA MLPerf Inference v4.1 submissions on H200 SXM (CUDA 12.6 / TensorRT-LLM) report up to 31,712 tokens/sec in Offline Server mode [1], driven by 4.8 TB/s HBM3e bandwidth [2]. Meanwhile, AMD ROCm 6.2 engineering benchmarks on 8x MI300X with vLLM 0.6.1 report 24,800 tokens/sec under FP8 KV-cache quantization [3], leveraging 5.3 TB/s HBM3 bandwidth and 192 GB VRAM per accelerator [3]. An unverified third-party blog claiming "MI300X achieves 48,000 tokens/sec single-node BF16" was flagged as a Contradiction against AMD primary documentation and quarantined from final numeric reporting [4].',
    sources: [
      {
        sourceId: 'src-nvidia-mlperf',
        citationNumber: 1,
        title: 'MLPerf Inference v4.1 H200 & TensorRT-LLM Submission Results',
        domain: 'developer.nvidia.com',
        tier: 'Tier 1: Primary & Peer-Reviewed',
        publishedDate: '2026-08-28',
        authorityScore: 0.96,
        primaryProvenance: true,
        ageDays: 48,
        corroborations: 4,
        contradictions: 0,
        spamRisk: 0.02,
        excerpt: '8x H200 SXM GPUs running TensorRT-LLM on CUDA 12.6 achieved 31,712 tokens/sec on Llama-3.1-70B FP8 (Offline scenario, ISL=1024, OSL=128).',
        contentHash: '8a91f4c2e10b7d39a40219c0f38a1244e9b2100a',
      },
      {
        sourceId: 'src-nvidia-h200-spec',
        citationNumber: 2,
        title: 'NVIDIA H200 Tensor Core Architecture Datasheet',
        domain: 'resources.nvidia.com',
        tier: 'Tier 1: Primary & Peer-Reviewed',
        publishedDate: '2026-05-14',
        authorityScore: 0.97,
        primaryProvenance: true,
        ageDays: 120,
        corroborations: 6,
        contradictions: 0,
        spamRisk: 0.01,
        excerpt: 'H200 integrates 141 GB of HBM3e memory delivering 4.8 TB/s peak memory bandwidth per accelerator.',
        contentHash: '4d20c8b99a11e73028bd992a765c1104a88f220b',
      },
      {
        sourceId: 'src-amd-rocm',
        citationNumber: 3,
        title: 'ROCm 6.2 & vLLM Performance Tuning on Instinct MI300X',
        domain: 'rocm.blogs.amd.com',
        tier: 'Tier 1: Primary & Peer-Reviewed',
        publishedDate: '2026-09-19',
        authorityScore: 0.94,
        primaryProvenance: true,
        ageDays: 32,
        corroborations: 3,
        contradictions: 0,
        spamRisk: 0.03,
        excerpt: 'Equipped with 192 GB HBM3 at 5.3 TB/s bandwidth, an 8x MI300X node running ROCm 6.2 and vLLM reaches 24,800 output tokens/sec on Llama-3.1-70B FP8.',
        contentHash: '91bc22f40812da66109e8f12c9411b77d0119e3c',
      },
      {
        sourceId: 'src-seo-blog',
        citationNumber: 4,
        title: 'Top 10 AI GPU Secrets: Why MI300X Hits 48k tok/s BF16',
        domain: 'aitech-benchmarks-daily.example',
        tier: 'Tier 4: SEO Farm / Quarantined',
        publishedDate: '2025-11-03',
        authorityScore: 0.22,
        primaryProvenance: false,
        ageDays: 408,
        corroborations: 0,
        contradictions: 2,
        spamRisk: 0.81,
        excerpt: 'Unverified claim: Single-node 8x MI300X reaches 48,000 tokens/sec in BF16 precision without quantization.',
        contentHash: 'f00192b88c31a409e2d1104b9088c112a55e019d',
      },
    ],
    claims: [
      {
        claimId: 'C-01',
        claimText: '8x NVIDIA H200 SXM on CUDA 12.6 / TensorRT-LLM achieved 31,712 tokens/sec on Llama-3.1-70B FP8 with 4.8 TB/s HBM3e bandwidth.',
        verificationStatus: 'Verified',
        resolutionSummary: 'Direct entailment across MLPerf v4.1 submission and official H200 datasheet.',
        evidenceLinks: [
          {
            sourceId: 'src-nvidia-mlperf',
            citationNumber: 1,
            stance: 'ENTAILMENT',
            nliConfidence: 0.96,
            charSpan: 'chars 412..561',
            verbatimQuote: '8x H200 SXM GPUs running TensorRT-LLM on CUDA 12.6 achieved 31,712 tokens/sec on Llama-3.1-70B FP8.',
          },
          {
            sourceId: 'src-nvidia-h200-spec',
            citationNumber: 2,
            stance: 'ENTAILMENT',
            nliConfidence: 0.94,
            charSpan: 'chars 188..289',
            verbatimQuote: 'H200 integrates 141 GB of HBM3e memory delivering 4.8 TB/s peak memory bandwidth per accelerator.',
          },
        ],
      },
      {
        claimId: 'C-02',
        claimText: '8x AMD MI300X on ROCm 6.2 / vLLM delivers 24,800 tokens/sec in FP8 with 192 GB HBM3 at 5.3 TB/s bandwidth.',
        verificationStatus: 'Verified',
        resolutionSummary: 'Corroborated directly by official AMD ROCm 6.2 engineering documentation.',
        evidenceLinks: [
          {
            sourceId: 'src-amd-rocm',
            citationNumber: 3,
            stance: 'ENTAILMENT',
            nliConfidence: 0.95,
            charSpan: 'chars 890..1048',
            verbatimQuote: 'Equipped with 192 GB HBM3 at 5.3 TB/s bandwidth, an 8x MI300X node running ROCm 6.2 and vLLM reaches 24,800 output tokens/sec on Llama-3.1-70B FP8.',
          },
        ],
      },
      {
        claimId: 'C-03',
        claimText: 'Third-party claim of 48,000 tokens/sec BF16 on single-node 8x MI300X contradicts AMD primary telemetry and memory-bandwidth ceilings.',
        verificationStatus: 'Contradiction Resolved',
        resolutionSummary: 'Authority + Numeric Conflict: Tier-1 ROCm blog (Trust 0.91) overrides Tier-4 unverified blog (Trust 0.04, SpamRisk 0.81).',
        evidenceLinks: [
          {
            sourceId: 'src-seo-blog',
            citationNumber: 4,
            stance: 'CONTRADICTION',
            nliConfidence: 0.91,
            charSpan: 'chars 95..201',
            verbatimQuote: 'Single-node 8x MI300X reaches 48,000 tokens/sec in BF16 precision without quantization.',
          },
          {
            sourceId: 'src-amd-rocm',
            citationNumber: 3,
            stance: 'ENTAILMENT',
            nliConfidence: 0.93,
            charSpan: 'chars 890..1048',
            verbatimQuote: '8x MI300X node running ROCm 6.2 and vLLM reaches 24,800 output tokens/sec on Llama-3.1-70B FP8.',
          },
        ],
      },
    ],
  },
  {
    id: 'scenario-eu-ai-act',
    title: 'EU AI Act (Regulation 2024/1689) GPAI & High-Risk Enforcement Deadlines',
    query: 'What are the legally binding enforcement dates for GPAI obligations and Annex III high-risk AI systems under the EU AI Act?',
    queryIntent: 'Regulatory Compliance · Temporal Supersession & Legal Citation Audit',
    synthesizedAnswer:
      'Under Regulation (EU) 2024/1689 published in the Official Journal of the European Union on 12 July 2024, the Act entered into force on 1 August 2024 [1]. General-Purpose AI (GPAI) governance rules (Chapter V) become legally applicable 12 months post-entry into force on 2 August 2025 [1][2], whereas full obligations for Annex III high-risk AI systems take effect 24 months after entry into force on 2 August 2026 [1]. An outdated 2023 Parliament draft blog stating "all AI Act fines apply uniformly in Q1 2025" was rejected by the Temporal Supersession Engine in favor of the gazetted Official Journal text [3].',
    sources: [
      {
        sourceId: 'src-eurlex-1689',
        citationNumber: 1,
        title: 'Regulation (EU) 2024/1689 — Official Journal of the EU (Article 113)',
        domain: 'eur-lex.europa.eu',
        tier: 'Tier 1: Primary & Peer-Reviewed',
        publishedDate: '2024-07-12',
        authorityScore: 0.99,
        primaryProvenance: true,
        ageDays: 160,
        corroborations: 8,
        contradictions: 0,
        spamRisk: 0.00,
        excerpt: 'Article 113: This Regulation shall apply from 2 August 2026. Chapter V (GPAI) shall apply from 2 August 2025.',
        contentHash: '71ca88b2e91f0043188d9c4412aa7711bb09234e',
      },
      {
        sourceId: 'src-ec-ai-office',
        citationNumber: 2,
        title: 'European Commission AI Office Implementation Timeline',
        domain: 'digital-strategy.ec.europa.eu',
        tier: 'Tier 1: Primary & Peer-Reviewed',
        publishedDate: '2025-02-10',
        authorityScore: 0.97,
        primaryProvenance: true,
        ageDays: 95,
        corroborations: 5,
        contradictions: 0,
        spamRisk: 0.01,
        excerpt: 'Rules on General-Purpose AI models enter into application on 2 August 2025, 12 months after entry into force.',
        contentHash: '54ef0129d4b211a90c8871a0e3211ff40098a71b',
      },
      {
        sourceId: 'src-stale-2023-draft',
        citationNumber: 3,
        title: '2023 Commentary: Expect Unified EU AI Fines Starting Q1 2025',
        domain: 'compliance-digest-archive.example',
        tier: 'Tier 3: Community & Unverified Blogs',
        publishedDate: '2023-06-18',
        authorityScore: 0.45,
        primaryProvenance: false,
        ageDays: 912,
        corroborations: 0,
        contradictions: 1,
        spamRisk: 0.28,
        excerpt: 'Based on early committee drafts, full enforcement and fines are projected to begin uniformly in Q1 2025.',
        contentHash: '22ac98410f7b23199e00d1145a98b110cc45e82a',
      },
    ],
    claims: [
      {
        claimId: 'C-01',
        claimText: 'Chapter V GPAI obligations apply from 2 August 2025 (12 months after 1 August 2024 entry into force).',
        verificationStatus: 'Verified',
        resolutionSummary: 'Confirmed verbatim by EUR-Lex Article 113 and European Commission AI Office schedule.',
        evidenceLinks: [
          {
            sourceId: 'src-eurlex-1689',
            citationNumber: 1,
            stance: 'ENTAILMENT',
            nliConfidence: 0.98,
            charSpan: 'chars 40120..40240',
            verbatimQuote: 'Chapter V (GPAI) shall apply from 2 August 2025.',
          },
          {
            sourceId: 'src-ec-ai-office',
            citationNumber: 2,
            stance: 'ENTAILMENT',
            nliConfidence: 0.96,
            charSpan: 'chars 210..335',
            verbatimQuote: 'Rules on General-Purpose AI models enter into application on 2 August 2025, 12 months after entry into force.',
          },
        ],
      },
      {
        claimId: 'C-02',
        claimText: 'Early 2023 projection of uniform Q1 2025 enforcement is superseded by the final gazetted Official Journal text (2 August 2026 for Annex III).',
        verificationStatus: 'Contradiction Resolved',
        resolutionSummary: 'Temporal Supersession + Tier-1 Legal Priority: 2024 Official Journal text overrides stale 2023 draft commentary.',
        evidenceLinks: [
          {
            sourceId: 'src-eurlex-1689',
            citationNumber: 1,
            stance: 'ENTAILMENT',
            nliConfidence: 0.99,
            charSpan: 'chars 39980..40080',
            verbatimQuote: 'Article 113: This Regulation shall apply from 2 August 2026.',
          },
          {
            sourceId: 'src-stale-2023-draft',
            citationNumber: 3,
            stance: 'CONTRADICTION',
            nliConfidence: 0.89,
            charSpan: 'chars 140..248',
            verbatimQuote: 'full enforcement and fines are projected to begin uniformly in Q1 2025.',
          },
        ],
      },
    ],
  },
];
