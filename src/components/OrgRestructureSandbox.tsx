import React, { useState, useMemo } from 'react';
import { Employee } from '../types';
import { analyzeOrgStructure } from '../engine/orgEngine';
import {
  GitBranch,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Users,
  Building,
  TrendingDown,
  TrendingUp,
  Save,
  Download,
  Plus,
  Trash2,
  Sliders
} from 'lucide-react';
import { useToast } from '../store/useToast';

interface OrgRestructureSandboxProps {
  employees: Employee[];
  onApplyChanges?: (newEmployees: Employee[]) => void;
}

interface Modification {
  employeeId: string;
  employeeName: string;
  originalManager: string;
  newManager: string;
  originalDept: string;
  newDept: string;
  originalLevel: string;
  newLevel: string;
  timestamp: string;
}

export const OrgRestructureSandbox: React.FC<OrgRestructureSandboxProps> = ({
  employees,
  onApplyChanges
}) => {
  const push = useToast(s => s.push);
  const [scenarioEmployees, setScenarioEmployees] = useState<Employee[]>(() => [...employees]);
  const [modifications, setModifications] = useState<Modification[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [targetManager, setTargetManager] = useState<string>('');
  const [targetDept, setTargetDept] = useState<string>('');
  const [targetLevel, setTargetLevel] = useState<string>('');

  // Baseline vs Scenario Analysis
  const baselineAnalysis = useMemo(() => analyzeOrgStructure(employees), [employees]);
  const scenarioAnalysis = useMemo(() => analyzeOrgStructure(scenarioEmployees), [scenarioEmployees]);

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort();
  }, [employees]);

  const managersList = useMemo(() => {
    return employees
      .map(e => ({ id: e.id, name: e.name, department: e.department, desig: e.designation }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [employees]);

  const selectedEmp = useMemo(() => {
    return scenarioEmployees.find(e => e.id === selectedEmpId) || null;
  }, [scenarioEmployees, selectedEmpId]);

  const handleSelectEmployee = (empId: string) => {
    setSelectedEmpId(empId);
    const emp = scenarioEmployees.find(e => e.id === empId);
    if (emp) {
      setTargetManager(emp.reportingManager || '');
      setTargetDept(emp.department || '');
      setTargetLevel(emp.careerLevel || '');
    }
  };

  const handleApplyReassignment = () => {
    if (!selectedEmp) return;
    if (targetManager.toLowerCase() === selectedEmp.name.toLowerCase()) {
      push('An employee cannot report to themselves.', 'warning');
      return;
    }

    const updated = scenarioEmployees.map(e => {
      if (e.id === selectedEmp.id) {
        return {
          ...e,
          reportingManager: targetManager,
          department: targetDept || e.department,
          careerLevel: targetLevel || e.careerLevel
        };
      }
      return e;
    });

    const newMod: Modification = {
      employeeId: selectedEmp.id,
      employeeName: selectedEmp.name,
      originalManager: selectedEmp.reportingManager || '(None / Apex)',
      newManager: targetManager || '(None / Apex)',
      originalDept: selectedEmp.department || '',
      newDept: targetDept || selectedEmp.department || '',
      originalLevel: selectedEmp.careerLevel || '',
      newLevel: targetLevel || selectedEmp.careerLevel || '',
      timestamp: new Date().toLocaleTimeString()
    };

    setScenarioEmployees(updated);
    setModifications(prev => [newMod, ...prev]);
    push(`Reassigned ${selectedEmp.name} in what-if simulation model`, 'success');
  };

  const handleReset = () => {
    setScenarioEmployees([...employees]);
    setModifications([]);
    setSelectedEmpId('');
    push('What-If scenario reset to live baseline', 'info');
  };

  const handleCommitToBaseline = () => {
    if (onApplyChanges) {
      onApplyChanges(scenarioEmployees);
      push('Scenario committed to active workforce baseline!', 'success');
    }
  };

  return (
    <div className="space-y-6">
      {/* Sandbox Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-[#0B132B] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 uppercase">
              🧪 Organizational Restructuring Sandbox
            </span>
            <span className="text-xs font-mono text-slate-300">
              {modifications.length} Simulated Change{modifications.length === 1 ? '' : 's'}
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mt-1">
            "What-If" Reorganization Simulator
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl mt-1">
            Simulate reporting line reassignments, team reorganizations, and department transfers. Review live impact on spans, reporting depths, and managerial leverage in real time.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <button
            onClick={handleReset}
            disabled={modifications.length === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          {onApplyChanges && (
            <button
              onClick={handleCommitToBaseline}
              disabled={modifications.length === 0}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-500/20 transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Apply to Live Baseline</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Before / After Comparison KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Average Span of Control</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {scenarioAnalysis.avgSpanOfControl}
            </span>
            <span className="text-xs font-mono text-slate-400">
              (Baseline: {baselineAnalysis.avgSpanOfControl})
            </span>
          </div>
          <div className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold mt-1 flex items-center gap-1">
            <span>Delta: {(scenarioAnalysis.avgSpanOfControl - baselineAnalysis.avgSpanOfControl).toFixed(2)}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Max Hierarchy Depth</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {scenarioAnalysis.maxDepth} Levels
            </span>
            <span className="text-xs font-mono text-slate-400">
              (Baseline: {baselineAnalysis.maxDepth})
            </span>
          </div>
          <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
            Depth Change: {scenarioAnalysis.maxDepth - baselineAnalysis.maxDepth}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">People Managers Count</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {scenarioAnalysis.managerCount}
            </span>
            <span className="text-xs font-mono text-slate-400">
              (Baseline: {baselineAnalysis.managerCount})
            </span>
          </div>
          <div className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold mt-1">
            Manager Delta: {scenarioAnalysis.managerCount - baselineAnalysis.managerCount}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Structural Anomalies</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-black font-mono ${scenarioAnalysis.cycleCount > 0 || scenarioAnalysis.orphanCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {scenarioAnalysis.orphanCount + scenarioAnalysis.cycleCount}
            </span>
            <span className="text-xs font-mono text-slate-400">
              (Loops: {scenarioAnalysis.cycleCount})
            </span>
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            {scenarioAnalysis.orphanCount === 0 && scenarioAnalysis.cycleCount === 0 ? '✓ Zero Graph Conflicts' : '⚠️ Graph Warning'}
          </div>
        </div>
      </div>

      {/* Main Sandbox Interactive Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Reassignment Form */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono border-b border-slate-100 dark:border-slate-800 pb-2">
            1. Configure Node Reassignment
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Select Incumbent / Role to Move
              </label>
              <select
                value={selectedEmpId}
                onChange={e => handleSelectEmployee(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">-- Choose Incumbent ({scenarioEmployees.length}) --</option>
                {scenarioEmployees.map(e => (
                  <option key={e.id} value={e.id}>
                    {e.name} — {e.designation} ({e.department})
                  </option>
                ))}
              </select>
            </div>

            {selectedEmp && (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    New Reporting Manager
                  </label>
                  <select
                    value={targetManager}
                    onChange={e => setTargetManager(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">(None / Apex Role)</option>
                    {managersList
                      .filter(m => m.id !== selectedEmp.id)
                      .map(m => (
                        <option key={m.id} value={m.name}>
                          {m.name} — {m.desig} ({m.department})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Target Department / Practice
                  </label>
                  <select
                    value={targetDept}
                    onChange={e => setTargetDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {departments.map(d => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Career Tier / Seniority Level
                  </label>
                  <input
                    type="text"
                    value={targetLevel}
                    onChange={e => setTargetLevel(e.target.value)}
                    placeholder="e.g. L5 – Team Lead"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <button
                  onClick={handleApplyReassignment}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <GitBranch className="w-4 h-4" />
                  <span>Execute Simulated Shift</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right 2 Columns: Audit Log of Simulated Changes */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono">
                2. Scenario Change Log ({modifications.length})
              </h3>
              <span className="text-[10px] font-mono text-slate-400">Live Simulation Track</span>
            </div>

            {modifications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs font-mono bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                No simulated structural shifts yet. Select an employee on the left to test organizational reassignments.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {modifications.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="font-extrabold text-slate-900 dark:text-white">
                        👤 {m.employeeName}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap font-mono">
                        <span>
                          Manager: <del className="text-slate-400">{m.originalManager}</del> ➔{' '}
                          <strong className="text-teal-600 dark:text-teal-400">{m.newManager}</strong>
                        </span>
                        {m.originalDept !== m.newDept && (
                          <span>
                            Dept: <del className="text-slate-400">{m.originalDept}</del> ➔{' '}
                            <strong className="text-indigo-600 dark:text-indigo-400">{m.newDept}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">{m.timestamp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-center justify-between text-xs text-teal-800 dark:text-teal-200">
            <span>All simulations are run locally in memory without modifying your saved disk data until you click <strong>Apply to Live Baseline</strong>.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
