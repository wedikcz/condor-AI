import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  PRD_DOCUMENT_META,
  PRD_GOALS,
  PRD_NON_GOALS,
  PRD_PROBLEM_STATEMENT,
  PRD_REQUIREMENTS,
  PRD_SUCCESS_METRICS,
  PRD_USER_STORIES,
} from '../data/prdData';
import {
  computePrdStats,
  filterPrdRequirements,
  filterPrdUserStories,
} from '../data/condorLogic';
import type { RequirementCategory, RequirementPriority } from '../data/prdTypes';

const CATEGORIES: Array<RequirementCategory | 'All'> = [
  'All',
  'Functional',
  'Non-Functional',
  'UX',
  'Security',
  'Scalability',
  'AI',
];

const PRIORITIES: Array<RequirementPriority | 'All'> = ['All', 'P0', 'P1', 'P2'];

const PRD_CHAPTERS = [
  { id: 'prd-problem', label: '01. Problem Statement' },
  { id: 'prd-goals', label: '02. Goals & Non-Goals' },
  { id: 'prd-stories', label: '03. User Stories' },
  { id: 'prd-requirements', label: '04–09. System Requirements' },
  { id: 'prd-metrics', label: '10. Success Metrics' },
];

export function SeriesAPrdView() {
  const [selectedCategory, setSelectedCategory] = useState<RequirementCategory | 'All'>('All');
  const [selectedPriority, setSelectedPriority] = useState<RequirementPriority | 'All'>('All');
  const [storyPriority, setStoryPriority] = useState<RequirementPriority | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(
    () => computePrdStats(PRD_REQUIREMENTS, PRD_USER_STORIES),
    []
  );

  const filteredStories = useMemo(
    () => filterPrdUserStories(PRD_USER_STORIES, storyPriority),
    [storyPriority]
  );

  const filteredRequirements = useMemo(
    () =>
      filterPrdRequirements(PRD_REQUIREMENTS, {
        category: selectedCategory,
        priority: selectedPriority,
        query: searchQuery,
      }),
    [selectedCategory, selectedPriority, searchQuery]
  );

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedPriority('All');
    setSearchQuery('');
  };

  const jumpToCategory = (category: RequirementCategory) => {
    setSelectedCategory(category);
    const el = document.getElementById('prd-requirements');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section aria-label="Series A Product Requirements Document" className="py-12 sm:py-16 bg-[#fbfbfc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Document Header */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-mono text-blue-700 font-medium mb-2">
                {PRD_DOCUMENT_META.documentId} · {PRD_DOCUMENT_META.stage}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900">
                Condor Nexus AI — Series A Product Requirements Document
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Production engineering specification for {PRD_DOCUMENT_META.targetRelease}, authored by the {PRD_DOCUMENT_META.owner}.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 border border-slate-200 rounded-lg px-5 py-3.5 bg-[#fbfbfc]">
              <div>
                <div className="text-xs text-slate-500">Requirements</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {stats.totalRequirements}
                </div>
              </div>
              <div className="border-l border-slate-200 pl-6">
                <div className="text-xs text-slate-500">P0 Launch Gates</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {stats.p0Count}
                </div>
              </div>
              <div className="border-l border-slate-200 pl-6">
                <div className="text-xs text-slate-500">User Stories</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {stats.userStoriesCount}
                </div>
              </div>
              <div className="border-l border-slate-200 pl-6">
                <div className="text-xs text-slate-500">Success KPIs</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {PRD_SUCCESS_METRICS.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-column PRD layout */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Outline */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="text-xs font-semibold text-slate-500 mb-3">PRD Table of Contents</h2>
            <nav aria-label="PRD chapters" className="flex flex-col gap-1">
              {PRD_CHAPTERS.map((ch) => (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  className="px-2.5 py-2 text-sm text-slate-700 hover:text-blue-700 hover:bg-slate-50 rounded transition-colors"
                >
                  {ch.label}
                </a>
              ))}
            </nav>

            <div className="mt-5 pt-5 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
                Jump to Requirement Domain
              </h3>
              <div className="flex flex-col gap-1">
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => jumpToCategory(cat as RequirementCategory)}
                    className={`text-left px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {cat} Requirements
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right PRD Content */}
          <div className="lg:col-span-9 space-y-12">
            {/* 01. Problem Statement */}
            <section id="prd-problem" className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <p className="text-xs font-mono text-slate-500 mb-2">Section 01</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                Problem Statement
              </h2>
              <p className="mt-3 text-base font-medium text-slate-900">
                {PRD_PROBLEM_STATEMENT.headline}
              </p>
              <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {PRD_PROBLEM_STATEMENT.summary}
              </p>

              <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {PRD_PROBLEM_STATEMENT.rootCauses.map((cause) => (
                  <div key={cause.title}>
                    <h3 className="text-sm font-semibold text-slate-900">{cause.title}</h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{cause.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 02. Goals & Non-Goals */}
            <section id="prd-goals" className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <p className="text-xs font-mono text-slate-500 mb-2">Section 02</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                Product & Business Goals
              </h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRD_GOALS.map((goal) => (
                  <div key={goal.id} className="border border-slate-200 rounded-md p-5 bg-[#fbfbfc]">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-mono font-medium text-blue-700">{goal.id}</span>
                      <span className="font-mono tabular-nums">{goal.timeframe}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                      {goal.objective}
                    </h3>
                    <p className="mt-2.5 text-xs text-slate-700 leading-relaxed">
                      <span className="font-medium text-slate-900">Target: </span>
                      {goal.targetMetric}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                  Explicit Scope Boundaries (Non-Goals)
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {PRD_NON_GOALS.map((ng) => (
                    <li key={ng} className="flex gap-2.5 leading-relaxed">
                      <span className="font-mono text-xs text-slate-400 mt-0.5" aria-hidden="true">
                        —
                      </span>
                      <span>{ng}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 03. User Stories */}
            <section id="prd-stories" className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">Section 03</p>
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                    Core User Stories & Acceptance Criteria
                  </h2>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md" role="group" aria-label="Filter user stories by priority">
                  {(['All', 'P0', 'P1'] as const).map((prio) => (
                    <button
                      key={prio}
                      type="button"
                      onClick={() => setStoryPriority(prio)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                        storyPriority === prio
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {prio}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {filteredStories.map((story) => (
                  <article key={story.id} className="border border-slate-200 rounded-md p-5 bg-[#fbfbfc]">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>
                        <span className="font-mono font-medium text-blue-700">{story.id}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-slate-800 font-medium">{story.persona}</span>
                      </span>
                      <span className="font-mono font-medium text-slate-900">{story.priority}</span>
                    </div>
                    <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                      {story.story}
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-200">
                      <p className="text-xs font-medium text-slate-500 mb-2">Acceptance Criteria</p>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                        {story.acceptanceCriteria.map((ac) => (
                          <li key={ac} className="flex gap-2 leading-relaxed">
                            <span className="font-mono text-blue-700" aria-hidden="true">
                              ·
                            </span>
                            <span>{ac}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 04–09. Filterable System Requirements Matrix */}
            <section id="prd-requirements" className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 mb-1">Sections 04–09</p>
                  <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                    Functional, Non-Functional, UX, Security, Scalability & AI Requirements
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Showing{' '}
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {filteredRequirements.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-mono tabular-nums">{PRD_REQUIREMENTS.length}</span>{' '}
                    specifications.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <label htmlFor="prd-req-search" className="sr-only">
                      Search PRD requirements
                    </label>
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="prd-req-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search FR-04, ACL, NLI..."
                      className="w-full sm:w-60 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
                    />
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md" role="group" aria-label="Filter requirements by priority">
                    {PRIORITIES.map((prio) => (
                      <button
                        key={prio}
                        type="button"
                        onClick={() => setSelectedPriority(prio)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                          selectedPriority === prio
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 pb-5 border-b border-slate-200" role="group" aria-label="Filter requirements by category">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {filteredRequirements.length === 0 ? (
                <div className="mt-6 border border-slate-200 rounded-md p-8 text-center bg-[#fbfbfc]">
                  <p className="text-sm font-medium text-slate-900">
                    No requirements match the selected filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-200/70 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset PRD filters</span>
                  </button>
                </div>
              ) : (
                <div className="mt-6 divide-y divide-slate-200 border border-slate-200 rounded-md">
                  {filteredRequirements.map((req) => (
                    <article key={req.id} className="p-5 bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                        <span>
                          <span className="font-mono font-semibold text-blue-700">{req.id}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{req.category}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{req.subsystem}</span>
                        </span>
                        <span className="font-mono font-medium text-slate-900">{req.priority}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">{req.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {req.specification}
                      </p>
                      <p className="mt-3 text-xs text-slate-700">
                        <span className="font-medium text-slate-900">Verification Gate: </span>
                        {req.verificationMethod}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* 10. Success Metrics */}
            <section id="prd-metrics" className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <p className="text-xs font-mono text-slate-500 mb-2">Section 10</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                Series A Success Metrics & Telemetry
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Quantified operational targets evaluated weekly via immutable execution and FinOps ledgers.
              </p>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 pr-4 whitespace-nowrap">Dimension</th>
                      <th className="py-3 pr-4">Metric</th>
                      <th className="py-3 pr-4">Industry Baseline</th>
                      <th className="py-3 pr-4">Series A Target</th>
                      <th className="py-3 whitespace-nowrap">Telemetry Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                    {PRD_SUCCESS_METRICS.map((row) => (
                      <tr key={row.metric} className="align-top hover:bg-slate-50/70">
                        <td className="py-3.5 pr-4 font-medium text-blue-700 whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900 min-w-[200px]">
                          {row.metric}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600 min-w-[160px]">{row.baseline}</td>
                        <td className="py-3.5 pr-4 font-medium text-slate-900 font-mono tabular-nums min-w-[200px]">
                          {row.seriesATarget}
                        </td>
                        <td className="py-3.5 text-xs text-slate-600 whitespace-nowrap">
                          {row.telemetrySource}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
