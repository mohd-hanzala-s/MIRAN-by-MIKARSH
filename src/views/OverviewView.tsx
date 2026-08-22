import React from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Users,
  Building2,
  Boxes,
  Cpu,
  Compass,
  Network,
  Award,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Activity as ActivityIcon,
  Layers,
  BarChart3,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useRef, useState } from 'react';
import { Upload, Trash2, RotateCcw } from 'lucide-react';
import { MiranBrandLockup, MiranLogo, MiranMark } from '../components/MiranLogo';
import { EmptyWorkspace } from '../components/EmptyWorkspace';
import { sendToNasaqStudio } from '../engine/nasaqHandshake';

export const OverviewView: React.FC = () => {
  const {
    employees,
    workstreams,
    skills,
    standardizedRoles,
    orgInsights,
    setActiveTab,
    openEvidenceDrawer,
    handleUploadWorkbook,
    clearProjectData,
    startFresh,
    isDarkMode,
    handleEditInNasaq
  } = useOrbit();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleDirectFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const buffer = evt.target?.result;
        if (buffer instanceof ArrayBuffer) {
          await handleUploadWorkbook(buffer, file.name);
          showToast(`✓ Successfully imported ${file.name}! All dashboard metrics updated.`);
        }
      } catch (err: any) {
        alert(`Failed to load Excel file: ${err?.message || err}`);
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleClearProject = () => {
    clearProjectData();
    showToast('✓ Project cleared. Ready to upload a new spreadsheet.');
  };

  // Metrics calculation
  const totalEmployees = employees.length;
  const departments = new Set(employees.map(e => e.department).filter(Boolean)).size;
  const criticalRolesCount = employees.filter(e => e.criticalRole === 'Yes').length;
  const successorsCount = employees.filter(e => e.successor && e.successor.trim() !== '' && !e.successor.toLowerCase().includes('not yet')).length;
  const successorCoveragePct = criticalRolesCount > 0 ? Math.round((successorsCount / criticalRolesCount) * 100) : 0;
  const totalActivities = workstreams.reduce((acc, ws) => acc + ws.activities.length, 0);

  // Dynamic Org Layers & Average Span
  const distinctLevels = employees.length > 0 ? new Set(employees.map(e => e.careerLevel).filter(Boolean)).size : 0;
  const managerCounts = new Map<string, number>();
  employees.forEach(e => {
    if (e.reportingManager && e.reportingManager.trim()) {
      managerCounts.set(e.reportingManager.trim(), (managerCounts.get(e.reportingManager.trim()) || 0) + 1);
    }
  });
  const avgSpan = managerCounts.size > 0
    ? (Array.from(managerCounts.values()).reduce((a, b) => a + b, 0) / managerCounts.size).toFixed(1)
    : '0.0';

  // Department distribution
  const deptCounts: Record<string, number> = {};
  employees.forEach(e => {
    const dept = e.department || 'General';
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });
  const deptChartData = Object.entries(deptCounts)
    .map(([dept, count]) => ({
      name: dept.length > 14 ? `${dept.slice(0, 12)}...` : dept,
      fullName: dept,
      count
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Career level distribution
  const levelCounts: Record<string, number> = {};
  employees.forEach(e => {
    const shortLevel = e.careerLevel ? e.careerLevel.split('–')[0].trim() : 'Unknown';
    levelCounts[shortLevel] = (levelCounts[shortLevel] || 0) + 1;
  });
  const levelChartData = Object.entries(levelCounts).map(([level, count]) => ({ level, count }));

  // Dynamic Experience & Tenure Distribution
  const tenureCounts = { '< 1 Year': 0, '1-3 Yrs': 0, '3-5 Yrs': 0, '5-8 Yrs': 0, '8+ Yrs': 0 };
  employees.forEach(e => {
    const rawVal = e.totalExperience || e.experienceIris;
    if (!rawVal) return;
    const raw = parseFloat(String(rawVal).replace(/[^0-9.]/g, ''));
    if (isNaN(raw)) return;
    if (raw < 1) tenureCounts['< 1 Year']++;
    else if (raw < 3) tenureCounts['1-3 Yrs']++;
    else if (raw < 5) tenureCounts['3-5 Yrs']++;
    else if (raw < 8) tenureCounts['5-8 Yrs']++;
    else tenureCounts['8+ Yrs']++;
  });
  const tenureChartData = [
    { band: '< 1 Year', count: tenureCounts['< 1 Year'], fill: '#06B6D4' },
    { band: '1-3 Yrs', count: tenureCounts['1-3 Yrs'], fill: '#0EA5E9' },
    { band: '3-5 Yrs', count: tenureCounts['3-5 Yrs'], fill: '#3B82F6' },
    { band: '5-8 Yrs', count: tenureCounts['5-8 Yrs'], fill: '#6366F1' },
    { band: '8+ Yrs', count: tenureCounts['8+ Yrs'], fill: '#4F46E5' }
  ];

  // Dynamic Performance Rating Distribution
  const perfCounts = { top: 0, high: 0, solid: 0, dev: 0 };
  employees.forEach(e => {
    if (!e.perfRating) return;
    const r = parseFloat(String(e.perfRating));
    if (isNaN(r)) return;
    if (r >= 5) perfCounts.top++;
    else if (r >= 4) perfCounts.high++;
    else if (r >= 3) perfCounts.solid++;
    else perfCounts.dev++;
  });
  const perfChartData = [
    { rating: '5.0 Top', count: perfCounts.top, fill: '#10B981' },
    { rating: '4.0-4.9', count: perfCounts.high, fill: '#34D399' },
    { rating: '3.0-3.9', count: perfCounts.solid, fill: '#38BDF8' },
    { rating: '< 3.0 Dev', count: perfCounts.dev, fill: '#F59E0B' }
  ];

  // Dynamic Gender Ratio
  let maleCount = 0;
  let femaleCount = 0;
  employees.forEach(e => {
    const g = (e.gender || '').toLowerCase().trim();
    if (g.startsWith('f')) femaleCount++;
    else if (g.startsWith('m')) maleCount++;
  });
  const totalGender = maleCount + femaleCount;
  const malePct = totalGender > 0 ? Math.round((maleCount / totalGender) * 100) : 0;
  const femalePct = totalGender > 0 ? 100 - malePct : 0;
  const genderChartData = [
    { name: 'Male', value: maleCount, fill: '#3B82F6' },
    { name: 'Female', value: femaleCount, fill: '#EC4899' }
  ];

  // Dynamic Succession Bench Depth
  const readyNowCount = employees.filter(e => e.readyForPromotion === 'Yes').length;
  const hipoCount = employees.filter(e => e.fastTracker === 'Yes' || (e.potentialRating === 'High')).length;
  const keyTalentCount = employees.filter(e => e.criticalRole === 'Yes').length;
  const pipelineCount = employees.filter(e => e.successor && e.successor.trim() !== '').length;
  const successionChartData = [
    { category: 'Ready Now', count: readyNowCount, fill: '#10B981' },
    { category: '1-2 Yrs', count: pipelineCount, fill: '#6366F1' },
    { category: 'HiPo Pool', count: hipoCount, fill: '#8B5CF6' },
    { category: 'Key Talent', count: keyTalentCount, fill: '#3B82F6' }
  ];


  const pipelineStages = [
    {
      id: 'workforce',
      title: '01. Workforce Baseline',
      subtitle: 'Employee census & attributes',
      count: `${totalEmployees} Employees`,
      status: 'Verified',
      icon: Users,
      color: 'from-blue-600 to-indigo-600',
      action: 'workforce'
    },
    {
      id: 'work-universe',
      title: '02. Work Universe',
      subtitle: 'Activity breakdown & tasks',
      count: `${totalActivities} Activities`,
      status: 'Mapped',
      icon: Compass,
      color: 'from-indigo-600 to-purple-600',
      action: 'work-universe'
    },
    {
      id: 'skills',
      title: '03. Skills & Capabilities',
      subtitle: 'Taxonomy & proficiency',
      count: `${skills.length} Capabilities`,
      status: 'Normalized',
      icon: Cpu,
      color: 'from-purple-600 to-pink-600',
      action: 'skills'
    },
    {
      id: 'roles',
      title: '04. Role Architecture',
      subtitle: 'Accountabilities & rights',
      count: `${standardizedRoles.length} Standard Roles`,
      status: 'Standardized',
      icon: Boxes,
      color: 'from-pink-600 to-rose-600',
      action: 'roles'
    },
    {
      id: 'org-design',
      title: '05. Target Org Design',
      subtitle: 'Structure, squads & spans',
      count: '4 Target Squads',
      status: 'Simulated',
      icon: Network,
      color: 'from-blue-600 to-teal-600',
      action: 'org-design'
    },
    {
      id: 'learning',
      title: '06. Capability Roadmap',
      subtitle: 'Learning & gap closure',
      count: '5 Key Curricula',
      status: 'Structured',
      icon: Award,
      color: 'from-teal-600 to-emerald-600',
      action: 'learning'
    }
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* 1. MIRAN Executive Banner */}
      <div className="p-6 lg:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <MiranBrandLockup height={64} theme={isDarkMode ? 'white' : 'dark'} />
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
            Make organizational complexity visible, understandable, and actionable. Connect people, work, roles, capabilities, organization structures, and talent into one unified intelligence model.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* Hidden Direct File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleDirectFileUpload}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] hover:bg-[#0D9488] disabled:opacity-50 text-white shadow-md shadow-teal-700/20 transition-all flex items-center gap-2 cursor-pointer"
            title="Upload any Excel census spreadsheet (.xlsx, .xls, .csv)"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? 'Mapping workforce...' : 'Import Census (Excel)'}</span>
          </button>

          {/* Edit in NASAQ Handshake */}
          <button
            onClick={handleEditInNasaq}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/20 transition-all flex items-center gap-2 cursor-pointer"
            title="Edit in NASAQ Org Architecture Studio"
          >
            <span>Edit in NASAQ Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setActiveTab('org-design')}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0B132B] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Org Structure Viewer</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-400 dark:text-teal-600" />
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-lg flex items-center justify-between animate-in fade-in duration-200">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-white/80 hover:text-white text-sm font-bold">×</button>
        </div>
      )}

      {totalEmployees === 0 ? (
        <EmptyWorkspace showHeader={false} />
      ) : (
        <>
      {/* 2. Executive Board-Ready KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Total Workforce</span>
          <span className="text-2xl font-black text-[#0B132B] dark:text-white font-mono">{totalEmployees}</span>
          <span className="text-[10.5px] text-[#0F766E] font-medium block mt-1">100% Census Baseline</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Practices</span>
          <span className="text-2xl font-black text-[#0F766E] font-mono">{departments}</span>
          <span className="text-[10.5px] text-slate-500 block mt-1">Functional Scope</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Org Layers</span>
          <span className="text-2xl font-black text-[#2563EB] font-mono">{distinctLevels}</span>
          <span className="text-[10.5px] text-slate-500 block mt-1">L1 – L10 Depth</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Average Span</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{avgSpan}</span>
          <span className="text-[10.5px] text-emerald-600 font-medium block mt-1">Span of Control</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Critical Roles</span>
          <span className="text-2xl font-black text-rose-600 font-mono">{criticalRolesCount}</span>
          <span className="text-[10.5px] text-rose-500 block mt-1">Key Dependencies</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Bench Coverage</span>
          <span className="text-2xl font-black text-emerald-600 font-mono">{successorCoveragePct}%</span>
          <span className="text-[10.5px] text-emerald-600 block mt-1">{successorsCount} Successors</span>
        </div>
      </div>

      {/* 3. Connected System Architecture Pipeline */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0F766E]" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Connected System Architecture — People → Work → Roles → Capabilities → Structure → Talent
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Click any connected node to explore that layer of the workforce model.
            </p>
          </div>
          <span className="text-[10px] font-mono text-teal-800 bg-teal-50 dark:bg-teal-950 dark:text-teal-300 px-2.5 py-1 rounded-full border border-teal-200 dark:border-teal-800 font-semibold self-start sm:self-auto">
            ● Connected Model Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {pipelineStages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.id}
                onClick={() => setActiveTab(stage.action)}
                className="p-4 rounded-xl bg-slate-50/70 hover:bg-slate-100/90 border border-slate-200/80 hover:border-blue-300 transition-all cursor-pointer group flex flex-col justify-between space-y-3 shadow-2xs hover:shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xs">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 group-hover:text-blue-600 transition-colors">
                      {stage.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                      {stage.subtitle}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-bold text-blue-700">
                    {stage.count}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Strategic Consulting Insights Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Evidence-Based Strategic Findings & Recommendations
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {orgInsights.length} Evidence Findings Detected
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orgInsights.slice(0, 3).map(insight => (
            <div
              key={insight.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                      insight.status === 'Open'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {insight.status} Priority
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{insight.category}</span>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{insight.category}</h3>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{insight.observation}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                  <strong className="text-blue-700 block">Empirical Evidence:</strong>
                  <p className="text-slate-600 leading-relaxed">{insight.evidence}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 font-medium">
                  {insight.affectedEmployees?.length || 0} Staff Affected
                </span>
                <button
                  onClick={() => {
                    const affected = insight.affectedEmployees || [];
                    const matchedEmps = employees.filter(e =>
                      affected.includes(e.name) || affected.includes(e.id)
                    );
                    openEvidenceDrawer({
                      title: `Strategic Finding: ${insight.category}`,
                      category: insight.category,
                      observation: insight.observation,
                      evidence: insight.evidence,
                      implication: insight.implication,
                      recommendation: insight.recommendation,
                      affectedEmployees: matchedEmps.length > 0 ? matchedEmps : employees.slice(0, 3)
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <span>Inspect Evidence</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Comprehensive Workforce Intelligence & Distribution Charts */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Multi-Dimensional Workforce Analytics & Demographic Parameters</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Empirical distributions across department scale, career tiers, experience tenure, performance ratings, and diversity.
            </p>
          </div>
          <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full">
            6 Core Statistical Models
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Chart 1: Headcount by Department */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-900">Headcount by Department</span>
              <span className="text-[10px] font-mono text-slate-500">{departments} Departments</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={9}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }}
                  />
                  <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Headcount by Career Level */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-900">Composition by Career Level</span>
              <span className="text-[10px] font-mono text-slate-500">L1 to L8 Tiers</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={levelChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis dataKey="level" stroke="#94a3b8" fontSize={9} />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }}
                  />
                  <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Experience & Tenure Distribution */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Experience & Tenure Bands</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Years in Industry</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={tenureChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <XAxis dataKey="band" stroke="#94a3b8" fontSize={9} />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }} />
                  <Bar dataKey="count" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Performance Ratings Curve */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Performance Rating Curve</span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold">
                {totalEmployees > 0 ? `${Math.round(((perfCounts.top + perfCounts.high) / totalEmployees) * 100)}% High Tier` : '0%'}
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={perfChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <XAxis dataKey="rating" stroke="#94a3b8" fontSize={9} />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }} />
                  <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Gender & Demographic Ratio */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Workforce Gender Distribution</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{totalEmployees} Headcount</span>
            </div>
            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    <Cell fill="#3B82F6" />
                    <Cell fill="#EC4899" />
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 text-[10.5px] text-slate-600 dark:text-slate-300 font-semibold border-t border-slate-100 dark:border-slate-800 pt-1.5">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Male: {maleCount} ({malePct}%)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Female: {femaleCount} ({femalePct}%)</span>
            </div>
          </div>

          {/* Chart 6: Succession & Talent Bench Strength */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">Succession Pipeline Depth</span>
              <span className="text-[10px] font-mono text-purple-600 font-bold">{readyNowCount + pipelineCount} Assessed</span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={successionChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={9} />
                  <YAxis stroke="#94a3b8" fontSize={9} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', color: '#0f172a' }} />
                  <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

