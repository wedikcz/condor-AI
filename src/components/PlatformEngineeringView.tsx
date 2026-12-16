import { useState, useEffect } from 'react';
import {
  Boxes,
  Check,
  Cpu,
  Download,
  Flame,
  GitBranch,
  Layers,
  Lock,
  RefreshCw,
  Server,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Globe,
  Gauge,
  Zap,
} from 'lucide-react';
import {
  CI_CD_STAGES,
  DISASTER_RECOVERY_TIERS,
  DOCKER_SERVICES,
  K8S_WORKLOADS,
  OBSERVABILITY_STACK,
  PLATFORM_ARCH_META,
  SECURITY_CONTROLS,
  TERRAFORM_MODULES,
} from '../data/platformArchData';
import { AdaptiveGrpcMiddlewarePanel } from './AdaptiveGrpcMiddlewarePanel';
import { RepositoryBlueprintView } from './RepositoryBlueprintView';

type PlatformTab = 'platform-sre' | 'repo-blueprint' | 'adaptive-grpc' | 'slo-ip-dashboard';

interface PlatformEngineeringViewProps {
  onOpenExportModal?: () => void;
}

const PLATFORM_TABS: Array<{ id: PlatformTab; label: string }> = [
  { id: 'platform-sre', label: '01. Platform Architecture & SRE' },
  { id: 'repo-blueprint', label: '02. Production Monorepo Blueprint' },
  { id: 'adaptive-grpc', label: '03. Adaptive gRPC Middleware Engine' },
  { id: 'slo-ip-dashboard', label: '04. Enterprise SLO, KPI & IP Monitoring' },
];

export function PlatformEngineeringView({ onOpenExportModal }: PlatformEngineeringViewProps) {
  const [activeTab, setActiveTab] = useState<PlatformTab>('platform-sre');
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedSnippet(key);
    window.setTimeout(() => setCopiedSnippet(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Platform & SRE Header */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span className="text-blue-700 dark:text-blue-400 font-semibold">
                Platform Engineering Lead &amp; Principal Systems Architecture
              </span>
              <span aria-hidden="true">·</span>
              <span>Docker · Kubernetes · Terraform · CI/CD · Prometheus · Loki · Otel · gRPC</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {PLATFORM_ARCH_META.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {PLATFORM_ARCH_META.subtitle}
            </p>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{PLATFORM_ARCH_META.stack}</p>
          </div>

          {onOpenExportModal && (
            <button
              type="button"
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Dossier (PDF / JSON / .md)</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Containers &amp; Mesh</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              Distroless + Cilium eBPF
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Non-root UID 65532 · mTLS L7</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">IaC &amp; Supply Chain</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              Terraform + Cosign
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Multi-AZ EKS/GKE · Trivy Gate</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Observability &amp; DR</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 dark:text-blue-400 mt-1">
              Prom/Loki/Otel · RPO &lt; 1m
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Patroni Cross-Region Failover</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Distributed gRPC</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              Adaptive Middleware
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Dynamic Shedding &amp; Circuit Breaker</div>
          </div>
        </div>
      </header>

      {/* Section Switcher Tabs */}
      <nav
        aria-label="Platform and repository sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
      >
        {PLATFORM_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: Platform Architecture & SRE */}
      {activeTab === 'platform-sre' && (
        <div className="space-y-8">
          {/* 1. Docker Multi-Stage Architecture */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <Boxes className="w-4 h-4" aria-hidden="true" />
                <span>Container Hardening &amp; Buildx</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                01. Docker Architecture &amp; Multi-Stage Hardening
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Minimal attack surface with Distroless and Alpine runtime images, non-root users,
                layer caching, and zero shell or package manager in production.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {DOCKER_SERVICES.map((d) => (
                <article
                  key={d.service}
                  className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {d.service}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      User: {d.runtimeUser}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-mono break-all">
                    Base: {d.baseImage}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-semibold">Stages: </span>
                    {d.multiStageStages.join(' → ')}
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700 dark:text-slate-300">
                    {d.securityControls.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Cache: {d.cachingStrategy}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(d.service, d.dockerfileSnippet)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                    >
                      {copiedSnippet === d.service ? 'Copied' : 'Copy Dockerfile'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 2. Kubernetes Workloads & Cilium NetworkPolicies */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <Server className="w-4 h-4" aria-hidden="true" />
                <span>Kubernetes Topology &amp; Cilium eBPF</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                02. Kubernetes Architecture, Pod Disruption Budgets &amp; L7 Isolation
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Multi-AZ active deployments, StatefulSets with KEDA autoscaling, Ingress-NGINX with
                gRPC HTTP/2 routing, and default-deny Cilium L7 NetworkPolicies.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {K8S_WORKLOADS.map((k) => (
                <article
                  key={k.name}
                  className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {k.name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {k.kind} ({k.namespace})
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-semibold">Scale: </span>
                    {k.replicasOrScale}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold">HA / PDB: </span>
                    {k.haAndPdb}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Limits: CPU {k.resourceLimits.cpu} · Mem {k.resourceLimits.memory}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(k.name, k.manifestSnippet)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                    >
                      {copiedSnippet === k.name ? 'Copied' : 'Copy K8s Manifest'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 3. Terraform Architecture */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <Layers className="w-4 h-4" aria-hidden="true" />
                <span>Multi-Cloud Infrastructure as Code</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                03. Terraform Architecture &amp; KMS Envelope Encryption
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Declarative modular topology for VPCs, managed Kubernetes (EKS/GKE), Aurora / Cloud
                SQL PostgreSQL with pgvector, and customer-managed KMS keys.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {TERRAFORM_MODULES.map((tf) => (
                <article
                  key={tf.moduleName}
                  className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {tf.moduleName}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {tf.cloudProvider}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{tf.purpose}</p>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Backend: {tf.stateBackend}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(tf.moduleName, tf.tfCodeSnippet)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                    >
                      {copiedSnippet === tf.moduleName ? 'Copied' : 'Copy HCL'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 4. CI/CD & Supply Chain Security */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <GitBranch className="w-4 h-4" aria-hidden="true" />
                <span>GitHub Actions &amp; Cosign Attestation</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                04. GitHub Actions CI/CD Pipeline &amp; Canary Gates
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Five hermetic stages: linting, integration testing with Testcontainers, multi-arch
                Buildx, Trivy vulnerability scanning, and Argo Rollouts canary promotions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {CI_CD_STAGES.map((ci) => (
                <div
                  key={ci.stage}
                  className="p-3.5 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-2"
                >
                  <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">{ci.stage}</div>
                  <div className="text-[11px] font-mono text-blue-700 dark:text-blue-400">{ci.tooling}</div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">Artifact: </span>
                    {ci.artifactProduced}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700">
                    Gate: {ci.enforcedGates.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Observability Stack: Prometheus, Loki, OpenTelemetry & Grafana */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <Cpu className="w-4 h-4" aria-hidden="true" />
                <span>Full-Stack Observability</span>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                05. Prometheus, Loki, OpenTelemetry &amp; Grafana Telemetry
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Integrated metrics, structured JSON logs with tenant IDs, and end-to-end W3C
                distributed tracing with OpenTelemetry and Tempo.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {OBSERVABILITY_STACK.map((obs) => (
                <article
                  key={obs.pillar}
                  className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
                    <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                      {obs.pillar}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {obs.queryLanguage}
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-semibold">Technology: </span>
                    {obs.technology}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">{obs.dataIngest}</div>
                  <div className="text-xs font-mono text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-2.5 border border-slate-200 dark:border-slate-700 rounded overflow-x-auto">
                    {obs.alertingOrSLO}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(obs.pillar, obs.sampleConfig)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 cursor-pointer"
                    >
                      {copiedSnippet === obs.pillar ? 'Copied' : 'Copy Telemetry Config'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 6. Disaster Recovery & Security Hardening */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>BCDR Playbooks</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                06. Disaster Recovery &amp; RTO/RPO SLAs
              </h2>
              <div className="space-y-3">
                {DISASTER_RECOVERY_TIERS.map((dr) => (
                  <div
                    key={dr.component}
                    className="p-3.5 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {dr.component}
                      </span>
                      <span className="text-[11px] font-mono text-blue-700 dark:text-blue-400">
                        RPO: {dr.rpo} · RTO: {dr.rto}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{dr.replicationMechanism}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-700 rounded">
                      Playbook: {dr.failoverPlaybook}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Zero-Trust Security Controls</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                07. Security Hardening &amp; CIS Compliance
              </h2>
              <div className="space-y-3">
                {SECURITY_CONTROLS.map((sec) => (
                  <div
                    key={sec.domain}
                    className="p-3.5 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {sec.domain}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {sec.standardOrFramework}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{sec.controlMeasure}</p>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
                      Tool: {sec.implementationTool} · Evidence: {sec.auditEvidence}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 8. Production Deployment Runbook */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>SRE Operational Runbook</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              08. Production Deployment Guide &amp; Zero-Downtime Rollout Checklist
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">1. Pre-Flight Verification</div>
                <p className="text-slate-600 dark:text-slate-300">
                  Verify Terraform state lock, KMS key status, database connection pool headroom,
                  and Alembic dry-run SQL.
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">2. Database Migration</div>
                <p className="text-slate-600 dark:text-slate-300">
                  Execute backward-compatible schema migration (additive columns only) via
                  Kubernetes Job.
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">3. Canary Promotion (5%)</div>
                <p className="text-slate-600 dark:text-slate-300">
                  Argo Rollouts routes 5% production traffic to new revision; evaluate P99 latency
                  and HTTP 5xx error rate for 10m.
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">4. Full Cutover &amp; Drain</div>
                <p className="text-slate-600 dark:text-slate-300">
                  Promote to 100%; old pods receive SIGTERM and gracefully drain active SSE and
                  gRPC streams over 30s.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Production Monorepo Blueprint */}
      {activeTab === 'repo-blueprint' && <RepositoryBlueprintView />}

      {/* TAB 3: Adaptive gRPC Middleware Engine */}
      {activeTab === 'adaptive-grpc' && <AdaptiveGrpcMiddlewarePanel />}

      {/* TAB 4: Enterprise SLO, KPI & IP Monitoring Dashboard */}
      {activeTab === 'slo-ip-dashboard' && (
        <div className="space-y-8">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-blue-700 dark:text-blue-400">
                  <Activity className="w-4 h-4 animate-pulse" aria-hidden="true" />
                  <span>Real-Time Enterprise SRE &amp; Threat Intelligence Hub</span>
                </div>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  Enterprise SLO, KPI &amp; IP Threat Monitoring Dashboard
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Live telemetry tracking service level objectives, error budget burn rates, Redis token throughput, and Cilium L7 IP threat protection.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  All Systems Operational (99.998%)
                </span>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>Global Uptime SLA</span>
                  <Gauge className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  99.998%
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                  <span>+0.003% vs 30d target</span>
                </div>
              </div>

              <div className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>P99 Latency (gRPC / API)</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  68ms / 142ms
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                  Target threshold &lt; 250ms
                </div>
              </div>

              <div className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>Redis Token Throughput</span>
                  <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  182.4K / s
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  0 dropped requests (Sliding Window)
                </div>
              </div>

              <div className="p-4 bg-[#fbfbfc] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>WAF IP Threat Mitigations</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  1,420
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                  Blocked in past 24 hours
                </div>
              </div>
            </div>

            {/* SLO Objectives Table */}
            <div className="space-y-3 pt-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Service Level Objectives (SLO) &amp; Error Budget Status
              </h3>
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700 font-mono">
                      <th className="p-3">Service &amp; Component</th>
                      <th className="p-3">SLO Target</th>
                      <th className="p-3">Current Performance</th>
                      <th className="p-3">Error Budget Remaining</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200 font-mono">
                    <tr>
                      <td className="p-3 font-semibold">condor-api (FastAPI REST &amp; SSE)</td>
                      <td className="p-3">99.95% Availability</td>
                      <td className="p-3 text-emerald-600 dark:text-emerald-400">99.991%</td>
                      <td className="p-3">82.4% ($3.2M budget)</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">Healthy</span></td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">condor-grpc (Distributed Agent Kernel)</td>
                      <td className="p-3">P99 &lt; 200ms</td>
                      <td className="p-3 text-emerald-600 dark:text-emerald-400">68ms P99</td>
                      <td className="p-3">94.1%</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">Optimal</span></td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">PostgreSQL 16 pgvector (Aurora Cluster)</td>
                      <td className="p-3">RPO &lt; 1m, RTO &lt; 10m</td>
                      <td className="p-3 text-emerald-600 dark:text-emerald-400">RPO 14s / RTO 4m</td>
                      <td className="p-3">91.0%</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">Replicating</span></td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">Redis HA Cluster (Token Rate Limiter)</td>
                      <td className="p-3">99.99% Availability</td>
                      <td className="p-3 text-emerald-600 dark:text-emerald-400">100.0%</td>
                      <td className="p-3">100%</td>
                      <td className="p-3"><span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">Healthy</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* IP Security & Threat Protection Logs */}
            <div className="space-y-3 pt-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Cilium eBPF &amp; Cloud Armor IP Threat Protection Logs
              </h3>
              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                      <th className="p-3">Timestamp (UTC)</th>
                      <th className="p-3">Source IP &amp; Geo</th>
                      <th className="p-3">Threat Signature</th>
                      <th className="p-3">Target Endpoint</th>
                      <th className="p-3">Action Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    <tr>
                      <td className="p-3">2026-12-16 13:48:21</td>
                      <td className="p-3">185.220.101.4 (TOR Exit)</td>
                      <td className="p-3 text-amber-600 dark:text-amber-400">SQL Injection / Union Probe</td>
                      <td className="p-3">/api/v1/projects/query</td>
                      <td className="p-3"><span className="text-red-600 dark:text-red-400 font-semibold">Blocked (403 WAF)</span></td>
                    </tr>
                    <tr>
                      <td className="p-3">2026-12-16 13:42:05</td>
                      <td className="p-3">45.154.255.88 (RU Data Center)</td>
                      <td className="p-3 text-amber-600 dark:text-amber-400">Credential Stuffing (Rate Limit Exceeded)</td>
                      <td className="p-3">/api/v1/auth/login</td>
                      <td className="p-3"><span className="text-amber-600 dark:text-amber-400 font-semibold">Throttled (429)</span></td>
                    </tr>
                    <tr>
                      <td className="p-3">2026-12-16 13:31:10</td>
                      <td className="p-3">198.51.100.24 (US Proxy)</td>
                      <td className="p-3 text-amber-600 dark:text-amber-400">Malformed Protobuf Payload</td>
                      <td className="p-3">/condor.v1.AgentService/Stream</td>
                      <td className="p-3"><span className="text-red-600 dark:text-red-400 font-semibold">Dropped (gRPC Rst)</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
