import { analyzeOrgStructure, OrgNode } from '../src/engine/orgEngine';
import { Employee } from '../src/types';

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const pad = (n: number): string => String(n).padStart(5, '0');

// Scaling parameters — 11,000+ records
const EVPS = 8;
const DIRS_PER_EVP = 5;
const MGRS_PER_DIR = 9;
const ICS_PER_MGR = 30;

const employees: Employee[] = [];
let idSeq = 1;

const ceoId = pad(idSeq++);
employees.push({ id: ceoId, name: 'Aarav Khanna', designation: 'Chief Executive Officer', careerLevel: 'L10', department: 'Executive Office', reportingManager: 'Board of Directors', email: 'ceo@nayar.example' });

const depts = ['Engineering', 'Product', 'Finance', 'Human Resources', 'Marketing', 'Legal', 'Operations', 'Sales'];
const evps: string[] = [], directors: string[] = [], managers: string[] = [];
for (let d = 0; d < EVPS; d++) {
  const e = pad(idSeq++);
  evps.push(e);
  employees.push({ id: e, name: `EVP ${depts[d]} ${d}`, designation: 'Executive Vice President', careerLevel: 'L9', department: depts[d], reportingManager: ceoId, email: `evp.${d}@nayar.example` });
}
for (let d = 0; d < EVPS; d++) for (let i = 0; i < DIRS_PER_EVP; i++) {
  const e = pad(idSeq++);
  directors.push(e);
  employees.push({ id: e, name: `Director ${depts[d]} ${i}`, designation: 'Director', careerLevel: 'L8', department: depts[d], reportingManager: evps[d], email: `dir.${d}.${i}@nayar.example` });
}
for (let d = 0; d < EVPS; d++) for (let i = 0; i < DIRS_PER_EVP; i++) for (let m = 0; m < MGRS_PER_DIR; m++) {
  const e = pad(idSeq++);
  managers.push(e);
  employees.push({ id: e, name: `Manager ${depts[d]} ${i}${m}`, designation: 'Senior Manager', careerLevel: 'L6', department: depts[d], reportingManager: directors[d * DIRS_PER_EVP + i], email: `mgr.${d}.${i}.${m}@nayar.example` });
}
for (let d = 0; d < EVPS; d++) for (let i = 0; i < DIRS_PER_EVP; i++) for (let m = 0; m < MGRS_PER_DIR; m++) {
  const mgrId = managers[(d * DIRS_PER_EVP + i) * MGRS_PER_DIR + m];
  const base = ((d * DIRS_PER_EVP + i) * MGRS_PER_DIR + m) * ICS_PER_MGR;
  for (let ic = 0; ic < ICS_PER_MGR; ic++) {
    const icId = pad(idSeq++);
    const finalId = ic % 7 === 0 ? `TX-${1000 + base + ic}` : icId;
    const reportBy = ic % 13 === 0 ? `Manager ${depts[d]} ${i}${m}` : mgrId;
    employees.push({ id: finalId, name: `IC ${depts[d]} ${base + ic}`, designation: 'Analyst', careerLevel: 'L4', department: depts[d], reportingManager: reportBy, email: `ic.${base + ic}@nayar.example` });
  }
}

const baseTotal = employees.length;

const dupId = pad(idSeq++);
employees.push({ id: dupId, name: 'Dup First', designation: 'Analyst', careerLevel: 'L3', department: 'Engineering', reportingManager: managers[0], email: 'dup1@nayar.example' });
employees.push({ id: dupId, name: 'Dup Second', designation: 'Analyst', careerLevel: 'L3', department: 'Engineering', reportingManager: managers[0], email: 'dup2@nayar.example' });

const selfId = pad(idSeq++);
employees.push({ id: selfId, name: 'Self Reporter', designation: 'Specialist', careerLevel: 'L3', department: 'Operations', reportingManager: selfId, email: 'self@nayar.example' });

employees.push({ id: pad(idSeq++), name: 'Orphan Worker', designation: 'Specialist', careerLevel: 'L3', department: 'Finance', reportingManager: 'ghost-manager-xyz', email: 'orphan@nayar.example' });

const cA = pad(idSeq++), cB = pad(idSeq++), cC = pad(idSeq++);
employees.push({ id: cA, name: 'Cycle Alpha', designation: 'Manager', careerLevel: 'L5', department: 'Sales', reportingManager: cB, email: 'ca@nayar.example' });
employees.push({ id: cB, name: 'Cycle Beta', designation: 'Manager', careerLevel: 'L5', department: 'Sales', reportingManager: cC, email: 'cb@nayar.example' });
employees.push({ id: cC, name: 'Cycle Gamma', designation: 'Manager', careerLevel: 'L5', department: 'Sales', reportingManager: cA, email: 'cc@nayar.example' });

const expectedUnique = baseTotal + 1 + 1 + 1 + 3;

const rnd = mulberry32(42);
const shuffled = shuffle(employees, rnd);

const t0 = performance.now();
const analysis = analyzeOrgStructure(shuffled);
const elapsedMs = performance.now() - t0;

let failures: string[] = [];
const check = (cond: boolean, label: string) => {
  if (!cond) failures.push(label);
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
};

const expectedTotal = 1 + EVPS + EVPS * DIRS_PER_EVP + EVPS * DIRS_PER_EVP * MGRS_PER_DIR + EVPS * DIRS_PER_EVP * MGRS_PER_DIR * ICS_PER_MGR + 7;
const expectedManagerCount = 1 + EVPS + EVPS * DIRS_PER_EVP + EVPS * DIRS_PER_EVP * MGRS_PER_DIR + 2;
const expectedManager0Directs = ICS_PER_MGR + 1;
const expectedDir0Sub = MGRS_PER_DIR + expectedManager0Directs + (MGRS_PER_DIR - 1) * ICS_PER_MGR;

check(analysis.totalCount === expectedTotal, `totalCount = ${analysis.totalCount} (expect ${expectedTotal}, >11k)`);
check(analysis.duplicateIdCount === 1, `duplicateIdCount = ${analysis.duplicateIdCount} (expect 1)`);
check(analysis.selfReportCount === 1, `selfReportCount = ${analysis.selfReportCount} (expect 1)`);
check(analysis.orphanCount === 1, `orphanCount = ${analysis.orphanCount} (expect 1)`);
check(analysis.cycleCount === 1, `cycleCount = ${analysis.cycleCount} (expect 1)`);
check(analysis.rootCount === 4, `rootCount = ${analysis.rootCount} (expect 4: CEO + orphan + self-report + cycle-break)`);

const visited = new Set<string>();
let doubleVisit = false;
const stack: OrgNode[] = [...analysis.roots];
while (stack.length) {
  const node = stack.pop()!;
  const key = node.employee.id || node.employee.name.toLowerCase();
  if (visited.has(key)) { doubleVisit = true; continue; }
  visited.add(key);
  for (const c of node.children) stack.push(c);
}
check(!doubleVisit, `no node appears twice in the tree`);
check(visited.size === expectedUnique, `tree covers ${visited.size} unique nodes (expect ${expectedUnique})`);
check(analysis.nodeMap.size === expectedUnique, `nodeMap size = ${analysis.nodeMap.size} (expect ${expectedUnique})`);

const ceoNode = analysis.nodeMap.get(ceoId);
check(!!ceoNode && ceoNode.depth === 0, `CEO is root at depth 0`);
check(!!ceoNode && ceoNode.directsCount === EVPS, `CEO directs = ${ceoNode?.directsCount} (expect ${EVPS})`);
check(!!ceoNode && ceoNode.totalSubordinatesCount === expectedUnique - 6, `CEO total subordinates = ${ceoNode?.totalSubordinatesCount} (expect ${expectedUnique - 6})`);

const evpNode = analysis.nodeMap.get(evps[0]);
check(!!evpNode && evpNode.directsCount === DIRS_PER_EVP, `EVP0 directs = ${evpNode?.directsCount} (expect ${DIRS_PER_EVP})`);
const dirNode = analysis.nodeMap.get(directors[0]);
check(!!dirNode && dirNode.directsCount === MGRS_PER_DIR, `Director0 directs = ${dirNode?.directsCount} (expect ${MGRS_PER_DIR})`);
check(!!dirNode && dirNode.totalSubordinatesCount === expectedDir0Sub, `Director0 subordinates = ${dirNode?.totalSubordinatesCount} (expect ${expectedDir0Sub})`);

const mgrNode = analysis.nodeMap.get(managers[0]);
check(!!mgrNode && mgrNode.directsCount === expectedManager0Directs, `Manager0 directs = ${mgrNode?.directsCount} (expect ${expectedManager0Directs}: ${ICS_PER_MGR} ICs + 1 dup)`);
check(!!mgrNode && mgrNode.spanStatus === 'Overloaded', `Manager0 span = ${mgrNode?.spanStatus} (expect Overloaded)`);

const txNode = Array.from(analysis.nodeMap.values()).find(n => String(n.employee.id).startsWith('TX-'));
check(!!txNode && txNode.depth === 4, `text-ID employee resolved into tree at correct parent`);

check(analysis.maxDepth >= 4, `maxDepth = ${analysis.maxDepth} (expect >= 4)`);
check(analysis.managerCount === expectedManagerCount, `managerCount = ${analysis.managerCount} (expect ${expectedManagerCount})`);
check(analysis.avgSpanOfControl > 8, `avgSpanOfControl = ${analysis.avgSpanOfControl} (expect ~27, high-span synthetic data)`);
check(analysis.departmentCount === EVPS + 1, `departmentCount = ${analysis.departmentCount} (expect ${EVPS + 1} incl Executive Office)`);
check(elapsedMs < 3000, `analyzeOrgStructure on ${employees.length} records in ${elapsedMs.toFixed(1)}ms (< 3000ms)`);

const issueCodes = new Set(analysis.issues.map(i => i.code));
check(!issueCodes.has('MISSING_ID'), `no MISSING_ID issues`);
check(issueCodes.has('DUPLICATE_ID'), `DUPLICATE_ID issue present`);
check(issueCodes.has('SELF_REPORT'), `SELF_REPORT issue present`);
check(issueCodes.has('ORPHAN_MANAGER'), `ORPHAN_MANAGER issue present`);
check(issueCodes.has('CYCLE_DETECTED'), `CYCLE_DETECTED issue present`);

console.log(`\nTotal records: ${employees.length} (base ${baseTotal} + 7 synthetic defects)`);
console.log(failures.length === 0 ? 'ALL CHECKS PASSED' : `${failures.length} CHECKS FAILED`);
process.exit(failures.length === 0 ? 0 : 1);
