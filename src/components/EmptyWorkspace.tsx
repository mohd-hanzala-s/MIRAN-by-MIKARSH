import React, { useRef, useState } from 'react';
import { useOrbit } from '../context/OrbitContext';
import { Upload, FileSpreadsheet, BookOpen, ArrowRight, Loader2 } from 'lucide-react';
import { MiranBrandLockup } from './MiranLogo';
import { MIRAN_BRAND } from '../config/miranBrand';

interface EmptyWorkspaceProps {
  showHeader?: boolean;
}

export const EmptyWorkspace: React.FC<EmptyWorkspaceProps> = ({ showHeader = true }) => {
  const { handleUploadWorkbook, setActiveTab } = useOrbit();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setErrorMsg(null);
    try {
      const buffer = await file.arrayBuffer();
      await new Promise(resolve => setTimeout(resolve, 30));
      await handleUploadWorkbook(buffer, file.name);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to parse the uploaded file. Please check the file format and try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-start justify-center p-6 lg:p-10">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {showHeader && (
          <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between">
            <MiranBrandLockup height={34} theme="dark" />
            <span className="text-[10px] font-mono text-slate-400">100% Air-Gapped Local Intelligence</span>
          </div>
        )}

        <div className="p-8 flex flex-col items-center text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <FileSpreadsheet className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Start with your workforce census
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
              Upload an Excel (.xlsx, .xls) or CSV file containing employee records with their
              reporting managers. MIRAN will build the canonical organization tree, work universe,
              skills taxonomy, role architecture, and strategic talent intelligence automatically.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFile}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] hover:bg-[#0D9488] disabled:opacity-60 text-white shadow-md shadow-teal-700/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Parsing workbook…</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Import Census File</span>
                </>
              )}
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Read the Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {errorMsg && (
            <div className="w-full p-3 rounded-xl bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] leading-relaxed">
              {errorMsg}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 w-full text-center">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed max-w-md mx-auto">
              Tip: the sample census format uses columns such as Employee ID, Name, Designation,
              Department, Career Level and Reporting Manager. Head to the{' '}
              <button
                onClick={() => setActiveTab('guide')}
                className="text-teal-600 dark:text-teal-400 font-semibold hover:underline cursor-pointer"
              >
                User Manual
              </button>{' '}
              for the full column reference.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyWorkspace;
