import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  AI_MIDDLEWARE_TOOLS,
  FASTAPI_REDIS_MIDDLEWARE_CODE,
  MULTI_AGENT_EDGES,
  MULTI_AGENT_LANGGRAPH_CODE,
  MULTI_AGENT_META,
  MULTI_AGENT_SPECS,
  REDIS_SLIDING_WINDOW_LUA,
  TOKEN_PROTECTION_TIERS,
} from '../data/multiAgentData';
import type { AgentRoleId } from '../data/multiAgentTypes';
import {
  advanceSlidingWindowClock,
  buildMultiAgentRedisMarkdown,
  createInitialSlidingWindowState,
  evaluateSlidingWindowRequest,
  sliceSlidingWindow,
} from '../data/condorLogic';

type MultiAgentTab = 'agents' | 'langgraph' | 'redis-middleware';

const SUB_TABS: Array<{ id: MultiAgentTab; label: string }> = [
  { id: 'agents', label: '01. Eight-Agent Architecture' },
  { id: 'langgraph', label: '02. LangGraph Orchestration' },
  { id: 'redis-middleware', label: '03. FastAPI Redis Middleware' },
];

export function MultiAgentRedisView() {
  const [activeTab, setActiveTab] = useState<MultiAgentTab>('agents');
  const [selectedAgentId, setSelectedAgentId] = useState<AgentRoleId>('research');
  const [agentWindowStart, setAgentWindowStart] = useState(0);
  const [showAllAgentsMenu, setShowAllAgentsMenu] = useState(false);

  // Redis Sliding-Window Middleware Workbench state
  const [selectedTierId, setSelectedTierId] = useState<'free' | 'pro' | 'enterprise'>('free');
  const [selectedToolId, setSelectedToolId] = useState<string>(AI_MIDDLEWARE_TOOLS[1].id);
  const [toolWindowStart, setToolWindowStart] = useState(0);
  const [simState, setSimState] = useState(() => createInitialSlidingWindowState());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  const selectedAgent =
    MULTI_AGENT_SPECS.find((a) => a.id === selectedAgentId) ?? MULTI_AGENT_SPECS[0];
  const selectedTier =
    TOKEN_PROTECTION_TIERS.find((t) => t.id === selectedTierId) ?? TOKEN_PROTECTION_TIERS[0];
  const selectedTool =
    AI_MIDDLEWARE_TOOLS.find((t) => t.id === selectedToolId) ?? AI_MIDDLEWARE_TOOLS[0];

  const agentMenuSlice = useMemo(
    () =>
      showAllAgentsMenu
        ? sliceSlidingWindow(MULTI_AGENT_SPECS, 0, MULTI_AGENT_SPECS.length)
        : sliceSlidingWindow(MULTI_AGENT_SPECS, agentWindowStart, 4),
    [agentWindowStart, showAllAgentsMenu]
  );

  const toolMenuSlice = useMemo(
    () => sliceSlidingWindow(AI_MIDDLEWARE_TOOLS, toolWindowStart, 3),
    [toolWindowStart]
  );

  const activeTokensInWindow = useMemo(
    () => simState.entries.reduce((sum, entry) => sum + entry.tokens, 0),
    [simState.entries]
  );

  const reqUsagePercent = Math.min(
    100,
    Math.round((simState.entries.length / selectedTier.maxRequestsPerWindow) * 100)
  );
  const tokenUsagePercent = Math.min(
    100,
    Math.round((activeTokensInWindow / selectedTier.maxTokensPerWindow) * 100)
  );

  const handleSelectAgent = (agentId: AgentRoleId) => {
    setSelectedAgentId(agentId);
    const idx = MULTI_AGENT_SPECS.findIndex((a) => a.id === agentId);
    if (idx !== -1 && !showAllAgentsMenu) {
      if (idx < agentWindowStart) {
        setAgentWindowStart(idx);
      } else if (idx >= agentWindowStart + 4) {
        setAgentWindowStart(Math.max(0, idx - 3));
      }
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExport = () => {
    const md = buildMultiAgentRedisMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-multi-agent-redis-architecture.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  const handleExecuteProtectedCall = () => {
    setSimState((prev) => evaluateSlidingWindowRequest(prev, selectedTool, selectedTier).nextState);
  };

  const handleAdvanceClock = (seconds: number) => {
    setSimState((prev) =>
      advanceSlidingWindowClock(prev, seconds * 1000, selectedTier.windowSeconds)
    );
  };

  const handleResetWindow = () => {
    setSimState(createInitialSlidingWindowState());
  };

  const handleChangeTier = (tierId: 'free' | 'pro' | 'enterprise') => {
    setSelectedTierId(tierId);
    const nextTier = TOKEN_PROTECTION_TIERS.find((t) => t.id === tierId) ?? TOKEN_PROTECTION_TIERS[0];
    setSimState((prev) => advanceSlidingWindowClock(prev, 0, nextTier.windowSeconds));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Architecture Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
              <span className="text-blue-700 font-semibold">AI Agent Architect Specification</span>
              <span aria-hidden="true">·</span>
              <span>8 Specialized Agents · Cyclic LangGraph · Redis ZSET Token Guard</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {MULTI_AGENT_META.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {MULTI_AGENT_META.subtitle}
            </p>
            <p className="text-xs font-mono text-slate-500">{MULTI_AGENT_META.stack}</p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {exported ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Spec Exported</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Agent &amp; Redis Spec (.md)</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Autonomous Agent Fleet</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              8 Agents
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Full 8-Dimension Contracts</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Orchestration Graph</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              9 Nodes · Cyclic
            </div>
            <div className="text-xs text-slate-500 mt-0.5">AsyncPostgresSaver + HITL</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Ingress Token Protection</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
              Redis ZSET Lua
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Atomic Sliding-Window RPM &amp; TPM</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Protected Tool Routes</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              5 AI Endpoints
            </div>
            <div className="text-xs text-slate-500 mt-0.5">SHA-256 Key Hashing + 429 Retry-After</div>
          </div>
        </div>
      </header>

      {/* Primary Section Tabs */}
      <nav
        aria-label="Multi-agent architecture sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {SUB_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                isActive ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: Eight-Agent Architecture with Sliding-Window Menu */}
      {activeTab === 'agents' && (
        <div className="space-y-8">
          <section aria-label="Sliding-window agent selector" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Sliding-Window Agent Inspector ({agentMenuSlice.clampedStart + 1}–
                  {agentMenuSlice.endIndex} of {agentMenuSlice.total})
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Slide across the 8 specialized agents or expand the full menu to inspect Mission,
                  Responsibilities, Inputs, Outputs, Tools, Memory, KPIs, and Failure Modes.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!agentMenuSlice.canPrev || showAllAgentsMenu}
                  onClick={() => setAgentWindowStart((prev) => Math.max(0, prev - 1))}
                  aria-label="Slide agent menu left"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-md cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={!agentMenuSlice.canNext || showAllAgentsMenu}
                  onClick={() => setAgentWindowStart((prev) => prev + 1)}
                  aria-label="Slide agent menu right"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-md cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllAgentsMenu((prev) => !prev)}
                  className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md cursor-pointer whitespace-nowrap"
                >
                  {showAllAgentsMenu ? 'Window View (4)' : 'Expand All (8)'}
                </button>
              </div>
            </div>

            {/* Sliding-Window Agent Tabs */}
            <div
              role="tablist"
              aria-label="Agent sliding window menu"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              {agentMenuSlice.items.map((agent) => {
                const isSelected = agent.id === selectedAgent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectAgent(agent.id)}
                    className={`p-3.5 text-left rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-mono ${
                        isSelected ? 'text-blue-300' : 'text-blue-700'
                      }`}
                    >
                      {agent.order} · {agent.plane}
                    </div>
                    <div className="text-sm font-semibold mt-0.5 truncate">{agent.name}</div>
                  </button>
                );
              })}
            </div>

            {/* Selected Agent 8-Dimension Specification */}
            <div
              role="tabpanel"
              aria-label={selectedAgent.name}
              className="pt-6 border-t border-slate-200 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-blue-700">
                    Agent {selectedAgent.order} · {selectedAgent.plane}
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900 mt-0.5">
                    {selectedAgent.name}
                  </h3>
                </div>
                <div className="text-xs font-mono text-slate-600">
                  Runtime Model: {selectedAgent.primaryModel}
                </div>
              </div>

              {/* 1. Mission & 6. Memory */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-[#fbfbfc] border border-slate-200 rounded-md p-5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500">01. Mission</h4>
                  <p className="text-sm text-slate-900 leading-relaxed mt-1.5">
                    {selectedAgent.mission}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500">06. Memory Substrate</h4>
                  <p className="text-sm text-slate-800 leading-relaxed mt-1.5">
                    {selectedAgent.memory}
                  </p>
                </div>
              </div>

              {/* 2. Responsibilities, 3. Inputs, 4. Outputs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">02. Responsibilities</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                    {selectedAgent.responsibilities.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">03. Inputs</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                    {selectedAgent.inputs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">04. Outputs</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                    {selectedAgent.outputs.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 5. Tools, 7. KPIs, 8. Failure Modes */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-5 border-t border-slate-200">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">05. Registered Tools</h4>
                  <div className="space-y-1.5 font-mono text-xs text-slate-800">
                    {selectedAgent.tools.map((tool) => (
                      <div
                        key={tool}
                        className="px-2.5 py-1.5 bg-[#fbfbfc] border border-slate-200 rounded"
                      >
                        {tool}()
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">07. Production KPIs</h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-emerald-800 list-disc pl-4">
                    {selectedAgent.kpis.map((kpi, i) => (
                      <li key={i}>{kpi}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500">
                    08. Failure Modes &amp; Mitigations
                  </h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-rose-900 list-disc pl-4">
                    {selectedAgent.failureModes.map((fm, i) => (
                      <li key={i}>{fm}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Complete 8-Agent Summary Matrix */}
          <section aria-label="All 8 agents summary matrix" className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Complete Eight-Agent Architecture Matrix
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Click any row to focus that agent inside the 8-dimension inspector above.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Agent</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Plane</th>
                    <th className="py-3 pr-4">Primary Mission</th>
                    <th className="py-3 pr-4">Primary Tooling</th>
                    <th className="py-3 whitespace-nowrap">Key KPI Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {MULTI_AGENT_SPECS.map((ag) => {
                    const isFocused = ag.id === selectedAgent.id;
                    return (
                      <tr
                        key={ag.id}
                        className={`align-top transition-colors ${
                          isFocused ? 'bg-blue-50/60' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3.5 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleSelectAgent(ag.id)}
                            className="font-semibold text-blue-700 hover:underline text-left cursor-pointer"
                          >
                            {ag.order}. {ag.name}
                          </button>
                        </td>
                        <td className="py-3.5 pr-4 text-slate-700 whitespace-nowrap">{ag.plane}</td>
                        <td className="py-3.5 pr-4 text-slate-700 min-w-[240px]">{ag.mission}</td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-slate-600 min-w-[180px]">
                          {ag.tools.slice(0, 3).join(', ')}
                        </td>
                        <td className="py-3.5 font-mono text-xs text-slate-800 min-w-[180px]">
                          {ag.kpis[0]}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: LangGraph Orchestration */}
      {activeTab === 'langgraph' && (
        <div className="space-y-8">
          <section aria-label="LangGraph Multi-Agent StateGraph" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Eight-Agent Cyclic LangGraph StateGraph Orchestration
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Production Python StateGraph unifying Memory, Knowledge, Research, Planner,
                  Builder, Security (with HITL interrupt), Reviewer, and DevOps agents over
                  AsyncPostgresSaver checkpoints.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('langgraph-multi', MULTI_AGENT_LANGGRAPH_CODE)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start shrink-0"
              >
                {copiedKey === 'langgraph-multi' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied Python</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy LangGraph Code</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono text-blue-700 font-semibold">
                  Phase 01 · Parallel Fan-Out
                </div>
                <div className="text-xs font-semibold text-slate-900">
                  Memory + Knowledge → Research
                </div>
                <div className="text-xs text-slate-600">
                  Concurrent START hydration joined before planning.
                </div>
              </div>
              <div className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono text-blue-700 font-semibold">
                  Phase 02 · DAG Synthesis
                </div>
                <div className="text-xs font-semibold text-slate-900">Planner Agent</div>
                <div className="text-xs text-slate-600">
                  Topological step graph with L0–L3 risk gates &amp; budget cap.
                </div>
              </div>
              <div className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono text-blue-700 font-semibold">
                  Phase 03 · Cyclic Gates
                </div>
                <div className="text-xs font-semibold text-slate-900">
                  Builder → Security → Reviewer
                </div>
                <div className="text-xs text-slate-600">
                  HITL interrupt(), ≤ 3 repair cycles, &amp; DAG step loop.
                </div>
              </div>
              <div className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono text-blue-700 font-semibold">
                  Phase 04 · Delivery &amp; Commit
                </div>
                <div className="text-xs font-semibold text-slate-900">
                  DevOps → Memory + Knowledge
                </div>
                <div className="text-xs text-slate-600">
                  Canary SLO rollout &amp; procedural skill distillation.
                </div>
              </div>
            </div>

            <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                {MULTI_AGENT_LANGGRAPH_CODE}
              </pre>
            </div>
          </section>

          <section aria-label="Agent Handoff Edges" className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Agent-to-Agent Edge Routing &amp; Handoff Contracts
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Explicit conditional transitions, self-correction loops, escalation paths, and
                post-deployment memory distillation contracts.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4">From Node(s)</th>
                    <th className="py-3 pr-4">Guard Condition</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Target Node</th>
                    <th className="py-3">Structured Handoff Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {MULTI_AGENT_EDGES.map((edge, idx) => (
                    <tr key={idx} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-mono text-slate-900">{edge.fromNode}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-blue-700">
                        {edge.condition}
                      </td>
                      <td className="py-3.5 pr-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {edge.toNode}
                      </td>
                      <td className="py-3.5 text-slate-700">{edge.handoffPayload}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: FastAPI & Redis Sliding-Window Middleware */}
      {activeTab === 'redis-middleware' && (
        <div className="space-y-8">
          {/* Interactive Sliding-Window Middleware Workbench */}
          <section
            aria-label="Interactive Sliding-Window Token Protection Workbench"
            className="bg-white border border-slate-200 rounded-lg p-6 space-y-6"
          >
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold text-slate-900">
                  Interactive Sliding-Window AI Middleware Simulator (FastAPI + Redis ZSET)
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Test dual request-per-minute (RPM) and AI token-per-minute (TPM) protection across
                  the sliding-window AI tool menu. Watch Redis evict expired timestamps as time
                  advances.
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExecuteProtectedCall}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Execute Protected Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAdvanceClock(15)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Advance +15s</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAdvanceClock(60)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer whitespace-nowrap"
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Advance +60s</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetWindow}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Quota Tier Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {TOKEN_PROTECTION_TIERS.map((tier) => {
                const isSelected = tier.id === selectedTier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => handleChangeTier(tier.id)}
                    className={`p-3.5 text-left rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-900 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">{tier.label}</div>
                    <div
                      className={`text-xs font-mono tabular-nums mt-1 ${
                        isSelected ? 'text-blue-300' : 'text-blue-700'
                      }`}
                    >
                      {tier.maxRequestsPerWindow} req / {tier.windowSeconds}s ·{' '}
                      {tier.maxTokensPerWindow.toLocaleString()} tokens
                    </div>
                    <div
                      className={`text-[11px] mt-1 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {tier.burstAllowance}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sliding-Window AI Middleware Tools Menu */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-700">
                  Sliding-Window AI Middleware Tools Menu ({toolMenuSlice.clampedStart + 1}–
                  {toolMenuSlice.endIndex} of {toolMenuSlice.total})
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!toolMenuSlice.canPrev}
                    onClick={() => setToolWindowStart((p) => Math.max(0, p - 1))}
                    aria-label="Slide tools menu left"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev Tool</span>
                  </button>
                  <button
                    type="button"
                    disabled={!toolMenuSlice.canNext}
                    onClick={() => setToolWindowStart((p) => p + 1)}
                    aria-label="Slide tools menu right"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next Tool</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="radiogroup" aria-label="AI middleware tools">
                {toolMenuSlice.items.map((tool) => {
                  const isActive = tool.id === selectedTool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setSelectedToolId(tool.id)}
                      className={`p-3.5 text-left rounded-md border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 border-blue-600 text-slate-900'
                          : 'bg-[#fbfbfc] border-slate-200 text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="font-semibold text-blue-700">{tool.requiredScope}</span>
                        <span className="tabular-nums text-slate-600">
                          {tool.estimatedTokens.toLocaleString()} tokens
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-1">{tool.name}</div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5 truncate">
                        {tool.endpoint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Window Gauges & Output */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200">
              <div className="lg:col-span-6 min-w-0 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md">
                    <div className="text-xs text-slate-500">Active Window Requests</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900 mt-1">
                      {simState.entries.length} / {selectedTier.maxRequestsPerWindow}
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          reqUsagePercent >= 100 ? 'bg-rose-600' : 'bg-blue-700'
                        }`}
                        style={{ width: `${reqUsagePercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md">
                    <div className="text-xs text-slate-500">Active AI Tokens in ZSET</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900 mt-1">
                      {activeTokensInWindow.toLocaleString()} /{' '}
                      {selectedTier.maxTokensPerWindow.toLocaleString()}
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          tokenUsagePercent >= 85 ? 'bg-amber-600' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${tokenUsagePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Redis ZSET Active Window Ledger */}
                <div className="border border-slate-200 rounded-md overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#fbfbfc] border-b border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Redis Sorted Set Active Entries (Window: {selectedTier.windowSeconds}s)
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      Allowed: {simState.totalAllowed} · 429 Blocked: {simState.totalBlocked}
                    </span>
                  </div>

                  {simState.entries.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500">
                      Redis ZSET is empty. Click Execute Protected Call to reserve AI tokens inside
                      the {selectedTier.windowSeconds}s sliding window.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2 px-3">Tool</th>
                            <th className="py-2 px-3 text-right">Tokens</th>
                            <th className="py-2 px-3 text-right">Age</th>
                            <th className="py-2 px-3 text-right">Evicts In</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                          {simState.entries.map((entry) => {
                            const ageSec = Math.max(
                              0,
                              Math.floor((simState.nowMs - entry.timestampMs) / 1000)
                            );
                            const evictsIn = Math.max(0, selectedTier.windowSeconds - ageSec);
                            return (
                              <tr key={entry.requestId}>
                                <td className="py-2 px-3 font-sans text-slate-800">
                                  {entry.toolName}
                                </td>
                                <td className="py-2 px-3 text-right text-slate-900">
                                  {entry.tokens.toLocaleString()}
                                </td>
                                <td className="py-2 px-3 text-right text-slate-600">{ageSec}s</td>
                                <td className="py-2 px-3 text-right text-blue-700">{evictsIn}s</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Last Middleware Decision & Redis Lua Trace */}
              <div className="lg:col-span-6 min-w-0 space-y-4">
                <div className="bg-slate-950 text-slate-200 border border-slate-800 rounded-md p-4 space-y-3 overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-slate-400">
                      FastAPI Middleware Verdict &amp; Redis Lua Trace
                    </span>
                    {simState.lastResponse ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-mono font-semibold ${
                          simState.lastResponse.allowed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {simState.lastResponse.allowed ? (
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          HTTP {simState.lastResponse.statusCode}{' '}
                          {simState.lastResponse.allowed ? 'OK' : 'Too Many Requests'}
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs font-mono text-slate-500">Awaiting Request</span>
                    )}
                  </div>

                  {simState.lastResponse ? (
                    <>
                      <div className="text-xs text-slate-300">{simState.lastResponse.reason}</div>
                      <div className="border-t border-slate-800 pt-2.5">
                        <div className="text-[11px] font-mono text-slate-400 mb-1">
                          Atomic Redis Commands Executed:
                        </div>
                        <pre className="text-xs font-mono text-blue-300 leading-relaxed whitespace-pre-wrap">
                          {simState.lastResponse.redisCommands.join('\n')}
                        </pre>
                      </div>
                      <div className="border-t border-slate-800 pt-2.5">
                        <div className="text-[11px] font-mono text-slate-400 mb-1">
                          HTTP Response JSON &amp; RateLimit Headers:
                        </div>
                        <pre className="text-xs font-mono text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {JSON.stringify(
                            {
                              headers: simState.lastResponse.headers,
                              body: simState.lastResponse.responseBody,
                            },
                            null,
                            2
                          )}
                        </pre>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Trigger Execute Protected Call to inspect atomic ZREMRANGEBYSCORE, ZCARD,
                      token accounting, and Retry-After headers.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Production Code: Redis Lua Script & FastAPI Middleware */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section aria-label="Redis Lua Sliding Window Script" className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900 break-words">
                    Atomic Redis ZSET Sliding-Window Lua Script
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Eliminates check-then-act race conditions across concurrent FastAPI workers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('lua-script', REDIS_SLIDING_WINDOW_LUA)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start sm:self-auto shrink-0"
                >
                  {copiedKey === 'lua-script' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied Lua</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Lua</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {REDIS_SLIDING_WINDOW_LUA}
                </pre>
              </div>
            </section>

            <section aria-label="FastAPI Token Protection Middleware" className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 break-words">
                    FastAPI SlidingWindowTokenMiddleware
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    SHA-256 key hashing, per-tool token reservation, and standard 429 Retry-After
                    headers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('fastapi-mw', FASTAPI_REDIS_MIDDLEWARE_CODE)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start sm:self-auto shrink-0"
                >
                  {copiedKey === 'fastapi-mw' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied Python</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Python</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {FASTAPI_REDIS_MIDDLEWARE_CODE}
                </pre>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
