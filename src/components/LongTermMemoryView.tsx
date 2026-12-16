import { useState } from 'react';
import {
  Database,
  Layers,
  Search,
  Zap,
  Clock,
  Sliders,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  HardDrive,
} from 'lucide-react';
import {
  MEMORY_SCOPES,
  MEMORY_LIFECYCLE_PHASES,
  RETRIEVAL_PIPELINE_STEPS,
  RANKING_PARAMETERS,
  MEMORY_UPDATE_STRATEGIES,
  MEMORY_PRUNING_STRATEGIES,
  HYBRID_RETRIEVAL_SQL_SAMPLE,
} from '../data/memoryArchData';
import type { MemoryScope } from '../data/memoryArchTypes';
import { calculateMemoryScore, filterMemoryScopes } from '../data/condorLogic';

const SCOPES: Array<MemoryScope | 'All'> = [
  'All',
  'user memory',
  'project memory',
  'agent memory',
  'vector memory',
  'conversational memory',
];

export function LongTermMemoryView() {
  const [selectedScope, setSelectedScope] = useState<MemoryScope | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'scopes' | 'lifecycle' | 'retrieval' | 'ranking' | 'update-pruning'>('scopes');
  const [copiedSql, setCopiedSql] = useState(false);

  // Interactive Ranking Simulator State
  const [simCosine, setSimCosine] = useState<number>(0.88);
  const [simAgeHours, setSimAgeHours] = useState<number>(24);
  const [simImportance, setSimImportance] = useState<number>(8);
  const [simAccessCount, setSimAccessCount] = useState<number>(12);
  const [simProjectMatch, setSimProjectMatch] = useState<boolean>(true);
  const [simUserMatch, setSimUserMatch] = useState<boolean>(true);

  const calculatedScore = calculateMemoryScore({
    cosineSim: simCosine,
    deltaHours: simAgeHours,
    importance: simImportance,
    accessCount: simAccessCount,
    projectMatch: simProjectMatch,
    userMatch: simUserMatch,
  });

  const filteredScopes = filterMemoryScopes(MEMORY_SCOPES, selectedScope, searchQuery);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(HYBRID_RETRIEVAL_SQL_SAMPLE);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Principal Memory Architect Header */}
      <div className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
            Phase 05 · Long-Term Memory Engine
          </span>
          <span className="text-xs text-slate-500 font-mono">
            PostgreSQL 16 · pgvector 768-dim · Redis 7 Streams · Bi-Temporal
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Tri-Partite Bi-Temporal Memory Engine
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-4xl leading-relaxed">
          Production cognitive memory substrate for Condor Nexus AI. Fuses short-term conversational
          sliding buffers in Redis with persistent episodic, semantic, and procedural knowledge graphs in
          PostgreSQL with pgvector HNSW cosine ranking and mathematical recency decay.
        </p>

        {/* Multi-Tier Substrate Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-blue-700 font-bold uppercase">L1 Buffer</span>
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                &lt; 2ms Latency
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-blue-600" />
              Redis 7 Ephemeral Session Bus
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Sliding conversation window, active entity scratchpad, and capability token TTL expiry.
            </p>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-purple-700 font-bold uppercase">L2 Knowledge</span>
              <span className="text-purple-700 font-semibold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                ACID + 768-dim HNSW
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-600" />
              PostgreSQL 16 + pgvector Plane
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Bi-temporal valid_from/to memory graph, user profiles, codebase AST symbols, and ADRs.
            </p>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="text-amber-700 font-bold uppercase">L3 Compliance</span>
              <span className="text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                7-Year WORM Parquet
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-amber-600" />
              Encrypted Cold Storage Archive
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              S3 Object Lock compliance storage for historical reflection traces and regulatory forensics.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('scopes')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'scopes'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5 inline mr-1.5" />
            5 Memory Scopes ({filteredScopes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lifecycle')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'lifecycle'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5 inline mr-1.5" />
            Memory Lifecycle
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('retrieval')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'retrieval'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5 inline mr-1.5" />
            Hybrid Retrieval Pipeline
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ranking')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'ranking'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 inline mr-1.5" />
            Ranking Simulator & Formula
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('update-pruning')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'update-pruning'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" />
            Update & Pruning Strategy
          </button>
        </div>

        {activeTab === 'retrieval' && (
          <button
            type="button"
            onClick={handleCopySql}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors cursor-pointer"
          >
            {copiedSql ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>SQL Query Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Hybrid SQL</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* TAB 1: 5 Memory Scopes Explorer */}
      {activeTab === 'scopes' && (
        <section id="memory-scopes" className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3 border border-slate-200 rounded-md">
            <div className="flex flex-wrap items-center gap-1.5">
              {SCOPES.map((scope) => {
                const isSelected = selectedScope === scope;
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setSelectedScope(scope)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {scope}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                aria-label="Search memory scopes"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memory scopes..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Scope Cards */}
          <div className="space-y-4">
            {filteredScopes.map((s) => (
              <div
                key={s.id}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {s.scope}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500">{s.ttlAndRetention}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded border border-slate-200">
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">Substrate:</span>
                    <span className="text-slate-600 font-mono text-[11px]">{s.substrate}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">Schema Model:</span>
                    <span className="text-slate-600 font-mono text-[11px]">{s.schemaModel}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">Key Access Pattern:</span>
                    <span className="text-slate-600 font-mono text-[11px]">{s.primaryKeyPattern}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 block mb-0.5">Access Control (ACL):</span>
                    <span className="text-slate-600 text-[11px]">{s.privacyAndAcl}</span>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/50 rounded border border-blue-100 text-xs">
                  <span className="font-bold text-blue-900 block mb-1">Production Ingestion Example:</span>
                  <p className="text-blue-800 text-[11px] leading-relaxed">{s.businessExample}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: Memory Lifecycle */}
      {activeTab === 'lifecycle' && (
        <section id="memory-lifecycle" className="space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Clock className="w-6 h-6 text-blue-700" />
              Memory Lifecycle: Ingestion to Bi-Temporal Decay
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Five continuous phases guaranteeing sub-second indexing, strict provenance preservation, and deterministic supersession.
            </p>
          </div>

          <div className="space-y-4">
            {MEMORY_LIFECYCLE_PHASES.map((p) => (
              <div
                key={p.phaseNumber}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex items-start gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold font-mono text-sm flex items-center justify-center shrink-0 mt-0.5">
                  {p.phaseNumber}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {p.subsystem}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                        Budget: {p.latencyBudget}
                      </span>
                      <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {p.slaTarget}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{p.operation}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    <strong>Trigger:</strong> {p.triggerEvent}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Multi-Stage Hybrid Retrieval Pipeline */}
      {activeTab === 'retrieval' && (
        <section id="retrieval-pipeline" className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Zap className="w-6 h-6 text-blue-700" />
              Multi-Stage Hybrid Retrieval Pipeline (RRF + HNSW)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              5-step query execution path combining Redis semantic caching, PostgreSQL tenant pre-filtering,
              and Reciprocal Rank Fusion of dense embeddings and sparse lexical tokens.
            </p>
          </div>

          <div className="space-y-3">
            {RETRIEVAL_PIPELINE_STEPS.map((step) => (
              <div
                key={step.step}
                className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex items-start gap-4"
              >
                <div className="w-7 h-7 rounded-full bg-blue-700 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  {step.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold text-slate-900">{step.stageName}</h3>
                      <span className="text-[11px] font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        {step.technology}
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {step.latency}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{step.queryAction}</p>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono">
                    <strong>Output:</strong> {step.scoringOutput}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* SQL Sample Card */}
          <div className="bg-slate-950 text-slate-200 rounded-lg border border-slate-800 p-5 font-mono text-xs overflow-x-auto shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300">PRODUCTION HYBRID RETRIEVAL SQL SCRIPT</span>
              <span className="text-[11px] text-slate-500">PostgreSQL 16 · pgvector · pg_trgm</span>
            </div>
            <pre className="text-[11px] leading-relaxed text-slate-300">
              {HYBRID_RETRIEVAL_SQL_SAMPLE}
            </pre>
          </div>
        </section>
      )}

      {/* TAB 4: Memory Ranking Formula & Interactive Simulator */}
      {activeTab === 'ranking' && (
        <section id="ranking-simulator" className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Sliders className="w-6 h-6 text-blue-700" />
              Memory Ranking Formula & Interactive Simulator
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Production ranking weights combining dense vector cosine similarity, exponential recency decay,
              intrinsic importance, access frequency reinforcement, and contextual affinity.
            </p>
          </div>

          {/* Interactive Calculation Simulator */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono text-blue-700 font-semibold uppercase tracking-wider">
                  Live Ranking Sandbox
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  Simulate Real-Time Memory Ranking Score
                </h3>
                <p className="text-xs text-slate-500">
                  Adjust parameters below to see how the mathematical formula weights semantic proximity against decay.
                </p>
              </div>

              <div className="sm:text-right shrink-0 p-3 bg-slate-900 text-white rounded-md">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Composite Rank Score</span>
                <span className="text-2xl font-bold font-mono text-emerald-400">
                  {calculatedScore.toFixed(4)}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {calculatedScore >= 0.75 ? 'P0 Prompt Injection' : calculatedScore >= 0.50 ? 'P1 Candidate Pool' : 'Pruned / Sub-Threshold'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Cosine Similarity Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="sim-cosine" className="text-slate-700">Vector Cosine Similarity (40%):</label>
                  <span className="font-mono tabular-nums text-blue-700 font-bold">{simCosine.toFixed(2)}</span>
                </div>
                <input
                  id="sim-cosine"
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={simCosine}
                  onChange={(e) => setSimCosine(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">Cosine distance between query & chunk</span>
              </div>

              {/* Age in Hours Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="sim-age" className="text-slate-700">Age in Hours (25% Decay):</label>
                  <span className="font-mono tabular-nums text-purple-700 font-bold">{simAgeHours}h</span>
                </div>
                <input
                  id="sim-age"
                  type="range"
                  min="0"
                  max="720"
                  step="6"
                  value={simAgeHours}
                  onChange={(e) => setSimAgeHours(parseInt(e.target.value, 10))}
                  className="w-full accent-purple-700 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">exp(-0.005 * {simAgeHours}) = {Math.exp(-0.005 * simAgeHours).toFixed(3)} decay factor</span>
              </div>

              {/* Importance Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="sim-importance" className="text-slate-700">Importance Weight (15%):</label>
                  <span className="font-mono tabular-nums text-amber-700 font-bold">{simImportance} / 10</span>
                </div>
                <input
                  id="sim-importance"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={simImportance}
                  onChange={(e) => setSimImportance(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-700 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">10 = Core ADR / Policy, 1 = Casual discussion</span>
              </div>

              {/* Access Count Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="sim-access" className="text-slate-700">Access Count (10% Freq):</label>
                  <span className="font-mono tabular-nums text-emerald-700 font-bold">{simAccessCount} references</span>
                </div>
                <input
                  id="sim-access"
                  type="range"
                  min="0"
                  max="64"
                  step="1"
                  value={simAccessCount}
                  onChange={(e) => setSimAccessCount(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 block">Reinforcement factor: log2(1 + count) / 6</span>
              </div>

              {/* Affinity Toggles */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-700">Contextual Affinity (10%):</div>
                <div className="flex items-center gap-4 text-xs pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simProjectMatch}
                      onChange={(e) => setSimProjectMatch(e.target.checked)}
                      className="accent-blue-700"
                    />
                    <span>Same Project (+0.06)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simUserMatch}
                      onChange={(e) => setSimUserMatch(e.target.checked)}
                      className="accent-blue-700"
                    />
                    <span>Same User (+0.04)</span>
                  </label>
                </div>
                <span className="text-[10px] text-slate-500 block">Bonus score for active workspace proximity</span>
              </div>
            </div>
          </div>

          {/* Formula Table */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Mathematical Parameters & Weight Allocation
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-2.5">Factor</th>
                    <th className="px-4 py-2.5">Weight</th>
                    <th className="px-4 py-2.5">Formula</th>
                    <th className="px-4 py-2.5">Production Rationale</th>
                    <th className="px-4 py-2.5">Reference Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {RANKING_PARAMETERS.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-sans font-bold text-slate-900">{p.factor}</td>
                      <td className="px-4 py-2.5 text-blue-700 font-bold">{p.weight * 100}%</td>
                      <td className="px-4 py-2.5 text-slate-700">{p.formula}</td>
                      <td className="px-4 py-2.5 font-sans text-slate-600 max-w-sm">{p.rationale}</td>
                      <td className="px-4 py-2.5 text-emerald-700 font-sans">{p.exampleValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: Memory Update & Pruning Strategy */}
      {activeTab === 'update-pruning' && (
        <div className="space-y-12">
          {/* Memory Update Strategy */}
          <section id="update-strategy" className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <RefreshCw className="w-6 h-6 text-blue-700" />
                Memory Update Strategy & Bi-Temporal Invariants
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Zero-overwrite historical truth: updates create new timestamp intervals while preserving past lineage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MEMORY_UPDATE_STRATEGIES.map((u, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {u.writePattern}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{u.consistencyModel}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{u.scenario}</h3>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Locking Mechanism: </span>
                      <span className="text-slate-600 font-mono text-[11px]">{u.lockingMechanism}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Conflict Resolution: </span>
                      <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                        {u.conflictResolution}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Memory Pruning Strategy */}
          <section id="pruning-strategy" className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Trash2 className="w-6 h-6 text-rose-700" />
                Memory Pruning & Cluster Compaction Strategy
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Automated background lifecycle routines preventing vector index bloat while guaranteeing GDPR compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MEMORY_PRUNING_STRATEGIES.map((pr, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3"
                >
                  <div className="border-b border-slate-100 pb-2">
                    <h3 className="text-sm font-bold text-slate-900">{pr.tier}</h3>
                    <span className="text-[11px] font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 inline-block mt-1">
                      Schedule: {pr.schedule}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Pruning Condition: </span>
                      <span className="text-slate-600 font-mono text-[11px]">{pr.pruningCondition}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Action Taken: </span>
                      <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                        {pr.actionTaken}
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Data Preservation: </span>
                      <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                        {pr.dataPreservation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
