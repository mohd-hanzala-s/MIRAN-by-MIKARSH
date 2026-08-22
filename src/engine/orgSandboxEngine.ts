import * as XLSX from 'xlsx';
import pptxgen from 'pptxgenjs';

export interface DraftOrgRole {
  id: string;
  title: string;
  department: string;
  careerLevel: string;
  reportsToId: string | null;
  headcount: number;
  scope?: string;
  isCustom?: boolean;
}

/**
 * Initial Baseline Hierarchy Nodes (201 Census Aligned)
 */
export const BASELINE_DRAFT_ROLES: DraftOrgRole[] = [
  // Tier 0: Executive Apex
  {
    id: 'ROLE_CEO',
    title: 'Chief Executive Officer (CEO)',
    department: 'Executive Office',
    careerLevel: 'L10 / L9 Executive',
    reportsToId: null,
    headcount: 1,
    scope: 'Overall Enterprise Leadership, Sovereign Mandates & Board Governance'
  },
  {
    id: 'ROLE_BUSINESS_HEAD',
    title: 'Business Head (L9 / L8)',
    department: 'Executive Office',
    careerLevel: 'L9 / L8 Executive',
    reportsToId: 'ROLE_CEO',
    headcount: 1,
    scope: 'Executive Vice President — SupTech P&L & Operational Governance'
  },

  // Tier 1: Department Heads (All report to Business Head)
  {
    id: 'ROLE_HEAD_TECH',
    title: 'Head Delivery (Technology)',
    department: 'Technology',
    careerLevel: 'L7 Executive',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Platform Architecture, Engineering Delivery & Cloud Operations'
  },
  {
    id: 'ROLE_HEAD_XBRL',
    title: 'Head Consulting (XBRL)',
    department: 'XBRL Consulting',
    careerLevel: 'L7 Executive',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Taxonomy Engineering, DTS Validation & Statutory Filing Services'
  },
  {
    id: 'ROLE_HEAD_QA',
    title: 'QA Manager & Lead Architect',
    department: 'Quality Assurance',
    careerLevel: 'L5 / L6 Lead',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 2,
    scope: 'Automated CI/CD Test Pipelines & Quality Assurance Governance'
  },
  {
    id: 'ROLE_VP_SALES',
    title: 'Vice President Sales',
    department: 'Sales',
    careerLevel: 'L8 Executive',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Global Sovereign Accounts & Central Bank Pursuits'
  },
  {
    id: 'ROLE_HEAD_MKTG',
    title: 'Product Marketing Manager',
    department: 'Marketing',
    careerLevel: 'L5 Lead',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Brand Positioning, Market Intelligence & GTM Strategy'
  },
  {
    id: 'ROLE_HEAD_DESIGN',
    title: 'Senior UI/UX Designer',
    department: 'Design',
    careerLevel: 'L4 Lead',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Design System Architecture & Usability Prototyping'
  },
  {
    id: 'ROLE_HEAD_SUPPORT',
    title: 'Team Lead Customer Support',
    department: 'Support',
    careerLevel: 'L5 Lead',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 2,
    scope: 'Client SLA Governance, Ticket Triaging & Support Operations'
  },
  {
    id: 'ROLE_HEAD_CONTENT',
    title: 'Data Analyst Manager',
    department: 'India Content',
    careerLevel: 'L5 Lead',
    reportsToId: 'ROLE_BUSINESS_HEAD',
    headcount: 1,
    scope: 'Regulatory Rulebase & Market Research Operations'
  },

  // Tier 2: Technology PMO & Governance (Reports to Head Delivery)
  {
    id: 'ROLE_TECH_PMO',
    title: 'Senior Project Manager / Principal Software Engineer',
    department: 'Technology',
    careerLevel: 'L6 Directorship',
    reportsToId: 'ROLE_HEAD_TECH',
    headcount: 2,
    scope: 'Sprint Program Management, Release Governance & Scrum Architecture'
  },

  // Tier 3: Technology Squad Leads
  {
    id: 'ROLE_TECH_LEAD_DEV',
    title: 'Lead Software Engineer / Tech Lead',
    department: 'Technology',
    careerLevel: 'L5 Squad Lead',
    reportsToId: 'ROLE_TECH_PMO',
    headcount: 13,
    scope: 'Core Microservices & Platform Module Leadership'
  },
  {
    id: 'ROLE_TECH_LEAD_PM',
    title: 'Project Manager / Delivery Lead',
    department: 'Technology',
    careerLevel: 'L5 Squad Lead',
    reportsToId: 'ROLE_TECH_PMO',
    headcount: 10,
    scope: 'Sprint Delivery Coordination & Business Requirements'
  },
  {
    id: 'ROLE_TECH_LEAD_ARCH',
    title: 'Solution Architect / Program Lead',
    department: 'Technology',
    careerLevel: 'L5 Squad Lead',
    reportsToId: 'ROLE_TECH_PMO',
    headcount: 3,
    scope: 'Enterprise Integration & Cloud Infrastructure'
  },

  // Tier 4: Technology Senior Specialists
  {
    id: 'ROLE_TECH_SR_ENG',
    title: 'Senior Software Engineer',
    department: 'Technology',
    careerLevel: 'L4 Senior Specialist',
    reportsToId: 'ROLE_TECH_LEAD_DEV',
    headcount: 25,
    scope: 'Autonomous Complex Component & Microservices Builds'
  },
  {
    id: 'ROLE_TECH_SR_BA',
    title: 'Senior Business Analyst',
    department: 'Technology',
    careerLevel: 'L4 Senior Specialist',
    reportsToId: 'ROLE_TECH_LEAD_PM',
    headcount: 2,
    scope: 'Functional Requirement Specs & Client Gap Analysis'
  },
  {
    id: 'ROLE_TECH_ARCH',
    title: 'Technical Architect',
    department: 'Technology',
    careerLevel: 'L4 Senior Specialist',
    reportsToId: 'ROLE_TECH_LEAD_ARCH',
    headcount: 6,
    scope: 'Data Modeling, Security Governance & High-Throughput Pipelines'
  },

  // Tier 5: Technology Associates & ICs
  {
    id: 'ROLE_TECH_ENG',
    title: 'Software Engineer & Junior Developers',
    department: 'Technology',
    careerLevel: 'L1–L3 Associate',
    reportsToId: 'ROLE_TECH_SR_ENG',
    headcount: 38,
    scope: 'Feature Implementation, Code Development & Unit Testing'
  },
  {
    id: 'ROLE_TECH_BA',
    title: 'Business Analyst',
    department: 'Technology',
    careerLevel: 'L1–L3 Associate',
    reportsToId: 'ROLE_TECH_SR_BA',
    headcount: 10,
    scope: 'Documentation, Workflow Diagrams & User Story Authoring'
  },
  {
    id: 'ROLE_TECH_TRAINEE',
    title: 'Trainee Software Engineer, Interns & Consultants',
    department: 'Technology',
    careerLevel: 'L1–L3 Associate',
    reportsToId: 'ROLE_TECH_ARCH',
    headcount: 17,
    scope: 'Defect Resolution, Test Execution & Platform Support'
  },

  // XBRL Consulting Tiers
  {
    id: 'ROLE_XBRL_LEAD',
    title: 'Lead Consultant',
    department: 'XBRL Consulting',
    careerLevel: 'L5 Squad Lead',
    reportsToId: 'ROLE_HEAD_XBRL',
    headcount: 3,
    scope: 'Taxonomy Modeling & DTS Architecture Leadership'
  },
  {
    id: 'ROLE_XBRL_SR',
    title: 'Senior Analyst & Senior Consultants',
    department: 'XBRL Consulting',
    careerLevel: 'L4 Senior Specialist',
    reportsToId: 'ROLE_XBRL_LEAD',
    headcount: 7,
    scope: 'Formula Linkbase Authoring & Sovereign Regulatory Rules'
  },
  {
    id: 'ROLE_XBRL_ASSOC',
    title: 'Consultant, Conversion Specialist & Analysts',
    department: 'XBRL Consulting',
    careerLevel: 'L1–L3 Associate',
    reportsToId: 'ROLE_XBRL_SR',
    headcount: 19,
    scope: 'Financial Data Tagging & Validation Quality Assurance'
  },

  // Quality Assurance Tiers
  {
    id: 'ROLE_QA_SR',
    title: 'Senior QA - Engineer',
    department: 'Quality Assurance',
    careerLevel: 'L4 Senior Specialist',
    reportsToId: 'ROLE_HEAD_QA',
    headcount: 4,
    scope: 'Automated Test Scripts & Performance Regression'
  },
  {
    id: 'ROLE_QA_ASSOC',
    title: 'QA Engineer, Trainees & Interns',
    department: 'Quality Assurance',
    careerLevel: 'L1–L3 Associate',
    reportsToId: 'ROLE_QA_SR',
    headcount: 14,
    scope: 'Sprint Test Execution, Defect Triaging & API Validation'
  },

  // Sales Tiers
  {
    id: 'ROLE_SALES_MGR',
    title: 'Senior Manager Pre-Sales & Sales Managers',
    department: 'Sales',
    careerLevel: 'L5 / L6 Lead',
    reportsToId: 'ROLE_VP_SALES',
    headcount: 3,
    scope: 'Client Demonstrations, Solution Proposals & RFP Responses'
  },
  {
    id: 'ROLE_SALES_ASSOC',
    title: 'Senior Sales Executive, Consultant & Interns',
    department: 'Sales',
    careerLevel: 'L1–L4 Associate',
    reportsToId: 'ROLE_SALES_MGR',
    headcount: 4,
    scope: 'Pipeline Generation, Market Intelligence & Commercial Support'
  },

  // Marketing Tiers
  {
    id: 'ROLE_MKTG_TEAM',
    title: 'Manager-Content, Senior Designer & Lead Gen',
    department: 'Marketing',
    careerLevel: 'L3–L5 Associate',
    reportsToId: 'ROLE_HEAD_MKTG',
    headcount: 3,
    scope: 'Content Strategy, Visual Assets & Inbound Lead Generation'
  },

  // Design Tiers
  {
    id: 'ROLE_DESIGN_ASSOC',
    title: 'UI Developer',
    department: 'Design',
    careerLevel: 'L3 Associate',
    reportsToId: 'ROLE_HEAD_DESIGN',
    headcount: 1,
    scope: 'Component Library Coding & Responsive Viewport Styling'
  },

  // Support Tiers
  {
    id: 'ROLE_SUPPORT_TEAM',
    title: 'Client Solutions Executive & Tech Support',
    department: 'Support',
    careerLevel: 'L3 Associate',
    reportsToId: 'ROLE_HEAD_SUPPORT',
    headcount: 8,
    scope: '24/7 Incident Resolution, SLA Monitoring & Client Communication'
  }
];

/**
 * Export Draft Scenario to Excel (.xlsx) and trigger browser download
 */
export function exportDraftToExcel(
  draftRoles: DraftOrgRole[],
  filename = 'ORBIT_Custom_Org_Scenario_Draft.xlsx'
): void {
  const wb = XLSX.utils.book_new();

  // Tab 1: Structured Hierarchy (PPT & Modeling Ready)
  const hierarchyRows = draftRoles.map(r => {
    const parent = draftRoles.find(p => p.id === r.reportsToId);
    return {
      'Role ID': r.id,
      'Role / Job Title': r.title,
      'Department': r.department,
      'Career Level Band': r.careerLevel,
      'Reports To (Parent Role)': parent ? parent.title : 'None (Top Apex)',
      'Headcount (Staff)': r.headcount,
      'Scope / Accountabilities': r.scope || 'Functional domain execution & delivery.'
    };
  });
  const ws1 = XLSX.utils.json_to_sheet(hierarchyRows);
  XLSX.utils.book_append_sheet(wb, ws1, 'Draft Org Hierarchy');

  // Tab 2: Department Headcount & Rollup Summary
  const deptMap: Record<string, { totalHeadcount: number; rolesCount: number; levels: Record<string, number> }> = {};
  draftRoles.forEach(r => {
    if (!deptMap[r.department]) {
      deptMap[r.department] = { totalHeadcount: 0, rolesCount: 0, levels: {} };
    }
    deptMap[r.department].totalHeadcount += r.headcount;
    deptMap[r.department].rolesCount += 1;
    deptMap[r.department].levels[r.careerLevel] = (deptMap[r.department].levels[r.careerLevel] || 0) + r.headcount;
  });

  const deptSummaryRows = Object.entries(deptMap).map(([dept, data]) => ({
    'Department': dept,
    'Total Allocated Headcount': data.totalHeadcount,
    'Distinct Roles': data.rolesCount,
    'Executive / Lead Headcount': Object.entries(data.levels)
      .filter(([lvl]) => lvl.includes('L5') || lvl.includes('L6') || lvl.includes('L7') || lvl.includes('L8') || lvl.includes('L9') || lvl.includes('L10'))
      .reduce((a, [, c]) => a + c, 0),
    'Specialist / IC Headcount': Object.entries(data.levels)
      .filter(([lvl]) => !lvl.includes('L5') && !lvl.includes('L6') && !lvl.includes('L7') && !lvl.includes('L8') && !lvl.includes('L9') && !lvl.includes('L10'))
      .reduce((a, [, c]) => a + c, 0)
  }));
  const ws2 = XLSX.utils.json_to_sheet(deptSummaryRows);
  XLSX.utils.book_append_sheet(wb, ws2, 'Department Summary');

  // Tab 3: Detailed Roles Roster
  const rosterRows = draftRoles.map(r => ({
    'Role ID': r.id,
    'Title': r.title,
    'Department': r.department,
    'Level': r.careerLevel,
    'Headcount': r.headcount,
    'Parent Role ID': r.reportsToId || 'N/A'
  }));
  const ws3 = XLSX.utils.json_to_sheet(rosterRows);
  XLSX.utils.book_append_sheet(wb, ws3, 'Role Roster');

  // Trigger download (saves into user's Downloads folder)
  XLSX.writeFile(wb, filename);
}

/**
 * Parse an uploaded custom Org Excel file and restore the Draft Roles
 */
export function parseDraftExcelWorkbook(fileBuffer: ArrayBuffer): DraftOrgRole[] {
  const wb = XLSX.read(fileBuffer, { type: 'array' });
  const sheetName = wb.SheetNames.find(n => n.toLowerCase().includes('hierarchy') || n.toLowerCase().includes('draft') || n.toLowerCase().includes('role')) || wb.SheetNames[0];

  const ws = wb.Sheets[sheetName];
  if (!ws) throw new Error('No valid worksheet found in uploaded file.');

  const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
  if (!rows || rows.length === 0) throw new Error('Worksheet is empty.');

  const parsedRoles: DraftOrgRole[] = [];
  const titleToIdMap = new Map<string, string>();

  rows.forEach((r, idx) => {
    const title = r['Role / Job Title'] || r['Title'] || r['Job Title'] || r['Role'] || `Role ${idx + 1}`;
    const id = r['Role ID'] || `ROLE_CUSTOM_${idx + 1}`;
    titleToIdMap.set(title.toLowerCase().trim(), id);
  });

  rows.forEach((r, idx) => {
    const title = (r['Role / Job Title'] || r['Title'] || r['Job Title'] || r['Role'] || `Role ${idx + 1}`).toString().trim();
    const id = r['Role ID'] || `ROLE_CUSTOM_${idx + 1}`;
    const dept = (r['Department'] || r['Functional Department'] || 'General').toString().trim();
    const level = (r['Career Level Band'] || r['Level'] || r['Career Band'] || 'L4 Senior Specialist').toString().trim();
    const countVal = Number(r['Headcount (Staff)'] || r['Headcount'] || r['Staff'] || 1);
    const headcount = isNaN(countVal) || countVal <= 0 ? 1 : countVal;
    const scope = (r['Scope / Accountabilities'] || r['Scope'] || r['Accountabilities'] || '').toString().trim();

    const parentRaw = (r['Reports To (Parent Role)'] || r['Reports To'] || r['Parent Role ID'] || '').toString().trim();
    let reportsToId: string | null = null;
    if (parentRaw && parentRaw.toLowerCase() !== 'none (top apex)' && parentRaw.toLowerCase() !== 'none' && parentRaw.toLowerCase() !== 'n/a') {
      reportsToId = titleToIdMap.get(parentRaw.toLowerCase()) || (parentRaw.startsWith('ROLE_') ? parentRaw : 'ROLE_BUSINESS_HEAD');
    }

    parsedRoles.push({
      id,
      title,
      department: dept,
      careerLevel: level,
      reportsToId,
      headcount,
      scope,
      isCustom: true
    });
  });

  return parsedRoles;
}

/**
 * Export Custom Draft Scenario to 20" x 11.25" PowerPoint Deck
 */
export async function exportDraftOrgChartsPptx(
  draftRoles: DraftOrgRole[],
  scenarioTitle = 'Custom Organization Design Scenario'
): Promise<void> {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'CUSTOM_20x11_25', width: 20.0, height: 11.25 });
  pptx.layout = 'CUSTOM_20x11_25';

  pptx.author = 'ORBIT Platform — Org Studio';
  pptx.title = `ORBIT — ${scenarioTitle} Presentation`;

  const totalStaff = draftRoles.reduce((a, r) => a + r.headcount, 0);

  // Slide 1: Cover
  const cover = pptx.addSlide();
  cover.background = { color: '0A0E1A' };

  cover.addShape('roundRect', {
    x: 1.2, y: 1.5, w: 3.5, h: 0.4,
    fill: { color: '1E293B' }, line: { color: '3B82F6', width: 1 }
  });
  cover.addText('ORBIT ORG STUDIO  •  SCENARIO DRAFT', {
    x: 1.2, y: 1.5, w: 3.5, h: 0.4,
    fontSize: 11, bold: true, align: 'center', color: '60A5FA', fontFace: 'Arial'
  });

  cover.addText(scenarioTitle, {
    x: 1.2, y: 2.1, w: 17.5, h: 1.8,
    fontSize: 38, bold: true, color: 'FFFFFF', fontFace: 'Arial'
  });

  cover.addText(`Role-based Architecture Model  |  Total Headcount: ${totalStaff}  |  Custom Modeling Environment`, {
    x: 1.2, y: 4.2, w: 17.5, h: 0.6,
    fontSize: 16, color: '94A3B8', fontFace: 'Arial'
  });

  // Slide 2: Overall Draft Tree
  const s2 = pptx.addSlide();
  s2.background = { color: 'F8FAFC' };

  s2.addText('ORBIT INTELLIGENCE — CUSTOM ORG SCENARIO', {
    x: 1.0, y: 0.45, w: 14.0, h: 0.35, fontSize: 11, bold: true, color: '4F46E5', fontFace: 'Arial'
  });
  s2.addText('Custom Organization Hierarchy — Full Tree Model', {
    x: 1.0, y: 0.85, w: 14.5, h: 0.55, fontSize: 22, bold: true, color: '0F172A', fontFace: 'Arial'
  });

  // Top Node: CEO / Business Head
  const ceoRole = draftRoles.find(r => r.id === 'ROLE_CEO') || draftRoles[0];
  const bHeadRole = draftRoles.find(r => r.id === 'ROLE_BUSINESS_HEAD') || draftRoles[1] || draftRoles[0];

  // Draw CEO Box
  s2.addShape('roundRect', { x: 7.2, y: 1.6, w: 5.6, h: 1.15, fill: { color: 'FFFFFF' }, line: { color: '4F46E5', width: 2 } });
  s2.addShape('roundRect', { x: 7.2, y: 1.6, w: 5.6, h: 0.1, fill: { color: '4F46E5' }, line: { color: '4F46E5', width: 0 } });
  s2.addText([
    { text: `${ceoRole.careerLevel.toUpperCase()}  •  ${ceoRole.headcount} Staff\n`, options: { fontSize: 9, bold: true, color: '4F46E5' } },
    { text: `${ceoRole.title}\n`, options: { fontSize: 13, bold: true, color: '0F172A' } },
    { text: ceoRole.scope || 'Executive Enterprise Leadership', options: { fontSize: 8.5, color: '64748B' } }
  ], { x: 7.3, y: 1.7, w: 5.4, h: 1.0, align: 'center', valign: 'middle', fontFace: 'Arial' });

  // Stem to Business Head
  s2.addShape('line', { x: 10.0, y: 2.75, w: 0, h: 0.35, line: { color: '4F46E5', width: 2.2 } });

  // Draw Business Head Box
  s2.addShape('roundRect', { x: 6.8, y: 3.1, w: 6.4, h: 1.2, fill: { color: 'EEF2FF' }, line: { color: '6366F1', width: 2 } });
  s2.addShape('roundRect', { x: 6.8, y: 3.1, w: 6.4, h: 0.1, fill: { color: '6366F1' }, line: { color: '6366F1', width: 0 } });
  s2.addText([
    { text: `${bHeadRole.careerLevel.toUpperCase()}  •  ${totalStaff} Staff Governed\n`, options: { fontSize: 9.5, bold: true, color: '4F46E5' } },
    { text: `${bHeadRole.title}\n`, options: { fontSize: 14, bold: true, color: '1E1B4B' } },
    { text: bHeadRole.scope || 'EVP — SupTech Operations & P&L', options: { fontSize: 9, color: '64748B' } }
  ], { x: 6.9, y: 3.2, w: 6.2, h: 1.05, align: 'center', valign: 'middle', fontFace: 'Arial' });

  // Stem to Bus Bar
  s2.addShape('line', { x: 10.0, y: 4.3, w: 0, h: 0.35, line: { color: '4F46E5', width: 2.2 } });

  // Horizontal Bus Bar
  s2.addShape('line', { x: 1.5, y: 4.65, w: 17.0, h: 0, line: { color: '4F46E5', width: 2.2 } });

  // Group child roles under Business Head by department
  const deptRoles = draftRoles.filter(r => r.reportsToId === 'ROLE_BUSINESS_HEAD' || (r.id !== 'ROLE_CEO' && r.id !== 'ROLE_BUSINESS_HEAD' && !r.reportsToId));
  const deptsToShow = deptRoles.length > 0 ? deptRoles : draftRoles.slice(2, 10);

  deptsToShow.slice(0, 8).forEach((d, idx) => {
    const cardW = 4.2;
    const cardH = 2.4;
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const x = 1.1 + col * 4.55;
    const y = 5.0 + row * 2.75;

    if (row === 0) {
      s2.addShape('line', { x: x + cardW / 2, y: 4.65, w: 0, h: 0.35, line: { color: '4F46E5', width: 1.8 } });
    }

    const children = draftRoles.filter(c => c.reportsToId === d.id);
    const deptHeadcount = d.headcount + children.reduce((a, b) => a + b.headcount, 0);

    s2.addShape('roundRect', { x, y, w: cardW, h: cardH, fill: { color: 'FFFFFF' }, line: { color: 'CBD5E1', width: 1.5 } });
    s2.addShape('roundRect', { x, y, w: cardW, h: 0.1, fill: { color: '3B82F6' }, line: { color: '3B82F6', width: 0 } });
    s2.addText([
      { text: `${d.department.toUpperCase()}  •  ${deptHeadcount} Headcount\n`, options: { fontSize: 9, bold: true, color: '3B82F6' } },
      { text: `${d.title}\n`, options: { fontSize: 12.5, bold: true, color: '0F172A' } },
      { text: `${d.careerLevel}  |  ${d.scope || 'Practice Leadership'}`, options: { fontSize: 8.5, color: '64748B' } }
    ], { x: x + 0.15, y: y + 0.15, w: cardW - 0.3, h: cardH - 0.3, align: 'center', valign: 'middle', fontFace: 'Arial' });
  });

  const filename = `ORBIT_Custom_Scenario_${new Date().toISOString().slice(0, 10)}.pptx`;
  await pptx.writeFile({ fileName: filename });
}
