import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import {
  Employee,
  Workstream,
  Activity,
  SkillItem,
  SkillNormalizationMapping,
  StandardizedRole,
  RoleCluster,
  OrgDesignInsight,
  PresentationSlide,
  DataQualityReport,
  DatasetVersion,
  FilterState
} from '../types';
import { parseExcelWorkbook } from '../engine/excelParser';
import { parseAnyExcelWorkbook, UniversalOrgNode } from '../engine/universalExcelParser';
import { validateWorkforceData } from '../engine/dataQuality';
import { compareDatasetVersions } from '../engine/versionManager';
import { exportAllOrgChartsPptx } from '../engine/exportOrgCharts';
import { exportInteractiveHtmlReportDownload } from '../engine/exportHtmlReport';
import { deriveAllModulesFromEmployees } from '../engine/workforceDeriver';
import { fetchNazaqLinkStatus, sendToNasaqStudio } from '../engine/nasaqHandshake';
import { useToast } from '../store/useToast';

export interface EvidenceDrawerState {
  title: string;
  category?: string;
  observation?: string;
  evidence: string;
  implication?: string;
  recommendation?: string;
  affectedEmployees: Employee[];
  affectedSkills?: string[];
  metrics?: Record<string, string | number>;
}

interface OrbitContextType {
  // Data
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  activeEmployee: Employee | null;
  setActiveEmployee: (emp: Employee | null) => void;
  filteredEmployees: Employee[];

  // Persistence & Reset
  startFresh: () => void;
  hasSavedDataset: boolean;

  // Work Universe & Focus Group
  workstreams: Workstream[];
  addFocusGroupActivity: (activity: Activity) => void;

  // Skills
  skills: SkillItem[];
  normalizationMappings: SkillNormalizationMapping[];
  acceptMapping: (id: string) => void;
  rejectMapping: (id: string) => void;

  // Roles & Clusters
  standardizedRoles: StandardizedRole[];
  roleClusters: RoleCluster[];
  addStandardizedRole: (role: StandardizedRole) => void;

  // Org Insights
  orgInsights: OrgDesignInsight[];
  updateInsightStatus: (id: string, status: 'Open' | 'Accepted' | 'Rejected' | 'Under Review') => void;

  // Executive Story
  slides: PresentationSlide[];
  setSlides: React.Dispatch<React.SetStateAction<PresentationSlide[]>>;
  isPresentationMode: boolean;
  setIsPresentationMode: (mode: boolean) => void;
  currentSlideIndex: number;
  setCurrentSlideIndex: (idx: number) => void;
  exportPptxDeck: () => Promise<void>;
  exportHtmlReport: () => void;

  // Versions & Data Quality
  datasetVersions: DatasetVersion[];
  activeVersion: string;
  setActiveVersion: (v: string) => void;
  dataQualityReport: DataQualityReport;

  // Restructuring Operations
  reassignEmployeeManager: (empId: string, newManagerName: string) => void;
  createVacantPosition: (department: string, designation: string, managerName: string) => void;

  // Navigation & Filtering
  activeTab: string;
  setActiveTab: (tab: string) => void;
  filters: FilterState;
  setFilter: (key: keyof FilterState, val: string) => void;
  resetFilters: () => void;

  // Modals & Drawers
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  evidenceDrawer: EvidenceDrawerState | null;
  openEvidenceDrawer: (state: EvidenceDrawerState) => void;
  closeEvidenceDrawer: () => void;

  // Dark Mode Theme
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // NASAQ Linking & Handshake
  isNasaqModalOpen: boolean;
  nasaqBrokenMessage: string | null;
  openNasaqModal: (brokenMessage?: string | null) => void;
  closeNasaqModal: () => void;
  handleEditInNasaq: () => Promise<void>;

  // Import / Handshake
  handleUploadWorkbook: (fileBuffer: ArrayBuffer, filename: string) => Promise<void>;
  clearProjectData: () => void;
}

const defaultFilters: FilterState = {
  businessLine: 'ALL',
  product: 'ALL',
  department: 'ALL',
  roleFamily: 'ALL',
  careerLevel: 'ALL',
  manager: 'ALL',
  location: 'ALL',
  technical: 'ALL',
  workClassification: 'ALL',
  skillCategory: 'ALL',
  searchQuery: '',
  datasetVersion: 'ALL'
};

const OrbitContext = createContext<OrbitContextType | undefined>(undefined);

// Helper to retrieve saved dataset or boot completely empty
const getInitialEmployees = (): Employee[] => {
  if (typeof localStorage === 'undefined') return [];
  try {
    const saved = localStorage.getItem('miran_saved_dataset') || localStorage.getItem('nayar_saved_dataset');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      if (parsed && Array.isArray(parsed.employees) && parsed.employees.length > 0) return parsed.employees;
    }
  } catch (e) {
    console.error('Failed to parse saved dataset from localStorage', e);
  }
  return []; // Pure clean empty boot
};

export const OrbitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Boot snapshot: read the persisted census exactly once and derive the initial
  // module seeds from it. This avoids re-deriving and discarding modules on every
  // `employees` change; modules are refreshed explicitly in handleUploadWorkbook.
  const [bootState] = useState(() => {
    const boot = getInitialEmployees();
    return { employees: boot, derived: deriveAllModulesFromEmployees(boot, 'Live Workspace') };
  });
  const initialDerived = bootState.derived;

  const [employees, setEmployees] = useState<Employee[]>(bootState.employees);
  const [activeEmployee, setActiveEmployee] = useState<Employee | null>(null);

  const [workstreams, setWorkstreams] = useState<Workstream[]>(initialDerived.workstreams);
  const [skills, setSkills] = useState<SkillItem[]>(initialDerived.skills);
  const [normalizationMappings, setNormalizationMappings] = useState<SkillNormalizationMapping[]>(initialDerived.mappings);
  const [standardizedRoles, setStandardizedRoles] = useState<StandardizedRole[]>(initialDerived.standardizedRoles);
  const [roleClusters, setRoleClusters] = useState<RoleCluster[]>(initialDerived.roleClusters);
  const [orgInsights, setOrgInsights] = useState<OrgDesignInsight[]>(initialDerived.orgInsights);
  const [slides, setSlides] = useState<PresentationSlide[]>(initialDerived.slides);
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [evidenceDrawer, setEvidenceDrawer] = useState<EvidenceDrawerState | null>(null);

  // Auto-save employees to localStorage whenever updated
  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    try {
      if (employees.length > 0) {
        const payload = JSON.stringify({
          employees,
          savedAt: new Date().toISOString()
        });
        localStorage.setItem('miran_saved_dataset', payload);
        localStorage.setItem('nayar_saved_dataset', payload);
      } else {
        localStorage.removeItem('nayar_saved_dataset');
      }
    } catch (e) {
      console.error('Failed to persist dataset to localStorage', e);
    }
  }, [employees]);

  // Dataset versions. Each version stores an employees snapshot so that "Make
  // Active" can genuinely restore that version's census and derived modules.
  const [datasetVersions, setDatasetVersions] = useState<DatasetVersion[]>([
    {
      version: 'v1.0 (Live Baseline)',
      name: 'Active Workforce Baseline',
      uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      uploadedBy: 'Local Air-Gapped Session',
      recordCount: bootState.employees.length,
      sourceFilename: 'Local Workspace',
      changes: [],
      isActive: true,
      employeesSnapshot: bootState.employees
    }
  ]);
  const [activeVersion, setActiveVersionState] = useState<string>('v1.0 (Live Baseline)');

  // Data Quality
  const dataQualityReport = useMemo(() => {
    return validateWorkforceData(employees);
  }, [employees]);

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      if (filters.businessLine !== 'ALL' && emp.businessLine !== filters.businessLine) return false;
      if (filters.product !== 'ALL' && emp.product !== filters.product) return false;
      if (filters.department !== 'ALL' && emp.department !== filters.department) return false;
      if (filters.roleFamily !== 'ALL' && emp.roleFamily !== filters.roleFamily) return false;
      if (filters.careerLevel !== 'ALL' && emp.careerLevel !== filters.careerLevel) return false;
      if (filters.manager !== 'ALL' && emp.reportingManager !== filters.manager) return false;
      if (filters.location !== 'ALL' && emp.location !== filters.location) return false;
      if (filters.technical !== 'ALL' && emp.technical !== filters.technical) return false;
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matches =
          emp.name.toLowerCase().includes(q) ||
          emp.id.toLowerCase().includes(q) ||
          emp.designation.toLowerCase().includes(q) ||
          emp.department.toLowerCase().includes(q) ||
          emp.skills.some(s => s.toLowerCase().includes(q)) ||
          emp.annualKras.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [employees, filters]);

  const setFilter = useCallback((key: keyof FilterState, val: string) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const openEvidenceDrawer = useCallback((state: EvidenceDrawerState) => {
    setEvidenceDrawer(state);
  }, []);

  const closeEvidenceDrawer = useCallback(() => {
    setEvidenceDrawer(null);
  }, []);

  // Start fresh / blank state - Erases all data across all 10 modules
  const startFresh = useCallback(() => {
    setEmployees([]);
    setWorkstreams([]);
    setSkills([]);
    setNormalizationMappings([]);
    setStandardizedRoles([]);
    setRoleClusters([]);
    setOrgInsights([]);
    setSlides([]);
    setDatasetVersions([]);
    setActiveEmployee(null);
    setFilters(defaultFilters);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem('miran_saved_dataset');
        localStorage.removeItem('miran_full_workspace');
        localStorage.removeItem('nayar_saved_dataset');
        localStorage.removeItem('nayar_full_workspace');
      } catch (e) {
        console.error('Failed to remove saved datasets from localStorage:', e);
      }
    }
  }, []);

  // Clear project data completely - Erases all data across all 10 modules
  const clearProjectData = useCallback(() => {
    startFresh();
  }, [startFresh]);

  // Restructuring: Reassign manager
  const reassignEmployeeManager = useCallback((empId: string, newManagerName: string) => {
    setEmployees(prev =>
      prev.map(emp => {
        if (emp.id === empId) {
          return {
            ...emp,
            reportingManager: newManagerName
          };
        }
        return emp;
      })
    );
  }, []);

  // Create vacant position
  const createVacantPosition = useCallback((department: string, designation: string, managerName: string) => {
    const newId = `VAC-${Date.now().toString().slice(-4)}`;
    const newVacant: Employee = {
      id: newId,
      name: `[VACANT] ${designation}`,
      status: 'Vacant',
      designation: `${designation} (Open Requisition)`,
      roleFamily: department || 'Engineering',
      subFamily: department || 'Operations',
      jobTitle: designation,
      careerLevel: 'L4 – Senior',
      qualifications: 'Required Domain Qualifications',
      reportingManager: managerName,
      nLevel: 'N-3',
      managementType: 'Individual Contributor',
      email: 'recruitment@company.com',
      experienceOutside: '0',
      experienceIris: '0',
      totalExperience: '5.0',
      businessLine: 'Core',
      product: 'Platform',
      department: department || 'Technology',
      subFunctional: 'Operations',
      coreDev: 'Core',
      functionalCategorization: 'Core Delivery',
      skills: ['Required Domain Expertise'],
      technical: 'Technology',
      location: 'Corporate HQ',
      annualKras: 'Position requisition to be filled.',
      quarterlyKras: 'Active hiring pipeline.',
      perfRating: 3.5,
      potentialRating: 'Medium',
      nineBox: 'Core Contributor',
      readyForPromotion: 'No',
      fastTracker: 'No',
      criticalRole: 'Yes',
      successor: '',
      trainingNeeds: 'Onboarding & Induction',
      trainingNeedsPromo: '',
      projects: 'Platform Core',
      ratingManager: managerName,
      category: 'Professional',
      gender: 'Unspecified',
      age: 30
    };
    setEmployees(prev => [newVacant, ...prev]);
  }, []);

  // Skill Normalization Actions
  const acceptMapping = useCallback((id: string) => {
    setNormalizationMappings(prev =>
      prev.map(m => (m.id === id ? { ...m, status: 'Accepted' as const } : m))
    );
  }, []);

  const rejectMapping = useCallback((id: string) => {
    setNormalizationMappings(prev =>
      prev.map(m => (m.id === id ? { ...m, status: 'Rejected' as const } : m))
    );
  }, []);

  // Focus Group
  const addFocusGroupActivity = useCallback((activity: Activity) => {
    setWorkstreams(prev => {
      const targetWs = prev.find(ws => ws.id === activity.workstreamId);
      if (!targetWs) return prev;
      return prev.map(ws => {
        if (ws.id === activity.workstreamId) {
          return { ...ws, activities: [...ws.activities, activity] };
        }
        return ws;
      });
    });
  }, []);

  // Roles
  const addStandardizedRole = useCallback((role: StandardizedRole) => {
    setStandardizedRoles(prev => [...prev, role]);
  }, []);

  // Org Insights
  const updateInsightStatus = useCallback((id: string, status: 'Open' | 'Accepted' | 'Rejected' | 'Under Review') => {
    setOrgInsights(prev =>
      prev.map(ins => (ins.id === id ? { ...ins, status } : ins))
    );
  }, []);

  // Activate a dataset version: restore that version's census snapshot and
  // re-derive all modules so switching versions is a real data change.
  const setActiveVersion = useCallback((versionName: string) => {
    const target = datasetVersions.find(v => v.version === versionName);
    if (!target || versionName === activeVersion) return;
    if (target.employeesSnapshot && target.employeesSnapshot.length > 0) {
      const snapshot = target.employeesSnapshot;
      const derived = deriveAllModulesFromEmployees(snapshot, target.sourceFilename || 'Version Snapshot');
      setEmployees(snapshot);
      setWorkstreams(derived.workstreams);
      setSkills(derived.skills);
      setNormalizationMappings(derived.mappings);
      setStandardizedRoles(derived.standardizedRoles);
      setRoleClusters(derived.roleClusters);
      setOrgInsights(derived.orgInsights);
      setSlides(derived.slides);
    }
    setDatasetVersions(prev => prev.map(v => ({ ...v, isActive: v.version === versionName })));
    setActiveVersionState(versionName);
  }, [datasetVersions, activeVersion]);

  // Ingest new workbook directly
  const handleUploadWorkbook = useCallback(async (fileBuffer: ArrayBuffer, filename: string) => {
    try {
      let parsedEmps: Employee[] = [];

      // 1. Primary: Use Universal Parser with intelligent multi-sheet and header-row auto-discovery
      try {
        const universalRes = parseAnyExcelWorkbook(fileBuffer, filename);
        if (universalRes && universalRes.nodes && universalRes.nodes.length > 0) {
          parsedEmps = universalRes.nodes.map((n: UniversalOrgNode, idx: number) => ({
            id: n.empId || `EMP_${String(idx + 1).padStart(3, '0')}`,
            name: n.name,
            ratingManager: n.reportingManager || '',
            category: 'Confirmed',
            status: 'Active',
            gender: n.gender || 'Other',
            age: n.age || 30,
            designation: n.designation,
            roleFamily: n.roleFamily || n.department || 'General',
            subFamily: n.subFamily || n.subFunctional || n.department || 'Operations',
            jobTitle: n.designation,
            careerLevel: n.careerLevel || 'L3 – Associate',
            qualifications: 'B.Tech / MBA',
            reportingManager: n.reportingManager || '',
            nLevel: (n.careerLevel || '').toLowerCase().includes('l9') || (n.careerLevel || '').toLowerCase().includes('l10') ? 'N (Apex)' :
                    (n.careerLevel || '').toLowerCase().includes('l8') ? 'N-1' :
                    (n.careerLevel || '').toLowerCase().includes('l7') ? 'N-2' :
                    (n.careerLevel || '').toLowerCase().includes('l6') || (n.careerLevel || '').toLowerCase().includes('l5') ? 'N-3' :
                    (n.careerLevel || '').toLowerCase().includes('l4') ? 'N-4' : 'N-5',
            managementType: n.managementType || (n.directReportIds && n.directReportIds.length > 0 ? 'People Manager' : 'Individual Contributor'),
            email: n.email || `${n.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
            experienceOutside: '3.0',
            experienceIris: '2.0',
            totalExperience: '5.0',
            businessLine: n.department || 'Core Business',
            product: n.department || 'Enterprise',
            department: n.department || 'General',
            subFunctional: n.subFunctional || '',
            coreDev: 'Core',
            functionalCategorization: 'Core Delivery',
            skills: n.skills && n.skills.length > 0 ? n.skills : ['Domain Expertise', 'Problem Solving'],
            technical: 'Professional Tools',
            location: n.location || 'Office HQ',
            annualKras: 'Execution of role objectives and leadership deliverables',
            quarterlyKras: 'Milestone deliverables',
            perfRating: n.perfRating || 3.5,
            potentialRating: n.potentialRating || 'Medium',
            nineBox: n.nineBox || 'Core Contributor',
            readyForPromotion: 'No',
            fastTracker: 'No',
            criticalRole: (n.criticalRole === 'Yes' ? 'Yes' : 'No') as 'Yes' | 'No',
            successor: '',
            trainingNeeds: 'Domain Leadership',
            trainingNeedsPromo: '',
            projects: 'Core Operations'
          }));
        }
      } catch (uErr) {
        console.warn('Universal parser encountered issue, trying fallback legacy parser:', uErr);
      }

      // 2. Fallback to specialized legacy parser if universal parser returned 0 rows
      if (parsedEmps.length === 0) {
        const parseRes = parseExcelWorkbook(fileBuffer);
        if (parseRes.employees && parseRes.employees.length > 0) {
          parsedEmps = parseRes.employees;
        }
      }

      if (parsedEmps.length === 0) {
        throw new Error('No readable employee records could be found in the uploaded workbook.');
      }

      // 3. Automatically synthesize and populate ALL 10 modules from the uploaded workforce data
      const derived = deriveAllModulesFromEmployees(parsedEmps, filename);

      const newVersionName = `v${datasetVersions.length + 1}.0 (${filename})`;

      const versionDiff = compareDatasetVersions(
        employees,
        parsedEmps,
        newVersionName,
        filename
      );

      // Update state across all workforce intelligence modules
      setEmployees(parsedEmps);
      setWorkstreams(derived.workstreams);
      setSkills(derived.skills);
      setNormalizationMappings(derived.mappings);
      setStandardizedRoles(derived.standardizedRoles);
      setRoleClusters(derived.roleClusters);
      setOrgInsights(derived.orgInsights);
      setSlides(derived.slides);

      setDatasetVersions(prev => [
        { ...versionDiff, employeesSnapshot: parsedEmps, isActive: true },
        ...prev.map(v => ({ ...v, isActive: false }))
      ]);
      setActiveVersionState(newVersionName);
    } catch (err: any) {
      console.error('Failed to parse workbook:', err);
      throw err;
    }
  }, [employees, datasetVersions]);

  // Export PPTX Deck
  const exportPptxDeck = useCallback(async () => {
    await exportAllOrgChartsPptx(employees, standardizedRoles, activeVersion);
  }, [employees, standardizedRoles, activeVersion]);

  // Export HTML Report
  const exportHtmlReport = useCallback(() => {
    exportInteractiveHtmlReportDownload(employees, standardizedRoles, activeVersion);
  }, [employees, standardizedRoles, activeVersion]);

  // Dark Mode Theme State — Always start app in Light mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      console.error('Failed to update theme mode:', e);
    }
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  // NASAQ Studio Permanent Link & Handshake State
  const [isNasaqModalOpen, setIsNasaqModalOpen] = useState<boolean>(false);
  const [nasaqBrokenMessage, setNasaqBrokenMessage] = useState<string | null>(null);
  const push = useToast(s => s.push);

  const openNasaqModal = useCallback((brokenMessage?: string | null) => {
    setNasaqBrokenMessage(brokenMessage || null);
    setIsNasaqModalOpen(true);
  }, []);

  const closeNasaqModal = useCallback(() => {
    setIsNasaqModalOpen(false);
    setNasaqBrokenMessage(null);
  }, []);

  const handleEditInNasaq = useCallback(async () => {
    try {
      const status = await fetchNazaqLinkStatus();
      if (!status.isLinked || status.isBroken || !status.isValid) {
        openNasaqModal(
          status.isBroken
            ? 'The linked NAZAQ.exe was moved or deleted. Please re-link NAZAQ Studio.'
            : null
        );
        return;
      }

      const res = await sendToNasaqStudio(employees, status.path);
      if (res.success) {
        push(`✓ Connected to NASAQ Studio (Linked at: ${res.path || status.path})`, 'success');
      } else if (res.needsLink || res.brokenLink) {
        openNasaqModal(res.message || 'NAZAQ link broken or not configured. Please link NAZAQ.exe.');
      } else {
        push(res.message || 'Launched NASAQ Studio', 'info');
      }
    } catch (e: any) {
      openNasaqModal('Failed to connect with NASAQ Studio: ' + (e?.message || 'Unknown error'));
    }
  }, [employees, openNasaqModal, push]);

  const contextValue = useMemo(
    () => ({
      employees,
      setEmployees,
      activeEmployee,
      setActiveEmployee,
      filteredEmployees,
      startFresh,
      hasSavedDataset: employees.length > 0,
      workstreams,
      addFocusGroupActivity,
      skills,
      normalizationMappings,
      acceptMapping,
      rejectMapping,
      standardizedRoles,
      roleClusters,
      addStandardizedRole,
      orgInsights,
      updateInsightStatus,
      slides,
      setSlides,
      isPresentationMode,
      setIsPresentationMode,
      currentSlideIndex,
      setCurrentSlideIndex,
      exportPptxDeck,
      exportHtmlReport,
      datasetVersions,
      activeVersion,
      setActiveVersion,
      dataQualityReport,
      handleUploadWorkbook,
      clearProjectData,
      activeTab,
      setActiveTab,
      filters,
      setFilter,
      resetFilters,
      isSearchOpen,
      setIsSearchOpen,
      evidenceDrawer,
      openEvidenceDrawer,
      closeEvidenceDrawer,
      isDarkMode,
      toggleDarkMode,
      reassignEmployeeManager,
      createVacantPosition,
      isNasaqModalOpen,
      nasaqBrokenMessage,
      openNasaqModal,
      closeNasaqModal,
      handleEditInNasaq
    }),
    [
      employees,
      setEmployees,
      activeEmployee,
      setActiveEmployee,
      filteredEmployees,
      startFresh,
      workstreams,
      addFocusGroupActivity,
      skills,
      normalizationMappings,
      acceptMapping,
      rejectMapping,
      standardizedRoles,
      roleClusters,
      addStandardizedRole,
      orgInsights,
      updateInsightStatus,
      slides,
      setSlides,
      isPresentationMode,
      setIsPresentationMode,
      currentSlideIndex,
      setCurrentSlideIndex,
      exportPptxDeck,
      exportHtmlReport,
      datasetVersions,
      activeVersion,
      setActiveVersion,
      dataQualityReport,
      handleUploadWorkbook,
      clearProjectData,
      activeTab,
      setActiveTab,
      filters,
      setFilter,
      resetFilters,
      isSearchOpen,
      setIsSearchOpen,
      evidenceDrawer,
      openEvidenceDrawer,
      closeEvidenceDrawer,
      isDarkMode,
      toggleDarkMode,
      reassignEmployeeManager,
      createVacantPosition,
      isNasaqModalOpen,
      nasaqBrokenMessage,
      openNasaqModal,
      closeNasaqModal,
      handleEditInNasaq
    ]
  );

  return <OrbitContext.Provider value={contextValue}>{children}</OrbitContext.Provider>;
};

export const useOrbit = () => {
  const context = useContext(OrbitContext);
  if (!context) {
    throw new Error('useOrbit must be used within an OrbitProvider');
  }
  return context;
};
