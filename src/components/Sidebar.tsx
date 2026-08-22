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
  Award,
  GraduationCap,
  Presentation,
  Database,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Scale
} from 'lucide-react';
import { MiranMark, MiranBrandLockup } from './MiranLogo';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab } = useOrbit();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const navItems = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'workforce', label: 'Workforce Census', icon: Users },
    { id: 'work-universe', label: 'Work Universe', icon: Compass },
    { id: 'focus-group', label: 'Capture Work (Focus)', icon: Mic },
    { id: 'skills', label: 'Skills & Capabilities', icon: Cpu },
    { id: 'roles', label: 'Role Architecture', icon: Boxes },
    { id: 'org-design', label: 'Org Structure Viewer', icon: Network },
    { id: 'talent', label: 'Talent & Succession', icon: Award },
    { id: 'learning', label: 'Learning Pathways', icon: GraduationCap },
    { id: 'executive-story', label: 'Executive Story Deck', icon: Presentation },
    { id: 'data-updates', label: 'Data & Updates', icon: Database },
    { id: 'guide', label: 'User Manual & Guide', icon: BookOpen },
    { id: 'about', label: 'About & Legal', icon: Scale }
  ];

  return (
    <aside
      className={`shrink-0 bg-[#0B132B] text-slate-300 flex flex-col justify-between border-r border-slate-800 transition-all duration-200 z-30 select-none ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Top Header */}
      <div className={`p-3 border-b border-slate-800 flex items-center justify-between ${isCollapsed ? 'justify-center' : ''}`}>
        {!isCollapsed ? (
          <div className="flex items-center overflow-hidden">
            <MiranBrandLockup height={28} theme="white" />
          </div>
        ) : (
          <MiranMark size={28} theme="white" />
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
          title={isCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="p-2 space-y-1 flex-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id || (item.id === 'org-design' && (activeTab === 'org-studio' || activeTab === 'scenarios'));
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center rounded-xl transition-all group cursor-pointer ${
                isCollapsed ? 'justify-center p-2.5' : 'justify-start px-3 py-2.5 gap-3'
              } ${
                isActive
                  ? 'bg-[#0F766E] text-white font-bold shadow-md shadow-teal-900/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />

              {!isCollapsed && (
                <span
                  className={`text-xs tracking-tight truncate block ${
                    isActive ? 'text-white font-bold' : 'text-slate-300 group-hover:text-white font-medium'
                  }`}
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pinned Bottom Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-slate-800 bg-[#070D1F]">
          <div className="px-3.5 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-[10px] text-slate-400 flex flex-col gap-1.5 shadow-xs">
            <div className="flex items-center justify-between text-white font-bold">
              <span className="flex items-center gap-1.5">
                <MiranMark size={14} theme="white" />
                <span className="font-mono uppercase tracking-wider text-[9.5px]">MIRAN by MIKARSH</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Local Air-Gapped Engine Active" />
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[8.5px] font-mono text-slate-400">
              <span className="text-teal-400 font-semibold">100% Local &amp; Air-Gapped</span>
              <span>v2.4.0</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
