import pptxgen from 'pptxgenjs';
import * as XLSX from 'xlsx';
import { Employee, StandardizedRole } from '../types';
import { analyzeOrgStructure, OrgAnalysis, OrgNode } from './orgEngine';

const BG_PAGE = 'F8FAFC';
const TEXT_DARK = '0F172A';
const TEXT_MUTED = '64748B';
const LINE_COLOR = '4F46E5';

const DEPT_PALETTE = [
  '3B82F6',
  '8B5CF6',
  'F59E0B',
  '6366F1',
  '10B981',
  'EC4899',
  '06B6D4',
  '64748B',
  '0D9488',
  '0284C7',
  '7C3AED',
  'D97706'
];

const MAX_DEPT_COLS = 8;
const MAX_DEPT_SLIDES = 10;
const MAX_PANORAMA_DEPTH = 6;

function deptOf(emp: Employee): string {
  return (emp.department || '').trim() || 'Unassigned';
}

function roleTitle(emp: Employee): string {
  return (emp.jobTitle || emp.designation || emp.name || 'Employee').trim();
}

function shortRole(emp: Employee, maxLen = 20): string {
  const t = roleTitle(emp);
  return t.length > maxLen ? t.slice(0, maxLen - 1).trimEnd() + '…' : t;
}

function careerBand(level: string): number {
  const m = (level || '').match(/\d+/g);
  if (!m) return 0;
  return Math.max(...m.map(Number));
}

function bandLabel(band: number): string {
  if (band >= 9) return 'L9–L10 Executive';
  if (band >= 7) return 'L7–L8 Senior Leadership';
  if (band >= 6) return 'L6 Directorship';
  if (band >= 5) return 'L5 Lead';
  if (band >= 4) return 'L4 Senior';
  if (band >= 1) return 'L1–L3 Associate';
  return 'Unclassified';
}

interface DeptStat {
  name: string;
  count: number;
}

function deptStats(employees: Employee[], max = 12): DeptStat[] {
  const counts = new Map<string, number>();
  employees.forEach(e => {
    const d = deptOf(e);
    counts.set(d, (counts.get(d) || 0) + 1);
  });
  const sorted = Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (sorted.length <= max) return sorted;
  const kept = sorted.slice(0, max - 1);
  const rest = sorted.slice(max - 1).reduce((acc, d) => acc + d.count, 0);
  return [...kept, { name: 'Other', count: rest }];
}

interface BandStat {
  label: string;
  value: number;
  color: string;
}

function bandStats(employees: Employee[], max = 8): BandStat[] {
  const groups = new Map<string, { value: number; band: number; label: string }>();
  employees.forEach(e => {
    const b = careerBand(e.careerLevel);
    const label = bandLabel(b);
    const cur = groups.get(label) || { value: 0, band: b, label };
    cur.value += 1;
    groups.set(label, cur);
  });
  const sorted = Array.from(groups.values()).sort((a, b) => b.band - a.band);
  if (sorted.length <= max) {
    return sorted.map((g, i) => ({
      label: `${g.label} (${g.value})`,
      value: g.value,
      color: DEPT_PALETTE[i % DEPT_PALETTE.length]
    }));
  }
  const kept = sorted.slice(0, max - 1);
  const rest = sorted.slice(max - 1).reduce((acc, g) => acc + g.value, 0);
  return [
    ...kept.map((g, i) => ({
      label: `${g.label} (${g.value})`,
      value: g.value,
      color: DEPT_PALETTE[i % DEPT_PALETTE.length]
    })),
    { label: `Other (${rest})`, value: rest, color: DEPT_PALETTE[max - 1] }
  ];
}

interface LevelBucket {
  depth: number;
  deptNodes: Map<string, OrgNode[]>;
}

function buildLevelBuckets(
  analysis: OrgAnalysis,
  maxRenderDepth: number
): { buckets: LevelBucket[]; deeperCount: number; deeperMinDepth: number } {
  const buckets: LevelBucket[] = [];
  let deeperCount = 0;
  let deeperMinDepth = Infinity;
  const queue: Array<{ node: OrgNode; depth: number }> = analysis.roots.map(r => ({ node: r, depth: 0 }));
  for (let i = 0; i < queue.length; i++) {
    const { node, depth } = queue[i];
    if (depth >= maxRenderDepth) {
      deeperCount++;
      deeperMinDepth = Math.min(deeperMinDepth, depth);
      node.children.forEach(c => queue.push({ node: c, depth: depth + 1 }));
      continue;
    }
    if (depth >= buckets.length) buckets.push({ depth, deptNodes: new Map() });
    const bucket = buckets[depth];
    const dept = deptOf(node.employee);
    if (!bucket.deptNodes.has(dept)) bucket.deptNodes.set(dept, []);
    bucket.deptNodes.get(dept)!.push(node);
    node.children.forEach(c => queue.push({ node: c, depth: depth + 1 }));
  }
  return { buckets, deeperCount, deeperMinDepth };
}

function sortNodes(nodes: OrgNode[]): OrgNode[] {
  return nodes
    .slice()
    .sort(
      (a, b) =>
        b.totalSubordinatesCount - a.totalSubordinatesCount ||
        b.directsCount - a.directsCount ||
        (a.employee.name || '').localeCompare(b.employee.name || '')
    );
}

function buildDeptNodes(analysis: OrgAnalysis): Map<string, OrgNode[]> {
  const map = new Map<string, OrgNode[]>();
  analysis.nodeMap.forEach(node => {
    const d = deptOf(node.employee);
    if (!map.has(d)) map.set(d, []);
    map.get(d)!.push(node);
  });
  return map;
}

function pickDeptHead(deptNodes: Map<string, OrgNode[]>, dept: string): OrgNode | null {
  const nodes = deptNodes.get(dept);
  if (!nodes || nodes.length === 0) return null;
  return sortNodes(nodes).reduce((best, n) => {
    if (!best) return n;
    if (n.depth !== best.depth) return n.depth < best.depth ? n : best;
    return n.totalSubordinatesCount > best.totalSubordinatesCount ? n : best;
  }, null as OrgNode | null);
}

/**
 * Slide Header Component with Top-Left Stats Badge and Clean Title
 */
function addSlideHeader(
  slide: pptxgen.Slide,
  title: string,
  category: string,
  subtitle?: string,
  statsOrCount: string | number = 0
) {
  slide.background = { color: BG_PAGE };

  const statsStr =
    typeof statsOrCount === 'number' ? `${statsOrCount} Incumbents  •  Org Census` : statsOrCount;

  slide.addShape('roundRect', {
    x: 1.0,
    y: 0.4,
    w: 6.8,
    h: 0.38,
    fill: { color: 'EEF2FF' },
    line: { color: 'C7D2FE', width: 1 }
  });
  slide.addText(`●  ${category.toUpperCase()}   |   ${statsStr}`, {
    x: 1.0,
    y: 0.4,
    w: 6.8,
    h: 0.38,
    fontSize: 9.5,
    bold: true,
    align: 'left',
    color: '4338CA',
    fontFace: 'Calibri'
  });

  slide.addText(title, {
    x: 1.0,
    y: 0.85,
    w: 18.0,
    h: 0.52,
    fontSize: 24,
    bold: true,
    color: TEXT_DARK,
    fontFace: 'Calibri'
  });

  if (subtitle) {
    slide.addText(subtitle, {
      x: 1.0,
      y: 1.4,
      w: 18.0,
      h: 0.28,
      fontSize: 11,
      color: TEXT_MUTED,
      fontFace: 'Calibri'
    });
  }
}

/**
 * Executive Org Chart Card
 */
function drawExecutiveOrgCard(
  slide: pptxgen.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  subtitle: string,
  levelTag: string,
  headcountStr: string,
  options: {
    accentColor?: string;
    cardBg?: string;
    borderColor?: string;
    titleSize?: number;
    badgeBg?: string;
    showDiveIn?: boolean;
    footerLeft?: string;
  } = {}
) {
  const accent = options.accentColor || '4F46E5';
  const bg = options.cardBg || 'FFFFFF';
  const border = options.borderColor || accent;
  const badgeBg = options.badgeBg || 'EEF2FF';
  const tSize = options.titleSize || 12;
  const showDiveIn = options.showDiveIn !== false;
  const fLeft = options.footerLeft || headcountStr;

  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    fill: { color: bg },
    line: { color: border, width: 1.8 }
  });

  slide.addShape('roundRect', {
    x,
    y,
    w,
    h: 0.05,
    fill: { color: accent },
    line: { color: accent, width: 0 }
  });

  const levelParts = levelTag.split('•');
  const headerText = levelParts[0].trim();
  const badgeText = levelParts.length > 1 ? levelParts[1].trim() : headerText;

  slide.addText(`●  ${headerText}`, {
    x: x + 0.12,
    y: y + 0.07,
    w: w * 0.56,
    h: 0.26,
    fontSize: 8.5,
    bold: true,
    color: '475569',
    fontFace: 'Calibri'
  });

  const badgeW = Math.min(1.4, w * 0.4);
  slide.addShape('roundRect', {
    x: x + w - badgeW - 0.12,
    y: y + 0.07,
    w: badgeW,
    h: 0.26,
    fill: { color: badgeBg },
    line: { color: border, width: 0.8 }
  });
  slide.addText(badgeText, {
    x: x + w - badgeW - 0.12,
    y: y + 0.07,
    w: badgeW,
    h: 0.26,
    fontSize: 8,
    bold: true,
    align: 'center',
    color: accent,
    fontFace: 'Calibri'
  });

  slide.addShape('line', {
    x: x + 0.1,
    y: y + 0.36,
    w: w - 0.2,
    h: 0,
    line: { color: 'F1F5F9', width: 0.8 }
  });

  slide.addText(title, {
    x: x + 0.12,
    y: y + 0.38,
    w: w - 0.24,
    h: 0.36,
    fontSize: tSize,
    bold: true,
    align: 'left',
    color: TEXT_DARK,
    fontFace: 'Calibri'
  });

  if (subtitle && h >= 1.0) {
    slide.addText(subtitle, {
      x: x + 0.12,
      y: y + 0.72,
      w: w - 0.24,
      h: 0.26,
      fontSize: 9.5,
      color: TEXT_MUTED,
      fontFace: 'Calibri'
    });
  }

  if (h >= 1.05) {
    slide.addShape('line', {
      x: x + 0.1,
      y: y + h - 0.34,
      w: w - 0.2,
      h: 0,
      line: { color: 'F1F5F9', width: 0.8 }
    });

    slide.addText(fLeft, {
      x: x + 0.12,
      y: y + h - 0.32,
      w: w * 0.62,
      h: 0.26,
      fontSize: 9.5,
      bold: true,
      color: accent,
      fontFace: 'Calibri'
    });

    if (showDiveIn && w >= 3.0) {
      slide.addShape('roundRect', {
        x: x + w - 0.95,
        y: y + h - 0.32,
        w: 0.85,
        h: 0.24,
        fill: { color: '2563EB' },
        line: { color: '2563EB', width: 0 }
      });
      slide.addText('View →', {
        x: x + w - 0.95,
        y: y + h - 0.32,
        w: 0.85,
        h: 0.24,
        fontSize: 8,
        bold: true,
        align: 'center',
        color: 'FFFFFF',
        fontFace: 'Calibri'
      });
    }
  }
}

/**
 * Draw Junction Dot (Pin) on Slide
 */
function drawJunctionPin(slide: pptxgen.Slide, cx: number, cy: number, color = '4F46E5') {
  slide.addShape('ellipse', {
    x: cx - 0.06,
    y: cy - 0.06,
    w: 0.12,
    h: 0.12,
    fill: { color },
    line: { color: 'E0E7FF', width: 1.5 }
  });
}

function deptColor(idx: number): string {
  return DEPT_PALETTE[idx % DEPT_PALETTE.length];
}

function buildDeck(pptx: pptxgen, employees: Employee[], standardizedRoles: StandardizedRole[], versionName: string) {
  const analysis = analyzeOrgStructure(employees);
  const totalHeadcount = analysis.totalCount;
  const deptCount = analysis.departmentCount;
  const layers = analysis.maxDepth + 1;
  const deptStatsData = deptStats(employees, 12);
  const bands = bandStats(employees, 8);

  // =========================================================================
  // SLIDE 1: COVER
  // =========================================================================
  const cover = pptx.addSlide();
  cover.background = { color: BG_PAGE };

  cover.addShape('roundRect', {
    x: 2.0,
    y: 1.2,
    w: 16.0,
    h: 8.8,
    fill: { color: 'FFFFFF' },
    line: { color: 'E2E8F0', width: 1.5 }
  });

  cover.addShape('roundRect', {
    x: 7.2,
    y: 1.8,
    w: 5.6,
    h: 0.45,
    fill: { color: 'EEF2FF' },
    line: { color: 'C7D2FE', width: 1 }
  });
  cover.addText('ORBIT PLATFORM  •  EXECUTIVE PRESENTATION DECK', {
    x: 7.2,
    y: 1.8,
    w: 5.6,
    h: 0.45,
    fontSize: 11,
    bold: true,
    align: 'center',
    color: '4338CA',
    fontFace: 'Calibri'
  });

  cover.addText('Organization Architecture & Hierarchy Presentation Deck', {
    x: 2.5,
    y: 2.6,
    w: 15.0,
    h: 1.4,
    fontSize: 34,
    bold: true,
    align: 'center',
    color: TEXT_DARK,
    fontFace: 'Calibri'
  });

  cover.addText(
    `Complete baseline census mapping of ${totalHeadcount} incumbents across ${deptCount} departments with ${layers} management layers derived from the validated organizational dataset.`,
    {
      x: 3.5,
      y: 4.1,
      w: 13.0,
      h: 0.8,
      fontSize: 14,
      align: 'center',
      color: TEXT_MUTED,
      fontFace: 'Calibri'
    }
  );

  const coverKpis = [
    { label: 'TOTAL INCUMBENTS', val: `${totalHeadcount}`, sub: '100% Census Baseline', color: '3B82F6' },
    { label: 'DEPARTMENTS', val: `${deptCount}`, sub: 'Functional Scope', color: '8B5CF6' },
    { label: 'MANAGEMENT LAYERS', val: `${layers}`, sub: 'Root to Deepest Role', color: '0D9488' },
    { label: 'PEOPLE LEADERS', val: `${analysis.managerCount}`, sub: `Avg Span ${analysis.avgSpanOfControl}`, color: 'D97706' }
  ];

  coverKpis.forEach((kpi, idx) => {
    const cardW = 3.3;
    const startX = 2.8 + idx * 3.65;

    cover.addShape('roundRect', {
      x: startX,
      y: 5.5,
      w: cardW,
      h: 3.2,
      fill: { color: 'F8FAFC' },
      line: { color: 'E2E8F0', width: 1.2 }
    });

    cover.addText(kpi.val, {
      x: startX,
      y: 6.0,
      w: cardW,
      h: 0.9,
      fontSize: 28,
      bold: true,
      align: 'center',
      color: kpi.color,
      fontFace: 'Calibri'
    });

    cover.addText(kpi.label, {
      x: startX,
      y: 7.0,
      w: cardW,
      h: 0.4,
      fontSize: 11,
      bold: true,
      align: 'center',
      color: '1E293B',
      fontFace: 'Calibri'
    });

    cover.addText(kpi.sub, {
      x: startX,
      y: 7.5,
      w: cardW,
      h: 0.4,
      fontSize: 9.5,
      align: 'center',
      color: '64748B',
      fontFace: 'Calibri'
    });
  });

  // =========================================================================
  // SLIDE 2: WORKFORCE ANALYTICS
  // =========================================================================
  const sCharts = pptx.addSlide();
  addSlideHeader(
    sCharts,
    'Workforce Analytics — Department & Seniority Distribution',
    'Enterprise Analytics',
    'Quantitative headcount breakdown by functional department and career seniority band.',
    totalHeadcount
  );

  sCharts.addChart(
    pptx.ChartType.bar,
    [
      {
        name: 'Headcount',
        labels: deptStatsData.map(d => d.name),
        values: deptStatsData.map(d => d.count)
      }
    ],
    {
      x: 1.0,
      y: 2.0,
      w: 8.8,
      h: 8.2,
      barDir: 'bar',
      showValue: true,
      chartColors: ['3B82F6'],
      title: 'Headcount by Department',
      showLegend: false,
      catAxisLabelFontSize: 9,
      catAxisLabelColor: '334155',
      valAxisLabelColor: '64748B'
    }
  );

  sCharts.addChart(
    pptx.ChartType.doughnut,
    [
      {
        name: 'Seniority Mix',
        labels: bands.map(b => b.label),
        values: bands.map(b => b.value)
      }
    ],
    {
      x: 10.2,
      y: 2.0,
      w: 8.8,
      h: 8.2,
      showValue: true,
      showPercent: true,
      holeSize: 55,
      chartColors: bands.map(b => b.color),
      title: 'Career Band & Seniority Mix (Census)',
      showLegend: true,
      legendPos: 'b',
      legendColor: '475569',
      legendFontSize: 9
    }
  );

  // =========================================================================
  // SLIDE 3: LEADERSHIP STRUCTURE
  // =========================================================================
  const sLead = pptx.addSlide();
  addSlideHeader(
    sLead,
    'Leadership & Management Structure',
    'Enterprise Architecture',
    'Top-level leaders and the immediate management layer derived from actual reporting relationships.',
    totalHeadcount
  );

  const roots = sortNodes(analysis.roots).slice(0, 6);
  const topRoot = roots[0];

  if (topRoot) {
    drawExecutiveOrgCard(
      sLead,
      6.4,
      1.7,
      7.2,
      1.55,
      roleTitle(topRoot.employee),
      topRoot.employee.name || '',
      `TIER 0: EXECUTIVE APEX • ${analysis.maxDepth + 1} Layers`,
      `${topRoot.totalSubordinatesCount} Total Workforce`,
      {
        accentColor: '4F46E5',
        cardBg: 'FFFFFF',
        borderColor: '4F46E5',
        badgeBg: 'EEF2FF',
        titleSize: 13.5,
        showDiveIn: false,
        footerLeft: `${deptOf(topRoot.employee)} • ${topRoot.directsCount} Direct Reports`
      }
    );

    sLead.addShape('line', { x: 10.0, y: 3.25, w: 0, h: 0.35, line: { color: LINE_COLOR, width: 2.0 } });
    drawJunctionPin(sLead, 10.0, 3.6, '4F46E5');
  }

  const leaders = roots.slice(0, 6);
  const leaderCount = leaders.length;
  if (leaderCount > 0) {
    const cardW = 4.1;
    const cardH = 1.3;
    const cols = 3;
    const gap = 0.5;
    const totalW = cols * cardW + (cols - 1) * gap;
    const startX = (20 - totalW) / 2;
    const rowY = 3.6;

    sLead.addShape('line', {
      x: startX + cardW / 2,
      y: 3.6,
      w: totalW - cardW,
      h: 0,
      line: { color: LINE_COLOR, width: 2.0 }
    });

    leaders.forEach((r, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (cardW + gap);
      const y = rowY + 0.35 + row * (cardH + 0.3);

      sLead.addShape('line', {
        x: x + cardW / 2,
        y: rowY,
        w: 0,
        h: 0.35,
        line: { color: LINE_COLOR, width: 1.8 }
      });
      drawJunctionPin(sLead, x + cardW / 2, rowY, '4F46E5');

      drawExecutiveOrgCard(sLead, x, y, cardW, cardH, shortRole(r.employee), r.employee.name || '', 'Tier 1: Direct Leader', `${r.directsCount} Direct • ${r.totalSubordinatesCount} Total`, {
        accentColor: deptColor(idx),
        cardBg: 'FFFFFF',
        borderColor: deptColor(idx),
        badgeBg: 'EEF2FF',
        titleSize: 11.5,
        showDiveIn: false,
        footerLeft: deptOf(r.employee)
      });
    });
  }

  // Management stats rail
  const railY = 8.4;
  const stats = [
    { label: 'PEOPLE LEADERS', value: `${analysis.managerCount}` },
    { label: 'MANAGEMENT LAYERS', value: `${analysis.maxDepth + 1}` },
    { label: 'AVG SPAN OF CONTROL', value: `${analysis.avgSpanOfControl}` },
    { label: 'ROOT LEADERS', value: `${analysis.rootCount}` }
  ];
  stats.forEach((s, idx) => {
    const cardW = 4.2;
    const x = 1.4 + idx * 4.4;
    sLead.addShape('roundRect', {
      x,
      y: railY,
      w: cardW,
      h: 1.5,
      fill: { color: 'F1F5F9' },
      line: { color: 'E2E8F0', width: 1 }
    });
    sLead.addText(s.value, {
      x,
      y: railY + 0.15,
      w: cardW,
      h: 0.7,
      fontSize: 24,
      bold: true,
      align: 'center',
      color: '4338CA',
      fontFace: 'Calibri'
    });
    sLead.addText(s.label, {
      x,
      y: railY + 0.9,
      w: cardW,
      h: 0.4,
      fontSize: 10,
      bold: true,
      align: 'center',
      color: '475569',
      fontFace: 'Calibri'
    });
  });

  // =========================================================================
  // SLIDE 4: MASTER PANORAMA (dept x level tier rows)
  // =========================================================================
  const sMaster = pptx.addSlide();
  addSlideHeader(
    sMaster,
    'Complete Top-to-Bottom Enterprise Org Panorama',
    'Master Hierarchy',
    'Reporting structure from top-level leaders down through each department and management layer.',
    totalHeadcount
  );

  const deptList = deptStats(employees, MAX_DEPT_COLS).map((d, i) => ({ ...d, color: deptColor(i) }));
  const { buckets, deeperCount, deeperMinDepth } = buildLevelBuckets(analysis, MAX_PANORAMA_DEPTH);

  const apexNodes = sortNodes(analysis.roots).slice(0, 3);
  if (apexNodes.length > 0) {
    const apex = apexNodes[0];
    drawExecutiveOrgCard(sMaster, 7.5, 1.35, 5.0, 0.85, shortRole(apex.employee, 26), '', `Tier 0: Apex • ${analysis.maxDepth + 1} Layers`, `${apex.totalSubordinatesCount} Subordinates`, {
      accentColor: '4F46E5',
      cardBg: 'FFFFFF',
      borderColor: '4F46E5',
      badgeBg: 'EEF2FF',
      titleSize: 11.5,
      showDiveIn: false
    });
    sMaster.addShape('line', { x: 10.0, y: 2.2, w: 0, h: 0.2, line: { color: LINE_COLOR, width: 1.8 } });
    drawJunctionPin(sMaster, 10.0, 2.4, '4F46E5');
  }

  // Department header pills
  const numCols = deptList.length;
  const colW = 2.0;
  const colGap = 0.15;
  const totalW = numCols * colW + (numCols - 1) * colGap;
  const startX = (20 - totalW) / 2;

  deptList.forEach((d, idx) => {
    const x = startX + idx * (colW + colGap);
    const centerX = x + colW / 2;

    sMaster.addShape('line', { x: centerX, y: 2.4, w: 0, h: 0.2, line: { color: LINE_COLOR, width: 1.8 } });
    drawJunctionPin(sMaster, centerX, 2.4, '4F46E5');

    sMaster.addShape('roundRect', {
      x,
      y: 2.6,
      w: colW,
      h: 0.32,
      fill: { color: d.color },
      line: { color: d.color, width: 0 }
    });
    sMaster.addText(`${d.name} (${d.count})`, {
      x,
      y: 2.6,
      w: colW,
      h: 0.32,
      fontSize: 8,
      bold: true,
      align: 'center',
      color: 'FFFFFF',
      fontFace: 'Calibri'
    });
  });

  const cardH = 0.72;
  const rowGap = 0.28;
  const rowStartY = 3.15;
  const maxRows = 6;

  buckets.slice(0, maxRows).forEach((bucket, rIdx) => {
    const rowY = rowStartY + rIdx * (cardH + rowGap);
    const band = Math.max(...bucket.deptNodes.size ? Array.from(bucket.deptNodes.values()).flat().map(n => careerBand(n.employee.careerLevel)) : [0]);

    sMaster.addShape('roundRect', {
      x: 0.6,
      y: rowY,
      w: 1.5,
      h: cardH,
      fill: { color: 'F1F5F9' },
      line: { color: 'CBD5E1', width: 1 }
    });
    sMaster.addText(`TIER ${rIdx + 1}\n${bandLabel(band)}`, {
      x: 0.6,
      y: rowY,
      w: 1.5,
      h: cardH,
      fontSize: 7.5,
      bold: true,
      align: 'center',
      valign: 'middle',
      color: '1E293B',
      fontFace: 'Calibri'
    });

    deptList.forEach((d, cIdx) => {
      const x = startX + cIdx * (colW + colGap);
      const centerX = x + colW / 2;
      const nodes = bucket.deptNodes.get(d.name) || [];

      if (nodes.length > 0) {
        const top = sortNodes(nodes)[0];
        sMaster.addShape('line', { x: centerX, y: rowY - 0.12, w: 0, h: 0.12, line: { color: d.color, width: 1.5 } });
        drawJunctionPin(sMaster, centerX, rowY - 0.12, d.color);

        const totalSub = nodes.reduce((acc, n) => acc + n.totalSubordinatesCount, 0);
        drawExecutiveOrgCard(sMaster, x, rowY, colW, cardH, shortRole(top.employee, 14), '', `L${careerBand(top.employee.careerLevel)}`, `${nodes.length} Staff`, {
          accentColor: d.color,
          cardBg: 'FFFFFF',
          borderColor: d.color,
          badgeBg: 'EEF2FF',
          titleSize: 8,
          showDiveIn: false,
          footerLeft: totalSub > nodes.length ? `${nodes.length} direct` : ''
        });
      } else {
        sMaster.addShape('line', {
          x: centerX,
          y: rowY - 0.12,
          w: 0,
          h: cardH + 0.24,
          line: { color: d.color, width: 1.3, dashType: 'dash' }
        });
      }
    });
  });

  if (deeperCount > 0) {
    const rowY = rowStartY + Math.min(buckets.length, maxRows) * (cardH + rowGap);
    if (rowY < 10.6) {
      sMaster.addShape('roundRect', {
        x: startX,
        y: rowY,
        w: totalW,
        h: 0.55,
        fill: { color: 'EEF2FF' },
        line: { color: 'C7D2FE', width: 1 }
      });
      sMaster.addText(`${deeperCount} employees in deeper layers (depth ${deeperMinDepth}+) — see Department slides for full cascade`, {
        x: startX,
        y: rowY,
        w: totalW,
        h: 0.55,
        fontSize: 9.5,
        bold: true,
        align: 'center',
        valign: 'middle',
        color: '4338CA',
        fontFace: 'Calibri'
      });
    }
  }

  // =========================================================================
  // DEPARTMENT CASCADE SLIDES
  // =========================================================================
  const deptNodes = buildDeptNodes(analysis);
  const topDepts = deptStats(employees, MAX_DEPT_SLIDES);

  topDepts.forEach((dept, dIdx) => {
    const slide = pptx.addSlide();
    const dColor = deptColor(dIdx);
    addSlideHeader(slide, `${dept.name} — Cascading Org Tree`, 'Department Hierarchy', `Reporting structure within the ${dept.name} department (${dept.count} employees).`, dept.count);

    const head = pickDeptHead(deptNodes, dept.name);
    if (head) {
      drawExecutiveOrgCard(slide, 7.2, 1.55, 5.6, 1.15, shortRole(head.employee, 30), head.employee.name || '', `Dept Head • L${careerBand(head.employee.careerLevel)}`, `${head.totalSubordinatesCount} Subordinates`, {
        accentColor: dColor,
        cardBg: 'EEF2FF',
        borderColor: dColor,
        badgeBg: 'E0E7FF',
        titleSize: 13,
        showDiveIn: false
      });
    }

    const deptBucket = buildLevelBuckets({ ...analysis, roots: deptNodes.get(dept.name) || [] }, MAX_PANORAMA_DEPTH);
    const rows = deptBucket.buckets.filter(b => b.deptNodes.get(dept.name) && b.deptNodes.get(dept.name)!.length > 0).slice(0, 5);

    rows.forEach((bucket, rIdx) => {
      const nodes = sortNodes(bucket.deptNodes.get(dept.name) || []);
      const rowY = 3.15 + rIdx * 1.15;
      const shown = nodes.slice(0, 6);
      const extra = nodes.length - shown.length;

      const cardW = 2.9;
      const cardGap = 0.3;
      const totalW2 = shown.length * cardW + (shown.length - 1) * cardGap;
      const startX2 = (20 - totalW2) / 2;

      if (rIdx === 0) {
        slide.addShape('line', { x: 10.0, y: 2.7, w: 0, h: 0.45, line: { color: LINE_COLOR, width: 2.0 } });
        drawJunctionPin(slide, 10.0, 3.15, dColor);
      }

      shown.forEach((n, cIdx) => {
        const x = startX2 + cIdx * (cardW + cardGap);
        const centerX = x + cardW / 2;
        slide.addShape('line', { x: centerX, y: rowY - 0.15, w: 0, h: 0.15, line: { color: dColor, width: 1.5 } });
        drawJunctionPin(slide, centerX, rowY - 0.15, dColor);

        drawExecutiveOrgCard(slide, x, rowY, cardW, 0.85, shortRole(n.employee, 18), '', `L${careerBand(n.employee.careerLevel)}`, `${n.directsCount} Direct`, {
          accentColor: dColor,
          cardBg: 'FFFFFF',
          borderColor: 'CBD5E1',
          badgeBg: 'EEF2FF',
          titleSize: 9.5,
          showDiveIn: false,
          footerLeft: n.totalSubordinatesCount > n.directsCount ? `${n.totalSubordinatesCount} total` : ''
        });
      });

      if (extra > 0) {
        const x = startX2 + shown.length * (cardW + cardGap);
        slide.addShape('roundRect', {
          x,
          y: rowY,
          w: cardW,
          h: 0.85,
          fill: { color: 'F1F5F9' },
          line: { color: 'CBD5E1', width: 1 }
        });
        slide.addText(`+${extra} more`, {
          x,
          y: rowY,
          w: cardW,
          h: 0.85,
          fontSize: 10,
          bold: true,
          align: 'center',
          valign: 'middle',
          color: '475569',
          fontFace: 'Calibri'
        });
      }
    });

    if (deptBucket.deeperCount > 0) {
      slide.addText(`${deptBucket.deeperCount} employees in deeper layers within ${dept.name}`, {
        x: 1.0,
        y: 10.4,
        w: 18.0,
        h: 0.4,
        fontSize: 9,
        align: 'center',
        color: TEXT_MUTED,
        fontFace: 'Calibri'
      });
    }
  });

  // =========================================================================
  // SPAN OF CONTROL & MANAGEMENT INTELLIGENCE
  // =========================================================================
  const sSpan = pptx.addSlide();
  addSlideHeader(
    sSpan,
    'Management Depth & Span of Control Intelligence',
    'Structural Analytics',
    'Analysis of organizational height, reporting spans and managerial leverage across all functions.',
    totalHeadcount
  );

  const spanDepts = deptStats(employees, 10).map((d, i) => {
    const nodes = deptNodes.get(d.name) || [];
    const managers = nodes.filter(n => n.directsCount > 0);
    const avg = managers.length > 0 ? parseFloat((managers.reduce((acc, m) => acc + m.directsCount, 0) / managers.length).toFixed(2)) : 0;
    return { name: d.name, avg, color: deptColor(i) };
  });

  sSpan.addChart(
    pptx.ChartType.bar,
    [
      {
        name: 'Direct Staff per Lead',
        labels: spanDepts.map(d => d.name),
        values: spanDepts.map(d => d.avg)
      }
    ],
    {
      x: 1.0,
      y: 2.0,
      w: 8.8,
      h: 8.2,
      barDir: 'col',
      showValue: true,
      chartColors: ['0D9488'],
      title: 'Average Span of Control by Department (Target: 1:4 – 1:8)',
      showLegend: false,
      catAxisLabelFontSize: 9,
      catAxisLabelColor: '334155',
      valAxisLabelColor: '64748B'
    }
  );

  const icCount = employees.length - analysis.managerCount;
  sSpan.addChart(
    pptx.ChartType.doughnut,
    [
      {
        name: 'Workforce Role Mix',
        labels: [`Individual Contributors (${icCount})`, `People Leaders (${analysis.managerCount})`],
        values: [icCount, analysis.managerCount]
      }
    ],
    {
      x: 10.2,
      y: 2.0,
      w: 8.8,
      h: 8.2,
      showValue: true,
      showPercent: true,
      holeSize: 55,
      chartColors: ['0D9488', '3B82F6'],
      title: 'Individual Contributor vs Management Leverage Ratio',
      showLegend: true,
      legendPos: 'b',
      legendColor: '475569'
    }
  );

  // =========================================================================
  // DATA QUALITY & STRUCTURAL HEALTH
  // =========================================================================
  const sHealth = pptx.addSlide();
  addSlideHeader(
    sHealth,
    'Organization Structural Health & Data Quality',
    'Governance',
    'Validation findings from the canonical organization engine.',
    totalHeadcount
  );

  const issueSummary = [
    { label: 'Duplicate IDs', value: analysis.duplicateIdCount, color: 'EF4444' },
    { label: 'Reporting Cycles', value: analysis.cycleCount, color: 'EF4444' },
    { label: 'Missing Managers', value: analysis.orphanCount, color: 'F59E0B' },
    { label: 'Self-Reports', value: analysis.selfReportCount, color: 'F59E0B' }
  ];
  const totalIssues = analysis.issues.length;

  if (totalIssues === 0) {
    sHealth.addShape('roundRect', {
      x: 3.0,
      y: 2.5,
      w: 14.0,
      h: 2.5,
      fill: { color: 'ECFDF5' },
      line: { color: '34D399', width: 1.5 }
    });
    sHealth.addText('No structural issues detected', {
      x: 3.0,
      y: 3.0,
      w: 14.0,
      h: 0.7,
      fontSize: 22,
      bold: true,
      align: 'center',
      color: '065F46',
      fontFace: 'Calibri'
    });
    sHealth.addText(`All ${totalHeadcount} employees were placed in the canonical organization tree with resolvable reporting relationships.`, {
      x: 3.0,
      y: 3.8,
      w: 14.0,
      h: 0.6,
      fontSize: 12,
      align: 'center',
      color: '047857',
      fontFace: 'Calibri'
    });
  } else {
    issueSummary.forEach((s, idx) => {
      const cardW = 4.2;
      const x = 1.4 + idx * 4.4;
      sHealth.addShape('roundRect', {
        x,
        y: 2.2,
        w: cardW,
        h: 1.6,
        fill: { color: 'F1F5F9' },
        line: { color: 'E2E8F0', width: 1 }
      });
      sHealth.addText(`${s.value}`, {
        x,
        y: 2.35,
        w: cardW,
        h: 0.7,
        fontSize: 26,
        bold: true,
        align: 'center',
        color: s.color,
        fontFace: 'Calibri'
      });
      sHealth.addText(s.label.toUpperCase(), {
        x,
        y: 3.1,
        w: cardW,
        h: 0.4,
        fontSize: 10,
        bold: true,
        align: 'center',
        color: '475569',
        fontFace: 'Calibri'
      });
    });

    const sampleIssues = analysis.issues.slice(0, 8);
    sHealth.addShape('roundRect', {
      x: 2.0,
      y: 4.4,
      w: 16.0,
      h: 0.4,
      fill: { color: 'FEF3C7' },
      line: { color: 'F59E0B', width: 1 }
    });
    sHealth.addText(`Total: ${totalIssues} structural finding(s) — full detail available in the downloadable report`, {
      x: 2.0,
      y: 4.4,
      w: 16.0,
      h: 0.4,
      fontSize: 10,
      bold: true,
      align: 'center',
      valign: 'middle',
      color: '92400E',
      fontFace: 'Calibri'
    });

    const issueLines: Array<{ text: string; options: any }> = sampleIssues.map(i => ({
      text: `[${i.code}] ${i.message}`,
      options: { fontSize: 11, color: '1E293B', bullet: true, breakLine: true, fontFace: 'Calibri' }
    }));
    if (analysis.issues.length > sampleIssues.length) {
      issueLines.push({
        text: `…and ${analysis.issues.length - sampleIssues.length} more findings.`,
        options: { fontSize: 11, color: '64748B', breakLine: true, fontFace: 'Calibri' }
      });
    }
    sHealth.addText(issueLines, { x: 2.5, y: 5.0, w: 15.0, h: 4.5 });
  }

  return pptx;
}

/**
 * 1. Export Complete Multi-Slide PowerPoint Presentation Deck (20" x 11.25")
 * Fully data-driven from the canonical organization engine.
 */
export async function exportAllOrgChartsPptx(
  employees: Employee[],
  standardizedRoles: StandardizedRole[],
  versionName = 'v1.0 (Live Baseline)'
): Promise<void> {
  const pptx = new pptxgen();

  pptx.defineLayout({ name: 'CUSTOM_20x11_25', width: 20.0, height: 11.25 });
  pptx.layout = 'CUSTOM_20x11_25';

  pptx.author = 'ORBIT Platform';
  pptx.company = 'ORBIT Platform';
  pptx.title = 'ORBIT — Complete Organization Hierarchy Presentation Deck (20x11.25)';

  if (employees.length === 0) {
    const empty = pptx.addSlide();
    empty.background = { color: BG_PAGE };
    empty.addText('No employee data available', {
      x: 1.0,
      y: 4.5,
      w: 18.0,
      h: 1.0,
      fontSize: 26,
      bold: true,
      align: 'center',
      color: TEXT_DARK,
      fontFace: 'Calibri'
    });
    empty.addText('Upload a workforce Excel file to generate the organization hierarchy deck.', {
      x: 1.0,
      y: 5.5,
      w: 18.0,
      h: 0.6,
      fontSize: 14,
      align: 'center',
      color: TEXT_MUTED,
      fontFace: 'Calibri'
    });
  } else {
    buildDeck(pptx, employees, standardizedRoles, versionName);
  }

  await pptx.writeFile({ fileName: `ORBIT_Organization_Hierarchy_Deck_20x11.25.pptx` });
}

/**
 * 2. Export Single Department PowerPoint Presentation (20" x 11.25")
 * Data-driven from the canonical organization engine.
 */
export async function exportDepartmentOrgChartPptx(
  deptName: string,
  employees: Employee[],
  standardizedRoles: StandardizedRole[]
): Promise<void> {
  const pptx = new pptxgen();

  pptx.defineLayout({ name: 'CUSTOM_20x11_25', width: 20.0, height: 11.25 });
  pptx.layout = 'CUSTOM_20x11_25';

  const analysis = analyzeOrgStructure(employees);
  const deptNodes = buildDeptNodes(analysis);
  const matching = Array.from(deptNodes.entries()).find(
    ([d]) => d.toLowerCase() === deptName.toLowerCase()
  );
  const deptKey = matching ? matching[0] : deptName;
  const nodes = matching ? matching[1] : [];
  const deptCount = nodes.length;

  const slide = pptx.addSlide();
  addSlideHeader(slide, `${deptKey} — Organization Tree Architecture`, `${deptKey} Department`, `Reporting hierarchy within the ${deptKey} department.`, deptCount);

  const head = pickDeptHead(deptNodes, deptKey);
  if (head) {
    drawExecutiveOrgCard(slide, 7.0, 1.5, 6.0, 1.1, shortRole(head.employee, 30), head.employee.name || '', `Tier 0: Dept Head • L${careerBand(head.employee.careerLevel)}`, `${head.totalSubordinatesCount} Subordinates`, {
      accentColor: '4F46E5',
      cardBg: 'EEF2FF',
      borderColor: '4F46E5',
      badgeBg: 'E0E7FF',
      titleSize: 13.5
    });
  }

  slide.addShape('line', { x: 10.0, y: 2.6, w: 0, h: 0.35, line: { color: LINE_COLOR, width: 2.0 } });
  drawJunctionPin(slide, 10.0, 2.95, '4F46E5');

  const buckets = buildLevelBuckets({ ...analysis, roots: nodes }, 6);
  const rows = buckets.buckets.filter(b => b.deptNodes.get(deptKey) && b.deptNodes.get(deptKey)!.length > 0).slice(0, 5);

  rows.forEach((bucket, rIdx) => {
    const rowNodes = sortNodes(bucket.deptNodes.get(deptKey) || []);
    const rowY = 3.3 + rIdx * 1.3;
    const shown = rowNodes.slice(0, 4);
    const extra = rowNodes.length - shown.length;

    const cardW = 4.4;
    const cardGap = 0.4;
    const totalW = shown.length * cardW + (shown.length - 1) * cardGap;
    const startX = (20 - totalW) / 2;

    shown.forEach((n, cIdx) => {
      const x = startX + cIdx * (cardW + cardGap);
      const centerX = x + cardW / 2;
      slide.addShape('line', { x: centerX, y: rowY - 0.15, w: 0, h: 0.15, line: { color: '3B82F6', width: 1.5 } });
      drawJunctionPin(slide, centerX, rowY - 0.15, '3B82F6');

      drawExecutiveOrgCard(slide, x, rowY, cardW, 1.0, shortRole(n.employee, 22), n.employee.name || '', `L${careerBand(n.employee.careerLevel)}`, `${n.directsCount} Direct`, {
        accentColor: '3B82F6',
        cardBg: 'FFFFFF',
        borderColor: 'CBD5E1',
        badgeBg: 'EFF6FF',
        titleSize: 10.5,
        showDiveIn: false,
        footerLeft: n.totalSubordinatesCount > n.directsCount ? `${n.totalSubordinatesCount} total` : ''
      });
    });

    if (extra > 0) {
      slide.addText(`+${extra} more in this layer`, {
        x: 1.0,
        y: rowY,
        w: 18.0,
        h: 0.5,
        fontSize: 10,
        align: 'center',
        color: '64748B',
        fontFace: 'Calibri'
      });
    }
  });

  await pptx.writeFile({ fileName: `ORBIT_${deptKey.replace(/\s+/g, '_')}_Org_Hierarchy_20x11.25.pptx` });
}

/**
 * 3. Export Comprehensive Multi-Tab Excel Hierarchy Model (.xlsx)
 * Data-driven from the canonical organization engine with full hierarchy metadata.
 */
export function exportOrgHierarchyExcel(
  employees: Employee[],
  standardizedRoles: StandardizedRole[]
): void {
  const wb = XLSX.utils.book_new();
  const analysis = analyzeOrgStructure(employees);

  const summaryData = [
    ['ORBIT WORKFORCE & ORGANIZATION INTELLIGENCE PLATFORM'],
    ['Executive Organization Hierarchy Census Model (Engine-Derived)'],
    ['Generated At:', new Date().toLocaleString()],
    [''],
    ['Metric', 'Value', 'Benchmark / Target'],
    ['Total Headcount', analysis.totalCount, '100% Verified Census'],
    ['Departments', analysis.departmentCount, 'Functional Scope'],
    ['Management Layers', analysis.maxDepth + 1, 'Root to Deepest Role'],
    ['People Leaders', analysis.managerCount, 'Nodes with Direct Reports'],
    ['Root Leaders', analysis.rootCount, 'Top-Level Structure'],
    ['Avg Span of Control', analysis.avgSpanOfControl, 'Target 1:4 – 1:8'],
    ['Standardized Roles', standardizedRoles.length, 'Mapped Career Bands'],
    ['Duplicate IDs', analysis.duplicateIdCount, '0 Expected'],
    ['Reporting Cycles', analysis.cycleCount, '0 Expected'],
    ['Missing Managers', analysis.orphanCount, '0 Expected'],
    ['Self-Reports', analysis.selfReportCount, '0 Expected']
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Executive Summary');

  const censusRows = employees.map(e => {
    const node = analysis.nodeMap.get((e.id || '').trim() || (e.name || '').trim().toLowerCase());
    const band = careerBand(e.careerLevel);
    const parentNode = node && node.parentId ? analysis.nodeMap.get(node.parentId) : null;
    let status = 'Attached';
    if (!(e.id || '').trim()) status = 'Missing ID';
    else if (analysis.issues.some(i => i.code === 'DUPLICATE_ID' && i.employeeId === (e.id || '').trim())) status = 'Duplicate ID';
    else if (!node) status = 'Unplaced';
    else if (node.isRoot && node.parentId === null && (e.reportingManager || '').trim() && !/^(none|n\/a|na|-|self|board)/i.test((e.reportingManager || '').trim())) {
      status = analysis.selfReportCount > 0 && analysis.issues.some(i => i.code === 'SELF_REPORT' && i.employeeId === e.id) ? 'Self-Report' : 'Orphan';
    }
    return {
      'Employee ID': e.id,
      'Name': e.name,
      'Standardized Job Title': e.jobTitle || e.designation,
      'Internal Designation': e.designation,
      'Department': e.department,
      'Business Line': e.businessLine,
      'Career Level': e.careerLevel,
      'Band': band > 0 ? `L${band}` : '',
      'Reporting Manager (Raw)': e.reportingManager,
      'Resolved Manager': parentNode ? parentNode.employee.name : (node && node.isRoot ? '— (Root)' : ''),
      'Resolved Manager ID': parentNode ? parentNode.employee.id : (node && node.isRoot ? '— (Root)' : ''),
      'Depth': node ? node.depth : '',
      'Direct Reports': node ? node.directsCount : '',
      'Total Subordinates': node ? node.totalSubordinatesCount : '',
      'Span Status': node && node.directsCount > 0 ? node.spanStatus : '',
      'Location': e.location,
      'Structural Status': status
    };
  });
  const wsCensus = XLSX.utils.json_to_sheet(censusRows);
  XLSX.utils.book_append_sheet(wb, wsCensus, 'Employee Census');

  const issueRows = analysis.issues.map(i => ({
    'Type': i.type,
    'Code': i.code,
    'Message': i.message,
    'Employee ID': i.employeeId,
    'Employee Name': i.employeeName
  }));
  const wsIssues = XLSX.utils.json_to_sheet(issueRows);
  XLSX.utils.book_append_sheet(wb, wsIssues, 'Data Quality');

  XLSX.writeFile(wb, 'ORBIT_Engine_Derived_Organization_Hierarchy.xlsx');
}
