import { useState } from 'react';
import {
  Server,
  Shield,
  Radio,
  Workflow,
  CheckCircle2,
} from 'lucide-react';
import {
  LANGGRAPH_NODES,
  WORKER_QUEUES,
  FIRECRACKER_SANDBOX_SPECS,
} from '../data/executionEngineData';

export function AutonomousExecutionEngineView() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(LANGGRAPH_NODES[0].id);
  const activeNode = LANGGRAPH_NODES.find((n) => n.id === selectedNodeId) || LANGGRAPH_NODES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Principal Distributed Systems Engineer Header */}
      <div className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
            Autonomous Execution Engine
          </span>
          <span className="text-xs text-slate-500 font-mono">
            LangGraph 0.2+ StateGraph · Celery 5.4 · Firecracker MicroVM · WSS Telemetry
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Autonomous Execution & Sandbox Engine
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-4xl leading-relaxed">
          Production distributed execution kernel for Condor Nexus AI. Coordinates resilient LangGraph
          multi-agent state machines, Celery priority queues with KEDA autoscaling, hardware-isolated
          Firecracker microVM sandboxes, and low-latency WebSocket event streams.
        </p>

        {/* Distributed Architecture Metrics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Workflow className="w-3.5 h-3.5 text-blue-600" />
              StateGraph Kernel
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">LangGraph 0.2+ Engine</div>
            <div className="text-xs text-slate-500 mt-0.5">Redis Checkpointing & Rollbacks</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-blue-600" />
              Worker Queues
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Celery + Redis Streams</div>
            <div className="text-xs text-slate-500 mt-0.5">P0/P1/P2 Priority KEDA Scaling</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              MicroVM Sandbox
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Firecracker v1.8 (KVM)</div>
            <div className="text-xs text-slate-500 mt-0.5">&lt; 150ms Cold Boot · Seccomp BPF</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-blue-600" />
              Real-Time Protocol
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Bi-Directional WSS</div>
            <div className="text-xs text-slate-500 mt-0.5">Heartbeat & Backpressure Control</div>
          </div>
        </div>
      </div>

      {/* SECTION 1: LangGraph Multi-Agent StateGraph Architecture */}
      <section id="langgraph-stategraph" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Workflow className="w-6 h-6 text-blue-700" />
            1. LangGraph Multi-Agent StateGraph Architecture
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Finite state machine topology coordinating supervisor routing, specialist code generation,
            sandbox execution, empirical diagnostic critique, and self-correction loops.
          </p>
        </div>

        {/* Interactive StateGraph Node Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2" role="tablist" aria-label="LangGraph StateGraph nodes">
            <span className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              StateGraph Nodes & Transitions
            </span>
            {LANGGRAPH_NODES.map((node) => {
              const isSelected = node.id === selectedNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold">{node.name}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                        isSelected ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {node.model.split(' ')[0]}
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {node.role}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Node Deep Dive Inspector */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-blue-700 font-bold uppercase">
                  Active Node Inspector · {activeNode.id}
                </span>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                  Fallback: {activeNode.errorFallbackEdge}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">{activeNode.name}</h3>
              <p className="text-xs text-slate-600 mt-1">{activeNode.role}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-semibold text-slate-800 block mb-1">Inbound State Channels:</span>
                <div className="space-y-1 font-mono text-[11px] text-blue-700">
                  {activeNode.inputChannels.map((ch) => (
                    <div key={ch} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                      ← {ch}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded">
                <span className="font-semibold text-slate-800 block mb-1">Outbound State Channels:</span>
                <div className="space-y-1 font-mono text-[11px] text-emerald-700">
                  {activeNode.outputChannels.map((ch) => (
                    <div key={ch} className="bg-white px-2 py-0.5 rounded border border-slate-200">
                      → {ch}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                Primary Node Responsibilities:
              </span>
              <div className="space-y-2">
                {activeNode.responsibilities.map((resp, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{resp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Distributed Celery & Redis Worker Queues */}
      <section id="worker-queues" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Server className="w-6 h-6 text-blue-700" />
            2. Distributed Celery & Redis Worker Queues
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Strict priority separation: P0 interactive user streams are never blocked by asynchronous background indexing jobs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WORKER_QUEUES.map((q) => (
            <div
              key={q.queueName}
              className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-mono text-xs font-bold text-slate-900">{q.queueName}</span>
                <span
                  className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${
                    q.priority.includes('P0')
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : q.priority.includes('P1')
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {q.priority}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-700">Broker & Transport: </span>
                  <span className="text-slate-600 font-mono text-[11px]">{q.backend}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Worker Concurrency: </span>
                  <span className="text-slate-600 text-[11px]">{q.concurrencyModel}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Prefetch Count: </span>
                  <span className="text-slate-600 font-mono">{q.prefetchCount} messages</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Autoscaling Trigger (KEDA): </span>
                  <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">
                    {q.autoscalingTrigger}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Dispatch SLA Target</span>
                <span className="text-slate-800 font-semibold">{q.maxWaitSla}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Sandboxed Docker & Firecracker MicroVM Execution */}
      <section id="microvm-sandboxing" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-700" />
            3. Sandboxed Firecracker MicroVM & Docker Execution
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Hardware virtualization isolation for untrusted code execution. Protects enterprise infrastructure against malicious exploits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FIRECRACKER_SANDBOX_SPECS.map((spec) => (
            <div
              key={spec.subsystem}
              className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-4"
            >
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">{spec.subsystem}</h3>
                <span className="text-xs font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 inline-block mt-1">
                  {spec.isolationLayer}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded border border-slate-200">
                <div>
                  <span className="font-semibold text-slate-700 block">Boot Latency:</span>
                  <span className="font-mono text-[11px] text-emerald-700 font-bold">{spec.bootTime}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 block">Memory Ceiling:</span>
                  <span className="font-mono text-[11px] text-slate-800">{spec.memoryLimit}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 block">CPU Quota:</span>
                  <span className="font-mono text-[11px] text-slate-800">{spec.cpuQuota}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 block">Network Policy:</span>
                  <span className="font-mono text-[11px] text-rose-700 font-semibold">{spec.networkPolicy}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                  Security & Jailer Constraints:
                </span>
                {spec.securityControls.map((ctrl, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600">
                    <span className="text-slate-400 font-mono">▸</span>
                    <span className="text-[11px] leading-relaxed">{ctrl}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: Real-Time WebSocket Telemetry Protocol */}
      <section id="websocket-telemetry" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Radio className="w-6 h-6 text-blue-700" />
            4. Real-Time WebSocket Event Protocol
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Streaming client subscriptions over WSS for step transitions, sandbox output streams, and backpressure management.
          </p>
        </div>

        <div className="bg-slate-950 text-slate-200 rounded-lg border border-slate-800 p-5 font-mono text-xs overflow-x-auto shadow-xl space-y-3">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-slate-300">WEBSOCKET FRAME SPECIFICATION</span>
            <span className="text-[11px] text-slate-500">JSON/Protobuf over TLS 1.3 · Heartbeat: 30s</span>
          </div>
          <pre className="text-[11px] leading-relaxed text-slate-300">
{`// Client -> Server: Subscribe to Live Agent Task Run
{
  "action": "subscribe",
  "topic": "runs:9b8f2a11-0021-48e2:telemetry",
  "client_id": "usr_99812",
  "capability_token": "macaroon.eyJvcmciOiJkZWVwbWluZCIsImFjdCI6InJlYWQifQ=="
}

// Server -> Client: Live Step Transition Event Frame
{
  "event": "step_transition",
  "run_id": "9b8f2a11-0021-48e2",
  "timestamp": "2026-12-15T21:04:12.842Z",
  "node_id": "node-sandbox-harness",
  "status": "executing",
  "payload": {
    "command": "firecracker_exec(\\"pnpm test:auth\\")",
    "vm_id": "fc-microvm-00912",
    "memory_mb": 142.4,
    "cpu_percent": 68.2
  },
  "backpressure": {
    "queue_depth": 0,
    "pause_token_stream": false
  }
}`}
          </pre>
        </div>
      </section>
    </div>
  );
}
