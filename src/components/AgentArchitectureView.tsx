import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ORCHESTRATION_NODES,
  SELF_CORRECTION_STAGES,
  SELF_CORRECTION_TRACES,
  TOOL_EXECUTION_PIPELINE,
  TOOL_RISK_TIERS,
} from '../data/prdData';

export function AgentArchitectureView() {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(ORCHESTRATION_NODES[0].id);
  const [selectedTraceId, setSelectedTraceId] = useState<string>(SELF_CORRECTION_TRACES[0].id);
  const [isPlayingSimulation, setIsPlayingSimulation] = useState<boolean>(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const activeNode =
    ORCHESTRATION_NODES.find((n) => n.id === selectedNodeId) ?? ORCHESTRATION_NODES[0];
  const activeTrace =
    SELF_CORRECTION_TRACES.find((t) => t.id === selectedTraceId) ?? SELF_CORRECTION_TRACES[0];

  // Auto-step through the LangGraph nodes during simulation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlayingSimulation) {
      timer = setInterval(() => {
        setActiveStepIndex((prev) => {
          const next = (prev + 1) % ORCHESTRATION_NODES.length;
          setSelectedNodeId(ORCHESTRATION_NODES[next].id);
          return next;
        });
      }, 1600);
    }
    return () => clearInterval(timer);
  }, [isPlayingSimulation]);

  return (
    <section
      aria-label="Autonomous Agent System Technical Architecture"
      className="py-12 sm:py-16 bg-[#fbfbfc]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Architecture Header */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <p className="text-xs font-mono text-blue-700 font-medium mb-2">
            Office of the CTO · Technical Architecture Specification
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900">
            Autonomous Agent System — Distributed Execution Architecture
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Production architecture for Condor Nexus autonomous agents—replacing brittle prompt loops with event-sourced durable DAG orchestration, deterministic oracle self-correction, and zero-trust capability-scoped API execution.
          </p>
        </div>

        {/* Part A: Multi-Agent Orchestration Topology with Framer Motion */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-3xl">
              <p className="text-xs font-mono text-slate-500 mb-1">Subsystem 01</p>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
                Multi-Agent Orchestration & Durable State Topology
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Every goal executes as a checkpointed DAG supervised by a hierarchical planner. Specialist agents are stateless, role-isolated workers communicating through an MVCC bi-temporal scratchpad and gated by a zero-trust capability broker.
              </p>
            </div>

            {/* Live Interactive LangGraph Stepper Control */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlayingSimulation(!isPlayingSimulation);
                  if (!isPlayingSimulation) {
                    const currentIndex = ORCHESTRATION_NODES.findIndex(n => n.id === selectedNodeId);
                    setActiveStepIndex(currentIndex >= 0 ? currentIndex : 0);
                  }
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-all cursor-pointer ${
                  isPlayingSimulation
                    ? 'bg-amber-50 text-amber-800 border-amber-300 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isPlayingSimulation ? 'bg-amber-500 animate-ping' : 'bg-slate-400'}`} />
                {isPlayingSimulation ? 'Pause DAG Traversal' : 'Simulate LangGraph Run'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const currIdx = ORCHESTRATION_NODES.findIndex(n => n.id === selectedNodeId);
                  const nextIdx = (currIdx + 1) % ORCHESTRATION_NODES.length;
                  setSelectedNodeId(ORCHESTRATION_NODES[nextIdx].id);
                  setActiveStepIndex(nextIdx);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Next Node →
              </button>
            </div>
          </div>

          {/* Interactive SVG Architecture Schematic with Framer Motion Elements */}
          <div className="border border-slate-200 rounded-lg bg-[#fbfbfc] p-4 sm:p-6 overflow-x-auto relative">
            <svg
              viewBox="0 0 920 300"
              role="img"
              aria-label="Condor Nexus multi-agent orchestration topology diagram with animated transitions"
              className="w-full min-w-[680px] h-auto select-none"
            >
              <defs>
                <marker
                  id="arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                </marker>
                <marker
                  id="arrow-active"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
                </marker>
              </defs>

              {/* Static Backing Edges */}
              <line x1="250" y1="68" x2="340" y2="68" stroke="#cbd5e1" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <line x1="560" y1="68" x2="650" y2="68" stroke="#cbd5e1" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <line x1="450" y1="108" x2="450" y2="178" stroke="#cbd5e1" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <line x1="250" y1="220" x2="340" y2="220" stroke="#cbd5e1" strokeWidth="1.5" markerEnd="url(#arrow)" />
              <line x1="560" y1="220" x2="650" y2="220" stroke="#cbd5e1" strokeWidth="1.5" markerEnd="url(#arrow)" />

              {/* Animated Pulse Edges when simulation is active */}
              {isPlayingSimulation && (
                <>
                  <motion.line
                    x1="250"
                    y1="68"
                    x2="340"
                    y2="68"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    animate={{ strokeDashoffset: [-16, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                  />
                  <motion.line
                    x1="560"
                    y1="68"
                    x2="650"
                    y2="68"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    animate={{ strokeDashoffset: [-16, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                  />
                  <motion.line
                    x1="450"
                    y1="108"
                    x2="450"
                    y2="178"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    animate={{ strokeDashoffset: [-16, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                  />
                </>
              )}

              {/* Node 1: Supervisor */}
              <motion.g
                onClick={() => setSelectedNodeId('supervisor')}
                className="cursor-pointer"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <rect
                  x="20"
                  y="28"
                  width="230"
                  height="80"
                  rx="6"
                  fill={selectedNodeId === 'supervisor' ? '#eff6ff' : '#ffffff'}
                  stroke={selectedNodeId === 'supervisor' ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={selectedNodeId === 'supervisor' ? '2.5' : '1'}
                />
                <text x="36" y="52" fontSize="11" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  ORC-01 · Control Plane
                </text>
                <text x="36" y="74" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                  Supervisor & Planner
                </text>
                <text x="36" y="94" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                  Typed DAG compilation & budgets
                </text>
                {selectedNodeId === 'supervisor' && (
                  <circle cx="236" cy="42" r="4" fill="#2563eb" />
                )}
              </motion.g>

              {/* Node 2: Temporal Runtime */}
              <motion.g
                onClick={() => setSelectedNodeId('temporal-runtime')}
                className="cursor-pointer"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <rect
                  x="340"
                  y="28"
                  width="220"
                  height="80"
                  rx="6"
                  fill={selectedNodeId === 'temporal-runtime' ? '#eff6ff' : '#ffffff'}
                  stroke={selectedNodeId === 'temporal-runtime' ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={selectedNodeId === 'temporal-runtime' ? '2.5' : '1'}
                />
                <text x="356" y="52" fontSize="11" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  ORC-02 · Durability
                </text>
                <text x="356" y="74" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                  Durable Event Engine
                </text>
                <text x="356" y="94" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                  Temporal checkpoints & replay
                </text>
                {selectedNodeId === 'temporal-runtime' && (
                  <circle cx="546" cy="42" r="4" fill="#2563eb" />
                )}
              </motion.g>

              {/* Node 3: Specialist Pool */}
              <motion.g
                onClick={() => setSelectedNodeId('specialist-pool')}
                className="cursor-pointer"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <rect
                  x="650"
                  y="28"
                  width="250"
                  height="80"
                  rx="6"
                  fill={selectedNodeId === 'specialist-pool' ? '#eff6ff' : '#ffffff'}
                  stroke={selectedNodeId === 'specialist-pool' ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={selectedNodeId === 'specialist-pool' ? '2.5' : '1'}
                />
                <text x="666" y="52" fontSize="11" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  ORC-03 · Cognitive Workers
                </text>
                <text x="666" y="74" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                  Specialist Agent Pool
                </text>
                <text x="666" y="94" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                  Coder · Researcher · Doc · Verifier
                </text>
                {selectedNodeId === 'specialist-pool' && (
                  <circle cx="886" cy="42" r="4" fill="#2563eb" />
                )}
              </motion.g>

              {/* Node 4: Memory Scratchpad */}
              <motion.g
                onClick={() => setSelectedNodeId('memory-scratchpad')}
                className="cursor-pointer"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <rect
                  x="20"
                  y="180"
                  width="230"
                  height="80"
                  rx="6"
                  fill={selectedNodeId === 'memory-scratchpad' ? '#eff6ff' : '#ffffff'}
                  stroke={selectedNodeId === 'memory-scratchpad' ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={selectedNodeId === 'memory-scratchpad' ? '2.5' : '1'}
                />
                <text x="36" y="204" fontSize="11" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  ORC-04 · State & Provenance
                </text>
                <text x="36" y="226" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                  Bi-Temporal Scratchpad
                </text>
                <text x="36" y="246" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                  MVCC context + CAS artifact hashes
                </text>
                {selectedNodeId === 'memory-scratchpad' && (
                  <circle cx="236" cy="194" r="4" fill="#2563eb" />
                )}
              </motion.g>

              {/* Central Bus Label */}
              <rect
                x="340"
                y="180"
                width="220"
                height="80"
                rx="6"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              <text x="356" y="204" fontSize="11" fill="#475569" fontFamily="IBM Plex Mono, monospace">
                BUS · Contract Plane
              </text>
              <text x="356" y="226" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                JSON Schema & W3C Trace
              </text>
              <text x="356" y="246" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                Deterministic handoff & HITL gates
              </text>

              {/* Node 5: Capability Broker */}
              <motion.g
                onClick={() => setSelectedNodeId('capability-broker')}
                className="cursor-pointer"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              >
                <rect
                  x="650"
                  y="180"
                  width="250"
                  height="80"
                  rx="6"
                  fill={selectedNodeId === 'capability-broker' ? '#eff6ff' : '#ffffff'}
                  stroke={selectedNodeId === 'capability-broker' ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth={selectedNodeId === 'capability-broker' ? '2.5' : '1'}
                />
                <text x="666" y="204" fontSize="11" fill="#1d4ed8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  ORC-05 · Security Perimeter
                </text>
                <text x="666" y="226" fontSize="14" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                  Zero-Trust Capability Broker
                </text>
                <text x="666" y="246" fontSize="11" fill="#64748b" fontFamily="DM Sans, sans-serif">
                  60s Macaroons · MicroVM · OPA
                </text>
                {selectedNodeId === 'capability-broker' && (
                  <circle cx="886" cy="194" r="4" fill="#2563eb" />
                )}
              </motion.g>
            </svg>
          </div>

          {/* Node Selector Buttons + Specification Panel with Framer Motion AnimatePresence */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              role="tablist"
              aria-label="Orchestration topology nodes"
              className="lg:col-span-5 flex flex-col border border-slate-200 rounded-lg divide-y divide-slate-200 bg-[#fbfbfc] overflow-hidden"
            >
              {ORCHESTRATION_NODES.map((node) => {
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`relative w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 font-semibold'
                        : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeNodeIndicator"
                        className="absolute left-0 top-0 bottom-0 w-1 bg-blue-700"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-blue-700">{node.code}</span>
                      <span className="text-slate-400">{node.layer}</span>
                    </div>
                    <div className="mt-1 text-sm">{node.name}</div>
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              aria-label={activeNode.name}
              className="lg:col-span-7 border border-slate-200 rounded-lg p-6 bg-white overflow-hidden min-h-[300px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeNode.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-mono text-blue-700 font-medium">{activeNode.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeNode.layer}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{activeNode.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {activeNode.responsibility}
                  </p>

                  <dl className="mt-5 pt-5 border-t border-slate-200 space-y-4 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">State Contract</dt>
                      <dd className="mt-1 text-slate-800">{activeNode.stateContract}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Concurrency Model</dt>
                      <dd className="mt-1 text-slate-800">{activeNode.concurrencyModel}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Failure Boundary</dt>
                      <dd className="mt-1 text-slate-800">{activeNode.failureBoundary}</dd>
                    </div>
                  </dl>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Part B: Iterative Self-Correction Loops */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-mono text-slate-500 mb-1">Subsystem 02</p>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
              Iterative Self-Correction & Empirical Verification Loops
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Condor Nexus forbids blind LLM self-critique loops. Every correction cycle pairs generative repair against deterministic ground-truth oracles (compilers, unit test suites, NLI entailment checkers, and JSON Schema validators) with strict error-hash cycle breakers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {SELF_CORRECTION_STAGES.map((stage) => (
              <div key={stage.step} className="border border-slate-200 rounded-md p-4 bg-[#fbfbfc] flex flex-col justify-between">
                <div>
                  <div className="text-xs font-mono text-blue-700 font-medium mb-1">
                    Stage {stage.step}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{stage.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{stage.actor}</p>
                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {stage.mechanism}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-700">
                  <span className="font-medium text-slate-900">Exit: </span>
                  {stage.exitCondition}
                </div>
              </div>
            ))}
          </div>

          {/* Failure Recovery Trace Simulator */}
          <div className="mt-8 pt-8 border-t border-slate-200">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Deterministic Self-Correction Trace Inspector
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Select a real failure mode to inspect oracle diagnostics and bounded convergence.
                </p>
              </div>
              <div role="tablist" aria-label="Self-correction traces" className="flex flex-wrap gap-2">
                {SELF_CORRECTION_TRACES.map((trace) => {
                  const isSelected = trace.id === activeTrace.id;
                  return (
                    <button
                      key={trace.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedTraceId(trace.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {trace.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="tabpanel"
              aria-label={activeTrace.title}
              className="border border-slate-200 rounded-lg p-6 bg-[#fbfbfc] overflow-hidden"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTrace.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                    <h4 className="text-base font-semibold text-slate-900">{activeTrace.title}</h4>
                    <span className="font-mono text-xs text-blue-700 font-medium tabular-nums">
                      {activeTrace.iterationsUsed}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">1. Trigger Failure</dt>
                      <dd className="mt-1 text-slate-800">{activeTrace.triggerFailure}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">2. Deterministic Oracle Signal</dt>
                      <dd className="mt-1 font-mono text-xs text-slate-800 bg-white border border-slate-200 rounded p-2.5">
                        {activeTrace.oracleSignal}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">3. Causal Root-Cause Attribution</dt>
                      <dd className="mt-1 text-slate-800">{activeTrace.diagnosticAttribution}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">4. Targeted Corrective Action</dt>
                      <dd className="mt-1 text-slate-800">{activeTrace.correctiveAction}</dd>
                    </div>
                  </dl>

                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <p className="text-xs font-medium text-blue-700">5. Verified Convergence</p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {activeTrace.convergenceResult}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Part C: Secure API Tool Execution Plane */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="max-w-3xl mb-8">
            <p className="text-xs font-mono text-slate-500 mb-1">Subsystem 03</p>
            <h2 className="text-xl sm:text-2xl font-semibold text-slate-900">
              Secure API Tool Execution Plane & Zero-Trust Capability Broker
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Agents are untrusted proposers with zero ambient credentials. Every external API call traverses a five-stage zero-trust pipeline that validates schema contracts, evaluates OPA/Cedar policies, mints 60-second attenuated tokens, and classifies side effects before egress.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 pr-4 whitespace-nowrap">Stage</th>
                  <th className="py-3 pr-4 whitespace-nowrap">Broker Component</th>
                  <th className="py-3 pr-4">Execution Operation</th>
                  <th className="py-3 pr-4">Security Control</th>
                  <th className="py-3 text-right whitespace-nowrap">Overhead</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                {TOOL_EXECUTION_PIPELINE.map((item) => (
                  <tr key={item.step} className="align-top hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-mono text-xs text-slate-500 tabular-nums">
                      {item.step}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                      {item.component}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600 min-w-[240px]">{item.operation}</td>
                    <td className="py-3.5 pr-4 text-slate-700 min-w-[220px]">
                      {item.securityControl}
                    </td>
                    <td className="py-3.5 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                      {item.latencyOverhead}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-200">
            <h3 className="text-base font-semibold text-slate-900 mb-4">
              Side-Effect Risk Classification Matrix
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {TOOL_RISK_TIERS.map((tier) => (
                <div key={tier.tier} className="border border-slate-200 rounded-md p-5 bg-[#fbfbfc]">
                  <div className="flex items-center justify-between gap-2 text-xs mb-2">
                    <span className="font-mono font-semibold text-blue-700">{tier.tier}</span>
                    <span className="font-medium text-slate-700">{tier.classification}</span>
                  </div>
                  <dl className="mt-3 space-y-3 text-xs leading-relaxed">
                    <div>
                      <dt className="font-medium text-slate-500">Permitted Actions</dt>
                      <dd className="mt-0.5 text-slate-800">{tier.examples}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Token Attenuation</dt>
                      <dd className="mt-0.5 text-slate-800">{tier.tokenScope}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Approval Policy</dt>
                      <dd className="mt-0.5 font-medium text-slate-900">{tier.approvalPolicy}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-500">Forensic Audit</dt>
                      <dd className="mt-0.5 text-slate-700">{tier.auditRequirement}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
