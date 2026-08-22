import React, { useState, useMemo } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Users,
  ShieldAlert,
  Award,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  GitMerge,
  HeartHandshake,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { Employee } from '../types';
import { analyzeOrgStructure } from '../engine/orgEngine';

export const TalentView: React.FC = () => {
  const { employees, setActiveEmployee } = useOrbit();
  const [activeFramework, setActiveFramework] = useState<
    'ninebox' | 'succession' | 'hipo' | 'span' | 'culture'
  >('ninebox');
  const [selectedBoxLabel, setSelectedBoxLabel] = useState<string | null>(null);

  // Authoritative org hierarchy analysis
  const orgAnalysis = useMemo(() => {
    return analyzeOrgStructure(employees);
  }, [employees]);

  // 1. 9-Box Grid Definition
  const nineBoxGrid = [
    { row: 3, col: 1, label: 'Enigma / High Potential', description: 'High potential, developing performance', color: 'bg-indigo-50/70 text-indigo-900', borderColor: 'border-indigo-200' },
    { row: 3, col: 2, label: 'Future Leader', description: 'High potential, consistent performance', color: 'bg-blue-50/80 text-blue-900', borderColor: 'border-blue-200' },
    { row: 3, col: 3, label: 'High Impact / Growth Talent', description: 'Top potential & high performance (Star)', color: 'bg-emerald-50/90 text-emerald-900', borderColor: 'border-emerald-200' },
    { row: 2, col: 1, label: 'Dilemma / Needs Support', description: 'Medium potential, low performance', color: 'bg-slate-50 text-slate-700', borderColor: 'border-slate-200' },
    { row: 2, col: 2, label: 'Core Contributor', description: 'Medium potential, solid reliable output', color: 'bg-blue-50/50 text-blue-900', borderColor: 'border-blue-200' },
    { row: 2, col: 3, label: 'High Performer', description: 'Medium potential, stellar current delivery', color: 'bg-teal-50/80 text-teal-900', borderColor: 'border-teal-200' },
    { row: 1, col: 1, label: 'Underperformer / Risk', description: 'Low potential, low performance', color: 'bg-rose-50/70 text-rose-900', borderColor: 'border-rose-200' },
    { row: 1, col: 2, label: 'Consistent Contributor', description: 'Low potential, steady performance', color: 'bg-slate-50 text-slate-700', borderColor: 'border-slate-200' },
    { row: 1, col: 3, label: 'Effective Specialist', description: 'Low potential, deep technical master', color: 'bg-indigo-50/50 text-indigo-900', borderColor: 'border-indigo-200' }
  ];

  const getEmployeesInNineBox = (label: string) => {
    const target = label.toLowerCase().trim();
    return employees.filter(e => {
      const box = (e.nineBox || '').toLowerCase().trim();
      return box === target || box.startsWith(target) || target.startsWith(box);
    });
  };

  // 2. Critical Role Vulnerability Metrics
  const criticalRoles = useMemo(() => employees.filter(e => e.criticalRole === 'Yes'), [employees]);
  const criticalRolesWithSuccessor = useMemo(() => {
    return criticalRoles.filter(e => e.successor && e.successor.trim() !== '' && !e.successor.toLowerCase().includes('none') && !e.successor.toLowerCase().includes('not yet'));
  }, [criticalRoles]);
  const criticalRolesWithoutSuccessor = useMemo(() => {
    return criticalRoles.filter(e => !e.successor || e.successor.trim() === '' || e.successor.toLowerCase().includes('none') || e.successor.toLowerCase().includes('not yet'));
  }, [criticalRoles]);
  const benchCoverageRate = criticalRoles.length > 0 ? Math.round((criticalRolesWithSuccessor.length / criticalRoles.length) * 100) : 100;

  // 3. HiPo & Flight Risk Framework
  const hipoEmployees = useMemo(() => {
    return employees.filter(e => e.fastTracker === 'Yes' || e.potentialRating === 'High' || Number(e.perfRating) >= 4.5);
  }, [employees]);

  // Classify Flight Risk
  const flightRiskCategories = useMemo(() => {
    const highImpactHighRisk: Employee[] = [];
    const highImpactLowRisk: Employee[] = [];
    const moderateImpactMedRisk: Employee[] = [];
    const steadyCore: Employee[] = [];

    employees.forEach(e => {
      const rating = Number(e.perfRating || 3.5);
      const isCritical = e.criticalRole === 'Yes' || e.fastTracker === 'Yes' || rating >= 4.5;
      const isTenured = (e.experienceIris || '').toLowerCase().includes('5') || (e.experienceIris || '').toLowerCase().includes('6') || (e.experienceIris || '').toLowerCase().includes('7');

      if (isCritical && !isTenured) {
        highImpactHighRisk.push(e);
      } else if (isCritical && isTenured) {
        highImpactLowRisk.push(e);
      } else if (rating >= 3.8) {
        moderateImpactMedRisk.push(e);
      } else {
        steadyCore.push(e);
      }
    });

    return {
      highImpactHighRisk,
      highImpactLowRisk,
      moderateImpactMedRisk,
      steadyCore
    };
  }, [employees]);

  // 4. Span of Control & Delayering Diagnostic
  const spanMetrics = useMemo(() => {
    const managers = Array.from(orgAnalysis.nodeMap.values()).filter(n => n.directsCount > 0);
    const narrowSpans = managers.filter(m => m.directsCount < 3);
    const optimalSpans = managers.filter(m => m.directsCount >= 3 && m.directsCount <= 8);
    const wideSpans = managers.filter(m => m.directsCount > 8);
    const avgSpan = orgAnalysis.avgSpanOfControl || (managers.length > 0 ? (employees.length / managers.length).toFixed(1) : '0');
    return {
      totalManagers: managers.length,
      narrowSpans,
      optimalSpans,
      wideSpans,
      avgSpan,
      maxDepth: orgAnalysis.maxDepth
    };
  }, [orgAnalysis, employees]);

  // 5. Jack Welch Performance vs Culture Matrix
  const cultureMatrix = useMemo(() => {
    const champions: Employee[] = [];
    const skillBuilders: Employee[] = [];
    const cultureRisks: Employee[] = [];
    const exitCandidates: Employee[] = [];

    employees.forEach(e => {
      const rating = Number(e.perfRating || 3.5);
      const potential = e.potentialRating || 'Medium';

      if (rating >= 4.0 && (potential === 'High' || potential === 'Medium')) {
        champions.push(e);
      } else if (rating < 4.0 && (potential === 'High' || potential === 'Medium')) {
        skillBuilders.push(e);
      } else if (rating >= 4.0 && potential === 'Low') {
        cultureRisks.push(e);
      } else {
        exitCandidates.push(e);
      }
    });

    return { champions, skillBuilders, cultureRisks, exitCandidates };
  }, [employees]);

  const selectedCellEmployees = selectedBoxLabel
    ? getEmployeesInNineBox(selectedBoxLabel)
    : [];

  const promotionReady = employees.filter(e => e.readyForPromotion === 'Yes');

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800 dark:text-slate-100">
      {/* Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border border-blue-100 dark:border-slate-700 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              Module 08 — Strategic Talent &amp; Workforce Architecture
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">5-Framework Multi-Dimensional Talent Intelligence</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Talent, Succession &amp; Organizational Health Suite
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Holistic executive analytics evaluating leadership potential, single-point succession vulnerability, HiPo flight risk, span-of-control layer efficiency, and performance-values alignment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Critical Roles</span>
            <span className="text-xl font-bold text-rose-600 dark:text-rose-400 font-mono">{criticalRoles.length}</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Bench Coverage</span>
            <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">{benchCoverageRate}%</span>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">Promo Ready</span>
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400 font-mono">{promotionReady.length}</span>
          </div>
        </div>
      </div>

      {/* Framework Switcher Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveFramework('ninebox')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeFramework === 'ninebox'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>1. 9-Box Grid (Perf vs Potential)</span>
        </button>

        <button
          onClick={() => setActiveFramework('succession')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeFramework === 'succession'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>2. Critical Role Vulnerability Index</span>
        </button>

        <button
          onClick={() => setActiveFramework('hipo')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeFramework === 'hipo'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>3. HiPo Flight Risk &amp; Retention</span>
        </button>

        <button
          onClick={() => setActiveFramework('span')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeFramework === 'span'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>4. Span of Control &amp; Delayering</span>
        </button>

        <button
          onClick={() => setActiveFramework('culture')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeFramework === 'culture'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>5. Performance vs Values Matrix</span>
        </button>
      </div>

      {/* FRAMEWORK 1: 9-BOX GRID */}
      {activeFramework === 'ninebox' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Interactive 9-Box Grid (Performance vs Potential)
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Click any 9-box cell to filter and inspect individual employee cohorts.
                </p>
              </div>
              {selectedBoxLabel && (
                <button
                  onClick={() => setSelectedBoxLabel(null)}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>

            <div className="relative">
              <div className="text-[10px] font-mono uppercase font-bold text-slate-400 mb-2 text-center">
                Performance (Low → Medium → High)
              </div>

              <div className="grid grid-cols-3 gap-3">
                {nineBoxGrid.map(cell => {
                  const cellEmps = getEmployeesInNineBox(cell.label);
                  const isSelected = selectedBoxLabel === cell.label;

                  return (
                    <div
                      key={cell.label}
                      onClick={() => setSelectedBoxLabel(cell.label)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between min-h-[130px] shadow-2xs ${
                        cell.color
                      } ${cell.borderColor} ${
                        isSelected ? 'ring-2 ring-blue-600 shadow-md scale-[1.02]' : 'hover:scale-[1.01]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between">
                          <h3 className="text-xs font-extrabold">{cell.label}</h3>
                          <span className="text-sm font-mono font-bold px-2 py-0.5 rounded bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                            {cellEmps.length}
                          </span>
                        </div>
                        <p className="text-[10px] opacity-80 leading-tight">{cell.description}</p>
                      </div>

                      <div className="pt-2 flex items-center justify-between text-[10px] opacity-90 font-medium">
                        <span>Click to inspect</span>
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Cohort Table */}
          {selectedBoxLabel && (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-blue-300 dark:border-blue-800 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold text-blue-700 dark:text-blue-400">
                    Selected 9-Box Cohort
                  </span>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedBoxLabel} ({selectedCellEmployees.length} Incumbents)
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedBoxLabel(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {selectedCellEmployees.map(emp => (
                  <div
                    key={emp.id}
                    onClick={() => setActiveEmployee(emp)}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-blue-400 cursor-pointer transition-all space-y-2 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{emp.name}</h4>
                          <span className="text-[10px] font-mono text-slate-400">{emp.id}</span>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {emp.careerLevel ? emp.careerLevel.split('–')[0].trim() : '—'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                        {emp.designation} • {emp.department}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[10px]">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">★ {Number(emp.perfRating || 0).toFixed(1)}/5.0</span>
                      <span className="text-blue-700 dark:text-blue-400 truncate max-w-[140px]">Mgr: {emp.reportingManager}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FRAMEWORK 2: CRITICAL ROLE VULNERABILITY & SUCCESSION HEALTH */}
      {activeFramework === 'succession' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-rose-700 dark:text-rose-400">
                🚨 High Vulnerability (SPOF)
              </span>
              <div className="text-2xl font-black text-rose-800 dark:text-rose-300 font-mono">
                {criticalRolesWithoutSuccessor.length} Roles
              </div>
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Critical positions with zero designated or ready successor (Single Point of Failure).
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-emerald-700 dark:text-emerald-400">
                🟢 Bench Secured
              </span>
              <div className="text-2xl font-black text-emerald-800 dark:text-emerald-300 font-mono">
                {criticalRolesWithSuccessor.length} Roles
              </div>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Critical roles with an active, designated internal successor identified.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
              <span className="text-[10px] font-mono uppercase font-bold text-blue-700 dark:text-blue-400">
                📈 Succession Readiness Ratio
              </span>
              <div className="text-2xl font-black text-blue-800 dark:text-blue-300 font-mono">
                {benchCoverageRate}%
              </div>
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Total continuity protection coverage across enterprise critical positions.
              </p>
            </div>
          </div>

          {/* Critical Roles Roster */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Enterprise Critical Positions &amp; Succession Readiness
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Positions with regulatory compliance, revenue-critical execution, or deep technical dependency.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Incumbent Employee</th>
                    <th className="py-3 px-4">Designation &amp; Tier</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Designated Successor</th>
                    <th className="py-3 px-4">Bench Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {criticalRoles.map(emp => {
                    const hasSuccessor = emp.successor && emp.successor.trim() !== '' && !emp.successor.toLowerCase().includes('not yet') && !emp.successor.toLowerCase().includes('none');
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                          <div>{emp.name}</div>
                          <div className="text-[10px] font-mono text-slate-400">{emp.id}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                          {emp.designation} <span className="font-mono text-[10px] text-slate-400">({emp.careerLevel ? emp.careerLevel.split('–')[0].trim() : '—'})</span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{emp.department}</td>
                        <td className="py-3 px-4 font-semibold text-indigo-700 dark:text-indigo-400">
                          {emp.successor || '🚨 None Designated'}
                        </td>
                        <td className="py-3 px-4">
                          {hasSuccessor ? (
                            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              Bench Secured
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                              Single Point Risk
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setActiveEmployee(emp)}
                            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Profile →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FRAMEWORK 3: HIPO FLIGHT RISK & RETENTION */}
      {activeFramework === 'hipo' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                HiPo Flight Risk &amp; Retention Matrix
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Evaluates the business impact of loss versus retention vulnerability to prioritize talent retention programs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-800 dark:text-rose-300 uppercase font-mono">
                    🔥 Quadrant 1: High Impact / Flight Risk Alert ({flightRiskCategories.highImpactHighRisk.length})
                  </span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200">
                    Immediate Action
                  </span>
                </div>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  Critical contributors or high performers with high market demand requiring retention interviews, equity incentives, or leadership roadmaps.
                </p>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {flightRiskCategories.highImpactHighRisk.slice(0, 10).map(e => (
                    <div
                      key={e.id}
                      onClick={() => setActiveEmployee(e)}
                      className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 flex items-center justify-between text-xs cursor-pointer hover:border-rose-500"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{e.name}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">({e.designation})</span>
                      </div>
                      <span className="font-mono text-rose-600 font-bold text-[10px]">★ {Number(e.perfRating || 0).toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase font-mono">
                    🛡 Quadrant 2: High Impact / Anchored Core ({flightRiskCategories.highImpactLowRisk.length})
                  </span>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    Leadership Track
                  </span>
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Tenured high performers with strong institutional alignment. Prime candidates for leadership succession and mentorship roles.
                </p>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {flightRiskCategories.highImpactLowRisk.slice(0, 10).map(e => (
                    <div
                      key={e.id}
                      onClick={() => setActiveEmployee(e)}
                      className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs cursor-pointer hover:border-emerald-500"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{e.name}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">({e.designation})</span>
                      </div>
                      <span className="font-mono text-emerald-600 font-bold text-[10px]">★ {Number(e.perfRating || 0).toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FRAMEWORK 4: SPAN OF CONTROL & DELAYERING */}
      {activeFramework === 'span' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Span of Control</span>
              <span className="text-3xl font-black text-blue-600 dark:text-blue-400 font-mono mt-1 block">
                {spanMetrics.avgSpan} : 1
              </span>
              <span className="text-[10px] text-slate-500">Direct reports per manager</span>
            </div>

            <div className="p-5 rounded-3xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-center">
              <span className="text-[10px] uppercase font-bold text-rose-600 block">Micro-Management (&lt;3)</span>
              <span className="text-3xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1 block">
                {spanMetrics.narrowSpans.length}
              </span>
              <span className="text-[10px] text-rose-600">Narrow span / bottleneck</span>
            </div>

            <div className="p-5 rounded-3xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-600 block">Optimal Span (4–8)</span>
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">
                {spanMetrics.optimalSpans.length}
              </span>
              <span className="text-[10px] text-emerald-600">Balanced management depth</span>
            </div>

            <div className="p-5 rounded-3xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-center">
              <span className="text-[10px] uppercase font-bold text-amber-600 block">Overburdened (&gt;8)</span>
              <span className="text-3xl font-black text-amber-600 dark:text-amber-400 font-mono mt-1 block">
                {spanMetrics.wideSpans.length}
              </span>
              <span className="text-[10px] text-amber-600">High cognitive overload</span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Managerial Span &amp; Delayering Diagnostic
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Identifies managerial span distribution to eliminate redundant management layers and reduce overhead.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase font-mono">
                  🚨 Narrow Span Managers (&lt; 3 Reports — Delayering Candidates)
                </h4>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {spanMetrics.narrowSpans.map(m => (
                    <div
                      key={m.employee.id}
                      onClick={() => setActiveEmployee(m.employee)}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs cursor-pointer hover:border-rose-400"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{m.employee.name}</div>
                        <div className="text-[10px] text-slate-400">{m.employee.designation} • {m.employee.department}</div>
                      </div>
                      <span className="font-mono text-rose-600 font-bold px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950 border border-rose-200">
                        {m.directsCount} Directs
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase font-mono">
                  🟢 High-Leverage &amp; Optimal Managers (3+ Reports)
                </h4>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {spanMetrics.optimalSpans.concat(spanMetrics.wideSpans).slice(0, 15).map(m => (
                    <div
                      key={m.employee.id}
                      onClick={() => setActiveEmployee(m.employee)}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs cursor-pointer hover:border-emerald-400"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{m.employee.name}</div>
                        <div className="text-[10px] text-slate-400">{m.employee.designation} • {m.employee.department}</div>
                      </div>
                      <span className="font-mono text-emerald-600 font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 border border-emerald-200">
                        {m.directsCount} Directs | Scope: {m.totalSubordinatesCount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FRAMEWORK 5: PERFORMANCE VS VALUES ALIGNMENT */}
      {activeFramework === 'culture' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Jack Welch 4-Quadrant Talent Matrix (Performance vs. Potential/Culture Alignment)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Strategic classification of the workforce into Culture Champions, Skill Builders, Culture Risks, and Transition Candidates.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-300 uppercase font-mono">
                    🌟 1. Culture Champions ({cultureMatrix.champions.length})
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Promote &amp; Reward</span>
                </div>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                  High Performance &amp; High Potential. Exemplify core corporate values while exceeding delivery targets.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-blue-900 dark:text-blue-300 uppercase font-mono">
                    🌱 2. Skill &amp; Performance Builders ({cultureMatrix.skillBuilders.length})
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">Coach &amp; Upskill</span>
                </div>
                <p className="text-[11px] text-blue-800 dark:text-blue-300">
                  High Cultural Alignment with developing execution. Re-train, mentor, and align on performance milestones.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-amber-900 dark:text-amber-300 uppercase font-mono">
                    ⚠️ 3. Execution Risks / "Solo Achievers" ({cultureMatrix.cultureRisks.length})
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">Align on Values</span>
                </div>
                <p className="text-[11px] text-amber-800 dark:text-amber-300">
                  High individual delivery but lower team collaboration or cultural alignment. Coach on leadership and peer dynamics.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase font-mono">
                    🛑 4. Transition &amp; Restructuring Candidates ({cultureMatrix.exitCandidates.length})
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">Performance Plan</span>
                </div>
                <p className="text-[11px] text-rose-800 dark:text-rose-300">
                  Low performance and low engagement. Initiate 90-day structured PIPs or transition to alternative functional tracks.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
