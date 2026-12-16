import { useState } from 'react';
import {
  Server,
  Layers,
  ArrowRight,
  Shield,
  RefreshCw,
  Activity,
  Boxes,
  Cpu,
  Database,
  Search,
  Lock,
  Radio,
  HardDrive,
  Workflow,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  SYSTEM_SERVICES,
  SYSTEM_DATA_FLOWS,
  DEPLOYMENT_MODULES,
  SECURITY_ZONES,
  HIGH_AVAILABILITY_ITEMS,
  FAILURE_RECOVERY_ITEMS,
  OBSERVABILITY_PILLARS,
} from '../data/systemArchData';
import type { ArchitectureLayer } from '../data/systemArchTypes';
import { filterSystemServices } from '../data/condorLogic';

const LAYERS: Array<ArchitectureLayer | 'All'> = [
  'All',
  'Edge & Ingress',
  'Application & API',
  'Cognitive & LangGraph',
  'Data & Storage',
  'Execution Sandbox',
  'Security & Observability',
];

export function SystemArchitectureView() {
  const [selectedLayer, setSelectedLayer] = useState<ArchitectureLayer | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFlowId, setActiveFlowId] = useState(SYSTEM_DATA_FLOWS[0].id);
  const [activeDeploymentTab, setActiveDeploymentTab] = useState<string>(DEPLOYMENT_MODULES[0].id);

  const filteredServices = filterSystemServices(SYSTEM_SERVICES, selectedLayer, searchQuery);
  const activeFlow = SYSTEM_DATA_FLOWS.find((f) => f.id === activeFlowId) || SYSTEM_DATA_FLOWS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Principal Systems Architect Header */}
      <div className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
            Phase 03 · Principal Systems Architecture
          </span>
          <span className="text-xs text-slate-500 font-mono">
            SLA: 99.99% · Multi-Tenant EKS/GKE · Zero-Trust Firecracker
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Systems & Infrastructure Architecture
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-4xl leading-relaxed">
          Production topology for the Condor Nexus AI Operating System. Bridges the Next.js 15
          client surface through a FastAPI asynchronous control plane into distributed LangGraph
          cognitive runtimes, pgvector hybrid retrieval pipelines, and microVM sandboxes.
        </p>

        {/* Stack Overview Bar */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Boxes className="w-3.5 h-3.5 text-blue-600" />
              Frontend
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Next.js 15 & React 19</div>
            <div className="text-xs text-slate-500 mt-0.5">Shadcn UI, TypeScript, Tailwind</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-blue-600" />
              Backend API
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">FastAPI (Python 3.12)</div>
            <div className="text-xs text-slate-500 mt-0.5">Async ASGI, Uvicorn, Pydantic v2</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-600" />
              Cognitive Engine
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Gemini & LangGraph</div>
            <div className="text-xs text-slate-500 mt-0.5">Pro/Flash Models, Deep Research</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-600" />
              Data Substrate
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">PostgreSQL 16 + pgvector</div>
            <div className="text-xs text-slate-500 mt-0.5">Redis 7 Cluster & Streams</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-blue-600" />
              Infrastructure
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Kubernetes & Terraform</div>
            <div className="text-xs text-slate-500 mt-0.5">Docker, Helm, Firecracker MicroVM</div>
          </div>
        </div>
      </div>

      {/* SECTION 1: Architectural Topology Diagram */}
      <section id="system-topology" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Layers className="w-6 h-6 text-blue-700" />
              1. System Architecture Topology Diagram
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Layered ingress, orchestration plane, isolation boundaries, and persistent storage tiers.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded">
            Interactive Topology Matrix
          </span>
        </div>

        {/* Visual Architecture Topology Canvas */}
        <div className="bg-slate-950 text-slate-100 rounded-lg p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-slate-200">PRODUCTION RUNTIME TOPOLOGY</span>
            </div>
            <div className="flex items-center gap-4 font-mono">
              <span>Ingress: TLS 1.3 / mTLS</span>
              <span>Mesh: Istio 1.22</span>
              <span>VPC: Multi-AZ Tiered</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Zone 0 & 1: Edge & Ingress */}
            <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5" /> Zone 0 & 1: Edge / Ingress
                </div>
                <div className="space-y-2.5">
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Cloudflare Edge & WAF</div>
                    <div className="text-[11px] text-slate-400">DDoS Mitigation · Global Anycast CDN</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">AWS ALB / Istio Gateway</div>
                    <div className="text-[11px] text-slate-400">TLS 1.3 Termination · Route53 Failover</div>
                  </div>
                  <div className="bg-blue-950/40 p-2.5 rounded border border-blue-800/60">
                    <div className="text-xs font-semibold text-blue-200">Next.js 15 Client Web</div>
                    <div className="text-[11px] text-blue-300">React 19 SPA · WSS Subscriptions</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>mTLS Mutual Auth</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-400" />
              </div>
            </div>

            {/* Zone 2: Application Core */}
            <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5" /> Zone 2: App & API Gateway
                </div>
                <div className="space-y-2.5">
                  <div className="bg-emerald-950/30 p-2.5 rounded border border-emerald-800/50">
                    <div className="text-xs font-semibold text-emerald-200">FastAPI Gateway (Uvicorn)</div>
                    <div className="text-[11px] text-emerald-300">Pydantic v2 · Token Bucket Limiter</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Document Parser Pipeline</div>
                    <div className="text-[11px] text-slate-400">PyMuPDF · Table Extractor · OCR</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Auth & Policy Validator</div>
                    <div className="text-[11px] text-slate-400">OIDC / JWT Claims · OPA RBAC/ABAC</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>gRPC Task Dispatch</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>

            {/* Zone 3 & 4: Cognitive Runtime & Sandbox */}
            <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> Zone 3 & 4: AI & Sandbox
                </div>
                <div className="space-y-2.5">
                  <div className="bg-amber-950/30 p-2.5 rounded border border-amber-800/50">
                    <div className="text-xs font-semibold text-amber-200">LangGraph StateGraph</div>
                    <div className="text-[11px] text-amber-300">Multi-Agent Planner & Self-Correction</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Gemini 1.5 Pro / Flash Gateway</div>
                    <div className="text-[11px] text-slate-400">Deep Research · Structured JSON Output</div>
                  </div>
                  <div className="bg-red-950/30 p-2.5 rounded border border-red-800/50">
                    <div className="text-xs font-semibold text-red-200">Firecracker MicroVM Sandbox</div>
                    <div className="text-[11px] text-red-300">gVisor · Seccomp-BPF · Ephemeral FS</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Tenant Pre-Filtered SQL</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </div>
            </div>

            {/* Zone 5: Data & Storage Substrate */}
            <div className="lg:col-span-3 bg-slate-900/90 border border-slate-800 rounded-md p-4 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5" /> Zone 5: Data Core
                </div>
                <div className="space-y-2.5">
                  <div className="bg-purple-950/30 p-2.5 rounded border border-purple-800/50">
                    <div className="text-xs font-semibold text-purple-200">PostgreSQL 16 + pgvector</div>
                    <div className="text-[11px] text-purple-300">HNSW 768-dim · Patroni HA Cluster</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Redis 7 Cluster & Streams</div>
                    <div className="text-[11px] text-slate-400">Semantic Cache · Checkpoints · Events</div>
                  </div>
                  <div className="bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <div className="text-xs font-semibold text-slate-200">Encrypted Object Store</div>
                    <div className="text-[11px] text-slate-400">S3 / GCS · KMS Customer-Managed Keys</div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Continuous WAL Archive</span>
                <span className="font-mono text-purple-300">RPO &lt; 60s</span>
              </div>
            </div>
          </div>

          {/* Cross-Cutting Observability & Security Spine */}
          <div className="bg-slate-900 p-3.5 rounded border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-medium">
              <Shield className="w-4 h-4 text-blue-400" />
              <span>Cross-Cutting Governance & Observability:</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-slate-400 font-mono text-[11px]">
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">OpenTelemetry Traces</span>
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">Prometheus / Grafana</span>
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">HashiCorp Vault KMS</span>
              <span className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700">Immutable WORM S3 Audit</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Microservices & Subsystems Catalog */}
      <section id="services-catalog" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Server className="w-6 h-6 text-blue-700" />
              2. Core Services & Subsystems Catalog
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Detailed specifications, scaling profiles, interfaces, dependencies, and SLAs across all 9 microservices.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Showing {filteredServices.length} of {SYSTEM_SERVICES.length} Services
            </span>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3 border border-slate-200 rounded-md">
          {/* Layer Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {LAYERS.map((layer) => {
              const isSelected = selectedLayer === layer;
              return (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setSelectedLayer(layer)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {layer}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services or tech..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredServices.map((svc) => (
            <div
              key={svc.id}
              className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded">
                      {svc.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                      {svc.layer}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {svc.scaleType}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{svc.name}</h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {svc.primaryResponsibility}
                </p>

                <div className="mt-4 space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Technology Stack: </span>
                    <span className="text-slate-600 font-mono text-[11px]">{svc.techStack}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Interfaces: </span>
                    <span className="text-slate-600">{svc.interfaces.join(' · ')}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Dependencies: </span>
                    <span className="text-slate-500">{svc.dependencies.join(', ')}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>Target SLA</span>
                <span className="text-slate-700 font-semibold">{svc.sla}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: System Data Flows */}
      <section id="system-data-flows" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Workflow className="w-6 h-6 text-blue-700" />
            3. End-to-End System Data Flows & Tracing
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Step-by-step sequence traces with latency allocations, transport protocols, and error containment.
          </p>
        </div>

        {/* Flow Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {SYSTEM_DATA_FLOWS.map((flow) => {
            const isSelected = flow.id === activeFlowId;
            return (
              <button
                key={flow.id}
                type="button"
                onClick={() => setActiveFlowId(flow.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer text-left ${
                  isSelected
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>{flow.title}</div>
                <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  Initiator: {flow.initiator}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Flow Inspection Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-mono text-blue-700 font-semibold uppercase tracking-wider">
              Active Execution Trace
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">{activeFlow.title}</h3>
            <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">{activeFlow.description}</p>
          </div>

          {/* Stepper Timeline */}
          <div className="space-y-3">
            {activeFlow.steps.map((step) => (
              <div
                key={step.sequence}
                className="flex items-start gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-md hover:bg-white transition-colors"
              >
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center font-mono">
                    {step.sequence}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {step.from} → {step.to}
                      </span>
                      <span className="text-xs font-mono text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {step.protocol}
                      </span>
                    </div>
                    <span className="text-blue-700 font-semibold font-mono text-xs bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {step.latencyTarget}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Payload:</strong> {step.payload}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-mono">
                    <strong>Security Check:</strong> {step.securityCheck}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Deployment Architecture (Kubernetes, Terraform, Docker) */}
      <section id="deployment-architecture" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <HardDrive className="w-6 h-6 text-blue-700" />
            4. Deployment Architecture (Docker, Kubernetes & Terraform)
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Cloud-agnostic enterprise deployment patterns, Infrastructure as Code modules, and autoscaling policies.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {DEPLOYMENT_MODULES.map((mod) => {
            const isSelected = activeDeploymentTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveDeploymentTab(mod.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-t-md transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {mod.moduleName}
              </button>
            );
          })}
        </div>

        {/* Active Module Details */}
        {(() => {
          const mod = DEPLOYMENT_MODULES.find((m) => m.id === activeDeploymentTab) || DEPLOYMENT_MODULES[0];
          return (
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-mono uppercase text-blue-700 font-semibold">
                    Infra Tool: {mod.infraTool}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-0.5">{mod.moduleName}</h3>
                </div>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 font-semibold">
                  {mod.infraTool} Module
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5">
                  <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
                    Target Resource
                  </div>
                  <div className="text-slate-700 font-mono text-[11px] leading-relaxed">
                    {mod.targetResource}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5">
                  <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
                    HA Topology & Availability
                  </div>
                  <div className="text-slate-700 leading-relaxed">{mod.haTopology}</div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded text-xs space-y-1.5">
                  <div className="font-semibold text-slate-800 uppercase tracking-wider text-[11px]">
                    Autoscaling & Sizing Policy
                  </div>
                  <div className="text-slate-700 leading-relaxed">{mod.scalingPolicy}</div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      {/* SECTION 5: Security Zones & Isolation Matrix */}
      <section id="security-zones" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Lock className="w-6 h-6 text-blue-700" />
            5. Security Zones & Isolation Topology
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Strict network segmentation, ingress/egress firewalls, and microVM untrusted code boundaries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SECURITY_ZONES.map((zone) => (
            <div
              key={zone.id}
              className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-3">
                  <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                    {zone.name}
                  </span>
                  <span className="text-[11px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                    {zone.trustLevel}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Ingress Policy: </span>
                    <span className="text-slate-600 text-[11px]">{zone.ingressPolicy}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Egress Policy: </span>
                    <span className="text-slate-600 text-[11px]">{zone.egressPolicy}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Components: </span>
                    <span className="text-slate-600 font-mono text-[11px]">
                      {zone.components.join(', ')}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Isolation Controls:
                  </div>
                  <div className="space-y-1">
                    {zone.isolationControls.map((ctrl, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{ctrl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6 & 7: High Availability & Failure Recovery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SECTION 6: High Availability */}
        <section id="high-availability" className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-emerald-600" />
              6. High Availability Design (99.99%)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Multi-AZ redundancy, automatic health probes, and zero-downtime rolling upgrades.
            </p>
          </div>

          <div className="space-y-3">
            {HIGH_AVAILABILITY_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-md p-4 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900">{item.subsystem}</h3>
                  <div className="flex items-center gap-2 font-mono text-[10px] font-semibold">
                    <span className="text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                      RPO: {item.rpo}
                    </span>
                    <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                      RTO: {item.rto}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">HA Strategy: </span>
                  {item.haStrategy}
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">Failover: </span>
                  {item.failoverMechanism}
                </div>
                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                  <span>Validation: </span>
                  <span className="text-slate-700">{item.resilienceValidation}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7: Failure Recovery Strategy */}
        <section id="failure-recovery" className="space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              7. Failure Recovery Strategy & Runbooks
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Automated self-healing triggers, circuit breakers, and layer fallbacks.
            </p>
          </div>

          <div className="space-y-3">
            {FAILURE_RECOVERY_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-md p-4 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-900">{item.failureScenario}</h3>
                  <span className="text-[10px] font-mono text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-semibold">
                    {item.affectedLayer}
                  </span>
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">Signal: </span>
                  {item.detectionSignal}
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">Remediation: </span>
                  {item.automatedRemediation}
                </div>
                <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                  <span>Fallback State: </span>
                  <span className="text-slate-700">{item.fallbackState}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* SECTION 8: Observability Strategy */}
      <section id="observability" className="space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-700" />
            8. Observability & WORM Audit Strategy
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Distributed OpenTelemetry spans, RED metrics, cryptographic WORM compliance, and structured logging.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {OBSERVABILITY_PILLARS.map((pil) => (
            <div
              key={pil.pillar}
              className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-3">
                  <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {pil.pillar}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">{pil.retention}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{pil.technology}</h3>

                <div className="mt-4 space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Sampling / Scope: </span>
                    <span className="text-slate-600 text-[11px]">{pil.samplingOrGranularity}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Alert Threshold: </span>
                    <span className="text-rose-700 font-mono text-[11px] font-semibold">{pil.alertingThresholds}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 font-mono">
                Retention: <span className="text-slate-700">{pil.retention}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
