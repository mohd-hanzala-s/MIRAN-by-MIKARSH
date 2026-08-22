import React, { useState, useRef, useEffect } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Layers,
  Play,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  ShieldAlert,
  Sun,
  Moon,
  ChevronDown,
  Presentation,
  Sparkles,
  RotateCcw,
  Link2
} from 'lucide-react';
import { MiranLogo } from './MiranLogo';
import { MIRAN_BRAND } from '../config/miranBrand';
import { exportOrgHierarchyExcel } from '../engine/exportOrgCharts';
import { openPdfDossierPrintWindow } from '../engine/exportPdfDossier';
import { useToast } from '../store/useToast';

export const Header: React.FC = () => {
  const push = useToast((s) => s.push);
  const {
    activeVersion,
    datasetVersions,
    setActiveVersion,
    setIsPresentationMode,
    exportPptxDeck,
    exportHtmlReport,
    dataQualityReport,
    employees,
    startFresh,
    setActiveTab,
    isDarkMode,
    toggleDarkMode,
    standardizedRoles,
    handleEditInNasaq
  } = useOrbit();

  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setIsExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#0B132B] border-b border-slate-200/90 dark:border-slate-800 px-6 py-2.5 text-slate-800 dark:text-slate-100 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        {/* Brand & MIKARSH Ecosystem Indicator */}
        <div className="flex items-center gap-4">
          <div
            onClick={() => setActiveTab('overview')}
            className="cursor-pointer group"
            title="MIRAN by MIKARSH — Mapping Intelligence for Role Architecture and Needs"
          >
            <MiranLogo size="md" theme={isDarkMode ? 'white' : 'dark'} />
          </div>

          {/* Tagline Badge */}
          <div className="hidden xl:flex items-center px-3 py-1 rounded-xl bg-teal-500/10 border border-teal-500/20 text-[11px] font-bold text-teal-700 dark:text-teal-300">
            <span>See Your Roles. Shape Your Organization by MIKARSH.</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Start Fresh Button */}
          {employees.length > 0 && (
            <button
              onClick={() => {
                startFresh();
                push('Workspace reset to blank state', 'info');
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Clear active data and start fresh"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh</span>
            </button>
          )}

          {/* Dataset Version Selector */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1">
            <Layers className="w-3.5 h-3.5 text-[#0F766E]" />
            <select
              value={activeVersion}
              onChange={e => setActiveVersion(e.target.value)}
              className="bg-transparent text-xs text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
            >
              {datasetVersions.map(v => (
                <option key={v.version} value={v.version} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                  {v.name} ({v.recordCount} people)
                </option>
              ))}
            </select>
            {dataQualityReport.isReadyToAnalyze ? (
              <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold pl-1.5 border-l border-slate-200 dark:border-slate-700">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Audited
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[11px] text-amber-600 font-semibold pl-1.5 border-l border-slate-200 dark:border-slate-700">
                <ShieldAlert className="w-3 h-3 text-amber-600" />
                {dataQualityReport.errorRecordsCount} Flags
              </span>
            )}
          </div>

          {/* Single Unified Export Button */}
          <div className="relative" ref={exportRef}>
            <button
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-all flex items-center gap-2 shadow-xs cursor-pointer"
              title="Export Reports and Workforce Model"
            >
              <Download className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>Export</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${isExportOpen ? 'rotate-180' : ''}`} />
            </button>

            {isExportOpen && (
              <div className="absolute right-0 top-full mt-2 w-68 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="text-[10px] font-mono font-bold text-slate-400 px-3 py-1 uppercase tracking-wider">
                  Deliverable Exports
                </div>

                {/* 1. Interactive HTML Report */}
                <button
                  onClick={() => {
                    setIsExportOpen(false);
                    exportHtmlReport();
                  }}
                  className="w-full p-2 rounded-xl hover:bg-teal-50/70 dark:hover:bg-slate-800 text-left flex items-start gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-[#0F766E]">Interactive Report (.html)</div>
                    <div className="text-[10.5px] text-slate-500">Board-ready intelligence package</div>
                  </div>
                </button>

                {/* 2. PowerPoint Deck */}
                <button
                  onClick={() => {
                    setIsExportOpen(false);
                    exportPptxDeck();
                  }}
                  className="w-full p-2 rounded-xl hover:bg-blue-50/70 dark:hover:bg-slate-800 text-left flex items-start gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Presentation className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600">PowerPoint Deck (.pptx)</div>
                    <div className="text-[10.5px] text-slate-500">20" x 11.25" executive slides</div>
                  </div>
                </button>

                {/* 3. Excel Census + Org Hierarchy */}
                <button
                  onClick={() => {
                    setIsExportOpen(false);
                    exportOrgHierarchyExcel(employees, standardizedRoles);
                    push('Workforce census + org hierarchy exported', 'success');
                  }}
                  className="w-full p-2 rounded-xl hover:bg-emerald-50/70 dark:hover:bg-slate-800 text-left flex items-start gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-emerald-600">Workforce Census + Org Hierarchy (.xlsx)</div>
                    <div className="text-[10.5px] text-slate-500">Normalized roster, resolved managers, data quality</div>
                  </div>
                </button>

                {/* 4. Executive PDF Dossier */}
                <button
                  onClick={() => {
                    setIsExportOpen(false);
                    openPdfDossierPrintWindow(employees, standardizedRoles, activeVersion);
                    push('Opening print-ready Executive Dossier...', 'info');
                  }}
                  className="w-full p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800 text-left flex items-start gap-2.5 transition-all cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-purple-600">Executive PDF Dossier (.pdf)</div>
                    <div className="text-[10.5px] text-slate-500">Vector print-ready briefing document</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Link / Edit in NASAQ Studio */}
          <button
            onClick={handleEditInNasaq}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/80 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
            title="Link & Edit in NASAQ Studio"
          >
            <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden xl:inline">NASAQ Studio</span>
          </button>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 hover:text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600 fill-slate-600" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {/* Present Button */}
          <button
            onClick={() => setIsPresentationMode(true)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0B132B] dark:bg-[#0F766E] hover:bg-slate-800 text-white shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#2DD4BF] dark:text-white" />
            <span>Present</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
