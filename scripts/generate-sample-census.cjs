#!/usr/bin/env node
/**
 * Generates realistic sample workforce census workbooks for testing NAYAR.
 *
 * Produces 5 files in ./sample-data:
 *   NAYAR_Sample_Census_50.xlsx      (50 employees)
 *   NAYAR_Sample_Census_100.xlsx     (100 employees)
 *   NAYAR_Sample_Census_300.xlsx     (300 employees)
 *   NAYAR_Sample_Census_500.xlsx     (500 employees)
 *   NAYAR_Sample_Census_1000.xlsx    (1000 employees)
 *
 * Each file builds a real hierarchy (CEO -> EVPs -> Directors -> Managers -> ICs)
 * spread across multiple departments, business lines and products. Reporting
 * Manager references manager full names so the universal parser resolves them.
 *
 * Run:  node scripts/generate-sample-census.cjs
 */
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const OUT_DIR = path.join(__dirname, '..', 'sample-data');

const FIRST = [
  'Aarav', 'Aisha', 'Amit', 'Ananya', 'Arjun', 'Avni', 'Bhavna', 'Chirag', 'Devika', 'Divya',
  'Eesha', 'Farhan', 'Gaurav', 'Geeta', 'Harsha', 'Ishaan', 'Isha', 'Jai', 'Jaya', 'Karan',
  'Kavya', 'Lakshmi', 'Manoj', 'Meera', 'Nikhil', 'Neha', 'Om', 'Pooja', 'Pranav', 'Priya',
  'Rahul', 'Rina', 'Rohan', 'Sana', 'Sanjay', 'Shreya', 'Siddharth', 'Simran', 'Tarun', 'Tanvi',
  'Uday', 'Usha', 'Varun', 'Vidya', 'Vikram', 'Yash', 'Zara', 'Aditi', 'Kunal', 'Nandini',
  'Oliver', 'Emma', 'Liam', 'Sophia', 'Noah', 'Ava', 'Ethan', 'Mia', 'James', 'Isabella',
  'Lucas', 'Amelia', 'Mason', 'Harper', 'Elena', 'Mateo', 'Sofia', 'Diego', 'Lucia', 'Marco',
  'Kenji', 'Hana', 'Yuki', 'Rina', 'Sakura', 'Haruto', 'Minji', 'Jiwoo', 'Seojun', 'Hyun',
  'Fatima', 'Omar', 'Layla', 'Yusuf', 'Zainab', 'Hassan', 'Amina', 'Idris', 'Noor', 'Samira'
];

const LAST = [
  'Sharma', 'Verma', 'Patel', 'Iyer', 'Reddy', 'Nair', 'Menon', 'Gupta', 'Singh', 'Kulkarni',
  'Joshi', 'Das', 'Bose', 'Chopra', 'Malhotra', 'Kapoor', 'Mehta', 'Agarwal', 'Khan', 'Rao',
  'Thompson', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson',
  'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'White', 'Harris',
  'Tanaka', 'Sato', 'Kim', 'Park', 'Choi', 'Yamamoto', 'Watanabe', 'Nakamura', 'Ahmed', 'Ali'
];

const LOCATIONS = [
  'Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Delhi NCR', 'Chennai', 'Kolkata',
  'New York', 'London', 'Singapore', 'Dubai', 'Berlin', 'Toronto', 'Sydney'
];

const FUNCTIONS = [
  { dept: 'Executive Office', businessLine: 'Enterprise', product: 'NAYAR Suite', head: 'Chief Executive Officer' },
  { dept: 'Engineering', businessLine: 'Platform', product: 'Vertex Cloud', head: 'Chief Technology Officer' },
  { dept: 'Product Management', businessLine: 'Enterprise', product: 'Atlas CRM', head: 'Chief Product Officer' },
  { dept: 'Design & UX', businessLine: 'Consumer', product: 'Pulse Mobile', head: 'Chief Design Officer' },
  { dept: 'Data & AI', businessLine: 'Platform', product: 'Nova Analytics', head: 'Chief Data Officer' },
  { dept: 'Sales', businessLine: 'Enterprise', product: 'Helix Automation', head: 'Chief Revenue Officer' },
  { dept: 'Marketing', businessLine: 'Consumer', product: 'NAYAR Suite', head: 'Chief Marketing Officer' },
  { dept: 'Customer Success', businessLine: 'Enterprise', product: 'Sentinel Security', head: 'Chief Customer Officer' },
  { dept: 'Finance', businessLine: 'Enterprise', product: 'Vertex Cloud', head: 'Chief Financial Officer' },
  { dept: 'Human Resources', businessLine: 'Enterprise', product: 'Atlas CRM', head: 'Chief Human Resources Officer' },
  { dept: 'Operations', businessLine: 'Platform', product: 'Helix Automation', head: 'Chief Operating Officer' },
  { dept: 'Legal & Compliance', businessLine: 'Enterprise', product: 'Sentinel Security', head: 'General Counsel' }
];

const SKILLS_BY_DEPT = {
  'Executive Office': ['Strategic Planning', 'Capital Allocation', 'Governance', 'Executive Leadership'],
  'Engineering': ['System Design', 'Full-Stack Development', 'Cloud Architecture', 'DevOps', 'Backend Engineering', 'Frontend Engineering', 'APIs', 'Security'],
  'Product Management': ['Product Strategy', 'Roadmapping', 'User Research', 'Go-to-Market', 'Agile Delivery', 'Metrics & Analytics'],
  'Design & UX': ['UX Research', 'Interaction Design', 'Visual Design', 'Design Systems', 'Prototyping', 'Accessibility'],
  'Data & AI': ['Machine Learning', 'Data Engineering', 'Statistics', 'Data Visualization', 'ETL Pipelines', 'NLP'],
  'Sales': ['Enterprise Sales', 'Account Management', 'Pipeline Management', 'Negotiation', 'Solution Selling'],
  'Marketing': ['Brand Strategy', 'Demand Generation', 'Content Marketing', 'SEO/SEM', 'Marketing Automation'],
  'Customer Success': ['Customer Onboarding', 'Renewals', 'Upsell', 'Support Engineering', 'Training'],
  'Finance': ['Financial Planning', 'Forecasting', 'Audit', 'Tax Compliance', 'FP&A'],
  'Human Resources': ['Talent Acquisition', 'People Operations', 'Compensation', 'Learning & Development', 'Employee Relations'],
  'Operations': ['Process Excellence', 'Vendor Management', 'Facilities', 'Risk & Compliance', 'Supply Chain'],
  'Legal & Compliance': ['Contract Drafting', 'Regulatory Compliance', 'IP Law', 'Data Privacy', 'Litigation Support']
};

const DIRECTOR_TITLES = {
  'Executive Office': ['Chief of Staff', 'Executive Operations Director'],
  'Engineering': ['Director of Engineering', 'Director of Platform Infrastructure', 'Director of QA & Release'],
  'Product Management': ['Director of Product', 'Director of Product Operations'],
  'Design & UX': ['Design Director', 'UX Research Director'],
  'Data & AI': ['Director of Data Engineering', 'Director of AI & ML', 'Director of Analytics'],
  'Sales': ['Regional Sales Director', 'Enterprise Sales Director', 'Sales Operations Director'],
  'Marketing': ['Brand Marketing Director', 'Growth Marketing Director'],
  'Customer Success': ['Customer Success Director', 'Support Director'],
  'Finance': ['Finance Controller', 'FP&A Director', 'Treasury Director'],
  'Human Resources': ['HR Business Partner Director', 'Talent Director', 'Compensation Director'],
  'Operations': ['Operations Director', 'Procurement Director', 'Infrastructure Director'],
  'Legal & Compliance': ['Senior Corporate Counsel', 'Compliance Director']
};

const MANAGER_TITLES = {
  'Executive Office': ['Executive Assistant Manager', 'Strategy Manager'],
  'Engineering': ['Engineering Manager', 'Senior Engineering Manager', 'Platform Lead', 'QA Manager'],
  'Product Management': ['Product Lead', 'Senior Product Manager', 'Program Manager'],
  'Design & UX': ['Design Lead', 'Senior UX Researcher', 'Design Ops Manager'],
  'Data & AI': ['Data Engineering Manager', 'ML Engineering Manager', 'Analytics Manager'],
  'Sales': ['Sales Team Lead', 'Account Executive Manager', 'Sales Development Lead'],
  'Marketing': ['Marketing Manager', 'Content Lead', 'Demand Gen Manager'],
  'Customer Success': ['Success Manager', 'Support Manager', 'Onboarding Lead'],
  'Finance': ['Finance Manager', 'Senior Accountant Lead', 'Audit Manager'],
  'Human Resources': ['HR Manager', 'Recruiting Lead', 'People Ops Manager'],
  'Operations': ['Operations Manager', 'Vendor Manager', 'Facilities Manager'],
  'Legal & Compliance': ['Contracts Manager', 'Compliance Manager']
};

const IC_TITLES = {
  'Executive Office': ['Executive Assistant', 'Strategy Analyst'],
  'Engineering': ['Senior Software Engineer', 'Software Engineer', 'Junior Engineer', 'Platform Engineer', 'QA Engineer'],
  'Product Management': ['Senior Product Manager', 'Product Manager', 'Associate Product Manager', 'Program Analyst'],
  'Design & UX': ['Senior Designer', 'Product Designer', 'UX Researcher', 'Visual Designer'],
  'Data & AI': ['Senior Data Scientist', 'Data Scientist', 'Data Engineer', 'ML Engineer', 'BI Analyst'],
  'Sales': ['Senior Account Executive', 'Account Executive', 'Sales Development Representative', 'Sales Analyst'],
  'Marketing': ['Senior Marketing Specialist', 'Marketing Specialist', 'Content Writer', 'SEO Analyst'],
  'Customer Success': ['Customer Success Specialist', 'Support Engineer', 'Onboarding Specialist'],
  'Finance': ['Senior Analyst', 'Financial Analyst', 'Accountant', 'Payroll Specialist'],
  'Human Resources': ['HR Specialist', 'Recruiter', 'Talent Acquisition Associate', 'Payroll Associate'],
  'Operations': ['Operations Specialist', 'Procurement Analyst', 'Logistics Coordinator'],
  'Legal & Compliance': ['Legal Counsel', 'Contracts Analyst', 'Compliance Analyst']
};

let nameCounter = 0;
const usedNames = new Set();

// Deterministic PRNG so regeneration is reproducible per file
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(20260820);

function uniqueName() {
  let name = '';
  let guard = 0;
  do {
    const f = FIRST[Math.floor(rng() * FIRST.length)];
    const l = LAST[Math.floor(rng() * LAST.length)];
    name = `${f} ${l}`;
    guard += 1;
  } while (usedNames.has(name.toLowerCase()) && guard < 20000);
  usedNames.add(name.toLowerCase());
  return name;
}

function levelFor(title) {
  const t = title.toLowerCase();
  if (t.includes('chief executive') || t === 'general counsel' || t.includes('chief ')) return 'L9 / L10 – Executive Apex';
  if (t.includes('director of') || t.includes('design director') || t.includes('finance controller') ||
      t.includes('senior corporate counsel') || t.includes('regional sales') || t.includes('sales operations')) return 'L8 – VP / Executive';
  if (t.includes('senior manager') || t.includes('engineering manager') || t.includes('platform lead') ||
      t.includes('product lead') || t.includes('program manager') || t.includes('success manager') ||
      t.includes('support manager') || t.includes('compliance manager') || t.includes('contracts manager') ||
      t.includes('senior engineering manager') || t.includes('operations manager') || t.includes('hr manager') ||
      t.includes('design lead') || t.includes('qa manager') || t.includes('sales team lead') ||
      t.includes('account executive manager') || t.includes('onboarding lead') || t.includes('recruiting lead') ||
      t.includes('people ops manager') || t.includes('vendor manager') || t.includes('facilities manager') ||
      t.includes('marketing manager') || t.includes('content lead') || t.includes('demand gen manager') ||
      t.includes('data engineering manager') || t.includes('ml engineering manager') || t.includes('analytics manager')) return 'L7 – Senior Manager';
  if (t.includes('lead') || t.includes('senior engineer') || t.includes('senior product manager') ||
      t.includes('senior designer') || t.includes('senior data scientist') || t.includes('senior analyst') ||
      t.includes('senior account executive') || t.includes('senior marketing specialist') || t.includes('senior ux researcher') ||
      t.includes('senior corporate') || t.includes('senior accountant')) return 'L5 – Lead / Manager';
  if (t.includes('specialist') || t.includes('engineer') || t.includes('analyst') || t.includes('scientist') ||
      t.includes('associate') || t.includes('consultant') || t.includes('accountant') || t.includes('designer') ||
      t.includes('researcher') || t.includes('counsel') || t.includes('writer') || t.includes('recruiter')) return 'L3 / L4 – Professional';
  return 'L3 – Professional';
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

function buildWorkforce(target) {
  const rows = [];
  const fn = FUNCTIONS[0];
  const ceoName = uniqueName();
  rows.push({
    'Employee ID': `NAYAR-0001`,
    'Name': ceoName,
    'Designation': fn.head,
    'Department': fn.dept,
    'Business Line': fn.businessLine,
    'Product': fn.product,
    'Reporting Manager': '',
    'Career Level': 'L10 – Executive Apex',
    'Location': 'Global HQ',
    'Gender': 'Other',
    'Age': 52,
    'Skills': SKILLS_BY_DEPT[fn.dept].join(', '),
    'Performance Rating': 4.8,
    'Critical Role': 'Yes'
  });

  const evps = [];
  for (let i = 1; i < FUNCTIONS.length; i++) {
    const f = FUNCTIONS[i];
    const evpName = uniqueName();
    evps.push({ name: evpName, dept: f.dept, fn: f });
    rows.push({
      'Employee ID': `NAYAR-${String(rows.length + 1).padStart(4, '0')}`,
      'Name': evpName,
      'Designation': f.head,
      'Department': f.dept,
      'Business Line': f.businessLine,
      'Product': f.product,
      'Reporting Manager': ceoName,
      'Career Level': 'L9 / L10 – Executive Apex',
      'Location': pick(LOCATIONS, rows.length),
      'Gender': rows.length % 3 === 0 ? 'Female' : 'Male',
      'Age': 45 + (rows.length % 8),
      'Skills': SKILLS_BY_DEPT[f.dept].join(', '),
      'Performance Rating': 4.3 + ((rows.length % 3) * 0.1),
      'Critical Role': 'Yes'
    });
  }

  const directorCount = Math.max(6, Math.round(target * 0.06));
  const managerCount = Math.max(10, Math.round(target * 0.2));
  let icCount = target - rows.length - directorCount - managerCount;
  if (icCount < 0) icCount = 0;

  const directors = [];
  for (let d = 0; d < directorCount; d++) {
    const evp = evps[d % evps.length];
    const title = pick(DIRECTOR_TITLES[evp.dept], d * 3 + 1);
    const name = uniqueName();
    directors.push({ name, dept: evp.dept, fn: evp.fn, mgr: evp.name, title });
    rows.push({
      'Employee ID': `NAYAR-${String(rows.length + 1).padStart(4, '0')}`,
      'Name': name,
      'Designation': title,
      'Department': evp.dept,
      'Business Line': evp.fn.businessLine,
      'Product': evp.fn.product,
      'Reporting Manager': evp.name,
      'Career Level': levelFor(title),
      'Location': pick(LOCATIONS, rows.length),
      'Gender': rows.length % 2 === 0 ? 'Female' : 'Male',
      'Age': 38 + (rows.length % 9),
      'Skills': SKILLS_BY_DEPT[evp.dept].join(', '),
      'Performance Rating': 4.0 + ((rows.length % 4) * 0.1),
      'Critical Role': 'Yes'
    });
  }

  const managers = [];
  for (let m = 0; m < managerCount; m++) {
    const dir = directors[m % directors.length];
    const title = pick(MANAGER_TITLES[dir.dept], m * 5 + 2);
    const name = uniqueName();
    managers.push({ name, dept: dir.dept, fn: dir.fn, mgr: dir.name, title });
    rows.push({
      'Employee ID': `NAYAR-${String(rows.length + 1).padStart(4, '0')}`,
      'Name': name,
      'Designation': title,
      'Department': dir.dept,
      'Business Line': dir.fn.businessLine,
      'Product': dir.fn.product,
      'Reporting Manager': dir.name,
      'Career Level': levelFor(title),
      'Location': pick(LOCATIONS, rows.length),
      'Gender': rows.length % 2 === 0 ? 'Female' : 'Male',
      'Age': 32 + (rows.length % 8),
      'Skills': SKILLS_BY_DEPT[dir.dept].join(', '),
      'Performance Rating': 3.8 + ((rows.length % 5) * 0.1),
      'Critical Role': rows.length % 9 === 0 ? 'Yes' : 'No'
    });
  }

  let assigned = 0;
  for (let ic = 0; ic < icCount; ic++) {
    const mgr = managers[ic % managers.length];
    const title = pick(IC_TITLES[mgr.dept], ic * 11 + 4);
    const name = uniqueName();
    const critical = (title.toLowerCase().includes('senior') && ic % 7 === 0) ? 'Yes' : 'No';
    rows.push({
      'Employee ID': `NAYAR-${String(rows.length + 1).padStart(4, '0')}`,
      'Name': name,
      'Designation': title,
      'Department': mgr.dept,
      'Business Line': mgr.fn.businessLine,
      'Product': mgr.fn.product,
      'Reporting Manager': mgr.name,
      'Career Level': levelFor(title),
      'Location': pick(LOCATIONS, rows.length),
      'Gender': rows.length % 2 === 0 ? 'Female' : 'Male',
      'Age': 25 + (rows.length % 12),
      'Skills': SKILLS_BY_DEPT[mgr.dept].join(', '),
      'Performance Rating': Math.round((3.0 + (ic % 18) * 0.1) * 2) / 2,
      'Critical Role': critical
    });
    assigned += 1;
  }

  // Trim if we overshot the target
  if (rows.length > target) {
    const toRemove = rows.length - target;
    const icRows = rows.slice(1 + FUNCTIONS.length - 1 + directorCount + managerCount);
    for (let r = 0; r < toRemove; r++) {
      const idx = rows.length - 1 - r;
      rows.splice(idx, 1);
    }
  }

  // Re-number employee IDs sequentially
  rows.forEach((r, i) => { r['Employee ID'] = `NAYAR-${String(i + 1).padStart(4, '0')}`; });
  return rows;
}

function writeWorkbook(rows, target) {
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 12 }, { wch: 24 }, { wch: 30 }, { wch: 20 }, { wch: 14 }, { wch: 18 },
    { wch: 26 }, { wch: 24 }, { wch: 14 }, { wch: 10 }, { wch: 6 }, { wch: 42 },
    { wch: 12 }, { wch: 12 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Workforce Census');
  const file = path.join(OUT_DIR, `NAYAR_Sample_Census_${target}.xlsx`);
  XLSX.writeFile(wb, file);
  return file;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const targets = [50, 100, 300, 500, 1000];
  const summary = [];
  for (const target of targets) {
    usedNames.clear();
    rng = mulberry32(20260820 + target);
    const rows = buildWorkforce(target);
    const file = writeWorkbook(rows, target);
    const mgrs = rows.filter(r => r['Reporting Manager']).length;
    summary.push(`${path.basename(file)}: ${rows.length} rows (${mgrs} with a manager)`);
  }
  console.log(summary.join('\n'));
}

main();
