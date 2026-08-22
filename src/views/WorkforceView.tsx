import React, { useEffect, useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Download,
  Grid,
  List,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Employee } from '../types';

export const WorkforceView: React.FC = () => {
  const { filteredEmployees, setActiveEmployee } = useOrbit();
  const [viewLayout, setViewLayout] = useState<'table' | 'grid'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredEmployees.length]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const exportCsv = () => {
    const headers = [
      'Employee ID',
      'Name',
      'Designation',
      'Department',
      'Business Line',
      'Role Family',
      'Career Level',
      'Reporting Manager',
      'Location',
      'Rating',
      'Potential',
      '9-Box',
      'Critical Role',
      'Successor'
    ];

    const rows = filteredEmployees.map(e => [
      e.id,
      `"${e.name || ''}"`,
      `"${e.designation || ''}"`,
      `"${e.department || ''}"`,
      `"${e.businessLine || ''}"`,
      `"${e.roleFamily || ''}"`,
      `"${e.careerLevel || ''}"`,
      `"${e.reportingManager || ''}"`,
      `"${e.location || ''}"`,
      Number(e.perfRating || 0).toFixed(1),
      `"${e.potentialRating || 'Medium'}"`,
      `"${e.nineBox || ''}"`,
      e.criticalRole,
      `"${e.successor || ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MIRAN_Workforce_Census_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };


  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 02 — Workforce Census
            </span>
            <span className="text-xs text-slate-500 font-medium">Empirical Baseline & Employee Inventory</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Workforce Master Explorer
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Directly ingested from baseline workbook. Click on any employee row or card to inspect their complete profile, KRAs, competency matrix, and 4-tier data provenance audit.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 transition-colors flex items-center gap-2 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export CSV ({filteredEmployees.length})</span>
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-900">{paginatedEmployees.length}</strong> of{' '}
          <strong className="text-slate-900">{filteredEmployees.length}</strong> matching employees
        </div>

        <div className="flex items-center gap-2">
          {/* Layout Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewLayout('table')}
              className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                viewLayout === 'table'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Table View"
              aria-label="Switch to table view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewLayout('grid')}
              className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                viewLayout === 'grid'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Card Grid View"
              aria-label="Switch to card grid view"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content: Table or Grid */}
      {viewLayout === 'table' ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Emp ID & Name</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Manager</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">9-Box Placement</th>
                  <th className="py-3 px-4">Critical Role</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-600">No Employee Records Found</p>
                        <p className="text-xs">Workspace is clean or no records match your filter criteria. Import a census file from the header to populate data.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map(emp => (
                    <tr
                      key={emp.id}
                      onClick={() => setActiveEmployee(emp)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {emp.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">{emp.id}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{emp.designation}</td>
                      <td className="py-3 px-4 text-slate-600">{emp.department}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-100 text-slate-700 font-medium">
                          {emp.careerLevel ? emp.careerLevel.split('–')[0].trim() : 'L-'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{emp.reportingManager || '—'}</td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 text-[11px]">
                          ★ {Number(emp.perfRating || 0).toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-700">
                          {emp.nineBox || 'Core Contributor'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {emp.criticalRole === 'Yes' ? (
                          <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            Critical
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Standard</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            setActiveEmployee(emp);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-700 text-[11px] font-medium transition-all"
                        >
                          Profile →
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : paginatedEmployees.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-slate-400">
          <p className="font-semibold text-slate-600">No Employee Records Found</p>
          <p className="text-xs">Workspace is clean or no records match your filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedEmployees.map(emp => (
            <div
              key={emp.id}
              onClick={() => setActiveEmployee(emp)}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all cursor-pointer space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block">{emp.id}</span>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{emp.name}</h3>
                    <p className="text-xs text-blue-700 font-medium">{emp.designation}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-slate-100 text-slate-700">
                    {emp.careerLevel ? emp.careerLevel.split('–')[0].trim() : 'L-'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Department</span>
                    <span className="font-semibold text-slate-800">{emp.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Manager</span>
                    <span className="font-semibold text-slate-800">{emp.reportingManager || '—'}</span>
                  </div>
                </div>

                {emp.skills && emp.skills.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Core Skills
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {emp.skills.slice(0, 3).map((sk, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-amber-700 font-semibold text-[11px]">
                  Rating: {Number(emp.perfRating || 0).toFixed(1)}/5.0
                </span>
                <span className="text-blue-700 font-semibold text-[11px] flex items-center gap-1">
                  <span>View Details</span>
                  <span>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500">
            Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="p-2 rounded-lg border border-slate-300 text-slate-700 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="p-2 rounded-lg border border-slate-300 text-slate-700 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
