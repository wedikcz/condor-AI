import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Search,
} from 'lucide-react';
import {
  CONTRADICTION_PROTOCOLS,
  DEEP_RESEARCH_META,
  RESEARCH_COMPONENTS,
  RESEARCH_DATA_MODELS,
  RESEARCH_WORKFLOW_STAGES,
  SOURCE_RELIABILITY_TIERS,
  TRUST_SCORE_FACTORS,
  VERIFICATION_SCENARIOS,
} from '../data/deepResearchData';
import type { ResearchComponentId } from '../data/deepResearchTypes';
import {
  analyzeClaimVerification,
  buildDeepResearchMarkdown,
  calculateSourceTrustScore,
  filterReliabilityTiers,
} from '../data/condorLogic';

type ResearchSectionTab =
  | 'architecture'
  | 'workflow'
  | 'data-models'
  | 'trust-scoring'
  | 'contradictions'
  | 'reliability';

const SECTION_TABS: Array<{ id: ResearchSectionTab; label: string }> = [
  { id: 'architecture', label: 'Architecture & 5 Layers' },
  { id: 'workflow', label: '7-Stage Workflow' },
  { id: 'data-models', label: 'Data Models' },
  { id: 'trust-scoring', label: 'Trust Scoring' },
  { id: 'contradictions', label: 'Contradiction & Workbench' },
  { id: 'reliability', label: 'Source Reliability' },
];

export function DeepResearchEngineView() {
  const [activeTab, setActiveTab] = useState<ResearchSectionTab>('architecture');
  const [selectedComponentId, setSelectedComponentId] =
    useState<ResearchComponentId>('search-engine');
  const [selectedModelId, setSelectedModelId] = useState<string>(RESEARCH_DATA_MODELS[0].id);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(VERIFICATION_SCENARIOS[0].id);
  const [selectedSourceId, setSelectedSourceId] = useState<string>(
    VERIFICATION_SCENARIOS[0].sources[0].sourceId
  );
  const [reliabilityQuery, setReliabilityQuery] = useState<string>('');
  const [copiedCodeBlock, setCopiedCodeBlock] = useState<'pydantic' | 'sql' | null>(null);
  const [specExported, setSpecExported] = useState<boolean>(false);

  // Interactive Trust Scoring Simulator State
  const [simAuthority, setSimAuthority] = useState<number>(0.92);
  const [simPrimary, setSimPrimary] = useState<boolean>(true);
  const [simAgeDays, setSimAgeDays] = useState<number>(45);
  const [simCorroborations, setSimCorroborations] = useState<number>(3);
  const [simContradictions, setSimContradictions] = useState<number>(0);
  const [simSpamRisk, setSimSpamRisk] = useState<number>(0.03);

  const activeComponent =
    RESEARCH_COMPONENTS.find((c) => c.id === selectedComponentId) ?? RESEARCH_COMPONENTS[0];
  const activeModel =
    RESEARCH_DATA_MODELS.find((m) => m.id === selectedModelId) ?? RESEARCH_DATA_MODELS[0];
  const activeScenario =
    VERIFICATION_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? VERIFICATION_SCENARIOS[0];
  const activeScenarioSource =
    activeScenario.sources.find((s) => s.sourceId === selectedSourceId) ??
    activeScenario.sources[0];

  const trustResult = calculateSourceTrustScore({
    authorityScore: simAuthority,
    primaryProvenance: simPrimary,
    ageDays: simAgeDays,
    corroborations: simCorroborations,
    contradictions: simContradictions,
    spamRisk: simSpamRisk,
  });

  const scenarioAudit = analyzeClaimVerification(activeScenario.claims);
  const filteredTiers = filterReliabilityTiers(SOURCE_RELIABILITY_TIERS, reliabilityQuery);

  const handleScenarioSelect = (id: string) => {
    setSelectedScenarioId(id);
    const next = VERIFICATION_SCENARIOS.find((s) => s.id === id);
    if (next && next.sources.length > 0) {
      setSelectedSourceId(next.sources[0].sourceId);
    }
  };

  const handleCopyCode = async (kind: 'pydantic' | 'sql', content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard API fallback when restricted in headless contexts
    }
    setCopiedCodeBlock(kind);
    window.setTimeout(() => setCopiedCodeBlock(null), 2000);
  };

  const handleExportResearchSpec = () => {
    const markdown = buildDeepResearchMarkdown();
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-deep-research-engine-spec.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSpecExported(true);
    window.setTimeout(() => setSpecExported(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="text-blue-700 font-semibold">Open-Source Deep Research Engine</span>
              <span aria-hidden="true">·</span>
              <span>Perplexity AI Pro Alternative</span>
              <span aria-hidden="true">·</span>
              <span>Zero-Hallucination NLI Grounding</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Verifiable Multi-Stage Search, Reranking &amp; Fact Verification Architecture
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {DEEP_RESEARCH_META.positioning}
            </p>
            <p className="text-xs font-mono text-slate-500">
              {DEEP_RESEARCH_META.coreStack}
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportResearchSpec}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {specExported ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Spec Exported</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Research Spec (.md)</span>
              </>
            )}
          </button>
        </div>

        {/* Quantitative Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Core Pipeline Layers</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              5 Layers
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Search through NLI Fact Gate</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Cross-Encoder Throughput</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              8,500 pairs/s
            </div>
            <div className="text-xs text-slate-500 mt-0.5">BGE-Reranker-v2-m3 (Triton)</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">End-to-End Verification SLA</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              &lt; 1.80s p95
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Time-to-First-Verified-Token</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Ungrounded Claim Policy</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
              100% Span Bound
            </div>
            <div className="text-xs text-slate-500 mt-0.5">SHA-256 Offset Verification</div>
          </div>
        </div>
      </header>

      {/* Sub-Navigation Segmented Bar */}
      <nav
        aria-label="Deep research architecture sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* SECTION 1: Architecture & 5 Core Layers */}
      {activeTab === 'architecture' && (
        <section aria-label="Architecture and five core layers" className="space-y-8">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                01. Five-Layer Open-Source Reference Topology
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Select any layer in the pipeline to inspect its open-source stack, IO contracts,
                latency budget, and circuit-breaking fallback behavior.
              </p>
            </div>

            {/* Interactive 5-Layer Schematic */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3" role="tablist" aria-label="Research engine layers">
              {RESEARCH_COMPONENTS.map((comp) => {
                const isSelected = comp.id === activeComponent.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedComponentId(comp.id)}
                    className={`p-4 text-left rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-800 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`text-xs font-mono ${
                        isSelected ? 'text-blue-300' : 'text-blue-700'
                      }`}
                    >
                      {comp.order}
                    </div>
                    <div className="text-sm font-semibold mt-1">{comp.name}</div>
                    <div
                      className={`text-xs font-mono tabular-nums mt-2 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {comp.latencyBudget.split('(')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Component Deep Dive */}
            <div
              role="tabpanel"
              aria-label={activeComponent.name}
              className="pt-6 border-t border-slate-200 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {activeComponent.order} · {activeComponent.openSourceStack}
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900 mt-1">
                    {activeComponent.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">{activeComponent.tagline}</p>
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-600 lg:text-right shrink-0">
                  <div>Latency SLA: {activeComponent.latencyBudget}</div>
                  <div className="mt-0.5">Capacity: {activeComponent.throughputTarget}</div>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {activeComponent.primaryResponsibility}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-y border-slate-200 text-xs">
                <div>
                  <div className="font-medium text-slate-500">Inbound Interface Contract</div>
                  <div className="font-mono text-slate-900 mt-1">{activeComponent.inputContract}</div>
                </div>
                <div>
                  <div className="font-medium text-slate-500">Outbound Interface Contract</div>
                  <div className="font-mono text-slate-900 mt-1">{activeComponent.outputContract}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-3">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Production Engineering Specifications
                  </h4>
                  <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                    {activeComponent.engineeringDetails.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-4 bg-slate-950 text-slate-200 rounded-md p-5 space-y-2">
                  <div className="text-xs font-mono text-amber-300 font-semibold">
                    Degradation &amp; Circuit-Breaker Policy
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {activeComponent.failureFallback}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: 7-Stage Execution Workflow */}
      {activeTab === 'workflow' && (
        <section aria-label="End-to-end verification workflow" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              02. Seven-Stage Deterministic Research &amp; Verification Workflow
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Orchestrated via FastAPI asyncio fan-out and Temporal durable state transitions with
              explicit quality gates before streaming grounded claims to the user.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 pr-4 whitespace-nowrap">Stage</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Execution Stage &amp; Layer</th>
                  <th className="py-3 pr-4">Runtime &amp; Operation</th>
                  <th className="py-3 pr-4">Exit Gate Invariant</th>
                  <th className="py-3 text-right whitespace-nowrap">p95 Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {RESEARCH_WORKFLOW_STAGES.map((st) => (
                  <tr key={st.stage} className="align-top hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-500">
                      0{st.stage}
                    </td>
                    <td className="py-3.5 pr-4 min-w-[210px]">
                      <div className="font-semibold text-slate-900">{st.name}</div>
                      <div className="text-xs font-mono text-blue-700 mt-0.5">{st.layer}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700 min-w-[280px]">
                      <div className="text-xs font-mono text-slate-500 mb-1">{st.executionModel}</div>
                      <div>{st.operation}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700 min-w-[210px]">
                      {st.gateCondition}
                    </td>
                    <td className="py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {st.p95Latency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SECTION 3: Data Models & DDL */}
      {activeTab === 'data-models' && (
        <section aria-label="Production data models" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                03. Core Data Models (Pydantic v2 &amp; PostgreSQL / pgvector DDL)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Strongly typed schemas enforcing SHA-256 content addressing, character-offset span
                bindings, and immutable audit provenance.
              </p>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Data model selector">
              {RESEARCH_DATA_MODELS.map((model) => {
                const isSelected = model.id === activeModel.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedModelId(model.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {model.name.split('&')[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="text-blue-700 font-semibold">{activeModel.layer}</span>
              <span aria-hidden="true">·</span>
              <span>{activeModel.storageTarget}</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900">{activeModel.name}</h3>
            <p className="text-sm text-slate-600">{activeModel.purpose}</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-xs font-mono">
                  <span className="text-slate-300 font-semibold">Pydantic v2 Domain Contract</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode('pydantic', activeModel.pydanticSchema)}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                  >
                    {copiedCodeBlock === 'pydantic' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Python</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs font-mono leading-relaxed text-slate-200 whitespace-pre">
                  {activeModel.pydanticSchema}
                </pre>
              </div>

              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800 text-xs font-mono">
                  <span className="text-slate-300 font-semibold">PostgreSQL 16 + pgvector DDL</span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode('sql', activeModel.sqlOrIndexDdl)}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                  >
                    {copiedCodeBlock === 'sql' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs font-mono leading-relaxed text-slate-200 whitespace-pre">
                  {activeModel.sqlOrIndexDdl}
                </pre>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: Mathematical Trust Scoring & Interactive Calculator */}
      {activeTab === 'trust-scoring' && (
        <section aria-label="Trust scoring system and simulator" className="space-y-8">
          {/* Interactive Trust Score Calculator */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  04. Source Trust Scoring Engine &amp; Live Simulator
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Composite score T = clamp(0.30·A + 0.20·P + 0.15·F + 0.35·C − 0.35·K − 0.25·S, 0, 1).
                </p>
              </div>

              <div className="bg-slate-900 text-white rounded-md px-5 py-3 shrink-0 flex items-center gap-6">
                <div>
                  <div className="text-xs font-mono text-slate-400">Composite Trust Score</div>
                  <div className="text-2xl font-semibold font-mono tabular-nums text-white">
                    {trustResult.trustScore.toFixed(4)}
                  </div>
                </div>
                <div className="border-l border-slate-700 pl-5">
                  <div className="text-xs font-mono text-slate-400">Gate Verdict</div>
                  <div
                    className={`text-sm font-semibold mt-0.5 ${
                      trustResult.verdict === 'Verified Primary' ||
                      trustResult.verdict === 'Trusted Corroborated'
                        ? 'text-emerald-400'
                        : trustResult.verdict === 'Review Required'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {trustResult.verdict}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="trust-authority" className="text-slate-700">
                    Domain Authority (A):
                  </label>
                  <span className="font-mono tabular-nums text-blue-700 font-semibold">
                    {simAuthority.toFixed(2)} (+{trustResult.authorityContribution.toFixed(3)})
                  </span>
                </div>
                <input
                  id="trust-authority"
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={simAuthority}
                  onChange={(e) => setSimAuthority(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="trust-age" className="text-slate-700">
                    Document Age in Days (F):
                  </label>
                  <span className="font-mono tabular-nums text-blue-700 font-semibold">
                    {simAgeDays}d (+{trustResult.freshnessContribution.toFixed(3)})
                  </span>
                </div>
                <input
                  id="trust-age"
                  type="range"
                  min="0"
                  max="1095"
                  step="15"
                  value={simAgeDays}
                  onChange={(e) => setSimAgeDays(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="trust-corroboration" className="text-slate-700">
                    Independent Corroborations (C):
                  </label>
                  <span className="font-mono tabular-nums text-emerald-700 font-semibold">
                    {simCorroborations} sources (+{trustResult.corroborationContribution.toFixed(3)})
                  </span>
                </div>
                <input
                  id="trust-corroboration"
                  type="range"
                  min="0"
                  max="8"
                  step="1"
                  value={simCorroborations}
                  onChange={(e) => setSimCorroborations(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-700 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="trust-contradictions" className="text-slate-700">
                    NLI Contradictions Detected (K):
                  </label>
                  <span className="font-mono tabular-nums text-rose-700 font-semibold">
                    {simContradictions} conflicts (−{trustResult.contradictionPenalty.toFixed(3)})
                  </span>
                </div>
                <input
                  id="trust-contradictions"
                  type="range"
                  min="0"
                  max="3"
                  step="1"
                  value={simContradictions}
                  onChange={(e) => setSimContradictions(parseInt(e.target.value, 10))}
                  className="w-full accent-rose-700 cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <label htmlFor="trust-spam" className="text-slate-700">
                    SEO / AI-Slop Risk Score (S):
                  </label>
                  <span className="font-mono tabular-nums text-rose-700 font-semibold">
                    {simSpamRisk.toFixed(2)} (−{trustResult.spamPenalty.toFixed(3)})
                  </span>
                </div>
                <input
                  id="trust-spam"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={simSpamRisk}
                  onChange={(e) => setSimSpamRisk(parseFloat(e.target.value))}
                  className="w-full accent-rose-700 cursor-pointer"
                />
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simPrimary}
                    onChange={(e) => setSimPrimary(e.target.checked)}
                    className="accent-blue-700"
                  />
                  <span>
                    Primary Provenance Verified (P: +{trustResult.provenanceContribution.toFixed(3)})
                  </span>
                </label>
                <span className="text-xs text-slate-500">
                  Official documentation, RFCs, peer-reviewed preprints, or statutory texts.
                </span>
              </div>
            </div>
          </div>

          {/* Mathematical Factor Table */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Trust Weight Allocation &amp; Signal Definitions
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 pr-4">Symbol</th>
                    <th className="py-2.5 pr-4">Signal Factor</th>
                    <th className="py-2.5 pr-4">Max Impact</th>
                    <th className="py-2.5 pr-4">Formula</th>
                    <th className="py-2.5">Engineering Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {TRUST_SCORE_FACTORS.map((tf) => (
                    <tr key={tf.symbol} className="align-top hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-mono font-semibold text-blue-700">
                        {tf.symbol}
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">
                        {tf.factor}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {tf.weight}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {tf.formula}
                      </td>
                      <td className="py-3 text-slate-600 min-w-[260px]">{tf.rationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: Contradiction Detection & Live Citation Workbench */}
      {activeTab === 'contradictions' && (
        <section aria-label="Contradiction detection and citation workbench" className="space-y-8">
          {/* Interactive Multi-Source Audit Workbench */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  05. Contradiction Detection &amp; Span-Citation Verification Workbench
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Inspect how DeBERTa-v3 NLI pairs, temporal supersession rules, and trust weighting
                  resolve conflicting claims across real research queries.
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0" role="tablist" aria-label="Verification scenarios">
                {VERIFICATION_SCENARIOS.map((sc) => {
                  const isSelected = sc.id === activeScenario.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleScenarioSelect(sc.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#fbfbfc] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {sc.id === 'scenario-cuda-rocm' ? 'CUDA vs ROCm Benchmarks' : 'EU AI Act Deadlines'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scenario Audit KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Decomposed Claims</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {scenarioAudit.totalClaims} Claims
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Contradictions Resolved</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-amber-700">
                  {scenarioAudit.contradictionResolvedCount} Resolved
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Mean NLI Confidence</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-blue-700">
                  {(scenarioAudit.avgNliConfidence * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Span Citation Coverage</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-emerald-700">
                  {scenarioAudit.citationCoveragePercent}%
                </div>
              </div>
            </div>

            {/* Query & Synthesized Cited Answer */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-slate-500">{activeScenario.queryIntent}</div>
              <div className="text-base font-semibold text-slate-900">
                Query: {activeScenario.query}
              </div>
              <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md text-sm text-slate-800 leading-relaxed">
                {activeScenario.synthesizedAnswer}
              </div>
            </div>

            {/* Split View: Atomic Claim Verification vs Source Provenance Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Atomic Claim Verification &amp; NLI Entailment Ledger
                </h3>
                <div className="space-y-3">
                  {activeScenario.claims.map((claim) => (
                    <div
                      key={claim.claimId}
                      className="p-4 border border-slate-200 rounded-md bg-white space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-600">
                          {claim.claimId}
                        </span>
                        <span
                          className={`font-medium ${
                            claim.verificationStatus === 'Verified'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {claim.verificationStatus}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900">{claim.claimText}</p>
                      <p className="text-xs text-slate-600">{claim.resolutionSummary}</p>

                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        {claim.evidenceLinks.map((ev, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setSelectedSourceId(ev.sourceId)}
                            className="w-full text-left p-2.5 rounded bg-[#fbfbfc] hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between font-mono">
                              <span
                                className={
                                  ev.stance === 'CONTRADICTION'
                                    ? 'text-rose-700 font-semibold'
                                    : 'text-emerald-700 font-semibold'
                                }
                              >
                                [{ev.citationNumber}] {ev.stance} · Confidence{' '}
                                <span className="tabular-nums">
                                  {(ev.nliConfidence * 100).toFixed(0)}%
                                </span>
                              </span>
                              <span className="text-slate-500">{ev.charSpan}</span>
                            </div>
                            <div className="text-slate-700 italic">&ldquo;{ev.verbatimQuote}&rdquo;</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Source Inspector Panel */}
              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Source Provenance &amp; Computed Trust Inspector
                </h3>

                <div className="flex flex-wrap gap-1.5">
                  {activeScenario.sources.map((src) => {
                    const isSelected = src.sourceId === activeScenarioSource.sourceId;
                    return (
                      <button
                        key={src.sourceId}
                        type="button"
                        onClick={() => setSelectedSourceId(src.sourceId)}
                        className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        [{src.citationNumber}] {src.domain}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const computed = calculateSourceTrustScore({
                    authorityScore: activeScenarioSource.authorityScore,
                    primaryProvenance: activeScenarioSource.primaryProvenance,
                    ageDays: activeScenarioSource.ageDays,
                    corroborations: activeScenarioSource.corroborations,
                    contradictions: activeScenarioSource.contradictions,
                    spamRisk: activeScenarioSource.spamRisk,
                  });

                  return (
                    <div className="border border-slate-200 rounded-md p-5 bg-[#fbfbfc] space-y-4">
                      <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200">
                        <div>
                          <div className="text-xs font-mono text-slate-500">
                            [{activeScenarioSource.citationNumber}] {activeScenarioSource.domain} ·{' '}
                            {activeScenarioSource.publishedDate}
                          </div>
                          <h4 className="text-sm font-semibold text-slate-900 mt-1">
                            {activeScenarioSource.title}
                          </h4>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-base font-semibold font-mono tabular-nums text-slate-900">
                            {computed.trustScore.toFixed(4)}
                          </div>
                          <div
                            className={`text-xs font-medium ${
                              computed.verdict === 'Quarantined'
                                ? 'text-rose-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {computed.verdict}
                          </div>
                        </div>
                      </div>

                      <div className="text-xs text-slate-700 space-y-1.5">
                        <div className="font-medium text-slate-500">Classification &amp; Snapshot SHA-256</div>
                        <div className="text-slate-900">{activeScenarioSource.tier}</div>
                        <div className="font-mono text-slate-500 break-all">
                          sha256:{activeScenarioSource.contentHash}
                        </div>
                      </div>

                      <div className="text-xs space-y-1.5 pt-2 border-t border-slate-200 font-mono tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-slate-600">Authority + Provenance:</span>
                          <span className="text-slate-900">
                            +{(computed.authorityContribution + computed.provenanceContribution).toFixed(3)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Freshness + Corroboration:</span>
                          <span className="text-slate-900">
                            +{(computed.freshnessContribution + computed.corroborationContribution).toFixed(3)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-600">Contradiction + Spam Penalty:</span>
                          <span className="text-rose-700">
                            −{(computed.contradictionPenalty + computed.spamPenalty).toFixed(3)}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 bg-white border border-slate-200 rounded text-xs text-slate-700 leading-relaxed">
                        &ldquo;{activeScenarioSource.excerpt}&rdquo;
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Contradiction Protocols Table */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Deterministic Contradiction Resolution Rules
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 pr-4 whitespace-nowrap">Conflict Type</th>
                    <th className="py-2.5 pr-4">Detection Signal</th>
                    <th className="py-2.5 pr-4">Resolution Rule</th>
                    <th className="py-2.5 whitespace-nowrap">Threshold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {CONTRADICTION_PROTOCOLS.map((cp) => (
                    <tr key={cp.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                        {cp.conflictType}
                      </td>
                      <td className="py-3 pr-4 text-slate-700 min-w-[220px]">
                        {cp.detectionSignal}
                      </td>
                      <td className="py-3 pr-4 text-slate-700 min-w-[240px]">
                        <div>{cp.resolutionRule}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          Example: {cp.exampleResolution}
                        </div>
                      </td>
                      <td className="py-3 font-mono tabular-nums text-xs text-blue-700 whitespace-nowrap">
                        {cp.confidenceThreshold}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: Source Reliability System */}
      {activeTab === 'reliability' && (
        <section aria-label="Source reliability registry" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                06. Four-Tier Source Reliability &amp; Reputation Governance System
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Bayesian domain trust ledger maintained in PostgreSQL + Redis, enforcing automated
                quarantine of AI-slop farms and continuous demotion for verified NLI contradictions.
              </p>
            </div>

            <div className="relative min-w-[260px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                aria-label="Filter source reliability tiers"
                value={reliabilityQuery}
                onChange={(e) => setReliabilityQuery(e.target.value)}
                placeholder="Filter by domain or rule..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {filteredTiers.length === 0 ? (
            <div className="p-8 text-center border border-slate-200 rounded-md bg-[#fbfbfc] space-y-3">
              <p className="text-sm text-slate-700">
                No reliability tiers matched &ldquo;{reliabilityQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setReliabilityQuery('')}
                className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Reliability Tier</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Prior Range</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Half-Life</th>
                    <th className="py-3 pr-4">Representative Domains</th>
                    <th className="py-3 pr-4">Verification Policy</th>
                    <th className="py-3">Auto-Quarantine Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {filteredTiers.map((tier) => (
                    <tr key={tier.tier} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                        {tier.tier}
                      </td>
                      <td className="py-3.5 pr-4 font-mono tabular-nums text-blue-700 whitespace-nowrap">
                        {tier.priorTrust}
                      </td>
                      <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {tier.freshnessHalfLife}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-700 min-w-[200px]">
                        {tier.allowedDomainsExample}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[230px]">
                        {tier.crawlAndVerificationPolicy}
                      </td>
                      <td className="py-3.5 text-slate-700 min-w-[210px]">
                        {tier.quarantineTrigger}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
