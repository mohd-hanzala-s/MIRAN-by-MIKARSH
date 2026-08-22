import React, { useMemo, useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import { Filter, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

export const FilterBar: React.FC = () => {
  const { filters, setFilter, resetFilters, employees, filteredEmployees } = useOrbit();
  const [isExpanded, setIsExpanded] = useState(false);

  // Extract unique options from current dataset with memoization
  const businessLines = useMemo(() => Array.from(new Set(employees.map(e => e.businessLine).filter(Boolean))).sort(), [employees]);
  const departments = useMemo(() => Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort(), [employees]);
  const roleFamilies = useMemo(() => Array.from(new Set(employees.map(e => e.roleFamily).filter(Boolean))).sort(), [employees]);
  const careerLevels = useMemo(() => Array.from(new Set(employees.map(e => e.careerLevel).filter(Boolean))).sort(), [employees]);
  const managers = useMemo(() => Array.from(new Set(employees.map(e => e.reportingManager).filter(Boolean))).sort(), [employees]);

  const activeFilterCount = Object.entries(filters).filter(
    ([k, v]) => k !== 'datasetVersion' && k !== 'searchQuery' && v !== 'ALL' && v !== ''
  ).length;

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-2 text-xs text-slate-700 dark:text-slate-300 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Summary & Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-100 font-semibold">
            <Filter className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-teal-600 text-white font-mono text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </div>

          <div className="text-slate-500 dark:text-slate-400 text-[11px]">
            Showing <strong className="text-slate-900 dark:text-slate-100">{filteredEmployees.length}</strong> of{' '}
            <strong className="text-slate-900 dark:text-slate-100">{employees.length}</strong> employees
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-[11px] text-teal-600 dark:text-teal-400 hover:underline font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset all
            </button>
          )}
        </div>

        {/* Right: Quick dropdowns + Expand toggle */}
        <div className="flex items-center gap-2">
          {/* Business Line */}
          <select
            value={filters.businessLine}
            onChange={e => setFilter('businessLine', e.target.value)}
            aria-label="Filter by business line"
            className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-slate-800 dark:text-slate-200 text-xs focus:border-teal-500 focus:outline-none"
          >
            <option value="ALL">All Business Lines</option>
            {businessLines.map(bl => (

              <option key={bl} value={bl}>
                {bl}
              </option>
            ))}
          </select>

          {/* Department */}
          <select
            value={filters.department}
            onChange={e => setFilter('department', e.target.value)}
            aria-label="Filter by department"
            className="bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Career Level */}
          <select
            value={filters.careerLevel}
            onChange={e => setFilter('careerLevel', e.target.value)}
            aria-label="Filter by career level"
            className="bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
          >
            <option value="ALL">All Levels</option>
            {careerLevels.map(l => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          {/* Toggle More Filters */}
          <button
            onClick={() => setIsExpanded(prev => !prev)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
          >
            <span>{isExpanded ? 'Less' : 'More'}</span>
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expanded Row */}
      {isExpanded && (
        <div className="mt-2 pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label htmlFor="filter-roleFamily" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
              Role Family
            </label>
            <select
              id="filter-roleFamily"
              value={filters.roleFamily}
              onChange={e => setFilter('roleFamily', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Role Families</option>
              {roleFamilies.map(rf => (
                <option key={rf} value={rf}>
                  {rf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-manager" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
              Reporting Manager
            </label>
            <select
              id="filter-manager"
              value={filters.manager}
              onChange={e => setFilter('manager', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Managers</option>
              {managers.map(m => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-technical" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
              Technical Classification
            </label>
            <select
              id="filter-technical"
              value={filters.technical}
              onChange={e => setFilter('technical', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Classifications</option>
              <option value="Technical">Technical</option>
              <option value="Non-technical">Non-technical</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-search" className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
              Search by Keyword
            </label>
            <input
              id="filter-search"
              type="text"
              placeholder="Search name, role, skill..."
              value={filters.searchQuery}
              onChange={e => setFilter('searchQuery', e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 text-xs focus:border-blue-500 focus:outline-none placeholder-slate-400"
            />
          </div>
        </div>
      )}
    </div>
  );
};
