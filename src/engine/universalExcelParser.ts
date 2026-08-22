import * as XLSX from 'xlsx';

export interface UniversalOrgNode {
  id: string;
  name: string;
  designation: string;
  careerLevel: string;
  department: string;
  reportingManager: string | null;
  reportsToId: string | null;
  headcount: number;
  email?: string;
  location?: string;
  empId?: string;
  isVacant?: boolean;
  notes?: string;
  colorTheme?: string;
  subFunctional?: string;
  roleFamily?: string;
  subFamily?: string;
  gender?: string;
  age?: number;
  skills?: string[];
  perfRating?: number;
  potentialRating?: 'High' | 'Medium' | 'Low';
  nineBox?: string;
  criticalRole?: string;
  managementType?: string;
  // Calculated dynamically
  directReportIds?: string[];
  totalSubordinates?: number;
}

export interface ParseResult {
  nodes: UniversalOrgNode[];
  totalHeadcount: number;
  departments: string[];
  rootNodeId: string;
  fileName: string;
  warnings: string[];
}

/**
 * Fuzzy column key detector that checks exact, substring, and alphanumeric-cleaned matches.
 */
function findMatchingKey(row: Record<string, any>, possibleKeys: string[]): string | null {
  const keys = Object.keys(row);
  for (const p of possibleKeys) {
    const pLower = p.toLowerCase().trim();
    const pClean = pLower.replace(/[^a-z0-9]/g, '');
    
    // 1. Exact match
    const exact = keys.find(k => k.toLowerCase().trim() === pLower);
    if (exact) return exact;

    // 2. Cleaned alphanumeric match
    const cleanMatch = keys.find(k => k.toLowerCase().trim().replace(/[^a-z0-9]/g, '') === pClean);
    if (cleanMatch) return cleanMatch;

    // 3. Substring match
    const partial = keys.find(k => {
      const kClean = k.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      return kClean.includes(pClean) || pClean.includes(kClean);
    });
    if (partial) return partial;
  }
  return null;
}

/**
 * Known HR keywords used to identify header rows and census sheets
 */
const HR_HEADER_KEYWORDS = [
  'name', 'emp name', 'employee name', 'full name', 'staff', 'incumbent',
  'designation', 'job title', 'role', 'title', 'position',
  'department', 'dept', 'function', 'practice', 'division', 'team',
  'manager', 'reports to', 'reporting manager', 'supervisor', 'lead',
  'level', 'band', 'grade', 'tier', 'career level',
  'emp id', 'empid', 'id', 'code', 'employee id',
  'location', 'email', 'gender', 'skills', 'salary', 'rating'
];

/**
 * Normalizes career level into a standard tier string if raw input is simple
 */
function normalizeCareerLevel(rawLevel: string, designation: string): string {
  const l = (rawLevel || '').trim().toLowerCase();
  const d = (designation || '').trim().toLowerCase();

  if (l.includes('l10') || l.includes('l9') || d.includes('ceo') || d.includes('chief executive') || d.includes('president') || d.includes('managing director')) {
    return 'L9 / L10 – Executive Apex';
  }
  if (l.includes('l8') || l.includes('l7') || d.includes('vice president') || d.includes('vp') || d.includes('head') || d.includes('executive director')) {
    return 'L7 / L8 – VP / Executive';
  }
  if (l.includes('l6') || d.includes('director') || d.includes('principal') || d.includes('architect')) {
    return 'L6 – Director / Principal';
  }
  if (l.includes('l5') || d.includes('lead') || d.includes('manager') || d.includes('supervisor')) {
    return 'L5 – Lead / Manager';
  }
  if (l.includes('l4') || d.includes('senior') || d.includes('sr.') || d.includes('specialist')) {
    return 'L4 – Senior Specialist';
  }
  if (l.includes('l1') || l.includes('l2') || d.includes('trainee') || d.includes('intern') || d.includes('junior') || d.includes('associate')) {
    return 'L1 / L2 – Associate / Trainee';
  }
  return rawLevel || 'L3 – Professional';
}

/**
 * Parses ANY uploaded Excel workbook (.xlsx, .xls, .csv) with automatic sheet selection,
 * deep header-row discovery, fuzzy column matching, and hierarchy linking.
 */
export function parseAnyExcelWorkbook(data: ArrayBuffer | Uint8Array, fileName = 'Uploaded_Census.xlsx'): ParseResult {
  const workbook = XLSX.read(data, { type: 'array' });
  const warnings: string[] = [];

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('The workbook contains no sheets.');
  }

  // 1. Evaluate all sheets to find the best candidate sheet containing workforce census data
  let bestSheetName = workbook.SheetNames[0];
  let bestSheetMatrix: any[][] = [];
  let bestHeaderRowIdx = 0;
  let highestScore = -1;

  for (const name of workbook.SheetNames) {
    const ws = workbook.Sheets[name];
    if (!ws) continue;

    const matrix: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    if (!matrix || matrix.length === 0) continue;

    // Scan top 20 rows to find header row
    for (let r = 0; r < Math.min(20, matrix.length); r++) {
      const row = matrix[r];
      if (!Array.isArray(row) || row.length === 0) continue;

      let keywordMatches = 0;
      row.forEach(cell => {
        if (!cell) return;
        const cellStr = cell.toString().toLowerCase().trim();
        if (HR_HEADER_KEYWORDS.some(k => cellStr.includes(k) || k.includes(cellStr))) {
          keywordMatches++;
        }
      });

      // Bonus if sheet name contains typical census words
      const sheetNameBonus = /census|employee|workforce|staff|roster|data|headcount|collated|people/i.test(name) ? 3 : 0;
      const dataRowsCount = Math.max(0, matrix.length - (r + 1));
      const score = (keywordMatches * 10) + sheetNameBonus + Math.min(dataRowsCount, 100);

      if (score > highestScore && keywordMatches >= 2) {
        highestScore = score;
        bestSheetName = name;
        bestSheetMatrix = matrix;
        bestHeaderRowIdx = r;
      }
    }
  }

  // Fallback to first sheet if scoring didn't trigger
  if (bestSheetMatrix.length === 0) {
    bestSheetName = workbook.SheetNames[0];
    const ws = workbook.Sheets[bestSheetName];
    bestSheetMatrix = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    bestHeaderRowIdx = 0;
  }

  if (bestSheetMatrix.length === 0) {
    throw new Error('The uploaded spreadsheet contains no readable rows.');
  }

  // 2. Extract Header Row and build record objects
  const headerRow: string[] = (bestSheetMatrix[bestHeaderRowIdx] || []).map((c: any) => c ? c.toString().trim() : '');
  const dataRows = bestSheetMatrix.slice(bestHeaderRowIdx + 1);

  const rawRecords: Record<string, any>[] = [];
  dataRows.forEach(row => {
    if (!Array.isArray(row)) return;
    // Check if row is not completely blank
    const hasContent = row.some(cell => cell !== null && cell !== undefined && cell.toString().trim() !== '');
    if (!hasContent) return;

    const record: Record<string, any> = {};
    headerRow.forEach((h, colIdx) => {
      const key = h || `Column_${colIdx + 1}`;
      record[key] = row[colIdx] !== undefined ? row[colIdx] : '';
    });
    rawRecords.push(record);
  });

  if (rawRecords.length === 0) {
    throw new Error('No data rows found below the header row in sheet: ' + bestSheetName);
  }

  // 3. Detect column mappings from sample rows
  const sample = rawRecords[0] || {};
  const nameKey = findMatchingKey(sample, ['full name', 'employee name', 'emp name', 'name', 'incumbent', 'staff name', 'person', 'resource name', 'staff', 'first name']);
  const desigKey = findMatchingKey(sample, ['designation', 'job title', 'role', 'title', 'position', 'role title', 'designation name', 'job_title', 'current title']);
  const deptKey = findMatchingKey(sample, ['department', 'function', 'practice', 'division', 'business unit', 'bu', 'team', 'sub function', 'dept', 'dept name', 'org unit']);
  const subFuncKey = findMatchingKey(sample, ['sub function', 'sub functional', 'subfunction', 'stream', 'sub department', 'sub-dept', 'pod', 'squad', 'domain']);
  const roleFamKey = findMatchingKey(sample, ['role family', 'family', 'job family', 'discipline', 'job group']);
  const levelKey = findMatchingKey(sample, ['career level', 'career band', 'band', 'tier', 'level', 'grade', 'l-level', 'seniority', 'job level', 'cadre']);
  const managerKey = findMatchingKey(sample, ['reporting manager', 'reports to', 'manager', 'supervisor', 'manager name', 'reports_to', 'reporting_manager', 'parent', 'lead', 'head', 'line manager']);
  const idKey = findMatchingKey(sample, ['emp id', 'empid', 'id', 'employee id', 'code', 'emp code', 'staff id', 'badge']);
  const emailKey = findMatchingKey(sample, ['email', 'email address', 'mail', 'e-mail', 'official email']);
  const locationKey = findMatchingKey(sample, ['location', 'city', 'office', 'branch', 'work location', 'base location']);
  const countKey = findMatchingKey(sample, ['headcount', 'count', 'total', 'quantity', 'staff count', 'num']);
  const genderKey = findMatchingKey(sample, ['gender', 'sex']);
  const ageKey = findMatchingKey(sample, ['age', 'years old', 'dob']);
  const skillsKey = findMatchingKey(sample, ['skills', 'skillset', 'competencies', 'primary skills', 'technical skills', 'core skills']);
  const perfKey = findMatchingKey(sample, ['performance', 'perf rating', 'rating', 'performance rating', 'score', 'appraisal']);
  const critKey = findMatchingKey(sample, ['critical role', 'critical', 'key role', 'key talent', 'sovereign role', 'is critical']);
  const mgmtKey = findMatchingKey(sample, ['management type', 'people manager', 'manager type', 'ic/manager', 'role type', 'is manager']);

  if (!nameKey && !desigKey) {
    warnings.push('Could not detect standard "Name" or "Designation" columns. Ingesting raw columns with fallback mapping.');
  }

  // 4. Construct UniversalOrgNodes
  const nodes: UniversalOrgNode[] = [];
  const nameToIdMap = new Map<string, string>();
  const idToNodeIdMap = new Map<string, string>();

  rawRecords.forEach((row, idx) => {
    const rawName = nameKey && row[nameKey] ? String(row[nameKey]).trim() : (desigKey && row[desigKey] ? `Incumbent ${idx + 1}` : `Employee ${idx + 1}`);
    const rawDesig = desigKey && row[desigKey] ? String(row[desigKey]).trim() : (nameKey && row[nameKey] ? String(row[nameKey]).trim() : 'Specialist');
    const rawDept = deptKey && row[deptKey] ? String(row[deptKey]).trim() : 'Operations';
    const rawSubFunc = subFuncKey && row[subFuncKey] ? String(row[subFuncKey]).trim() : '';
    const rawRoleFam = roleFamKey && row[roleFamKey] ? String(row[roleFamKey]).trim() : rawDept;
    const rawLevel = normalizeCareerLevel(levelKey && row[levelKey] ? String(row[levelKey]) : '', rawDesig);
    const rawMgr = managerKey && row[managerKey] ? String(row[managerKey]).trim() : '';
    const rawId = idKey && row[idKey] ? String(row[idKey]).trim() : `EMP_${String(idx + 1).padStart(3, '0')}`;
    const rawEmail = emailKey && row[emailKey] ? String(row[emailKey]).trim() : '';
    const rawLocation = locationKey && row[locationKey] ? String(row[locationKey]).trim() : 'Main HQ';
    const rawHeadcount = countKey && row[countKey] ? parseInt(row[countKey], 10) || 1 : 1;
    const rawGender = genderKey && row[genderKey] ? String(row[genderKey]).trim() : 'Other';
    const rawAge = ageKey && row[ageKey] ? parseInt(row[ageKey], 10) || 32 : 32;
    const rawSkillsStr = skillsKey && row[skillsKey] ? String(row[skillsKey]).trim() : '';
    const rawSkills = rawSkillsStr ? rawSkillsStr.split(/[,;\n\r/]+/).map(s => s.trim()).filter(Boolean) : ['Domain Specialist'];
    const rawPerf = perfKey && row[perfKey] ? parseFloat(row[perfKey]) || 3.5 : 3.5;
    const rawCrit = critKey && row[critKey] ? (String(row[critKey]).toLowerCase().startsWith('y') ? 'Yes' : 'No') : 'No';
    const rawMgmt = mgmtKey && row[mgmtKey] ? String(row[mgmtKey]).trim() : (rawMgr ? 'Individual Contributor' : 'People Manager');

    // Check if vacant
    const isVacant = rawName.toLowerCase().includes('vacant') || rawName.toLowerCase().includes('to be hired') || rawName.toLowerCase().includes('tbd');

    const nodeId = `NODE_${idx + 1}_${rawId.replace(/[^a-zA-Z0-9]/g, '_')}`;

    if (rawName) {
      nameToIdMap.set(rawName.toLowerCase().trim(), nodeId);
    }
    if (rawId) {
      idToNodeIdMap.set(rawId.toLowerCase().trim(), nodeId);
    }

    nodes.push({
      id: nodeId,
      name: rawName,
      designation: rawDesig,
      careerLevel: rawLevel,
      department: rawDept,
      subFunctional: rawSubFunc,
      roleFamily: rawRoleFam,
      subFamily: rawSubFunc || rawRoleFam,
      reportingManager: rawMgr || null,
      reportsToId: null, // Resolved in step 5
      headcount: rawHeadcount,
      email: rawEmail,
      location: rawLocation,
      empId: rawId,
      gender: rawGender,
      age: rawAge,
      skills: rawSkills,
      perfRating: rawPerf,
      criticalRole: rawCrit,
      managementType: rawMgmt,
      isVacant,
      notes: ''
    });
  });

  // 5. Resolve reporting manager links
  nodes.forEach(node => {
    if (!node.reportingManager) return;

    const mgrStr = node.reportingManager.toLowerCase().trim();

    // 1. Direct ID match
    if (idToNodeIdMap.has(mgrStr)) {
      node.reportsToId = idToNodeIdMap.get(mgrStr)!;
      return;
    }

    // 2. Direct exact name lookup
    if (nameToIdMap.has(mgrStr)) {
      node.reportsToId = nameToIdMap.get(mgrStr)!;
      return;
    }

    // 3. Name matching without punctuation / honorifics
    const cleanMgr = mgrStr.replace(/^(mr\.|ms\.|dr\.|mrs\.)\s+/i, '').replace(/[^a-z0-9\s]/g, '').trim();
    for (const [name, id] of nameToIdMap.entries()) {
      const cleanName = name.replace(/^(mr\.|ms\.|dr\.|mrs\.)\s+/i, '').replace(/[^a-z0-9\s]/g, '').trim();
      if (cleanName === cleanMgr) {
        node.reportsToId = id;
        return;
      }
    }

    // 4. Token-based matching (e.g. "First Last" in "First Middle Last")
    const mgrTokens = cleanMgr.split(/\s+/).filter(t => t.length > 2);
    if (mgrTokens.length > 0) {
      for (const [name, id] of nameToIdMap.entries()) {
        const nameTokens = name.toLowerCase().split(/\s+/).filter(t => t.length > 2);
        const matchAll = mgrTokens.every(token => nameTokens.includes(token));
        if (matchAll) {
          node.reportsToId = id;
          return;
        }
      }
    }
  });

  // Find root node (highest executive / node without manager)
  const rootNode = nodes.find(n => !n.reportsToId && (
    n.designation.toLowerCase().includes('ceo') ||
    n.designation.toLowerCase().includes('chief executive') ||
    n.designation.toLowerCase().includes('managing director') ||
    n.designation.toLowerCase().includes('president')
  )) || nodes.find(n => !n.reportsToId) || nodes[0];

  const rootNodeId = rootNode?.id || (nodes[0]?.id ?? 'NODE_ROOT');

  // Compute direct and total subordinates count
  calculateHierarchyMetrics(nodes);

  const departments = Array.from(new Set(nodes.map(n => n.department).filter(Boolean))).sort();
  const totalHeadcount = nodes.reduce((sum, n) => sum + (n.headcount || 1), 0);

  return {
    nodes,
    totalHeadcount,
    departments,
    rootNodeId,
    fileName,
    warnings
  };
}

/**
 * Calculates direct and indirect subordinate counts for every node in the graph with memoization.
 */
export function calculateHierarchyMetrics(nodes: UniversalOrgNode[]): void {
  const nodeMap = new Map<string, UniversalOrgNode>();
  nodes.forEach(n => {
    n.directReportIds = [];
    n.totalSubordinates = 0;
    nodeMap.set(n.id, n);
  });

  // Populate directReportIds
  nodes.forEach(n => {
    if (n.reportsToId && nodeMap.has(n.reportsToId) && n.reportsToId !== n.id) {
      const parent = nodeMap.get(n.reportsToId)!;
      parent.directReportIds = parent.directReportIds || [];
      if (!parent.directReportIds.includes(n.id)) {
        parent.directReportIds.push(n.id);
      }
    }
  });

  const memo = new Map<string, number>();

  // Recursively calculate total subordinates with memoization
  function getSubordinatesCount(nodeId: string, visited = new Set<string>()): number {
    if (memo.has(nodeId)) return memo.get(nodeId)!;
    if (visited.has(nodeId)) return 0; // Prevent cycle loops
    visited.add(nodeId);

    const node = nodeMap.get(nodeId);
    if (!node || !node.directReportIds || node.directReportIds.length === 0) {
      memo.set(nodeId, 0);
      if (node) node.totalSubordinates = 0;
      return 0;
    }

    let count = 0;
    node.directReportIds.forEach(childId => {
      const child = nodeMap.get(childId);
      if (child) {
        count += child.headcount + getSubordinatesCount(childId, new Set(visited));
      }
    });

    memo.set(nodeId, count);
    node.totalSubordinates = count;
    return count;
  }

  nodes.forEach(n => {
    getSubordinatesCount(n.id);
  });
}
