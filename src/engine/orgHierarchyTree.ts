import { Employee } from '../types';
import { analyzeOrgStructure, OrgNode } from './orgEngine';

export interface OrgTreeNode {
  employee: Employee;
  children: OrgTreeNode[];
  directsCount: number;
  totalSubordinatesCount: number;
  depth: number;
  isRoot: boolean;
}

/**
 * Builds the authoritative 1:1 Organization Hierarchy Tree strictly using reportingManager.
 *
 * This delegates to the canonical org engine (src/engine/orgEngine.ts) so the UI
 * tree, the exported report and the data-quality validator all share a single
 * hierarchy implementation with identical resolution rules, cycle-breaking and
 * orphan handling. Every employee appears exactly once in the forest.
 */
export function buildAuthoritativeOrgTree(employees: Employee[]): {
  roots: OrgTreeNode[];
  nodeMap: Map<string, OrgTreeNode>;
  totalCount: number;
} {
  if (!employees || employees.length === 0) {
    return { roots: [], nodeMap: new Map(), totalCount: 0 };
  }

  const analysis = analyzeOrgStructure(employees);

  const convert = (node: OrgNode): OrgTreeNode => ({
    employee: node.employee,
    children: node.children.map(convert),
    directsCount: node.directsCount,
    totalSubordinatesCount: node.totalSubordinatesCount,
    depth: node.depth,
    isRoot: node.isRoot
  });

  const roots = analysis.roots.map(convert);

  const nodeMap = new Map<string, OrgTreeNode>();
  const walk = (node: OrgTreeNode) => {
    const key = node.employee.id || node.employee.name;
    nodeMap.set(key, node);
    node.children.forEach(walk);
  };
  roots.forEach(walk);

  return {
    roots,
    nodeMap,
    totalCount: analysis.totalCount
  };
}

/**
 * Filter tree to a specific department while preserving exact reporting relationships
 */
export function getDepartmentSubtrees(
  rootNodes: OrgTreeNode[],
  department: string
): OrgTreeNode[] {
  const result: OrgTreeNode[] = [];

  function search(node: OrgTreeNode): OrgTreeNode | null {
    const isDept = node.employee.department?.toLowerCase() === department.toLowerCase();
    const matchingChildren: OrgTreeNode[] = [];

    for (const child of node.children) {
      const filteredChild = search(child);
      if (filteredChild) {
        matchingChildren.push(filteredChild);
      }
    }

    if (isDept || matchingChildren.length > 0) {
      return {
        ...node,
        children: matchingChildren,
        directsCount: matchingChildren.length
      };
    }
    return null;
  }

  for (const root of rootNodes) {
    const filtered = search(root);
    if (filtered) result.push(filtered);
  }

  return result;
}
