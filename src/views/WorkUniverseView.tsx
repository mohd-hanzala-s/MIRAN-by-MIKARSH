import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Building,
  Target
} from 'lucide-react';
import { WorkClassification, Activity } from '../types';

export const WorkUniverseView: React.FC = () => {
  const { workstreams, openEvidenceDrawer, employees } = useOrbit();
  const [selectedClassification, setSelectedClassification] = useState<string>('ALL');

  const classifications: { type: WorkClassification; label: string; color: string; badge: string }[] = [
    { type: 'Strategic', label: 'Strategic Growth', color: 'border-indigo-200 bg-indigo-50/50 text-indigo-900', badge: 'bg-indigo-100 text-indigo-800' },
    { type: 'Core', label: 'Core Operational', color: 'border-blue-200 bg-blue-50/50 text-blue-900', badge: 'bg-blue-100 text-blue-800' },
    { type: 'Enabling', label: 'Enabling & Support', color: 'border-purple-200 bg-purple-50/50 text-purple-900', badge: 'bg-purple-100 text-purple-800' },
    { type: 'Administrative', label: 'Administrative', color: 'border-slate-300 bg-slate-100/50 text-slate-900', badge: 'bg-slate-200 text-slate-800' },
    { type: 'Duplicated', label: 'Duplicated Effort', color: 'border-amber-200 bg-amber-50/50 text-amber-900', badge: 'bg-amber-100 text-amber-800' },
    { type: 'Fragmented', label: 'Fragmented Tasks', color: 'border-orange-200 bg-orange-50/50 text-orange-900', badge: 'bg-orange-100 text-orange-800' },
    { type: 'Orphaned', label: 'Orphaned (No Owner)', color: 'border-rose-200 bg-rose-50/50 text-rose-900', badge: 'bg-rose-100 text-rose-800' },
    { type: 'Automation Candidate', label: 'Automation Target', color: 'border-teal-200 bg-teal-50/50 text-teal-900', badge: 'bg-teal-100 text-teal-800' },
    { type: 'Outsourcing Candidate', label: 'Outsourcing Candidate', color: 'border-pink-200 bg-pink-50/50 text-pink-900', badge: 'bg-pink-100 text-pink-800' },
    { type: 'Elimination Candidate', label: 'Elimination Candidate', color: 'border-rose-300 bg-rose-50/60 text-rose-900', badge: 'bg-rose-100 text-rose-800' }
  ];

  // Flatten activities
  const allActivities = workstreams.flatMap(ws =>
    ws.activities.map(act => ({ ...act, workstreamName: ws.name, businessLine: ws.businessLine }))
  );

  const filteredActs = selectedClassification === 'ALL'
    ? allActivities
    : allActivities.filter(a => a.classification === selectedClassification);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 03 — Work Universe
            </span>
            <span className="text-xs text-slate-500 font-medium">10 Core Work Classifications</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Work Universe & Activity Decomposition
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Deconstructing all enterprise activities across 10 functional classifications to identify core value drivers, single-point dependencies, redundant tasks, and AI automation opportunities.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-center shrink-0 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 block">Total Activities</span>
          <span className="text-xl font-bold text-blue-700 font-mono">{allActivities.length}</span>
        </div>
      </div>

      {/* Classifications Filter Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        <button
          onClick={() => setSelectedClassification('ALL')}
          className={`p-3 rounded-xl border text-left transition-all shadow-xs ${
            selectedClassification === 'ALL'
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
          }`}
        >
          <span className="text-[10px] uppercase font-bold block opacity-80">View All</span>
          <span className="text-lg font-bold font-mono">{allActivities.length}</span>
        </button>

        {classifications.map(c => {
          const isSelected = selectedClassification === c.type;
          return (
            <button
              key={c.type}
              onClick={() => setSelectedClassification(c.type)}
              className={`p-3 rounded-xl border text-left transition-all shadow-xs ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : `bg-white hover:bg-slate-50 border-slate-200 ${c.color}`
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold truncate">{c.type}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                  isSelected ? 'bg-blue-700 text-white' : c.badge
                }`}>
                  {allActivities.filter(a => a.classification === c.type).length}
                </span>
              </div>
              <div className="text-xs font-semibold mt-1 truncate">{c.label}</div>
            </button>
          );
        })}
      </div>

      {/* Activities Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Mapped Activities ({filteredActs.length})
          </span>
          <span className="text-xs text-slate-500">
            Click any activity card to inspect full evidence drilldown
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredActs.map(act => (
            <div
              key={act.id}
              onClick={() => {
                openEvidenceDrawer({
                  title: `Activity Audit — ${act.name}`,
                  category: `Work Classification: ${act.classification}`,
                  observation: `${act.name} consumes approximately ${act.timeSpentPct}% of team capacity.`,
                  evidence: `Complexity: ${act.complexity}, Criticality: ${act.criticality}, Frequency: ${act.frequency}. Decision Authority: ${act.decisionAuthority}.`,
                  implication: `Requires competencies in ${act.requiredSkills.join(', ')}.`,
                  affectedSkills: act.requiredSkills,
                  affectedEmployees: employees.filter(e => act.participants && (act.participants.includes(e.name) || act.participants.includes(e.id))).slice(0, 5)
                });
              }}

              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all cursor-pointer space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    {act.classification}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    {act.timeSpentPct}% Time
                  </span>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{act.name}</h3>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{act.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Criticality</span>
                    <span className="font-semibold text-slate-800">{act.criticality}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Frequency</span>
                    <span className="font-semibold text-slate-800">{act.frequency}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Required Competencies
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {act.requiredSkills.map(sk => (
                      <span
                        key={sk}
                        className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-medium border border-indigo-100"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="text-[11px] truncate">Workstream: {act.workstreamName}</span>
                <span className="text-blue-700 font-semibold flex items-center gap-1 shrink-0">
                  <span>Evidence</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
