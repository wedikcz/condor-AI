import { useMemo, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { EXECUTION_SCENARIOS, SYSTEM_CAPABILITIES } from '../data/condorData';
import { filterCapabilities } from '../data/condorLogic';
import type { ArchitecturePlane, RoadmapHorizon } from '../data/condorTypes';

const PLANES: Array<ArchitecturePlane | 'All'> = [
  'All',
  'Cognitive & Reasoning',
  'Memory & Document Mesh',
  'Execution & Engineering',
  'Security, Governance & Infra',
];

const HORIZONS: Array<RoadmapHorizon | 'All'> = ['All', 'MVP', 'Enterprise', 'Future'];

export function ProductStrategySection() {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(EXECUTION_SCENARIOS[0].id);
  const [selectedPlane, setSelectedPlane] = useState<ArchitecturePlane | 'All'>('All');
  const [selectedHorizon, setSelectedHorizon] = useState<RoadmapHorizon | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeScenario =
    EXECUTION_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? EXECUTION_SCENARIOS[0];

  const filteredCapabilities = useMemo(
    () =>
      filterCapabilities(SYSTEM_CAPABILITIES, {
        plane: selectedPlane,
        horizon: selectedHorizon,
        query: searchQuery,
      }),
    [selectedPlane, selectedHorizon, searchQuery]
  );

  const resetFilters = () => {
    setSelectedPlane('All');
    setSelectedHorizon('All');
    setSearchQuery('');
  };

  return (
    <section id="product-strategy" className="py-16 sm:py-20 border-b border-slate-200 bg-[#fbfbfc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Section 03 · Product Strategy & System Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            End-to-End Orchestration & Production Capability Catalog
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Strategy hinges on compounding execution reliability: probabilistic reasoning proposes plans while deterministic sandboxes, ACL-pushed storage, and formal schemas verify every mutation.
          </p>
        </div>

        {/* Interactive Cross-Domain Execution Trace */}
        <div className="mt-10 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Cross-Subsystem Execution Trace
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Inspect how all seven Condor Nexus planes compose in a single audited enterprise workflow.
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Execution scenarios"
              className="flex flex-wrap gap-2"
            >
              {EXECUTION_SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedScenarioId(scenario.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {scenario.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="max-w-2xl">
              <p className="text-xs text-slate-500">
                Owner Persona: <span className="text-slate-800 font-medium">{activeScenario.persona}</span>
              </p>
              <h4 className="mt-1 text-base font-semibold text-slate-900">
                {activeScenario.title}
              </h4>
              <p className="mt-1.5 text-sm text-slate-600">{activeScenario.objective}</p>
            </div>
            <div className="md:max-w-sm bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs font-medium text-blue-700">Verified Deliverable</p>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                {activeScenario.summaryOutcome}
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pr-4 whitespace-nowrap">Step</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Subsystem</th>
                  <th className="py-3 pr-4">Execution Action</th>
                  <th className="py-3 pr-4">Verification Gate</th>
                  <th className="py-3 text-right whitespace-nowrap">Latency Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {activeScenario.steps.map((step) => (
                  <tr key={step.stepNumber} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {step.stepNumber}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-slate-900 whitespace-nowrap">
                      {step.subsystem}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600 min-w-[260px]">
                      <div>{step.action}</div>
                      <div className="mt-1 text-xs text-slate-500">Artifact: {step.artifact}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-700 min-w-[180px]">
                      {step.verificationGate}
                    </td>
                    <td className="py-3.5 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {step.latencyBudget}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Filterable System Capabilities Matrix */}
        <div className="mt-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">
                System Capabilities Matrix
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Showing{' '}
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {filteredCapabilities.length}
                </span>{' '}
                of{' '}
                <span className="font-mono tabular-nums">{SYSTEM_CAPABILITIES.length}</span>{' '}
                core architectural capabilities.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <label htmlFor="capability-search" className="sr-only">
                  Search system capabilities
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="capability-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search specs, Firecracker, ACL..."
                  className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
                {HORIZONS.map((horizon) => (
                  <button
                    key={horizon}
                    type="button"
                    onClick={() => setSelectedHorizon(horizon)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedHorizon === horizon
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {horizon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter by architecture plane">
            {PLANES.map((plane) => (
              <button
                key={plane}
                type="button"
                onClick={() => setSelectedPlane(plane)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPlane === plane
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {plane}
              </button>
            ))}
          </div>

          {filteredCapabilities.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No capabilities match the current filter criteria.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Clear the search query or switch architectural planes to view all subsystems.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCapabilities.map((cap) => (
                <article
                  key={cap.id}
                  className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>
                        <span className="font-mono text-slate-700 font-medium">{cap.code}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{cap.plane}</span>
                      </span>
                      <span className="font-mono text-blue-700 font-medium whitespace-nowrap">
                        {cap.horizon}
                      </span>
                    </div>
                    <h4 className="text-base font-semibold text-slate-900">{cap.name}</h4>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{cap.summary}</p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col gap-1.5 text-xs">
                    <div className="text-slate-700">
                      <span className="text-slate-500">Implementation: </span>
                      {cap.technicalSpec}
                    </div>
                    <div className="font-mono tabular-nums text-slate-900">
                      <span className="font-sans text-slate-500">SLA Target: </span>
                      {cap.slaTarget}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
