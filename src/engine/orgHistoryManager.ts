import { UniversalOrgNode, calculateHierarchyMetrics } from './universalExcelParser';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  description: string;
  nodes: UniversalOrgNode[];
  selectedNodeId?: string | null;
}

export class OrgHistoryManager {
  private history: HistoryEntry[] = [];
  private currentIndex = -1;
  private maxHistory = 100; // Store up to 100 steps (exceeds 50 requirement)

  constructor(initialNodes: UniversalOrgNode[] = [], initialDesc = 'Initial State') {
    if (initialNodes.length > 0) {
      this.reset(initialNodes, initialDesc);
    }
  }

  public reset(nodes: UniversalOrgNode[], description = 'Baseline'): void {
    const clone = JSON.parse(JSON.stringify(nodes));
    calculateHierarchyMetrics(clone);
    this.history = [{
      id: `H_${Date.now()}_0`,
      timestamp: Date.now(),
      description,
      nodes: clone,
      selectedNodeId: null
    }];
    this.currentIndex = 0;
  }

  public pushState(nodes: UniversalOrgNode[], description: string, selectedNodeId?: string | null): void {
    const clone = JSON.parse(JSON.stringify(nodes));
    calculateHierarchyMetrics(clone);

    // If we branched by undoing, truncate future history
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1);
    }

    this.history.push({
      id: `H_${Date.now()}_${this.history.length}`,
      timestamp: Date.now(),
      description,
      nodes: clone,
      selectedNodeId
    });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    } else {
      this.currentIndex++;
    }
  }

  public undo(): HistoryEntry | null {
    if (this.canUndo()) {
      this.currentIndex--;
      return this.getCurrentState();
    }
    return null;
  }

  public redo(): HistoryEntry | null {
    if (this.canRedo()) {
      this.currentIndex++;
      return this.getCurrentState();
    }
    return null;
  }

  public jumpToStep(index: number): HistoryEntry | null {
    if (index >= 0 && index < this.history.length) {
      this.currentIndex = index;
      return this.getCurrentState();
    }
    return null;
  }

  public canUndo(): boolean {
    return this.currentIndex > 0;
  }

  public canRedo(): boolean {
    return this.currentIndex < this.history.length - 1;
  }

  public getCurrentState(): HistoryEntry | null {
    if (this.currentIndex >= 0 && this.currentIndex < this.history.length) {
      return this.history[this.currentIndex];
    }
    return null;
  }

  public getHistoryList(): { index: number; description: string; timestamp: number; isCurrent: boolean }[] {
    return this.history.map((h, idx) => ({
      index: idx,
      description: h.description,
      timestamp: h.timestamp,
      isCurrent: idx === this.currentIndex
    }));
  }

  public getStatusString(): string {
    return `Step ${this.currentIndex + 1} of ${this.history.length}`;
  }
}
