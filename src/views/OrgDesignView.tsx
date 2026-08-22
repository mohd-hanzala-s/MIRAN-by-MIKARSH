import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Users,
  Layers,
  Sparkles,
  ArrowRight,
  ArrowDown,
  Search,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  GitBranch,
  Building,
  Download,
  Upload,
  Workflow,
  Plus,
  Briefcase,
  MapPin,
  Mail,
  Award,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { Employee } from '../types';
import { buildAuthoritativeOrgTree, OrgTreeNode, getDepartmentSubtrees } from '../engine/orgHierarchyTree';
import { EnterpriseHierarchyMatrix } from '../components/EnterpriseHierarchyMatrix';
import { OrgRestructureSandbox } from '../components/OrgRestructureSandbox';
import { RoleOverlapHeatmap } from '../components/RoleOverlapHeatmap';
import { CompensationGradeDiagnostic } from '../components/CompensationGradeDiagnostic';

export const OrgDesignView: React.FC = () => {
  const {
    employees,
    standardizedRoles,
    orgInsights,
    openEvidenceDrawer,
    setActiveEmployee,
    setActiveTab,
    activeVersion,
    exportPptxDeck,
    exportHtmlReport,
    handleUploadWorkbook,
    reassignEmployeeManager,
    createVacantPosition
  } = useOrbit();

  // Mode Switch: 'roles-levels' | 'entire-tree' | 'department' | 'sandbox' | 'overlap' | 'compensation'
  const [activeOrgMode, setActiveOrgMode] = useState<
    'roles-levels' | 'entire-tree' | 'department' | 'sandbox' | 'overlap' | 'compensation'
  >('roles-levels');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [treeOrientation, setTreeOrientation] = useState<'top-down' | 'left-to-right'>('top-down');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);

  // Smart Initial Collapse State for smooth 60fps rendering (level > 2 collapsed by default)
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(() => {
    const set = new Set<string>();
    return set;
  });

  // Card Inspection State
  const [inspectedNode, setInspectedNode] = useState<OrgTreeNode | null>(null);

  // Canvas Panning State (Spacebar + Drag)
  const [isSpacePressed, setIsSpacePressed] = useState<boolean>(false);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number; scrollLeft: number; scrollTop: number }>({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0
  });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Authoritative Tree Resolution (Strictly via reportingManager)
  const { roots, nodeMap, totalCount } = useMemo(() => {
    return buildAuthoritativeOrgTree(employees);
  }, [employees]);

  // Set default collapsed nodes when tree loads (collapse depth > 1 for ultra-smooth performance)
  useEffect(() => {
    const initialCollapsed = new Set<string>();
    nodeMap.forEach((node, key) => {
      if (node.depth >= 2 && node.children.length > 0) {
        initialCollapsed.add(key);
      }
    });
    setCollapsedNodes(initialCollapsed);
  }, [nodeMap]);

  // Distinct Departments
  const departments = useMemo(() => {
    return Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
  }, [employees]);

  // Display roots based on Department View mode
  const displayRoots = useMemo(() => {
    if (activeOrgMode === 'department' && selectedDepartment !== 'ALL') {
      return getDepartmentSubtrees(roots, selectedDepartment);
    }
    return roots;
  }, [roots, activeOrgMode, selectedDepartment]);

  // Role & Level Architecture Data
  const roleLevelArchitecture = useMemo(() => {
    const tierOrder = ['L10', 'L9', 'L8', 'L7', 'L6', 'L5', 'L4', 'L3', 'L2', 'L1'];
    const filtered = selectedDepartment === 'ALL'
      ? employees
      : employees.filter(e => e.department === selectedDepartment);

    const tierGroups = tierOrder.map(tier => {
      const empsInTier = filtered.filter(e => {
        const lvl = (e.careerLevel || 'L3').toUpperCase();
        return lvl.includes(tier);
      });

      const roleCounts = new Map<string, { count: number; sampleEmps: Employee[] }>();
      empsInTier.forEach(e => {
        const title = e.designation || e.jobTitle || 'Specialist';
        const existing = roleCounts.get(title) || { count: 0, sampleEmps: [] };
        existing.count += 1;
        existing.sampleEmps.push(e);
        roleCounts.set(title, existing);
      });

      return {
        tier,
        count: empsInTier.length,
        roles: Array.from(roleCounts.entries()).map(([title, data]) => ({
          title,
          count: data.count,
          employees: data.sampleEmps
        }))
      };
    }).filter(g => g.count > 0);

    return tierGroups;
  }, [employees, selectedDepartment]);

  // Collapse / Expand Toggles
  const toggleCollapse = (nodeKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeKey)) next.delete(nodeKey);
      else next.add(nodeKey);
      return next;
    });
  };

  const expandAll = () => setCollapsedNodes(new Set());
  const collapseAll = () => {
    const allManagerKeys = new Set<string>();
    nodeMap.forEach((node, key) => {
      if (node.children.length > 0) allManagerKeys.add(key);
    });
    setCollapsedNodes(allManagerKeys);
  };

  const expandToLevel = (targetDepth: number) => {
    const nextCollapsed = new Set<string>();
    nodeMap.forEach((node, key) => {
      if (node.depth >= targetDepth + 1 && node.children.length > 0) {
        nextCollapsed.add(key);
      }
    });
    setCollapsedNodes(nextCollapsed);
  };

  // Keyboard & Pan Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space' && !isSpacePressed) {
        e.preventDefault();
        setIsSpacePressed(true);
      }
      if (e.key === 'Escape') {
        if (isFullScreen) setIsFullScreen(false);
        if (inspectedNode) setInspectedNode(null);
        setIsPanning(false);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSpacePressed, isFullScreen, inspectedNode]);

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSpacePressed || e.button === 1) {
      e.preventDefault();
      setIsPanning(true);
      const container = e.currentTarget;
      setPanStart({
        x: e.clientX,
        y: e.clientY,
        scrollLeft: container.scrollLeft,
        scrollTop: container.scrollTop
      });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    e.preventDefault();
    const container = e.currentTarget;
    const dx = e.clientX - panStart.x;
    const dy = e.clientY - panStart.y;
    container.scrollLeft = panStart.scrollLeft - dx;
    container.scrollTop = panStart.scrollTop - dy;
  };

  const handleCanvasMouseUp = () => {
    if (isPanning) setIsPanning(false);
  };

  // 1:1 Strict Node Card
  const renderTreeNode = (node: OrgTreeNode) => {
    const emp = node.employee;
    const nodeKey = emp.id || emp.name;
    const isCollapsed = collapsedNodes.has(nodeKey);
    const hasChildren = node.children.length > 0;
    const isVacant = (emp.name || '').toLowerCase().includes('vacant') || (emp.status || '').toLowerCase() === 'vacant';

    const isSearchMatch =
      searchQuery.trim().length > 1 &&
      (emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (emp.designation && emp.designation.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (emp.department && emp.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (emp.id && emp.id.toLowerCase().includes(searchQuery.toLowerCase())));

    const isSelected = inspectedNode?.employee.id === emp.id || inspectedNode?.employee.name === emp.name;

    return (
      <div
        key={nodeKey}
        className={`flex ${treeOrientation === 'top-down' ? 'flex-col items-center' : 'flex-row items-center'} relative`}
      >
        <div
          onClick={() => setInspectedNode(node)}
          className={`relative z-20 w-64 p-3.5 rounded-2xl transition-all cursor-pointer select-none text-left shadow-xs hover:shadow-xl ${
            isVacant
              ? 'bg-rose-50/90 border-2 border-rose-400 text-rose-950'
              : isSelected
              ? 'bg-teal-50/90 dark:bg-teal-950/80 border-2 border-teal-600 ring-4 ring-teal-500/20 text-slate-900 dark:text-white shadow-md'
              : isSearchMatch
              ? 'bg-amber-50 border-2 border-amber-500 ring-4 ring-amber-400/30'
              : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 hover:border-teal-500'
          }`}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-1.5 text-[9px] font-mono">
            <span className="font-bold text-teal-700 dark:text-teal-400 truncate max-w-[120px]" title={emp.department || 'Operations'}>
              {emp.department || 'Operations'}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded font-bold ${
                isVacant
                  ? 'bg-rose-200 text-rose-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {emp.careerLevel ? emp.careerLevel.split('–')[0].trim() : 'L3'}
            </span>
          </div>

          {/* Name & Title */}
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs">{isVacant ? '🚨' : '👤'}</span>
              <h4 className="font-black text-xs text-slate-900 dark:text-white truncate" title={emp.name}>
                {emp.name}
              </h4>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate font-medium" title={emp.designation || 'Specialist'}>
              {emp.designation || 'Specialist'}
            </p>
          </div>

          {/* Manager reporting context */}
          {emp.reportingManager && (
            <div className="mt-1.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-[9.5px] text-slate-500 truncate">
              Reports to: <strong className="text-slate-700 dark:text-slate-300 font-semibold">{emp.reportingManager}</strong>
            </div>
          )}

          {/* Directs & Scope */}
          <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] font-mono">
            <span className="text-slate-500">
              Directs: <b className="text-slate-800 dark:text-slate-200">{node.directsCount}</b>
            </span>
            <span className="text-teal-600 dark:text-teal-400 font-bold">
              Total Scope: {node.totalSubordinatesCount}
            </span>
          </div>

          {/* Expand / Collapse Button on Node */}
          {hasChildren && (
            <button
              onClick={(e) => toggleCollapse(nodeKey, e)}
              className={`absolute z-30 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border-2 border-teal-600 text-teal-700 dark:text-teal-400 text-xs font-bold flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer ${
                treeOrientation === 'top-down'
                  ? '-bottom-3 left-1/2 -translate-x-1/2'
                  : '-right-3 top-1/2 -translate-y-1/2'
              }`}
              title={isCollapsed ? `Expand ${node.children.length} direct reports` : 'Collapse branch'}
            >
              {isCollapsed ? `+${node.children.length}` : '−'}
            </button>
          )}
        </div>

        {/* Child branches with clear elbow connectors */}
        {hasChildren && !isCollapsed && (
          <div
            className={`flex items-center relative ${
              treeOrientation === 'top-down' ? 'flex-col' : 'flex-row'
            }`}
          >
            {/* Stem from parent card to the bus */}
            <div
              className={`rounded-full bg-teal-600 dark:bg-teal-400 ${
                treeOrientation === 'top-down' ? 'h-8 w-[3px]' : 'h-[3px] w-8'
              }`}
            />

            {node.children.length === 1 ? (
              renderTreeNode(node.children[0])
            ) : (
              <div
                className={`relative flex items-start ${
                  treeOrientation === 'top-down' ? 'flex-row' : 'flex-col'
                }`}
              >
                {/* Bus line joining all child stems */}
                {treeOrientation === 'top-down' ? (
                  <div className="absolute top-0 left-4 right-4 h-[3px] rounded-full bg-teal-600 dark:bg-teal-400" />
                ) : (
                  <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-full bg-teal-600 dark:bg-teal-400" />
                )}

                {node.children.map(child => (
                  <div
                    key={child.employee.id || child.employee.name}
                    className={`relative flex items-center ${
                      treeOrientation === 'top-down' ? 'flex-col px-4' : 'flex-row py-4'
                    }`}
                  >
                    {/* Stem from bus to each child card */}
                    <div
                      className={`rounded-full bg-teal-600 dark:bg-teal-400 ${
                        treeOrientation === 'top-down' ? 'h-8 w-[3px]' : 'h-[3px] w-8'
                      }`}
                    />
                    {renderTreeNode(child)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1600px] mx-auto text-slate-800 dark:text-slate-100">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              Module 05 — Organization Architecture
            </span>
            <span className="text-xs text-slate-500 font-mono">{totalCount} Incumbents</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {activeOrgMode === 'roles-levels'
              ? 'Role Architecture & Career Level Hierarchy'
              : activeOrgMode === 'entire-tree'
              ? 'Entire Organization Reporting Tree'
              : activeOrgMode === 'department'
              ? 'Department Practice Trees'
              : activeOrgMode === 'sandbox'
              ? 'What-If Reorganization Simulator'
              : activeOrgMode === 'overlap'
              ? 'Role Duplication & Overlap Heatmap'
              : 'Career Grade Compression & Parity'}
          </h1>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700 overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveOrgMode('roles-levels')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'roles-levels'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Master Matrix</span>
            </button>

            <button
              onClick={() => setActiveOrgMode('entire-tree')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'entire-tree'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Entire Tree (1:1)</span>
            </button>

            <button
              onClick={() => {
                setActiveOrgMode('department');
                if (departments.length > 0 && selectedDepartment === 'ALL') setSelectedDepartment(departments[0]);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'department'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Department View</span>
            </button>

            <button
              onClick={() => setActiveOrgMode('sandbox')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'sandbox'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>🧪 What-If Sandbox</span>
            </button>

            <button
              onClick={() => setActiveOrgMode('overlap')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'overlap'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>⚡ Role Overlap</span>
            </button>

            <button
              onClick={() => setActiveOrgMode('compensation')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                activeOrgMode === 'compensation'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>💰 Grade Parity</span>
            </button>
          </div>

          {/* Department Filter Dropdown for tree views */}
          {(activeOrgMode === 'department' || activeOrgMode === 'entire-tree') && (
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <option value="ALL">All Departments ({totalCount})</option>
              {departments.map(d => (
                <option key={d} value={d}>{d} ({employees.filter(e => e.department === d).length})</option>
              ))}
            </select>
          )}

          {/* Export Deck */}
          <button
            onClick={exportHtmlReport}
            className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export HTML Report</span>
          </button>
        </div>
      </div>

      {/* 2. Control Bar for Trees */}
      {activeOrgMode !== 'roles-levels' && (
        <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee by name, role, department..."
              className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => expandToLevel(1)}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              title="Expand Executive Level"
            >
              Level 1
            </button>
            <button
              onClick={() => expandToLevel(2)}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              title="Expand Leads Level"
            >
              Level 2
            </button>
            <button
              onClick={expandAll}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              Collapse All
            </button>

            <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => setTreeOrientation(prev => prev === 'top-down' ? 'left-to-right' : 'top-down')}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 flex items-center gap-1"
            >
              {treeOrientation === 'top-down' ? <ArrowDown className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              <span>{treeOrientation === 'top-down' ? 'Vertical' : 'Horizontal'}</span>
            </button>

            <button
              onClick={() => setZoomLevel(p => Math.max(40, p - 10))}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-slate-500 w-10 text-center">{zoomLevel}%</span>
            <button
              onClick={() => setZoomLevel(p => Math.min(150, p + 10))}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(100)}
              className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              100%
            </button>

            <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

            <button
              onClick={() => setIsFullScreen(true)}
              className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Expand Org Tree to Full Screen (Esc to exit)"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Content Rendering */}
      {employees.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 text-center space-y-4 max-w-xl mx-auto my-8">
          <Workflow className="w-12 h-12 text-teal-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Workspace Empty</h3>
          <p className="text-xs text-slate-500">Upload your organization census spreadsheet to build the authoritative structure.</p>
        </div>
      ) : activeOrgMode === 'roles-levels' ? (
        /* MODE 1: ROLE & LEVEL ARCHITECTURE VIEW WITH ENTERPRISE HIERARCHY MATRIX */
        <div className="space-y-8">
          {/* Primary Enterprise Hierarchy Matrix (Name, Tier, Designation, Direct & Indirect Reportees) */}
          <EnterpriseHierarchyMatrix
            employees={employees}
            onSelectNode={(name, tier, designation, directs, indirects, department, cellEmployees) => {
              const primaryEmp = cellEmployees && cellEmployees.length > 0 ? cellEmployees[0] : null;
              if (primaryEmp) {
                const node = nodeMap.get(primaryEmp.id) || nodeMap.get(primaryEmp.name);
                if (node) {
                  setInspectedNode(node);
                  return;
                }
              }

              const cleanN = name.toLowerCase().replace(/[^a-z0-9]/g, '').split(' ')[0];
              let matchedNode: OrgTreeNode | null = null;
              nodeMap.forEach(node => {
                if (matchedNode) return;
                const empClean = node.employee.name.toLowerCase().replace(/[^a-z0-9]/g, '');
                if (empClean.includes(cleanN) || (cleanN.length >= 3 && cleanN.includes(empClean))) {
                  matchedNode = node;
                }
              });

              if (matchedNode) {
                setInspectedNode(matchedNode);
              } else {
                const directChildren: OrgTreeNode[] = (cellEmployees && cellEmployees.length > 1)
                  ? cellEmployees.slice(1).map(e => ({
                      employee: e,
                      children: [],
                      depth: 2,
                      directsCount: 0,
                      totalSubordinatesCount: 0,
                      isRoot: false
                    }))
                  : employees
                      .filter(e => {
                        if (!e.reportingManager) return false;
                        const mgr = e.reportingManager.toLowerCase().replace(/[^a-z0-9]/g, '');
                        return mgr.includes(cleanN);
                      })
                      .map(e => ({
                        employee: e,
                        children: [],
                        depth: 2,
                        directsCount: 0,
                        totalSubordinatesCount: 0,
                        isRoot: false
                      }));

                const sampleEmp = primaryEmp || employees[0];

                setInspectedNode({
                  employee: sampleEmp ? {
                    ...sampleEmp,
                    name,
                    designation,
                    department,
                    careerLevel: tier
                  } : {
                    id: `MATRIX_${cleanN}`,
                    name,
                    ratingManager: '',
                    category: 'Employee',
                    status: 'Active',
                    gender: 'Other',
                    age: 40,
                    designation,
                    roleFamily: department,
                    subFamily: department,
                    jobTitle: designation,
                    careerLevel: tier,
                    qualifications: 'Professional',
                    reportingManager: '',
                    nLevel: 'N-1',
                    managementType: directs > 0 ? 'People Manager' : 'Individual Contributor',
                    email: '',
                    experienceOutside: '0 years',
                    experienceIris: '0 years',
                    totalExperience: '0 years',
                    businessLine: department,
                    product: 'Enterprise',
                    department,
                    subFunctional: department,
                    coreDev: 'No',
                    functionalCategorization: department,
                    skills: ['Leadership'],
                    technical: 'Technical',
                    location: 'HQ',
                    annualKras: '',
                    quarterlyKras: '',
                    perfRating: 4.5,
                    potentialRating: 'High',
                    nineBox: 'Core Contributor',
                    readyForPromotion: 'No',
                    fastTracker: 'No',
                    criticalRole: 'No',
                    successor: '',
                    trainingNeeds: '',
                    trainingNeedsPromo: '',
                    projects: ''
                  },
                  children: directChildren,
                  depth: 1,
                  directsCount: directs,
                  totalSubordinatesCount: directs + indirects,
                  isRoot: false
                });
              }
            }}
          />

          {/* Granular Career Tier Architecture Breakdown */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 card-shadow space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">
                ● DETAILED LEVEL ARCHITECTURE
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                Career Level &amp; Role Title Inventory ({employees.length} Incumbents)
              </h3>
            </div>

            <div className="space-y-4">
              {roleLevelArchitecture.map(group => (
                <div
                  key={group.tier}
                  className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2.5">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-xl bg-teal-600 text-white font-mono font-black text-xs shadow-xs">
                        {group.tier}
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        Career Tier Level — {group.tier} Architecture
                      </h4>
                    </div>
                    <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950 px-3 py-1 rounded-xl border border-teal-200 dark:border-teal-800">
                      {group.count} Incumbent{group.count > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Role Titles within Tier */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
                    {group.roles.map(role => (
                      <div
                        key={role.title}
                        className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2 hover:border-teal-500 transition-colors"
                      >
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate" title={role.title}>
                          {role.title}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span className="text-teal-600 dark:text-teal-400 font-bold">{role.count} Incumbent{role.count > 1 ? 's' : ''}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {role.employees.slice(0, 2).map(e => e.name).join(', ')}
                          {role.employees.length > 2 && ` +${role.employees.length - 2}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeOrgMode === 'sandbox' ? (
        /* MODE 4: WHAT-IF ORGANIZATIONAL RESTRUCTURING SANDBOX */
        <OrgRestructureSandbox
          employees={employees}
          onApplyChanges={(updated) => {
            // Apply changes
            updated.forEach(u => {
              const orig = employees.find(e => e.id === u.id);
              if (orig && orig.reportingManager !== u.reportingManager) {
                reassignEmployeeManager(u.id, u.reportingManager || '');
              }
            });
          }}
        />
      ) : activeOrgMode === 'overlap' ? (
        /* MODE 5: ROLE DUPLICATION & OVERLAP HEATMAP */
        <RoleOverlapHeatmap
          employees={employees}
          standardizedRoles={standardizedRoles}
        />
      ) : activeOrgMode === 'compensation' ? (
        /* MODE 6: COMPENSATION & GRADE PARITY DIAGNOSTIC */
        <CompensationGradeDiagnostic
          employees={employees}
        />
      ) : (
        /* MODE 2 & 3: FULL REPORTING HIERARCHY TREE CANVAS */
        <div
          ref={canvasRef}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          className={`relative w-full h-[700px] bg-slate-100/70 dark:bg-slate-950/80 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-auto p-12 select-none ${
            isSpacePressed ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
          }`}
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(15, 118, 110, 0.08) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        >
          <div
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.15s ease-out'
            }}
            className="flex flex-col items-center min-w-max pb-32"
          >
            {displayRoots.map(root => renderTreeNode(root))}
          </div>
        </div>
      )}

      {/* Fullscreen Org Tree Modal */}
      {isFullScreen && activeOrgMode !== 'roles-levels' && (
        <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md p-6 flex flex-col justify-between overflow-hidden text-slate-900 dark:text-white select-none">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex-1 flex flex-col overflow-hidden p-6">
            {/* Fullscreen Header & Controls */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-xs font-mono font-bold text-teal-600 dark:text-teal-400 uppercase">
                  MIRAN Org Structure • Fullscreen
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {activeOrgMode === 'department' ? `${selectedDepartment} Department Hierarchy` : 'Entire Canonical Organization Tree'} ({totalCount} Incumbents)
                </h2>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => expandToLevel(1)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Level 1
                </button>
                <button
                  onClick={() => expandToLevel(2)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Level 2
                </button>
                <button
                  onClick={expandAll}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAll}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Collapse All
                </button>

                <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

                <button
                  onClick={() => setZoomLevel(p => Math.max(40, p - 10))}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs font-bold text-slate-500 w-12 text-center">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(p => Math.min(150, p + 10))}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(100)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
                >
                  100%
                </button>

                <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1" />

                <button
                  onClick={() => setIsFullScreen(false)}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                  title="Exit Fullscreen (Esc)"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Exit Fullscreen</span>
                </button>
              </div>
            </div>

            {/* Scrollable Tree Body */}
            <div className="flex-1 overflow-auto p-8 flex justify-center bg-slate-50/50 dark:bg-slate-950/50 rounded-2xl">
              <div
                style={{
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.15s ease-out'
                }}
                className="flex flex-col items-center min-w-max pb-32"
              >
                {displayRoots.map(root => renderTreeNode(root))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Slide-Out Inspection Drawer */}
      {inspectedNode && (
        <aside className="fixed top-0 right-0 h-full w-[460px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col justify-between overflow-hidden text-left animate-in slide-in-from-right duration-200">
          <div>
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    {inspectedNode.employee.careerLevel || 'L3'}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {inspectedNode.employee.department || 'Operations'}
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {inspectedNode.employee.name}
                </h2>
                <p className="text-xs text-teal-700 dark:text-teal-400 font-semibold">
                  {inspectedNode.employee.designation}
                </p>
                <div className="text-[11px] text-slate-500 mt-1">
                  Reports to: <strong>{inspectedNode.employee.reportingManager || 'Board / Executive'}</strong>
                </div>
              </div>
              <button
                onClick={() => setInspectedNode(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-center">
              <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Direct Reports</span>
                <span className="text-lg font-black text-teal-600 font-mono">{inspectedNode.directsCount}</span>
              </div>
              <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Total Scope</span>
                <span className="text-lg font-black text-purple-600 font-mono">{inspectedNode.totalSubordinatesCount}</span>
              </div>
              <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[9px] text-slate-400 uppercase font-bold block">Tree Level</span>
                <span className="text-lg font-black text-blue-600 font-mono">L{inspectedNode.depth + 1}</span>
              </div>
            </div>

            <div className="p-5 space-y-3 max-h-[400px] overflow-y-auto">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono tracking-wider">
                Direct Subordinates ({inspectedNode.children.length})
              </h3>
              {inspectedNode.children.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                  Individual Contributor (0 Direct Subordinates)
                </div>
              ) : (
                <div className="space-y-2">
                  {inspectedNode.children.map(child => (
                    <div
                      key={child.employee.id || child.employee.name}
                      onClick={() => setInspectedNode(child)}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white">{child.employee.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{child.employee.designation}</div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-teal-600">
                        {child.children.length > 0 ? `${child.children.length} directs →` : 'IC'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-end">
            <button
              onClick={() => setInspectedNode(null)}
              className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-300"
            >
              Close
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};
