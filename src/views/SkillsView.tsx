import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Check,
  X,
  Search,
  Sparkles
} from 'lucide-react';
import { SkillCategory, SkillItem } from '../types';


export const SkillsView: React.FC = () => {
  const { skills, normalizationMappings, acceptMapping, rejectMapping, openEvidenceDrawer, employees } = useOrbit();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTabSub, setActiveTabSub] = useState<'taxonomy' | 'normalization'>('taxonomy');

  const categories: SkillCategory[] = [
    'Technical',
    'Functional',
    'Domain',
    'Digital',
    'Behavioral',
    'Leadership',
    'Regulatory',
    'Commercial'
  ];

  const filteredSkills = skills.filter((s: SkillItem) => {
    const matchesCategory = selectedCategory === 'ALL' || s.category === selectedCategory;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const pendingNormalizations = normalizationMappings.filter(s => s.status === 'Pending');

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 05 — Skills & Capabilities
            </span>
            <span className="text-xs text-slate-500 font-medium">8 Capability Domains & AI Normalization</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Skills Architecture & Capability Governance
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Standardized ontology classifying technical, regulatory, and leadership competencies. Includes an interactive AI normalization workbench to consolidate ad-hoc terminology into enterprise capabilities.
          </p>
        </div>

        {/* Sub-Tab Navigation */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shrink-0 shadow-xs">
          <button
            onClick={() => setActiveTabSub('taxonomy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTabSub === 'taxonomy'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Skills Taxonomy ({skills.length})
          </button>
          <button
            onClick={() => setActiveTabSub('normalization')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTabSub === 'normalization'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Normalization Workbench</span>
            {pendingNormalizations.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-mono">
                {pendingNormalizations.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTabSub === 'taxonomy' ? (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setSelectedCategory('ALL')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  selectedCategory === 'ALL'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                }`}
              >
                All Domains
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search skills, aliases..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSkills.map(skill => (
              <div
                key={skill.id}
                onClick={() => {
                  const matchedEmps = employees.filter(e => e.skills?.some(sk => typeof sk === 'string' && sk.toLowerCase().includes(skill.name.toLowerCase())));
                  openEvidenceDrawer({

                    title: `Skill Audit — ${skill.name}`,
                    category: `Domain: ${skill.category}`,
                    observation: `${skill.name} is a standardized capability possessed by ${skill.employeeCount} employees.`,
                    evidence: `Governed proficiency levels: Foundational (1) through Expert (4). Scarcity Index: ${skill.scarcityIndex}%.`,
                    implication: skill.singlePointRisk ? 'High scarcity single point vulnerability detected.' : 'Sufficient enterprise distribution.',
                    affectedSkills: [skill.name],
                    affectedEmployees: matchedEmps.slice(0, 5)
                  });
                }}
                className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all cursor-pointer space-y-4 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {skill.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                        skill.singlePointRisk
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {skill.singlePointRisk ? 'Single Point Risk' : 'Distributed'}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">{skill.name}</h3>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{skill.description}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Domain: <strong className="text-slate-800">{skill.domain}</strong></span>
                    <span className="text-slate-500">Scarcity: <strong className="text-blue-700 font-mono">{skill.scarcityIndex}%</strong></span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-bold text-blue-700">
                    {skill.employeeCount} Practitioners
                  </span>
                  <span className="text-blue-700 font-semibold flex items-center gap-1">
                    <span>Inspect</span>
                    <span>→</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Normalization Workbench */
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  AI-Assisted Skill Normalization Workbench
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Review automated alias detections. Accepting standardizes the raw term across all employee records.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200">
              {pendingNormalizations.length} Pending Actions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Raw Unstructured Term</th>
                  <th className="py-3 px-4">Proposed Standard Skill</th>
                  <th className="py-3 px-4">AI Confidence</th>
                  <th className="py-3 px-4">Resolution Rationale</th>
                  <th className="py-3 px-4 text-right">Governance Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {normalizationMappings.map(sug => (
                  <tr key={sug.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono text-rose-700 font-medium">
                      &ldquo;{sug.originalTerm}&rdquo;
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {sug.standardizedSkill}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {Math.round(sug.confidence * 100)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-[11px] max-w-xs">
                      {sug.reason}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {sug.status === 'Pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => acceptMapping(sug.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] shadow-2xs"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => rejectMapping(sug.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`font-mono text-[10px] font-semibold ${
                            sug.status === 'Accepted' ? 'text-emerald-700' : 'text-slate-400'
                          }`}
                        >
                          {sug.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
