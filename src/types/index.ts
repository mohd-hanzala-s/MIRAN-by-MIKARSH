export type ProvenanceType = 'SOURCE' | 'DERIVED' | 'AI_INFERENCE' | 'HUMAN_DECISION';

export interface Employee {
  id: string;
  name: string;
  ratingManager: string;
  category: string;
  status: string;
  gender: string;
  age: number;
  designation: string;
  roleFamily: string;
  subFamily: string;
  jobTitle: string;
  careerLevel: string;
  qualifications: string;
  reportingManager: string;
  nLevel: string;
  managementType: string;
  email: string;
  experienceOutside: string;
  experienceIris: string;
  totalExperience: string;
  businessLine: string;
  product: string;
  department: string;
  subFunctional: string;
  coreDev: string;
  functionalCategorization: string;
  skills: string[];
  technical: string;
  location: string;
  annualKras: string;
  quarterlyKras: string;
  perfRating: number;
  potentialRating: 'High' | 'Medium' | 'Low';
  nineBox: string;
  readyForPromotion: 'Yes' | 'No';
  fastTracker: 'Yes' | 'No';
  criticalRole: 'Yes' | 'No';
  successor: string;
  trainingNeeds: string;
  trainingNeedsPromo: string;
  projects: string;
}

export type WorkClassification =
  | 'Strategic'
  | 'Core'
  | 'Enabling'
  | 'Administrative'
  | 'Duplicated'
  | 'Fragmented'
  | 'Orphaned'
  | 'Automation Candidate'
  | 'Outsourcing Candidate'
  | 'Elimination Candidate';

export interface Activity {
  id: string;
  workstreamId: string;
  name: string;
  description: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Ad-hoc';
  timeSpentPct: number;
  criticality: 'Critical' | 'High' | 'Medium' | 'Low';
  complexity: 'High' | 'Medium' | 'Low';
  decisionAuthority: 'Autonomous' | 'Consultative' | 'Escalation' | 'Execution';
  requiredSkills: string[];
  tools: string[];
  inputs: string[];
  outputs: string[];
  stakeholders: string[];
  dependencies: string[];
  regulatoryImpact: boolean;
  strategicType: 'Strategic' | 'Core' | 'Enabling' | 'Administrative';
  classification: WorkClassification;
  confidenceScore: number;
  evidence: string;
  participants: string[];
}

export interface Workstream {
  id: string;
  name: string;
  description: string;
  ownerRole: string;
  department: string;
  businessLine: string;
  activities: Activity[];
}

export interface FocusGroupSession {
  id: string;
  title: string;
  date: string;
  businessLine: string;
  product: string;
  department: string;
  roleFamily: string;
  facilitator: string;
  participants: string[];
  activitiesCaptured: string[];
  status: 'Completed' | 'In Progress' | 'Scheduled';
}

export type SkillCategory =
  | 'Technical'
  | 'Functional'
  | 'Domain'
  | 'Digital'
  | 'Behavioral'
  | 'Leadership'
  | 'Regulatory'
  | 'Commercial';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  domain: string;
  description: string;
  standardProficiencyLevels: ('Foundational' | 'Intermediate' | 'Advanced' | 'Expert')[];
  employeeCount: number;
  scarcityIndex: number; // 0 - 100
  singlePointRisk: boolean;
}

export interface SkillNormalizationMapping {
  id: string;
  originalTerm: string;
  standardizedSkill: string;
  confidence: number;
  reason: string;
  status: 'Accepted' | 'Rejected' | 'Pending' | 'Custom';
  occurrences: number;
}

export interface SkillGap {
  skillId: string;
  skillName: string;
  category: SkillCategory;
  requiredLevel: string;
  currentProficiency: string;
  gapSeverity: 'Critical' | 'Moderate' | 'Minor' | 'None';
  affectedRoles: string[];
  affectedEmployees: string[];
}

export type RoleType = 'Existing' | 'Consolidated' | 'Split' | 'New' | 'Eliminated';

export interface StandardizedRole {
  id: string;
  title: string;
  purpose: string;
  roleFamily: string;
  careerLevel: string;
  type: RoleType;
  accountabilities: string[];
  workstreamsOwned: string[];
  keyActivities: string[];
  decisionRights: string[];
  requiredSkills: { skillName: string; level: string; criticality: 'Required' | 'Preferred' }[];
  experienceYears: string;
  reportingInterfaces: string[];
  successMeasures: string[];
  clusterId?: string;
  evidence: string;
  headcount: number;
  currentTitles: string[];
}

export interface RoleCluster {
  id: string;
  name: string;
  description: string;
  similarityScore: number;
  employeeCount: number;
  existingTitles: string[];
  commonWork: string[];
  commonSkills: string[];
  proposedRole: string;
  confidence: string;
}

export interface OrgNode {
  id: string;
  name: string;
  title: string;
  role: string;
  department: string;
  businessLine: string;
  level: string;
  managerId?: string;
  children?: OrgNode[];
  directReportsCount: number;
  totalTeamCount: number;
  criticalCapabilities: string[];
  openGapsCount: number;
  spanOfControl: number;
  spanStatus: 'Normal' | 'Overloaded' | 'Underutilized';
  status: 'Active' | 'Proposed' | 'Consolidated';
}

export interface OrgDesignInsight {
  id: string;
  category:
    | 'Span of Control'
    | 'Management Layers'
    | 'Role Duplication'
    | 'Capability Concentration'
    | 'Key Person Risk'
    | 'Structural Misalignment'
    | 'Role Fragmentation'
    | 'Capability Gaps';
  observation: string;
  evidence: string;
  implication: string;
  recommendation: string;
  decision: string;
  confidence: number;
  affectedEmployees: string[];
  affectedDepts: string[];
  status: 'Open' | 'Accepted' | 'Rejected' | 'Under Review';
}

export interface StructuralMove {
  id: string;
  title: string;
  fromUnit: string;
  toUnit: string;
  affectedEmployees: string[];
  reason: string;
  skillsAligned: string[];
  status: 'Proposed' | 'Accepted' | 'Rejected';
}

export interface NineBoxCell {
  row: 1 | 2 | 3;
  col: 1 | 2 | 3;
  label: string;
  potential: 'High' | 'Medium' | 'Low';
  performance: 'High (4-5)' | 'Medium (3)' | 'Low (1-2)';
  color: string;
  employeeIds: string[];
}

export interface SuccessorRecord {
  roleId: string;
  roleTitle: string;
  incumbentId: string;
  incumbentName: string;
  criticality: 'Critical' | 'High' | 'Standard';
  successors: {
    employeeId: string;
    name: string;
    readiness: 'Ready Now' | '1-2 Years' | '3+ Years';
    riskLevel: 'Low' | 'Medium' | 'High';
  }[];
}

export interface LearningProgram {
  id: string;
  title: string;
  capabilityDomain: string;
  targetRole: string;
  targetLevel: string;
  skillGapsAddressed: string[];
  durationWeeks: number;
  format: 'Workshop' | 'Self-paced' | 'Mentorship' | 'Certification' | 'Simulation';
  priority: 'Immediate' | 'Medium' | 'Long-term';
  enrolledEmployees: string[];
}

export interface ScenarioModel {
  id: string;
  name: string;
  description: string;
  type: 'Current State' | 'Functional Consolidation' | 'Product-Aligned' | 'Capability-Based';
  metrics: {
    headcount: number;
    managersCount: number;
    avgSpanOfControl: number;
    maxLayers: number;
    capabilityCoveragePct: number;
    criticalRoleCoveragePct: number;
    duplicationReductionPct: number;
    efficiencyIndex: number;
  };
  keyChanges: string[];
}

export interface PresentationSlide {
  id: number;
  title: string;
  subtitle: string;
  type:
    | 'kpi'
    | 'pipeline'
    | 'work-universe'
    | 'work-concentration'
    | 'duplication'
    | 'skills'
    | 'current-roles'
    | 'proposed-roles'
    | 'org-comparison'
    | 'org-changes'
    | 'gaps'
    | 'talent'
    | 'learning'
    | 'roadmap'
    | 'decisions';
  headline: string;
  keyTakeaways: string[];
  dataBinding?: Record<string, unknown> | unknown[];
  notes: string;
}

export interface DataQualityIssue {
  id: string;
  rowIdx: number;
  employeeId: string;
  employeeName: string;
  type: 'Error' | 'Warning';
  field: string;
  message: string;
  resolutionSuggestion: string;
}

export interface DataQualityReport {
  validRecordsCount: number;
  warningRecordsCount: number;
  errorRecordsCount: number;
  isReadyToAnalyze: boolean;
  issues: DataQualityIssue[];
}

export interface DatasetVersion {
  version: string;
  name: string;
  uploadDate: string;
  uploadedBy: string;
  recordCount: number;
  sourceFilename: string;
  changes: {
    type: 'new' | 'removed' | 'changed';
    employeeId: string;
    employeeName: string;
    field?: string;
    oldValue?: unknown;
    newValue?: unknown;
  }[];
  isActive: boolean;
  employeesSnapshot?: Employee[];
}


export interface FilterState {
  datasetVersion: string;
  businessLine: string;
  product: string;
  department: string;
  roleFamily: string;
  careerLevel: string;
  manager: string;
  location: string;
  technical: string;
  workClassification: string;
  skillCategory: string;
  searchQuery: string;
}
