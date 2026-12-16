import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  FileCode,
} from 'lucide-react';
import { SIMULATION_WORKFLOWS, LANGGRAPH_NODES } from '../data/executionEngineData';
import type { SimulationWorkflow, SimulationStep } from '../data/executionEngineTypes';

export function AgentExecutionSimulator() {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>(SIMULATION_WORKFLOWS[0].id);
  const activeWorkflow: SimulationWorkflow =
    SIMULATION_WORKFLOWS.find((w) => w.id === selectedWorkflowId) || SIMULATION_WORKFLOWS[0];

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1); // 1x, 2x, 4x
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  const steps = activeWorkflow.steps;
  const currentStep: SimulationStep = steps[currentStepIndex] || steps[0];
  const isFinished = currentStepIndex >= steps.length - 1;

  // Running cumulative metrics
  const totalTokens = steps
    .slice(0, currentStepIndex + 1)
    .reduce((acc, s) => acc + s.tokensDelta, 0);

  const totalLatencyMs = steps
    .slice(0, currentStepIndex + 1)
    .reduce((acc, s) => acc + s.latencyMs, 0);

  // Auto-play effect
  useEffect(() => {
    if (!isPlaying) return;

    if (currentStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }

    const intervalTime = Math.max(250, 1400 / playSpeed);
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
    }, intervalTime);

    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, steps.length, playSpeed]);

  // Auto-scroll terminal log
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStepIndex]);

  const handleWorkflowChange = (id: string) => {
    setSelectedWorkflowId(id);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  const handleStepForward = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Simulator Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
            Interactive Agent Execution Simulator
          </span>
          <span className="text-xs text-slate-500 font-mono">
            LangGraph StateGraph Stepper · Firecracker Sandbox · Live Self-Correction Loop
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Multi-Agent Execution & Self-Correction Simulator
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-4xl leading-relaxed">
          Trigger simulated multi-agent tool workflows, inspect live StateGraph transitions in real-time,
          observe empirical Firecracker sandbox failures, and inspect diagnostic code self-correction diffs.
        </p>

        {/* Workflow Switcher & Player Controls Bar */}
        <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-lg border border-slate-200 shadow-xs">
          {/* Workflow Picker */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Scenario:
            </span>
            {SIMULATION_WORKFLOWS.map((wf) => {
              const isSelected = wf.id === selectedWorkflowId;
              return (
                <button
                  key={wf.id}
                  type="button"
                  title={wf.title}
                  onClick={() => handleWorkflowChange(wf.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {wf.id === 'workflow-auth-refactor' ? 'OIDC Auth Refactoring' : 'Zero-Day CVE Triage'}
                </button>
              );
            })}
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center gap-2">
            {isPlaying ? (
              <button
                type="button"
                onClick={() => setIsPlaying(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded transition-colors cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (isFinished) setCurrentStepIndex(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-700 hover:bg-blue-800 text-white rounded transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isFinished ? 'Re-Run' : 'Run Simulation'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStepForward}
              disabled={isFinished}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded transition-colors disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>Step</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 border-l border-slate-200 pl-2 text-xs font-mono">
              {[1, 2, 4].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaySpeed(spd)}
                  className={`px-1.5 py-0.5 rounded text-[11px] ${
                    playSpeed === spd
                      ? 'bg-slate-900 text-white font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Telemetry KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Progress</span>
          <div className="text-xl font-bold font-mono text-slate-900 mt-0.5">
            Step {currentStepIndex + 1} / {steps.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {isFinished ? 'Execution Complete' : `Active Node: ${currentStep.nodeName.split(' ')[0]}`}
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Total Tokens</span>
          <div className="text-xl font-bold font-mono text-blue-700 mt-0.5">
            {totalTokens.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            +{currentStep.tokensDelta} tokens this step
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Cumulative Latency</span>
          <div className="text-xl font-bold font-mono text-purple-700 mt-0.5">
            {(totalLatencyMs / 1000).toFixed(2)}s
          </div>
          <div className="text-xs text-slate-500 mt-1">
            +{currentStep.latencyMs}ms step latency
          </div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-xs">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">MicroVM Sandbox</span>
          <div className="text-base font-bold font-mono mt-0.5">
            {currentStep.sandboxStatus === 'Assertion Error' ? (
              <span className="text-rose-600 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> Error (Retry)
              </span>
            ) : currentStep.sandboxStatus === 'Tests Passed' ? (
              <span className="text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Tests Passed
              </span>
            ) : (
              <span className="text-slate-600">Clean Memory</span>
            )}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {currentStep.isSelfCorrectionAttempt ? 'Self-Correction Active' : 'Nominal Pass'}
          </div>
        </div>
      </div>

      {/* Main Simulation View: LangGraph Nodes Visualizer & Active Step Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* StateGraph Visual Node Pipeline */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-mono font-bold text-slate-900 uppercase">
              StateGraph Topology
            </span>
            <span className="text-[11px] font-mono text-slate-500">Live Active Node</span>
          </div>

          <div className="space-y-2">
            {LANGGRAPH_NODES.map((node) => {
              const isActive = currentStep.nodeId === node.id;
              return (
                <div
                  key={node.id}
                  className={`p-3 rounded border transition-all ${
                    isActive
                      ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                      : 'bg-slate-50 border-slate-200 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold font-mono ${
                        isActive ? 'text-blue-900' : 'text-slate-700'
                      }`}
                    >
                      {node.name}
                    </span>
                    {isActive && (
                      <span className="flex items-center gap-1 text-[10px] font-mono font-semibold text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-200">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">{node.role}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Step Details & Live Terminal Logs */}
        <div className="lg:col-span-8 space-y-6">
          {/* Active Step Card */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                  Current Execution Step {currentStep.stepIndex}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {currentStep.nodeName}
                </h3>
              </div>
              {currentStep.toolCalled && (
                <span className="text-xs font-mono text-purple-700 bg-purple-50 px-2 py-1 rounded border border-purple-200">
                  Tool: {currentStep.toolCalled}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {currentStep.actionDescription}
            </p>

            {/* Live Streaming Terminal */}
            <div className="bg-slate-950 text-slate-200 rounded-lg border border-slate-800 p-4 font-mono text-xs overflow-hidden">
              <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2 mb-2">
                <span className="text-[11px] font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  Execution Event Stream
                </span>
                <span className="text-[10px] text-slate-500">WSS runs:telemetry:live</span>
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-2 text-[11px] leading-relaxed text-slate-300">
                {steps.slice(0, currentStepIndex + 1).map((s, idx) => {
                  const elapsedMs = steps.slice(0, idx + 1).reduce((sum, item) => sum + item.latencyMs, 0);
                  const formattedOffset = `+${(elapsedMs / 1000).toFixed(2)}s`;
                  return (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-slate-500 shrink-0 tabular-nums">
                        [{formattedOffset}]
                      </span>
                      <span
                        className={
                          s.sandboxStatus === 'Assertion Error'
                            ? 'text-rose-400'
                            : s.isSelfCorrectionAttempt
                            ? 'text-amber-300'
                            : idx === currentStepIndex
                            ? 'text-emerald-400 font-bold'
                            : 'text-slate-300'
                        }
                      >
                        {s.logMessage}
                      </span>
                    </div>
                  );
                })}
                <div ref={terminalBottomRef} />
              </div>
            </div>
          </div>

          {/* Self-Correction Loop Diff Viewer */}
          {currentStep.diffSnippet && (
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-blue-700" />
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {currentStep.diffSnippet.filename}
                  </span>
                </div>
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                    currentStep.diffSnippet.compilerError
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {currentStep.diffSnippet.compilerError
                    ? 'Attempt 1 Failed in MicroVM'
                    : 'Attempt 2 Self-Corrected & Verified'}
                </span>
              </div>

              {/* Compiler Error Banner if present */}
              {currentStep.diffSnippet.compilerError && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded text-xs space-y-1">
                  <div className="font-bold text-rose-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    Firecracker MicroVM Diagnostic Trace:
                  </div>
                  <p className="font-mono text-[11px] text-rose-800 leading-relaxed">
                    {currentStep.diffSnippet.compilerError}
                  </p>
                </div>
              )}

              {/* Critic Verdict Banner */}
              {currentStep.diffSnippet.criticVerdict && (
                <div
                  className={`p-3 rounded text-xs border ${
                    currentStep.diffSnippet.compilerError
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  <span className="font-bold block mb-0.5">Critic Verification Verdict:</span>
                  <p className="text-[11px] leading-relaxed">
                    {currentStep.diffSnippet.criticVerdict}
                  </p>
                </div>
              )}

              {/* Side-by-Side or Staged Code Diffs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                <div className="bg-slate-900 text-slate-200 p-3.5 rounded border border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-bold text-rose-400 border-b border-slate-800 pb-1">
                    BEFORE (Or Failed Attempt)
                  </div>
                  <pre className="text-[10px] leading-relaxed overflow-x-auto text-rose-200/90 whitespace-pre">
                    {currentStep.diffSnippet.beforeCode}
                  </pre>
                </div>

                <div className="bg-slate-900 text-slate-200 p-3.5 rounded border border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-400 border-b border-slate-800 pb-1">
                    AFTER (Corrected Patch)
                  </div>
                  <pre className="text-[10px] leading-relaxed overflow-x-auto text-emerald-200/90 whitespace-pre">
                    {currentStep.diffSnippet.afterCode}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
