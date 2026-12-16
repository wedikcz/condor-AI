import { useState } from 'react';
import { Check, Download, FileCode, FileText, Printer, X } from 'lucide-react';
import {
  buildCompleteDossierMarkdown,
  exportCompleteDossierJson,
  generateDossierPrintableHtml,
} from '../data/condorLogic';

interface ExportDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExportDossierModal({ isOpen, onClose }: ExportDossierModalProps) {
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportMarkdown = () => {
    const md = buildCompleteDossierMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-nexus-ai-complete-cto-prd.md';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadStatus('markdown');
    window.setTimeout(() => setDownloadStatus(null), 3000);
  };

  const handleExportJson = () => {
    const jsonStr = exportCompleteDossierJson();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'condor-nexus-ai-architecture-dossier.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadStatus('json');
    window.setTimeout(() => setDownloadStatus(null), 3000);
  };

  const handleExportPdf = () => {
    const htmlContent = generateDossierPrintableHtml();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      setDownloadStatus('pdf');
      window.setTimeout(() => setDownloadStatus(null), 3000);
    } else {
      // Fallback if popups are blocked: download the printable HTML file
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'condor-nexus-ai-dossier-print.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadStatus('pdf');
      window.setTimeout(() => setDownloadStatus(null), 3000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-lg shadow-xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-mono text-blue-700 font-semibold">
              Multi-Format Executive Export
            </div>
            <h2 id="export-modal-title" className="text-xl font-semibold text-slate-900 mt-1">
              Export Architecture Dossier &amp; Specifications
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Download the entire 16-section technical architecture, Series A PRD, PostgreSQL DDL,
              gRPC contracts, and Agent Gateway specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Export Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: Markdown */}
          <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-lg flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Markdown (.md)</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Full technical dossier with tables, Mermaid diagrams, DDL, and code listings. Ideal
                for GitHub, Notion, or internal wikis.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer transition-colors"
            >
              {downloadStatus === 'markdown' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Exported .md</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download .md</span>
                </>
              )}
            </button>
          </div>

          {/* Card 2: Structured JSON */}
          <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-lg flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                <FileCode className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Structured JSON</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Machine-readable schema containing all 15 dossiers, DB tables, memory scopes,
                agents, API routes, and platform specs.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md cursor-pointer transition-colors"
            >
              {downloadStatus === 'json' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Exported .json</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download .json</span>
                </>
              )}
            </button>
          </div>

          {/* Card 3: Print / PDF Dossier */}
          <div className="p-4 bg-[#fbfbfc] border border-slate-200 rounded-lg flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="w-9 h-9 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Printer className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">Executive PDF</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Opens an executive print-ready view with proper typography and page breaks ready to
                Save as PDF or print.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportPdf}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-md cursor-pointer transition-colors"
            >
              {downloadStatus === 'pdf' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Print Triggered</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Condor Nexus AI v2.4.0 · Office of the CTO</span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-700 hover:text-slate-900 font-medium cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
