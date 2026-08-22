import { Employee, StandardizedRole } from '../types';
import { analyzeOrgStructure } from './orgEngine';
import { MIRAN_ASSETS } from '../config/miranLogoAssets';
import { MIRAN_BRAND } from '../config/miranBrand';

function esc(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generatePdfDossierHtml(
  employees: Employee[],
  standardizedRoles: StandardizedRole[] = [],
  versionName = 'v1.0 (Live Baseline)'
): string {
  const analysis = analyzeOrgStructure(employees);
  const total = employees.length;
  const departments = analysis.departments;

  const deptCounts = departments.map(d => ({
    name: d,
    count: employees.filter(e => e.department === d).length
  })).sort((a, b) => b.count - a.count);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>MIRAN Executive Dossier — ${esc(versionName)}</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 12mm 14mm 12mm 14mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0F172A;
      background: #FFFFFF;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
      display: block;
      clear: both;
    }
    .cover-container {
      height: 180mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 2px solid #0D9488;
      border-radius: 16px;
      padding: 24mm 20mm;
      background: linear-gradient(135deg, #F0FDFA 0%, #FFFFFF 60%, #EEF2FF 100%);
      box-sizing: border-box;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin: 16px 0;
    }
    .kpi-card {
      border: 1px solid #CBD5E1;
      border-radius: 12px;
      padding: 12px 14px;
      background: #F8FAFC;
    }
    .kpi-title {
      font-size: 9px;
      text-transform: uppercase;
      font-weight: 700;
      color: #64748B;
      letter-spacing: 0.05em;
    }
    .kpi-value {
      font-size: 22px;
      font-weight: 900;
      color: #0F172A;
      margin-top: 4px;
      font-family: monospace;
    }
    .table-dossier {
      width: 100%;
      border-collapse: collapse;
      font-size: 10px;
      margin-top: 10px;
    }
    .table-dossier th {
      background: #0D9488;
      color: #FFFFFF;
      font-weight: 700;
      text-align: left;
      padding: 6px 10px;
      border: 1px solid #0F766E;
    }
    .table-dossier td {
      padding: 5px 10px;
      border: 1px solid #E2E8F0;
    }
    .table-dossier tr:nth-child(even) td {
      background: #F8FAFC;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #0D9488;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .footer-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #E2E8F0;
      padding-top: 6px;
      margin-top: 14px;
      font-size: 8.5px;
      color: #64748B;
    }
  </style>
</head>
<body>

  <!-- ========================================================================= -->
  <!-- PAGE 1: EXECUTIVE BRIEFING COVER                                          -->
  <!-- ========================================================================= -->
  <div class="cover-container">
    <div>
      <img src="${MIRAN_ASSETS.logoLight}" alt="MIRAN by MIKARSH" style="height: 52px; width: auto;" />
      <div style="margin-top: 30px;">
        <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.1em; color: #0D9488; text-transform: uppercase;">
          ● OFFICIAL EXECUTIVE DOSSIER &amp; STRUCTURAL BRIEFING
        </span>
        <h1 style="font-size: 32px; font-weight: 900; color: #0B132B; margin: 8px 0 4px 0; letter-spacing: -0.02em;">
          Organizational Architecture &amp; Workforce Intelligence Report
        </h1>
        <p style="font-size: 13px; color: #475569; margin: 0; font-weight: 500;">
          Comprehensive census topology, career leveling taxonomy, managerial spans, and talent analytics.
        </p>
      </div>
    </div>

    <div>
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-title">Total Headcount</div>
          <div class="kpi-value">${total}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Active Practices</div>
          <div class="kpi-value">${analysis.departmentCount}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Average Span</div>
          <div class="kpi-value">${analysis.avgSpanOfControl}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Max Hierarchy Depth</div>
          <div class="kpi-value">${analysis.maxDepth} Levels</div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #CBD5E1; padding-top: 12px; margin-top: 12px;">
        <img src="${MIRAN_ASSETS.taglineLight}" alt="See Your Roles. Shape Your Organization by MIKARSH." style="height: 24px; width: auto;" />
        <span style="font-size: 10px; font-family: monospace; color: #64748B;">Version: ${esc(versionName)} • Generated: ${new Date().toLocaleDateString()}</span>
      </div>
    </div>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 2: PRACTICE & CAREER LEVEL METRICS                                   -->
  <!-- ========================================================================= -->
  <div class="header-bar">
    <img src="${MIRAN_ASSETS.logoLight}" alt="MIRAN by MIKARSH" style="height: 32px; width: auto;" />
    <span style="font-size: 10px; font-weight: 700; color: #0D9488; text-transform: uppercase;">02 // PRACTICE BREAKDOWN &amp; WORKFORCE CAPACITY</span>
  </div>

  <h2 style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 0 0 8px 0;">Workforce Allocation by Practice</h2>
  <table class="table-dossier">
    <thead>
      <tr>
        <th style="width: 30%;">Department / Practice</th>
        <th style="width: 20%;">Headcount</th>
        <th style="width: 20%;">Workforce Share (%)</th>
        <th style="width: 30%;">Primary Roles Sample</th>
      </tr>
    </thead>
    <tbody>
      ${deptCounts.map(d => {
        const pct = ((d.count / (total || 1)) * 100).toFixed(1);
        const sampleRoles = Array.from(new Set(employees.filter(e => e.department === d.name).map(e => e.designation || 'Specialist'))).slice(0, 3).join(', ');
        return `<tr>
          <td><strong>${esc(d.name)}</strong></td>
          <td style="font-family: monospace; font-weight: bold;">${d.count}</td>
          <td style="font-family: monospace;">${pct}%</td>
          <td style="color: #64748B;">${esc(sampleRoles)}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>

  <div class="footer-bar">
    <span>MIRAN by MIKARSH • Organizational Intelligence Platform</span>
    <span>Page 2 of 3</span>
  </div>

  <div class="page-break"></div>

  <!-- ========================================================================= -->
  <!-- PAGE 3: GOVERNANCE & TALENT METRICS                                       -->
  <!-- ========================================================================= -->
  <div class="header-bar">
    <img src="${MIRAN_ASSETS.logoLight}" alt="MIRAN by MIKARSH" style="height: 32px; width: auto;" />
    <span style="font-size: 10px; font-weight: 700; color: #0D9488; text-transform: uppercase;">03 // STRUCTURAL GOVERNANCE &amp; SPANS</span>
  </div>

  <h2 style="font-size: 16px; font-weight: 800; color: #0F172A; margin: 0 0 8px 0;">Managerial Spans &amp; Critical Positions Roster</h2>
  <table class="table-dossier">
    <thead>
      <tr>
        <th>People Manager / Leader</th>
        <th>Department</th>
        <th>Direct Reports</th>
        <th>Total Governed Team</th>
        <th>Span Rating</th>
      </tr>
    </thead>
    <tbody>
      ${Array.from(analysis.nodeMap.values())
        .filter(n => n.directsCount > 0)
        .sort((a, b) => b.directsCount - a.directsCount)
        .slice(0, 15)
        .map(n => {
          return `<tr>
            <td><strong>${esc(n.employee.name)}</strong> (${esc(n.employee.designation || 'Lead')})</td>
            <td>${esc(n.employee.department)}</td>
            <td style="font-family: monospace; font-weight: bold; color: #0D9488;">${n.directsCount} Directs</td>
            <td style="font-family: monospace;">${n.totalSubordinatesCount} Incumbents</td>
            <td><span style="font-weight: bold; color: ${n.spanStatus === 'Normal' ? '#059669' : n.spanStatus === 'Overloaded' ? '#DC2626' : '#D97706'}">${esc(String(n.spanStatus).toUpperCase())}</span></td>
          </tr>`;
        }).join('')}
    </tbody>
  </table>

  <div class="footer-bar">
    <span>MIRAN by MIKARSH • 100% Air-Gapped Local Intelligence</span>
    <span>Page 3 of 3</span>
  </div>

</body>
</html>`;
}

export function openPdfDossierPrintWindow(
  employees: Employee[],
  standardizedRoles: StandardizedRole[] = [],
  versionName = 'v1.0 (Live Baseline)'
): void {
  const html = generatePdfDossierHtml(employees, standardizedRoles, versionName);
  const printWindow = window.open('', '_blank', 'width=1150,height=850');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  }
}
