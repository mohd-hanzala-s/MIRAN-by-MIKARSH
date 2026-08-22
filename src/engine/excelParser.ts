import * as xlsx from 'xlsx';
import { Employee } from '../types';

export interface ParsedWorkbookResult {
  employees: Employee[];
  sheetName: string;
  totalRowsScanned: number;
  headersDetected: string[];
}

// Normalize column header keys
function cleanHeader(h: any): string {
  if (!h) return '';
  return h.toString().toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function parseExcelWorkbook(fileBuffer: ArrayBuffer | Uint8Array): ParsedWorkbookResult {
  const wb = xlsx.read(fileBuffer, { type: 'array' });
  
  // Prefer sheet named 'collated' or first sheet
  let targetSheetName = wb.SheetNames[0];
  for (const name of wb.SheetNames) {
    if (name.toLowerCase().includes('collat') || name.toLowerCase().includes('workforce') || name.toLowerCase().includes('employee')) {
      targetSheetName = name;
      break;
    }
  }

  const ws = wb.Sheets[targetSheetName];
  if (!ws) {
    throw new Error('No valid worksheet found in the uploaded workbook.');
  }

  const rows: any[][] = xlsx.utils.sheet_to_json(ws, { header: 1, defval: '' });
  if (!rows || rows.length === 0) {
    throw new Error('Worksheet is empty.');
  }

  let currentRatingManager = '';
  const employees: Employee[] = [];
  const empMap = new Map<string, Employee>();
  let headersDetected: string[] = [];

  // Scan rows to find headers and records
  rows.forEach((r, idx) => {
    const rowStr = r.map(c => (c ? c.toString().trim() : '')).join(' ');
    
    // Check if this is a header or subheader row
    const hasEmpIdHeader = r.some(c => cleanHeader(c) === 'empid' || cleanHeader(c) === 'employeeid');
    const hasNameHeader = r.some(c => cleanHeader(c) === 'employeename' || cleanHeader(c) === 'name');

    if (hasEmpIdHeader && hasNameHeader) {
      if (r[0] && !r[0].toString().includes('Business Heads') && cleanHeader(r[0]) !== 'ratingmanager') {
        currentRatingManager = r[0].toString().trim();
      }
      if (headersDetected.length === 0) {
        headersDetected = r.map(c => (c ? c.toString().trim() : '')).filter(Boolean);
      }
      return;
    }

    if (r[0] && r[0].toString().includes('Business Heads') && !r[1]) {
      return;
    }

    // Try finding employee ID column and Name column
    let empId = '';
    let empName = '';

    // Standard column index checks
    if (r[1] && r[1].toString().trim().startsWith('IRIS')) {
      empId = r[1].toString().trim();
      empName = r[4] ? r[4].toString().trim() : '';
    } else {
      // Dynamic scan if column layout differs
      for (let i = 0; i < Math.min(10, r.length); i++) {
        const val = r[i] ? r[i].toString().trim() : '';
        if (/^IRIS[A-Z0-9]+$/i.test(val) || /^EMP[0-9]+$/i.test(val) || (val.length >= 4 && /^[A-Z0-9_-]{4,10}$/i.test(val) && !empId && i < 3)) {
          empId = val;
        }
      }
      if (r[4] && typeof r[4] === 'string' && r[4].trim().length > 2) {
        empName = r[4].trim();
      } else if (r[3] && typeof r[3] === 'string' && !['active', 'employee', 'male', 'female'].includes(r[3].toLowerCase())) {
        empName = r[3].trim();
      }
    }

    if (!empId || !empName || empId.toLowerCase() === 'emp id' || empName.toLowerCase() === 'employee name') {
      return;
    }

    // Deduplicate
    if (empMap.has(empId)) {
      return;
    }

    // Parse raw skills into string array
    const rawSkills = (r[32] || '').toString().trim();
    const skills = rawSkills
      .split(/[,;\n\r/]+/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 1 && !['and', '&', 'the', 'in'].includes(s.toLowerCase()));

    // Talent normalization
    const perfVal = Number(r[42] || r[38]) || 3;
    const rawPot = (r[43] || 'Medium').toString().trim().toLowerCase();
    const potVal: 'High' | 'Medium' | 'Low' = rawPot.includes('high') ? 'High' : (rawPot.includes('low') ? 'Low' : 'Medium');

    let nineBox = (r[44] || '').toString().trim();
    if (!nineBox) {
      if (potVal === 'High' && perfVal >= 4) nineBox = 'High Impact / Growth Talent';
      else if (potVal === 'High' && perfVal === 3) nineBox = 'Future Leader';
      else if (potVal === 'Medium' && perfVal >= 4) nineBox = 'High Performer';
      else if (potVal === 'Medium' && perfVal === 3) nineBox = 'Core Contributor';
      else if (potVal === 'Low' && perfVal >= 4) nineBox = 'Effective Specialist';
      else if (potVal === 'Low' && perfVal === 3) nineBox = 'Consistent Contributor';
      else if (potVal === 'High') nineBox = 'Enigma / High Potential';
      else nineBox = 'Dilemma / Needs Support';
    }

    const employee: Employee = {
      id: empId,
      name: empName,
      ratingManager: (r[0] ? r[0].toString().trim() : '') || currentRatingManager,
      category: (r[2] ? r[2].toString().trim() : 'Employee'),
      status: (r[3] ? r[3].toString().trim() : 'Active'),
      gender: (r[5] ? r[5].toString().trim() : 'Male'),
      age: Number(r[7]) || (r[7] ? parseInt(r[7], 10) : 35),
      designation: (r[9] ? r[9].toString().trim() : 'Consultant'),
      roleFamily: (r[10] ? r[10].toString().trim() : 'Engineering & Development'),
      subFamily: (r[11] ? r[11].toString().trim() : 'Software Engineering'),
      jobTitle: (r[12] ? r[12].toString().trim() : (r[9] ? r[9].toString().trim() : 'Consultant')),
      careerLevel: (r[13] ? r[13].toString().trim() : 'L3 – Professional / Associate'),
      qualifications: (r[14] ? r[14].toString().trim() : 'B.E / B.Tech'),
      reportingManager: (r[15] ? r[15].toString().trim() : currentRatingManager || ''),
      nLevel: (r[16] ? r[16].toString().trim() : 'N-2'),
      managementType: (r[17] ? r[17].toString().trim() : 'Individual Contributor'),
      email: (r[18] ? r[18].toString().trim() : `${empName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@company.com`),
      experienceOutside: (r[20] ? r[20].toString().trim() : '0 years'),
      experienceIris: (r[21] ? r[21].toString().trim() : '2 years'),
      totalExperience: (r[22] ? r[22].toString().trim() : '4 years'),
      businessLine: (r[26] ? r[26].toString().trim() : 'Operations'),
      product: (r[27] ? r[27].toString().trim() : 'Enterprise'),
      department: (r[28] ? r[28].toString().trim() : 'General'),
      subFunctional: (r[29] ? r[29].toString().trim() : ''),
      coreDev: (r[30] ? r[30].toString().trim() : 'No'),
      functionalCategorization: (r[31] ? r[31].toString().trim() : ''),
      skills: skills.length > 0 ? skills : ['General Operations'],
      technical: (r[33] ? r[33].toString().trim() : 'Technical'),
      location: (r[34] ? r[34].toString().trim() : 'Main Office'),

      annualKras: (r[35] || r[36] || '').toString().trim(),
      quarterlyKras: (r[37] || '').toString().trim(),
      perfRating: perfVal,
      potentialRating: potVal,
      nineBox: nineBox,
      readyForPromotion: (r[45] || '').toString().trim().toLowerCase().startsWith('y') ? 'Yes' : 'No',
      fastTracker: (r[46] || '').toString().trim().toLowerCase().startsWith('y') ? 'Yes' : 'No',
      criticalRole: (r[47] || '').toString().trim().toLowerCase().startsWith('y') ? 'Yes' : 'No',
      successor: (r[48] || '').toString().trim(),
      trainingNeeds: (r[49] || '').toString().trim(),
      trainingNeedsPromo: (r[50] || '').toString().trim(),
      projects: (r[51] || '').toString().trim()
    };

    empMap.set(empId, employee);
    employees.push(employee);
  });

  return {
    employees,
    sheetName: targetSheetName,
    totalRowsScanned: rows.length,
    headersDetected
  };
}
