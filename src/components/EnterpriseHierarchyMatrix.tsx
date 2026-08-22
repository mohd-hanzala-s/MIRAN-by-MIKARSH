import React, { useMemo, useState, useEffect } from 'react';
import { Employee } from '../types';
import { analyzeOrgStructure } from '../engine/orgEngine';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, Search, X, Filter } from 'lucide-react';

export interface MatrixCellData {
  names: string;
  tier: string;
  designation: string;
  directs: number;
  indirects: number;
  total: number;
  department: string;
  employees: Employee[];
}

interface EnterpriseHierarchyMatrixProps {
  employees: Employee[];
  onSelectNode?: (name: string, tier: string, designation: string, directs: number, indirects: number, department: string, cellEmployees?: Employee[]) => void;
}

const TIER_CONFIGS = [
  {
    tierKey: 'L7 / L8',
    label: 'Executive',
    badgeClass: 'bg-purple-50 text-purple-900 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800'
  },
  {
    tierKey: 'L6',
    label: 'Principal',
    badgeClass: 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800'
  },
  {
    tierKey: 'L5',
    label: 'Manager / Lead',
    badgeClass: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800'
  },
  {
    tierKey: 'L4',
    label: 'Senior',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800'
  },
  {
    tierKey: 'L3',
    label: 'Associate',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800'
  },
  {
    tierKey: 'L1 / L2',
    label: 'Trainee',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
  }
];

const DEPT_COLORS = [
  'bg-blue-900',
  'bg-purple-900',
  'bg-amber-900',
  'bg-indigo-900',
  'bg-emerald-900',
  'bg-rose-900',
  'bg-cyan-900',
  'bg-teal-900',
  'bg-violet-900',
  'bg-orange-900'
];

function classifyCareerTier(careerLevel?: string, designation?: string): string {
  const lvl = (careerLevel || '').toUpperCase();
  const desig = (designation || '').toLowerCase();

  if (
    lvl.includes('L10') ||
    lvl.includes('L9') ||
    lvl.includes('L8') ||
    lvl.includes('L7') ||
    lvl.includes('VP') ||
    lvl.includes('DIRECTOR') ||
    lvl.includes('HEAD') ||
    lvl.includes('EXECUTIVE') ||
    desig.includes('chief') ||
    desig.includes('ceo') ||
    desig.includes('cto') ||
    desig.includes('cpo') ||
    desig.includes('head') ||
    desig.includes('vice president') ||
    desig.includes('vp ') ||
    desig.includes('director')
  ) {
    return 'L7 / L8';
  }
  if (
    lvl.includes('L6') ||
    lvl.includes('PRINCIPAL') ||
    desig.includes('principal') ||
    desig.includes('senior manager') ||
    desig.includes('sr manager') ||
    desig.includes('architect')
  ) {
    return 'L6';
  }
  if (
    lvl.includes('L5') ||
    lvl.includes('MANAGER') ||
    lvl.includes('LEAD') ||
    desig.includes('manager') ||
    desig.includes('lead') ||
    desig.includes('team lead')
  ) {
    return 'L5';
  }
  if (
    lvl.includes('L4') ||
    lvl.includes('SENIOR') ||
    lvl.includes('SR') ||
    desig.includes('senior') ||
    desig.includes('sr.')
  ) {
    return 'L4';
  }
  if (
    lvl.includes('L2') ||
    lvl.includes('L1') ||
    lvl.includes('TRAINEE') ||
    lvl.includes('INTERN') ||
    desig.includes('trainee') ||
    desig.includes('intern') ||
    desig.includes('junior')
  ) {
    return 'L1 / L2';
  }
  return 'L3';
}

export const EnterpriseHierarchyMatrix: React.FC<EnterpriseHierarchyMatrixProps> = ({
  employees,
  onSelectNode
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const orgAnalysis = useMemo(() => {
    return analyzeOrgStructure(employees);
  }, [employees]);

  // Extract all distinct departments
  const departmentColumns = useMemo(() => {
    const rawDepts = Array.from(new Set(employees.map(e => (e.department || 'Operations').trim()))).filter(Boolean);
    const sorted = rawDepts.sort((a, b) => {
      const countA = employees.filter(e => (e.department || '').trim() === a).length;
      const countB = employees.filter(e => (e.department || '').trim() === b).length;
      return countB - countA;
    });

    return sorted.map((dept, idx) => ({
      key: dept,
      label: `${dept} (${employees.filter(e => (e.department || '').trim() === dept).length})`,
      bg: DEPT_COLORS[idx % DEPT_COLORS.length]
    }));
  }, [employees]);

  const visibleColumns = useMemo(() => {
    if (selectedDeptFilter === 'ALL') return departmentColumns;
    return departmentColumns.filter(c => c.key === selectedDeptFilter);
  }, [departmentColumns, selectedDeptFilter]);

  // Build matrix grid data
  const matrixRows = useMemo(() => {
    return TIER_CONFIGS.map(tierCfg => {
      const cells = visibleColumns.map(col => {
        const cellEmps = employees.filter(e => {
          const empDept = (e.department || 'Operations').trim();
          if (empDept !== col.key) return false;
          const assignedTier = classifyCareerTier(e.careerLevel, e.designation);
          return assignedTier === tierCfg.tierKey;
        });

        if (cellEmps.length === 0) return null;

        const sortedEmps = [...cellEmps].sort((a, b) => {
          const nodeA = orgAnalysis.nodeMap.get(a.id) || orgAnalysis.nodeMap.get(a.name);
          const nodeB = orgAnalysis.nodeMap.get(b.id) || orgAnalysis.nodeMap.get(b.name);
          const directsA = nodeA ? nodeA.directsCount : 0;
          const directsB = nodeB ? nodeB.directsCount : 0;
          if (directsB !== directsA) return directsB - directsA;
          const totalA = nodeA ? nodeA.totalSubordinatesCount : 0;
          const totalB = nodeB ? nodeB.totalSubordinatesCount : 0;
          return totalB - totalA;
        });

        let totalDirects = 0;
        let totalSubordinates = 0;
        sortedEmps.forEach(e => {
          const node = orgAnalysis.nodeMap.get(e.id) || orgAnalysis.nodeMap.get(e.name);
          if (node) {
            totalDirects += node.directsCount;
            totalSubordinates += node.totalSubordinatesCount;
          }
        });
        const totalIndirects = Math.max(0, totalSubordinates - totalDirects);

        let namesStr = '';
        if (sortedEmps.length === 1) {
          namesStr = sortedEmps[0].name;
        } else if (sortedEmps.length === 2) {
          namesStr = `${sortedEmps[0].name}, ${sortedEmps[1].name}`;
        } else if (sortedEmps.length === 3) {
          namesStr = `${sortedEmps[0].name}, ${sortedEmps[1].name}, ${sortedEmps[2].name}`;
        } else {
          namesStr = `${sortedEmps[0].name}, ${sortedEmps[1].name}... (+${sortedEmps.length - 2})`;
        }

        let desigStr = '';
        if (sortedEmps.length === 1) {
          desigStr = sortedEmps[0].designation || sortedEmps[0].jobTitle || 'Specialist';
        } else {
          desigStr = `${sortedEmps[0].designation || 'Specialist'} & Staff (${sortedEmps.length})`;
        }

        const cellData: MatrixCellData = {
          names: namesStr,
          tier: tierCfg.tierKey,
          designation: desigStr,
          directs: totalDirects,
          indirects: totalIndirects,
          total: totalDirects + totalIndirects,
          department: col.key,
          employees: sortedEmps
        };

        return cellData;
      });

      return {
        ...tierCfg,
        cells
      };
    });
  }, [employees, visibleColumns, orgAnalysis]);

  // Match statistics for live search query
  const matchStats = useMemo(() => {
    if (!searchQuery.trim()) return { count: 0, isActive: false };
    const q = searchQuery.toLowerCase().trim();
    let count = 0;
    employees.forEach(e => {
      if (
        e.name.toLowerCase().includes(q) ||
        (e.designation && e.designation.toLowerCase().includes(q)) ||
        (e.department && e.department.toLowerCase().includes(q)) ||
        (e.id && e.id.toLowerCase().includes(q))
      ) {
        count++;
      }
    });
    return { count, isActive: true };
  }, [employees, searchQuery]);

  const isCellMatch = (cell: MatrixCellData | null): boolean => {
    if (!searchQuery.trim() || !cell) return false;
    const q = searchQuery.toLowerCase().trim();
    return cell.employees.some(e =>
      e.name.toLowerCase().includes(q) ||
      (e.designation && e.designation.toLowerCase().includes(q)) ||
      (e.department && e.department.toLowerCase().includes(q)) ||
      (e.id && e.id.toLowerCase().includes(q))
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullScreen]);

  if (employees.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400">
        No employee census data available to generate Enterprise Hierarchy Matrix.
      </div>
    );
  }

  const matrixContent = (
    <div className="overflow-x-auto pb-4" style={{ zoom: `${zoomLevel}%` }}>
      <div
        style={{ minWidth: `${Math.max(1080, visibleColumns.length * 150 + 140)}px` }}
        className="space-y-2"
      >
        {/* Department Column Headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${visibleColumns.length}, minmax(0, 1fr))`
          }}
          className="gap-2.5 pl-32"
        >
          {visibleColumns.map(col => (
            <div
              key={col.key}
              className={`py-1.5 px-2 rounded-xl ${col.bg} text-white text-center font-bold text-[10px] tracking-wide shadow-xs truncate`}
              title={col.label}
            >
              {col.label}
            </div>
          ))}
        </div>

        {/* Tier Rows */}
        {matrixRows.map(row => (
          <div
            key={row.tierKey}
            className="flex items-stretch gap-2.5 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 hover:border-teal-400 dark:hover:border-teal-600 transition-colors"
          >
            {/* Left Seniority Badge */}
            <div
              className={`w-28 p-2 rounded-xl ${row.badgeClass} border flex flex-col justify-center shrink-0 text-left`}
            >
              <span className="text-[9px] font-mono font-extrabold">{row.tierKey}</span>
              <span className="text-[10px] font-bold leading-tight">{row.label}</span>
            </div>

            {/* Department Cells Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${visibleColumns.length}, minmax(0, 1fr))`
              }}
              className="gap-2.5 flex-1 items-center"
            >
              {row.cells.map((cell, idx) => {
                const matched = isCellMatch(cell);
                const hasQuery = matchStats.isActive;

                return (
                  <div key={idx} className="w-full h-full flex items-center justify-center">
                    {cell ? (
                      <div
                        onClick={() =>
                          onSelectNode &&
                          onSelectNode(
                            cell.names,
                            cell.tier,
                            cell.designation,
                            cell.directs,
                            cell.indirects,
                            cell.department,
                            cell.employees
                          )
                        }
                        className={`w-full h-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border transition-all text-left flex flex-col justify-between cursor-pointer group select-none ${
                          matched
                            ? 'border-teal-500 ring-2 ring-teal-500 shadow-md scale-105 z-10 bg-teal-50/60 dark:bg-teal-950/60'
                            : hasQuery
                            ? 'border-slate-200 dark:border-slate-800 opacity-40 hover:opacity-100 shadow-2xs'
                            : 'border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md hover:border-teal-500 hover:scale-[1.02]'
                        }`}
                        title="Click to inspect staff and reportees"
                      >
                        <div className="space-y-0.5">
                          <div
                            className={`text-[10px] font-extrabold truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors ${
                              matched ? 'text-teal-700 dark:text-teal-300 font-black' : 'text-slate-900 dark:text-white'
                            }`}
                            title={cell.names}
                          >
                            👤 {cell.names}
                          </div>
                          <div
                            className="text-[9px] font-semibold text-teal-700 dark:text-teal-300 truncate"
                            title={cell.designation}
                          >
                            {cell.designation}
                          </div>
                        </div>

                        <div className="pt-1.5 mt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[8px] font-mono">
                          <span className="text-slate-500 dark:text-slate-400">
                            Direct: <b className="text-slate-800 dark:text-slate-200">{cell.directs}</b> | Ind:{' '}
                            <b className="text-slate-800 dark:text-slate-200">{cell.indirects}</b>
                          </span>
                          {cell.total !== undefined && cell.total > 0 && (
                            <span className="text-teal-600 dark:text-teal-400 font-bold">
                              {cell.total}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full my-auto opacity-30" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 card-shadow space-y-5">
        {/* Matrix Header */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">
                ● MASTER HORIZON MATRIX
              </span>
              <span className="text-xs font-mono text-slate-400">
                ({visibleColumns.length} of {departmentColumns.length} Departments • {employees.length} Incumbents)
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              Enterprise Hierarchy Matrix (Name, Tier, Designation, Direct &amp; Indirect Reportees)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Cross-functional matrix mapping all departments across seniority tiers with live subordinate metrics.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={() => setIsFullScreen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/80 dark:hover:bg-teal-900 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              title="Expand Master Matrix to Full Screen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen Matrix</span>
            </button>
          </div>
        </div>

        {/* Live Search & Department Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 flex-1 w-full md:w-auto">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search matrix by name, role, ID..."
                className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-slate-400 hover:text-slate-600 absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {matchStats.isActive && (
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 font-bold shrink-0">
                {matchStats.count} Matched
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedDeptFilter}
                onChange={e => setSelectedDeptFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="ALL">All Departments ({departmentColumns.length})</option>
                {departmentColumns.map(d => (
                  <option key={d.key} value={d.key}>
                    {d.key}
                  </option>
                ))}
              </select>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setZoomLevel(prev => Math.max(50, prev - 10))}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300 w-10 text-center">
                {zoomLevel}%
              </span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(150, prev + 10))}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Matrix View Canvas */}
        {matrixContent}
      </div>

      {/* Fullscreen Modal View */}
      {isFullScreen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col p-4 md:p-6 overflow-hidden">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex-1 flex flex-col overflow-hidden p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  FULLSCREEN MODE
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Enterprise Hierarchy Matrix
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFullScreen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Exit Fullscreen</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto">{matrixContent}</div>
          </div>
        </div>
      )}
    </>
  );
};
