import pptxgen from 'pptxgenjs';
import { PresentationSlide, Employee, ScenarioModel } from '../types';
import { MIRAN_BRAND } from '../config/miranBrand';

export async function exportExecutiveStoryPptx(
  slides: PresentationSlide[],
  employees: Employee[],
  activeScenario?: ScenarioModel,
  versionName = 'v1.0 (Live Baseline)'
): Promise<void> {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'MIRAN by MIKARSH — Mapping Intelligence for Role Architecture and Needs';
  pptx.company = 'MIKARSH';
  pptx.title = 'MIRAN — Organizational Intelligence & Workforce Architecture Deck';

  // Palette Constants (Enterprise Teal & Navy)
  const BG_COLOR = '0B132B';
  const CARD_BG = '111C3D';
  const ACCENT_COLOR = '0D9488';
  const ACCENT_LIGHT = '2DD4BF';
  const TEXT_MAIN = 'F8FAFC';
  const TEXT_MUTED = '94A3B8';
  const BORDER_COLOR = '1E293B';

  // 1. Cover Slide
  const cover = pptx.addSlide();
  cover.background = { color: BG_COLOR };

  cover.addText('MIRAN  |  by MIKARSH', {
    x: 0.8,
    y: 1.3,
    w: 10,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: ACCENT_LIGHT,
    fontFace: 'Arial'
  });

  cover.addText('Mapping Intelligence for Role Architecture and Needs', {
    x: 0.8,
    y: 1.8,
    w: 11.5,
    h: 1.2,
    fontSize: 30,
    bold: true,
    color: TEXT_MAIN,
    fontFace: 'Arial'
  });

  cover.addText('See Your Roles. Shape Your Organization by MIKARSH.', {
    x: 0.8,
    y: 3.1,
    w: 11,
    h: 0.6,
    fontSize: 15,
    italic: true,
    color: ACCENT_LIGHT,
    fontFace: 'Arial'
  });

  cover.addText('Job Architecture • Capability Mapping • Overlap Analysis • Strategic Org Transformation', {
    x: 0.8,
    y: 3.7,
    w: 11,
    h: 0.6,
    fontSize: 13,
    color: TEXT_MUTED,
    fontFace: 'Arial'
  });

  // Cover KPI Box
  cover.addShape(pptx.ShapeType.roundRect, {
    x: 0.8,
    y: 4.8,
    w: 11.7,
    h: 1.6,
    fill: { color: CARD_BG },
    line: { color: BORDER_COLOR, width: 1 }
  });

  const kpis = [
    { label: 'TOTAL WORKFORCE', value: `${employees.length}` },
    { label: 'DEPARTMENTS', value: `${new Set(employees.map(e => e.department)).size}` },
    { label: 'JOB ARCHITECTURE', value: '18 Standard Roles' },
    { label: 'DELAYERING INDEX', value: '100% Audited' },
    { label: 'TALENT SUITE', value: '5 Frameworks' }
  ];

  kpis.forEach((kpi, idx) => {
    const colWidth = 11.7 / kpis.length;
    const startX = 0.8 + idx * colWidth;

    cover.addText(kpi.value, {
      x: startX,
      y: 5.0,
      w: colWidth,
      h: 0.6,
      fontSize: 20,
      bold: true,
      align: 'center',
      color: ACCENT_LIGHT,
      fontFace: 'Arial'
    });

    cover.addText(kpi.label, {
      x: startX,
      y: 5.7,
      w: colWidth,
      h: 0.4,
      fontSize: 9.5,
      align: 'center',
      color: TEXT_MUTED,
      fontFace: 'Arial'
    });
  });

  // 2. Render each story slide
  slides.forEach((slideItem, index) => {
    const slide = pptx.addSlide();
    slide.background = { color: BG_COLOR };

    // Slide Header
    slide.addText(`MIRAN INTELLIGENCE // SLIDE ${String(index + 1).padStart(2, '0')} // ${slideItem.title.toUpperCase()}`, {
      x: 0.8,
      y: 0.5,
      w: 9,
      h: 0.3,
      fontSize: 10.5,
      bold: true,
      color: ACCENT_LIGHT,
      fontFace: 'Arial'
    });

    slide.addText(slideItem.headline, {
      x: 0.8,
      y: 0.9,
      w: 11.5,
      h: 0.8,
      fontSize: 20,
      bold: true,
      color: TEXT_MAIN,
      fontFace: 'Arial'
    });

    // Content Cards Container
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8,
      y: 1.8,
      w: 6.8,
      h: 4.8,
      fill: { color: CARD_BG },
      line: { color: BORDER_COLOR, width: 1 }
    });

    slide.addText('STRATEGIC EVIDENCE & ARCHITECTURAL FINDINGS', {
      x: 1.1,
      y: 2.0,
      w: 6.2,
      h: 0.3,
      fontSize: 10.5,
      bold: true,
      color: ACCENT_LIGHT,
      fontFace: 'Arial'
    });

    // Bullet points
    const bulletItems = slideItem.keyTakeaways.map(t => ({
      text: t,
      options: { fontSize: 12.5, color: TEXT_MAIN, bullet: true, breakLine: true, fontFace: 'Arial' }
    }));

    slide.addText(bulletItems, {
      x: 1.1,
      y: 2.5,
      w: 6.2,
      h: 3.8
    });

    // Right Side Widget Card
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 7.9,
      y: 1.8,
      w: 4.6,
      h: 4.8,
      fill: { color: '070D1F' },
      line: { color: BORDER_COLOR, width: 1 }
    });

    slide.addText('ORGANIZATION IMPACT & INTELLIGENCE', {
      x: 8.2,
      y: 2.0,
      w: 4.0,
      h: 0.3,
      fontSize: 10.5,
      bold: true,
      color: '34D399',
      fontFace: 'Arial'
    });

    slide.addText(
      `Dataset: ${versionName}\nActive Model: ${activeScenario ? activeScenario.name : 'Target Future State'}\nTotal Population: ${employees.length} Incumbents\n\nMethodology:\nCensus Ingest → Work Universe → Skills & Capability Mapping → Role Architecture & Overlap Analysis → Org Hierarchy Design → Strategic Talent Suite`,
      {
        x: 8.2,
        y: 2.5,
        w: 4.0,
        h: 3.2,
        fontSize: 11.5,
        color: TEXT_MUTED,
        fontFace: 'Arial'
      }
    );

    // Slide Footer
    slide.addText(`MIRAN by MIKARSH | Mapping Intelligence for Role Architecture and Needs | Page ${index + 2}`, {
      x: 0.8,
      y: 6.8,
      w: 11.5,
      h: 0.3,
      fontSize: 8.5,
      color: '64748B',
      fontFace: 'Arial'
    });
  });

  // Save the presentation
  await pptx.writeFile({ fileName: `MIRAN_Executive_Strategy_Deck_${new Date().toISOString().split('T')[0]}.pptx` });
}
