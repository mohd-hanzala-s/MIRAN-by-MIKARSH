import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  LayoutDashboard,
  Users,
  Compass,
  Mic,
  Cpu,
  Boxes,
  Network,
  Sliders,
  Award,
  GraduationCap,
  Presentation,
  Database,
  BookOpen,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Layers,
  Scale
} from 'lucide-react';

export const BottomNavBar: React.FC = () => {
  const { activeTab, setActiveTab, employees, standardizedRoles } = useOrbit();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const pathwayCount = Math.min(6, new Set(employees.map(e => e.department)).size);

  const evidenceStages = [
    { id: 'workforce', number: '01', label: 'People (Census)', count: `${employees.length} Staff` },
    { id: 'work-universe', number: '02', label: 'Work (Universe)', count: 'Core Tasks' },
    { id: 'skills', number: '03', label: 'Skills & Capabilities', count: 'Taxonomy' },
    { id: 'roles', number: '04', label: 'Role Architecture', count: `${standardizedRoles.length} Standard` },
    { id: 'org-design', number: '05', label: 'Org Structure', count: 'Hierarchy' },
    { id: 'learning', number: '06', label: 'Capability Pathways', count: `${pathwayCount} Pathways` }
  ];

  const allTabs = [
    { id: 'overview', number: '01', label: 'Overview', icon: LayoutDashboard },
    { id: 'workforce', number: '02', label: 'Workforce', icon: Users },
    { id: 'work-universe', number: '03', label: 'Work Universe', icon: Compass },
    { id: 'focus-group', number: '04', label: 'Capture Work', icon: Mic },
    { id: 'skills', number: '05', label: 'Skills', icon: Cpu },
    { id: 'roles', number: '06', label: 'Roles', icon: Boxes },
    { id: 'org-design', number: '07', label: 'Current Org', icon: Network },
    { id: 'scenarios', number: '08', label: 'Org Studio (Editor)', icon: Sliders, highlight: true },
    { id: 'talent', number: '09', label: 'Talent (9-Box)', icon: Award },
    { id: 'learning', number: '10', label: 'Learning', icon: GraduationCap },
    { id: 'executive-story', number: '11', label: 'Exec Deck', icon: Presentation },
    { id: 'data-updates', number: '12', label: 'Data & Updates', icon: Database },
    { id: 'guide', number: '13', label: 'Screen Guide', icon: BookOpen },
    { id: 'about', number: '14', label: 'About & Legal', icon: Scale }
  ];

  return (
    <footer className="sticky bottom-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-slate-200 shadow-2xl transition-all select-none">
      {/* Top Strip: Embedded Evidence Chain + Collapse Toggle */}
      <div className="px-4 py-1.5 border-b border-slate-800/80 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 overflow-x-auto py-0.5 flex-1 max-w-5xl">
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-blue-400 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-blue-400" />
            <span>EVIDENCE CHAIN:</span>
          </span>

          <div className="flex items-center gap-1 shrink-0 flex-wrap">
            {evidenceStages.map((stage, idx) => {
              const isStageActive = activeTab === stage.id;
              return (
                <React.Fragment key={stage.id}>
                  <button
                    onClick={() => setActiveTab(stage.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      isStageActive
                        ? 'bg-blue-600 text-white shadow-xs scale-[1.03]'
                        : 'bg-slate-800/90 text-slate-400 hover:text-white hover:bg-slate-700/80 border border-slate-700/50'
                    }`}
                  >
                    <span className="font-mono text-[9px] opacity-70">{stage.number}.</span>
                    <span>{stage.label}</span>
                  </button>
                  {idx < evidenceStages.length - 1 && (
                    <ArrowRight className="w-2.5 h-2.5 text-slate-600 shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-[10px] font-mono flex items-center gap-1 border border-slate-700 transition-all cursor-pointer shrink-0"
          title={isExpanded ? 'Minimize Navigation Bar' : 'Expand Navigation Bar'}
        >
          <span>{isExpanded ? 'Compact' : 'Expand'}</span>
          {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>
      </div>

      {/* Main Tabs Horizontal Row */}
      {isExpanded && (
        <div className="px-4 py-2 overflow-x-auto flex items-center justify-start md:justify-center gap-1.5 transition-all">
          {allTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 scale-[1.03]'
                    : tab.highlight
                    ? 'bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-200 border border-indigo-700/60 shadow-2xs'
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : tab.highlight ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span className="font-mono text-[9.5px] opacity-60">{tab.number}</span>
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </footer>
  );
};
