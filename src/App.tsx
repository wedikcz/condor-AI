import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TopNav, type DossierView } from './components/TopNav';
import { ExecutiveSummarySection } from './components/ExecutiveSummarySection';
import { ProductVisionSection } from './components/ProductVisionSection';
import { ProductStrategySection } from './components/ProductStrategySection';
import { RoadmapSection } from './components/RoadmapSection';
import { CompetitivePositioningSection } from './components/CompetitivePositioningSection';
import { SeriesAPrdView } from './components/SeriesAPrdView';
import { AgentArchitectureView } from './components/AgentArchitectureView';
import { SystemArchitectureView } from './components/SystemArchitectureView';
import { DatabaseArchitectureView } from './components/DatabaseArchitectureView';
import { LongTermMemoryView } from './components/LongTermMemoryView';
import { AutonomousExecutionEngineView } from './components/AutonomousExecutionEngineView';
import { AgentExecutionSimulator } from './components/AgentExecutionSimulator';
import { DeepResearchEngineView } from './components/DeepResearchEngineView';
import { ManusExecutionView } from './components/ManusExecutionView';
import { ApiPlaygroundView } from './components/ApiPlaygroundView';
import { MultiAgentRedisView } from './components/MultiAgentRedisView';
import { BackendArchitectureView } from './components/BackendArchitectureView';
import { FrontendArchitectureView } from './components/FrontendArchitectureView';
import { PlatformEngineeringView } from './components/PlatformEngineeringView';
import { AgentGatewayView } from './components/AgentGatewayView';
import { ExportDossierModal } from './components/ExportDossierModal';
import { buildCompleteDossierMarkdown, sliceSlidingWindow } from './data/condorLogic';

const DOSSIER_TABS: Array<{ id: DossierView; label: string; subtitle: string }> = [
  {
    id: 'vision',
    label: '01. Vision',
    subtitle: 'Strategy, 7 Pillars & Positioning',
  },
  {
    id: 'prd',
    label: '02. PRD',
    subtitle: '10-Section Product & System Spec',
  },
  {
    id: 'agent-arch',
    label: '03. Agents',
    subtitle: 'Orchestration, Reflection & Broker',
  },
  {
    id: 'system-arch',
    label: '04. Systems',
    subtitle: 'FastAPI, LangGraph & Kubernetes',
  },
  {
    id: 'database-arch',
    label: '05. PostgreSQL',
    subtitle: '19 Tables, pgvector & Backup Plan',
  },
  {
    id: 'memory-engine',
    label: '06. Memory',
    subtitle: 'Tri-Partite Bi-Temporal Graph & Redis',
  },
  {
    id: 'execution-engine',
    label: '07. Execution',
    subtitle: 'LangGraph StateGraph & Firecracker',
  },
  {
    id: 'simulator',
    label: '08. Simulator',
    subtitle: 'Live Multi-Agent Stepper & Diff',
  },
  {
    id: 'deep-research',
    label: '09. Research',
    subtitle: 'Open-Source Verifiable Search & NLI Engine',
  },
  {
    id: 'manus-engine',
    label: '10. Manus Kernel',
    subtitle: 'FSM, Human Approval, LangGraph & Recovery',
  },
  {
    id: 'api-playground',
    label: '11. API Playground',
    subtitle: 'FastAPI Tester, cURL & JSON Validator',
  },
  {
    id: 'multi-agent',
    label: '12. Multi-Agent',
    subtitle: '8 Agents, LangGraph & Redis Token Middleware',
  },
  {
    id: 'backend-chat',
    label: '13. Backend & Chat',
    subtitle: 'Python/FastAPI, gRPC Mastery & Live SSE Chat',
  },
  {
    id: 'frontend-ux',
    label: '14. Frontend & UX',
    subtitle: 'Next.js 15, Shadcn/ui, State & 5 UX Surfaces',
  },
  {
    id: 'platform-repo',
    label: '15. Platform & Repo',
    subtitle: 'Docker, K8s, Terraform, CI/CD, Observability & Adaptive gRPC',
  },
  {
    id: 'agent-gateway',
    label: '16. Agent Gateway',
    subtitle: 'Fully AI gRPC, Proxy, Webhooks & AIHack-Ops',
  },
];

const DOSSIER_WINDOW_SIZE = 8;

export default function App() {
  const [activeView, setActiveView] = useState<DossierView>('vision');
  const [dossierWindowStart, setDossierWindowStart] = useState(0);
  const [showAllDossierTabs, setShowAllDossierTabs] = useState(false);
  const [playgroundEndpointId, setPlaygroundEndpointId] = useState<string | undefined>(undefined);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('condor_theme') as 'light' | 'dark') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('condor_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const visibleDossierWindow = showAllDossierTabs
    ? sliceSlidingWindow(DOSSIER_TABS, 0, DOSSIER_TABS.length)
    : sliceSlidingWindow(DOSSIER_TABS, dossierWindowStart, DOSSIER_WINDOW_SIZE);

  const handleOpenPlayground = (endpointId?: string) => {
    setPlaygroundEndpointId(endpointId);
    handleNavigate('api-playground');
  };

  const handleNavigate = (view: DossierView, anchorId?: string) => {
    setActiveView(view);
    const targetIdx = DOSSIER_TABS.findIndex((t) => t.id === view);
    if (targetIdx !== -1 && !showAllDossierTabs) {
      if (targetIdx < dossierWindowStart) {
        setDossierWindowStart(targetIdx);
      } else if (targetIdx >= dossierWindowStart + DOSSIER_WINDOW_SIZE) {
        setDossierWindowStart(Math.max(0, targetIdx - DOSSIER_WINDOW_SIZE + 1));
      }
    }
    window.setTimeout(() => {
      if (anchorId) {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 20);
  };

  const handleExportBrief = () => {
    const markdown = buildCompleteDossierMarkdown();
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-nexus-ai-complete-cto-prd.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfbfc] text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <TopNav
        activeView={activeView}
        onNavigate={handleNavigate}
        onExportBrief={() => setIsExportModalOpen(true)}
        exportSuccess={exportSuccess}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Workspace Dossier Sliding-Window Switcher */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2">
          {!showAllDossierTabs && (
            <button
              type="button"
              disabled={!visibleDossierWindow.canPrev}
              onClick={() => setDossierWindowStart((prev) => Math.max(0, prev - 1))}
              aria-label="Slide dossier menu left"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-[#fbfbfc] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <div
            role="tablist"
            aria-label="Dossier documents"
            className={`min-w-0 flex-1 flex items-center gap-1.5 overflow-x-auto ${
              showAllDossierTabs ? 'flex-wrap' : 'flex-nowrap'
            }`}
          >
            {visibleDossierWindow.items.map((tab) => {
              const isSelected = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  title={tab.subtitle}
                  aria-selected={isSelected}
                  onClick={() => handleNavigate(tab.id)}
                  className={`px-2.5 py-1.5 text-left rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-blue-700 text-white border-slate-900 dark:border-blue-700'
                      : 'bg-[#fbfbfc] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="text-xs font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {!showAllDossierTabs && (
            <button
              type="button"
              disabled={!visibleDossierWindow.canNext}
              onClick={() => setDossierWindowStart((prev) => prev + 1)}
              aria-label="Slide dossier menu right"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 bg-[#fbfbfc] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-35 shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAllDossierTabs((prev) => !prev)}
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-[#fbfbfc] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showAllDossierTabs ? 'Window (8)' : `All (${DOSSIER_TABS.length})`}
          </button>
        </div>
      </div>

      <main className="flex-1">
        {activeView === 'vision' && (
          <>
            <ExecutiveSummarySection />
            <ProductVisionSection />
            <ProductStrategySection />
            <RoadmapSection />
            <CompetitivePositioningSection />
          </>
        )}

        {activeView === 'prd' && <SeriesAPrdView />}

        {activeView === 'agent-arch' && <AgentArchitectureView />}

        {activeView === 'system-arch' && <SystemArchitectureView />}

        {activeView === 'database-arch' && <DatabaseArchitectureView />}

        {activeView === 'memory-engine' && <LongTermMemoryView />}

        {activeView === 'execution-engine' && <AutonomousExecutionEngineView />}

        {activeView === 'simulator' && <AgentExecutionSimulator />}

        {activeView === 'deep-research' && <DeepResearchEngineView />}

        {activeView === 'manus-engine' && (
          <ManusExecutionView onOpenPlayground={handleOpenPlayground} />
        )}

        {activeView === 'api-playground' && (
          <ApiPlaygroundView initialEndpointId={playgroundEndpointId} />
        )}

        {activeView === 'multi-agent' && <MultiAgentRedisView />}

        {activeView === 'backend-chat' && <BackendArchitectureView />}

        {activeView === 'frontend-ux' && <FrontendArchitectureView />}

        {activeView === 'platform-repo' && (
          <PlatformEngineeringView onOpenExportModal={() => setIsExportModalOpen(true)} />
        )}

        {activeView === 'agent-gateway' && <AgentGatewayView />}
      </main>

      <ExportDossierModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>Condor Nexus AI · Executive Architecture Dossier: CTO Vision, PRD, Systems, Database, Memory, Manus Kernel &amp; Deep Research Engine</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('vision', 'executive-summary')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              CTO Vision
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('agent-arch')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Agent Arch
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('system-arch')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Systems
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('database-arch')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              PostgreSQL
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('memory-engine')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Memory Engine
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('execution-engine')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Execution Engine
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('simulator')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Live Simulator
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('deep-research')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Deep Research
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('manus-engine')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Manus Kernel
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('api-playground')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              API Playground
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('multi-agent')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Multi-Agent
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('backend-chat')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Backend &amp; Chat
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('frontend-ux')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Frontend &amp; UX
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('platform-repo')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Platform &amp; Repo
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('agent-gateway')}
              className="text-blue-700 hover:text-blue-800 font-semibold cursor-pointer"
            >
              Agent Gateway &amp; Proxy
            </button>
            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              className="text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
            >
              Export Dossier (PDF / JSON / .md)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
