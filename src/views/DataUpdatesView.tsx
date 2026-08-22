import React, { useState, useRef } from 'react';
import { useOrbit } from '../context/OrbitContext';
import {
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  GitCompare,
  ShieldCheck,
  Trash2
} from 'lucide-react';

export const DataUpdatesView: React.FC = () => {
  const {
    datasetVersions,
    setActiveVersion,
    dataQualityReport,
    handleUploadWorkbook,
    clearProjectData
  } = useOrbit();

  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string | null>(null);
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null);
  const [showAllIssues, setShowAllIssues] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all project data and start a fresh project? This will reset the workforce census and org structures.')) {
      clearProjectData();
      setUploadSuccessMsg('Project data cleared. System initialized to clean blank canvas ready for new file ingestion.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadSuccessMsg(null);
    setUploadErrorMsg(null);

    try {
      const buffer = await file.arrayBuffer();
      await handleUploadWorkbook(buffer, file.name);
      setUploadSuccessMsg(`Successfully uploaded & processed "${file.name}"! Created new dataset version.`);
    } catch (err: any) {
      console.error(err);
      setUploadErrorMsg(err.message || 'Failed to parse workbook.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto text-slate-800">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-50 via-white to-cyan-50 border border-blue-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
              Module 12 — Ingestion & Governance
            </span>
            <span className="text-xs text-slate-500 font-medium">Dataset Versioning & Schema Mapping</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Data Ingestion Engine & Quality Center
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload future Excel workbooks (.xlsx, .xls, .csv) with automatic schema normalization, multi-block header detection, data quality validation, version comparison diffs, and preservation of human decisions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs shadow-blue-500/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload New Excel File</span>
          </button>

          <button
            onClick={handleClear}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 hover:border-rose-200 shadow-xs transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
            title="Reset dataset and clear cached records"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-600" />
            <span>Clear Data</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {uploadSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{uploadSuccessMsg}</span>
        </div>
      )}

      {uploadErrorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
          <XCircle className="w-4 h-4 text-rose-600" />
          <span>{uploadErrorMsg}</span>
        </div>
      )}

      {/* Data Quality Center (3 Tiers) */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Data Quality Validation Center
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Automated validation against enterprise integrity rules before activating datasets.
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-mono font-bold border flex items-center gap-1.5 ${
              dataQualityReport.isReadyToAnalyze
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {dataQualityReport.isReadyToAnalyze ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
            )}
            <span>{dataQualityReport.isReadyToAnalyze ? 'Ready to Analyze' : 'Audit Errors Detected'}</span>
          </span>
        </div>

        {/* 3 Tier Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 block mb-1">
                Valid Records
              </span>
              <span className="text-2xl font-bold text-emerald-700 font-mono">
                {dataQualityReport.validRecordsCount}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Clean & fully usable</span>
            </div>
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>

          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-800 block mb-1">
                Warnings (Non-blocking)
              </span>
              <span className="text-2xl font-bold text-amber-700 font-mono">
                {dataQualityReport.warningRecordsCount}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Incomplete talent/KRA fields</span>
            </div>
            <AlertTriangle className="w-8 h-8 text-amber-400" />
          </div>

          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-rose-800 block mb-1">
                Critical Errors
              </span>
              <span className="text-2xl font-bold text-rose-700 font-mono">
                {dataQualityReport.errorRecordsCount}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Requires correction</span>
            </div>
            <XCircle className="w-8 h-8 text-rose-400" />
          </div>
        </div>

        {/* Validation Issues Table if any */}
        {dataQualityReport.issues.length > 0 && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Validation Audit Findings ({dataQualityReport.issues.length} Items)
              </span>
              {dataQualityReport.issues.length > 8 && (
                <button
                  onClick={() => setShowAllIssues(prev => !prev)}
                  className="text-xs text-teal-600 hover:text-teal-700 font-semibold cursor-pointer"
                >
                  {showAllIssues ? 'Show Less' : `View All (${dataQualityReport.issues.length})`}
                </button>
              )}
            </div>
            <div className={`${showAllIssues ? 'max-h-96' : 'max-h-52'} overflow-y-auto space-y-1.5 transition-all`}>
              {(showAllIssues ? dataQualityReport.issues : dataQualityReport.issues.slice(0, 8)).map(issue => (
                <div
                  key={issue.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                        issue.type === 'Error'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {issue.type}
                    </span>

                    <span className="text-slate-900 font-semibold">{issue.employeeName} ({issue.employeeId})</span>
                    <span className="text-slate-500 text-[11px]">— {issue.message}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 italic shrink-0">
                    {issue.resolutionSuggestion}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dataset Version History & Diff Viewer */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Dataset Version History & Multi-Version Diff Tracker
            </h2>
          </div>
          <span className="text-[10px] font-mono text-slate-500 font-semibold">
            {datasetVersions.length} Recorded Versions
          </span>
        </div>

        <div className="space-y-3">
          {datasetVersions.map((ver, idx) => (
            <div
              key={ver.version}
              className={`p-4 rounded-xl border transition-all ${
                ver.isActive
                  ? 'bg-blue-50/40 border-blue-300 shadow-2xs'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-300 text-blue-700 font-mono font-bold text-xs flex items-center justify-center shadow-2xs">
                    v{idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold text-slate-900">{ver.name}</h3>
                      {ver.isActive && (
                        <span className="px-2 py-0.2 rounded font-mono text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Active Dataset
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Uploaded by {ver.uploadedBy} on {ver.uploadDate} • {ver.recordCount} Records
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!ver.isActive && (
                    <button
                      onClick={() => setActiveVersion(ver.version)}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-300 shadow-2xs"
                    >
                      Make Active
                    </button>
                  )}
                </div>
              </div>

              {/* Changes Summary if any */}
              {ver.changes && ver.changes.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Version Diff Summary ({ver.changes.length} Changes):
                  </span>
                  <div className="max-h-36 overflow-y-auto space-y-1 text-xs">
                    {ver.changes.map((chg, i) => (
                      <div
                        key={i}
                        className="p-2 rounded bg-white border border-slate-200 text-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <strong className="text-blue-700">{chg.employeeName}</strong>: Changed{' '}
                          <span className="text-slate-500 font-mono">{chg.field}</span> from &ldquo;
                          <span className="text-rose-600 font-semibold">{String(chg.oldValue ?? '')}</span>&rdquo; to &ldquo;
                          <span className="text-emerald-600 font-semibold">{String(chg.newValue ?? '')}</span>&rdquo;

                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
