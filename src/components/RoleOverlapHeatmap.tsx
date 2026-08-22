import React, { useMemo, useState } from 'react';
import { Employee, StandardizedRole } from '../types';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Layers,
  ArrowRight,
  ShieldAlert,
  Search
} from 'lucide-react';

interface RoleOverlapHeatmapProps {
  employees: Employee[];
  standardizedRoles?: StandardizedRole[];
}

interface OverlapCluster {
  roleTitle: string;
  departments: string[];
  headcount: number;
  incumbents: Employee[];
  overlapScore: number; // 0 - 100
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
}

export const RoleOverlapHeatmap: React.FC<RoleOverlapHeatmapProps> = ({
  employees,
  standardizedRoles = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRisk, setSelectedRisk] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');

  // Compute Cross-Department Role Overlap Clusters
  const overlapClusters = useMemo(() => {
    const titleMap = new Map<string, Employee[]>();

    employees.forEach(e => {
      const rawTitle = (e.designation || e.jobTitle || 'Specialist').trim();
      // Normalize title for grouping (e.g. lowercase, remove punctuation)
      const cleanKey = rawTitle.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
      if (!cleanKey) return;
      if (!titleMap.has(cleanKey)) {
        titleMap.set(cleanKey, []);
      }
      titleMap.get(cleanKey)!.push(e);
    });

    const clusters: OverlapCluster[] = [];

    titleMap.forEach((emps, key) => {
      const depts = Array.from(new Set(emps.map(e => e.department || 'Operations')));
      const count = emps.length;

      // If role exists across multiple departments or has high volume
      if (depts.length > 1 || count >= 3) {
        let score = 30;
        if (depts.length >= 2) score += 40;
        if (depts.length >= 3) score += 20;
        if (count >= 5) score += 10;
        score = Math.min(100, score);

        let riskLevel: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
        if (score >= 75) riskLevel = 'HIGH';
        else if (score >= 50) riskLevel = 'MEDIUM';

        let rec = 'Establish unified role taxonomy and common job description standards.';
        if (depts.length >= 3) {
          rec = 'High cross-functional fragmentation. Consolidate into a shared competency center.';
        } else if (count >= 8) {
          rec = 'Large workforce pool. Define distinct seniority career tracks to prevent leveling ambiguity.';
        }

        clusters.push({
          roleTitle: emps[0].designation || key,
          departments: depts,
          headcount: count,
          incumbents: emps,
          overlapScore: score,
          riskLevel,
          recommendation: rec
        });
      }
    });

    return clusters.sort((a, b) => b.overlapScore - a.overlapScore);
  }, [employees]);

  const filteredClusters = useMemo(() => {
    return overlapClusters.filter(c => {
      const matchesSearch = c.roleTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.departments.some(d => d.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesRisk = selectedRisk === 'ALL' || c.riskLevel === selectedRisk;
      return matchesSearch && matchesRisk;
    });
  }, [overlapClusters, searchTerm, selectedRisk]);

  const highRiskCount = overlapClusters.filter(c => c.riskLevel === 'HIGH').length;
  const multiDeptRolesCount = overlapClusters.filter(c => c.departments.length > 1).length;
  const impactedFte = overlapClusters.reduce((sum, c) => sum + c.headcount, 0);

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-teal-950 via-slate-900 to-[#0B132B] text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 uppercase">
            ⚡ Functional Architecture Diagnostic
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white mt-1">
            Role Duplication &amp; Overlap Heatmap
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl mt-1">
            Detect identical or overlapping job titles scattered across separate departments. Identify structural fragmentation, redundant capabilities, and consolidation opportunities.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="p-3 rounded-2xl bg-white/10 border border-white/10 text-center">
            <span className="text-[10px] text-slate-300 uppercase font-mono block">Overlap Clusters</span>
            <span className="text-xl font-black text-white font-mono">{overlapClusters.length}</span>
          </div>
          <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-400/30 text-center">
            <span className="text-[10px] text-rose-300 uppercase font-mono block">High Risk</span>
            <span className="text-xl font-black text-rose-400 font-mono">{highRiskCount}</span>
          </div>
          <div className="p-3 rounded-2xl bg-teal-500/20 border border-teal-400/30 text-center">
            <span className="text-[10px] text-teal-300 uppercase font-mono block">Impacted FTEs</span>
            <span className="text-xl font-black text-teal-300 font-mono">{impactedFte}</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search duplicated titles or departments..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['ALL', 'HIGH', 'MEDIUM', 'LOW'] as const).map(risk => (
            <button
              key={risk}
              onClick={() => setSelectedRisk(risk)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedRisk === risk
                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              {risk === 'ALL' ? 'All Risks' : `${risk} Risk`}
            </button>
          ))}
        </div>
      </div>

      {/* Overlap Cards Grid */}
      {filteredClusters.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs font-mono">
          ✓ No role duplication anomalies match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClusters.map((cluster, idx) => (
            <div
              key={idx}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {cluster.roleTitle}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    {cluster.headcount} Incumbents across {cluster.departments.length} Practice{cluster.departments.length === 1 ? '' : 's'}
                  </div>
                </div>

                <span
                  className={`text-[10px] font-mono font-black px-2.5 py-1 rounded-full border ${
                    cluster.riskLevel === 'HIGH'
                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
                      : cluster.riskLevel === 'MEDIUM'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
                      : 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950 dark:text-teal-300 dark:border-teal-800'
                  }`}
                >
                  {cluster.overlapScore}% Overlap Score
                </span>
              </div>

              {/* Department Spread Tags */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  Scattered Across Practices:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {cluster.departments.map((dept, dIdx) => (
                    <span
                      key={dIdx}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10.5px] font-semibold border border-slate-200 dark:border-slate-700"
                    >
                      {dept} ({cluster.incumbents.filter(e => e.department === dept).length})
                    </span>
                  ))}
                </div>
              </div>

              {/* Recommendation */}
              <div className="p-3 rounded-2xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-800/80 text-[11px] text-teal-900 dark:text-teal-200 font-medium">
                💡 <strong>Architectural Recommendation:</strong> {cluster.recommendation}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
