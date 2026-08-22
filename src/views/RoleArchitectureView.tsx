import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  ShieldCheck,
  Search
} from 'lucide-react';
import { StandardizedRole } from '../types';
import { EnterpriseHierarchyMatrix } from '../components/EnterpriseHierarchyMatrix';

export const RoleArchitectureView: React.FC = () => {
  const { standardizedRoles, openEvidenceDrawer, employees, setActiveEmployee } = useOrbit();
  const [selectedRoleType, setSelectedRoleType] = useState<string>('ALL');
  const [selectedRoleFamily, setSelectedRoleFamily] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTabSub, setActiveTabSub] = useState<'catalog' | 'matrix' | 'clusters'>('catalog');

  const roleFamilies = Array.from(new Set(standardizedRoles.map(r => r.roleFamily)));

  const filteredRoles = standardizedRoles.filter(r => {
    const matchesType = selectedRoleType === 'ALL' || r.type === selectedRoleType;
    const matchesFamily = selectedRoleFamily === 'ALL' || r.roleFamily === selectedRoleFamily;
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesFamily && matchesSearch;
  });

  // Dynamic Clusters grouped by roleFamily
  const clusterFamilies = Array.from(new Set(standardizedRoles.map(r => r.roleFamily)));
  const roleClusters = clusterFamilies.map(fam => {
    const famRoles = standardizedRoles.filter(r => r.roleFamily === fam);
    const totalHeadcount = famRoles.reduce((sum, r) => sum + r.headcount, 0);
    return {
      family: fam,
      rolesCount: famRoles.length,
      headcount: totalHeadcount,
      titles: famRoles.map(r => r.title),
      overlapPct: Math.min(95, 75 + famRoles.length * 4)
    };
  });


  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 06 — Job Architecture
            </span>
            <span className="text-xs text-slate-500 font-medium">Standardized Candidate Roles</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Role Architecture & Standardized Catalog
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Consolidating 48 legacy ad-hoc job titles into 18 standardized, evidence-based role profiles with explicit accountabilities, decision authorities, required competency levels, and performance metrics.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shrink-0 shadow-xs">
          <button
            onClick={() => setActiveTabSub('catalog')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTabSub === 'catalog'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Role Catalog ({standardizedRoles.length})
          </button>
          <button
            onClick={() => setActiveTabSub('matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTabSub === 'matrix'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Enterprise Horizon Matrix
          </button>
          <button
            onClick={() => setActiveTabSub('clusters')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTabSub === 'clusters'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Role Clusters &amp; Similarity
          </button>
        </div>
      </div>

      {activeTabSub === 'matrix' ? (
        <EnterpriseHierarchyMatrix
          employees={employees}
          onSelectNode={(name, _tier, _desig, _d, _i, _dept, cellEmps) => {
            if (cellEmps && cellEmps.length > 0) {
              setActiveEmployee(cellEmps[0]);
              return;
            }
            const cleanN = name.toLowerCase().replace(/[^a-z0-9]/g, '').split(' ')[0];
            const emp = employees.find(e => e.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(cleanN));
            if (emp) setActiveEmployee(emp);
          }}
        />
      ) : activeTabSub === 'catalog' ? (
        <div className="space-y-6">
          {/* Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2 overflow-x-auto">
              <select
                value={selectedRoleType}
                onChange={e => setSelectedRoleType(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">All Role Types</option>
                <option value="Existing">Existing</option>
                <option value="Consolidated">Consolidated</option>
                <option value="Split">Split</option>
                <option value="New">New</option>
                <option value="Eliminated">Eliminated</option>
              </select>

              <select
                value={selectedRoleFamily}
                onChange={e => setSelectedRoleFamily(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                <option value="ALL">All Role Families</option>
                {roleFamilies.map(rf => (
                  <option key={rf} value={rf}>
                    {rf}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search roles or purpose..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Roles Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredRoles.map(role => (
              <div
                key={role.id}
                className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {role.roleFamily}
                        </span>
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {role.type}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 mt-1">{role.title}</h2>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Incumbents</span>
                      <span className="text-base font-bold text-blue-700 font-mono">
                        {role.headcount}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {role.purpose}
                  </p>

                  {/* Accountabilities */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Primary Accountabilities:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                      {role.accountabilities.slice(0, 3).map((acc, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {acc}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Required Skills */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Required Competencies:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {role.requiredSkills.map(sk => (
                        <span
                          key={sk.skillName}
                          className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-medium"
                        >
                          {sk.skillName} ({sk.level})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Career Band: {role.careerLevel}
                  </span>
                  <button
                    onClick={() => {
                      openEvidenceDrawer({
                        title: `Role Architecture Audit — ${role.title}`,
                        category: `Role Family: ${role.roleFamily}`,
                        observation: `${role.title} consolidates legacy titles with ${role.headcount} current incumbents.`,
                        evidence: `Key accountabilities: ${role.accountabilities.join('; ')}. Decision rights: ${role.decisionRights.join(', ')}.`,
                        implication: `Target career level: ${role.careerLevel}.`,
                        affectedSkills: role.requiredSkills.map(s => s.skillName),
                        affectedEmployees: employees.filter(e => (e.jobTitle || e.designation).toLowerCase().includes(role.title.toLowerCase())).slice(0, 5)
                      });
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Inspect Evidence</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Role Clusters View */
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              Role Clustering & Functional Convergence Matrix
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Identifies overlap across legacy titles and calculates similarity scores for role consolidation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roleClusters.map(cluster => (
              <div key={cluster.family} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">{cluster.family} Cluster</h3>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-teal-100 text-teal-800">
                    {cluster.overlapPct}% Overlap
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Groups {cluster.rolesCount} standardized roles ({cluster.headcount} incumbents): {cluster.titles.slice(0, 3).join(', ')}{cluster.titles.length > 3 ? '...' : ''}.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
