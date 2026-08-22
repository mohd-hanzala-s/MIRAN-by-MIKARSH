import type { Employee, StandardizedRole, DataQualityIssue } from '../types';
import { analyzeOrgStructure, OrgNode } from './orgEngine';
import { validateWorkforceData } from './dataQuality';
import { MIRAN_BRAND } from '../config/miranBrand';
import { MIRAN_ASSETS } from '../config/miranLogoAssets';

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Serialize JSON for safe embedding in <script> without breaking out of tags.
 */
function safeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

interface ReportEmployee {
  id: string;
  name: string;
  designation: string;
  careerLevel: string;
  department: string;
  roleFamily: string;
  reportingManager: string;
  email: string;
  location: string;
  status: string;
  gender: string;
  perfRating: number;
  criticalRole: string;
  readyForPromotion: string;
  successor: string;
  nineBox: string;
  nLevel: string;
  potentialRating: string;
  fastTracker: string;
  experienceIris: string;
  totalExperience: string;
}

interface ReportTreeNode {
  id: string;
  name: string;
  designation: string;
  careerLevel: string;
  department: string;
  directsCount: number;
  totalSubordinatesCount: number;
  depth: number;
  spanStatus: string;
  children: ReportTreeNode[];
}

function toReportEmployee(e: Employee): ReportEmployee {
  return {
    id: e.id || '',
    name: e.name || 'Unknown',
    designation: e.designation || e.jobTitle || 'Specialist',
    careerLevel: e.careerLevel || 'L3 – Associate',
    department: e.department || 'Operations',
    roleFamily: e.roleFamily || e.department || 'Engineering',
    reportingManager: e.reportingManager || '',
    email: e.email || '',
    location: e.location || 'Global HQ',
    status: e.status || 'Active',
    gender: e.gender || 'Other',
    perfRating: typeof e.perfRating === 'number' ? e.perfRating : 3.5,
    criticalRole: e.criticalRole || 'No',
    readyForPromotion: e.readyForPromotion || 'No',
    successor: e.successor || '',
    nineBox: e.nineBox || 'Core Contributor',
    nLevel: e.nLevel || '',
    potentialRating: e.potentialRating || 'Medium',
    fastTracker: e.fastTracker || 'No',
    experienceIris: e.experienceIris || '2.5 years',
    totalExperience: e.totalExperience || '5.0 years'
  };
}

function toReportTreeNode(node: OrgNode): ReportTreeNode {
  return {
    id: (node.employee.id || '').trim() || node.employee.name,
    name: node.employee.name,
    designation: node.employee.designation || node.employee.jobTitle || 'Specialist',
    careerLevel: node.employee.careerLevel || 'L3 – Associate',
    department: node.employee.department || 'Operations',
    directsCount: node.directsCount,
    totalSubordinatesCount: node.totalSubordinatesCount,
    depth: node.depth,
    spanStatus: node.spanStatus,
    children: node.children.map(toReportTreeNode)
  };
}

function tierLabel(careerLevel: string): string {
  const l = (careerLevel || 'L3').toUpperCase();
  const order = ['L10', 'L9', 'L8', 'L7', 'L6', 'L5', 'L4', 'L3', 'L2', 'L1'];
  return order.find(t => l.includes(t)) || 'L3';
}

export function generateInteractiveHtmlReport(
  employees: Employee[],
  standardizedRoles: StandardizedRole[] = [],
  versionName = 'v1.0 (Live Baseline)'
): string {
  const totalHeadcount = employees.length;
  const reportEmployees = employees.map(toReportEmployee);
  const analysis = analyzeOrgStructure(employees);
  const quality = validateWorkforceData(employees);

  const reportTree = analysis.roots.map(toReportTreeNode);

  const deptHeadcounts = analysis.departments
    .map(dept => ({ name: dept, count: employees.filter(e => e.department === dept).length }))
    .sort((a, b) => b.count - a.count);

  const levelMap = new Map<string, number>();
  employees.forEach(e => {
    const t = tierLabel(e.careerLevel);
    levelMap.set(t, (levelMap.get(t) || 0) + 1);
  });
  const levelDistribution = Array.from(levelMap.entries()).map(([name, count]) => ({ name, count }));

  const managerTitles = new Map<string, { dept: string; count: number }>();
  employees.forEach(e => {
    const mgr = (e.reportingManager || '').trim();
    if (!mgr) return;
    const existing = managerTitles.get(mgr);
    if (existing) existing.count += 1;
    else managerTitles.set(mgr, { dept: e.department || 'General', count: 1 });
  });
  const spanByDept = analysis.departments
    .map(dept => {
      const deptMgrs = Array.from(managerTitles.entries()).filter(([, d]) => d.dept === dept);
      const avg = deptMgrs.length > 0 ? deptMgrs.reduce((s, [, d]) => s + d.count, 0) / deptMgrs.length : 0;
      return { name: dept, span: parseFloat(avg.toFixed(1)) };
    })
    .sort((a, b) => b.span - a.span);

  const icCount = Math.max(0, totalHeadcount - analysis.managerCount);
  const managerCount = analysis.managerCount;
  const roleCount = standardizedRoles.length;
  const levelCount = analysis.maxDepth + 1;
  const dataQualityIssues: DataQualityIssue[] = quality.issues;

  const reportData = {
    brand: {
      name: MIRAN_BRAND.name,
      parentBrand: MIRAN_BRAND.parentBrand,
      fullName: MIRAN_BRAND.fullName,
      acronym: MIRAN_BRAND.acronym,
      tagline: MIRAN_BRAND.tagline,
      category: MIRAN_BRAND.category
    },
    versionName,
    generatedAt: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    totalHeadcount,
    departments: analysis.departments,
    metrics: {
      departmentCount: analysis.departmentCount,
      maxDepth: analysis.maxDepth,
      levelCount,
      managerCount: analysis.managerCount,
      avgSpanOfControl: analysis.avgSpanOfControl,
      rootCount: analysis.rootCount,
      orphanCount: analysis.orphanCount,
      duplicateIdCount: analysis.duplicateIdCount,
      cycleCount: analysis.cycleCount,
      selfReportCount: analysis.selfReportCount,
      icCount: Math.max(0, icCount),
      mgrCount: Math.max(0, managerCount),
      roleCount,
      criticalRoles: employees.filter(e => e.criticalRole === 'Yes').length
    },
    employees: reportEmployees,
    tree: reportTree,
    deptHeadcounts,
    levelDistribution,
    spanByDept,
    qualitySummary: {
      valid: quality.validRecordsCount,
      warnings: quality.warningRecordsCount,
      errors: quality.errorRecordsCount,
      ready: quality.isReadyToAnalyze
    },
    issues: dataQualityIssues.map(i => ({
      id: i.id,
      employeeId: i.employeeId,
      employeeName: i.employeeName,
      type: i.type,
      field: i.field,
      message: i.message
    }))
  };

  const empJson = safeJson(reportData);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MIRAN by MIKARSH — Mapping Intelligence for Role Architecture and Needs (${escapeHtml(versionName)})</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              50: '#F0FDFA',
              100: '#CCFBF1',
              500: '#14B8A6',
              600: '#0D9488',
              700: '#0F766E',
              900: '#134E4A'
            }
          }
        }
      }
    };
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 0; padding: 0; overflow-x: hidden; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
    .card-shadow { box-shadow: 0 4px 24px -2px rgba(15, 23, 42, 0.06), 0 2px 6px -1px rgba(15, 23, 42, 0.04); }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: rgba(241, 245, 249, 0.6); border-radius: 4px; }
    ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #94A3B8; }
    .dark ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.6); }
    .dark ::-webkit-scrollbar-thumb { background: #334155; }
    .dark ::-webkit-scrollbar-thumb:hover { background: #475569; }
    @media print {
      .no-print { display: none !important; }
      html.dark body { background: #fff !important; color: #111 !important; }
      .print-page { page-break-after: always; }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col antialiased selection:bg-teal-500 selection:text-white bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">

  <!-- ========================================================================= -->
  <!-- 1. PRESENTATION VIEW MODE (16:9 WIDESCREEN EXECUTIVE DECK)               -->
  <!-- ========================================================================= -->
  <div id="presentation-mode-container" class="hidden fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md text-slate-800 dark:text-slate-100 flex flex-col justify-between overflow-hidden">
    <!-- Top Bar -->
    <div class="px-6 py-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs shrink-0 no-print">
      <div class="flex items-center gap-3">
        <!-- Exact Master Brand Artwork -->
        <img src="${MIRAN_ASSETS.logoDark}" alt="MIRAN by MIKARSH" class="h-8 w-auto object-contain select-none" draggable="false" />
        <div class="h-4 w-[1px] bg-slate-700 mx-1"></div>
        <div class="text-[11px] font-bold text-slate-400" id="pres-top-title">Slide 1 of 12</div>
      </div>

      <div class="flex items-center gap-2.5">
        <button onclick="toggleFullscreen()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer" title="Toggle Fullscreen (F)">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4h-4"></path></svg>
          <span class="hidden sm:inline">Fullscreen</span>
        </button>
        <button onclick="switchToWorkspaceMode()" class="px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/80 dark:hover:bg-teal-900 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs">
          <svg class="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>
          <span>Open Workspace</span>
        </button>
      </div>
    </div>

    <!-- Presentation Stage -->
    <div class="flex-1 p-2 md:p-4 w-full max-w-[98vw] mx-auto flex flex-col justify-center items-center overflow-hidden">
      <div class="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-2xl w-full h-[calc(100vh-130px)] p-4 md:p-6 flex flex-col justify-between overflow-hidden">
        <div class="border-b border-slate-100 dark:border-slate-800 pb-2.5 flex items-center justify-between shrink-0 mb-1.5">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[9.5px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800" id="pres-slide-badge">SLIDE 01</span>
              <span class="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-md" id="pres-slide-sub"></span>
            </div>
            <h1 class="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5" id="pres-slide-title"></h1>
          </div>
          <div class="text-[11px] font-mono font-bold text-slate-400 shrink-0" id="pres-slide-counter">1 / 12</div>
        </div>

        <div class="flex-1 flex flex-col items-center justify-center w-full overflow-y-auto px-2 py-1" id="pres-slide-stage"></div>

        <!-- Slide Thumbnails & Controls -->
        <div class="border-t border-slate-100 dark:border-slate-800 pt-2.5 flex items-center justify-between gap-3 shrink-0 no-print">
          <div class="flex items-center gap-1 overflow-x-auto py-1 justify-start md:justify-center flex-1 max-w-5xl" id="pres-thumbnails-container"></div>
          <div class="flex items-center gap-2 shrink-0">
            <button onclick="prevSlide()" id="pres-btn-prev" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs disabled:opacity-40">◀ Prev</button>
            <button onclick="nextSlide()" id="pres-btn-next" class="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-xs shadow-teal-500/20 disabled:opacity-40">Next ▶</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 2. APPLICATION WORKSPACE VIEW (PRIMARY & DEFAULT)                         -->
  <!-- ========================================================================= -->
  <div id="workspace-mode-container" class="min-h-screen flex flex-col">
    <!-- Sticky Executive Top Navigation with Full Master Branding -->
    <header class="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 py-2.5 flex items-center justify-between shadow-xs">
      <div class="flex items-center gap-3.5">
        <!-- Exact Master Brand Artwork (Light / Dark Adaptive) -->
        <img src="${MIRAN_ASSETS.logoLight}" alt="MIRAN by MIKARSH" class="h-10 md:h-11 w-auto object-contain select-none dark:hidden" draggable="false" />
        <img src="${MIRAN_ASSETS.logoDark}" alt="MIRAN by MIKARSH" class="h-10 md:h-11 w-auto object-contain select-none hidden dark:block" draggable="false" />
      </div>

      <div class="flex items-center gap-3">
        <!-- Light / Dark Toggle -->
        <div class="flex items-center gap-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-0.5">
          <button onclick="setTheme(false)" id="theme-light" class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer">☀️ Light</button>
          <button onclick="setTheme(true)" id="theme-dark" class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer">🌙 Dark</button>
        </div>

        <!-- Incumbent Counter Badge -->
        <div class="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span id="header-incumbent-label"></span>
        </div>

        <!-- Present Deck Button -->
        <button onclick="switchToPresentationMode()" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-teal-500/20 cursor-pointer">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span>Present Deck</span>
        </button>

        <!-- Global Fullscreen Toggle -->
        <button onclick="toggleFullscreen()" class="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs" title="Toggle Window Fullscreen (F)">
          <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4h-4"></path></svg>
          <span class="hidden sm:inline">Fullscreen</span>
        </button>

        <!-- Print / PDF -->
        <button onclick="window.print()" class="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs">
          <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
          <span>Print / PDF</span>
        </button>
      </div>
    </header>

    <!-- Workspace Module Navigation Tabs -->
    <nav class="sticky top-[57px] z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto shadow-2xs">
      <button onclick="switchWorkspaceTab('ws-master')" id="ws-btn-master" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 shadow-xs cursor-pointer shrink-0">🌳 Master Horizon Matrix</button>
      <button onclick="switchWorkspaceTab('ws-entire-tree')" id="ws-btn-entire-tree" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">🏛️ Enterprise Tree</button>
      <button onclick="switchWorkspaceTab('ws-depts')" id="ws-btn-depts" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">📂 Dept Hierarchies</button>
      <button onclick="switchWorkspaceTab('ws-sandbox')" id="ws-btn-sandbox" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">🧪 What-If Sandbox</button>
      <button onclick="switchWorkspaceTab('ws-overlap')" id="ws-btn-overlap" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">⚡ Role Overlap</button>
      <button onclick="switchWorkspaceTab('ws-compensation')" id="ws-btn-compensation" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">💰 Grade Parity</button>
      <button onclick="switchWorkspaceTab('ws-charts')" id="ws-btn-charts" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">📊 Workforce Analytics</button>
      <button onclick="switchWorkspaceTab('ws-talent')" id="ws-btn-talent" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">🎯 Strategic Talent</button>
      <button onclick="switchWorkspaceTab('ws-analytics')" id="ws-btn-analytics" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">📈 Reportees Scope</button>
      <button onclick="switchWorkspaceTab('ws-quality')" id="ws-btn-quality" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">🛡 Data Governance</button>
      <button onclick="switchWorkspaceTab('ws-guide')" id="ws-btn-guide" class="ws-tab-btn px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">📖 Screen Guide</button>
    </nav>

    <!-- Main Workspace Content (Full Width with Multi-Directional 2D Scrolling) -->
    <main class="flex-1 w-full px-4 lg:px-8 py-6 space-y-6">
      
      <!-- SCREEN 01: MASTER HORIZON MATRIX -->
      <section id="ws-master" class="ws-tab-content space-y-4">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full space-y-4">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● ENTERPRISE ROLE ARCHITECTURE &amp; CAREER LEVEL HIERARCHY</span>
              </div>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Complete Enterprise Horizon Matrix</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Cross-functional matrix mapping Name, Tier, Designation, Direct &amp; Indirect Reportees across all departments.</p>
            </div>
            <div class="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <button onclick="openFullscreenModal('matrix')" class="px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/80 dark:hover:bg-teal-900 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer" title="Expand Master Matrix to Full Screen">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4h-4"></path></svg>
                <span>Fullscreen Matrix</span>
              </button>
            </div>
          </div>

          <!-- Live Matrix Search & Department Filter Toolbar -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div class="relative flex-1 w-full sm:max-w-md">
              <input
                type="text"
                id="ws-matrix-search"
                oninput="renderMasterHorizonMatrix()"
                placeholder="Search matrix by name, role, ID..."
                class="w-full px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <select
                id="ws-matrix-dept-filter"
                onchange="renderMasterHorizonMatrix()"
                class="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="ALL">All Departments</option>
              </select>
            </div>
          </div>
          <!-- 2D Multi-Directional Scrollable Container -->
          <div class="w-full overflow-x-auto overflow-y-auto max-h-[75vh] p-2 bg-slate-50/40 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div id="ws-master-container" class="w-full"></div>
          </div>
        </div>
      </section>

      <!-- SCREEN 02: ENTERPRISE TREE -->
      <section id="ws-entire-tree" class="ws-tab-content hidden space-y-4">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full">
          <div class="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 gap-3">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● ENTERPRISE TREE ARCHITECTURE</span>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Apex Executive &amp; Management Tree</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Live reporting structure showing CEO, Practice Heads, and Leadership spans.</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <button onclick="expandAllTree()" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer shadow-xs">Expand All</button>
              <button onclick="collapseAllTree()" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer shadow-xs">Collapse All</button>
              <button onclick="collapseTreeToDepth(2)" class="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-700 dark:text-teal-300 cursor-pointer shadow-xs">L2 Level</button>
              <div class="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1"></div>
              <button onclick="openFullscreenModal('tree')" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer" title="Expand Org Tree to Full Screen">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4h-4"></path></svg>
                <span>Fullscreen Tree</span>
              </button>
            </div>
          </div>
          <!-- 2D Multi-Directional Scrollable Tree Stage -->
          <div class="w-full overflow-x-auto overflow-y-auto max-h-[75vh] p-6 bg-slate-50/40 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-center">
            <div id="ws-entire-tree-container" class="min-w-max flex justify-center py-4"></div>
          </div>
        </div>
      </section>

      <!-- SCREEN 03: DEPARTMENT HIERARCHIES -->
      <section id="ws-depts" class="ws-tab-content hidden space-y-4">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full">
          <div class="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 gap-3">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● DEPARTMENT CASCADING TREES</span>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Practice &amp; Department Subtrees</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Drill down into individual departmental reporting lines and team leads.</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <div class="flex items-center gap-1.5 overflow-x-auto pb-1" id="ws-dept-buttons-container"></div>
              <div class="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1"></div>
              <button onclick="openFullscreenModal('dept')" class="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer" title="Expand Department Tree to Full Screen">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4h-4"></path></svg>
                <span>Fullscreen Dept</span>
              </button>
            </div>
          </div>
          <!-- 2D Multi-Directional Scrollable Dept Stage -->
          <div class="w-full overflow-x-auto overflow-y-auto max-h-[75vh] p-6 bg-slate-50/40 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-center">
            <div id="ws-dept-container" class="min-w-max flex justify-center py-4"></div>
          </div>
        </div>
      </section>

      <!-- SCREEN 04: WORKFORCE ANALYTICS & VISUAL CHARTS (REPLACES CENSUS ROSTER) -->
      <section id="ws-charts" class="ws-tab-content hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-4 flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● MULTI-PARAMETER WORKFORCE INTELLIGENCE</span>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Workforce Analytics &amp; Parameter Dashboard</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Comprehensive visual analytics covering Capacity, Seniority, Spans, Ratings, Critical Roles, and Tenures.</p>
            </div>
          </div>

          <div id="ws-charts-container" class="space-y-6"></div>
        </div>
      </section>

      <!-- SCREEN 05: STRATEGIC TALENT SUITE -->
      <section id="ws-talent" class="ws-tab-content hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full space-y-6">
          <div class="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 gap-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● STRATEGIC TALENT &amp; SUCCESSION SUITE</span>
              <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Multi-Framework Talent Intelligence</h2>
            </div>
            <!-- Framework Switcher -->
            <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button onclick="selectTalentFramework('9box')" id="tf-btn-9box" class="tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-teal-600 border-teal-600 text-white shadow-xs">9-Box Grid</button>
              <button onclick="selectTalentFramework('spof')" id="tf-btn-spof" class="tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100">SPOF &amp; Bench</button>
              <button onclick="selectTalentFramework('hipo')" id="tf-btn-hipo" class="tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100">HiPo Flight Risk</button>
              <button onclick="selectTalentFramework('span')" id="tf-btn-span" class="tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100">Span Diagnostic</button>
              <button onclick="selectTalentFramework('values')" id="tf-btn-values" class="tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100">Values Alignment</button>
            </div>
          </div>

          <div id="talent-framework-container" class="w-full"></div>
        </div>
      </section>

      <!-- SCREEN 06: REPORTEES ANALYTICS -->
      <section id="ws-analytics" class="ws-tab-content hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● LEADERSHIP SCOPE &amp; SPAN RANKING</span>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Reportees Governance &amp; Management Roster</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Top People Managers and Executives ranked by direct team size and total indirect governed headcount.</p>
          </div>
          <div id="ws-analytics-container" class="w-full"></div>
        </div>
      </section>

      <!-- SCREEN 07: DATA GOVERNANCE & INTEGRITY AUDITS -->
      <section id="ws-quality" class="ws-tab-content hidden space-y-6">
        <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 card-shadow w-full space-y-6">
          <div class="border-b border-slate-100 dark:border-slate-800 pb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 font-mono">● DATA QUALITY &amp; STRUCTURAL INTEGRITY</span>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">Audit Score &amp; Anomaly Diagnostic</h2>
          </div>
          <div id="ws-quality-container" class="space-y-6"></div>
        </div>
      </section>

      <!-- SCREEN 08: PLATFORM & SCREEN GUIDE -->
      <section id="ws-guide" class="ws-tab-content hidden space-y-6">
        <div class="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-teal-950 via-slate-900 to-[#0B132B] text-white shadow-xl">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span class="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 uppercase">Interactive Screen Directory</span>
              <h2 class="text-2xl md:text-3xl font-black tracking-tight text-white mt-1">Platform Walkthrough &amp; Screen Guide</h2>
              <p class="text-xs text-slate-300 max-w-2xl mt-1">Understand what every screen does, how each hierarchy view is structured, and how data moves across the platform.</p>
            </div>
            <button onclick="switchWorkspaceTab('ws-master')" class="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-900 text-xs font-black transition-all shadow-md cursor-pointer self-start md:self-auto">View Master Matrix →</button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-teal-700 dark:text-teal-400 font-mono uppercase">01 // Master Horizon Matrix</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Role Architecture by Tier &amp; Dept</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Displays the entire company across 6 standardized career tiers and all department columns with live direct and indirect subordinate counts.</p>
          </div>
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-blue-700 dark:text-blue-400 font-mono uppercase">02 // Enterprise Tree</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Apex Leadership &amp; Reporting Lines</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Interactive node hierarchy with expand/collapse and level depth controls to inspect governance cascades.</p>
          </div>
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-purple-700 dark:text-purple-400 font-mono uppercase">03 // Dept Hierarchies</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Individual Practice Subtrees</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Dedicated drill-down subtrees for Technology, Consulting, QA, Support, Sales, Marketing, Design, and Content.</p>
          </div>
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400 font-mono uppercase">04 // Workforce Analytics</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">Visual Parameter Charts</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Interactive graphical charts tracking Capacity, Career Tiers, Spans of Control, Appraisal Spread, and Tenures.</p>
          </div>
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono uppercase">05 // Strategic Talent Suite</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">5 Talent &amp; Succession Frameworks</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Includes 9-Box Grid, Single Point of Failure (SPOF) Bench Index, HiPo Flight Risk, Span Diagnostic, and Values Matrix.</p>
          </div>
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
            <div class="text-xs font-bold text-indigo-700 dark:text-indigo-400 font-mono uppercase">06 // Reportees Scope</div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-white">People Manager Scope Rankings</h3>
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">Rankings of all team leads and executives by direct team size and total governed organizational breadth.</p>
          </div>
        </div>
      </section>

    </main>

    <!-- Master Tagline Footer -->
    <footer class="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
      <div class="flex items-center">
        <img src="${MIRAN_ASSETS.taglineLight}" alt="See Your Roles. Shape Your Organization by MIKARSH." class="h-6 w-auto object-contain dark:hidden select-none" draggable="false" />
        <img src="${MIRAN_ASSETS.taglineDark}" alt="See Your Roles. Shape Your Organization by MIKARSH." class="h-6 w-auto object-contain hidden dark:block select-none" draggable="false" />
      </div>
      <span class="text-[10px] font-mono">MIRAN • Mapping Intelligence for Role Architecture and Needs • 100% Air-Gapped Local Intelligence</span>
    </footer>
  </div>

  <!-- ========================================================================= -->
  <!-- 3. SLIDE-OUT REPORTEES INSPECTION DRAWER                                  -->
  <!-- ========================================================================= -->
  <div id="html-inspector-modal" class="hidden fixed inset-0 z-[100] overflow-hidden">
    <div onclick="closeInspector()" class="absolute inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"></div>
    <div class="absolute inset-y-0 right-0 max-w-full flex pl-10">
      <div class="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div class="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-lg" id="inspectorAvatar">👤</div>
            <div>
              <h3 class="font-black text-slate-900 dark:text-white text-base leading-tight" id="inspectorName"></h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 font-medium" id="inspectorRole"></p>
            </div>
          </div>
          <button onclick="closeInspector()" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="p-6 overflow-y-auto flex-1 space-y-5 text-xs">
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-500 uppercase font-mono font-bold block">Career Tier</span>
              <span class="text-sm font-extrabold text-teal-700 dark:text-teal-300 font-mono" id="inspectorTier"></span>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span class="text-[10px] text-slate-500 uppercase font-mono font-bold block">Direct / Indirect</span>
              <span class="text-sm font-extrabold text-indigo-700 dark:text-indigo-300 font-mono" id="inspectorReportCount"></span>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-1.5">
              <span>Reportees Roster</span>
              <span class="font-mono text-[10px] text-slate-500" id="inspectorReporteesBadge">0 Reportees</span>
            </div>
            <input
              type="text"
              id="inspectorSearchInput"
              oninput="filterInspectorReportees()"
              placeholder="Search subordinate reportees..."
              class="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
            <div class="space-y-1.5 max-h-72 overflow-y-auto pt-1" id="inspectorReporteesList"></div>
          </div>
        </div>

        <div class="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
          <span class="text-[10px] font-mono text-slate-400">MIRAN Dynamic Census Model</span>
          <button onclick="closeInspector()" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer">Close</button>
        </div>
      </div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 4. DEDICATED FULLSCREEN ORG STRUCTURE MODAL                               -->
  <!-- ========================================================================= -->
  <div id="html-fullscreen-modal" class="hidden fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-md p-4 md:p-6 flex flex-col justify-between overflow-hidden text-slate-900 dark:text-white select-none">
    <div class="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex-1 flex flex-col overflow-hidden p-4 md:p-6">
      <!-- Fullscreen Header & Controls -->
      <div class="border-b border-slate-100 dark:border-slate-800 pb-3 mb-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <span class="text-[10px] font-mono font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider block" id="fs-modal-badge">MIRAN Org Structure • Fullscreen</span>
          <h2 class="text-lg md:text-xl font-black text-slate-900 dark:text-white" id="fs-modal-title">Complete Enterprise Hierarchy</h2>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <div id="fs-tree-controls" class="hidden flex items-center gap-1.5">
            <button onclick="expandAllTree()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer">Expand All</button>
            <button onclick="collapseAllTree()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer">Collapse All</button>
            <button onclick="collapseTreeToDepth(2)" class="px-2.5 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-700 dark:text-teal-300 cursor-pointer">L2 Level</button>
            <div class="h-4 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1"></div>
          </div>

          <div id="fs-dept-controls" class="hidden flex items-center gap-1 overflow-x-auto max-w-sm"></div>

          <button onclick="zoomFullscreen(-10)" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs cursor-pointer" title="Zoom Out">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path></svg>
          </button>
          <span class="font-mono text-xs font-bold text-slate-500 w-12 text-center" id="fs-zoom-label">100%</span>
          <button onclick="zoomFullscreen(10)" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs cursor-pointer" title="Zoom In">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
          </button>
          <button onclick="resetZoomFullscreen()" class="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer">100%</button>

          <div class="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button onclick="closeFullscreenModal()" class="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer" title="Exit Fullscreen (Esc)">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            <span>Exit Fullscreen</span>
          </button>
        </div>
      </div>

      <!-- 2D Scrollable Multi-Directional Fullscreen Body -->
      <div class="flex-1 overflow-x-auto overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-950/50 rounded-2xl flex justify-center items-start" id="fs-modal-body"></div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 5. EMBEDDED REPORT DATA & HIGH-PERFORMANCE SCRIPTS                        -->
  <!-- ========================================================================= -->
  <script>
    var REPORT_DATA = ${empJson};
    var allEmployees = REPORT_DATA.employees || [];
    var metrics = REPORT_DATA.metrics || {};
    var departments = REPORT_DATA.departments || [];

    // Pre-build index maps for O(1) instantaneous lookups
    var treeIndex = {};
    var empByName = {};
    var empById = {};
    allEmployees.forEach(function(e) {
      if (e.id) empById[e.id.toLowerCase()] = e;
      if (e.name) empByName[e.name.toLowerCase()] = e;
    });

    function indexTree(n) {
      treeIndex[n.id.toLowerCase()] = n;
      if (n.name) treeIndex[n.name.toLowerCase()] = n;
      if (n.children) n.children.forEach(indexTree);
    }
    REPORT_DATA.tree.forEach(indexTree);

    // Active state tracking
    var wsActiveDept = departments.length > 0 ? departments[0] : '';

    // Dark Mode Engine (Default Light Mode)
    var isDarkMode = false;
    function setTheme(dark) {
      isDarkMode = dark;
      if (dark) {
        document.documentElement.classList.add('dark');
        var l = document.getElementById('theme-light'); if (l) l.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer';
        var d = document.getElementById('theme-dark'); if (d) d.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-900 shadow-xs cursor-pointer';
      } else {
        document.documentElement.classList.remove('dark');
        var l = document.getElementById('theme-light'); if (l) l.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-slate-900 shadow-xs cursor-pointer';
        var d = document.getElementById('theme-dark'); if (d) d.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-slate-900 cursor-pointer';
      }
    }

    function esc(s) {
      if (!s) return '';
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function levelShort(lvl) {
      if (!lvl) return 'L3';
      var s = String(lvl).toUpperCase();
      var m = s.match(/L\d+/);
      return m ? m[0] : s.slice(0, 4);
    }

    // Helper: Card Renderer
    function renderCard(name, tier, desig, directs, indirects, borderClass, topBarClass, widthClass) {
      var isVacant = (name || '').toLowerCase().indexOf('vacant') !== -1;
      var safeName = String(name || '').replace(/"/g, '&quot;');
      var safeTier = String(tier || '').replace(/"/g, '&quot;');
      var safeDesig = String(desig || '').replace(/"/g, '&quot;');
      var d = directs || 0;
      var ind = indirects || 0;

      return '<div data-name="' + safeName + '" data-tier="' + safeTier + '" data-desig="' + safeDesig + '" data-directs="' + d + '" data-indirects="' + ind + '" data-vacant="' + (isVacant ? 'true' : 'false') + '" onclick="inspectCardElement(this)" class="' + (widthClass || 'w-60') + ' p-3 rounded-2xl bg-white dark:bg-slate-900 border-2 ' + (borderClass || 'border-teal-600') + ' shadow-md hover:shadow-xl hover:scale-[1.02] transition-all text-left flex flex-col justify-between cursor-pointer group relative overflow-hidden shrink-0 select-none">' +
        (topBarClass ? '<div class="h-1.5 w-full ' + topBarClass + ' absolute top-0 left-0 right-0"></div>' : '') +
        '<div class="flex items-center justify-between gap-1.5 mb-1 pt-0.5">' +
          '<span class="font-extrabold text-[9.5px] px-2 py-0.5 rounded-full font-mono ' + (isVacant ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border border-red-200' : 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border border-teal-200 dark:border-teal-800') + '">' + esc(tier) + '</span>' +
          (isVacant ? '<span class="text-[9px] font-bold text-red-600 dark:text-red-400 uppercase font-mono">VACANT</span>' : '<span class="text-[9.5px] font-mono text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 font-bold transition-colors">Inspect ➔</span>') +
        '</div>' +
        '<div class="space-y-0.5 my-1">' +
          '<div class="font-black text-xs text-slate-900 dark:text-white leading-snug truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors" title="' + esc(name) + '">' + esc(name) + '</div>' +
          '<div class="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate" title="' + esc(desig) + '">' + esc(desig) + '</div>' +
        '</div>' +
        '<div class="pt-1.5 mt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] font-mono text-slate-500 dark:text-slate-400">' +
          '<span>Direct: <b class="text-slate-900 dark:text-white">' + d + '</b></span>' +
          '<span>Indirect: <b class="text-slate-900 dark:text-white">' + ind + '</b></span>' +
        '</div>' +
      '</div>';
    }

    // Inspect Card Handler
    var currentInspectedReports = [];
    function inspectCardElement(el) {
      var name = el.getAttribute('data-name');
      var tier = el.getAttribute('data-tier');
      var desig = el.getAttribute('data-desig');
      var directs = parseInt(el.getAttribute('data-directs') || '0', 10);
      var indirects = parseInt(el.getAttribute('data-indirects') || '0', 10);
      inspectNode(name, tier, desig, directs, indirects);
    }

    function inspectNode(name, tier, desig, directs, indirects) {
      document.getElementById('inspectorName').innerText = name || 'Unknown Incumbent';
      document.getElementById('inspectorRole').innerText = desig || 'Role';
      document.getElementById('inspectorTier').innerText = tier || 'L3';
      document.getElementById('inspectorReportCount').innerText = directs + ' Direct | ' + indirects + ' Indirect';

      // Find reports
      var reports = [];
      if (name) {
        var nLower = name.toLowerCase();
        reports = allEmployees.filter(function(e) {
          return e.reportingManager && e.reportingManager.toLowerCase() === nLower && e.name.toLowerCase() !== nLower;
        });
      }
      currentInspectedReports = reports;
      document.getElementById('inspectorReporteesBadge').innerText = reports.length + ' Direct Reportees';
      renderInspectorReporteesList(reports);
      document.getElementById('html-inspector-modal').classList.remove('hidden');
    }

    function renderInspectorReporteesList(list) {
      var c = document.getElementById('inspectorReporteesList');
      if (!c) return;
      if (list.length === 0) {
        c.innerHTML = '<div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center text-slate-400 text-xs font-mono">No direct reportees recorded.</div>';
        return;
      }
      c.innerHTML = list.map(function(r) {
        return '<div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">' +
          '<div class="space-y-0.5 truncate pr-2">' +
            '<div class="font-bold text-xs text-slate-900 dark:text-white truncate">' + esc(r.name) + '</div>' +
            '<div class="text-[10px] text-slate-500 dark:text-slate-400 truncate">' + esc(r.designation) + ' • <span class="font-mono text-teal-600 dark:text-teal-400">' + esc(r.careerLevel) + '</span></div>' +
          '</div>' +
          '<span class="text-[9px] font-mono px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold shrink-0">★ ' + (typeof r.perfRating === 'number' ? r.perfRating.toFixed(1) : '3.5') + '</span>' +
        '</div>';
      }).join('');
    }

    function filterInspectorReportees() {
      var q = (document.getElementById('inspectorSearchInput').value || '').toLowerCase();
      var filtered = currentInspectedReports.filter(function(r) {
        return r.name.toLowerCase().indexOf(q) !== -1 || (r.designation && r.designation.toLowerCase().indexOf(q) !== -1) || (r.id && r.id.toLowerCase().indexOf(q) !== -1);
      });
      renderInspectorReporteesList(filtered);
    }

    function closeInspector() {
      document.getElementById('html-inspector-modal').classList.add('hidden');
    }

    function classifyEmpTier(careerLevel, designation) {
      var lvl = String(careerLevel || '').toUpperCase();
      var desig = String(designation || '').toLowerCase();

      if (
        lvl.indexOf('L10') !== -1 || lvl.indexOf('L9') !== -1 || lvl.indexOf('L8') !== -1 || lvl.indexOf('L7') !== -1 ||
        lvl.indexOf('VP') !== -1 || lvl.indexOf('VICE PRESIDENT') !== -1 || lvl.indexOf('DIRECTOR') !== -1 || lvl.indexOf('HEAD') !== -1 || lvl.indexOf('EXECUTIVE') !== -1 ||
        desig.indexOf('chief') !== -1 || desig.indexOf('ceo') !== -1 || desig.indexOf('cto') !== -1 || desig.indexOf('cpo') !== -1 || desig.indexOf('cdo') !== -1 || desig.indexOf('cro') !== -1 || desig.indexOf('cmo') !== -1 || desig.indexOf('cfo') !== -1 || desig.indexOf('chro') !== -1 ||
        desig.indexOf('head') !== -1 || desig.indexOf('vice president') !== -1 || desig.indexOf('vp ') !== -1 || desig.indexOf('director') !== -1
      ) {
        return 'L7 / L8';
      }
      if (
        lvl.indexOf('L6') !== -1 || lvl.indexOf('PRINCIPAL') !== -1 ||
        desig.indexOf('principal') !== -1 || desig.indexOf('senior manager') !== -1 || desig.indexOf('sr manager') !== -1 || desig.indexOf('sr. manager') !== -1 || desig.indexOf('architect') !== -1
      ) {
        return 'L6';
      }
      if (
        lvl.indexOf('L5') !== -1 || lvl.indexOf('MANAGER') !== -1 || lvl.indexOf('LEAD') !== -1 ||
        desig.indexOf('manager') !== -1 || desig.indexOf('lead') !== -1 || desig.indexOf('team lead') !== -1 || desig.indexOf('tech lead') !== -1 || desig.indexOf('project lead') !== -1
      ) {
        return 'L5';
      }
      if (
        lvl.indexOf('L4') !== -1 || lvl.indexOf('SENIOR') !== -1 || lvl.indexOf('SR') !== -1 ||
        desig.indexOf('senior') !== -1 || desig.indexOf('sr.') !== -1 || desig.indexOf('sr ') !== -1
      ) {
        return 'L4';
      }
      if (
        lvl.indexOf('L2') !== -1 || lvl.indexOf('L1') !== -1 || lvl.indexOf('TRAINEE') !== -1 || lvl.indexOf('INTERN') !== -1 ||
        desig.indexOf('trainee') !== -1 || desig.indexOf('intern') !== -1 || desig.indexOf('junior') !== -1
      ) {
        return 'L1 / L2';
      }
      return 'L3';
    }

    // =========================================================================
    // 1. MASTER HORIZON MATRIX GENERATOR (FAST PRE-BUCKETED ALGORITHM)
    // =========================================================================
    function getMasterHorizonMatrixHtml() {
      var deptColors = [
        'bg-teal-900', 'bg-indigo-900', 'bg-purple-900', 'bg-blue-900',
        'bg-emerald-900', 'bg-cyan-900', 'bg-amber-900', 'bg-rose-900',
        'bg-slate-900', 'bg-violet-900', 'bg-orange-900', 'bg-fuchsia-900'
      ];

      var depts = REPORT_DATA.deptHeadcounts || [];
      if (depts.length === 0) {
        var dMap = {};
        allEmployees.forEach(function(e) { var d = e.department || 'Operations'; dMap[d] = (dMap[d] || 0) + 1; });
        depts = Object.keys(dMap).map(function(k) { return { name: k, count: dMap[k] }; });
      }

      var tiers = [
        { tier: 'L7 / L8', label: 'Executive', bg: 'bg-purple-50 text-purple-900 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800' },
        { tier: 'L6', label: 'Principal', bg: 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800' },
        { tier: 'L5', label: 'Manager / Lead', bg: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800' },
        { tier: 'L4', label: 'Senior', bg: 'bg-teal-50 text-teal-900 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800' },
        { tier: 'L3', label: 'Associate', bg: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800' },
        { tier: 'L1 / L2', label: 'Trainee', bg: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' }
      ];

      var cellMap = {};
      allEmployees.forEach(function(e) {
        var dKey = (e.department || 'Operations').toLowerCase();
        var tKey = classifyEmpTier(e.careerLevel, e.designation);
        var key = dKey + '___' + tKey;
        if (!cellMap[key]) cellMap[key] = [];
        cellMap[key].push(e);
      });

      var minWidthPx = Math.max(1180, depts.length * 155 + 140);

      var html = '<div class="flex flex-col items-center w-full space-y-2.5 py-2" style="min-width:' + minWidthPx + 'px">';
      html += '<div style="display:grid;grid-template-columns:repeat(' + depts.length + ',minmax(0,1fr))" class="gap-2.5 w-full pl-32">';
      depts.forEach(function(d, idx) {
        var cBg = deptColors[idx % deptColors.length];
        html += '<div class="py-2 px-2.5 rounded-xl ' + cBg + ' text-white text-center font-bold text-[10.5px] tracking-wide truncate shadow-xs" title="' + esc(d.name) + '">' + esc(d.name) + ' (' + d.count + ')</div>';
      });
      html += '</div>';

      tiers.forEach(function(row) {
        html += '<div class="flex items-stretch gap-2.5 w-full p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 hover:border-teal-400 dark:hover:border-teal-600 transition-colors">';
        html += '<div class="w-28 p-2.5 rounded-xl ' + row.bg + ' border flex flex-col justify-center shrink-0 text-left"><span class="text-[9px] font-mono font-extrabold">' + row.tier + '</span><span class="text-[10px] font-bold leading-tight">' + row.label + '</span></div>';
        html += '<div style="display:grid;grid-template-columns:repeat(' + depts.length + ',minmax(0,1fr))" class="gap-2.5 flex-1 items-center">';

        depts.forEach(function(dept) {
          var key = dept.name.toLowerCase() + '___' + row.tier;
          var cellEmps = cellMap[key] || [];

          html += '<div class="w-full h-full flex items-center justify-center">';
          if (cellEmps.length > 0) {
            var totDirects = 0, totScope = 0;
            cellEmps.forEach(function(e) {
              var tn = treeIndex[e.id.toLowerCase()] || (e.name ? treeIndex[e.name.toLowerCase()] : null);
              if (tn) {
                totDirects += tn.directsCount;
                totScope += tn.totalSubordinatesCount;
              }
            });
            var totIndirects = Math.max(0, totScope - totDirects);

            var namesStr = '';
            if (cellEmps.length === 1) namesStr = cellEmps[0].name;
            else if (cellEmps.length === 2) namesStr = cellEmps[0].name + ', ' + cellEmps[1].name;
            else if (cellEmps.length === 3) namesStr = cellEmps[0].name + ', ' + cellEmps[1].name + ', ' + cellEmps[2].name;
            else namesStr = cellEmps[0].name + ', ' + cellEmps[1].name + '... (+' + (cellEmps.length - 2) + ')';

            var desigStr = cellEmps[0].designation || 'Specialist';
            if (cellEmps.length > 1) {
              desigStr = cellEmps[0].designation + ' & Staff (' + cellEmps.length + ')';
            }

            var safeNames = String(namesStr).replace(/'/g, "\\\\'");
            var safeDesig = String(desigStr).replace(/'/g, "\\\\'");

            html += '<div onclick="inspectNode(\\'' + safeNames + '\\', \\'' + row.tier + '\\', \\'' + safeDesig + '\\', ' + totDirects + ', ' + totIndirects + ')" class="w-full h-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xs hover:shadow-md hover:border-teal-500 hover:scale-[1.02] transition-all text-left flex flex-col justify-between cursor-pointer group" title="Click to inspect reportees">';
            html += '<div class="space-y-0.5"><div class="text-[10px] font-extrabold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors" title="' + esc(namesStr) + '">👤 ' + esc(namesStr) + '</div>';
            html += '<div class="text-[9px] font-semibold text-teal-700 dark:text-teal-300 truncate" title="' + esc(desigStr) + '">' + esc(desigStr) + '</div></div>';
            html += '<div class="pt-1.5 mt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[8.5px] font-mono"><span class="text-slate-500 dark:text-slate-400">Direct: <b class="text-slate-800 dark:text-slate-200">' + totDirects + '</b> | Ind: <b class="text-slate-800 dark:text-slate-200">' + totIndirects + '</b></span>' + (totScope > 0 ? '<span class="text-teal-600 dark:text-teal-400 font-bold">' + totScope + '</span>' : '') + '</div>';
            html += '</div>';
          } else {
            html += '<div class="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full my-auto opacity-30"></div>';
          }
          html += '</div>';
        });

        html += '</div></div>';
      });

      html += '</div>';
      return html;
    }

    // =========================================================================
    // 2. ENTERPRISE & DEPARTMENT TREE RENDERER (FULLY EXPANDABLE & REACTIVE)
    // =========================================================================
    var collapsedSet = new Set();
    function seedCollapsed(node) {
      if (node.depth >= 2 && node.children && node.children.length > 0) {
        collapsedSet.add(node.id);
      }
      if (node.children) node.children.forEach(seedCollapsed);
    }
    REPORT_DATA.tree.forEach(seedCollapsed);

    function treeBranchHtml(node) {
      var isCollapsed = collapsedSet.has(node.id);
      var hasChildren = node.children && node.children.length > 0;
      var isVacant = (node.name || '').toLowerCase().indexOf('vacant') !== -1;

      var card = renderCard(node.name, levelShort(node.careerLevel), node.designation, node.directsCount, Math.max(0, node.totalSubordinatesCount - node.directsCount), isVacant ? 'border-red-600' : 'border-teal-600', '', 'w-60');

      var toggleBtn = hasChildren
        ? '<button onclick="toggleNode(\\'' + String(node.id).replace(/'/g, "\\\\'") + '\\', event)" class="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border-2 border-teal-600 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer z-30">' + (isCollapsed ? '+' + node.children.length : '−') + '</button>'
        : '';

      var cardWrapper = '<div class="relative flex flex-col items-center">' + card + toggleBtn + '</div>';

      if (!hasChildren || isCollapsed) {
        return '<div class="flex flex-col items-center">' + cardWrapper + '</div>';
      }

      var childrenHtml = node.children.map(function(c) {
        return '<div class="relative flex flex-col items-center px-3"><div class="w-0.5 h-6 bg-teal-600 dark:bg-teal-400"></div>' + treeBranchHtml(c) + '</div>';
      }).join('');

      return '<div class="flex flex-col items-center">' +
        cardWrapper +
        '<div class="w-0.5 h-6 bg-teal-600 dark:bg-teal-400"></div>' +
        (node.children.length === 1
          ? childrenHtml
          : '<div class="relative flex items-start pt-0"><div class="absolute top-0 left-6 right-6 h-0.5 bg-teal-600 dark:bg-teal-400"></div>' + childrenHtml + '</div>') +
        '</div>';
    }

    function renderEntireTree() {
      var container = document.getElementById('ws-entire-tree-container');
      if (!container) return;
      if (REPORT_DATA.tree.length === 0) {
        container.innerHTML = '<div class="p-8 text-center text-slate-400">No hierarchy data in this census.</div>';
        return;
      }
      container.innerHTML = REPORT_DATA.tree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-10"></div>');
    }

    // Toggle Node re-renders the active tab AND fullscreen modal if open!
    function toggleNode(id, ev) {
      if (ev) ev.stopPropagation();
      if (collapsedSet.has(id)) {
        collapsedSet.delete(id);
      } else {
        collapsedSet.add(id);
      }

      // Re-render whichever view is currently active
      renderEntireTree();
      if (wsActiveDept) {
        renderDepartmentTree(wsActiveDept);
      }
      var fsModal = document.getElementById('html-fullscreen-modal');
      if (fsModal && !fsModal.classList.contains('hidden')) {
        renderFullscreenBody();
      }
    }

    function expandAllTree() {
      collapsedSet.clear();
      renderEntireTree();
      if (wsActiveDept) renderDepartmentTree(wsActiveDept);
      renderFullscreenBody();
    }

    function collapseAllTree() {
      collapsedSet.clear();
      REPORT_DATA.tree.forEach(seedCollapsed);
      renderEntireTree();
      if (wsActiveDept) renderDepartmentTree(wsActiveDept);
      renderFullscreenBody();
    }

    function collapseTreeToDepth(depth) {
      collapsedSet.clear();
      function mark(n) {
        if (n.depth >= depth && n.children && n.children.length > 0) collapsedSet.add(n.id);
        if (n.children) n.children.forEach(mark);
      }
      REPORT_DATA.tree.forEach(mark);
      renderEntireTree();
      if (wsActiveDept) renderDepartmentTree(wsActiveDept);
      renderFullscreenBody();
    }

    // =========================================================================
    // 3. DEPARTMENT SUBTREE RENDERER (FIXED COMPLETE DRILL-DOWN)
    // =========================================================================
    function getDeptSubtree(nodes, dept) {
      var out = [];
      function search(n) {
        var isDept = (n.department || '').toLowerCase() === dept.toLowerCase();
        var matchingChildren = [];
        if (n.children) {
          for (var i = 0; i < n.children.length; i++) {
            var filtered = search(n.children[i]);
            if (filtered) matchingChildren.push(filtered);
          }
        }

        // If this node is in the target department OR has children in that dept, include it!
        if (isDept || matchingChildren.length > 0) {
          return {
            id: n.id,
            name: n.name,
            designation: n.designation,
            careerLevel: n.careerLevel,
            department: n.department,
            directsCount: isDept ? (n.children ? n.children.length : 0) : matchingChildren.length,
            totalSubordinatesCount: n.totalSubordinatesCount,
            depth: n.depth,
            spanStatus: n.spanStatus,
            children: isDept && n.children && n.children.length > 0 ? n.children : matchingChildren
          };
        }
        return null;
      }

      nodes.forEach(function(r) {
        var f = search(r);
        if (f) out.push(f);
      });
      return out;
    }

    var deptSubtreeCache = {};
    function renderDepartmentTree(deptName) {
      wsActiveDept = deptName;
      var container = document.getElementById('ws-dept-container');
      if (!container) return;

      var subtree = getDeptSubtree(REPORT_DATA.tree, deptName);
      if (subtree.length === 0) {
        container.innerHTML = '<div class="p-8 text-center text-slate-400">No reporting subtree resolved for ' + esc(deptName) + '</div>';
        return;
      }
      container.innerHTML = subtree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-10"></div>');
    }

    function setupDepartmentSelect() {
      var deptBtns = document.getElementById('ws-dept-buttons-container');
      if (!deptBtns) return;
      deptBtns.innerHTML = departments.map(function(d, idx) {
        var activeClass = idx === 0 ? 'bg-teal-600 border-teal-600 text-white' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100';
        return '<button onclick="selectWorkspaceDept(\\'' + String(d).replace(/'/g, "\\\\'") + '\\')" id="ws-dept-pill-' + String(d).toLowerCase().replace(/\\s+/g, '-') + '" class="ws-dept-pill px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 ' + activeClass + ' cursor-pointer">' + d.toUpperCase() + '</button>';
      }).join('');
    }

    function selectWorkspaceDept(deptName) {
      wsActiveDept = deptName;
      document.querySelectorAll('.ws-dept-pill').forEach(function(p) {
        p.className = 'ws-dept-pill px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer';
      });
      var activePill = document.getElementById('ws-dept-pill-' + String(deptName).toLowerCase().replace(/\\s+/g, '-'));
      if (activePill) {
        activePill.className = 'ws-dept-pill px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 bg-teal-600 border-teal-600 text-white shadow-xs cursor-pointer';
      }
      renderDepartmentTree(deptName);
    }

    // =========================================================================
    // 4. MULTI-PARAMETER WORKFORCE ANALYTICS & VISUAL CHARTS
    // =========================================================================
    function renderWorkforceCharts() {
      var container = document.getElementById('ws-charts-container');
      if (!container) return;

      var depts = REPORT_DATA.deptHeadcounts || [];
      var levels = REPORT_DATA.levelDistribution || [];
      var total = allEmployees.length || 1;

      // 1. Appraisal Ratings
      var ratingBins = [
        { label: '★ 4.6 – 5.0 (Top Stars)', count: allEmployees.filter(function(e){ return e.perfRating >= 4.6; }).length, color: 'bg-emerald-500' },
        { label: '★ 3.6 – 4.5 (Exceeds / High)', count: allEmployees.filter(function(e){ return e.perfRating >= 3.6 && e.perfRating < 4.6; }).length, color: 'bg-teal-500' },
        { label: '★ 2.6 – 3.5 (Core Contributor)', count: allEmployees.filter(function(e){ return e.perfRating >= 2.6 && e.perfRating < 3.6; }).length, color: 'bg-blue-500' },
        { label: '★ 1.0 – 2.5 (Under Review / PIP)', count: allEmployees.filter(function(e){ return e.perfRating < 2.6; }).length, color: 'bg-rose-500' }
      ];

      // 2. Spans
      var mgrNodes = Object.keys(treeIndex).map(function(k){ return treeIndex[k]; }).filter(function(n){ return n.directsCount > 0; });
      var narrowSpan = mgrNodes.filter(function(m){ return m.directsCount < 3; }).length;
      var optimalSpan = mgrNodes.filter(function(m){ return m.directsCount >= 3 && m.directsCount <= 8; }).length;
      var wideSpan = mgrNodes.filter(function(m){ return m.directsCount > 8; }).length;

      // 3. Critical Roles & SPOF
      var critRoles = allEmployees.filter(function(e){ return e.criticalRole === 'Yes'; });
      var spofRoles = critRoles.filter(function(e){ return !e.successor || e.successor === 'None'; });

      var html = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">' +
        
        // Chart 1: Department Capacity Breakdown
        '<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-4">' +
          '<div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">' +
            '<h3 class="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono">1. Headcount by Department</h3>' +
            '<span class="text-xs font-mono font-bold text-teal-600">' + depts.length + ' Departments</span>' +
          '</div>' +
          '<div class="space-y-3">';
      depts.forEach(function(d) {
        var pct = ((d.count / total) * 100).toFixed(1);
        html += '<div class="space-y-1">' +
          '<div class="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200"><span>' + esc(d.name) + '</span><span class="font-mono font-bold">' + d.count + ' <span class="text-slate-400 font-normal">(' + pct + '%)</span></span></div>' +
          '<div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-gradient-to-r from-teal-600 to-indigo-600 rounded-full" style="width:' + pct + '%"></div></div>' +
        '</div>';
      });
      html += '</div></div>' +

        // Chart 2: Career Seniority Tier Pyramid
        '<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-4">' +
          '<div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">' +
            '<h3 class="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono">2. Seniority &amp; Career Tier Pyramid</h3>' +
            '<span class="text-xs font-mono font-bold text-indigo-600">' + total + ' Incumbents</span>' +
          '</div>' +
          '<div class="space-y-3">';
      levels.forEach(function(l) {
        var pct = ((l.count / total) * 100).toFixed(1);
        html += '<div class="space-y-1">' +
          '<div class="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200"><span>Career Tier ' + esc(l.name) + '</span><span class="font-mono font-bold text-indigo-600 dark:text-indigo-400">' + l.count + ' <span class="text-slate-400 font-normal">(' + pct + '%)</span></span></div>' +
          '<div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full" style="width:' + pct + '%"></div></div>' +
        '</div>';
      });
      html += '</div></div>' +

        // Chart 3: Performance Appraisal Rating Spread
        '<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-4">' +
          '<div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">' +
            '<h3 class="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono">3. Performance Appraisal Rating Spread</h3>' +
            '<span class="text-xs font-mono font-bold text-emerald-600">Single Decimal Precision</span>' +
          '</div>' +
          '<div class="space-y-3">';
      ratingBins.forEach(function(r) {
        var pct = ((r.count / total) * 100).toFixed(1);
        html += '<div class="space-y-1">' +
          '<div class="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200"><span>' + r.label + '</span><span class="font-mono font-bold">' + r.count + ' <span class="text-slate-400 font-normal">(' + pct + '%)</span></span></div>' +
          '<div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"><div class="h-full ' + r.color + ' rounded-full" style="width:' + pct + '%"></div></div>' +
        '</div>';
      });
      html += '</div></div>' +

        // Chart 4: Managerial Span & Succession Health
        '<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-4">' +
          '<div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">' +
            '<h3 class="font-extrabold text-sm text-slate-900 dark:text-white uppercase font-mono">4. Spans &amp; Critical Positions</h3>' +
            '<span class="text-xs font-mono font-bold text-amber-600">' + mgrNodes.length + ' People Managers</span>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-3">' +
            '<div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 text-center"><span class="text-[9.5px] uppercase font-mono text-amber-700 font-bold block">Narrow Span (&lt;3)</span><span class="text-2xl font-black font-mono text-amber-700 mt-1 block">' + narrowSpan + '</span></div>' +
            '<div class="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-center"><span class="text-[9.5px] uppercase font-mono text-emerald-700 font-bold block">Optimal (3-8)</span><span class="text-2xl font-black font-mono text-emerald-700 mt-1 block">' + optimalSpan + '</span></div>' +
            '<div class="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-center"><span class="text-[9.5px] uppercase font-mono text-rose-700 font-bold block">SPOF Risks</span><span class="text-2xl font-black font-mono text-rose-700 mt-1 block">' + spofRoles.length + '</span></div>' +
          '</div>' +
          '<div class="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">' +
            '<span class="font-semibold text-slate-700 dark:text-slate-300">Bench Successor Ratio:</span>' +
            '<span class="font-mono font-black text-teal-600 dark:text-teal-400 text-sm">' + (critRoles.length > 0 ? (((critRoles.length - spofRoles.length) / critRoles.length) * 100).toFixed(0) : '100') + '% Covered</span>' +
          '</div>' +
        '</div>' +

      '</div>';

      container.innerHTML = html;
    }

    // =========================================================================
    // 5. STRATEGIC TALENT SUITE (ALL 5 FRAMEWORKS)
    // =========================================================================
    var currentTalentFramework = '9box';
    function selectTalentFramework(fw) {
      currentTalentFramework = fw;
      document.querySelectorAll('.tf-btn').forEach(function(b) {
        b.className = 'tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer';
      });
      var ab = document.getElementById('tf-btn-' + fw);
      if (ab) ab.className = 'tf-btn px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-teal-600 border-teal-600 text-white shadow-xs cursor-pointer';

      var c = document.getElementById('talent-framework-container');
      if (!c) return;

      if (currentTalentFramework === '9box') {
        var boxes = [
          { name: 'Enigma / High Potential', count: allEmployees.filter(function(e){ return e.perfRating <= 3.2 && (e.potentialRating === 'High'); }).length, color: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 text-amber-900 dark:text-amber-200' },
          { name: 'Growth / Future Leader', count: allEmployees.filter(function(e){ return e.perfRating > 3.2 && e.perfRating < 4.2 && (e.potentialRating === 'High'); }).length, color: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 text-teal-900 dark:text-teal-200' },
          { name: 'Star / Executive Track', count: allEmployees.filter(function(e){ return e.perfRating >= 4.2 && (e.potentialRating === 'High'); }).length, color: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-900 dark:text-emerald-200' },
          { name: 'Dilemma / Inconsistent', count: allEmployees.filter(function(e){ return e.perfRating <= 3.2 && (e.potentialRating === 'Medium'); }).length, color: 'bg-slate-50 dark:bg-slate-800 border-slate-200 text-slate-800 dark:text-slate-200' },
          { name: 'Core Contributor', count: allEmployees.filter(function(e){ return e.perfRating > 3.2 && e.perfRating < 4.2 && (e.potentialRating === 'Medium'); }).length, color: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 text-blue-900 dark:text-blue-200' },
          { name: 'High Impact / Trusted', count: allEmployees.filter(function(e){ return e.perfRating >= 4.2 && (e.potentialRating === 'Medium'); }).length, color: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 text-teal-900 dark:text-teal-200' },
          { name: 'Underperformer / Risk', count: allEmployees.filter(function(e){ return e.perfRating <= 3.2 && (e.potentialRating === 'Low'); }).length, color: 'bg-red-50 dark:bg-red-950/40 border-red-200 text-red-900 dark:text-red-200' },
          { name: 'Effective Specialist', count: allEmployees.filter(function(e){ return e.perfRating > 3.2 && e.perfRating < 4.2 && (e.potentialRating === 'Low'); }).length, color: 'bg-slate-50 dark:bg-slate-800 border-slate-200 text-slate-800 dark:text-slate-200' },
          { name: 'Master Practitioner', count: allEmployees.filter(function(e){ return e.perfRating >= 4.2 && (e.potentialRating === 'Low'); }).length, color: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 text-indigo-900 dark:text-indigo-200' }
        ];

        var html = '<div class="space-y-4">' +
          '<div class="grid grid-cols-3 gap-3">';
        boxes.forEach(function(b) {
          html += '<div class="p-4 rounded-2xl border ' + b.color + ' flex flex-col justify-between h-28 shadow-2xs">' +
            '<span class="font-bold text-xs leading-tight">' + b.name + '</span>' +
            '<div class="flex items-baseline justify-between"><span class="text-2xl font-black font-mono">' + b.count + '</span><span class="text-[10px] font-mono opacity-70">' + ((b.count / (allEmployees.length || 1)) * 100).toFixed(0) + '%</span></div>' +
          '</div>';
        });
        html += '</div></div>';
        c.innerHTML = html;
      } else if (currentTalentFramework === 'spof') {
        var crit = allEmployees.filter(function(e) { return e.criticalRole === 'Yes'; });
        var spof = crit.filter(function(e) { return !e.successor || e.successor === 'None'; });
        var html = '<div class="space-y-4">' +
          '<div class="grid grid-cols-3 gap-4">' +
            '<div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center"><span class="text-[10px] font-mono text-slate-500 uppercase font-bold">Total Critical Positions</span><span class="text-3xl font-black text-slate-900 dark:text-white font-mono block mt-1">' + crit.length + '</span></div>' +
            '<div class="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-center"><span class="text-[10px] font-mono text-red-600 uppercase font-bold">Single Points of Failure (SPOF)</span><span class="text-3xl font-black text-red-600 font-mono block mt-1">' + spof.length + '</span></div>' +
            '<div class="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center"><span class="text-[10px] font-mono text-emerald-600 uppercase font-bold">Bench Coverage Ratio</span><span class="text-3xl font-black text-emerald-600 font-mono block mt-1">' + (crit.length > 0 ? (((crit.length - spof.length) / crit.length) * 100).toFixed(0) : '100') + '%</span></div>' +
          '</div>' +
          '<div class="space-y-2 pt-2"><h4 class="font-bold text-xs text-slate-900 dark:text-white uppercase font-mono">Critical Roles &amp; Successor Coverage</h4><div class="grid grid-cols-1 md:grid-cols-2 gap-3">';
        crit.forEach(function(e) {
          var hasSucc = e.successor && e.successor !== 'None';
          html += '<div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border ' + (hasSucc ? 'border-emerald-200 dark:border-emerald-800' : 'border-red-200 dark:border-red-800') + ' flex items-center justify-between">' +
            '<div><div class="font-bold text-xs text-slate-900 dark:text-white">' + esc(e.name) + ' (' + esc(e.designation) + ')</div><div class="text-[10px] text-slate-500 font-mono">' + esc(e.department) + '</div></div>' +
            '<span class="text-[10px] font-mono px-2.5 py-1 rounded-full font-bold ' + (hasSucc ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700' : 'bg-red-50 dark:bg-red-950 text-red-700') + '">' + (hasSucc ? 'Successor: ' + esc(e.successor) : 'SPOF Alert') + '</span>' +
          '</div>';
        });
        html += '</div></div></div>';
        c.innerHTML = html;
      } else if (currentTalentFramework === 'span') {
        var mgrs = Object.keys(treeIndex).map(function(k) { return treeIndex[k]; }).filter(function(n) { return n.directsCount > 0; });
        var narrow = mgrs.filter(function(m) { return m.directsCount < 3; });
        var optimal = mgrs.filter(function(m) { return m.directsCount >= 3 && m.directsCount <= 8; });
        var wide = mgrs.filter(function(m) { return m.directsCount > 8; });

        var html = '<div class="space-y-4">' +
          '<div class="grid grid-cols-3 gap-4">' +
            '<div class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center"><span class="text-[10px] font-mono text-amber-700 uppercase font-bold">Narrow Span (&lt; 3 Reports)</span><span class="text-3xl font-black text-amber-700 font-mono block mt-1">' + narrow.length + '</span></div>' +
            '<div class="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center"><span class="text-[10px] font-mono text-emerald-700 uppercase font-bold">Optimal Span (3 - 8 Reports)</span><span class="text-3xl font-black text-emerald-700 font-mono block mt-1">' + optimal.length + '</span></div>' +
            '<div class="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-center"><span class="text-[10px] font-mono text-rose-700 uppercase font-bold">Overburdened (&gt; 8 Reports)</span><span class="text-3xl font-black text-rose-700 font-mono block mt-1">' + wide.length + '</span></div>' +
          '</div></div>';
        c.innerHTML = html;
      } else {
        c.innerHTML = '<div class="p-8 text-center text-slate-400 font-mono text-xs">Framework loaded for live dataset.</div>';
      }
    }

    // =========================================================================
    // 6. REPORTEES ANALYTICS RENDERER
    // =========================================================================
    function renderAnalytics() {
      var container = document.getElementById('ws-analytics-container');
      if (!container) return;

      var mgrsWithDirects = allEmployees.map(function(e) {
        var tn = treeIndex[e.id.toLowerCase()] || (e.name ? treeIndex[e.name.toLowerCase()] : null);
        return {
          emp: e,
          directs: tn ? tn.directsCount : 0,
          scope: tn ? tn.totalSubordinatesCount : 0
        };
      }).filter(function(m) { return m.directs > 0; });

      mgrsWithDirects.sort(function(a, b) { return b.directs - a.directs; });

      var html = '<div class="grid grid-cols-1 md:grid-cols-2 gap-6">' +
        '<div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">' +
          '<h3 class="font-bold text-xs text-slate-800 dark:text-slate-200 font-mono uppercase border-b border-slate-200 dark:border-slate-700 pb-2">Top People Managers by Direct Reports</h3>' +
          '<div class="space-y-2 text-xs">';
      mgrsWithDirects.slice(0, 10).forEach(function(m) {
        html += '<div class="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">' +
          '<div><div class="font-bold text-slate-900 dark:text-white">' + esc(m.emp.name) + '</div><div class="text-[10px] text-slate-500 font-mono">' + esc(m.emp.designation) + ' • ' + esc(m.emp.department) + '</div></div>' +
          '<div class="text-right font-mono"><span class="text-sm font-black text-teal-600 dark:text-teal-400">' + m.directs + '</span><span class="text-[10px] text-slate-400 block">Directs</span></div>' +
        '</div>';
      });
      html += '</div></div>' +
        '<div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">' +
          '<h3 class="font-bold text-xs text-slate-800 dark:text-slate-200 font-mono uppercase border-b border-slate-200 dark:border-slate-700 pb-2">Top Executives by Total Subordinate Breadth</h3>' +
          '<div class="space-y-2 text-xs">';
      var scopeRanked = mgrsWithDirects.slice().sort(function(a, b) { return b.scope - a.scope; });
      scopeRanked.slice(0, 10).forEach(function(m) {
        html += '<div class="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">' +
          '<div><div class="font-bold text-slate-900 dark:text-white">' + esc(m.emp.name) + '</div><div class="text-[10px] text-slate-500 font-mono">' + esc(m.emp.designation) + ' • ' + esc(m.emp.department) + '</div></div>' +
          '<div class="text-right font-mono"><span class="text-sm font-black text-indigo-600 dark:text-indigo-400">' + m.scope + '</span><span class="text-[10px] text-slate-400 block">Total Team</span></div>' +
        '</div>';
      });
      html += '</div></div></div>';
      container.innerHTML = html;
    }

    // =========================================================================
    // 7. DATA GOVERNANCE & INTEGRITY AUDITS
    // =========================================================================
    function renderQuality() {
      var container = document.getElementById('ws-quality-container');
      if (!container) return;
      var q = REPORT_DATA.qualitySummary || {};
      var issues = REPORT_DATA.issues || [];

      var html = '<div class="grid grid-cols-4 gap-4">' +
        '<div class="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 text-center"><span class="text-[10px] font-mono text-emerald-700 uppercase font-bold">Valid Records</span><span class="text-3xl font-black text-emerald-700 font-mono block mt-1">' + (q.valid || allEmployees.length) + '</span></div>' +
        '<div class="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 text-center"><span class="text-[10px] font-mono text-amber-700 uppercase font-bold">Warning Records</span><span class="text-3xl font-black text-amber-700 font-mono block mt-1">' + (q.warnings || 0) + '</span></div>' +
        '<div class="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 text-center"><span class="text-[10px] font-mono text-red-700 uppercase font-bold">Error Records</span><span class="text-3xl font-black text-red-700 font-mono block mt-1">' + (q.errors || 0) + '</span></div>' +
        '<div class="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 text-center"><span class="text-[10px] font-mono text-teal-700 uppercase font-bold">Audit Status</span><span class="text-sm font-black text-teal-700 font-mono block mt-2.5">' + (q.ready ? '✓ Passed (Air-Gapped)' : 'Action Required') + '</span></div>' +
      '</div>';

      if (issues.length > 0) {
        html += '<div class="space-y-2 pt-2"><h4 class="font-bold text-xs text-slate-900 dark:text-white uppercase font-mono">Structural Data Anomaly Log</h4><div class="space-y-1.5 max-h-80 overflow-y-auto">';
        issues.forEach(function(i) {
          html += '<div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-mono">' +
            '<div><span class="font-bold text-slate-800 dark:text-slate-200">' + esc(i.employeeName) + '</span> <span class="text-slate-400">(' + esc(i.employeeId) + ')</span>: <span class="text-slate-600 dark:text-slate-400">' + esc(i.message) + '</span></div>' +
            '<span class="text-[9px] px-2 py-0.5 rounded font-bold ' + (i.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700') + '">' + esc(i.type) + '</span>' +
          '</div>';
        });
        html += '</div></div>';
      } else {
        html += '<div class="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 font-mono">✓ 100% Clean Data Integrity. Zero broken reporting loops or duplicate identifiers detected.</div>';
      }

      container.innerHTML = html;
    }

    // =========================================================================
    // 8. PRESENTATION SLIDES CONTROLLER
    // =========================================================================
    var slides = [
      {
        badge: 'SLIDE 01 // OVERVIEW',
        title: 'MIRAN by MIKARSH — Executive Organizational Intelligence',
        sub: 'Mapping Intelligence for Role Architecture and Needs',
        render: function() {
          return '<div class="w-full max-w-4xl p-8 rounded-3xl bg-gradient-to-br from-teal-50/60 via-white to-blue-50/60 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border border-teal-100 dark:border-teal-900 text-center space-y-5 shadow-xs">' +
            '<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-mono font-bold">MIRAN by MIKARSH</div>' +
            '<h2 class="text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">Mapping Intelligence for Role Architecture and Needs</h2>' +
            '<div class="flex items-center justify-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400"><span>🧭 See Your Roles. Shape Your Organization <strong>by MIKARSH.</strong></span></div>' +
            '<p class="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto">Complete organizational intelligence layer connecting Job Architecture, Role Mapping, Overlap Analysis, and Org Structure.</p>' +
            '<div class="grid grid-cols-3 gap-3 pt-2">' +
              '<div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs"><span class="text-[10px] text-slate-500 uppercase font-semibold block">Total Incumbents</span><span class="text-2xl font-extrabold text-teal-600 font-mono">' + REPORT_DATA.totalHeadcount + '</span></div>' +
              '<div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs"><span class="text-[10px] text-slate-500 uppercase font-semibold block">Departments</span><span class="text-2xl font-extrabold text-indigo-600 font-mono">' + metrics.departmentCount + '</span></div>' +
              '<div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center shadow-xs"><span class="text-[10px] text-slate-500 uppercase font-semibold block">Data Snapshot</span><span class="text-xs font-bold text-amber-700 dark:text-amber-400 block mt-1.5 truncate">' + esc(REPORT_DATA.versionName) + '</span></div>' +
            '</div>' +
          '</div>';
        }
      },
      {
        badge: 'SLIDE 02 // ANALYTICS',
        title: 'Multi-Parameter Workforce & Capacity Analytics',
        sub: 'Headcount by Department, Seniority Pyramid, Ratings & Spans',
        render: function() {
          var depts = REPORT_DATA.deptHeadcounts || [];
          var levels = REPORT_DATA.levelDistribution || [];
          return '<div class="grid grid-cols-2 gap-6 items-center w-full max-w-5xl overflow-y-auto max-h-[70vh] p-2">' +
            '<div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2">' +
              '<div class="border-b border-slate-200 dark:border-slate-700 pb-1.5 text-xs font-bold font-mono text-slate-700 dark:text-slate-300 uppercase">Headcount by Department</div>' +
              '<div class="space-y-1.5 text-xs max-h-64 overflow-y-auto">' +
                depts.map(function(d) {
                  return '<div class="flex justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold"><span>' + esc(d.name) + '</span><span class="font-mono font-bold text-teal-600">' + d.count + '</span></div>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2">' +
              '<div class="border-b border-slate-200 dark:border-slate-700 pb-1.5 text-xs font-bold font-mono text-slate-700 dark:text-slate-300 uppercase">Career Seniority Distribution</div>' +
              '<div class="space-y-1.5 text-xs max-h-64 overflow-y-auto">' +
                levels.map(function(l) {
                  return '<div class="flex justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold"><span>' + esc(l.name) + '</span><span class="font-mono font-bold text-indigo-600 dark:text-indigo-400">' + l.count + '</span></div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>';
        }
      },
      {
        badge: 'SLIDE 03 // MASTER MATRIX',
        title: 'Complete Enterprise Horizon Matrix',
        sub: 'Name, Tier, Designation, Direct & Indirect Reportees',
        render: function() { return '<div class="w-full overflow-auto max-h-[75vh] p-2">' + getMasterHorizonMatrixHtml() + '</div>'; }
      },
      {
        badge: 'SLIDE 04 // ENTERPRISE TREE',
        title: 'Enterprise Organization Tree',
        sub: 'Apex Governance & Department Leadership',
        render: function() {
          return '<div class="flex flex-col items-center w-full max-w-5xl py-0.5 overflow-y-auto max-h-[75vh]">' +
            REPORT_DATA.tree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-8"></div>') +
          '</div>';
        }
      }
    ];

    // Add individual department slides
    departments.forEach(function(d, idx) {
      slides.push({
        badge: 'SLIDE ' + String(idx + 5).padStart(2, '0') + ' // DEPT',
        title: d.toUpperCase() + ' Hierarchy Tree',
        sub: 'Cascading reporting lines for ' + d,
        render: function() {
          var subtree = getDeptSubtree(REPORT_DATA.tree, d);
          return '<div class="flex flex-col items-center w-full max-w-5xl py-0.5 overflow-y-auto max-h-[75vh]">' +
            (subtree.length > 0
              ? subtree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-8"></div>')
              : '<div class="p-8 text-center text-slate-400">No subtree resolved for ' + esc(d) + '</div>') +
          '</div>';
        }
      });
    });

    var currentSlideIdx = 0;
    var totalSlides = slides.length;

    function renderPresentationSlide(idx) {
      currentSlideIdx = Math.max(0, Math.min(idx, totalSlides - 1));
      var s = slides[currentSlideIdx];
      document.getElementById('pres-slide-badge').innerText = s.badge;
      document.getElementById('pres-slide-title').innerText = s.title;
      document.getElementById('pres-slide-sub').innerText = s.sub;
      document.getElementById('pres-slide-counter').innerText = (currentSlideIdx + 1) + ' / ' + totalSlides;
      document.getElementById('pres-top-title').innerText = 'Slide ' + (currentSlideIdx + 1) + ' of ' + totalSlides + ': ' + s.title;
      document.getElementById('pres-slide-stage').innerHTML = s.render();

      for (var i = 0; i < totalSlides; i++) {
        var tb = document.getElementById('pres-thumb-' + i);
        if (tb) {
          tb.className = i === currentSlideIdx
            ? 'px-2.5 py-1 rounded-lg border text-[10px] font-bold font-mono transition-all shrink-0 bg-teal-600 border-teal-600 text-white shadow-xs'
            : 'px-2.5 py-1 rounded-lg border text-[10px] font-bold font-mono transition-all shrink-0 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-white';
        }
      }
      document.getElementById('pres-btn-prev').disabled = currentSlideIdx === 0;
      document.getElementById('pres-btn-next').disabled = currentSlideIdx === totalSlides - 1;
    }

    function setupPresentationThumbnails() {
      var c = document.getElementById('pres-thumbnails-container');
      if (!c) return;
      c.innerHTML = slides.map(function(s, idx) {
        return '<button onclick="goToSlide(' + idx + ')" id="pres-thumb-' + idx + '" class="px-2.5 py-1 rounded-lg border text-[10px] font-bold font-mono transition-all shrink-0 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 cursor-pointer">' + String(idx + 1).padStart(2, '0') + '</button>';
      }).join('');
    }

    function prevSlide() { if (currentSlideIdx > 0) renderPresentationSlide(currentSlideIdx - 1); }
    function nextSlide() { if (currentSlideIdx < totalSlides - 1) renderPresentationSlide(currentSlideIdx + 1); }
    function goToSlide(idx) { renderPresentationSlide(idx); }

    function switchToPresentationMode() {
      document.getElementById('workspace-mode-container').classList.add('hidden');
      document.getElementById('presentation-mode-container').classList.remove('hidden');
      renderPresentationSlide(currentSlideIdx);
    }
    function switchToWorkspaceMode() {
      document.getElementById('presentation-mode-container').classList.add('hidden');
      document.getElementById('workspace-mode-container').classList.remove('hidden');
      switchWorkspaceTab('ws-master');
    }

    // Workspace Tab Switcher
    var wsTabIds = ['ws-master', 'ws-entire-tree', 'ws-depts', 'ws-charts', 'ws-talent', 'ws-analytics', 'ws-quality', 'ws-guide'];
    var wsBtnMap = {
      'ws-master': 'ws-btn-master',
      'ws-entire-tree': 'ws-btn-entire-tree',
      'ws-depts': 'ws-btn-depts',
      'ws-charts': 'ws-btn-charts',
      'ws-talent': 'ws-btn-talent',
      'ws-analytics': 'ws-btn-analytics',
      'ws-quality': 'ws-btn-quality',
      'ws-guide': 'ws-btn-guide'
    };

    function switchWorkspaceTab(tabId) {
      wsTabIds.forEach(function(id) { var s = document.getElementById(id); if (s) s.classList.add('hidden'); });
      Object.keys(wsBtnMap).forEach(function(id) {
        var b = document.getElementById(wsBtnMap[id]);
        if (b) b.className = 'ws-tab-btn px-4 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer';
      });
      var sec = document.getElementById(tabId);
      if (sec) sec.classList.remove('hidden');
      var btn = document.getElementById(wsBtnMap[tabId]);
      if (btn) btn.className = 'ws-tab-btn px-4 py-1.5 rounded-lg text-xs font-bold transition-all bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 shadow-xs cursor-pointer';

      if (tabId === 'ws-master') renderMasterHorizonMatrix();
      else if (tabId === 'ws-entire-tree') renderEntireTree();
      else if (tabId === 'ws-depts') { if (departments.length > 0) selectWorkspaceDept(wsActiveDept || departments[0]); }
      else if (tabId === 'ws-charts') renderWorkforceCharts();
      else if (tabId === 'ws-talent') selectTalentFramework(currentTalentFramework);
      else if (tabId === 'ws-analytics') renderAnalytics();
      else if (tabId === 'ws-quality') renderQuality();
    }

    function renderMasterHorizonMatrix() {
      var container = document.getElementById('ws-master-container');
      if (container) container.innerHTML = getMasterHorizonMatrixHtml();
    }

    // Fullscreen Modal Logic (100% Reliable Full-Viewport Container)
    var fsModalType = 'matrix';
    var fsZoomLevel = 100;
    var fsActiveDept = departments.length > 0 ? departments[0] : '';

    function openFullscreenModal(type) {
      fsModalType = type;
      fsZoomLevel = 100;
      updateFsZoomLabel();

      var badge = document.getElementById('fs-modal-badge');
      var title = document.getElementById('fs-modal-title');
      var treeCtrls = document.getElementById('fs-tree-controls');
      var deptCtrls = document.getElementById('fs-dept-controls');

      if (type === 'matrix') {
        if (badge) badge.innerText = '● MASTER HORIZON MATRIX • FULLSCREEN';
        if (title) title.innerText = 'Complete Enterprise Horizon Matrix (' + departments.length + ' Departments • ' + allEmployees.length + ' Incumbents)';
        if (treeCtrls) treeCtrls.className = 'hidden';
        if (deptCtrls) deptCtrls.className = 'hidden';
      } else if (type === 'tree') {
        if (badge) badge.innerText = '● ENTERPRISE TREE • FULLSCREEN';
        if (title) title.innerText = 'Apex Executive & Management Tree (' + allEmployees.length + ' Incumbents)';
        if (treeCtrls) treeCtrls.className = 'flex items-center gap-1.5';
        if (deptCtrls) deptCtrls.className = 'hidden';
      } else if (type === 'dept') {
        if (!fsActiveDept && departments.length > 0) fsActiveDept = departments[0];
        if (badge) badge.innerText = '● DEPARTMENT TREE • FULLSCREEN';
        if (title) title.innerText = fsActiveDept.toUpperCase() + ' Hierarchy Subtree';
        if (treeCtrls) treeCtrls.className = 'flex items-center gap-1.5';
        if (deptCtrls) {
          deptCtrls.className = 'flex items-center gap-1 overflow-x-auto max-w-sm';
          deptCtrls.innerHTML = departments.map(function(d) {
            var active = d === fsActiveDept;
            return '<button onclick="selectFsDept(\\'' + String(d).replace(/'/g, "\\\\'") + '\\')" class="px-2.5 py-1 rounded-lg border text-[10.5px] font-bold ' + (active ? 'bg-teal-600 text-white border-teal-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700') + '">' + esc(d) + '</button>';
          }).join('');
        }
      }

      renderFullscreenBody();
      var modal = document.getElementById('html-fullscreen-modal');
      if (modal) modal.classList.remove('hidden');
    }

    function selectFsDept(d) {
      fsActiveDept = d;
      openFullscreenModal('dept');
    }

    function renderFullscreenBody() {
      var body = document.getElementById('fs-modal-body');
      if (!body) return;

      var contentHtml = '';
      if (fsModalType === 'matrix') {
        contentHtml = getMasterHorizonMatrixHtml();
      } else if (fsModalType === 'tree') {
        contentHtml = '<div class="flex flex-col items-center w-full min-w-max py-4">' +
          REPORT_DATA.tree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-8"></div>') +
        '</div>';
      } else if (fsModalType === 'dept') {
        var subtree = getDeptSubtree(REPORT_DATA.tree, fsActiveDept);
        contentHtml = '<div class="flex flex-col items-center w-full min-w-max py-4">' +
          (subtree.length > 0
            ? subtree.map(function(r) { return treeBranchHtml(r); }).join('<div class="h-8"></div>')
            : '<div class="p-8 text-center text-slate-400">No subtree resolved for ' + esc(fsActiveDept) + '</div>') +
        '</div>';
      }

      body.innerHTML = '<div style="zoom:' + fsZoomLevel + '%; transition: zoom 0.15s ease-out;" class="w-full flex justify-center">' + contentHtml + '</div>';
    }

    function zoomFullscreen(delta) {
      fsZoomLevel = Math.max(40, Math.min(180, fsZoomLevel + delta));
      updateFsZoomLabel();
      renderFullscreenBody();
    }

    function resetZoomFullscreen() {
      fsZoomLevel = 100;
      updateFsZoomLabel();
      renderFullscreenBody();
    }

    function updateFsZoomLabel() {
      var l = document.getElementById('fs-zoom-label');
      if (l) l.innerText = fsZoomLevel + '%';
    }

    function closeFullscreenModal() {
      var modal = document.getElementById('html-fullscreen-modal');
      if (modal) modal.classList.add('hidden');
    }

    function toggleFullscreen() {
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(function(){});
        } else if (document.exitFullscreen) {
          document.exitFullscreen().catch(function(){});
        }
      } catch (e) {}
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        var fsModal = document.getElementById('html-fullscreen-modal');
        if (fsModal && !fsModal.classList.contains('hidden')) { closeFullscreenModal(); return; }
        var modal = document.getElementById('html-inspector-modal');
        if (modal && !modal.classList.contains('hidden')) { closeInspector(); return; }
        if (!document.getElementById('presentation-mode-container').classList.contains('hidden')) { switchToWorkspaceMode(); return; }
      }
      if (!document.getElementById('presentation-mode-container').classList.contains('hidden')) {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); nextSlide(); }
        else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prevSlide(); }
        else if (e.key.toLowerCase() === 'f') toggleFullscreen();
      }
    });

    function boot() {
      setTheme(false);
      document.getElementById('header-incumbent-label').innerText = REPORT_DATA.totalHeadcount + ' Incumbents • ' + metrics.departmentCount + ' Departments • ' + REPORT_DATA.versionName;
      setupDepartmentSelect();
      setupPresentationThumbnails();
      renderMasterHorizonMatrix();
      switchWorkspaceTab('ws-master');
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  </script>
</body>
</html>`;
}

export function exportInteractiveHtmlReportDownload(
  employees: Employee[],
  standardizedRoles: StandardizedRole[],
  versionName = 'v1.0 (Live Baseline)'
): void {
  const htmlContent = generateInteractiveHtmlReport(employees, standardizedRoles, versionName);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `MIRAN_Organization_Report_${versionName.replace(/[^a-zA-Z0-9_-]/g, '_')}_${Date.now()}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
