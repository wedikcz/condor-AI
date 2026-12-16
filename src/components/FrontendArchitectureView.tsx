import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  FRONTEND_ARCH_META,
  FRONTEND_COMPONENTS,
  FRONTEND_FOLDER_STRUCTURE,
  LAYOUT_ARCHITECTURE,
  NEXTJS_APP_CONFIG_CODE,
  NEXT_PAGE_ROUTES,
  STATE_MANAGEMENT_LAYERS,
  STATE_STORE_CODE,
} from '../data/frontendArchData';
import type { FrontendComponentSpec, NextPageRouteSpec } from '../data/frontendArchTypes';
import {
  buildFrontendArchitectureMarkdown,
  filterFrontendComponents,
  filterFrontendRoutes,
} from '../data/condorLogic';
import { UxInterfaceShowcase } from './UxInterfaceShowcase';

type FrontendTab = 'ux-surfaces' | 'structure-pages' | 'components-state';

const FRONTEND_TABS: Array<{ id: FrontendTab; label: string }> = [
  { id: 'ux-surfaces', label: '01. UX Specs & 5 Interfaces' },
  { id: 'structure-pages', label: '02. App Structure, Pages & Layouts' },
  { id: 'components-state', label: '03. Components & State Management' },
];

const RENDER_MODE_OPTIONS: Array<NextPageRouteSpec['renderMode'] | 'All'> = [
  'All',
  'RSC + Streaming SSR',
  'Client Island Shell',
  'RSC Guarded',
  'Static Edge',
];

const COMPONENT_LAYER_OPTIONS: Array<FrontendComponentSpec['layer'] | 'All'> = [
  'All',
  'Shadcn UI Primitive',
  'Composite Feature Component',
  'Transport Hook',
];

export function FrontendArchitectureView() {
  const [activeTab, setActiveTab] = useState<FrontendTab>('ux-surfaces');
  const [routeModeFilter, setRouteModeFilter] =
    useState<NextPageRouteSpec['renderMode'] | 'All'>('All');
  const [routeQuery, setRouteQuery] = useState('');
  const [compLayerFilter, setCompLayerFilter] =
    useState<FrontendComponentSpec['layer'] | 'All'>('All');
  const [compQuery, setCompQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exported, setExported] = useState(false);

  const filteredRoutes = filterFrontendRoutes(NEXT_PAGE_ROUTES, routeModeFilter, routeQuery);
  const filteredComponents = filterFrontendComponents(
    FRONTEND_COMPONENTS,
    compLayerFilter,
    compQuery
  );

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
    const md = buildFrontendArchitectureMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-frontend-ux-architecture.md';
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
                Staff Frontend Architecture &amp; UX Engineering Specification
              </span>
              <span aria-hidden="true">·</span>
              <span>Next.js 15 · React 19 · TypeScript · Tailwind · Shadcn/ui</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {FRONTEND_ARCH_META.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {FRONTEND_ARCH_META.subtitle}
            </p>
            <p className="text-xs font-mono text-slate-500">{FRONTEND_ARCH_META.stack}</p>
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
                <span>Export Frontend Spec (.md)</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
          <div>
            <div className="text-xs text-slate-500">App Router Topology</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              9 Routes / 3 Layouts
            </div>
            <div className="text-xs text-slate-500 mt-0.5">RSC Hydration + BFF SSE Proxy</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Design System</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              Shadcn/ui + Tailwind v4
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Radix WCAG AA + Zero-Pill Discipline</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">State Ownership</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-blue-700 mt-1">
              4-Layer Sync Model
            </div>
            <div className="text-xs text-slate-500 mt-0.5">nuqs · TanStack Query · Zustand · IDB</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">UX Surfaces</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              5 Core Workbenches
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Chat · Research · Projects · Vault · Admin</div>
          </div>
        </div>
      </header>

      {/* Section Tabs */}
      <nav
        aria-label="Frontend architecture sections"
        className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
      >
        {FRONTEND_TABS.map((tab) => {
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

      {/* TAB 1: UX Specs & 5 Interfaces */}
      {activeTab === 'ux-surfaces' && <UxInterfaceShowcase />}

      {/* TAB 2: App Structure, Pages & Layouts */}
      {activeTab === 'structure-pages' && (
        <div className="space-y-8">
          {/* 1. App Structure */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                01. Next.js 15 App Structure (Feature-Modular Clean Boundaries)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Route groups separate unauthenticated SSO flows from the persistent 3-zone
                Workspace Shell, while BFF route handlers keep credentials and SSE tokens off the
                client bundle.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FRONTEND_FOLDER_STRUCTURE.map((node) => (
                <div
                  key={node.path}
                  className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-blue-700">
                      {node.path}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{node.layer}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700">{node.purpose}</p>
                  <div className="text-[11px] font-mono text-slate-500 break-words">
                    {node.keyFiles.join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Pages & Route Matrix */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  02. Pages, Rendering Strategy &amp; Auth Guards
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Every route defines explicit RSC vs. Client Island ownership, tenant RLS checks,
                  and error/loading boundaries.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="route-filter-input" className="sr-only">
                  Filter routes
                </label>
                <input
                  id="route-filter-input"
                  type="text"
                  value={routeQuery}
                  onChange={(e) => setRouteQuery(e.target.value)}
                  placeholder="Search routes or guards..."
                  className="px-3 py-1.5 text-xs bg-[#fbfbfc] border border-slate-300 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
                />
                <select
                  aria-label="Filter by render mode"
                  value={routeModeFilter}
                  onChange={(e) =>
                    setRouteModeFilter(e.target.value as NextPageRouteSpec['renderMode'] | 'All')
                  }
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {RENDER_MODE_OPTIONS.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode === 'All' ? 'All Render Modes' : mode}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 pr-4 whitespace-nowrap">Route</th>
                    <th className="py-3 pr-4 whitespace-nowrap">Render Mode</th>
                    <th className="py-3 pr-4">Auth Guard &amp; RLS</th>
                    <th className="py-3 pr-4">Primary Layout</th>
                    <th className="py-3 pr-4">Data Fetching</th>
                    <th className="py-3">Boundaries</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRoutes.map((r) => (
                    <tr key={r.route} className="align-top">
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <div className="font-mono font-semibold text-blue-700">{r.route}</div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {r.filePath}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-slate-800 whitespace-nowrap">
                        {r.renderMode}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-700">{r.authGuard}</td>
                      <td className="py-3.5 pr-4 text-xs text-slate-700">{r.primaryLayout}</td>
                      <td className="py-3.5 pr-4 text-xs text-slate-700">{r.dataFetching}</td>
                      <td className="py-3.5 text-xs text-slate-600">{r.loadingAndErrorBoundary}</td>
                    </tr>
                  ))}
                  {filteredRoutes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-xs text-slate-500">
                        No routes match the selected render mode and query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. Layouts & App Router Shell Code */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-6 min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">
                03. Nested Layout Architecture
              </h2>
              <div className="space-y-3">
                {LAYOUT_ARCHITECTURE.map((lay) => (
                  <article
                    key={lay.id}
                    className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{lay.name}</h3>
                      <span className="text-[11px] font-mono text-blue-700">{lay.filePath}</span>
                    </div>
                    <p className="text-xs text-slate-700">{lay.slotStructure}</p>
                    <div className="text-xs text-slate-600">
                      Responsive: {lay.responsiveBehavior}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      A11y: {lay.keyboardAndA11y} · Sticky Budget: {lay.stickyBudget}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="lg:col-span-6 min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Protected Workspace Layout (RSC)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Server-side session check before hydrating client islands.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('next-layout', NEXTJS_APP_CONFIG_CODE)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  {copiedKey === 'next-layout' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied TSX</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Layout TSX</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {NEXTJS_APP_CONFIG_CODE}
                </pre>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: Components & State Management */}
      {activeTab === 'components-state' && (
        <div className="space-y-8">
          {/* 1. Component Architecture & Shadcn Catalog */}
          <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  01. Shadcn/ui Primitives &amp; Composite Feature Components
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Strict separation between accessible Radix UI primitives, domain feature
                  composites, and transport hooks.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="comp-filter-input" className="sr-only">
                  Filter frontend components
                </label>
                <input
                  id="comp-filter-input"
                  type="text"
                  value={compQuery}
                  onChange={(e) => setCompQuery(e.target.value)}
                  placeholder="Search components or Radix deps..."
                  className="px-3 py-1.5 text-xs bg-[#fbfbfc] border border-slate-300 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
                />
                <select
                  aria-label="Filter by component layer"
                  value={compLayerFilter}
                  onChange={(e) =>
                    setCompLayerFilter(e.target.value as FrontendComponentSpec['layer'] | 'All')
                  }
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {COMPONENT_LAYER_OPTIONS.map((layer) => (
                    <option key={layer} value={layer}>
                      {layer === 'All' ? 'All Layers' : layer}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredComponents.map((comp) => (
                <article
                  key={comp.name}
                  className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{comp.name}</h3>
                    <span className="text-[11px] font-mono text-blue-700">{comp.layer}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 break-words">
                    {comp.modulePath}
                  </div>
                  <div className="text-xs font-mono text-slate-800 bg-white border border-slate-200 rounded px-2.5 py-1.5 break-words">
                    {comp.propsContract}
                  </div>
                  <p className="text-xs text-slate-700">{comp.a11yAndStates}</p>
                  <div className="text-[11px] font-mono text-slate-500">
                    Deps:{' '}
                    {comp.shadcnDependencies.length > 0
                      ? comp.shadcnDependencies.join(' · ')
                      : 'Native AbortController + Fetch SSE'}
                  </div>
                </article>
              ))}
              {filteredComponents.length === 0 && (
                <div className="col-span-full py-6 text-center text-xs text-slate-500">
                  No components match the current filter.
                </div>
              )}
            </div>
          </section>

          {/* 2. 4-Layer State Management */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  02. Four-Layer State Ownership Model
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Zero duplicate state across URL, TanStack Query server cache, Zustand ephemeral
                  stream buffers, and local IndexedDB prompt drafts.
                </p>
              </div>
              <div className="space-y-3">
                {STATE_MANAGEMENT_LAYERS.map((st) => (
                  <article
                    key={st.layer}
                    className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-md space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{st.layer}</h3>
                      <span className="text-xs font-mono text-blue-700">{st.library}</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
                      {st.ownedState.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="text-xs text-slate-600 pt-1 border-t border-slate-200">
                      Sync: {st.persistenceAndSync}
                    </div>
                    <div className="text-xs text-rose-900">
                      Avoids: {st.antiPatternsAvoided}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Zustand Stream + Abort Store
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    60fps token buffer isolated from React message history lists.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('state-store', STATE_STORE_CODE)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  {copiedKey === 'state-store' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied Store</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Store TS</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto">
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {STATE_STORE_CODE}
                </pre>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
