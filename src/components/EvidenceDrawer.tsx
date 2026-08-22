import React, { useEffect } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  X,
  FileCheck,
  Users,
  Cpu
} from 'lucide-react';
import { Employee } from '../types';

export const EvidenceDrawer: React.FC = () => {
  const { evidenceDrawer, closeEvidenceDrawer, setActiveEmployee } = useOrbit();

  useEffect(() => {
    if (!evidenceDrawer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeEvidenceDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [evidenceDrawer, closeEvidenceDrawer]);

  if (!evidenceDrawer) return null;

  return (
    <div
      onClick={closeEvidenceDrawer}
      role="dialog"
      aria-modal="true"
      aria-label={evidenceDrawer.title}
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs flex justify-end cursor-pointer"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200 cursor-default"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
                Data Provenance & Traceability
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {evidenceDrawer.category || 'Strategic Recommendation'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {evidenceDrawer.title}
            </h2>
          </div>

          <button
            onClick={closeEvidenceDrawer}
            aria-label="Close evidence drawer"
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>


        {/* Content Body */}
        <div className="p-6 space-y-6 flex-1">
          {/* Observation */}
          {evidenceDrawer.observation && (
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                1. Observed Structural Condition
              </span>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed font-medium">
                {evidenceDrawer.observation}
              </div>
            </div>
          )}

          {/* Evidence Details */}
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>2. Empirical Workbook Evidence</span>
            </span>
            <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-200 text-xs text-blue-950 leading-relaxed">
              {evidenceDrawer.evidence}
            </div>
          </div>

          {/* Business Implication */}
          {evidenceDrawer.implication && (
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                3. Operational & Financial Implication
              </span>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {evidenceDrawer.implication}
              </div>
            </div>
          )}

          {/* Affected Employees if any */}
          {evidenceDrawer.affectedEmployees && evidenceDrawer.affectedEmployees.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span>Underlying Affected Employees ({evidenceDrawer.affectedEmployees.length})</span>
              </span>

              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {evidenceDrawer.affectedEmployees.map((emp: Employee) => (
                  <div
                    key={emp.id}
                    onClick={() => {
                      setActiveEmployee(emp);
                      closeEvidenceDrawer();
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{emp.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {emp.designation} • {emp.department}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-blue-700 font-semibold">
                      Inspect Profile →
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Affected Skills if any */}
          {evidenceDrawer.affectedSkills && evidenceDrawer.affectedSkills.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                <span>Associated Capabilities</span>
              </span>

              <div className="flex flex-wrap gap-1.5">
                {evidenceDrawer.affectedSkills.map((sk: string) => (
                  <span
                    key={sk}
                    className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span className="font-mono text-[11px]">Audit ID: ORBIT-EV-8492</span>
          <button
            onClick={closeEvidenceDrawer}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold transition-colors"
          >
            Close Audit Drawer
          </button>
        </div>
      </div>
    </div>
  );
};
