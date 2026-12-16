import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Play,
} from 'lucide-react';
import {
  EXECUTION_SUBSYSTEMS,
  FAILURE_RECOVERY_FLOWS,
  FASTAPI_ENDPOINTS,
  HUMAN_APPROVAL_POLICIES,
  LANGGRAPH_EDGES,
  LANGGRAPH_WORKFLOW_CODE,
  MANUS_DB_TABLES,
  MANUS_ENGINE_META,
  MANUS_FSM_STATES,
  TASK_LIFECYCLE_STAGES,
} from '../data/manusEngineData';
import type { ManusFsmStateId } from '../data/manusEngineTypes';
import { buildManusEngineMarkdown } from '../data/condorLogic';

type ManusSectionTab =
  | 'fsm-lifecycle'
  | 'engine-approval'
  | 'langgraph-recovery'
  | 'database-api';

const MANUS_TABS: Array<{ id: ManusSectionTab; label: string }> = [
  { id: 'fsm-lifecycle', label: 'State Machine & Task Lifecycle' },
  { id: 'engine-approval', label: 'Execution Engine & Human Approval' },
  { id: 'langgraph-recovery', label: 'LangGraph Workflow & Failure Recovery' },
  { id: 'database-api', label: 'Database & FastAPI Design' },
];

interface ManusExecutionViewProps {
  onOpenPlayground?: (endpointId?: string) => void;
}

export function ManusExecutionView({ onOpenPlayground }: ManusExecutionViewProps) {
  const [activeTab, setActiveTab] = useState<ManusSectionTab>('fsm-lifecycle');
  const [selectedStateId, setSelectedStateId] = useState<ManusFsmStateId>('CREATED');
  const [selectedTableName, setSelectedTableName] = useState<string>(MANUS_DB_TABLES[0].tableName);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  const activeFsmState =
    MANUS_FSM_STATES.find((s) => s.id === selectedStateId) ?? MANUS_FSM_STATES[0];
  const activeDbTable =
    MANUS_DB_TABLES.find((t) => t.tableName === selectedTableName) ?? MANUS_DB_TABLES[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard environments
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExport = () => {
    const md = buildManusEngineMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-manus-execution-architecture.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Architecture Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
              <span className="text-blue-700 font-semibold">Manus-Class Execution Kernel</span>
              <span aria-hidden="true">·</span>
              <span>Plan · Decompose · Execute · Verify · Recover · Update Memory</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {MANUS_ENGINE_META.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {MANUS_ENGINE_META.summary}
            </p>
            <p className="text-xs font-mono text-slate-500">{MANUS_ENGINE_META.stack}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenPlayground && (
              <button
                type="button"
                onClick={() => onOpenPlayground(FASTAPI_ENDPOINTS[0].id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open API Playground</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {exported ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Spec Exported</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Export Architecture (.md)</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Finite State Machine</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              10 States
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Durable PostgresSaver Checkpoints</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Human-in-the-Loop Policy</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              L0 – L3 Tiers
            </div>
            <div className="text-xs text-slate-500 mt-0.5">60s Attenuated Macaroon Tokens</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Repair Circuit Breaker</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              Max 3 Cycles
            </div>
            <div className="text-xs text-slate-500 mt-0.5">SHA-256 Loop Signature Guard</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">FastAPI Surface</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
              6 Endpoints
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Pydantic v2 + WSS Telemetry</div>
          </div>
        </div>
      </header>

      {/* Section Segmented Navigation */}
      <nav
        aria-label="Autonomous kernel architecture sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {MANUS_TABS.map((tab) => {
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

      {/* TAB 1: State Machine & Task Lifecycle */}
      {activeTab === 'fsm-lifecycle' && (
        <div className="space-y-8">
          {/* Section 1: Interactive Finite State Machine */}
          <section aria-label="Finite State Machine" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                01. Deterministic Finite State Machine (FSM)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Every autonomous run advances across explicitly guarded states. Select any state or
                click an outbound transition to trace valid execution paths.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 grid grid-cols-2 gap-2" role="tablist" aria-label="FSM states">
                {MANUS_FSM_STATES.map((st) => {
                  const isSelected = st.id === activeFsmState.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedStateId(st.id)}
                      className={`p-3 text-left rounded-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#fbfbfc] text-slate-800 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div
                        className={`text-[11px] font-mono ${
                          isSelected ? 'text-blue-300' : 'text-blue-700'
                        }`}
                      >
                        {st.phaseLabel}
                      </div>
                      <div className="text-xs font-mono font-semibold mt-0.5 truncate">
                        {st.id}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                aria-label={activeFsmState.id}
                className="lg:col-span-7 border border-slate-200 rounded-md p-6 bg-[#fbfbfc] space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-mono text-blue-700">
                      {activeFsmState.phaseLabel}
                    </div>
                    <h3 className="text-xl font-semibold font-mono text-slate-900 mt-0.5">
                      {activeFsmState.id}
                    </h3>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-600">
                    Timeout SLA: {activeFsmState.timeoutSla}
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeFsmState.description}
                </p>

                <dl className="space-y-3 text-xs">
                  <div>
                    <dt className="font-medium text-slate-500">Entry Guard Invariant</dt>
                    <dd className="mt-1 font-mono text-slate-900 bg-white border border-slate-200 rounded p-2.5">
                      {activeFsmState.entryInvariant}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-slate-500">Durability &amp; Checkpointing</dt>
                    <dd className="mt-1 text-slate-800">{activeFsmState.checkpointPolicy}</dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-slate-200">
                  <div className="text-xs font-medium text-slate-500 mb-2">
                    Valid Outbound State Transitions
                  </div>
                  {activeFsmState.allowedNextStates.length === 0 ? (
                    <span className="text-xs font-mono text-slate-600">
                      Terminal state — no further transitions permitted.
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {activeFsmState.allowedNextStates.map((nextId) => (
                        <button
                          key={nextId}
                          type="button"
                          onClick={() => setSelectedStateId(nextId)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-md cursor-pointer transition-colors"
                        >
                          <ArrowRight className="w-3 h-3 text-blue-700" aria-hidden="true" />
                          <span>{nextId}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Six-Phase Task Lifecycle */}
          <section aria-label="Task Lifecycle" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                02. End-to-End Task Lifecycle
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Maps the six core autonomous capabilities—plan creation, decomposition, execution,
                result verification, failure recovery, and memory consolidation—to persisted storage.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Phase</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Core Capability</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Primary Actor</th>
                    <th className="py-3 pr-4">Execution Mechanism</th>
                    <th className="py-3 pr-4 whitespace-nowrap">FSM Transition</th>
                    <th className="py-3 text-right whitespace-nowrap">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {TASK_LIFECYCLE_STAGES.map((lc) => (
                    <tr key={lc.stage} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-500">
                        0{lc.stage}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                        {lc.capability}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 whitespace-nowrap">
                        {lc.actor}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600 min-w-[240px]">
                        <div>{lc.mechanism}</div>
                        <div className="text-xs font-mono text-slate-500 mt-1">
                          Persists to: {lc.persistenceTarget}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-blue-700 whitespace-nowrap">
                        {lc.stateTransition}
                      </td>
                      <td className="py-3.5 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {lc.slaTarget}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Execution Engine & Human Approval */}
      {activeTab === 'engine-approval' && (
        <div className="space-y-8">
          <section aria-label="Execution Engine Subsystems" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                03. Execution Engine Runtime Subsystems
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Six decoupled components coordinating deterministic DAG planning, isolated microVM
                execution, machine-verifiable critiques, and bi-temporal memory persistence.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {EXECUTION_SUBSYSTEMS.map((sub) => (
                <div
                  key={sub.code}
                  className="border border-slate-200 rounded-md p-5 bg-[#fbfbfc] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-blue-700 font-semibold">
                      {sub.code}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{sub.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{sub.role}</p>
                    <div className="text-xs font-mono text-slate-500 pt-1">{sub.runtimeStack}</div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                    <div className="font-medium text-slate-800">
                      IO: {sub.inputArtifacts.join(', ')} → {sub.outputArtifacts.join(', ')}
                    </div>
                    <ul className="space-y-1 text-slate-600 list-disc pl-4">
                      {sub.guardrails.map((g, idx) => (
                        <li key={idx}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="Human Approval Layer" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                04. Human Approval Layer (Zero-Trust HITL Interrupts)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Prevents irreversible side effects without holding worker processes idle: high-risk
                steps persist a diff preview via LangGraph <code className="font-mono">interrupt()</code> and mint
                single-use 60s Macaroons only upon explicit approval.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Risk Tier</th>
                    <th className="py-3 pr-4">Trigger Scope</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Capability Token TTL</th>
                    <th className="py-3 pr-4">LangGraph Interrupt Behavior</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Approver</th>
                    <th className="py-3 whitespace-nowrap">Escalation SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {HUMAN_APPROVAL_POLICIES.map((pol) => (
                    <tr key={pol.riskTier} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {pol.riskTier}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[200px]">
                        {pol.triggerCondition}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-blue-700 whitespace-nowrap">
                        {pol.capabilityTokenTtl}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[220px]">
                        {pol.langGraphInterruptBehavior}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-800 whitespace-nowrap">
                        {pol.approverRole}
                      </td>
                      <td className="py-3.5 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {pol.escalationSla}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: LangGraph Workflow & Failure Recovery */}
      {activeTab === 'langgraph-recovery' && (
        <div className="space-y-8">
          <section aria-label="LangGraph Workflow" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  05. Cyclic LangGraph StateGraph Workflow
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Production Python StateGraph graph topology with typed state channels, HITL
                  interrupt routing, and AsyncPostgresSaver durability.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('langgraph', LANGGRAPH_WORKFLOW_CODE)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start shrink-0"
              >
                {copiedKey === 'langgraph' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied Python</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy StateGraph Code</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                {LANGGRAPH_WORKFLOW_CODE}
              </pre>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 pr-4 whitespace-nowrap">Source Node</th>
                    <th className="py-2.5 pr-4">Edge Guard Condition</th>
                    <th className="py-2.5 pr-4 whitespace-nowrap">Target Node</th>
                    <th className="py-2.5">Routing Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {LANGGRAPH_EDGES.map((edge, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-mono text-slate-900 whitespace-nowrap">
                        {edge.fromNode}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-blue-700">
                        {edge.condition}
                      </td>
                      <td className="py-3 pr-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {edge.toNode}
                      </td>
                      <td className="py-3 text-slate-600">{edge.rationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="Failure Recovery Flow" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                06. Deterministic Failure Recovery Flow &amp; Circuit Breakers
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Separates transient network errors from deterministic code regressions and infinite
                agent loops using error-signature hashing and time-travel checkpoint rewinds.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Failure Category</th>
                    <th className="py-3 pr-4">Detection Signal</th>
                    <th className="py-3 pr-4">Recovery &amp; Checkpoint Rewind</th>
                    <th className="py-3 pr-4 text-right whitespace-nowrap">Max Retries</th>
                    <th className="py-3">Circuit Breaker Halt Policy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {FAILURE_RECOVERY_FLOWS.map((rec) => (
                    <tr key={rec.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-semibold text-slate-900 min-w-[180px]">
                        {rec.failureCategory}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[200px]">
                        {rec.detectionSignal}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[240px]">
                        <div>{rec.recoveryStrategy}</div>
                        <div className="text-xs font-mono text-blue-700 mt-1">
                          Rewind: {rec.checkpointRewindTarget}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {rec.maxRetries}
                      </td>
                      <td className="py-3.5 text-slate-700 min-w-[200px]">
                        {rec.circuitBreakerAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Database Design & FastAPI Design */}
      {activeTab === 'database-api' && (
        <div className="space-y-8">
          <section aria-label="Database Design" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  07. Execution Kernel PostgreSQL Database Design
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Transactional tables backing FSM states, decomposed DAG steps, human approval
                  receipts, and failure recovery audit logs.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Database tables">
                {MANUS_DB_TABLES.map((tbl) => {
                  const isSelected = tbl.tableName === activeDbTable.tableName;
                  return (
                    <button
                      key={tbl.tableName}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedTableName(tbl.tableName)}
                      className={`px-3 py-1.5 text-xs font-mono rounded-md border cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#fbfbfc] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {tbl.tableName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold font-mono text-slate-900">
                    {activeDbTable.tableName}
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">{activeDbTable.purpose}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('db-' + activeDbTable.tableName, activeDbTable.ddl)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer self-start shrink-0"
                >
                  {copiedKey === 'db-' + activeDbTable.tableName ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Copied SQL</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy DDL</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs font-mono text-slate-600 flex flex-wrap gap-4">
                <span>PK: {activeDbTable.primaryKey}</span>
                <span>FK: {activeDbTable.foreignKeys}</span>
                <span>Indexes: {activeDbTable.indexes.join(', ')}</span>
              </div>

              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {activeDbTable.ddl}
                </pre>
              </div>
            </div>
          </section>

          <section aria-label="FastAPI Design" className="bg-white border border-slate-200 rounded-lg p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  08. FastAPI Contract &amp; Endpoint Catalog
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  OpenAPI 3.1 endpoints mapping directly to lifecycle transitions. Launch any
                  endpoint in the interactive API Testing Playground to generate cURL and validate
                  JSON contracts.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Method &amp; Path</th>
                    <th className="py-3 pr-4">Operation Summary</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Lifecycle Phase</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Scope</th>
                    <th className="py-3 text-right whitespace-nowrap">Interactive Test</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {FASTAPI_ENDPOINTS.map((ep) => (
                    <tr key={ep.id} className="align-middle hover:bg-slate-50/70">
                      <td className="py-3.5 pr-4 font-mono whitespace-nowrap">
                        <span className="font-semibold text-blue-700 mr-2">{ep.method}</span>
                        <span className="text-slate-900">{ep.path}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700 min-w-[220px]">{ep.summary}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {ep.lifecycleStage}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {ep.authScope}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        {onOpenPlayground && (
                          <button
                            type="button"
                            onClick={() => onOpenPlayground(ep.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer transition-colors"
                          >
                            <Play className="w-3 h-3" aria-hidden="true" />
                            <span>Test Endpoint</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
