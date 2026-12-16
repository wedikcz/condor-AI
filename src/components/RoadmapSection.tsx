import { useMemo, useState } from 'react';
import { ROADMAP_MILESTONES } from '../data/condorData';
import { computeRoadmapStats, filterRoadmapMilestones } from '../data/condorLogic';
import type { RoadmapHorizon, RoadmapTrack } from '../data/condorTypes';

const HORIZONS: Array<RoadmapHorizon | 'All'> = ['All', 'MVP', 'Enterprise', 'Future'];
const TRACKS: Array<RoadmapTrack | 'All'> = [
  'All',
  'Core Kernel',
  'Memory & Docs',
  'Agents & Workflows',
  'Security & Infra',
];

export function RoadmapSection() {
  const [selectedHorizon, setSelectedHorizon] = useState<RoadmapHorizon | 'All'>('All');
  const [selectedTrack, setSelectedTrack] = useState<RoadmapTrack | 'All'>('All');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(ROADMAP_MILESTONES[0].id);

  const stats = useMemo(() => computeRoadmapStats(ROADMAP_MILESTONES), []);

  const filteredMilestones = useMemo(
    () =>
      filterRoadmapMilestones(ROADMAP_MILESTONES, {
        horizon: selectedHorizon,
        track: selectedTrack,
      }),
    [selectedHorizon, selectedTrack]
  );

  const activeMilestone =
    filteredMilestones.find((m) => m.id === selectedMilestoneId) ??
    filteredMilestones[0] ??
    ROADMAP_MILESTONES[0];

  const handleSelectDependency = (depId: string) => {
    setSelectedHorizon('All');
    setSelectedTrack('All');
    setSelectedMilestoneId(depId);
  };

  return (
    <section id="product-roadmap" className="py-16 sm:py-20 border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Section 04 · Multi-Horizon Execution Roadmap
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              MVP, Enterprise & Future Operating System Roadmap
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Phased engineering delivery with hard architectural exit gates—moving from a tight single-tenant kernel wedge to sovereign enterprise scale and self-optimizing procedural autonomy.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 border border-slate-200 rounded-lg px-5 py-3.5 bg-[#fbfbfc]">
            <div>
              <div className="text-xs text-slate-500">Milestones</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                {stats.totalMilestones}
              </div>
            </div>
            <div className="border-l border-slate-200 pl-6">
              <div className="text-xs text-slate-500">MVP (M1–M4)</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                {stats.mvpCount}
              </div>
            </div>
            <div className="border-l border-slate-200 pl-6">
              <div className="text-xs text-slate-500">Enterprise (M5–M12)</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                {stats.enterpriseCount}
              </div>
            </div>
            <div className="border-l border-slate-200 pl-6">
              <div className="text-xs text-slate-500">Future (M13+)</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                {stats.futureCount}
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md" role="group" aria-label="Filter roadmap by horizon">
            {HORIZONS.map((horizon) => (
              <button
                key={horizon}
                type="button"
                onClick={() => setSelectedHorizon(horizon)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedHorizon === horizon
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {horizon === 'All'
                  ? 'All Horizons'
                  : horizon === 'MVP'
                    ? 'Phase 1: MVP'
                    : horizon === 'Enterprise'
                      ? 'Phase 2: Enterprise'
                      : 'Phase 3: Future'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter roadmap by engineering track">
            {TRACKS.map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTrack === track
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        {/* Master-Detail Milestone View */}
        {filteredMilestones.length === 0 ? (
          <div className="mt-8 border border-slate-200 rounded-lg p-10 text-center bg-[#fbfbfc]">
            <p className="text-sm font-medium text-slate-900">
              No milestones match the selected horizon and track combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedHorizon('All');
                setSelectedTrack('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
            >
              Show All Milestones
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
              {filteredMilestones.map((milestone) => {
                const isSelected = milestone.id === activeMilestone.id;
                return (
                  <button
                    key={milestone.id}
                    type="button"
                    onClick={() => setSelectedMilestoneId(milestone.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                      isSelected ? 'bg-slate-50' : 'bg-white hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                      <span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums">
                          {milestone.id}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{milestone.horizon}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{milestone.track}</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {milestone.window}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <span
                        className={`text-sm sm:text-base ${
                          isSelected ? 'font-semibold text-blue-700' : 'font-medium text-slate-900'
                        }`}
                      >
                        {milestone.title}
                      </span>
                      <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                        {milestone.deliverables.length} deliverables
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Milestone Specification */}
            <aside
              aria-label="Selected milestone specification"
              className="lg:col-span-5 border border-slate-200 rounded-lg p-6 sm:p-7 bg-[#fbfbfc]"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono font-medium text-blue-700 tabular-nums">
                  {activeMilestone.id} · {activeMilestone.horizon}
                </span>
                <span className="font-mono tabular-nums text-slate-700">
                  {activeMilestone.window}
                </span>
              </div>

              <h3 className="mt-2 text-xl font-semibold text-slate-900">
                {activeMilestone.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500">Engineering Track: {activeMilestone.track}</p>

              <div className="mt-6 pt-5 border-t border-slate-200">
                <h4 className="text-xs font-medium text-slate-500 mb-3">
                  Key Architectural Deliverables
                </h4>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  {activeMilestone.deliverables.map((item) => (
                    <li key={item} className="leading-relaxed flex gap-2.5">
                      <span className="font-mono text-xs text-blue-700 mt-0.5" aria-hidden="true">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200">
                <h4 className="text-xs font-medium text-slate-500 mb-1.5">
                  Mandatory Engineering Exit Gate
                </h4>
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {activeMilestone.exitGate}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200">
                <h4 className="text-xs font-medium text-slate-500 mb-2">Upstream Dependencies</h4>
                {activeMilestone.dependencies.length === 0 ? (
                  <p className="text-xs text-slate-500">Foundational root milestone (no upstream prerequisites).</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {activeMilestone.dependencies.map((dep) => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => handleSelectDependency(dep)}
                        className="px-2.5 py-1 text-xs font-mono text-blue-700 bg-white border border-slate-200 hover:border-blue-700 rounded transition-colors cursor-pointer"
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
