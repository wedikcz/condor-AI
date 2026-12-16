import { useState } from 'react';
import { Database } from 'lucide-react';
import { PRODUCT_PILLARS, USER_PERSONAS } from '../data/condorData';

const MEMORY_IMAGE_PATH = '/src/assets/images/condor_memory_substrate_1797364260310.jpg';

export function ProductVisionSection() {
  const [selectedPillarId, setSelectedPillarId] = useState<string>(PRODUCT_PILLARS[0].id);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(USER_PERSONAS[0].id);
  const [memoryImageFailed, setMemoryImageFailed] = useState(false);

  const activePillar =
    PRODUCT_PILLARS.find((p) => p.id === selectedPillarId) ?? PRODUCT_PILLARS[0];
  const activePersona =
    USER_PERSONAS.find((p) => p.id === selectedPersonaId) ?? USER_PERSONAS[0];

  return (
    <section id="product-vision" className="py-16 sm:py-20 border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Section 02 · Product Vision & Core Architecture Pillars
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Seven Unified Subsystems Sharing One Cognitive Substrate
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Rather than shipping seven disconnected AI applications, Condor Nexus exposes seven specialized capabilities over a single memory graph, execution sandbox, and policy control plane.
          </p>
        </div>

        {/* Interactive 7-Pillar Inspector */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div
            role="tablist"
            aria-label="Core product pillars"
            className="lg:col-span-5 flex flex-col border border-slate-200 rounded-lg divide-y divide-slate-200 bg-[#fbfbfc]"
          >
            {PRODUCT_PILLARS.map((pillar) => {
              const isSelected = pillar.id === activePillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPillarId(pillar.id)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-white text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm leading-snug">
                      <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                        {pillar.index}
                      </span>
                      {pillar.name}
                    </span>
                    <span
                      className={`text-xs shrink-0 whitespace-nowrap ${
                        isSelected ? 'text-blue-700 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {isSelected ? 'Active' : pillar.domainOrigin}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={activePillar.name}
            className="lg:col-span-7 border border-slate-200 rounded-lg p-6 sm:p-8 bg-white"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
              <span className="font-mono tabular-nums text-blue-700 font-medium">
                Pillar {activePillar.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePillar.domainOrigin}</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-semibold text-slate-900">
              {activePillar.name}
            </h3>
            <p className="mt-3 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {activePillar.thesis}
            </p>

            <dl className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <dt className="text-xs font-medium text-slate-500">Architectural Primitive</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {activePillar.architecturalPrimitive}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Reliability & SLA Target</dt>
                <dd className="mt-1 text-sm font-mono tabular-nums text-slate-900">
                  {activePillar.reliabilityTarget}
                </dd>
              </div>
            </dl>

            <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">Primary Interfaces</h4>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {activePillar.interfaces.map((iface) => (
                    <li key={iface}>{iface}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-2">Cross-Pillar Synergies</h4>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activePillar.synergies.map((syn) => (
                    <li key={syn} className="leading-snug">
                      {syn}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200">
              <h4 className="text-xs font-medium text-slate-500 mb-1.5">Failure Mode Mitigation</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                {activePillar.failureMitigation}
              </p>
            </div>
          </div>
        </div>

        {/* User Personas & Memory Substrate Pair */}
        <div className="mt-16 pt-14 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h3 className="text-xl font-semibold text-slate-900">
              Target Enterprise User Personas
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Condor Nexus serves five distinct technical, analytical, and governance roles over one permissioned graph.
            </p>

            <figure className="mt-6 border border-slate-200 rounded-lg overflow-hidden bg-slate-100">
              {!memoryImageFailed ? (
                <img
                  src={MEMORY_IMAGE_PATH}
                  alt="Scientific rendering of the Condor Nexus tri-partite bi-temporal enterprise knowledge graph"
                  referrerPolicy="no-referrer"
                  onError={() => setMemoryImageFailed(true)}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] flex flex-col items-center justify-center p-6 text-slate-500">
                  <Database className="w-8 h-8 mb-2 text-blue-700" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-800">Bi-Temporal Knowledge Lattice</p>
                </div>
              )}
            </figure>
            <p className="mt-2 text-xs text-slate-500">
              Fig. 2 — Tri-partite Episodic, Semantic, and Procedural memory lattice with pre-ranking ACL enforcement.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div
              role="tablist"
              aria-label="User personas"
              className="flex flex-wrap gap-2 pb-4 border-b border-slate-200"
            >
              {USER_PERSONAS.map((persona) => {
                const isSelected = persona.id === activePersona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedPersonaId(persona.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {persona.shortLabel}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              aria-label={activePersona.role}
              className="mt-6 border border-slate-200 rounded-lg p-6 sm:p-7 bg-[#fbfbfc]"
            >
              <p className="text-xs text-slate-500 mb-1">{activePersona.segment}</p>
              <h4 className="text-lg font-semibold text-slate-900">{activePersona.role}</h4>

              <dl className="mt-5 space-y-4">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Primary Structural Pain</dt>
                  <dd className="mt-1 text-sm text-slate-700 leading-relaxed">
                    {activePersona.primaryPain}
                  </dd>
                </div>
                <div className="pt-4 border-t border-slate-200">
                  <dt className="text-xs font-medium text-slate-500">Daily Condor Nexus Loop</dt>
                  <dd className="mt-1 text-sm text-slate-700 leading-relaxed">
                    {activePersona.dailyWorkflow}
                  </dd>
                </div>
                <div className="pt-4 border-t border-slate-200">
                  <dt className="text-xs font-medium text-slate-500">Non-Negotiable Trust Gate</dt>
                  <dd className="mt-1 text-sm text-slate-700 leading-relaxed">
                    {activePersona.trustRequirement}
                  </dd>
                </div>
                <div className="pt-4 border-t border-slate-200">
                  <dt className="text-xs font-medium text-blue-700">Target Measurable Outcome</dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {activePersona.targetOutcome}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
