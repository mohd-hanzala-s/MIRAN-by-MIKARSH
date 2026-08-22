import React, { useMemo, useState } from 'react';
import { Employee } from '../types';
import {
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Sliders,
  Scale,
  Building,
  Users
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface CompensationGradeDiagnosticProps {
  employees: Employee[];
}

export const CompensationGradeDiagnostic: React.FC<CompensationGradeDiagnosticProps> = ({
  employees
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort();
  }, [employees]);

  // Derived Career Tier Band Analysis
  const tierAnalysis = useMemo(() => {
    const tierMap = new Map<string, { count: number; emps: Employee[] }>();
    const tiers = ['L7 / L8', 'L6', 'L5', 'L4', 'L3', 'L1 / L2'];
    tiers.forEach(t => tierMap.set(t, { count: 0, emps: [] }));

    const filtered = selectedDept === 'ALL' ? employees : employees.filter(e => e.department === selectedDept);

    filtered.forEach(e => {
      const lvl = (e.careerLevel || '').toUpperCase();
      let t = 'L3';
      if (lvl.includes('L7') || lvl.includes('L8') || lvl.includes('VP') || lvl.includes('DIRECTOR') || lvl.includes('HEAD') || lvl.includes('EXECUTIVE')) t = 'L7 / L8';
      else if (lvl.includes('L6') || lvl.includes('PRINCIPAL')) t = 'L6';
      else if (lvl.includes('L5') || lvl.includes('MANAGER') || lvl.includes('LEAD')) t = 'L5';
      else if (lvl.includes('L4') || lvl.includes('SENIOR')) t = 'L4';
      else if (lvl.includes('L1') || lvl.includes('L2') || lvl.includes('TRAINEE') || lvl.includes('INTERN')) t = 'L1 / L2';

      const entry = tierMap.get(t);
      if (entry) {
        entry.count++;
        entry.emps.push(e);
      }
    });

    return Array.from(tierMap.entries()).map(([tier, data]) => ({
      tier,
      count: data.count,
      pct: ((data.count / (filtered.length || 1)) * 100).toFixed(1),
      emps: data.emps
    }));
  }, [employees, selectedDept]);

  // Manager-to-Subordinate Level Compression Diagnostic
  const compressionAlerts = useMemo(() => {
    const alerts: Array<{ employee: Employee; manager: Employee; issue: string }> = [];
    const empByName = new Map<string, Employee>();
    employees.forEach(e => empByName.set(e.name.toLowerCase(), e));

    employees.forEach(e => {
      if (!e.reportingManager) return;
      const mgr = empByName.get(e.reportingManager.toLowerCase());
      if (!mgr) return;

      const eLevelStr = (e.careerLevel || '').match(/\d+/)?.[0];
      const mLevelStr = (mgr.careerLevel || '').match(/\d+/)?.[0];

      if (eLevelStr && mLevelStr) {
        const eL = parseInt(eLevelStr, 10);
        const mL = parseInt(mLevelStr, 10);
        if (eL >= mL) {
          alerts.push({
            employee: e,
            manager: mgr,
            issue: `Level Inversion: ${e.name} (${e.careerLevel}) is at or above manager ${mgr.name} (${mgr.careerLevel})`
          });
        }
      }
    });

    return alerts;
  }, [employees]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-[#0B132B] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase">
            💰 Career Grade &amp; Compensation Parity
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white mt-1">
            Grade Compression &amp; Career Band Diagnostic
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl mt-1">
            Evaluate structural grade distributions, career tier dispersion, and manager-subordinate level inversion risks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
            Level Compression Alerts
          </span>
          <div className="text-2xl font-black font-mono text-amber-600 mt-1">
            {compressionAlerts.length} Case{compressionAlerts.length === 1 ? '' : 's'}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Subordinates reporting to peers of equal or lower grade tiers.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
            Executive &amp; Principal Ratio
          </span>
          <div className="text-2xl font-black font-mono text-teal-600 dark:text-teal-400 mt-1">
            {(
              ((tierAnalysis.find(t => t.tier === 'L7 / L8')?.count || 0) +
                (tierAnalysis.find(t => t.tier === 'L6')?.count || 0)) /
              (employees.length || 1) *
              100
            ).toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Senior leadership density across the enterprise.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
            Career Band Spread
          </span>
          <div className="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1">
            6 Unified Grades
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Standardized level bands from Trainee (L1/L2) to Executive (L7/L8).
          </p>
        </div>
      </div>

      {/* Grade Tier Dispersion Chart */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono border-b border-slate-100 dark:border-slate-800 pb-2">
          Career Tier Incumbent Dispersion ({selectedDept})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {tierAnalysis.map(t => (
            <div
              key={t.tier}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center space-y-1"
            >
              <span className="text-[10px] font-mono font-bold text-slate-500 block uppercase">
                {t.tier}
              </span>
              <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
                {t.count}
              </div>
              <span className="text-[10px] font-mono text-teal-600 dark:text-teal-400 font-bold block">
                {t.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Compression Alerts Log */}
      {compressionAlerts.length > 0 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertCircle className="w-4 h-4" />
            <h3 className="font-extrabold text-sm uppercase font-mono">
              Level Inversion &amp; Compression Alerts ({compressionAlerts.length})
            </h3>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {compressionAlerts.map((a, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {a.employee.name} ({a.employee.careerLevel})
                  </span>
                  <span className="text-slate-500 dark:text-slate-400"> reports to </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {a.manager.name} ({a.manager.careerLevel})
                  </span>
                </div>
                <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 font-bold">
                  Inversion Warning
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
