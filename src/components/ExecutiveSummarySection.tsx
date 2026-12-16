import { useState } from 'react';
import { ArrowRight, Layers } from 'lucide-react';
import { EXECUTIVE_METRICS, EXECUTIVE_SUMMARY } from '../data/condorData';

const HERO_IMAGE_PATH = '/src/assets/images/condor_nexus_architecture_1797364260915.jpg';

export function ExecutiveSummarySection() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section id="executive-summary" className="pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Two-column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-500 mb-4">
                Office of the Chief Technology Officer · Strategic Architecture Blueprint
              </p>
              <h1
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-slate-900 leading-[1.12] max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                {EXECUTIVE_SUMMARY.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {EXECUTIVE_SUMMARY.subtitle}
              </p>

              <div className="mt-8 pt-6 border-t border-slate-200 max-w-2xl">
                <h2 className="text-sm font-semibold text-slate-900 mb-2">
                  Architectural Thesis
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {EXECUTIVE_SUMMARY.ctoThesis}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#product-vision"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                <span>Explore 7 Product Pillars</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#product-roadmap"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-900 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Inspect Delivery Roadmap</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <figure className="flex-1 flex flex-col bg-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Isometric architectural rendering of the Condor Nexus AI Operating System layered cognitive and execution kernel"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="w-full h-64 sm:h-80 lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-64 sm:h-80 lg:h-full flex flex-col items-center justify-center p-8 bg-slate-100 text-slate-500">
                  <Layers className="w-10 h-10 mb-3 text-blue-700" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-800">Condor Nexus Kernel Topology</p>
                  <p className="text-xs text-slate-500 mt-1 text-center">
                    Unified Cognitive, Memory, Execution & Governance Substrate
                  </p>
                </div>
              )}
            </figure>
            <p className="mt-2.5 text-xs text-slate-500">
              Fig. 1 — Unified multi-plane kernel uniting memory graphs, verified reasoning, and sandboxed execution.
            </p>
          </div>
        </div>

        {/* Full-width 4-column strategic horizon strip */}
        <div className="mt-12 pt-8 pb-8 border-t border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {EXECUTIVE_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="text-xs font-medium text-slate-500">{metric.label}</p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{metric.context}</p>
            </div>
          ))}
        </div>

        {/* Mission & Vision side-by-side structural comparison */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <p className="text-xs font-medium text-blue-700 mb-2">01. Core Mission</p>
            <h2 className="text-xl font-semibold text-slate-900 mb-3">
              Convert Institutional Knowledge into Verified Execution
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {EXECUTIVE_SUMMARY.mission}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <p className="text-xs font-medium text-blue-700 mb-2">02. Five-Year Vision</p>
            <h2 className="text-xl font-semibold text-slate-900 mb-3">
              The Canonical Cognitive Substrate for High-Assurance Enterprises
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              {EXECUTIVE_SUMMARY.vision}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
