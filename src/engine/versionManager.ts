import { Employee, DatasetVersion } from '../types';

export function compareDatasetVersions(
  previousEmployees: Employee[],
  currentEmployees: Employee[],
  versionName: string,
  sourceFilename: string,
  uploadedBy = 'HR / Transformation Team'
): DatasetVersion {
  const prevMap = new Map<string, Employee>(previousEmployees.map(e => [e.id, e]));
  const currMap = new Map<string, Employee>(currentEmployees.map(e => [e.id, e]));

  const changes: DatasetVersion['changes'] = [];

  // Identify new employees
  currentEmployees.forEach(curr => {
    const prev = prevMap.get(curr.id);
    if (!prev) {
      changes.push({
        type: 'new',
        employeeId: curr.id,
        employeeName: curr.name,
        newValue: `${curr.designation} (${curr.department})`
      });
    } else {
      // Check field changes
      const fieldsToCheck: (keyof Employee)[] = [
        'designation',
        'careerLevel',
        'reportingManager',
        'department',
        'businessLine',
        'perfRating',
        'potentialRating',
        'nineBox',
        'readyForPromotion',
        'criticalRole'
      ];

      fieldsToCheck.forEach(field => {
        const pVal = prev[field] ?? '';
        const cVal = curr[field] ?? '';
        if (String(pVal).trim() !== String(cVal).trim()) {
          changes.push({
            type: 'changed',
            employeeId: curr.id,
            employeeName: curr.name,
            field: field.toString(),
            oldValue: prev[field],
            newValue: curr[field]
          });
        }
      });

    }
  });

  // Identify removed employees
  previousEmployees.forEach(prev => {
    if (!currMap.has(prev.id)) {
      changes.push({
        type: 'removed',
        employeeId: prev.id,
        employeeName: prev.name,
        oldValue: `${prev.designation} (${prev.department})`
      });
    }
  });

  return {
    version: versionName,
    name: versionName,
    uploadDate: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    uploadedBy,
    recordCount: currentEmployees.length,
    sourceFilename,
    changes,
    isActive: true
  };
}
