import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  FileText,
  FolderGit2,
  KeyRound,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { UX_INTERFACE_SPECS } from '../data/frontendArchData';
import type { UxInterfaceId } from '../data/frontendArchTypes';

const INTERFACE_ICONS: Record<UxInterfaceId, typeof MessageSquare> = {
  chat: MessageSquare,
  research: Search,
  projects: FolderGit2,
  vault: FileText,
  admin: ShieldCheck,
};

const RESEARCH_CLAIMS_PREVIEW = [
  {
    id: 'C1',
    claim: 'PostgreSQL RLS policies enforce tenant isolation prior to pgvector HNSW similarity ranking.',
    verdict: 'Verified Primary',
    trustScore: 0.94,
    nliConfidence: 0.97,
    sourceDoc: 'condor-db-security-spec-v3.pdf · p.14',
    supportingExcerpt:
      'SET LOCAL app.tenant_id binds before HNSW index scan executes, preventing cross-tenant row leakage.',
    contradictionNote: '0 conflicting sources detected across 4 authoritative specs.',
  },
  {
    id: 'C2',
    claim: 'Redis sliding-window Lua script executes atomically in < 0.8ms P99 under 4,000 req/s burst.',
    verdict: 'Contradiction Resolved',
    trustScore: 0.81,
    nliConfidence: 0.89,
    sourceDoc: 'k8s-redis-benchmark-2026.md · sec 4.2',
    supportingExcerpt:
      'Single-roundtrip EVALSHA ZREMRANGEBYSCORE + ZADD benchmarked 0.74ms P99 across 3-shard cluster.',
    contradictionNote: 'Resolved discrepancy vs. legacy 2024 multi-command pipeline doc (2.9ms).',
  },
  {
    id: 'C3',
    claim: 'Unverified external blog claims Firecracker boots in 15ms without pre-warmed snapshots.',
    verdict: 'Quarantined',
    trustScore: 0.24,
    nliConfidence: 0.92,
    sourceDoc: 'untrusted-forum-mirror.example · blocked',
    supportingExcerpt:
      'Claim contradicts official Firecracker microVM benchmark (125ms cold boot; 15ms only from snapshot restore).',
    contradictionNote: 'Source domain quarantined by NLI contradiction + authority score < 0.35.',
  },
];

const VAULT_DOCS_PREVIEW = [
  {
    id: 'doc-101',
    title: 'Zero-Trust Agent Capability Tokens v4',
    type: 'Security Spec',
    clearance: 'Restricted',
    chunks: 42,
    validFrom: '2026-01-12',
    validTo: 'Current',
    superseded: false,
    excerpt:
      'Short-lived Ed25519 capability tokens expire in 60s and bind strictly to project_id + tool_signature.',
  },
  {
    id: 'doc-102',
    title: 'Multi-Region PgBouncer Pool Topology',
    type: 'Runbook',
    clearance: 'Confidential',
    chunks: 28,
    validFrom: '2026-02-03',
    validTo: 'Current',
    superseded: false,
    excerpt:
      'Transaction pooling limits active connections to 40 per FastAPI pod while preserving SET LOCAL session variables.',
  },
  {
    id: 'doc-088',
    title: 'Legacy Token Bucket Rate Limiter (v1)',
    type: 'Architecture',
    clearance: 'Confidential',
    chunks: 19,
    validFrom: '2025-04-01',
    validTo: '2026-01-11',
    superseded: true,
    excerpt:
      'Superseded by Redis Sorted-Set sliding-window Lua atomic reservation for prompt + completion token caps.',
  },
];

export function UxInterfaceShowcase() {
  const [selectedId, setSelectedId] = useState<UxInterfaceId>('chat');

  // Chat workbench preview state
  const [chatPreviewState, setChatPreviewState] = useState<'active' | 'empty' | 'error'>('active');
  const [citationDrawerOpen, setCitationDrawerOpen] = useState(true);
  const [activeCitationKey, setActiveCitationKey] = useState<'C1' | 'C2'>('C1');

  // Research workbench preview state
  const [selectedClaimId, setSelectedClaimId] = useState('C1');

  // Projects workbench preview state
  const [projectTab, setProjectTab] = useState<'runs' | 'repos' | 'memory' | 'budget'>('runs');
  const [hitlDecision, setHitlDecision] = useState<'pending' | 'approved' | 'rejected'>('pending');

  // Vault workbench preview state
  const [vaultQuery, setVaultQuery] = useState('');
  const [vaultClearance, setVaultClearance] = useState<'All' | 'Confidential' | 'Restricted'>('All');
  const [showHistorical, setShowHistorical] = useState(true);
  const [selectedVaultDocId, setSelectedVaultDocId] = useState('doc-101');

  // Admin workbench preview state
  const [adminSection, setAdminSection] = useState<'rbac' | 'quotas' | 'audit'>('quotas');
  const [tokenQuotaLimit, setTokenQuotaLimit] = useState(180000);
  const [savedTokenQuota, setSavedTokenQuota] = useState(180000);
  const [ssoEnforced, setSsoEnforced] = useState(true);

  const activeSpec =
    UX_INTERFACE_SPECS.find((item) => item.id === selectedId) ?? UX_INTERFACE_SPECS[0];

  const selectedClaim =
    RESEARCH_CLAIMS_PREVIEW.find((c) => c.id === selectedClaimId) ?? RESEARCH_CLAIMS_PREVIEW[0];

  const filteredVaultDocs = VAULT_DOCS_PREVIEW.filter((doc) => {
    if (!showHistorical && doc.superseded) return false;
    if (vaultClearance !== 'All' && doc.clearance !== vaultClearance) return false;
    if (vaultQuery.trim().length > 0) {
      const hay = `${doc.title} ${doc.type} ${doc.clearance} ${doc.excerpt}`.toLowerCase();
      return hay.includes(vaultQuery.trim().toLowerCase());
    }
    return true;
  });

  const activeVaultDoc =
    filteredVaultDocs.find((d) => d.id === selectedVaultDocId) ??
    filteredVaultDocs[0] ??
    VAULT_DOCS_PREVIEW[0];

  const quotaDirty = tokenQuotaLimit !== savedTokenQuota;

  return (
    <div className="space-y-6">
      {/* 5-Interface Selector */}
      <div
        role="tablist"
        aria-label="Core UX surfaces"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
      >
        {UX_INTERFACE_SPECS.map((spec) => {
          const Icon = INTERFACE_ICONS[spec.id];
          const isSelected = spec.id === selectedId;
          return (
            <button
              key={spec.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(spec.id)}
              className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold truncate">{spec.name}</span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-300' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
              </div>
              <div
                className={`text-[11px] font-mono mt-1 truncate ${
                  isSelected ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {spec.route}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split: UX Engineering Spec + Interactive Live Wireframe */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: World-Class UX Specification */}
        <section className="xl:col-span-5 min-w-0 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-5">
          <div className="space-y-2 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-blue-700 font-semibold">{activeSpec.route}</span>
              <span className="text-slate-500">{activeSpec.primaryPersona}</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900">{activeSpec.name}</h2>
            <p className="text-xs font-mono text-slate-700">{activeSpec.northStarMetric}</p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Layout Topology
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeSpec.layoutTopology}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Shadcn/ui Primitives
            </h3>
            <div className="text-xs font-mono text-slate-800 bg-[#fbfbfc] border border-slate-200 rounded-md px-3 py-2">
              {activeSpec.shadcnPrimitives.join(' · ')}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Four Required Interaction States
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono font-semibold text-slate-900">
                  01. Empty State
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeSpec.interactionStates.empty}
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono font-semibold text-slate-900">
                  02. Loading / Skeleton
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeSpec.interactionStates.loading}
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono font-semibold text-blue-700">
                  03. Active / Streaming
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeSpec.interactionStates.activeOrStreaming}
                </p>
              </div>
              <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-mono font-semibold text-rose-800">
                  04. Error &amp; Recovery
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeSpec.interactionStates.errorAndRecovery}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Keyboard Shortcuts
              </h3>
              <ul className="space-y-1.5 text-xs">
                {activeSpec.keyboardShortcuts.map((sc) => (
                  <li key={sc.keys} className="flex items-start justify-between gap-2">
                    <kbd className="px-1.5 py-0.5 font-mono text-[11px] bg-slate-100 border border-slate-300 rounded text-slate-800 whitespace-nowrap shrink-0">
                      {sc.keys}
                    </kbd>
                    <span className="text-slate-600 text-right">{sc.action}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Component Tree
              </h3>
              <ol className="space-y-1 text-xs font-mono text-slate-700">
                {activeSpec.componentHierarchy.map((node, idx) => (
                  <li key={node} className="break-words">
                    <span className="text-slate-400 mr-1.5">{idx + 1}.</span>
                    {node}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Non-Negotiable UX Rules
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
              {activeSpec.uxPrinciples.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right: Interactive Live UX Workbench Preview */}
        <section className="xl:col-span-7 min-w-0 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-[#fbfbfc] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-700">
              <span className="font-semibold text-slate-900">Interactive UX Blueprint</span>
              <span aria-hidden="true">·</span>
              <span>{activeSpec.route}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              Simulated Next.js + Shadcn/ui Surface
            </span>
          </div>

          {/* 1. CHAT INTERFACE WORKBENCH */}
          {selectedId === 'chat' && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setChatPreviewState('active')}
                    className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                      chatPreviewState === 'active'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Active + Citations
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatPreviewState('empty')}
                    className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                      chatPreviewState === 'empty'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Empty State
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatPreviewState('error')}
                    className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                      chatPreviewState === 'error'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Fallback / Error
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCitationDrawerOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-[#fbfbfc] hover:bg-slate-100 border border-slate-200 rounded cursor-pointer"
                >
                  {citationDrawerOpen ? (
                    <>
                      <PanelRightClose className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hide Inspector</span>
                    </>
                  ) : (
                    <>
                      <PanelRightOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open Inspector</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div
                  className={`${
                    citationDrawerOpen ? 'md:col-span-7' : 'md:col-span-12'
                  } border border-slate-200 rounded-md p-4 bg-[#fbfbfc] space-y-3 min-h-[300px] flex flex-col justify-between`}
                >
                  {chatPreviewState === 'empty' ? (
                    <div className="my-auto text-center space-y-3 py-8">
                      <div className="text-sm font-semibold text-slate-900">
                        Start a grounded engineering thread
                      </div>
                      <p className="text-xs text-slate-600 max-w-md mx-auto">
                        Type <kbd className="px-1 border border-slate-300 rounded font-mono">@</kbd>{' '}
                        to bind Knowledge Vault specifications or project run IDs directly into context.
                      </p>
                      <div className="grid grid-cols-1 gap-2 max-w-sm mx-auto text-left">
                        <div className="p-2.5 bg-white border border-slate-200 rounded text-xs text-slate-700">
                          Audit PostgreSQL RLS policy coverage against SOC2 requirements
                        </div>
                        <div className="p-2.5 bg-white border border-slate-200 rounded text-xs text-slate-700">
                          Compare Celery priority queue P99 latency vs. Kafka burst buffer
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 bg-white border border-slate-200 rounded text-xs text-slate-800">
                        <div className="font-mono text-[11px] text-slate-500 mb-1">
                          Principal Architect · @vault/rls-spec
                        </div>
                        How does the BFF propagate AbortSignal down to PostgreSQL and Gemini streams?
                      </div>

                      {chatPreviewState === 'error' && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-950 flex items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="font-semibold">
                              Primary provider timed out (429) — Switched to Backup Model
                            </div>
                            <div>
                              Fallback active: gemini-2.5-flash · Partial tokens preserved safely.
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setChatPreviewState('active')}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-amber-300 rounded text-amber-900 shrink-0 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" aria-hidden="true" />
                            Retry Primary
                          </button>
                        </div>
                      )}

                      <div className="p-3.5 bg-white border border-slate-200 rounded text-xs text-slate-800 space-y-2 leading-relaxed">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                          <span>Condor Assistant · gemini-3.5-flash-lite</span>
                          <span>TTFT 240ms</span>
                        </div>
                        <p>
                          Next.js BFF forwards the client{' '}
                          <code className="font-mono text-blue-700">AbortSignal</code> to FastAPI,
                          which cancels the upstream async generator immediately{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCitationKey('C1');
                              setCitationDrawerOpen(true);
                            }}
                            className="font-mono text-blue-700 underline underline-offset-2 cursor-pointer"
                          >
                            [C1]
                          </button>{' '}
                          and commits partial tokens as{' '}
                          <code className="font-mono">status=&quot;aborted&quot;</code> inside an
                          RLS-scoped transaction{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveCitationKey('C2');
                              setCitationDrawerOpen(true);
                            }}
                            className="font-mono text-blue-700 underline underline-offset-2 cursor-pointer"
                          >
                            [C2]
                          </button>
                          .
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-slate-500">
                      Cmd+Enter Send · Esc Abort · @ Vault
                    </span>
                    <span className="font-mono text-[11px] text-slate-700">Draft synced</span>
                  </div>
                </div>

                {citationDrawerOpen && (
                  <aside className="md:col-span-5 border border-slate-200 rounded-md p-4 bg-white space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="text-xs font-semibold text-slate-900">
                        Citation Inspector ({activeCitationKey})
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-blue-700">
                        NLI {activeCitationKey === 'C1' ? '0.96' : '0.92'}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-slate-700">
                      {activeCitationKey === 'C1'
                        ? 'src/server/geminiProvider.ts · lines 42-68'
                        : 'db/migrations/004_rls_turns.sql · lines 18-34'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed bg-[#fbfbfc] p-3 border border-slate-200 rounded">
                      {activeCitationKey === 'C1'
                        ? 'Racing ai.interactions.create against AbortSignal abort listener guarantees sub-15ms cancellation even before the first token chunk arrives.'
                        : 'Aborted assistant outputs persist with is_partial=true and citation provenance preserved inside the tenant transaction.'}
                    </p>
                  </aside>
                )}
              </div>
            </div>
          )}

          {/* 2. DEEP RESEARCH INTERFACE WORKBENCH */}
          {selectedId === 'research' && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 text-center">
                {['Query', 'Crawl', 'Filter', 'Rerank', 'NLI Check', 'Score', 'Brief'].map(
                  (stage, i) => (
                    <div
                      key={stage}
                      className={`py-1.5 px-1 rounded border text-[11px] font-mono ${
                        i <= 5
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-[#fbfbfc] text-slate-600 border-slate-200'
                      }`}
                    >
                      {i + 1}. {stage}
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Click a synthesized claim to inspect NLI &amp; Trust math:
                  </div>
                  {RESEARCH_CLAIMS_PREVIEW.map((item) => {
                    const active = item.id === selectedClaim.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedClaimId(item.id)}
                        className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer space-y-1.5 ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-[#fbfbfc] text-slate-800 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className={active ? 'text-blue-300' : 'text-blue-700'}>
                            {item.id} · {item.verdict}
                          </span>
                          <span className="tabular-nums">Trust {item.trustScore.toFixed(2)}</span>
                        </div>
                        <p className="text-xs leading-relaxed">{item.claim}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="md:col-span-5 border border-slate-200 rounded-md p-4 bg-[#fbfbfc] space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-semibold text-slate-900">
                      Evidence Pane · {selectedClaim.id}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-700">
                      NLI {selectedClaim.nliConfidence.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-blue-700 break-words">
                    {selectedClaim.sourceDoc}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 border border-slate-200 rounded">
                    {selectedClaim.supportingExcerpt}
                  </p>
                  <div className="text-xs text-slate-600">{selectedClaim.contradictionNote}</div>
                </div>
              </div>
            </div>
          )}

          {/* 3. PROJECTS INTERFACE WORKBENCH */}
          {selectedId === 'projects' && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    Project: condor-core-infra · FinOps Budget 68.4%
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">
                    4-Tab Project Workbench + Zero-Trust HITL Gate
                  </div>
                </div>
                <div className="font-mono text-xs tabular-nums text-slate-800">
                  1,231,200 / 1,800,000 tokens
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'runs', label: '1. Active Runs' },
                    { id: 'repos', label: '2. Repositories' },
                    { id: 'memory', label: '3. Scoped Memory' },
                    { id: 'budget', label: '4. Token Budget' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProjectTab(t.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                      projectTab === t.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-700 border-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Interactive HITL Approval Gate Banner */}
              <div
                className={`p-4 rounded-md border space-y-3 ${
                  hitlDecision === 'pending'
                    ? 'bg-amber-50 border-amber-200'
                    : hitlDecision === 'approved'
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <KeyRound className="w-4 h-4 text-slate-700" aria-hidden="true" />
                    <span>
                      HITL Gate · Checkpoint <code className="font-mono">ckpt_9f2a</code> · Risk
                      Tier HIGH (60s Capability TTL)
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-800">
                    Status:{' '}
                    {hitlDecision === 'pending'
                      ? 'PAUSED_FOR_APPROVAL'
                      : hitlDecision === 'approved'
                      ? 'CAPABILITY_ISSUED (RESUMED)'
                      : 'REJECTED_RECOVERING'}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-700 bg-white/80 p-2.5 border border-slate-200 rounded">
                  Tool: apply_postgres_migration(file=&quot;007_add_tenant_rls_audit.sql&quot;,
                  dry_run=false)
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHitlDecision('approved')}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded cursor-pointer"
                  >
                    Approve (Issue 60s Token)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHitlDecision('rejected')}
                    className="px-3 py-1.5 text-xs font-medium text-rose-900 bg-white border border-rose-300 hover:bg-rose-100 rounded cursor-pointer"
                  >
                    Reject &amp; Rewind
                  </button>
                  {hitlDecision !== 'pending' && (
                    <button
                      type="button"
                      onClick={() => setHitlDecision('pending')}
                      className="px-2.5 py-1.5 text-xs font-mono text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      Reset Gate
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3.5 bg-[#fbfbfc] border border-slate-200 rounded-md text-xs text-slate-700">
                {projectTab === 'runs' &&
                  'LangGraph Node Trace: planner_node (completed 420ms) -> security_audit_node (completed 310ms) -> hitl_gate (awaiting operator signature).'}
                {projectTab === 'repos' &&
                  'Connected Repositories: github.com/condor-ai/nexus-core (main · indexed 14,200 symbols) · github.com/condor-ai/infra-tf (synced 4m ago).'}
                {projectTab === 'memory' &&
                  'Project Episodic Memory: 128 verified architecture decisions, 19 tool failure patterns pruned via 30-day utility decay.'}
                {projectTab === 'budget' &&
                  'FinOps Allocation: Soft warning emitted at 80% (1,440,000 tokens); Redis hard throttle enforced at 100%.'}
              </div>
            </div>
          )}

          {/* 4. KNOWLEDGE VAULT INTERFACE WORKBENCH */}
          {selectedId === 'vault' && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="vault-preview-search" className="sr-only">
                    Search Knowledge Vault documents
                  </label>
                  <input
                    id="vault-preview-search"
                    type="text"
                    value={vaultQuery}
                    onChange={(e) => setVaultQuery(e.target.value)}
                    placeholder="Hybrid pgvector + BM25 search..."
                    className="w-full px-3 py-1.5 text-xs bg-[#fbfbfc] border border-slate-300 rounded focus-visible:outline-2 focus-visible:outline-blue-700"
                  />
                </div>
                <select
                  aria-label="Filter clearance tier"
                  value={vaultClearance}
                  onChange={(e) =>
                    setVaultClearance(e.target.value as 'All' | 'Confidential' | 'Restricted')
                  }
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                >
                  <option value="All">All Clearances</option>
                  <option value="Confidential">Confidential</option>
                  <option value="Restricted">Restricted</option>
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showHistorical}
                    onChange={(e) => setShowHistorical(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Historical Versions</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-7 overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#fbfbfc] border-b border-slate-200 text-slate-600">
                        <th className="py-2 px-3">Document</th>
                        <th className="py-2 px-3">Clearance</th>
                        <th className="py-2 px-3 text-right">Chunks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredVaultDocs.map((doc) => {
                        const isActive = doc.id === activeVaultDoc.id;
                        return (
                          <tr
                            key={doc.id}
                            onClick={() => setSelectedVaultDocId(doc.id)}
                            className={`cursor-pointer ${
                              isActive ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2.5 px-3">
                              <div className="font-medium">{doc.title}</div>
                              <div
                                className={`text-[11px] font-mono ${
                                  isActive ? 'text-slate-300' : 'text-slate-500'
                                }`}
                              >
                                {doc.type} · {doc.superseded ? 'Superseded' : 'Active'}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                              {doc.clearance}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-right">
                              {doc.chunks}
                            </td>
                          </tr>
                        );
                      })}
                      {filteredVaultDocs.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-6 px-3 text-center text-slate-500">
                            No Vault documents match current query or clearance filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="md:col-span-5 border border-slate-200 rounded-md p-4 bg-[#fbfbfc] space-y-2.5">
                  <div className="text-xs font-semibold text-slate-900">
                    {activeVaultDoc.title}
                  </div>
                  <div className="text-[11px] font-mono text-blue-700">
                    Clearance: {activeVaultDoc.clearance} · Valid {activeVaultDoc.validFrom} to{' '}
                    {activeVaultDoc.validTo}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 border border-slate-200 rounded">
                    {activeVaultDoc.excerpt}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 5. ADMIN CONSOLE INTERFACE WORKBENCH */}
          {selectedId === 'admin' && (
            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
                {(
                  [
                    { id: 'quotas', label: 'Redis Token Quotas' },
                    { id: 'rbac', label: 'RBAC & SSO Guard' },
                    { id: 'audit', label: 'Forensic Audit Ledger' },
                  ] as const
                ).map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setAdminSection(sec.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                      adminSection === sec.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-[#fbfbfc] text-slate-700 border-slate-200'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>

              {adminSection === 'quotas' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded space-y-1.5">
                      <label
                        htmlFor="admin-token-cap"
                        className="block text-xs font-medium text-slate-800"
                      >
                        Sliding-Window Token Ceiling (60s / Org)
                      </label>
                      <input
                        id="admin-token-cap"
                        type="number"
                        step={10000}
                        min={20000}
                        max={1000000}
                        value={tokenQuotaLimit}
                        onChange={(e) =>
                          setTokenQuotaLimit(Math.max(20000, Number(e.target.value) || 20000))
                        }
                        className="w-full px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded"
                      />
                    </div>
                    <div className="p-3 bg-[#fbfbfc] border border-slate-200 rounded space-y-1">
                      <div className="text-xs font-medium text-slate-800">Active Policy State</div>
                      <div className="text-sm font-mono tabular-nums font-semibold text-slate-900">
                        {savedTokenQuota.toLocaleString()} tokens / 60s
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        Synced to Redis ZSET lua script
                      </div>
                    </div>
                  </div>

                  {quotaDirty && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 text-amber-950 font-medium">
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="font-mono tabular-nums">
                          Pending diff: {savedTokenQuota.toLocaleString()} →{' '}
                          {tokenQuotaLimit.toLocaleString()} tokens/60s
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSavedTokenQuota(tokenQuotaLimit)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Confirm Policy Save
                      </button>
                    </div>
                  )}
                </div>
              )}

              {adminSection === 'rbac' && (
                <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-slate-900">
                        Mandatory Enterprise OIDC / SAML SSO
                      </div>
                      <div className="text-slate-600">
                        Blocks password fallback and binds JWT tenant_id to PostgreSQL RLS.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSsoEnforced((prev) => !prev)}
                      className={`px-3 py-1.5 font-mono rounded border cursor-pointer shrink-0 ${
                        ssoEnforced
                          ? 'bg-emerald-900 text-white border-emerald-900'
                          : 'bg-white text-rose-800 border-rose-300'
                      }`}
                    >
                      {ssoEnforced ? 'ENFORCED' : 'RELAXED'}
                    </button>
                  </div>
                </div>
              )}

              {adminSection === 'audit' && (
                <div className="overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#fbfbfc] border-b border-slate-200 text-slate-600">
                        <th className="py-2 px-3">Timestamp (UTC)</th>
                        <th className="py-2 px-3">Actor</th>
                        <th className="py-2 px-3">Mutation</th>
                        <th className="py-2 px-3">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      <tr>
                        <td className="py-2 px-3 tabular-nums">2026-12-16 10:14:09</td>
                        <td className="py-2 px-3">ciso@condor.ai</td>
                        <td className="py-2 px-3">quota.update(180k)</td>
                        <td className="py-2 px-3 text-emerald-800">LOGGED_WORM</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 tabular-nums">2026-12-16 10:09:42</td>
                        <td className="py-2 px-3">svc-planner</td>
                        <td className="py-2 px-3">hitl.approve(ckpt_9f2a)</td>
                        <td className="py-2 px-3 text-emerald-800">SIGNED_60S</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
