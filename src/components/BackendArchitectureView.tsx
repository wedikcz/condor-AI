import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  AUTH_AND_AUTHZ_SPECS,
  BACKEND_ARCH_META,
  BACKEND_FOLDER_STRUCTURE,
  BACKEND_SERVICES,
  CELERY_JOBS,
  DEPLOYMENT_COMPONENTS,
  FASTAPI_OPENAPI_CODE,
  GRPC_ASYNC_SERVER_CODE,
  GRPC_MASTER_PROTO_CODE,
  GRPC_RPC_CONTRACTS,
  TESTING_STRATEGY_TIERS,
  WEBSOCKET_CHANNELS,
} from '../data/backendArchData';
import { buildBackendArchitectureMarkdown } from '../data/condorLogic';
import { ChatVerticalSlicePanel } from './ChatVerticalSlicePanel';

type BackendTab = 'chat-slice' | 'python-backend' | 'grpc-mastery';

const BACKEND_TABS: Array<{ id: BackendTab; label: string }> = [
  { id: 'chat-slice', label: '01. Live Chat Vertical Slice' },
  { id: 'python-backend', label: '02. Python Backend & Services' },
  { id: 'grpc-mastery', label: '03. gRPC All-in-One Mastery' },
];

export function BackendArchitectureView() {
  const [activeTab, setActiveTab] = useState<BackendTab>('chat-slice');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExport = () => {
    const md = buildBackendArchitectureMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-backend-grpc-architecture.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Architecture Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
              <span className="text-blue-700 font-semibold">
                Staff Backend &amp; Distributed Systems Blueprint
              </span>
              <span aria-hidden="true">·</span>
              <span>FastAPI · PostgreSQL · Redis · Celery · grpc.aio</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {BACKEND_ARCH_META.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {BACKEND_ARCH_META.subtitle}
            </p>
            <p className="text-xs font-mono text-slate-500">{BACKEND_ARCH_META.stack}</p>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
          >
            {exported ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Spec Exported</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Backend Spec (.md)</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">Application Layer</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              FastAPI + grpc.aio
            </div>
            <div className="text-xs text-slate-500 mt-0.5">REST, SSE, WS &amp; HTTP/2 Protobuf</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Persistence &amp; Isolation</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              PostgreSQL 16 RLS
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Async SQLAlchemy + pgvector</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Brokers &amp; Real-Time</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
              Redis + Celery 5.4
            </div>
            <div className="text-xs text-slate-500 mt-0.5">3 Priority Queues + WS Pub/Sub</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Vertical Slice</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              Live SSE Chat
            </div>
            <div className="text-xs text-slate-500 mt-0.5">AbortSignal, Fallback &amp; Citations</div>
          </div>
        </div>
      </header>

      {/* Section Tabs */}
      <nav
        aria-label="Backend architecture sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {BACKEND_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: Live Chat Vertical Slice */}
      {activeTab === 'chat-slice' && <ChatVerticalSlicePanel />}

      {/* TAB 2: Python Backend Architecture */}
      {activeTab === 'python-backend' && (
        <div className="space-y-8">
          {/* 1. Folder Structure */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                01. Clean-Architecture Python Folder Structure
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Strict dependency inversion separating HTTP/gRPC transport from domain services,
                SQLAlchemy RLS repositories, and Celery worker queues.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BACKEND_FOLDER_STRUCTURE.map((f) => (
                <div
                  key={f.path}
                  className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-blue-700">{f.path}</span>
                    <span className="text-[11px] font-mono text-slate-500">{f.layer}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">{f.purpose}</p>
                  <div className="text-[11px] font-mono text-slate-500">
                    {f.keyModules.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Services Catalog */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                02. Core Domain &amp; Application Services
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Transport-agnostic service modules invoked identically by FastAPI REST/SSE routes
                and internal gRPC servicers.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {BACKEND_SERVICES.map((svc) => (
                <article
                  key={svc.id}
                  className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-sm font-semibold text-slate-900">{svc.name}</h3>
                    <span className="text-[11px] font-mono text-blue-700">{svc.modulePath}</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                    {svc.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                  <div className="text-[11px] font-mono text-slate-500 pt-2 border-t border-slate-200 flex flex-wrap justify-between gap-2">
                    <span>Deps: {svc.dependencies.join(', ')}</span>
                    <span className="text-slate-800">{svc.slaTarget}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 3. Authentication & Authorization */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                03. Authentication &amp; Multi-Tenant Authorization (JWT, RBAC, PostgreSQL RLS)
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Layer</th>
                    <th className="py-3 pr-4">Mechanism</th>
                    <th className="py-3 pr-4">Implementation</th>
                    <th className="py-3 pr-4">Enforcement Point</th>
                    <th className="py-3">Failure Behavior</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {AUTH_AND_AUTHZ_SPECS.map((row) => (
                    <tr key={row.mechanism} className="align-top">
                      <td className="py-3 pr-4 font-mono text-xs text-blue-700 whitespace-nowrap">
                        {row.layer}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{row.mechanism}</td>
                      <td className="py-3 pr-4 text-slate-700">{row.implementation}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                        {row.enforcementPoint}
                      </td>
                      <td className="py-3 text-rose-900 text-xs">{row.failureBehavior}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Celery Background Jobs & WebSockets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                04. Background Jobs (Celery 5.4 + Redis)
              </h2>
              <div className="space-y-3">
                {CELERY_JOBS.map((job) => (
                  <div
                    key={job.taskName}
                    className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-slate-900 break-all">{job.taskName}</span>
                      <span className="text-blue-700">{job.queue}</span>
                    </div>
                    <p className="text-xs text-slate-700">{job.purpose}</p>
                    <div className="text-[11px] font-mono text-slate-500 break-words">
                      Idempotency: {job.idempotencyKey}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 break-words">
                      Policy: {job.retryPolicy}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                05. WebSockets &amp; Redis Pub/Sub Fan-Out
              </h2>
              <div className="space-y-3">
                {WEBSOCKET_CHANNELS.map((ws) => (
                  <div
                    key={ws.channel}
                    className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-blue-700 break-all">{ws.channel}</span>
                      <span className="text-slate-600">{ws.direction}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 break-words">
                      Pub/Sub: {ws.redisPubSubTopic}
                    </div>
                    <div className="text-xs font-mono text-slate-800 break-words">
                      {ws.payloadContract}
                    </div>
                    <p className="text-xs text-slate-600">{ws.reconnectStrategy}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 6. OpenAPI Design */}
          <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-slate-900">
                  06. OpenAPI 3.1 Contract &amp; RFC 9457 ProblemDetail Design
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Strict Pydantic v2 request/response schemas, SSE stream media types, and typed
                  error contracts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('openapi-py', FASTAPI_OPENAPI_CODE)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start sm:self-auto shrink-0"
              >
                {copiedKey === 'openapi-py' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied Python</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy FastAPI Contract</span>
                  </>
                )}
              </button>
            </div>
            <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                {FASTAPI_OPENAPI_CODE}
              </pre>
            </div>
          </section>

          {/* 7. Testing Strategy & Production Deployment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">07. Testing Strategy</h2>
              <div className="space-y-3">
                {TESTING_STRATEGY_TIERS.map((tier) => (
                  <div
                    key={tier.tier}
                    className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1"
                  >
                    <div className="text-xs font-semibold text-slate-900">{tier.tier}</div>
                    <div className="text-[11px] font-mono text-blue-700">{tier.tooling}</div>
                    <p className="text-xs text-slate-700">{tier.scope}</p>
                    <div className="text-[11px] font-mono text-emerald-800">Gate: {tier.ciGate}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">08. Production Deployment</h2>
              <div className="space-y-3">
                {DEPLOYMENT_COMPONENTS.map((dep) => (
                  <div
                    key={dep.component}
                    className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1"
                  >
                    <div className="text-xs font-semibold text-slate-900">{dep.component}</div>
                    <div className="text-[11px] font-mono text-blue-700">{dep.runtime}</div>
                    <p className="text-xs text-slate-700">Scaling: {dep.replicasAndScaling}</p>
                    <p className="text-xs text-slate-600">HA &amp; Drain: {dep.haAndDrain}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: Fully-gRPC All-in-One Mastery */}
      {activeTab === 'grpc-mastery' && (
        <div className="space-y-8">
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                All Four gRPC Streaming Patterns Over HTTP/2
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Unary, Server Streaming, Client Streaming, and Bidirectional Streaming RPCs with
                deadlines, mTLS, AuthServerInterceptor, and grpc.health.v1 probes.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">RPC Name</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Pattern</th>
                    <th className="py-3 pr-4">Contract</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Deadline</th>
                    <th className="py-3">Production Use Case</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {GRPC_RPC_CONTRACTS.map((rpc) => (
                    <tr key={rpc.rpcName} className="align-top">
                      <td className="py-3.5 pr-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {rpc.rpcName}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-blue-700 whitespace-nowrap">
                        {rpc.streamingPattern}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-700">
                        {rpc.requestMessage} → {rpc.responseMessage}
                      </td>
                      <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {rpc.deadlineMs.toLocaleString()}ms
                      </td>
                      <td className="py-3.5 text-slate-700">{rpc.useCase}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900 break-words">
                    condor/v1/agent_execution.proto
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Protobuf v3 schema covering all 4 streaming RPC topologies and citation messages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('grpc-proto', GRPC_MASTER_PROTO_CODE)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start sm:self-auto shrink-0"
                >
                  {copiedKey === 'grpc-proto' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied Proto</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Proto</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {GRPC_MASTER_PROTO_CODE}
                </pre>
              </div>
            </section>

            <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900 break-words">
                    Async grpc.aio Server &amp; Interceptors
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    mTLS, JWT metadata validation, cancel propagation, and grpc.health.v1 probes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('grpc-py', GRPC_ASYNC_SERVER_CODE)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer self-start sm:self-auto shrink-0"
                >
                  {copiedKey === 'grpc-py' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied Python</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Server</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {GRPC_ASYNC_SERVER_CODE}
                </pre>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
