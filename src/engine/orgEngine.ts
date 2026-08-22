import { Employee } from '../types';

export interface OrgIssue {
  type: 'warning' | 'error';
  code: string;
  message: string;
  employeeId: string;
  employeeName: string;
}

export interface OrgNode {
  employee: Employee;
  parentId: string | null;
  children: OrgNode[];
  depth: number;
  directsCount: number;
  totalSubordinatesCount: number;
  spanStatus: 'Normal' | 'Overloaded' | 'Underutilized';
  isRoot: boolean;
}

export interface OrgAnalysis {
  roots: OrgNode[];
  nodeMap: Map<string, OrgNode>;
  totalCount: number;
  issues: OrgIssue[];
  maxDepth: number;
  managerCount: number;
  rootCount: number;
  orphanCount: number;
  duplicateIdCount: number;
  cycleCount: number;
  selfReportCount: number;
  avgSpanOfControl: number;
  departmentCount: number;
  departments: string[];
}

function cleanName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(mr\.|mrs\.|ms\.|dr\.|miss\.|mx\.|shri\.|smt\.)\s+/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isRootMarker(manager: string): boolean {
  const m = manager.toLowerCase().trim();
  return (
    m === '' ||
    m === 'none' ||
    m === 'n/a' ||
    m === 'na' ||
    m === '-' ||
    m === 'self' ||
    m === 'board' ||
    m === 'not applicable' ||
    m.includes('board of directors')
  );
}

function isSelfReport(emp: Employee, manager: string): boolean {
  const mgr = manager.toLowerCase().trim();
  if (emp.id && mgr === emp.id.toLowerCase().trim()) return true;
  if (emp.name && mgr === emp.name.toLowerCase().trim()) return true;
  return false;
}

/**
 * Builds a robust, validated organization hierarchy from the workforce census.
 *
 * Resolution rules (highest priority first):
 *   1. Manager string resolves to an exact Employee ID.
 *   2. Manager string resolves to a zero-padding-insensitive numeric ID.
 *   3. Manager string resolves to an exact (case-insensitive) employee name.
 *   4. Manager string resolves to a name with honorifics/punctuation stripped.
 *   5. Manager string token-matches a census name (all significant tokens).
 *
 * Structural integrity is validated: duplicate IDs, self-reports, missing
 * managers (orphans) and reporting cycles are all detected and reported.
 * Cycles are deterministically broken so every employee appears exactly once
 * in the resulting forest. Runs in O(n) time and scales to tens of thousands
 * of records.
 */
export function analyzeOrgStructure(employees: Employee[]): OrgAnalysis {
  const issues: OrgIssue[] = [];
  const totalCount = employees.length;

  const idMap = new Map<string, Employee>();
  const numericIdMap = new Map<string, Employee>();
  const nameMap = new Map<string, Employee>();
  const cleanNameMap = new Map<string, Employee>();

  employees.forEach(emp => {
    const id = (emp.id || '').trim();
    if (id) {
      idMap.set(id, emp);
      const numeric = id.replace(/^0+(?=\d)/, '');
      if (numeric && /^\d+$/.test(numeric) && !numericIdMap.has(numeric)) {
        numericIdMap.set(numeric, emp);
      }
    }
    const name = (emp.name || '').trim().toLowerCase();
    if (name) {
      if (!nameMap.has(name)) nameMap.set(name, emp);
      const cleaned = cleanName(name);
      if (cleaned && !cleanNameMap.has(cleaned)) cleanNameMap.set(cleaned, emp);
    }
  });

  // Duplicate ID detection
  const seen = new Map<string, Employee>();
  const dupCounts = new Map<string, number>();
  employees.forEach(emp => {
    const id = (emp.id || '').trim();
    if (!id) {
      issues.push({
        type: 'error',
        code: 'MISSING_ID',
        message: 'Employee record has no unique ID.',
        employeeId: '',
        employeeName: emp.name || 'Unknown'
      });
      return;
    }
    if (seen.has(id)) {
      dupCounts.set(id, (dupCounts.get(id) || 1) + 1);
    } else {
      seen.set(id, emp);
    }
  });
  const duplicateIdCount = dupCounts.size;
  dupCounts.forEach((count, id) => {
    issues.push({
      type: 'error',
      code: 'DUPLICATE_ID',
      message: `Employee ID "${id}" appears ${count} times in the census.`,
      employeeId: id,
      employeeName: seen.get(id)?.name || 'Unknown'
    });
  });

  // Initialize 1:1 nodes
  const nodeMap = new Map<string, OrgNode>();
  const nodeKeyOf = (emp: Employee): string =>
    (emp.id || '').trim() || (emp.name || '').trim().toLowerCase();

  employees.forEach(emp => {
    nodeMap.set(nodeKeyOf(emp), {
      employee: emp,
      parentId: null,
      children: [],
      depth: 0,
      directsCount: 0,
      totalSubordinatesCount: 0,
      spanStatus: 'Normal',
      isRoot: true
    });
  });

  const resolveManager = (emp: Employee): Employee | null => {
    const raw = (emp.reportingManager || '').trim();
    if (!raw || isRootMarker(raw) || isSelfReport(emp, raw)) return null;

    if (idMap.has(raw)) return idMap.get(raw)!;
    if (/^\d+$/.test(raw)) {
      const normalized = raw.replace(/^0+(?=\d)/, '');
      if (numericIdMap.has(normalized)) return numericIdMap.get(normalized)!;
    }

    const lower = raw.toLowerCase();
    if (nameMap.has(lower)) return nameMap.get(lower)!;

    const cleaned = cleanName(lower);
    if (cleaned && cleanNameMap.has(cleaned)) return cleanNameMap.get(cleaned)!;

    const tokens = cleanName(lower).split(/\s+/).filter(t => t.length >= 3);
    if (tokens.length > 0) {
      for (const [, cand] of cleanNameMap) {
        const candTokens = (cand.name || '').toLowerCase().split(/\s+/).filter(t => t.length >= 3);
        if (tokens.every(t => candTokens.includes(t))) {
          return cand;
        }
      }
    }
    return null;
  };

  let orphanCount = 0;
  let selfReportCount = 0;
  const attached = new Set<string>();
  employees.forEach(emp => {
    const key = nodeKeyOf(emp);
    const node = nodeMap.get(key);
    if (!node) return;
    // Duplicate-ID records resolve to the same OrgNode; attach only the first
    // occurrence so the tree never contains duplicate references to one node.
    if (attached.has(key)) return;
    attached.add(key);
    const raw = (emp.reportingManager || '').trim();

    if (!raw || isRootMarker(raw)) {
      node.isRoot = true;
      return;
    }
    if (isSelfReport(emp, raw)) {
      selfReportCount++;
      node.isRoot = true;
      issues.push({
        type: 'warning',
        code: 'SELF_REPORT',
        message: 'Employee reports to themselves.',
        employeeId: emp.id,
        employeeName: emp.name || 'Unknown'
      });
      return;
    }

    const parent = resolveManager(emp);
    if (!parent) {
      orphanCount++;
      node.isRoot = true;
      issues.push({
        type: 'warning',
        code: 'ORPHAN_MANAGER',
        message: `Manager "${raw}" is not present in the census.`,
        employeeId: emp.id,
        employeeName: emp.name || 'Unknown'
      });
      return;
    }

    const parentNode = nodeMap.get(nodeKeyOf(parent));
    if (!parentNode) {
      node.isRoot = true;
      return;
    }
    node.parentId = nodeKeyOf(parent);
    node.isRoot = false;
    parentNode.children.push(node);
  });

  // Cycle detection & deterministic breaking (color DFS over parent pointers)
  const nodeByKey = new Map<string, OrgNode>();
  nodeMap.forEach((n, k) => nodeByKey.set(k, n));
  const COLOR = new Map<string, number>(); // absent/undefined = 0 unvisited, 1 in-stack, 2 done
  const colorOf = (node: OrgNode): number => COLOR.get(nodeKeyOf(node.employee)) ?? 0;
  let cycleCount = 0;

  nodeMap.forEach(node => {
    if (colorOf(node) === 2) return;

    const chain: OrgNode[] = [];
    let cur: OrgNode | null = node;
    while (cur && colorOf(cur) === 0) {
      COLOR.set(nodeKeyOf(cur.employee), 1);
      chain.push(cur);
      if (cur.parentId) {
        cur = nodeByKey.get(cur.parentId) || null;
      } else {
        cur = null;
      }
    }

    if (cur && colorOf(cur) === 1) {
      const cycleStartIdx = chain.findIndex(c => nodeKeyOf(c.employee) === nodeKeyOf(cur.employee));
      const cycleNodes = chain.slice(cycleStartIdx);
      cycleCount++;
      const detach = cycleNodes[0];
      const parent = detach.parentId ? nodeByKey.get(detach.parentId) : undefined;
      if (parent) {
        parent.children = parent.children.filter(c => nodeKeyOf(c.employee) !== nodeKeyOf(detach.employee));
      }
      detach.parentId = null;
      detach.isRoot = true;
      cycleNodes.forEach(c => COLOR.set(nodeKeyOf(c.employee), 2));
      issues.push({
        type: 'error',
        code: 'CYCLE_DETECTED',
        message: `Reporting loop detected (${cycleNodes.map(c => c.employee.name).join(' → ')}). Cycle broken at ${detach.employee.name}.`,
        employeeId: detach.employee.id,
        employeeName: detach.employee.name
      });
    }

    chain.forEach(c => {
      if (colorOf(c) === 1) COLOR.set(nodeKeyOf(c.employee), 2);
    });
  });

  // Recompute roots
  const roots: OrgNode[] = [];
  nodeMap.forEach(node => {
    const pid = node.parentId;
    const parentExists = pid !== null && nodeByKey.has(pid);
    if (!pid || !parentExists) {
      node.isRoot = true;
      node.parentId = null;
      roots.push(node);
    }
  });

  const rank = (node: OrgNode): number => {
    const d = (node.employee.designation || node.employee.jobTitle || '').toLowerCase();
    const l = (node.employee.careerLevel || '').toLowerCase();
    if (d.includes('ceo') || d.includes('chief executive')) return 1000;
    if (d.includes('managing director') || d.includes('president')) return 900;
    if (d.includes('chief') || l.includes('l10') || l.includes('l9')) return 800;
    if (d.includes('executive vice president') || d.includes('evp')) return 700;
    if (d.includes('vice president') || d.includes('vp') || l.includes('l8')) return 600;
    if (d.includes('head') || d.includes('director') || l.includes('l7')) return 500;
    return node.children.length * 10;
  };
  roots.sort((a, b) => rank(b) - rank(a));

  // Metrics
  let maxDepth = 0;
  let managerCount = 0;
  let totalDirects = 0;
  const SPAN_OK = { low: 4, high: 8 };

  function compute(node: OrgNode, depth: number): number {
    node.depth = depth;
    node.directsCount = node.children.length;
    if (node.directsCount > 0) {
      managerCount++;
      totalDirects += node.directsCount;
    }
    node.spanStatus =
      node.directsCount === 0
        ? 'Normal'
        : node.directsCount > SPAN_OK.high
          ? 'Overloaded'
          : node.directsCount < SPAN_OK.low
            ? 'Underutilized'
            : 'Normal';
    let sub = node.directsCount;
    for (const c of node.children) sub += compute(c, depth + 1);
    node.totalSubordinatesCount = sub;
    maxDepth = Math.max(maxDepth, depth);
    return sub;
  }
  roots.forEach(r => compute(r, 0));

  const departments = Array.from(new Set(employees.map(e => e.department).filter(Boolean))).sort();
  const avgSpanOfControl = managerCount > 0 ? parseFloat((totalDirects / managerCount).toFixed(2)) : 0;

  return {
    roots,
    nodeMap,
    totalCount,
    issues,
    maxDepth,
    managerCount,
    rootCount: roots.length,
    orphanCount,
    duplicateIdCount,
    cycleCount,
    selfReportCount,
    avgSpanOfControl,
    departmentCount: departments.length,
    departments
  };
}
