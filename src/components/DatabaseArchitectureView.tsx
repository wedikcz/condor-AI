import { useState } from 'react';
import {
  Database,
  Table as TableIcon,
  GitBranch,
  FileCode,
  Copy,
  Check,
  Search,
  Key,
  ShieldAlert,
  Archive,
  RefreshCw,
  HardDrive,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  DATABASE_ARCH_META,
  DB_TABLES,
  ER_RELATIONSHIPS,
  PARTITIONING_PLANS,
  BACKUP_STRATEGY,
  DISASTER_RECOVERY_PLAN,
  GENERATED_SQL_DDL,
} from '../data/databaseArchData';
import type { TableCategory } from '../data/databaseArchTypes';
import { filterDbTables } from '../data/condorLogic';

const TABLE_CATEGORIES: Array<TableCategory | 'All'> = [
  'All',
  'Core Tenancy & Auth',
  'Knowledge & Documents',
  'Agent Execution & Workflow',
  'Observability & Audit',
];

export function DatabaseArchitectureView() {
  const [selectedCategory, setSelectedCategory] = useState<TableCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'tables' | 'erd' | 'ddl' | 'partitioning' | 'backups-dr'>('tables');
  const [expandedTable, setExpandedTable] = useState<string>('memories');
  const [copiedDdl, setCopiedDdl] = useState(false);

  const filteredTables = filterDbTables(DB_TABLES, selectedCategory, searchQuery);

  const handleCopyDdl = async () => {
    try {
      await navigator.clipboard.writeText(GENERATED_SQL_DDL);
      setCopiedDdl(true);
      window.setTimeout(() => setCopiedDdl(false), 2500);
    } catch {
      setCopiedDdl(true);
      window.setTimeout(() => setCopiedDdl(false), 2500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Senior Database Architect Header */}
      <div className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
            Phase 04 · Senior Database Architecture
          </span>
          <span className="text-xs text-slate-500 font-mono">
            {DATABASE_ARCH_META.engine} · pgvector 0.7+ · 19 Tables DDL
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          PostgreSQL Production Database & Schema
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-4xl leading-relaxed">
          Production relational data substrate, HNSW vector indexing, declarative monthly range partitioning,
          and zero-data-loss continuous backup strategy designed for Condor Nexus AI.
        </p>

        {/* Database Meta Metrics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-600" />
              Engine & Extensions
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">PostgreSQL 16.4 Enterprise</div>
            <div className="text-xs text-slate-500 mt-0.5">pgvector, uuid-ossp, pg_trgm, btree_gist</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-blue-600" />
              Vector Embeddings
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">768-dim HNSW Cosine</div>
            <div className="text-xs text-slate-500 mt-0.5">Gemini text-embedding-004 · m=16, ef=64</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Archive className="w-3.5 h-3.5 text-blue-600" />
              Partitioning
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">Monthly Declarative Range</div>
            <div className="text-xs text-slate-500 mt-0.5">Partitioned: runs, tool_runs, logs, audit_logs</div>
          </div>
          <div className="p-3.5 bg-white border border-slate-200 rounded-md">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              Resilience SLA
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-1">RPO &lt; 60s · RTO &lt; 15m</div>
            <div className="text-xs text-slate-500 mt-0.5">Patroni HA · pgBackRest WAL Stream</div>
          </div>
        </div>
      </div>

      {/* Main Section Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('tables')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'tables'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5 inline mr-1.5" />
            19-Table Catalog ({filteredTables.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('erd')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'erd'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 inline mr-1.5" />
            ER Diagram & Matrix ({ER_RELATIONSHIPS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ddl')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'ddl'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 inline mr-1.5" />
            Full SQL DDL Script
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('partitioning')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'partitioning'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <Archive className="w-3.5 h-3.5 inline mr-1.5" />
            Partitioning Strategy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backups-dr')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              activeTab === 'backups-dr'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5 inline mr-1.5" />
            Backup & DR Runbook
          </button>
        </div>

        {activeTab === 'ddl' && (
          <button
            type="button"
            onClick={handleCopyDdl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors cursor-pointer"
          >
            {copiedDdl ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>SQL Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Full PostgreSQL DDL</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* TAB 1: 19-Table Catalog & Schema Inspector */}
      {activeTab === 'tables' && (
        <section id="table-catalog" className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3 border border-slate-200 rounded-md">
            <div className="flex flex-wrap items-center gap-1.5">
              {TABLE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tables or columns..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
          </div>

          {/* Tables List */}
          <div className="space-y-4">
            {filteredTables.map((tbl) => {
              const isExpanded = expandedTable === tbl.tableName;
              return (
                <div
                  key={tbl.tableName}
                  className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden transition-colors"
                >
                  {/* Table Card Header */}
                  <div
                    onClick={() => setExpandedTable(isExpanded ? '' : tbl.tableName)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <button
                        type="button"
                        aria-label={isExpanded ? 'Collapse table' : 'Expand table'}
                        className="p-1 text-slate-400 hover:text-slate-600 rounded"
                      >
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold font-mono text-slate-900">
                            {tbl.tableName}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {tbl.category}
                          </span>
                          {tbl.partitionStrategy.includes('Range') && (
                            <span className="text-[11px] font-medium text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                              Partitioned
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
                          {tbl.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:text-right shrink-0 text-xs text-slate-500 font-mono">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400 block">Est. Growth</span>
                        <span className="text-slate-700 font-medium">{tbl.estimatedGrowth}</span>
                      </div>
                      <div className="border-l border-slate-200 pl-3">
                        <span className="text-[10px] uppercase text-slate-400 block">Columns</span>
                        <span className="text-slate-700 font-medium">{tbl.columns.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Table Details */}
                  {isExpanded && (
                    <div className="border-t border-slate-200 p-4 sm:p-6 bg-[#fafafc] space-y-6">
                      {/* Columns Table */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                          <TableIcon className="w-3.5 h-3.5 text-blue-600" />
                          Column Definitions
                        </h4>
                        <div className="overflow-x-auto border border-slate-200 rounded bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                              <tr>
                                <th className="px-3.5 py-2">Column</th>
                                <th className="px-3.5 py-2">Data Type</th>
                                <th className="px-3.5 py-2">Nullable</th>
                                <th className="px-3.5 py-2">Default</th>
                                <th className="px-3.5 py-2">Constraints / References</th>
                                <th className="px-3.5 py-2">Description</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {tbl.columns.map((col) => (
                                <tr key={col.name} className="hover:bg-slate-50/60 font-mono text-[11px]">
                                  <td className="px-3.5 py-2 font-bold text-slate-900 flex items-center gap-1.5">
                                    {col.isPrimaryKey && (
                                      <span title="Primary Key">
                                        <Key className="w-3 h-3 text-amber-600" />
                                      </span>
                                    )}
                                    {col.name}
                                  </td>
                                  <td className="px-3.5 py-2 text-blue-700">{col.type}</td>
                                  <td className="px-3.5 py-2">
                                    {col.nullable ? (
                                      <span className="text-slate-400">NULL</span>
                                    ) : (
                                      <span className="text-rose-700 font-semibold">NOT NULL</span>
                                    )}
                                  </td>
                                  <td className="px-3.5 py-2 text-slate-500 font-mono">{col.defaultValue || '—'}</td>
                                  <td className="px-3.5 py-2">
                                    {col.references ? (
                                      <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                        FK → {col.references}
                                      </span>
                                    ) : col.isPrimaryKey ? (
                                      <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                        PK
                                      </span>
                                    ) : (
                                      '—'
                                    )}
                                  </td>
                                  <td className="px-3.5 py-2 font-sans text-slate-600 max-w-md">
                                    {col.description}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Indexes & Constraints Row */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Indexes */}
                        <div className="p-4 bg-white border border-slate-200 rounded">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                            Indexes ({tbl.indexes.length})
                          </h4>
                          <div className="space-y-2">
                            {tbl.indexes.map((idx) => (
                              <div key={idx.name} className="text-xs p-2.5 bg-slate-50 rounded border border-slate-100">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono font-bold text-slate-900">{idx.name}</span>
                                  <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                    {idx.type}
                                  </span>
                                </div>
                                <div className="font-mono text-[11px] text-slate-600 mt-1">
                                  ({idx.columns.join(', ')})
                                </div>
                                <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                                  Rationale: {idx.rationale}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Constraints */}
                        <div className="p-4 bg-white border border-slate-200 rounded">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                            Constraints ({tbl.constraints.length})
                          </h4>
                          <div className="space-y-2">
                            {tbl.constraints.map((c) => (
                              <div key={c.name} className="text-xs p-2.5 bg-slate-50 rounded border border-slate-100">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono font-bold text-slate-900">{c.name}</span>
                                  <span className="font-mono text-[10px] text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                                    {c.type}
                                  </span>
                                </div>
                                <div className="font-mono text-[11px] text-slate-700 mt-1 bg-white p-1.5 rounded border border-slate-200 overflow-x-auto">
                                  {c.definition}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Entity Relationship Model & Matrix */}
      {activeTab === 'erd' && (
        <section id="erd-matrix" className="space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <GitBranch className="w-6 h-6 text-blue-700" />
              Entity-Relationship Diagram & Dependency Matrix
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Foreign key constraints, relationship cardinality, cascading semantics, and operational clusters.
            </p>
          </div>

          {/* Operational Clusters Visual Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
              <span className="text-xs font-mono font-bold text-blue-700 uppercase">Cluster 1</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">Core Tenancy & Auth</h3>
              <p className="text-xs text-slate-500 mt-1">Multi-tenant boundary with RLS isolation.</p>
              <div className="mt-3 flex flex-wrap gap-1 font-mono text-xs">
                {['organizations', 'users', 'workspaces', 'projects', 'api_keys'].map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
              <span className="text-xs font-mono font-bold text-amber-700 uppercase">Cluster 2</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">Agents & Execution</h3>
              <p className="text-xs text-slate-500 mt-1">LangGraph state, tasks, runs & tools.</p>
              <div className="mt-3 flex flex-wrap gap-1 font-mono text-xs">
                {['agents', 'tasks', 'runs', 'workflows', 'tools', 'tool_runs'].map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
              <span className="text-xs font-mono font-bold text-emerald-700 uppercase">Cluster 3</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">Documents & Knowledge</h3>
              <p className="text-xs text-slate-500 mt-1">Vector embeddings, sources & citations.</p>
              <div className="mt-3 flex flex-wrap gap-1 font-mono text-xs">
                {['sources', 'documents', 'files', 'citations', 'memories'].map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
              <span className="text-xs font-mono font-bold text-purple-700 uppercase">Cluster 4</span>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">Observability & Audit</h3>
              <p className="text-xs text-slate-500 mt-1">Append-only logs, alerts & compliance.</p>
              <div className="mt-3 flex flex-wrap gap-1 font-mono text-xs">
                {['logs', 'audit_logs', 'notifications'].map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Relationship Matrix Table */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-semibold text-xs text-slate-700 uppercase tracking-wider">
              Foreign Key Relationship Matrix ({ER_RELATIONSHIPS.length} Constraints)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-2.5">Source Entity</th>
                    <th className="px-4 py-2.5">Target Entity</th>
                    <th className="px-4 py-2.5">Cardinality</th>
                    <th className="px-4 py-2.5">Foreign Key</th>
                    <th className="px-4 py-2.5">On Delete</th>
                    <th className="px-4 py-2.5">Business & Isolation Semantics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {ER_RELATIONSHIPS.map((rel, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-bold text-slate-900">{rel.sourceTable}</td>
                      <td className="px-4 py-2.5 text-blue-700 font-bold">{rel.targetTable}</td>
                      <td className="px-4 py-2.5 text-slate-600">{rel.cardinality}</td>
                      <td className="px-4 py-2.5 text-slate-700">{rel.foreignKey}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            rel.onDelete === 'CASCADE'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : rel.onDelete === 'RESTRICT'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {rel.onDelete}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-sans text-slate-600 max-w-md">{rel.businessMeaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: Full SQL DDL Script Viewer */}
      {activeTab === 'ddl' && (
        <section id="full-ddl" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-blue-700" />
                Production PostgreSQL 16.4 DDL Script
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Complete, executable SQL schema with extensions, 19 tables, HNSW indexes, constraints, and partition definitions.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyDdl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors cursor-pointer"
            >
              {copiedDdl ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>SQL Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL DDL</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-950 text-slate-200 rounded-lg border border-slate-800 p-4 font-mono text-xs overflow-x-auto shadow-xl max-h-[650px] overflow-y-auto">
            <pre className="text-[11px] leading-relaxed text-slate-300">
              {GENERATED_SQL_DDL}
            </pre>
          </div>
        </section>
      )}

      {/* TAB 4: Declarative Partitioning Strategy */}
      {activeTab === 'partitioning' && (
        <section id="partitioning-strategy" className="space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Archive className="w-6 h-6 text-blue-700" />
              Declarative Range Partitioning & Archival Strategy
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              High-throughput tables are partitioned monthly to ensure sub-millisecond index traversal and clean automated archival.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PARTITIONING_PLANS.map((plan) => (
              <div
                key={plan.tableName}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-mono text-base font-bold text-slate-900">{plan.tableName}</span>
                  <span className="text-xs font-mono text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                    Key: {plan.partitionKey}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700">Interval: </span>
                    <span className="text-slate-600 font-mono">{plan.interval}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Online Retention: </span>
                    <span className="text-slate-600 font-semibold">{plan.retentionPeriod}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Cold Archival Target: </span>
                    <span className="text-slate-600">{plan.archivalTarget}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Maintenance Job: </span>
                    <span className="text-slate-600 font-mono text-[11px]">{plan.maintenanceJob}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs">
                  <div className="font-semibold text-slate-800 mb-1">Maintenance Schedule & Integrity:</div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Automated pre-creation of next-month partitions and transparent archival of expired partitions to {plan.archivalTarget}.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: Backup Strategy & Disaster Recovery */}
      {activeTab === 'backups-dr' && (
        <div className="space-y-12">
          {/* Backup Strategy */}
          <section id="backup-strategy" className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <HardDrive className="w-6 h-6 text-blue-700" />
                Continuous Backup Strategy & PITR (RPO &lt; 60s)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                pgBackRest continuous Write-Ahead Log (WAL) streaming, daily physical snapshots, and automated integrity audits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BACKUP_STRATEGY.map((bkp, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                      <span className="text-xs font-bold text-slate-900">{bkp.tier}</span>
                      <span className="text-[11px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                        {bkp.frequency}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700">Mechanism: </span>
                        <span className="text-slate-600 font-mono text-[11px]">{bkp.mechanism}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Storage Target: </span>
                        <span className="text-slate-600 text-[11px]">{bkp.storageTarget}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-700">Retention: </span>
                        <span className="text-slate-600">{bkp.retention}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono flex items-center justify-between text-slate-500">
                    <span>RPO Impact:</span>
                    <strong className="text-emerald-700">{bkp.rpoImpact}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Disaster Recovery Plan */}
          <section id="disaster-recovery-plan" className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-6 h-6 text-rose-700" />
                Disaster Recovery (DR) Execution Runbook (RTO &lt; 15m)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Phased incident response timeline for Patroni HA primary failover, DNS traffic cutover, and cold recovery.
              </p>
            </div>

            <div className="space-y-4">
              {DISASTER_RECOVERY_PLAN.map((phase, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold font-mono flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{phase.phase}</h3>
                    </div>
                    <span className="text-xs font-mono font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      SLA: {phase.slaTarget}
                    </span>
                  </div>

                  <div className="space-y-1.5 pl-8 text-xs">
                    {phase.actions.map((act, actIdx) => (
                      <div key={actIdx} className="flex items-start gap-2 text-slate-700">
                        <span className="text-slate-400 font-mono">▸</span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 pt-2 pl-8 border-t border-slate-100 text-xs font-mono text-slate-600 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      <strong>Verification:</strong> {phase.verificationCriteria}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
