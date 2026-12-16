import { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Check,
  Copy,
  Cpu,
  Flame,
  Gauge,
  Play,
  RotateCcw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  ADAPTIVE_GRPC_PROTO_CODE,
  ADAPTIVE_GRPC_PYTHON_CODE,
} from '../data/platformArchData';
import {
  createInitialAdaptiveGrpcState,
  simulateAdaptiveGrpcCall,
} from '../data/condorLogic';

export function AdaptiveGrpcMiddlewarePanel() {
  const [simState, setSimState] = useState(createInitialAdaptiveGrpcState());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'proto' | 'python'>('python');

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExecuteNormal = () => {
    setSimState((prev) =>
      simulateAdaptiveGrpcCall(prev, 'ExecuteAgentTaskStream', 4200, 38.0 + Math.random() * 25)
    );
  };

  const handleSimulateBurst = () => {
    // Spikes concurrency and latency, potentially triggering load shedding
    setSimState((prev) => {
      const highConcurrency = {
        ...prev,
        concurrency: 215,
        p99LatencyMs: 740.0,
      };
      return simulateAdaptiveGrpcCall(highConcurrency, 'StreamInferenceTokens', 12000, 780.0);
    });
  };

  const handleForceFailure = () => {
    setSimState((prev) =>
      simulateAdaptiveGrpcCall(prev, 'ExecuteAgentTaskStream', 2500, 920.0, true)
    );
  };

  const handleReset = () => {
    setSimState(createInitialAdaptiveGrpcState());
  };

  return (
    <div className="space-y-6">
      {/* Real-time Status KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Circuit Breaker</span>
            <ShieldAlert className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`inline-flex items-center px-2 py-0.5 font-mono text-xs font-semibold rounded ${
                simState.circuitBreakerState === 'CLOSED'
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : simState.circuitBreakerState === 'HALF_OPEN'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-rose-100 text-rose-900 border border-rose-300'
              }`}
            >
              {simState.circuitBreakerState}
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            {simState.circuitBreakerState === 'CLOSED'
              ? 'Healthy (0 error trips)'
              : 'Cool-down probe active'}
          </div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>In-Flight Concurrency</span>
            <Cpu className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {simState.concurrency} / 250
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Dynamic shedding ceiling: 200
          </div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>P99 Rolling Latency</span>
            <Gauge className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div
            className={`text-lg font-semibold font-mono tabular-nums mt-1 ${
              simState.p99LatencyMs > 700 ? 'text-rose-800' : 'text-slate-900'
            }`}
          >
            {simState.p99LatencyMs.toFixed(1)} ms
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Target SLA: &lt; 350.0 ms
          </div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Redis Token Pool</span>
            <Zap className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
            {simState.rateLimitTokensRemaining.toLocaleString()}
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            60s sliding ceiling: 180,000
          </div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-lg space-y-1 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Load Shedding Guard</span>
            <Activity className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </div>
          <div
            className={`text-sm font-semibold font-mono mt-1 ${
              simState.loadSheddingActive ? 'text-rose-900' : 'text-emerald-900'
            }`}
          >
            {simState.loadSheddingActive ? 'SHEDDING ACTIVE' : 'DORMANT (HEADROOM OK)'}
          </div>
          <div className="text-[11px] font-mono text-slate-500">
            Adaptive backpressure
          </div>
        </div>
      </div>

      {/* Simulator Control Trigger Strip */}
      <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Adaptive gRPC Interceptor Simulator Workbench
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Execute live simulated gRPC calls against the interceptor pipeline to test load
              shedding, circuit breaking, token deduction, and fallback routing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExecuteNormal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send Standard RPC (4.2k Tok)</span>
            </button>
            <button
              type="button"
              onClick={handleSimulateBurst}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-md cursor-pointer transition-colors"
            >
              <Flame className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              <span>Simulate Heavy Burst</span>
            </button>
            <button
              type="button"
              onClick={handleForceFailure}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-900 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-md cursor-pointer transition-colors"
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
              <span>Inject 504 Failure (Trip Circuit)</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md bg-[#fbfbfc] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Live Call Ledger */}
        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fbfbfc] border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">RPC Method</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Latency</th>
                <th className="py-2.5 px-3 text-right">Tokens</th>
                <th className="py-2.5 px-3">Interceptor Audit Chain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono">
              {simState.history.map((item) => (
                <tr key={item.id} className="align-top hover:bg-slate-50/70">
                  <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{item.timestamp}</td>
                  <td className="py-2 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    {item.rpc}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        item.status === 'OK'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : item.status === 'RESOURCE_EXHAUSTED'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : item.status === 'CIRCUIT_OPEN'
                          ? 'bg-purple-100 text-purple-900 border border-purple-300'
                          : 'bg-rose-100 text-rose-900 border border-rose-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums whitespace-nowrap">
                    {item.latencyMs.toFixed(1)} ms
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-700 whitespace-nowrap">
                    {item.tokensUsed > 0 ? item.tokensUsed.toLocaleString() : '—'}
                  </td>
                  <td className="py-2 px-3 text-[11px] text-slate-600">
                    <ul className="list-disc pl-3.5 space-y-0.5">
                      {item.interceptorActions.map((action, i) => (
                        <li key={i}>{action}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Code Contract Tabs: Proto & Python Interceptor */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCodeTab('python')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                activeCodeTab === 'python'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-[#fbfbfc] text-slate-700 border-slate-200'
              }`}
            >
              Python Interceptor (adaptive_middleware.py)
            </button>
            <button
              type="button"
              onClick={() => setActiveCodeTab('proto')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                activeCodeTab === 'proto'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-[#fbfbfc] text-slate-700 border-slate-200'
              }`}
            >
              Protobuf Contract (adaptive_middleware.proto)
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                activeCodeTab,
                activeCodeTab === 'python'
                  ? ADAPTIVE_GRPC_PYTHON_CODE
                  : ADAPTIVE_GRPC_PROTO_CODE
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
          >
            {copiedKey === activeCodeTab ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied Code</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy {activeCodeTab === 'python' ? 'Python' : 'Proto'}</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre">
            {activeCodeTab === 'python'
              ? ADAPTIVE_GRPC_PYTHON_CODE
              : ADAPTIVE_GRPC_PROTO_CODE}
          </pre>
        </div>
      </div>
    </div>
  );
}
