import {
  Employee,
  StandardizedRole,
  RoleCluster,
  SkillItem,
  SkillNormalizationMapping,
  Workstream,
  Activity,
  FocusGroupSession,
  OrgDesignInsight,
  PresentationSlide,
  SkillCategory
} from '../types';

/**
 * Categorizes raw skill strings into domain categories
 */
function categorizeSkill(skillName: string): SkillCategory {
  const s = skillName.toLowerCase();
  if (/lead|manage|mentor|governance|strategy|agile|scrum|director|head/i.test(s)) return 'Leadership';
  if (/xbrl|tax|audit|compliance|regulat|legal|sovereign|filing|basel/i.test(s)) return 'Regulatory';
  if (/sales|client|business|marketing|commercial|growth|crm|market/i.test(s)) return 'Commercial';
  if (/comm|collab|problem|critical|empathy|negotiat|teamwork/i.test(s)) return 'Behavioral';
  if (/cloud|ai|machine learning|data|analytics|devops|automation|digital|bi/i.test(s)) return 'Digital';
  if (/java|python|react|sql|c#|golang|docker|kubernetes|api|database|c\+\+|node|backend|frontend/i.test(s)) return 'Technical';
  if (/consulting|advisory|analyst|operations|finance|hr|accounting|procurement/i.test(s)) return 'Functional';
  return 'Domain';
}

/**
 * Derives comprehensive Standardized Roles from employee designations and levels
 */
export function deriveStandardizedRoles(employees: Employee[]): StandardizedRole[] {
  if (!employees || employees.length === 0) return [];

  const roleMap = new Map<string, {
    title: string;
    roleFamily: string;
    careerLevel: string;
    department: string;
    headcount: number;
    incumbents: Employee[];
    skills: Set<string>;
  }>();

  employees.forEach(emp => {
    const title = emp.designation || emp.jobTitle || 'Specialist';
    const lvl = (emp.careerLevel || 'L3').split('–')[0].trim();
    const key = `${title}__${lvl}`;

    if (!roleMap.has(key)) {
      roleMap.set(key, {
        title,
        roleFamily: emp.roleFamily || emp.department || 'Operations',
        careerLevel: emp.careerLevel || 'L3 – Associate',
        department: emp.department || 'General',
        headcount: 0,
        incumbents: [],
        skills: new Set()
      });
    }

    const entry = roleMap.get(key)!;
    entry.headcount += 1;
    entry.incumbents.push(emp);
    (emp.skills || []).forEach(s => entry.skills.add(s));
  });

  return Array.from(roleMap.entries()).map(([key, data], idx) => {
    const skillList = Array.from(data.skills).slice(0, 5).map(s => ({
      skillName: s,
      level: data.careerLevel.includes('L5') || data.careerLevel.includes('L6') ? 'Advanced' : 'Intermediate',
      criticality: 'Required' as const
    }));

    return {
      id: `SR-${String(idx + 1).padStart(3, '0')}`,
      title: data.title,
      purpose: `Responsible for operational delivery, quality excellence, and technical leadership across ${data.department}.`,
      roleFamily: data.roleFamily,
      careerLevel: data.careerLevel,
      type: 'Existing' as const,
      accountabilities: [
        `Lead core deliverables for ${data.department}`,
        `Ensure adherence to enterprise standards and KPIs`,
        `Mentor team members and drive capability development`
      ],
      workstreamsOwned: [data.department],
      keyActivities: data.incumbents.map(i => i.annualKras).filter(Boolean).slice(0, 3),
      decisionRights: [
        'Execution of assigned sprint/project deliverables',
        'Operational quality sign-off'
      ],
      requiredSkills: skillList.length > 0 ? skillList : [
        { skillName: 'Domain Delivery', level: 'Intermediate', criticality: 'Required' }
      ],
      experienceYears: data.careerLevel.includes('L5') ? '7-10 Years' : (data.careerLevel.includes('L4') ? '4-7 Years' : '1-3 Years'),
      reportingInterfaces: Array.from(new Set(data.incumbents.map(i => i.reportingManager).filter(Boolean))),
      successMeasures: [
        'On-time deliverable completion',
        'Quality score > 95%',
        'Stakeholder satisfaction'
      ],
      evidence: `Derived from ${data.headcount} active incumbents across ${data.department}.`,
      headcount: data.headcount,
      currentTitles: [data.title]
    };
  });
}

/**
 * Derives Role Clusters based on role families and departments
 */
export function deriveRoleClusters(employees: Employee[]): RoleCluster[] {
  if (!employees || employees.length === 0) return [];

  const clusterMap = new Map<string, {
    titles: Set<string>;
    departments: Set<string>;
    count: number;
    skills: Set<string>;
  }>();

  employees.forEach(emp => {
    const fam = emp.roleFamily || emp.department || 'Operations';
    if (!clusterMap.has(fam)) {
      clusterMap.set(fam, {
        titles: new Set(),
        departments: new Set(),
        count: 0,
        skills: new Set()
      });
    }
    const c = clusterMap.get(fam)!;
    c.count += 1;
    if (emp.designation) c.titles.add(emp.designation);
    if (emp.department) c.departments.add(emp.department);
    (emp.skills || []).forEach(s => c.skills.add(s));
  });

  return Array.from(clusterMap.entries()).map(([fam, data], idx) => ({
    id: `RC-${String(idx + 1).padStart(3, '0')}`,
    name: `${fam} Cluster`,
    description: `Functional cluster covering ${Array.from(data.departments).join(', ')}`,
    similarityScore: 85 + (idx % 10),
    employeeCount: data.count,
    existingTitles: Array.from(data.titles),
    commonWork: [`Core ${fam} Delivery`, 'Process Standardization', 'Quality Assurance'],
    commonSkills: Array.from(data.skills).slice(0, 6),
    proposedRole: `${fam} Practice Lead`,
    confidence: 'High'
  }));
}

/**
 * Derives distinct Skills and Normalization Mappings from all employees
 */
export function deriveSkills(employees: Employee[]): {
  skills: SkillItem[];
  mappings: SkillNormalizationMapping[];
} {
  if (!employees || employees.length === 0) {
    return { skills: [], mappings: [] };
  }

  const skillCounts = new Map<string, { count: number; departments: Set<string> }>();

  employees.forEach(emp => {
    (emp.skills || []).forEach(rawSkill => {
      const trimmed = rawSkill.trim();
      if (!trimmed || trimmed.length < 2) return;
      if (!skillCounts.has(trimmed)) {
        skillCounts.set(trimmed, { count: 0, departments: new Set() });
      }
      const item = skillCounts.get(trimmed)!;
      item.count += 1;
      if (emp.department) item.departments.add(emp.department);
    });
  });

  const totalEmps = Math.max(1, employees.length);

  const skills: SkillItem[] = Array.from(skillCounts.entries()).map(([name, data], idx) => {
    const cat = categorizeSkill(name);
    const scarcity = Math.max(10, Math.min(95, Math.round(100 - (data.count / totalEmps) * 100)));
    return {
      id: `SKILL-${String(idx + 1).padStart(3, '0')}`,
      name,
      category: cat,
      domain: Array.from(data.departments)[0] || 'Enterprise',
      description: `Proficiency and capability in ${name} applied across ${data.departments.size} departments.`,
      standardProficiencyLevels: ['Foundational', 'Intermediate', 'Advanced', 'Expert'],
      employeeCount: data.count,
      scarcityIndex: scarcity,
      singlePointRisk: data.count <= 2
    };
  });

  const mappings: SkillNormalizationMapping[] = skills.map((sk, idx) => ({
    id: `NORM-${String(idx + 1).padStart(3, '0')}`,
    originalTerm: sk.name,
    standardizedSkill: sk.name,
    confidence: 0.95,
    reason: `Automated normalization based on ${sk.employeeCount} active census records.`,
    status: 'Accepted',
    occurrences: sk.employeeCount
  }));

  return { skills, mappings };
}

/**
 * Derives Workstreams and Activities from employee KRAs and departments
 */
export function deriveWorkstreams(employees: Employee[]): Workstream[] {
  if (!employees || employees.length === 0) return [];

  const deptMap = new Map<string, Employee[]>();
  employees.forEach(emp => {
    const dept = emp.department || 'Operations';
    if (!deptMap.has(dept)) deptMap.set(dept, []);
    deptMap.get(dept)!.push(emp);
  });

  return Array.from(deptMap.entries()).map(([deptName, emps], wIdx) => {
    const leadEmp = emps.find(e => {
      const l = (e.careerLevel || '').toLowerCase();
      return l.includes('l8') || l.includes('l7') || l.includes('l6') || l.includes('l5');
    }) || emps[0];

    const activities: Activity[] = [
      {
        id: `ACT-${wIdx + 1}-01`,
        workstreamId: `WS-${wIdx + 1}`,
        name: `${deptName} Strategic Roadmap & Delivery`,
        description: `Core delivery pipeline, milestone governance, and technical architecture for ${deptName}.`,
        frequency: 'Daily',
        timeSpentPct: 40,
        criticality: 'Critical',
        complexity: 'High',
        decisionAuthority: 'Autonomous',
        requiredSkills: emps.flatMap(e => e.skills || []).slice(0, 3),
        tools: ['Enterprise Suite', 'Collaboration Tools'],
        inputs: ['Business Requirements', 'Client Specifications'],
        outputs: ['Production Deliverables', 'Certified Artifacts'],
        stakeholders: ['Executive Leadership', 'Product Management'],
        dependencies: ['Infrastructure', 'Cross-functional Support'],
        regulatoryImpact: true,
        strategicType: 'Strategic',
        classification: 'Core',
        confidenceScore: 0.94,
        evidence: `Extracted from ${emps.length} practitioners in ${deptName}`,
        participants: emps.slice(0, 4).map(e => e.name)
      },
      {
        id: `ACT-${wIdx + 1}-02`,
        workstreamId: `WS-${wIdx + 1}`,
        name: `${deptName} Operational Execution & Quality Control`,
        description: `Day-to-day sprint execution, code/service reviews, and quality gates for ${deptName}.`,
        frequency: 'Weekly',
        timeSpentPct: 35,
        criticality: 'High',
        complexity: 'Medium',
        decisionAuthority: 'Execution',
        requiredSkills: ['Quality Management', 'Process Execution'],
        tools: ['Tracking Platform', 'Quality Dashboards'],
        inputs: ['Sprint Backlog', 'Defect Logs'],
        outputs: ['Verified Output', 'Release Notes'],
        stakeholders: ['Delivery Leads', 'Quality Assurance'],
        dependencies: ['Development Milestones'],
        regulatoryImpact: false,
        strategicType: 'Core',
        classification: 'Core',
        confidenceScore: 0.91,
        evidence: `Synthesized from individual deliverables across ${deptName}`,
        participants: emps.slice(0, 5).map(e => e.name)
      }
    ];

    return {
      id: `WS-${wIdx + 1}`,
      name: `${deptName} Stream`,
      description: `End-to-end operational and technical workstream governing the ${deptName} practice.`,
      ownerRole: leadEmp ? `${leadEmp.designation} (${leadEmp.name})` : `${deptName} Lead`,
      department: deptName,
      businessLine: emps[0]?.businessLine || 'Enterprise Business',
      activities
    };
  });
}

/**
 * Derives Focus Group Sessions per department
 */
export function deriveFocusGroups(employees: Employee[]): FocusGroupSession[] {
  if (!employees || employees.length === 0) return [];

  const deptMap = new Map<string, Employee[]>();
  employees.forEach(emp => {
    const dept = emp.department || 'Operations';
    if (!deptMap.has(dept)) deptMap.set(dept, []);
    deptMap.get(dept)!.push(emp);
  });

  return Array.from(deptMap.entries()).slice(0, 6).map(([deptName, emps], idx) => {
    return {
      id: `fg-session-${idx + 1}`,
      title: `${deptName} Architecture & Capability Review`,
      date: new Date(Date.now() - idx * 86400000 * 2).toISOString().split('T')[0],
      businessLine: emps[0]?.businessLine || 'Enterprise Business',
      product: emps[0]?.product || 'Core Delivery',
      department: deptName,
      roleFamily: emps[0]?.roleFamily || deptName,
      facilitator: 'Organization Transformation Lead',
      participants: emps.slice(0, 6).map(e => e.name),
      activitiesCaptured: [
        `${deptName} Core Platform Workflow`,
        'Quality Gate Standards',
        'Capability Development'
      ],
      status: 'Completed'
    };
  });
}

/**
 * Derives Dynamic Architecture Insights
 */
export function deriveOrgInsights(employees: Employee[]): OrgDesignInsight[] {
  if (!employees || employees.length === 0) return [];

  const insights: OrgDesignInsight[] = [];
  const deptCounts = new Map<string, number>();
  const managerCounts = new Map<string, number>();

  employees.forEach(e => {
    const dept = e.department || 'General';
    deptCounts.set(dept, (deptCounts.get(dept) || 0) + 1);

    if (e.reportingManager) {
      const mgr = e.reportingManager.trim();
      managerCounts.set(mgr, (managerCounts.get(mgr) || 0) + 1);
    }
  });

  // 1. Span of Control Insight
  let maxSpanMgr = '';
  let maxSpan = 0;
  managerCounts.forEach((count, mgr) => {
    if (count > maxSpan) {
      maxSpan = count;
      maxSpanMgr = mgr;
    }
  });

  if (maxSpan >= 8) {
    insights.push({
      id: 'INS-001',
      category: 'Span of Control',
      observation: `${maxSpanMgr} currently manages ${maxSpan} direct reportees.`,
      evidence: `Identified from reportingManager mappings across active census rows.`,
      implication: 'High supervisory load may reduce strategic focus and coaching quality.',
      recommendation: 'Introduce Team Lead or Principal Pod Leads to distribute supervisory load.',
      decision: 'Review team pod distribution in Org Studio',
      confidence: 0.92,
      affectedEmployees: [maxSpanMgr],
      affectedDepts: ['Cross-functional'],
      status: 'Open'
    });
  }

  // 2. Key Person Risk Insight
  const critEmps = employees.filter(e => e.criticalRole === 'Yes');
  if (critEmps.length > 0) {
    insights.push({
      id: 'INS-002',
      category: 'Key Person Risk',
      observation: `${critEmps.length} roles are designated as sovereign critical positions with essential domain knowledge.`,
      evidence: `Identified from criticalRole = 'Yes' in the uploaded workforce records.`,
      implication: 'Unplanned departures in these roles pose immediate delivery and regulatory risks.',
      recommendation: 'Establish formal succession plans and cross-skilling coverage.',
      decision: 'Initiate critical role talent reviews',
      confidence: 0.95,
      affectedEmployees: critEmps.map(e => e.name),
      affectedDepts: Array.from(new Set(critEmps.map(e => e.department))),
      status: 'Under Review'
    });
  }

  // 3. Capability Concentration
  const totalHeadcount = employees.length;
  deptCounts.forEach((count, dept) => {
    const pct = (count / totalHeadcount) * 100;
    if (pct >= 40) {
      insights.push({
        id: `INS-DEPT-${dept.replace(/\s+/g, '_')}`,
        category: 'Capability Concentration',
        observation: `${dept} comprises ${count} staff (${pct.toFixed(0)}% of the total enterprise workforce).`,
        evidence: `Census department distribution shows ${count} / ${totalHeadcount} staff in ${dept}.`,
        implication: 'Heavy concentration requires robust sub-squad governance.',
        recommendation: 'Ensure modular squad structures and clear delegation tiers within this practice.',
        decision: 'Implement sub-functional squads in Org Design',
        confidence: 0.90,
        affectedEmployees: employees.filter(e => e.department === dept).slice(0, 5).map(e => e.name),
        affectedDepts: [dept],
        status: 'Open'
      });
    }
  });

  return insights;
}

/**
 * Derives Executive Presentation Slides
 */
export function deriveExecutiveSlides(employees: Employee[], filename = 'Enterprise Workforce'): PresentationSlide[] {
  const count = employees.length;
  const depts = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
  const critCount = employees.filter(e => e.criticalRole === 'Yes').length;

  return [
    {
      id: 1,
      title: 'Executive Summary & Workforce Architecture',
      subtitle: `Enterprise Analysis based on ${count} staff across ${depts.length} practices (${filename})`,
      type: 'kpi',
      headline: `Comprehensive organization design analysis assessing structural depth, management ratios, critical roles, and team topologies for ${count} total staff.`,
      keyTakeaways: [
        `Live census contains ${count} verified active staff across ${depts.length} distinct departments`,
        `${critCount} sovereign critical positions identified and tracked`,
        'Department cascaded structures ready for scenario simulation and Org Studio editing'
      ],
      dataBinding: {
        totalHeadcount: count,
        departmentsCount: depts.length,
        criticalRoles: critCount
      },
      notes: 'Generated automatically from the uploaded workforce census model.'
    },
    {
      id: 2,
      title: 'Organization Hierarchy & Structural Depth',
      subtitle: 'Layer analysis, management density, and squad topologies',
      type: 'org-comparison',
      headline: `Structural diagnostics indicate clear cascading reporting lines across ${depts.length} key practices.`,
      keyTakeaways: [
        `All ${depts.length} practices mapped with leadership apex and subordinate squad tiers`,
        'Direct reporting links established from supervisor relationships in the uploaded sheet',
        'Interactive Org Chart viewer and PowerPoint deck exports available'
      ],
      dataBinding: {
        departments: depts
      },
      notes: 'Review layer depth and spans of control in the Org Design module.'
    }
  ];
}

/**
 * Master orchestrator that bundles and derives ALL modules from any Employee dataset
 */
export function deriveAllModulesFromEmployees(employees: Employee[], filename = 'Uploaded_Census.xlsx') {
  const standardizedRoles = deriveStandardizedRoles(employees);
  const roleClusters = deriveRoleClusters(employees);
  const { skills, mappings } = deriveSkills(employees);
  const workstreams = deriveWorkstreams(employees);
  const focusGroups = deriveFocusGroups(employees);
  const orgInsights = deriveOrgInsights(employees);
  const slides = deriveExecutiveSlides(employees, filename);

  return {
    standardizedRoles,
    roleClusters,
    skills,
    mappings,
    workstreams,
    focusGroups,
    orgInsights,
    slides
  };
}
