import * as XLSX from 'xlsx';
import pptxgen from 'pptxgenjs';
import { UniversalOrgNode } from './universalExcelParser';

function escapeHtml(str: unknown): string {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


/**
 * 1. EXCEL EXPORTER (.xlsx)
 */
export function exportOrgToExcel(nodes: UniversalOrgNode[], title = 'Organization_Hierarchy'): void {
  const wb = XLSX.utils.book_new();

  // Tab 1: Organization Census & Hierarchy Roster
  const rosterRows = nodes.map(n => ({
    'Node ID': n.id,
    'Incumbent Name': n.isVacant ? `${n.name} (Vacant)` : n.name,
    'Designation': n.designation,
    'Career Level / Tier': n.careerLevel,
    'Department': n.department,
    'Reporting Manager': n.reportingManager || '—',
    'Headcount': n.headcount,
    'Direct Reports': n.directReportIds ? n.directReportIds.length : 0,
    'Total Subordinates Governed': n.totalSubordinates || 0,
    'Status': n.isVacant ? 'To Be Hired / Vacant' : 'Active Incumbent',
    'Location': n.location || 'Office',
    'Email': n.email || '',
    'Employee ID': n.empId || ''
  }));

  const wsRoster = XLSX.utils.json_to_sheet(rosterRows);
  XLSX.utils.book_append_sheet(wb, wsRoster, 'Workforce Census');

  // Tab 2: Department Summaries
  const deptMap: Record<string, { count: number; roles: Set<string>; managers: Set<string> }> = {};
  nodes.forEach(n => {
    const d = n.department || 'Operations';
    if (!deptMap[d]) deptMap[d] = { count: 0, roles: new Set(), managers: new Set() };
    deptMap[d].count += n.headcount;
    deptMap[d].roles.add(n.designation);
    if (n.directReportIds && n.directReportIds.length > 0) {
      deptMap[d].managers.add(n.name);
    }
  });

  const deptRows = Object.entries(deptMap).map(([dept, data]) => ({
    'Department / Practice': dept,
    'Total Headcount': data.count,
    'Distinct Roles': data.roles.size,
    'People Managers': data.managers.size,
    'Workforce Share %': `${((data.count / Math.max(1, nodes.reduce((a, b) => a + b.headcount, 0))) * 100).toFixed(1)}%`
  }));

  const wsDept = XLSX.utils.json_to_sheet(deptRows);
  XLSX.utils.book_append_sheet(wb, wsDept, 'Department Distribution');

  // Save / Trigger Download
  const fileName = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * 2. POWERPOINT EXECUTIVE PRESENTATION DECK (.pptx)
 */
export async function exportOrgToPptx(nodes: UniversalOrgNode[], title = 'Executive Organization Hierarchy'): Promise<void> {
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'EXEC_WIDESCREEN', width: 20.0, height: 11.25 });
  pptx.layout = 'EXEC_WIDESCREEN';

  const totalHeadcount = nodes.reduce((a, b) => a + b.headcount, 0);
  const departments = Array.from(new Set(nodes.map(n => n.department).filter(Boolean)));

  // Slide 1: Cover Slide
  const coverSlide = pptx.addSlide();
  coverSlide.background = { color: '0B132B' }; // Deep Navy

  coverSlide.addText('MIRAN by MIKARSH', {
    x: 1.5, y: 2.2, w: 17.0, h: 0.6,
    fontSize: 16, bold: true, color: '2DD4BF', fontFace: 'Arial'
  });

  coverSlide.addText('See Your Roles. Shape Your Organization by MIKARSH.', {
    x: 1.5, y: 2.9, w: 17.0, h: 0.8,
    fontSize: 30, bold: true, color: 'FFFFFF', fontFace: 'Arial'
  });

  coverSlide.addText(`Mapping Intelligence for Role Architecture and Needs • ${totalHeadcount} Incumbents Across ${departments.length} Practices`, {
    x: 1.5, y: 4.5, w: 17.0, h: 0.8,
    fontSize: 15, color: '94A3B8', fontFace: 'Arial', align: 'left'
  });

  coverSlide.addText(`MIRAN by MIKARSH • Organizational Intelligence Platform • Generated ${new Date().toLocaleDateString()}`, {
    x: 1.5, y: 9.5, w: 17.0, h: 0.5,
    fontSize: 11, fontFace: 'Arial', color: '64748B'
  });

  // Slide 2: Enterprise Apex Hierarchy
  const apexSlide = pptx.addSlide();
  apexSlide.background = { color: 'F5F7FA' };

  apexSlide.addText('MIRAN — Enterprise Governance & Reporting Structure', {
    x: 1.0, y: 0.6, w: 18.0, h: 0.6, fontSize: 20, bold: true, color: '0B132B', fontFace: 'Arial'
  });

  // Draw Root Nodes (e.g. CEO and Tier 1 Leaders)
  const rootNode = nodes.find(n => !n.reportsToId) || nodes[0];
  if (rootNode) {
    // Root Card
    drawPptxCard(apexSlide, 7.5, 1.6, 5.0, 1.2, rootNode.name, rootNode.designation, rootNode.careerLevel, rootNode.directReportIds?.length || 0, rootNode.totalSubordinates || 0, rootNode.isVacant);

    // Direct reports under root
    const tier1Nodes = nodes.filter(n => n.reportsToId === rootNode.id);
    if (tier1Nodes.length > 0) {
      const cardW = 4.2;
      const gap = 0.5;
      const totalW = tier1Nodes.length * cardW + (tier1Nodes.length - 1) * gap;
      let startX = Math.max(0.8, (20.0 - totalW) / 2);

      // Bus bar
      if (tier1Nodes.length > 1) {
        apexSlide.addShape('line', {
          x: startX + cardW / 2, y: 3.4, w: Math.min(18.0, (tier1Nodes.length - 1) * (cardW + gap)), h: 0,
          line: { color: '4F46E5', width: 2 }
        });
      }

      tier1Nodes.slice(0, 4).forEach((t1, idx) => {
        const x = startX + idx * (cardW + gap);
        drawPptxCard(apexSlide, x, 3.8, cardW, 1.2, t1.name, t1.designation, t1.careerLevel, t1.directReportIds?.length || 0, t1.totalSubordinates || 0, t1.isVacant);
      });
    }
  }

  // Slide per Department
  departments.forEach(dept => {
    const deptNodes = nodes.filter(n => n.department === dept);
    const deptSlide = pptx.addSlide();
    deptSlide.background = { color: 'F8FAFC' };

    deptSlide.addText(`${dept} Practice — Organization Hierarchy`, {
      x: 1.0, y: 0.6, w: 18.0, h: 0.6, fontSize: 20, bold: true, color: '0F172A', fontFace: 'Calibri'
    });

    const deptHead = deptNodes.find(n => !n.reportsToId || !deptNodes.some(p => p.id === n.reportsToId)) || deptNodes[0];

    if (deptHead) {
      drawPptxCard(deptSlide, 7.5, 1.5, 5.0, 1.2, deptHead.name, deptHead.designation, deptHead.careerLevel, deptHead.directReportIds?.length || 0, deptHead.totalSubordinates || 0, deptHead.isVacant);

      const subordinates = deptNodes.filter(n => n.reportsToId === deptHead.id);
      if (subordinates.length > 0) {
        const itemW = 4.0;
        const gap = 0.4;
        const count = Math.min(4, subordinates.length);
        const sX = (20.0 - (count * itemW + (count - 1) * gap)) / 2;

        subordinates.slice(0, 4).forEach((sub, sIdx) => {
          const x = sX + sIdx * (itemW + gap);
          drawPptxCard(deptSlide, x, 3.6, itemW, 1.15, sub.name, sub.designation, sub.careerLevel, sub.directReportIds?.length || 0, sub.totalSubordinates || 0, sub.isVacant);
        });
      }
    }
  });

  const fileName = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pptx`;
  await pptx.writeFile({ fileName });
}

function drawPptxCard(slide: pptxgen.Slide, x: number, y: number, w: number, h: number, name: string, desig: string, level: string, directs: number, total: number, isVacant = false) {
  const bg = isVacant ? 'FEF2F2' : 'FFFFFF';
  const border = isVacant ? 'DC2626' : '4F46E5';
  const nameColor = isVacant ? '991B1B' : '0F172A';
  const desigColor = isVacant ? 'DC2626' : '4338CA';

  slide.addShape('rect', {
    x, y, w, h,
    fill: { color: bg },
    line: { color: border, width: isVacant ? 2.5 : 1.8, dashType: isVacant ? 'dash' : 'solid' }
  });

  slide.addText((isVacant ? '🚨 ' : '👤 ') + name, {
    x: x + 0.15, y: y + 0.12, w: w - 0.3, h: 0.35,
    fontSize: 11, bold: true, color: nameColor, fontFace: 'Calibri', align: 'left'
  });

  slide.addText(desig, {
    x: x + 0.15, y: y + 0.45, w: w - 0.3, h: 0.32,
    fontSize: 10, bold: true, color: desigColor, fontFace: 'Calibri', align: 'left'
  });

  slide.addText(`Tier: ${level}  |  Direct: ${directs}  |  Total: ${total}`, {
    x: x + 0.15, y: y + 0.8, w: w - 0.3, h: 0.25,
    fontSize: 8.5, fontFace: 'Consolas', color: isVacant ? 'B91C1C' : '64748B', align: 'left'
  });
}

/**
 * 3. STANDALONE INTERACTIVE HTML REPORT (.html)
 */
export function exportOrgToHtml(nodes: UniversalOrgNode[], title = 'Organization Hierarchy Report'): void {
  const totalHeadcount = nodes.reduce((a, b) => a + b.headcount, 0);
  const departments = Array.from(new Set(nodes.map(n => n.department).filter(Boolean)));

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap');
    body { font-family: 'Inter', sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }
  </style>
</head>
<body class="bg-slate-100 text-slate-900 min-h-screen flex flex-col">
  <!-- Header -->
  <header class="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-xs sticky top-0 z-30">
    <div class="flex items-center gap-3">
      <div class="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md">O</div>
      <div>
        <h1 class="text-xl font-extrabold text-slate-900 tracking-tight">${title}</h1>
        <p class="text-xs text-slate-500 font-mono">${totalHeadcount} Staff • ${departments.length} Functional Practices • Interactive Report</p>
      </div>
    </div>
    <div class="flex items-center gap-3">
      <input type="text" id="searchInput" onkeyup="filterNodes()" placeholder="Search staff, role, tier..." class="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500">
      <button onclick="window.print()" class="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer">Print / PDF</button>
    </div>
  </header>

  <!-- Main Canvas -->
  <main class="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-6">
    <div class="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
  <main class="p-6 max-w-7xl mx-auto">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      ${nodes.map(n => {
        const isVac = n.isVacant;
        const directs = n.directReportIds?.length || 0;
        const totalSub = n.totalSubordinates || 0;
        return `
          <div onclick="inspectCard('${n.id}')" class="p-3.5 rounded-2xl ${isVac ? 'bg-red-50/80 border-red-500' : 'bg-white border-slate-200'} border-2 shadow-sm hover:shadow-lg hover:border-blue-500 transition-all cursor-pointer text-left flex flex-col justify-between node-card" data-search="${escapeHtml(n.name.toLowerCase())} ${escapeHtml(n.designation.toLowerCase())} ${escapeHtml(n.department.toLowerCase())} ${escapeHtml(n.careerLevel.toLowerCase())}">
            <div class="flex items-center justify-between border-b ${isVac ? 'border-red-200' : 'border-slate-100'} pb-1.5 mb-1.5">
              <span class="text-xs font-bold ${isVac ? 'text-red-700' : 'text-slate-900'} truncate">${isVac ? '🚨 ' : '👤 '}${escapeHtml(n.name)}</span>
              <span class="px-1.5 py-0.5 rounded font-mono text-[8px] font-bold ${isVac ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'}">${escapeHtml(n.careerLevel)}</span>
            </div>
            <div class="text-xs font-bold ${isVac ? 'text-red-900' : 'text-indigo-700'} truncate mb-1">${escapeHtml(n.designation)}</div>
            <div class="text-[10px] text-slate-500 font-mono truncate mb-2">${escapeHtml(n.department)}</div>
            <div class="pt-2 border-t ${isVac ? 'border-red-200' : 'border-slate-100'} flex items-center justify-between text-[9px] font-mono">
              <span class="${isVac ? 'text-red-600' : 'text-slate-500'}">Direct: <b>${directs}</b></span>
              <span class="${isVac ? 'text-red-700 font-bold' : 'text-indigo-700 font-bold'}">Total: ${totalSub}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  </main>

  <!-- Slide-out Right Inspection Pane (Keeps entire org chart visible) -->
  <aside id="inspectorModal" class="hidden fixed top-0 right-0 h-full w-[460px] md:w-[500px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col overflow-hidden text-left" onclick="event.stopPropagation()">
    <div id="modalHeader" class="p-5 border-b flex items-start justify-between shrink-0"></div>
    <div id="modalBody" class="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50"></div>
    <div class="p-3 bg-slate-100 border-t border-slate-200 flex justify-end shrink-0">
      <button onclick="closeModal()" class="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">Close Pane</button>
    </div>
  </aside>

  <script>
    var allNodes = ${JSON.stringify(nodes)};
    var nodeMap = {};
    allNodes.forEach(function(n) { nodeMap[n.id] = n; });

    function filterNodes() {
      var q = (document.getElementById('searchInput').value || '').toLowerCase();
      document.querySelectorAll('.node-card').forEach(function(c) {
        c.style.display = c.getAttribute('data-search').indexOf(q) !== -1 ? '' : 'none';
      });
    }

    function inspectCard(id) {
      var n = nodeMap[id];
      if (!n) return;
      var directs = (n.directReportIds || []).map(function(cid) { return nodeMap[cid]; }).filter(Boolean);
      var isVac = n.isVacant;

      document.getElementById('modalHeader').innerHTML = '<div class="flex items-start gap-4">' +
        '<div class="w-12 h-12 rounded-2xl flex items-center justify-center text-xl ' + (isVac ? 'bg-red-100 text-red-700' : 'bg-blue-600 text-white') + '">' + (isVac ? '🚨' : '👤') + '</div>' +
        '<div>' +
          '<div class="flex items-center gap-2 mb-1"><span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100">' + n.careerLevel + '</span><span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-50 text-blue-800">' + n.department + '</span></div>' +
          '<h2 class="text-xl font-extrabold text-slate-900">' + n.name + '</h2>' +
          '<p class="text-xs font-bold text-indigo-700 mt-0.5">' + n.designation + '</p>' +
          '<p class="text-xs text-slate-500 mt-1">Reports To: <strong>' + (n.reportingManager || '—') + '</strong></p>' +
        '</div>' +
      '</div>' +
      '<button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl font-bold">✕</button>';

      var reporteesHtml = '<h3 class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Direct Reportees (' + directs.length + ')</h3>';
      if (directs.length === 0) {
        reporteesHtml += '<div class="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">No direct reportees. Position operates as an Individual Contributor.</div>';
      } else {
        reporteesHtml += '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' + directs.map(function(d) {
          return '<div onclick="inspectCard(\'' + d.id + '\')" class="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-500 cursor-pointer shadow-2xs">' +
            '<div class="font-bold text-xs text-slate-900">' + d.name + '</div>' +
            '<div class="text-[11px] text-indigo-700 font-semibold">' + d.designation + '</div>' +
            '<div class="text-[10px] text-slate-400 font-mono mt-1">' + d.careerLevel + ' • ' + d.department + '</div>' +
          '</div>';
        }).join('') + '</div>';
      }

      document.getElementById('modalBody').innerHTML = reporteesHtml;
      document.getElementById('inspectorModal').classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('inspectorModal').classList.add('hidden');
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeModal();
    });
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
