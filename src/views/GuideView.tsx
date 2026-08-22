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
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
  HelpCircle,
  FileSpreadsheet,
  Download,
  Search,
  MousePointer,
  RotateCcw,
  PlusCircle,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  Layers,
  FileText,
  Upload,
  Check
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface ScreenGuide {
  id: string;
  tabId: string;
  number: string;
  title: string;
  category: string;
  icon: React.ElementType;
  plainEnglishSummary: string;
  whyItMatters: string;
  stepByStep: string[];
  keyFeatures: string[];
  proTips: string[];
  badgeColor: string;
}

export const GuideView: React.FC = () => {
  const { setActiveTab } = useOrbit();
  const [selectedScreenId, setSelectedScreenId] = useState<string>('overview');
  const [activeSection, setActiveSection] = useState<'quickstart' | 'modules' | 'recipes' | 'faq'>('quickstart');
  const [copiedTemplate, setCopiedTemplate] = useState<boolean>(false);

  // Generate and download a starter Excel workbook template for beginners
  const downloadSampleTemplate = () => {
    const headers = [
      'Employee ID', 'Name', 'Designation', 'Department', 'Reporting Manager',
      'Career Level', 'Business Line', 'Product', 'Location', 'Skills', 'Annual KRAs'
    ];

    const sampleRows = [
      {
        'Employee ID': 'EMP001',
        'Name': 'Jane Doe',
        'Designation': 'Chief Executive Officer',
        'Department': 'Executive Office',
        'Reporting Manager': '',
        'Career Level': 'L10',
        'Business Line': 'Enterprise',
        'Product': 'Enterprise Suite',
        'Location': 'Global HQ',
        'Skills': 'Strategic Planning, Capital Allocation, Governance, Executive Leadership',
        'Annual KRAs': 'Deliver 25% ARR growth and enterprise market expansion'
      },
      {
        'Employee ID': 'EMP002',
        'Name': 'Alex Smith',
        'Designation': 'VP Operations & Practice Head',
        'Department': 'Executive Leadership',
        'Reporting Manager': 'Jane Doe',
        'Career Level': 'L9',
        'Business Line': 'Enterprise',
        'Product': 'Enterprise Suite',
        'Location': 'Global HQ',
        'Skills': 'Operations, Cross-functional Leadership, P&L Management',
        'Annual KRAs': 'Operational excellence and cross-department delivery'
      },
      {
        'Employee ID': 'EMP003',
        'Name': 'Morgan Taylor',
        'Designation': 'Head of Engineering & Tech',
        'Department': 'Technology',
        'Reporting Manager': 'Alex Smith',
        'Career Level': 'L7',
        'Business Line': 'Core Delivery',
        'Product': 'Cloud Platform',
        'Location': 'Tech Center',
        'Skills': 'Cloud Architecture, System Design, Scalability, Engineering Leadership',
        'Annual KRAs': 'Tech platform stability, release timelines and architecture'
      },
      {
        'Employee ID': 'EMP004',
        'Name': 'Jordan Lee',
        'Designation': 'Head of Consulting & Solutions',
        'Department': 'Consulting',
        'Reporting Manager': 'Alex Smith',
        'Career Level': 'L7',
        'Business Line': 'Core Delivery',
        'Product': 'Advisory Services',
        'Location': 'Tech Center',
        'Skills': 'Solution Architecture, Client Management, Regulatory Standards',
        'Annual KRAs': 'Client delivery success rate and solution architecture standards'
      },
      {
        'Employee ID': 'EMP005',
        'Name': 'Chris Evans',
        'Designation': 'Lead Software Engineer',
        'Department': 'Technology',
        'Reporting Manager': 'Morgan Taylor',
        'Career Level': 'L5',
        'Business Line': 'Core Delivery',
        'Product': 'Cloud Platform',
        'Location': 'Tech Center',
        'Skills': 'React, TypeScript, Node.js, Microservices',
        'Annual KRAs': 'Frontend performance and component library reliability'
      },
      {
        'Employee ID': 'EMP006',
        'Name': 'Sam Rivera',
        'Designation': 'Senior Software Engineer',
        'Department': 'Technology',
        'Reporting Manager': 'Chris Evans',
        'Career Level': 'L4',
        'Business Line': 'Suptech',
        'Product': 'iFile',
        'Location': 'Navi Mumbai',
        'Skills': 'React, Tailwind, State Management',
        'Annual KRAs': 'Feature development and UI sprint commitments'
      }
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(sampleRows);
    XLSX.utils.book_append_sheet(wb, ws, 'Census Template');
    XLSX.writeFile(wb, 'MIRAN_Starter_Census_Template.xlsx');

    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 3000);
  };

  const screens: ScreenGuide[] = [
    {
      id: 'overview',
      tabId: 'overview',
      number: '01',
      title: 'Executive Overview',
      category: 'Analytics Cockpit',
      icon: LayoutDashboard,
      plainEnglishSummary: 'Your main bird’s-eye view dashboard. It shows total company headcount, department breakdown percentages, seniority tiers, and high-level workforce health.',
      whyItMatters: 'Executives need quick answers in seconds: How big is the team? Where is most of our budget? Are we too top-heavy with managers?',
      stepByStep: [
        'Look at the top KPI numbers for total headcount, active departments, and audited roles.',
        'Hover over the bar charts to see exactly how many people work in each department.',
        'Use the top Filter Bar to narrow down by a specific department or career level (L1–L10).',
        'Click "Open Org Editor" to jump straight into modifying reporting hierarchies.'
      ],
      keyFeatures: [
        'Total Headcount KPI card with audited census count',
        'Department distribution breakdown with visual bars',
        'Career Seniority Pyramid (from L1 Trainees to L10 Executive Apex)',
        'Direct vs Indirect management span metrics'
      ],
      proTips: [
        'Click the Theme toggle in the top right to switch between Dark and Light mode for executive presentations.',
        'Use the "Start Fresh" button whenever you want to test a completely new spreadsheet.'
      ],
      badgeColor: 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20'
    },
    {
      id: 'workforce',
      tabId: 'workforce',
      number: '02',
      title: 'Workforce Census',
      category: 'People Directory',
      icon: Users,
      plainEnglishSummary: 'The searchable master phonebook of your entire company. Every employee’s name, title, manager, department, level, and skills are listed here in an easy spreadsheet-style grid.',
      whyItMatters: 'Clean, transparent records prevent ghost roles, clarify reporting lines, and give managers instant access to incumbent skill profiles.',
      stepByStep: [
        'Use the instant search bar at the top to type any person’s name, designation, or skill.',
        'Click on any employee card to open the Employee Detail Drawer on the right.',
        'Inspect their reporting manager, direct reports count, career level, and performance rating.',
        'Filter by Department (e.g. Technology, Sales) to see only that team.'
      ],
      keyFeatures: [
        'Interactive employee cards with direct manager links',
        'Direct Report Count badges (showing who manages teams)',
        'Filter by Seniority Level, Technical domain, and Business Line',
        '1-click export to Excel spreadsheet'
      ],
      proTips: [
        'Clicking on a manager’s name inside an employee drawer instantly searches for that manager!',
        'Check the "Span of Control" indicator to spot managers with more than 15 direct reports.'
      ],
      badgeColor: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20'
    },
    {
      id: 'work-universe',
      tabId: 'work-universe',
      number: '03',
      title: 'Work Universe',
      category: 'Activity Decomposition',
      icon: Compass,
      plainEnglishSummary: 'Breaks down the company’s work into actual workstreams and daily activities (e.g. Architecture, Code Review, Client Filing, Product Design).',
      whyItMatters: 'Job titles can be misleading. Work Universe shows what tasks people actually spend their hours on each week.',
      stepByStep: [
        'Select a workstream (e.g., Core Platform Engineering, Compliance Certification).',
        'See all activities under that workstream, their frequency (Daily, Weekly), and time spent percentage.',
        'Inspect whether the activity is Strategic, Core, Enabling, or an Automation Candidate.'
      ],
      keyFeatures: [
        'Activity criticality and complexity scoring',
        'Time allocation percentages across teams',
        'Flagging for duplicate or automation-ready tasks'
      ],
      proTips: [
        'Look for activities marked "Automation Candidate" to find quick AI/automation ROI wins!'
      ],
      badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      id: 'focus-group',
      tabId: 'focus-group',
      number: '04',
      title: 'Capture Work (Focus Groups)',
      category: 'Work Discovery',
      icon: Mic,
      plainEnglishSummary: 'A structured workspace for running team interviews and discovery workshops. Record what tasks a team performs, who is involved, and what tools they use.',
      whyItMatters: 'Top-down job descriptions are often outdated. Focus groups capture the real ground truth directly from engineers and consultants.',
      stepByStep: [
        'Click "New Focus Group Session" to create an interview log.',
        'Pick the department and facilitator, then add participants.',
        'Log captured activities, decision authorities, and pain points.',
        'Save the session to automatically feed the Work Universe!'
      ],
      keyFeatures: [
        'Structured interview logging forms',
        'Participant mapping and time-tracking',
        'Seamless integration into normalized workstreams'
      ],
      proTips: [
        'Run 45-minute focus groups per squad to keep data fresh every quarter.'
      ],
      badgeColor: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20'
    },
    {
      id: 'skills',
      tabId: 'skills',
      number: '05',
      title: 'Skills & Capabilities',
      category: 'Taxonomy & AI Normalization',
      icon: Cpu,
      plainEnglishSummary: 'Cleans up messy resume skills! Translates variations like "ReactJS", "react.js", and "React JS" into standardized corporate capabilities.',
      whyItMatters: 'In large spreadsheets, skills are messy and inconsistent. Normalizing them makes it possible to search and compare talent accurately.',
      stepByStep: [
        'View the list of unnormalized raw skills extracted from employee sheets.',
        'Review the AI-suggested standardized capability match.',
        'Click "Accept" to standardize or "Edit" to type your own preferred standard name.',
        'See capability heatmaps across all departments.'
      ],
      keyFeatures: [
        'Automated AI skill clustering and confidence scoring',
        '1-click Accept / Reject normalization mappings',
        'Department capability density matrix'
      ],
      proTips: [
        'Accepted skills automatically update across all employee profile drawers!'
      ],
      badgeColor: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20'
    },
    {
      id: 'roles',
      tabId: 'roles',
      number: '06',
      title: 'Role Architecture',
      category: 'Job Framework',
      icon: Boxes,
      plainEnglishSummary: 'Standardizes hundreds of random job titles into a clean framework of 18 official benchmark roles (e.g. Lead Software Engineer, Solution Architect, QA Specialist).',
      whyItMatters: 'Fixes title inflation and confusion. Ensures fair career leveling, equal compensation bands, and clear promotion paths.',
      stepByStep: [
        'Browse role clusters (Engineering, Quality Assurance, Sales, Consulting).',
        'Click any standardized role to inspect its benchmark career levels (L1–L10), required skills, and KRAs.',
        'See which incumbents in your company match each role archetype.'
      ],
      keyFeatures: [
        '18 Standardized Corporate Role Archetypes',
        'Career progression ladders with required competency matrices',
        'Incumbent alignment and title rationalization'
      ],
      proTips: [
        'Use Role Architecture during annual performance appraisals to map promotions accurately.'
      ],
      badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
    },
    {
      id: 'org-design',
      tabId: 'org-design',
      number: '07',
      title: 'Org Structure Viewer',
      category: 'Leadership Cascades & NASAQ Handshake',
      icon: Network,
      plainEnglishSummary: 'Shows the official executive leadership cascades for all 8 departments (Tech, XBRL, QA, Support, Sales, Marketing, Design, Content) with bottleneck audits and 1-Click Handshake to NASAQ Studio.',
      whyItMatters: 'Quickly verify who reports to who across all teams, spot leadership bottlenecks, and send active structures to NASAQ Studio for deep 2D visual editing in 1 click.',
      stepByStep: [
        'Switch between Department Cascades using the department tabs.',
        'Inspect leadership reporting lines down to individual squads.',
        'Check the "Bottleneck Audit" panel for managers with large spans of control.',
        'Click "Edit in NASAQ Studio" in the top bar to launch NASAQ with the active workforce structure!'
      ],
      keyFeatures: [
        '8 Complete Department Leadership Trees',
        'Named Leadership mapping (CEO, Business Head, Practice Leads)',
        'Span of Control bottleneck diagnostic alerts',
        '1-Click Handshake to NASAQ Design Studio'
      ],
      proTips: [
        'Click "Edit in NASAQ" in the top header to edit your org structure with full 120 FPS design tools!'
      ],
      badgeColor: 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20'
    },
    {
      id: 'talent',
      tabId: 'talent',
      number: '08',
      title: 'Talent & Succession (9-Box)',
      category: 'Strategic Matrix',
      icon: Award,
      plainEnglishSummary: 'A classic 9-Box grid plotting Performance vs Potential. Instantly identify your "Star Performers", "Core Contributors", and "Flight Risks".',
      whyItMatters: 'Helps HR and leadership make retention and promotion decisions backed by data rather than gut feelings.',
      stepByStep: [
        'Inspect the 3x3 matrix (High/Med/Low Performance vs High/Med/Low Potential).',
        'Click on any box (e.g. "Future Leaders" or "High Performers") to see all matching staff.',
        'Review succession candidate nominations for critical leadership roles.',
        'Click an employee card to open their promotion readiness assessment.'
      ],
      keyFeatures: [
        'Interactive 9-Box Strategic Grid',
        'Succession Risk Matrix & Critical Role flags',
        'Promotion Readiness tracking'
      ],
      proTips: [
        'Pay special attention to the top-right box ("Star Performers")—these are your key retention priorities!'
      ],
      badgeColor: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20'
    },
    {
      id: 'learning',
      tabId: 'learning',
      number: '09',
      title: 'Learning Pathways',
      category: 'Talent Upskilling',
      icon: GraduationCap,
      plainEnglishSummary: 'Curated learning paths designed to bridge skill gaps between an employee’s current level and their target next promotion role.',
      whyItMatters: 'Shows employees exactly what training courses and capabilities they need to learn to earn their next promotion.',
      stepByStep: [
        'Select a role pathway (e.g., Software Engineer to Solution Architect).',
        'Review the mandatory and elective curriculum modules.',
        'Inspect employee completion percentages and certified skills.'
      ],
      keyFeatures: [
        'Role transition roadmaps with estimated completion timelines',
        'Skill gap closure analytics',
        'Course catalog mapped directly to corporate role architecture'
      ],
      proTips: [
        'Assign curriculum modules to employees with "High Potential" on the 9-Box grid.'
      ],
      badgeColor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
    },
    {
      id: 'executive-story',
      tabId: 'executive-story',
      number: '10',
      title: 'Executive Story Deck',
      category: 'Boardroom Presentation',
      icon: Presentation,
      plainEnglishSummary: 'A built-in presentation slide deck ready for the Boardroom or Town Hall. Full 16:9 widescreen slides summarizing the entire workforce strategy.',
      whyItMatters: 'Saves you 20+ hours of building slides in PowerPoint. Everything in MIRAN turns into presentation-ready slides with one click.',
      stepByStep: [
        'Click "Launch Presentation" or "Present Deck" to go full-screen.',
        'Use the Left/Right arrow keys to navigate slides.',
        'Click "Export PPTX" to download the real Microsoft PowerPoint file to your computer!'
      ],
      keyFeatures: [
        '16:9 Widescreen slide deck with live chart graphics',
        'Enterprise Tree & Department Cascade slides',
        'Instant `.pptx` PowerPoint file generator'
      ],
      proTips: [
        'You can edit the downloaded `.pptx` file directly in Microsoft PowerPoint or Google Slides!'
      ],
      badgeColor: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20'
    },
    {
      id: 'data-updates',
      tabId: 'data-updates',
      number: '11',
      title: 'Data & Updates',
      category: 'Governance & Audits',
      icon: Database,
      plainEnglishSummary: 'Manage workbook upload versions, compare changes between spreadsheets, and run automated data quality audits.',
      whyItMatters: 'Tells you exactly what changed between last month’s payroll sheet and today’s (e.g. 5 promotions, 2 manager changes, 3 new hires).',
      stepByStep: [
        'Upload a new spreadsheet to create a new dataset version.',
        'Compare the new version against baseline to see change diffs.',
        'Review the Data Quality Audit score for missing fields or broken reporting lines.'
      ],
      keyFeatures: [
        'Dataset version diffing and history log',
        'Automated data validation and anomaly alerts',
        'Air-Gapped Local privacy verification'
      ],
      proTips: [
        'Always check the Data Quality score after importing a new sheet to fix missing manager names.'
      ],
      badgeColor: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/20'
    }
  ];

  const currentScreen = screens.find(s => s.id === selectedScreenId) || screens[0];

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 text-slate-800 dark:text-slate-100">
      {/* 1. Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#111c3d] to-[#0D9488] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 font-mono text-[10.5px] uppercase tracking-wider font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Official User Manual &amp; Practical Guide</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white font-sans">
            How to Use MIRAN by MIKARSH
          </h1>

          <p className="text-sm text-slate-200 leading-relaxed">
            Welcome! Whether you are an HR Leader, Organization Architect, or a newcomer exploring your first company census, this step-by-step guide explains everything in simple plain English.
          </p>

          {/* Quick Action Buttons in Banner */}
          <div className="flex items-center gap-3 pt-2 flex-wrap">
            <button
              onClick={downloadSampleTemplate}
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-900 text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              {copiedTemplate ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{copiedTemplate ? 'Template Downloaded!' : 'Download Sample Excel Template (.xlsx)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Top Section Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs font-bold">
        <button
          onClick={() => setActiveSection('quickstart')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSection === 'quickstart'
              ? 'bg-[#0D9488] text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800'
          }`}
        >
          🚀 1. Quick Start for Beginners (3 Minutes)
        </button>

        <button
          onClick={() => setActiveSection('modules')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSection === 'modules'
              ? 'bg-[#0D9488] text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800'
          }`}
        >
          📚 2. All 12 Modules Explained
        </button>

        <button
          onClick={() => setActiveSection('recipes')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSection === 'recipes'
              ? 'bg-[#0D9488] text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800'
          }`}
        >
          💡 3. Common Tasks &amp; Recipes
        </button>

        <button
          onClick={() => setActiveSection('faq')}
          className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${
            activeSection === 'faq'
              ? 'bg-[#0D9488] text-white shadow-md'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800'
          }`}
        >
          ❓ 4. Beginner FAQ
        </button>
      </div>

      {/* SECTION 1: QUICK START */}
      {activeSection === 'quickstart' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Get Started from Scratch in 3 Easy Steps
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              You don’t need any technical skills or database knowledge to use MIRAN. Just follow these steps:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-mono font-black text-lg">
                  1
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Prepare Your Spreadsheet</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Open Microsoft Excel or Google Sheets. All you need are basic columns like <strong>Name</strong>, <strong>Designation</strong>, <strong>Department</strong>, and <strong>Reporting Manager</strong>.
                </p>
              </div>
              <button
                onClick={downloadSampleTemplate}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-teal-700 dark:text-teal-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Get Starter Template (.xlsx)</span>
              </button>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-mono font-black text-lg">
                  2
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Import Into MIRAN</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Click <strong>Import Census</strong> in the top header (or drag &amp; drop your file onto the Org Studio canvas). MIRAN automatically maps columns and links reporting hierarchies!
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-[11px] text-blue-800 dark:text-blue-300 font-mono">
                ✓ 100% Local: Data never leaves your PC
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono font-black text-lg">
                  3
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Restructure &amp; Export</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Navigate to <strong>Org Editor &amp; Studio</strong> to drag and drop people into new teams, inspect span of control bottlenecks, and export a ready PowerPoint presentation.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('org-studio')}
                className="w-full py-2.5 px-3 rounded-xl bg-[#0F766E] hover:bg-[#0D9488] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
              >
                <span>Open Org Editor Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: MODULES EXPLAINED */}
      {activeSection === 'modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-200">
          {/* Left Column: Screen Selector */}
          <div className="lg:col-span-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
              Select an Intelligence Module
            </div>
            <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1">
              {screens.map(s => {
                const Icon = s.icon;
                const isSel = s.id === selectedScreenId;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedScreenId(s.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all cursor-pointer ${
                      isSel
                        ? 'bg-[#0F766E] text-white font-bold shadow-md shadow-teal-900/30'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isSel ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-[#0F766E] dark:text-teal-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{s.title}</div>
                        <div className={`text-[10px] truncate ${isSel ? 'text-teal-100' : 'text-slate-400'}`}>
                          {s.category}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] opacity-60 font-bold ml-2 shrink-0">{s.number}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Screen Guide */}
          <div className="lg:col-span-8 p-6 lg:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            {/* Title & Jump Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                  {React.createElement(currentScreen.icon, { className: 'w-6 h-6' })}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                      Module {currentScreen.number}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-xs text-slate-500 font-medium">{currentScreen.category}</span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">{currentScreen.title}</h2>
                </div>
              </div>

              <button
                onClick={() => setActiveTab(currentScreen.tabId)}
                className="px-4 py-2.5 rounded-xl bg-[#0B132B] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 shadow-xs"
              >
                <span>Go to {currentScreen.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-teal-400 dark:text-teal-600" />
              </button>
            </div>

            {/* Plain English Summary */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 block">
                What This Does (In Plain English)
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {currentScreen.plainEnglishSummary}
              </p>
            </div>

            {/* Why It Matters */}
            <div className="space-y-2">
              <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                Why It Matters to Your Business
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {currentScreen.whyItMatters}
              </p>
            </div>

            {/* How to Use It Step-by-Step */}
            <div className="space-y-3 pt-2">
              <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                How to Use It (Step-by-Step)
              </h3>
              <div className="space-y-2">
                {currentScreen.stepByStep.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
                    <div className="w-5 h-5 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-800 dark:text-teal-200 text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <span className="leading-relaxed">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pro Tips */}
            <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/60 space-y-2">
              <div className="flex items-center gap-1.5 text-teal-900 dark:text-teal-200 font-bold text-xs">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>Pro Tip</span>
              </div>
              <ul className="space-y-1 text-xs text-teal-800 dark:text-teal-300 list-disc list-inside">
                {currentScreen.proTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: COMMON RECIPES */}
      {activeSection === 'recipes' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Common Tasks &amp; Solutions
            </h2>
            <p className="text-xs text-slate-500">
              Quick recipes for the most frequent organizational design tasks:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Recipe 1 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Recipe 01
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                "I want to restructure my engineering team and reassign managers"
              </h3>
              <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
                <li>Go to <strong>Org Editor &amp; Studio</strong> in the left sidebar.</li>
                <li>Find the employee or squad you wish to move on the 2D canvas.</li>
                <li>Click and drag their card directly on top of the new manager’s card.</li>
                <li>The hierarchy line reconnects instantly, and changes are autosaved!</li>
              </ol>
            </div>

            {/* Recipe 2 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Recipe 02
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                "I need to prepare slides for an upcoming Board meeting"
              </h3>
              <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
                <li>Go to <strong>Executive Story Deck</strong> in the sidebar.</li>
                <li>Click <strong>Present Deck</strong> to test the fullscreen slideshow on your screen.</li>
                <li>Click <strong>Export PPTX</strong> in the top header to download the editable PowerPoint file.</li>
              </ol>
            </div>

            {/* Recipe 3 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Recipe 03
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                "I want to find who our high-potential leaders and succession candidates are"
              </h3>
              <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
                <li>Go to <strong>Talent &amp; Succession</strong> in the sidebar.</li>
                <li>Look at the top-right green box on the 9-Box grid (High Performance &amp; High Potential).</li>
                <li>Click the box to view candidate names, career levels, and promotion readiness.</li>
              </ol>
            </div>

            {/* Recipe 4 */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Recipe 04
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                "I want to wipe test data and start fresh with my company’s real sheet"
              </h3>
              <ol className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-decimal list-inside leading-relaxed">
                <li>Click the <strong>Start Fresh</strong> button in the top navigation bar.</li>
                <li>Click <strong>Import Census</strong> and pick your company’s Excel (.xlsx) file.</li>
                <li>MIRAN parses everything and remembers it for your next session automatically.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: FAQ */}
      {activeSection === 'faq' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Frequently Asked Questions for Beginners
            </h2>
            <p className="text-xs text-slate-500">
              Clear answers to the most common questions:
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                Q: Is my employee data safe? Is it sent to any cloud servers?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>No. MIRAN is 100% local and air-gapped.</strong> All parsing, hierarchy calculations, and autosaving happen strictly inside your machine's local browser and Electron runtime. Nothing is uploaded to any cloud.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                Q: How does MIRAN know who reports to whom?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                MIRAN matches the <strong>Reporting Manager</strong> column against employee names in the sheet. For the top CEO or apex leader, set their manager to <code>None</code>.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                Q: How do I save my work?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                MIRAN saves automatically! Whenever you import a file or make changes, it saves directly to your computer's local storage. Next time you open MIRAN, your work is restored immediately.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                Q: What file formats can I upload?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                You can upload <strong>.xlsx</strong>, <strong>.xls</strong>, or <strong>.csv</strong> files. MIRAN's Universal Parser auto-detects column names even if they are named slightly differently (e.g. "Full Name", "Title", "Manager").
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GuideView;
