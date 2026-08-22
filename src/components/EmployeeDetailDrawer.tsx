import React, { useEffect } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  X,
  Award,
  Cpu,
  Target,
  ShieldCheck
} from 'lucide-react';

export const EmployeeDetailDrawer: React.FC = () => {
  const { activeEmployee, setActiveEmployee, openEvidenceDrawer } = useOrbit();

  useEffect(() => {
    if (!activeEmployee) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEmployee(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEmployee, setActiveEmployee]);

  if (!activeEmployee) return null;

  const emp = activeEmployee;

  return (
    <div
      onClick={() => setActiveEmployee(null)}
      role="dialog"
      aria-modal="true"
      aria-label={`Employee profile — ${emp.name}`}
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-xs flex justify-end cursor-pointer"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200 cursor-default"
      >
        {/* Top Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-600 to-blue-600 text-white font-bold text-lg flex items-center justify-center border border-teal-400/40 shadow-sm">
              {emp.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {emp.id}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
                  Source Data
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">{emp.name}</h2>
              <p className="text-xs text-teal-700 dark:text-teal-400 font-medium">{emp.designation}</p>
            </div>
          </div>

          <button
            onClick={() => setActiveEmployee(null)}
            aria-label="Close profile"
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>


        {/* Body Content */}
        <div className="p-6 space-y-6 flex-1 text-xs">
          {/* Key Attributes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Department</span>
              <span className="font-semibold text-slate-900">{emp.department}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Career Level</span>
              <span className="font-semibold text-slate-900">{emp.careerLevel}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Manager</span>
              <span className="font-semibold text-slate-900 truncate block">{emp.reportingManager || '—'}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Business Line</span>
              <span className="font-semibold text-slate-900">{emp.businessLine}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Role Family</span>
              <span className="font-semibold text-slate-900">{emp.roleFamily}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Location</span>
              <span className="font-semibold text-slate-900">{emp.location}</span>
            </div>
          </div>

          {/* Talent & 9-Box Assessment */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Talent Appraisal & 9-Box Matrix</span>
              </span>
              <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                Rating: {Number(emp.perfRating || 0).toFixed(1)}/5.0
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Growth Potential</span>
                <span className="font-semibold text-slate-900">{emp.potentialRating || 'Medium'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">9-Box Placement</span>
                <span className="font-semibold text-indigo-700">{emp.nineBox || 'Core Contributor'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Promotion Readiness</span>
                <span className={`font-semibold ${emp.readyForPromotion === 'Yes' ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {emp.readyForPromotion === 'Yes' ? 'Ready Now' : 'Developing in Role'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Fast Tracker</span>
                <span className={`font-semibold ${emp.fastTracker === 'Yes' ? 'text-blue-700' : 'text-slate-500'}`}>
                  {emp.fastTracker === 'Yes' ? 'Fast-Track Talent' : 'Standard Cadence'}
                </span>
              </div>
            </div>
          </div>

          {/* KRAs Section */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-blue-600" />
              <span>Annual & Quarterly KRAs (Extracted from Workbook)</span>
            </span>
            <div className="space-y-1.5">
              {emp.annualKras ? (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed font-medium">
                  <strong>Annual KRAs:</strong> {emp.annualKras}
                </div>
              ) : null}
              {emp.quarterlyKras ? (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed font-medium">
                  <strong>Quarterly Deliverables:</strong> {emp.quarterlyKras}
                </div>
              ) : null}
              {!emp.annualKras && !emp.quarterlyKras && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-400 italic">
                  No individual KRA items specified in baseline record.
                </div>
              )}
            </div>
          </div>

          {/* Competency & Skill Tags */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              <span>Assigned Skills & Capabilities</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {emp.skills && emp.skills.length > 0 ? (
                emp.skills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-xs font-medium"
                  >
                    {sk}
                  </span>
                ))
              ) : (
                <span className="text-slate-400 italic">No skills mapped yet.</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <button
            onClick={() => {
              openEvidenceDrawer({
                title: `Talent Profile Audit — ${emp.name} (${emp.id})`,
                category: `Employee Record: ${emp.department}`,
                observation: `${emp.name} is currently designated as ${emp.designation} (${emp.careerLevel}).`,
                evidence: `Appraisal rating: ${Number(emp.perfRating || 0).toFixed(1)}/5.0. Growth potential: ${emp.potentialRating}. 9-box: ${emp.nineBox}. Reporting to ${emp.reportingManager}.`,
                implication: `Critical role status: ${emp.criticalRole}. Designated successor: ${emp.successor || 'None'}.`,
                affectedEmployees: [emp],
                affectedSkills: emp.skills
              });
              setActiveEmployee(null);
            }}
            className="text-blue-700 font-semibold hover:underline flex items-center gap-1"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Inspect Full Evidence Chain</span>
          </button>

          <button
            onClick={() => setActiveEmployee(null)}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold transition-colors"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};
