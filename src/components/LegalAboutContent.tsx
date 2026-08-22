import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import { ShieldCheck, Layers, Scale } from 'lucide-react';
import { MiranBrandLockup } from './MiranLogo';
import { MIRAN_BRAND } from '../config/miranBrand';

export const LegalAboutContent: React.FC = () => {
  const { employees, standardizedRoles, isDarkMode } = useOrbit();
  const [activeTab, setActiveTab] = useState<'about' | 'terms' | 'architecture' | 'privacy'>('about');

  return (
    <>
      {/* Tab Navigation */}
      <div className="px-5 pt-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-bold bg-white dark:bg-[#0B132B]">
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'about'
              ? 'border-teal-600 text-teal-700 dark:text-teal-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          About MIRAN
        </button>
        <button
          onClick={() => setActiveTab('terms')}
          className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'terms'
              ? 'border-teal-600 text-teal-700 dark:text-teal-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Terms of Use &amp; License
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'privacy'
              ? 'border-teal-600 text-teal-700 dark:text-teal-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Data Privacy &amp; Air-Gap
        </button>
        <button
          onClick={() => setActiveTab('architecture')}
          className={`pb-2.5 px-3 border-b-2 transition-all cursor-pointer ${
            activeTab === 'architecture'
              ? 'border-teal-600 text-teal-700 dark:text-teal-400 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Modular Architecture
        </button>
      </div>

      {/* Content Body */}
      <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs leading-relaxed">
        {activeTab === 'about' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 block">
                Product Overview
              </span>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <MiranBrandLockup height={42} theme={isDarkMode ? 'white' : 'dark'} />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                  <strong>MIRAN</strong> stands for <em>{MIRAN_BRAND.acronym}</em>.
                  An enterprise organizational intelligence and workforce architecture platform focused on job architecture, capability networks, role duplication analysis, and strategic organizational design.
                </p>
                <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                  {MIRAN_BRAND.tagline}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-center justify-between">
              <div>
                <span className="font-extrabold text-teal-900 dark:text-teal-200 block text-sm">
                  by MIKARSH
                </span>
                <span className="text-[11px] text-teal-700 dark:text-teal-400">
                  Proprietary Organizational Intelligence &amp; Architecture Platform
                </span>
              </div>
              <span className="font-mono text-[10.5px] px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 font-bold">
                v2.4.0 Live
              </span>
            </div>
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                1. Proprietary Rights &amp; Copyright Notice
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                All intellectual property rights, trademarks, algorithms, taxonomy models, and brand assets associated with <strong>MIRAN</strong> and <strong>MIKARSH</strong> are the exclusive property of <strong>MIKARSH</strong>.
              </p>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                Copyright © 2026 MIKARSH. All Rights Reserved.
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                2. Licensee Deliverable &amp; Data Ownership
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                The licensee retains 100% unrestricted intellectual ownership of all uploaded workforce data, employee census records, custom organization charts, PowerPoint (.pptx) decks, Excel (.xlsx) workbooks, and exported HTML reports produced with this software.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                3. Enterprise Terms of Use
              </h3>
              <p className="text-slate-600 dark:text-slate-300">
                This software is licensed for internal organizational design, workforce modeling, executive presentations, and restructuring analysis. Unauthorized decompilation or distribution of core engine binaries is strictly prohibited.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                  100% Air-Gapped Local Privacy Guarantee
                </h3>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                  Your employee census and organizational data never leaves your computer.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white">Zero Cloud Ingestion</h4>
              <p className="text-slate-600 dark:text-slate-300">
                All parsing, tree calculations, D3 layout algorithms, and presentation exports run strictly within your local Windows application runtime. No external telemetries or third-party tracking scripts are executed.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="font-bold text-slate-900 dark:text-white">Local Storage &amp; Encryption</h4>
              <p className="text-slate-600 dark:text-slate-300">
                Autosaves and scenario drafts are persisted only in your machine's local application storage and can be wiped instantly at any time via the <strong>Start Fresh / Clear</strong> controls.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 space-y-2">
              <div className="flex items-center gap-2 text-teal-900 dark:text-teal-200 font-bold text-sm">
                <Layers className="w-4 h-4 text-teal-600" />
                <span>Modular Enterprise Platform Architecture</span>
              </div>
              <p className="text-[11px] text-teal-700 dark:text-teal-300 leading-relaxed">
                MIRAN is built on a modular workforce core that connects People, Work Universe, Roles, Capabilities, and Talent into a unified intelligence ecosystem.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-slate-900 dark:text-white">Core Modules Included:</h4>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between text-teal-600 font-bold">
                  <span>1. Workforce Census</span>
                  <span>{employees.length.toLocaleString()} Incumbents</span>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                <div className="flex items-center justify-between text-teal-600 font-bold">
                  <span>2. Role Architecture</span>
                  <span>{standardizedRoles.length} Standardized Roles</span>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                <div className="flex items-center justify-between text-teal-600 font-bold">
                  <span>3. Org Structure Architecture</span>
                  <span>Interactive Hierarchy</span>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
                <div className="flex items-center justify-between text-teal-600 font-bold">
                  <span>4. Talent &amp; Succession</span>
                  <span>5-Framework Strategic Suite</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default LegalAboutContent;
