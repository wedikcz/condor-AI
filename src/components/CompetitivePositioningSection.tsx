import { COMPETITIVE_MATRIX, STRATEGIC_MOATS } from '../data/condorData';

export function CompetitivePositioningSection() {
  return (
    <section id="competitive-positioning" className="py-16 sm:py-20 bg-[#fbfbfc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Section 05 · Competitive Positioning & Defensibility
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Why Condor Nexus Wins Against Point AI Categories
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Incumbents optimize isolated vertical surfaces—chat threads, local IDE completions, or read-only search. Condor Nexus captures the system-of-action layer where memory, verification, and governed automation compound.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="mt-10 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                  <th className="py-3.5 px-4 min-w-[160px]">Dimension</th>
                  <th className="py-3.5 px-4 min-w-[220px] text-blue-700 bg-blue-50/40">
                    Condor Nexus AI
                  </th>
                  <th className="py-3.5 px-4 min-w-[190px]">Frontier Chat Assistants</th>
                  <th className="py-3.5 px-4 min-w-[190px]">AI Coding IDEs</th>
                  <th className="py-3.5 px-4 min-w-[190px]">OSS Agent Frameworks</th>
                  <th className="py-3.5 px-4 min-w-[190px]">Enterprise RAG Search</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {COMPETITIVE_MATRIX.map((row) => (
                  <tr key={row.dimension} className="align-top hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-4 font-semibold text-slate-900">{row.dimension}</td>
                    <td className="py-4 px-4 font-medium text-slate-900 bg-blue-50/20">
                      {row.condorNexus}
                    </td>
                    <td className="py-4 px-4 text-slate-600">{row.frontierChat}</td>
                    <td className="py-4 px-4 text-slate-600">{row.codingIde}</td>
                    <td className="py-4 px-4 text-slate-600">{row.agentFrameworks}</td>
                    <td className="py-4 px-4 text-slate-600">{row.enterpriseRag}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3 Compounding Moats */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STRATEGIC_MOATS.map((moat) => (
            <div key={moat.index} className="bg-white border border-slate-200 rounded-lg p-6">
              <p className="text-xs font-mono text-blue-700 font-medium mb-2">
                Moat {moat.index}
              </p>
              <h3 className="text-base font-semibold text-slate-900">{moat.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{moat.mechanism}</p>
              <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Compounding Advantage: </span>
                {moat.compoundingEffect}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
