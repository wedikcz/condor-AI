import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  FileCode2,
  FolderTree,
  Layers,
  Terminal,
  Workflow,
} from 'lucide-react';
import {
  IMPLEMENTATION_PHASES,
  NODE_DEPENDENCIES_CODE,
  PYTHON_DEPENDENCIES_CODE,
  REPO_FILES_CATALOG,
  REPO_FOLDER_TREE,
} from '../data/platformArchData';
import type { RepoFileNode, RepoSection } from '../data/platformArchTypes';
import { filterRepositoryFiles } from '../data/condorLogic';

const SECTION_OPTIONS: Array<RepoSection | 'All'> = [
  'All',
  'Apps & Services',
  'Packages & Shared',
  'Infrastructure & K8s',
  'Observability',
  'CI/CD & Tooling',
];

export function RepositoryBlueprintView() {
  const [sectionFilter, setSectionFilter] = useState<RepoSection | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filteredFiles = filterRepositoryFiles(
    REPO_FILES_CATALOG,
    sectionFilter,
    searchQuery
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

  return (
    <div className="space-y-8">
      {/* 1. Complete Folder Tree */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
              <FolderTree className="w-4 h-4" aria-hidden="true" />
              <span>Monorepo Workspace Topology</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              01. Complete Production Repository Folder Tree
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Strict separation between apps, domain packages, worker runtimes, Terraform modules,
              and CI/CD automation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('folder-tree', REPO_FOLDER_TREE)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
          >
            {copiedKey === 'folder-tree' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied Tree</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Folder Tree</span>
              </>
            )}
          </button>
        </div>
        <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto max-h-[460px]">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre">
            {REPO_FOLDER_TREE}
          </pre>
        </div>
      </section>

      {/* 2. Exhaustive File Path Catalog */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>Production Manifests &amp; Modules</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              02. File Path, Purpose &amp; Critical Dependencies Catalog
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Showing {filteredFiles.length} of {REPO_FILES_CATALOG.length} core repository files.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="repo-search-input" className="sr-only">
              Search files by path or purpose
            </label>
            <input
              id="repo-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search file path, purpose, deps..."
              className="px-3 py-1.5 text-xs bg-[#fbfbfc] border border-slate-300 rounded-md focus-visible:outline-2 focus-visible:outline-blue-700"
            />
            <select
              aria-label="Filter by repository section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value as RepoSection | 'All')}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              {SECTION_OPTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'All' ? 'All Sections' : sec}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#fbfbfc] border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2.5 px-3">File Path</th>
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3">Language / Type</th>
                <th className="py-2.5 px-3">Purpose</th>
                <th className="py-2.5 px-3">Critical Dependencies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredFiles.map((file) => (
                <tr key={file.path} className="align-top hover:bg-slate-50/70">
                  <td className="py-3 px-3 font-mono font-semibold text-blue-700 whitespace-nowrap">
                    {file.path}
                  </td>
                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">{file.section}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {file.languageOrType}
                  </td>
                  <td className="py-3 px-3 text-slate-800 leading-relaxed">{file.purpose}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                    {file.criticalDependencies.join(' · ')}
                  </td>
                </tr>
              ))}
              {filteredFiles.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                    No files match the active section filter and search query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Eight-Phase Full-Stacked Implementation Roadmap */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
            <Workflow className="w-4 h-4" aria-hidden="true" />
            <span>Phased Engineering Execution</span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mt-1">
            03. Full-Stacked Implementation Order (Phases 1–8)
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Sequential milestones with rigorous architectural exit gates designed for a senior
            engineering team to build without gaps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {IMPLEMENTATION_PHASES.map((p) => (
            <article
              key={p.phase}
              className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-lg space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <span className="font-mono text-xs font-semibold text-blue-700">
                  Phase {p.phase}
                </span>
                <span className="text-xs font-medium text-slate-900">{p.name}</span>
              </div>
              <div className="text-xs text-slate-600 font-medium">Focus: {p.focusArea}</div>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                {p.keyDeliverables.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-200 text-xs font-mono text-emerald-900 bg-emerald-50/60 p-2 rounded">
                Exit Gate: {p.exitCriteria}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Production Dependencies (pyproject.toml & package.json) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Python Backend (pyproject.toml)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                FastAPI, SQLAlchemy 2.0 async, Redis hiredis, Celery, grpcio, and LangGraph.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('pyproject', PYTHON_DEPENDENCIES_CODE)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
            >
              {copiedKey === 'pyproject' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied TOML</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy pyproject.toml</span>
                </>
              )}
            </button>
          </div>
          <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto max-h-[360px]">
            <pre className="text-xs font-mono leading-relaxed whitespace-pre">
              {PYTHON_DEPENDENCIES_CODE}
            </pre>
          </div>
        </section>

        <section className="min-w-0 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Node.js Web (package.json)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Next.js 15, React 19, Tailwind v4, TanStack Query v5, Zustand, and Radix UI.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('package-json', NODE_DEPENDENCIES_CODE)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer shrink-0 self-start sm:self-auto"
            >
              {copiedKey === 'package-json' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy package.json</span>
                </>
              )}
            </button>
          </div>
          <div className="bg-slate-950 text-slate-200 rounded-md border border-slate-800 p-4 overflow-x-auto max-h-[360px]">
            <pre className="text-xs font-mono leading-relaxed whitespace-pre">
              {NODE_DEPENDENCIES_CODE}
            </pre>
          </div>
        </section>
      </div>

      {/* 5. Build, Free Deployment & Testing Instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>Deterministic Build</span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900">Build Instructions</h3>
          <div className="bg-slate-950 text-slate-200 rounded-md p-3 font-mono text-xs overflow-x-auto leading-relaxed">
            <p className="text-slate-400"># 1. Install dependencies</p>
            <p>poetry install --all-extras</p>
            <p>pnpm install --frozen-lockfile</p>
            <p className="text-slate-400 mt-2"># 2. Codegen Protobuf stubs</p>
            <p>bash scripts/generate-proto.sh</p>
            <p className="text-slate-400 mt-2"># 3. Compile multi-arch images</p>
            <p>docker buildx bake</p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>All Free Deployment</span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900">Zero-Cost Local &amp; Free Tier</h3>
          <div className="bg-slate-950 text-slate-200 rounded-md p-3 font-mono text-xs overflow-x-auto leading-relaxed">
            <p className="text-slate-400"># Local Kind + Docker Compose</p>
            <p>docker compose -f infra/docker/docker-compose.yml up -d</p>
            <p>kind create cluster --config infra/k8s/kind-config.yaml</p>
            <p className="text-slate-400 mt-2"># Free tier managed deploy</p>
            <p># Supabase (Postgres pgvector free)</p>
            <p># Upstash (Redis free tier 10k req/d)</p>
            <p># Render / Cloud Run free tier</p>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-blue-700">
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>Testing Pyramid</span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900">Testing Instructions</h3>
          <div className="bg-slate-950 text-slate-200 rounded-md p-3 font-mono text-xs overflow-x-auto leading-relaxed">
            <p className="text-slate-400"># 1. Unit &amp; integration tests</p>
            <p>poetry run pytest tests/ -v</p>
            <p className="text-slate-400 mt-2"># 2. gRPC streaming test</p>
            <p>poetry run pytest tests/test_grpc.py</p>
            <p className="text-slate-400 mt-2"># 3. Load &amp; performance test</p>
            <p>locust -f tests/load/locustfile.py</p>
          </div>
        </section>
      </div>
    </div>
  );
}
