import React, { useState, useEffect, useRef } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Search,
  X,
  User,
  Boxes,
  Cpu,
  Compass,
  ArrowRight
} from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    employees,
    standardizedRoles,
    skills,
    workstreams,
    setActiveEmployee,
    setActiveTab
  } = useOrbit();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setIsSearchOpen(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    } else {
      setQuery('');
    }
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;


  const q = query.toLowerCase().trim();

  // Search Results
  const matchedEmployees = q
    ? employees
        .filter(
          e =>
            e.name.toLowerCase().includes(q) ||
            e.id.toLowerCase().includes(q) ||
            e.designation.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q) ||
            e.skills.some(s => s.toLowerCase().includes(q))
        )
        .slice(0, 5)
    : [];

  const matchedRoles = q
    ? standardizedRoles
        .filter(
          r =>
            r.title.toLowerCase().includes(q) ||
            r.purpose.toLowerCase().includes(q) ||
            r.roleFamily.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const matchedSkills = q
    ? skills
        .filter(
          s =>
            s.name.toLowerCase().includes(q) ||
            s.domain.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const matchedWorkstreams = q
    ? workstreams
        .filter(
          ws =>
            ws.name.toLowerCase().includes(q) ||
            ws.description.toLowerCase().includes(q) ||
            ws.activities.some(a => a.name.toLowerCase().includes(q))
        )
        .slice(0, 3)
    : [];

  const totalResults =
    matchedEmployees.length +
    matchedRoles.length +
    matchedSkills.length +
    matchedWorkstreams.length;

  return (
    <div
      onClick={() => setIsSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-950/60 backdrop-blur-sm p-4 cursor-pointer"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] cursor-default"
      >
        {/* Search Input Box */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
          <Search className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search employees, roles, skills, workstreams, XBRL, Java..."
            aria-label="Search across employees, roles, skills and workstreams"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>


        {/* Results Container */}
        <div className="p-4 overflow-y-auto space-y-4">
          {!q && (
            <div className="py-8 text-center text-slate-400 text-xs">
              Type anything to search across the entire workforce, skills taxonomy, role architecture, and work universe.
            </div>
          )}

          {q && totalResults === 0 && (
            <div className="py-8 text-center text-slate-500 text-xs">
              No results found for &ldquo;<span className="text-slate-800 font-semibold">{query}</span>&rdquo;.
            </div>
          )}

          {/* Employees */}
          {matchedEmployees.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <User className="w-3 h-3 text-blue-600" />
                <span>Employees ({matchedEmployees.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedEmployees.map(emp => (
                  <div
                    key={emp.id}
                    onClick={() => {
                      setActiveEmployee(emp);
                      setIsSearchOpen(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/60 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center border border-blue-200">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                          <span>{emp.name}</span>
                          <span className="text-[10px] font-mono text-slate-500">{emp.id}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {emp.designation} • {emp.department} • {emp.careerLevel}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Roles */}
          {matchedRoles.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Boxes className="w-3 h-3 text-indigo-600" />
                <span>Standardized Roles ({matchedRoles.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedRoles.map(role => (
                  <div
                    key={role.id}
                    onClick={() => {
                      setActiveTab('roles');
                      setIsSearchOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-indigo-900">{role.title}</div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{role.purpose}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {matchedSkills.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-emerald-600" />
                <span>Skills & Capabilities ({matchedSkills.length})</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {matchedSkills.map(sk => (
                  <div
                    key={sk.id}
                    onClick={() => {
                      setActiveTab('skills');
                      setIsSearchOpen(false);
                    }}
                    className="p-2 rounded-lg bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-emerald-900">{sk.name}</div>
                    <div className="text-[10px] text-slate-500">{sk.domain} • {sk.category}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Workstreams */}
          {matchedWorkstreams.length > 0 && (
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                <Compass className="w-3 h-3 text-amber-600" />
                <span>Work Universe Streams ({matchedWorkstreams.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedWorkstreams.map(ws => (
                  <div
                    key={ws.id}
                    onClick={() => {
                      setActiveTab('work-universe');
                      setIsSearchOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 hover:bg-amber-50/60 border border-slate-200 cursor-pointer transition-colors"
                  >
                    <div className="text-xs font-bold text-amber-900">{ws.name}</div>
                    <div className="text-[11px] text-slate-500">{ws.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Press ESC to close</span>
          <span>Click any item to inspect details</span>
        </div>
      </div>
    </div>
  );
};
