import { Employee, DataQualityReport, DataQualityIssue } from '../types';
import { analyzeOrgStructure } from './orgEngine';

export function validateWorkforceData(employees: Employee[]): DataQualityReport {
  const issues: DataQualityIssue[] = [];
  const idMap = new Map<string, number>();

  let validCount = 0;
  let warningCount = 0;
  let errorCount = 0;

  employees.forEach((emp, index) => {
    let hasError = false;
    let hasWarning = false;

    // Check Employee ID
    if (!emp.id || emp.id.trim() === '') {
      issues.push({
        id: `err-id-${index}`,
        rowIdx: index + 1,
        employeeId: 'N/A',
        employeeName: emp.name || 'Unknown',
        type: 'Error',
        field: 'Employee ID',
        message: 'Missing unique Employee ID.',
        resolutionSuggestion: 'Provide a valid enterprise employee identifier (e.g. IRISxxxx).'
      });
      hasError = true;
    } else {
      const prevCount = idMap.get(emp.id) || 0;
      if (prevCount > 0) {
        issues.push({
          id: `err-dup-${index}`,
          rowIdx: index + 1,
          employeeId: emp.id,
          employeeName: emp.name,
          type: 'Error',
          field: 'Employee ID',
          message: `Duplicate Employee ID "${emp.id}" detected in workbook.`,
          resolutionSuggestion: 'Merge duplicate records or assign distinct identifiers.'
        });
        hasError = true;
      }
      idMap.set(emp.id, prevCount + 1);
    }

    // Check Employee Name
    if (!emp.name || emp.name.trim() === '') {
      issues.push({
        id: `err-name-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: 'Unknown',
        type: 'Error',
        field: 'Employee Name',
        message: 'Missing employee full name.',
        resolutionSuggestion: 'Add the legal or enterprise name for the employee.'
      });
      hasError = true;
    }

    // Check Department
    if (!emp.department || emp.department.trim() === '') {
      issues.push({
        id: `warn-dept-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: emp.name,
        type: 'Warning',
        field: 'Department',
        message: 'Department is unspecified.',
        resolutionSuggestion: 'Assign the employee to an active department (e.g. Technology, XBRL Consulting).'
      });
      hasWarning = true;
    }

    // Check Reporting Manager (exempt top executives like CEO / Managing Director)
    const isTopExecutive = (emp.designation && (
      emp.designation.toLowerCase().includes('ceo') ||
      emp.designation.toLowerCase().includes('chief executive') ||
      emp.designation.toLowerCase().includes('managing director') ||
      emp.designation.toLowerCase().includes('president')
    )) || (emp.careerLevel && (emp.careerLevel.toLowerCase().includes('l10') || emp.careerLevel.toLowerCase().includes('l9')));

    if ((!emp.reportingManager || emp.reportingManager.trim() === '') && !isTopExecutive) {
      issues.push({
        id: `warn-mgr-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: emp.name,
        type: 'Warning',
        field: 'Reporting Manager',
        message: 'Reporting manager is blank.',
        resolutionSuggestion: 'Set reporting manager or verify if employee is the top executive (N-1).'
      });
      hasWarning = true;
    }


    // Check Career Level
    if (!emp.careerLevel || emp.careerLevel.trim() === '') {
      issues.push({
        id: `warn-level-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: emp.name,
        type: 'Warning',
        field: 'Career Level',
        message: 'Career level is not assigned.',
        resolutionSuggestion: 'Map employee to an enterprise level (L1 Intern to L8 Vice President).'
      });
      hasWarning = true;
    }

    // Check Skills
    if (!emp.skills || emp.skills.length === 0 || (emp.skills.length === 1 && emp.skills[0] === 'General Operations')) {
      issues.push({
        id: `warn-skill-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: emp.name,
        type: 'Warning',
        field: 'Skills',
        message: 'No specific skills captured in source file.',
        resolutionSuggestion: 'Focus group input required to map verified skills.'
      });
      hasWarning = true;
    }

    // Check Talent / 9-Box
    if (!emp.perfRating || emp.perfRating <= 0) {
      issues.push({
        id: `warn-perf-${index}`,
        rowIdx: index + 1,
        employeeId: emp.id,
        employeeName: emp.name,
        type: 'Warning',
        field: 'Performance Rating',
        message: 'Performance rating missing or unverified.',
        resolutionSuggestion: 'Add Q1 performance appraisal rating (1-5 scale).'
      });
      hasWarning = true;
    }

    if (hasError) {
      errorCount++;
    } else if (hasWarning) {
      warningCount++;
    } else {
      validCount++;
    }
  });

  // Structural validation: cross-record hierarchy integrity checks.
  // Record-level issues (missing/duplicate IDs) are already captured above,
  // so only the additional structural findings are appended here.
  const structural = analyzeOrgStructure(employees);

  const structuralErrors = structural.issues.filter(
    issue => issue.type === 'error' && (issue.code === 'CYCLE_DETECTED' || issue.code === 'DUPLICATE_ID' || issue.code === 'MISSING_ID')
  );
  const structuralWarnings = structural.issues.filter(
    issue => issue.type === 'warning' && (issue.code === 'ORPHAN_MANAGER' || issue.code === 'SELF_REPORT')
  );

  structuralErrors.forEach(issue => {
    issues.push({
      id: `struct-${issue.code}-${issue.employeeId}`,
      rowIdx: 0,
      employeeId: issue.employeeId,
      employeeName: issue.employeeName,
      type: 'Error',
      field: 'Reporting Structure',
      message: issue.message,
      resolutionSuggestion:
        issue.code === 'CYCLE_DETECTED'
          ? 'Review reporting relationships in the source workbook to remove circular references.'
          : 'Resolve the duplicate/missing identifier before analysis.'
    });
  });

  structuralWarnings.forEach(issue => {
    issues.push({
      id: `struct-${issue.code}-${issue.employeeId}`,
      rowIdx: 0,
      employeeId: issue.employeeId,
      employeeName: issue.employeeName,
      type: 'Warning',
      field: 'Reporting Structure',
      message: issue.message,
      resolutionSuggestion:
        issue.code === 'ORPHAN_MANAGER'
          ? 'Verify the manager name/ID is spelled exactly as it appears in the census, or confirm the manager is not in scope.'
          : 'Remove the self-reporting reference.'
    });
  });

  errorCount += structuralErrors.length;
  warningCount += structuralWarnings.length;

  return {
    validRecordsCount: validCount,
    warningRecordsCount: warningCount,
    errorRecordsCount: errorCount,
    isReadyToAnalyze: errorCount === 0,
    issues
  };
}
