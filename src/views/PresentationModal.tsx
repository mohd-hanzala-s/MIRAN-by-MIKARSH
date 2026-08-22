import React, { useEffect, useState, useMemo } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  Building,
  Workflow
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { MIRAN_ASSETS } from '../config/miranLogoAssets';
import { MiranBrandLockup, MiranTaglineLockup } from '../components/MiranLogo';
import { MIRAN_BRAND } from '../config/miranBrand';
import { buildAuthoritativeOrgTree } from '../engine/orgHierarchyTree';

export const PresentationModal: React.FC = () => {
  const {
    isPresentationMode,
    setIsPresentationMode,
    currentSlideIndex,
    employees,
    activeVersion,
    exportPptxDeck,
    exportHtmlReport
  } = useOrbit();

  const totalHeadcount = employees.length;
  const [slideIdx, setSlideIdx] = useState<number>(0);

  const departments = useMemo(() => {
    return Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
  }, [employees]);

  // Dynamic slides list
  const orgSlides = useMemo(() => {
    if (employees.length === 0) {
      return [
        { id: 'empty', title: 'Executive Presentation', subtitle: 'No Workforce Census Loaded', category: 'Clean State' }
      ];
    }

    return [
      { id: 'cover', title: 'Executive Organization Architecture Deck', subtitle: `Workforce Census & Structural Governance (${totalHeadcount} Staff)`, category: 'Executive Briefing' },
      { id: 'analytics-1', title: 'Workforce Distribution & Career Mix', subtitle: `Practice Headcount & Seniority Breakdown across ${departments.length} Departments`, category: 'Analytics' },
      { id: 'enterprise-tree', title: 'Enterprise Organization Tree', subtitle: 'Apex Governance & Departmental Cascade', category: 'Enterprise Hierarchy' },
      ...departments.slice(0, 8).map(dept => ({
        id: `dept-${dept.toLowerCase().replace(/\s+/g, '-')}`,
        title: `${dept} Practice — Cascading Tree`,
        subtitle: `${employees.filter(e => e.department === dept).length} Staff • Subordinate Pods & Direct Reporting Chains`,
        category: 'Practice Hierarchy',
        deptName: dept
      })),
      { id: 'span-analytics', title: 'Management Depth & Span of Control', subtitle: 'Managerial Leverage & Direct Report Spans', category: 'Structural Intelligence' }
    ];
  }, [employees, totalHeadcount, departments]);

  const totalSlides = orgSlides.length;
  const currentSlide = orgSlides[slideIdx] || orgSlides[0];

  useEffect(() => {
    if (isPresentationMode && currentSlideIndex != null) {
      setSlideIdx(Math.min(currentSlideIndex, totalSlides - 1));
    }
  }, [isPresentationMode, currentSlideIndex, totalSlides]);

  // Keyboard navigation
  useEffect(() => {
    if (!isPresentationMode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        e.preventDefault();
        setSlideIdx(prev => Math.min(totalSlides - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIdx(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setIsPresentationMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPresentationMode, totalSlides, setIsPresentationMode]);

  if (!isPresentationMode) return null;

  // Dynamic Chart Data
  const PALETTE = ['#3B82F6', '#8B5CF6', '#F59E0B', '#10B981', '#6366F1', '#EC4899', '#06B6D4', '#64748B'];

  const practiceData = departments.slice(0, 8).map((d, idx) => ({
    name: d.length > 10 ? `${d.slice(0, 8)}...` : d,
    fullName: d,
    count: employees.filter(e => e.department === d).length,
    fill: PALETTE[idx % PALETTE.length]
  }));

  const levelMap = new Map<string, number>();
  employees.forEach(e => {
    const l = (e.careerLevel || 'L3').split('–')[0].trim();
    levelMap.set(l, (levelMap.get(l) || 0) + 1);
  });
  const careerLevelData = Array.from(levelMap.entries()).map(([name, count], idx) => ({
    name,
    count,
    fill: PALETTE[idx % PALETTE.length]
  }));

  const managerCounts = new Map<string, { dept: string; count: number }>();
  employees.forEach(e => {
    if (e.reportingManager) {
      const mgr = e.reportingManager.trim();
      const existing = managerCounts.get(mgr);
      if (existing) {
        existing.count += 1;
      } else {
        managerCounts.set(mgr, { dept: e.department || 'General', count: 1 });
      }
    }
  });

  const spanOfControlData = departments.slice(0, 8).map(dept => {
    const deptMgrs = Array.from(managerCounts.entries()).filter(([_, data]) => data.dept === dept);
    const avg = deptMgrs.length > 0 ? deptMgrs.reduce((sum, [_, data]) => sum + data.count, 0) / deptMgrs.length : 0;
    return {
      practice: dept.length > 10 ? `${dept.slice(0, 8)}...` : dept,
      span: parseFloat(avg.toFixed(1))
    };
  });

  // Top Apex Leader
  const apexLeader = employees.find(e => {
    const d = (e.designation || '').toLowerCase();
    return d.includes('ceo') || d.includes('chief executive') || d.includes('managing director') || d.includes('president');
  }) || employees[0];

  return (
    <div role="dialog" aria-modal="true" aria-label="Presentation mode" className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 lg:p-6 text-white select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <MiranBrandLockup theme="white" />
          <span className="text-xs text-slate-400 font-medium">| {activeVersion}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportPptxDeck}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export PPTX</span>
          </button>
          <button
            onClick={exportHtmlReport}
            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export HTML</span>
          </button>
          <button
            onClick={() => setIsPresentationMode(false)}
            aria-label="Exit presentation mode"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/80 text-slate-300 hover:text-white transition-colors ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Slide Content Canvas */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-6xl mx-auto w-full">
        {employees.length === 0 ? (
          <div className="text-center space-y-4 max-w-md p-8 bg-slate-900 rounded-3xl border border-slate-800">
            <Workflow className="w-12 h-12 text-teal-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">No Workforce Census Data</h2>
            <p className="text-xs text-slate-400">Upload your organization census spreadsheet from the main dashboard to generate presentation slides.</p>
          </div>
        ) : (
          <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl flex flex-col justify-between min-h-[500px]">
            {/* Slide Title */}
            <div className="border-b border-slate-800 pb-4 mb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-teal-400 px-2 py-0.5 rounded bg-teal-950/60 border border-teal-800">
                  {currentSlide.category}
                </span>
                <h2 className="text-xl lg:text-2xl font-black text-white mt-1.5">{currentSlide.title}</h2>
                <p className="text-xs text-slate-400">{currentSlide.subtitle}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-slate-500">
                  Slide {slideIdx + 1} / {totalSlides}
                </span>
              </div>
            </div>

            {/* Slide Body */}
            <div className="flex-1 flex items-center justify-center py-4">
              {slideIdx === 0 && (
                <div className="text-center space-y-6 max-w-2xl flex flex-col items-center">
                  <img
                    src={MIRAN_ASSETS.logoDark}
                    alt="MIRAN by MIKARSH"
                    className="h-20 w-auto object-contain select-none shadow-md"
                    draggable={false}
                  />
                  <div className="space-y-2">
                    <h1 className="text-2xl font-black text-white">{apexLeader ? apexLeader.department || 'Enterprise Organization' : 'Workforce Architecture'}</h1>
                    <p className="text-xs text-slate-300">Executive structural briefing and talent topology for {totalHeadcount} staff across {departments.length} core practices.</p>
                  </div>
                  <MiranTaglineLockup theme="white" height={24} />
                  <div className="grid grid-cols-3 gap-4 pt-2 w-full">
                    <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                      <div className="text-2xl font-black text-teal-400">{totalHeadcount}</div>
                      <div className="text-[11px] text-slate-400 font-semibold mt-1">Total Workforce</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                      <div className="text-2xl font-black text-blue-400">{departments.length}</div>
                      <div className="text-[11px] text-slate-400 font-semibold mt-1">Active Practices</div>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                      <div className="text-2xl font-black text-purple-400">{managerCounts.size}</div>
                      <div className="text-[11px] text-slate-400 font-semibold mt-1">People Managers</div>
                    </div>
                  </div>
                </div>
              )}

              {slideIdx === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full h-[320px]">
                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
                    <h3 className="text-xs font-bold text-slate-300 mb-2">Practice Headcount Distribution</h3>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={practiceData}>
                          <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                          <YAxis stroke="#64748b" fontSize={10} />
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                          <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
                    <h3 className="text-xs font-bold text-slate-300 mb-2">Career Level Mix</h3>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={careerLevelData}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label={(entry: any) => `${entry.name || ''} (${entry.value ?? entry.count ?? ''})`}
                          >
                            {careerLevelData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {currentSlide.id === 'enterprise-tree' && (() => {
                const { roots } = buildAuthoritativeOrgTree(employees);
                const apex = roots[0];

                return (
                  <div className="flex flex-col items-center w-full max-w-5xl space-y-5">
                    {apex && (
                      <div className="p-4 rounded-2xl bg-teal-950/80 border-2 border-teal-500/50 text-center max-w-sm w-full shadow-lg">
                        <span className="text-[10px] font-mono font-bold text-teal-300 uppercase px-2 py-0.5 rounded bg-teal-900/60">
                          Apex Leadership
                        </span>
                        <h4 className="text-sm font-bold text-white mt-1">{apex.employee.name}</h4>
                        <div className="text-xs text-teal-200">{apex.employee.designation || 'Chief Executive'}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">
                          {apex.employee.careerLevel || 'Executive'} • {apex.employee.department || 'Enterprise'}
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full max-h-72 overflow-y-auto pr-1">
                      {(apex ? apex.children : []).slice(0, 12).map((branch, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/70 text-xs">
                          <div className="font-bold text-white truncate">{branch.employee.name}</div>
                          <div className="text-slate-400 text-[11px] truncate">{branch.employee.designation}</div>
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700 text-[10px] text-slate-500">
                            <span className="truncate">{branch.employee.department || '—'}</span>
                            <span className="font-mono text-teal-400">Directs: {branch.directsCount}</span>
                          </div>
                        </div>
                      ))}
                      {!apex && (
                        <div className="text-slate-400 text-xs col-span-full text-center py-6">
                          No hierarchy could be resolved from this census.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {currentSlide.id !== 'enterprise-tree' && currentSlide.id !== 'cover' && currentSlide.id !== 'analytics-1' && currentSlide.id !== 'span-analytics' && (() => {
                const deptName = (currentSlide as any).deptName || departments[0];
                const deptEmps = employees.filter(e => e.department === deptName);
                const leadEmp = deptEmps.find(e => {
                  const l = (e.careerLevel || '').toLowerCase();
                  return l.includes('l8') || l.includes('l7') || l.includes('head') || l.includes('director') || l.includes('vp');
                }) || deptEmps[0];

                return (
                  <div className="flex flex-col items-center w-full max-w-4xl space-y-6">
                    {leadEmp && (
                      <div className="p-4 rounded-2xl bg-teal-950/80 border-2 border-teal-500/50 text-center max-w-sm w-full shadow-lg">
                        <span className="text-[10px] font-mono font-bold text-teal-300 uppercase px-2 py-0.5 rounded bg-teal-900/60">Practice Leadership</span>
                        <h4 className="text-sm font-bold text-white mt-1">{leadEmp.name}</h4>
                        <div className="text-xs text-teal-200">{leadEmp.designation}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-1">{leadEmp.careerLevel || 'Executive'}</div>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full max-h-60 overflow-y-auto pr-1">
                      {deptEmps.slice(0, 12).map((emp, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-800/70 border border-slate-700/70 text-xs">
                          <div className="font-bold text-white truncate">{emp.name}</div>
                          <div className="text-slate-400 text-[11px] truncate">{emp.designation}</div>
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-700 text-[10px] text-slate-500">
                            <span>Mgr: {emp.reportingManager || '—'}</span>
                            <span className="font-mono text-teal-400">{emp.careerLevel?.split('–')[0].trim() || 'L3'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {slideIdx === totalSlides - 1 && (
                <div className="w-full h-[320px] p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col justify-between">
                  <h3 className="text-xs font-bold text-slate-300 mb-2">Average Span of Control by Practice</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={spanOfControlData}>
                        <XAxis dataKey="practice" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                        <Bar dataKey="span" fill="#10B981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Slide Footer Controls */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4 mt-2">
              <button
                disabled={slideIdx === 0}
                onClick={() => setSlideIdx(p => Math.max(0, p - 1))}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {/* Progress Dots */}
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-md px-2">
                {orgSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      slideIdx === idx ? 'w-6 bg-teal-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                    }`}
                  />
                ))}
              </div>

              <button
                disabled={slideIdx === totalSlides - 1}
                onClick={() => setSlideIdx(p => Math.min(totalSlides - 1, p + 1))}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
