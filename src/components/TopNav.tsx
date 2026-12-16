import { useState } from 'react';
import { Download, Check, Menu, X, Sun, Moon } from 'lucide-react';

export type DossierView =
  | 'vision'
  | 'prd'
  | 'agent-arch'
  | 'system-arch'
  | 'database-arch'
  | 'memory-engine'
  | 'execution-engine'
  | 'simulator'
  | 'deep-research'
  | 'manus-engine'
  | 'api-playground'
  | 'multi-agent'
  | 'backend-chat'
  | 'frontend-ux'
  | 'platform-repo'
  | 'agent-gateway';

interface TopNavProps {
  activeView: DossierView;
  onNavigate: (view: DossierView, anchorId?: string) => void;
  onExportBrief: () => void;
  exportSuccess: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

interface NavTarget {
  label: string;
  view: DossierView;
  anchorId?: string;
}

const NAV_ITEMS: NavTarget[] = [
  { label: 'CTO Vision', view: 'vision', anchorId: 'executive-summary' },
  { label: 'Multi-Agent', view: 'multi-agent' },
  { label: 'Backend & Chat', view: 'backend-chat' },
  { label: 'Deep Research', view: 'deep-research' },
  { label: 'API Playground', view: 'api-playground' },
];

export function TopNav({
  activeView,
  onNavigate,
  onExportBrief,
  exportSuccess,
  theme,
  onToggleTheme,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (item: NavTarget) => {
    onNavigate(item.view, item.anchorId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fbfbfc]/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick({ label: 'CTO Vision', view: 'vision', anchorId: 'executive-summary' })}
          className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded cursor-pointer"
        >
          Condor Nexus AI
        </button>

        {/* Zone 2: 5 concise single-line nav controls */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeView === item.view;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded cursor-pointer ${
                  isCurrent
                    ? 'text-slate-900 dark:text-slate-100 underline underline-offset-8 decoration-blue-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline underline-offset-8 decoration-blue-700/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions + Dark Mode Toggle + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <button
            type="button"
            onClick={onExportBrief}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            {exportSuccess ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Brief Exported</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Export Brief</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile sections"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item)}
              className="text-left py-2.5 px-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
