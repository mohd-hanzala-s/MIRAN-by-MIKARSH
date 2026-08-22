import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  ShieldCheck,
  Users,
  Cpu
} from 'lucide-react';

import { LearningProgram } from '../types';


export const LearningView: React.FC = () => {
  const { employees, openEvidenceDrawer, setActiveEmployee } = useOrbit();
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');

  const learningPrograms: LearningProgram[] = React.useMemo(() => {
    if (!employees || employees.length === 0) return [];

    const depts = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
    return depts.slice(0, 6).map((dept, idx) => {
      const deptEmps = employees.filter(e => e.department === dept);
      const skillsInDept = Array.from(new Set(deptEmps.flatMap(e => e.skills || []))).slice(0, 3);
      const priorities: ('Immediate' | 'Medium' | 'Long-term')[] = ['Immediate', 'Medium', 'Long-term'];

      return {
        id: `prog-${idx + 1}-${dept.toLowerCase().replace(/\s+/g, '-')}`,
        title: `${dept} Advanced Domain & Capability Mastery`,
        capabilityDomain: dept,
        targetRole: `${dept} Specialists & Leads`,
        targetLevel: 'L3 to L6 Professionals',
        skillGapsAddressed: skillsInDept.length > 0 ? skillsInDept : ['Domain Delivery', 'Technical Standards'],
        durationWeeks: 8 + (idx * 2),
        format: (idx % 2 === 0 ? 'Workshop' : 'Mentorship') as LearningProgram['format'],
        priority: priorities[idx % 3],
        enrolledEmployees: deptEmps.slice(0, 4).map(e => e.name)
      };
    });
  }, [employees]);

  const filteredPrograms = learningPrograms.filter(
    p => selectedPriority === 'ALL' || p.priority === selectedPriority
  );

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-50 via-white to-indigo-50 border border-purple-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
              Module 09 — Capability Framework
            </span>
            <span className="text-xs text-slate-500 font-medium">Downstream Capability & Learning Curricula</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Learning & Capability Development Architecture
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Translating verified role skill gaps directly into structured capability pathways. Designed downstream of: <strong>Work → Skills → Roles → Capability Gaps → Learning</strong>.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-center shrink-0 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Active Programs</span>
          <span className="text-lg font-bold text-purple-700 font-mono">{learningPrograms.length}</span>
        </div>
      </div>

      {/* Priority Filters */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] uppercase font-bold text-slate-500 mr-2">Filter By Priority:</span>
        {['ALL', 'Immediate', 'Medium', 'Long-term'].map(p => (
          <button
            key={p}
            onClick={() => setSelectedPriority(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              selectedPriority === p
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Learning Programs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPrograms.map(prog => (
          <div
            key={prog.id}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between space-y-4 shadow-xs"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-mono text-[10px] font-semibold">
                      {prog.capabilityDomain}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                        prog.priority === 'Immediate'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {prog.priority} Priority
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-slate-900 mt-1">{prog.title}</h2>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Duration</span>
                  <span className="text-sm font-bold text-slate-800 font-mono">
                    {prog.durationWeeks} Weeks
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                <div>
                  <strong className="text-slate-500 block">Target Role:</strong>
                  <span className="text-slate-800 font-medium">{prog.targetRole}</span>
                </div>
                <div>
                  <strong className="text-slate-500 block">Format:</strong>
                  <span className="text-indigo-700 font-medium">{prog.format} Delivery</span>
                </div>
              </div>

              {/* Skills Addressed */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-emerald-600" />
                  <span>Competency Gaps Addressed:</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {prog.skillGapsAddressed.map(sk => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Enrolled Talent */}
              <div className="space-y-1 pt-1">
                <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                  <Users className="w-3 h-3 text-blue-600" />
                  <span>Enrolled Talent Cohort ({prog.enrolledEmployees.length}):</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {prog.enrolledEmployees.map(name => (
                    <span
                      key={name}
                      onClick={() => {
                        const matchedEmp = employees.find(e => e.name.toLowerCase().includes(name.toLowerCase()));
                        if (matchedEmp) setActiveEmployee(matchedEmp);
                      }}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[10px] cursor-pointer transition-colors"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[10px] text-slate-500">
                Target: {prog.targetLevel}
              </span>
              <button
                onClick={() => {
                  const matchedEmps = employees.filter(e =>
                    prog.enrolledEmployees.some(name => e.name.toLowerCase().includes(name.toLowerCase()))
                  );
                  openEvidenceDrawer({
                    title: `Capability Development Audit — ${prog.title}`,
                    category: `Learning Curriculum (${prog.capabilityDomain})`,
                    observation: `${prog.title} addresses ${prog.skillGapsAddressed.length} verified capability gaps.`,
                    evidence: `Target roles: ${prog.targetRole} (${prog.targetLevel}). Duration: ${prog.durationWeeks} weeks. Enrolled candidates: ${prog.enrolledEmployees.join(', ')}.`,
                    implication: `Bridges key-person risks and establishes certified bench succession.`,
                    affectedEmployees: matchedEmps.length > 0 ? matchedEmps : employees.slice(0, 3),
                    affectedSkills: prog.skillGapsAddressed
                  });
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Inspect Evidence</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
