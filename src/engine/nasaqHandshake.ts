import { Employee } from '../types';

export interface NasaqOrgNode {
  id: string;
  employeeId?: string;
  name: string;
  title: string;
  department: string;
  organization: string;
  location: string;
  email: string;
  managerId: string | null;
  color?: string;
  children: NasaqOrgNode[];
}

export function convertEmployeesToNasaqRoots(employees: Employee[]): NasaqOrgNode[] {
  if (!employees || employees.length === 0) return [];

  const nodeMap = new Map<string, NasaqOrgNode>();

  employees.forEach((emp) => {
    nodeMap.set(emp.id, {
      id: emp.id,
      employeeId: emp.id,
      name: emp.name,
      title: emp.designation || 'Specialist',
      department: emp.department || 'General',
      organization: emp.product || emp.businessLine || 'Enterprise',
      location: emp.location || 'HQ',
      email: emp.email || `${emp.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
      managerId: emp.reportingManager && emp.reportingManager !== 'None' ? emp.reportingManager : null,
      color: '#0F766E',
      children: []
    });
  });

  const roots: NasaqOrgNode[] = [];
  const empById = new Map<string, Employee>();
  const empByName = new Map<string, Employee>();

  employees.forEach((e) => {
    empById.set(e.id.toLowerCase(), e);
    if (e.name) empByName.set(e.name.toLowerCase(), e);
  });

  employees.forEach((emp) => {
    const node = nodeMap.get(emp.id);
    if (!node) return;

    if (emp.reportingManager && emp.reportingManager !== 'None' && emp.reportingManager !== emp.name) {
      const mgrKey = emp.reportingManager.toLowerCase();
      const managerEmp = empById.get(mgrKey) || empByName.get(mgrKey);

      if (managerEmp && managerEmp.id !== emp.id) {
        const managerNode = nodeMap.get(managerEmp.id);
        if (managerNode) {
          node.managerId = managerNode.id;
          managerNode.children.push(node);
          return;
        }
      }
    }

    node.managerId = null;
    roots.push(node);
  });

  return roots.length > 0 ? roots : Array.from(nodeMap.values());
}

export interface NasaqLinkStatus {
  isLinked: boolean;
  path: string;
  isValid: boolean;
  isBroken: boolean;
  candidates: string[];
}

export async function fetchNazaqLinkStatus(): Promise<NasaqLinkStatus> {
  const electronAPI = (window as any).electronAPI;
  if (electronAPI && typeof electronAPI.getNazaqLinkStatus === 'function') {
    try {
      const status = await electronAPI.getNazaqLinkStatus();
      return status;
    } catch (e) {
      console.error('Failed to get link status from Electron:', e);
    }
  }

  // Web / fallback localStorage
  const saved = localStorage.getItem('miran_nazaq_exe_path') || '';
  return {
    isLinked: Boolean(saved),
    path: saved,
    isValid: Boolean(saved),
    isBroken: false,
    candidates: ['X:\\Projects\\Work\\Ready to Use\\NAZAQ-win32-x64\\NAZAQ.exe']
  };
}

export async function browseAndLinkNazaq(): Promise<{ success: boolean; path?: string; message?: string }> {
  const electronAPI = (window as any).electronAPI;
  if (electronAPI && typeof electronAPI.browseNazaqPath === 'function') {
    const res = await electronAPI.browseNazaqPath();
    if (res.success && res.path) {
      localStorage.setItem('miran_nazaq_exe_path', res.path);
    }
    return res;
  }
  return { success: false, message: 'Native file browser only available in Desktop App' };
}

export async function saveNazaqLinkPath(customPath: string): Promise<{ success: boolean; path?: string; message?: string }> {
  if (!customPath.trim()) {
    return { success: false, message: 'Please enter a valid path to NAZAQ.exe' };
  }

  localStorage.setItem('miran_nazaq_exe_path', customPath.trim());

  const electronAPI = (window as any).electronAPI;
  if (electronAPI && typeof electronAPI.saveNazaqPath === 'function') {
    return await electronAPI.saveNazaqPath(customPath.trim());
  }

  return { success: true, path: customPath.trim() };
}

export async function sendToNasaqStudio(
  employees: Employee[],
  customPath?: string
): Promise<{ success: boolean; needsLink?: boolean; brokenLink?: boolean; path?: string; message?: string }> {
  const roots = convertEmployeesToNasaqRoots(employees);

  const payload = {
    roots,
    source: 'MIRAN by MIKARSH',
    exportedAt: new Date().toISOString(),
    employeeCount: employees.length
  };

  // 1. Save to shared local storage
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('mikarsh_shared_org_dataset', JSON.stringify(payload));
      localStorage.setItem('nasaq_autosave', JSON.stringify({ roots, links: [], savedAt: Date.now() }));
    }
  } catch (e) {
    console.error('Failed to write to localStorage:', e);
  }

  // 2. Invoke Electron IPC to launch NASAQ executable
  const electronAPI = (window as any).electronAPI;
  if (electronAPI && typeof electronAPI.launchNasaq === 'function') {
    const res = await electronAPI.launchNasaq({
      dataset: payload,
      customPath: customPath || localStorage.getItem('miran_nazaq_exe_path')
    });
    return res;
  }

  // Fallback Web Mode
  return {
    success: true,
    message: 'Workforce topology saved to shared browser handshake buffer.'
  };
}
