import React, { useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  Mic,
  CheckCircle2,
  Save
} from 'lucide-react';
import { Activity, WorkClassification } from '../types';


export const FocusGroupView: React.FC = () => {
  const { employees, workstreams, addFocusGroupActivity } = useOrbit();

  // Form State
  const [selectedDept, setSelectedDept] = useState<string>('Technology');
  const [selectedWorkstreamId, setSelectedWorkstreamId] = useState<string>(workstreams[0]?.id || 'ws-core-dev');
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<string[]>([]);
  const [activityName, setActivityName] = useState('');
  const [activityDescription, setActivityDescription] = useState('');
  const [classification, setClassification] = useState<WorkClassification>('Core');
  const [frequency, setFrequency] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Ad-hoc'>('Weekly');
  const [timeSpentPct, setTimeSpentPct] = useState<number>(15);
  const [complexity, setComplexity] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [criticality, setCriticality] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [decisionAuthority, setDecisionAuthority] = useState<'Autonomous' | 'Consultative' | 'Escalation' | 'Execution'>('Execution');
  const [rawSkills, setRawSkills] = useState('');
  const [tools, setTools] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Departments available
  const departments = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));
  const deptEmployees = employees.filter(e => e.department === selectedDept);

  const handleToggleParticipant = (empId: string) => {
    setSelectedParticipantIds(prev =>
      prev.includes(empId) ? prev.filter(id => id !== empId) : [...prev, empId]
    );
  };

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityName.trim()) return;

    const newActivity: Activity = {
      id: `act-${Date.now()}`,
      workstreamId: selectedWorkstreamId,
      name: activityName.trim(),
      description: activityDescription.trim() || 'Discovered via structured Focus Group session.',
      classification,
      strategicType: classification === 'Strategic' ? 'Strategic' : classification === 'Enabling' ? 'Enabling' : classification === 'Administrative' ? 'Administrative' : 'Core',
      frequency,
      timeSpentPct: Number(timeSpentPct),
      complexity,
      criticality,
      decisionAuthority,
      requiredSkills: rawSkills ? rawSkills.split(',').map(s => s.trim()).filter(Boolean) : ['General Engineering'],
      tools: tools ? tools.split(',').map(t => t.trim()).filter(Boolean) : ['Standard Suite'],
      inputs: ['Business Requirements'],
      outputs: ['Tested Deliverable'],
      stakeholders: ['Project Manager', 'Client Lead'],
      dependencies: ['Prior Sprint Milestones'],
      regulatoryImpact: selectedDept.toLowerCase().includes('xbrl') || selectedDept.toLowerCase().includes('regulatory'),
      confidenceScore: 0.95,
      evidence: 'Captured in live Focus Group discovery session.',
      participants: selectedParticipantIds
    };

    addFocusGroupActivity(newActivity);
    setSuccessMsg(`Activity "${activityName}" saved and classified into Work Universe!`);

    // Reset fields
    setActivityName('');
    setActivityDescription('');
    setRawSkills('');
    setTools('');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-indigo-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 04 — Work Discovery
            </span>
            <span className="text-xs text-slate-500 font-medium">Focus Group Facilitation Workbench</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Focus Group Work Capture & Structured Discovery
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Capture the complete universe of work directly from practitioners during structured discovery sessions. Captured activities are tagged, normalized, and classified into the live analytical model.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-mono text-blue-700 font-semibold shadow-xs">
            ● Live Ingestion Active
          </span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Two-Column Facilitation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 4 Cols: Session Scope & Participant Selection */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-slate-200 space-y-4 shadow-xs">
          <div>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              1. Session Scope & Target
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Select the department and target workstream for this discovery session.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Target Department:
              </label>
              <select
                value={selectedDept}
                onChange={e => {
                  setSelectedDept(e.target.value);
                  setSelectedParticipantIds([]);
                }}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                {departments.map(d => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Target Workstream:
              </label>
              <select
                value={selectedWorkstreamId}
                onChange={e => setSelectedWorkstreamId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
              >
                {workstreams.map(ws => (
                  <option key={ws.id} value={ws.id}>
                    {ws.name} ({ws.businessLine})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Session Participants ({selectedParticipantIds.length})
              </span>
              <span className="text-[10px] text-slate-400">Click to add/remove</span>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
              {deptEmployees.map(emp => {
                const isSelected = selectedParticipantIds.includes(emp.id);
                return (
                  <div
                    key={emp.id}
                    onClick={() => handleToggleParticipant(emp.id)}
                    className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{emp.name}</div>
                      <div className="text-[10px] text-slate-500">{emp.designation}</div>
                    </div>
                    <span className="text-[10px] font-mono">{emp.id}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 8 Cols: Structured Activity Capture Form */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              2. Structured Work Activity Capture Form
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Record specific tasks performed, time allocations, complexity, authority, and tools.
            </p>
          </div>

          <form onSubmit={handleSaveActivity} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Activity Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sovereign XBRL DTS Taxonomy Validation"
                  value={activityName}
                  onChange={e => setActivityName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Classification <span className="text-rose-500">*</span>
                </label>
                <select
                  value={classification}
                  onChange={e => setClassification(e.target.value as WorkClassification)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Strategic">Strategic Growth</option>
                  <option value="Core">Core Operational</option>
                  <option value="Enabling">Enabling & Support</option>
                  <option value="Administrative">Administrative</option>
                  <option value="Duplicated">Duplicated Effort</option>
                  <option value="Fragmented">Fragmented Tasks</option>
                  <option value="Orphaned">Orphaned (No Owner)</option>
                  <option value="Automation Candidate">Automation Candidate</option>
                  <option value="Outsourcing Candidate">Outsourcing Candidate</option>
                  <option value="Elimination Candidate">Elimination Candidate</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Activity Description & Execution Steps
              </label>
              <textarea
                rows={2}
                placeholder="Describe the operational inputs, processing steps, handoffs, and final deliverables..."
                value={activityDescription}
                onChange={e => setActivityDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={e => setFrequency(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Ad-hoc">Ad-hoc</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Time Spent (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={timeSpentPct}
                  onChange={e => setTimeSpentPct(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Complexity
                </label>
                <select
                  value={complexity}
                  onChange={e => setComplexity(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Criticality
                </label>
                <select
                  value={criticality}
                  onChange={e => setCriticality(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">
                  Authority
                </label>
                <select
                  value={decisionAuthority}
                  onChange={e => setDecisionAuthority(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="Autonomous">Autonomous</option>
                  <option value="Consultative">Consultative</option>
                  <option value="Escalation">Escalation</option>
                  <option value="Execution">Execution</option>
                </select>
              </div>
            </div>


            {/* Skills & Tools */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Required Competencies & Skills (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. XBRL Taxonomy Design, Java Backend, Formula Linkbase"
                  value={rawSkills}
                  onChange={e => setRawSkills(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tools & Systems Used (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. IntelliJ IDEA, PostgreSQL, Jira, Git"
                  value={tools}
                  onChange={e => setTools(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs shadow-blue-500/20 transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Discovered Activity to Universe</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
