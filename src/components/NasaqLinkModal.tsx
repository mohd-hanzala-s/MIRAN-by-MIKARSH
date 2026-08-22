import React, { useState, useEffect } from 'react';
import {
  Link2,
  FolderOpen,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  X,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  fetchNazaqLinkStatus,
  browseAndLinkNazaq,
  saveNazaqLinkPath,
  sendToNasaqStudio,
  NasaqLinkStatus
} from '../engine/nasaqHandshake';
import { Employee } from '../types';
import { useToast } from '../store/useToast';

interface NasaqLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  initialBrokenMessage?: string | null;
}

export const NasaqLinkModal: React.FC<NasaqLinkModalProps> = ({
  isOpen,
  onClose,
  employees,
  initialBrokenMessage
}) => {
  const push = useToast(s => s.push);
  const [status, setStatus] = useState<NasaqLinkStatus | null>(null);
  const [inputPath, setInputPath] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(initialBrokenMessage || null);

  const loadStatus = async () => {
    setIsLoading(true);
    try {
      const st = await fetchNazaqLinkStatus();
      setStatus(st);
      if (st.path) {
        setInputPath(st.path);
      } else if (st.candidates && st.candidates.length > 0) {
        setInputPath(st.candidates[0]);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to check link status');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadStatus();
      if (initialBrokenMessage) setError(initialBrokenMessage);
    }
  }, [isOpen, initialBrokenMessage]);

  if (!isOpen) return null;

  const handleBrowse = async () => {
    setError(null);
    const res = await browseAndLinkNazaq();
    if (res.success && res.path) {
      setInputPath(res.path);
      await loadStatus();
      push('NAZAQ.exe selected and linked successfully!', 'success');
    } else if (res.message) {
      setError(res.message);
    }
  };

  const handleSelectCandidate = (candPath: string) => {
    setInputPath(candPath);
    setError(null);
  };

  const handleSaveAndLaunch = async () => {
    if (!inputPath.trim()) {
      setError('Please provide the path to NAZAQ.exe');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const saveRes = await saveNazaqLinkPath(inputPath);
      if (!saveRes.success) {
        setError(saveRes.message || 'The specified executable was not found. Please check the path.');
        setIsLoading(false);
        return;
      }

      push('Link saved forever on this PC! Synchronizing workforce structure...', 'success');

      const launchRes = await sendToNasaqStudio(employees, inputPath);
      if (launchRes.success) {
        push('✓ NASAQ Studio launched with live workforce structure!', 'success');
        onClose();
      } else if (launchRes.brokenLink || launchRes.needsLink) {
        setError(launchRes.message || 'Executable link is invalid or moved.');
      } else {
        push(launchRes.message || 'Launched NASAQ Studio', 'info');
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to handshake with NASAQ Studio');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150 text-slate-900 dark:text-white">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-950 via-slate-900 to-[#0B132B] text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-400/30 flex items-center justify-center">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-400 block">
                MIKARSH Ecosystem Handshake
              </span>
              <h2 className="text-lg font-black tracking-tight text-white">
                Link to NASAQ Org Studio
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs">
          
          {/* Status Indicator */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  status?.isValid ? 'bg-emerald-500 animate-pulse' : status?.isBroken ? 'bg-rose-500' : 'bg-amber-500'
                }`}
              />
              <span className="font-bold">
                {status?.isValid
                  ? 'Connected & Linked Forever'
                  : status?.isBroken
                  ? 'Link Broken (Executable Moved)'
                  : 'Not Linked Yet'}
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              {employees.length} Incumbents Ready
            </span>
          </div>

          {/* Error / Alert Message */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-bold block">Action Required</span>
                <p className="text-[11px] leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Instructions */}
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Specify the path to <strong>NAZAQ.exe</strong>. Once linked, MIRAN will remember this application forever on this PC and seamlessly export your organization structure into NASAQ Studio with one click.
          </p>

          {/* Auto-detected Candidate Locations */}
          {status?.candidates && status.candidates.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10.5px] font-mono uppercase font-bold text-slate-400 block">
                Auto-Detected Location{status.candidates.length > 1 ? 's' : ''}:
              </span>
              <div className="space-y-1.5">
                {status.candidates.map((cand, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectCandidate(cand)}
                    className="w-full p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-900/60 border border-teal-200 dark:border-teal-800 text-left flex items-center justify-between text-[11px] font-mono text-teal-900 dark:text-teal-200 transition-colors cursor-pointer"
                  >
                    <span className="truncate pr-2 font-semibold">📍 {cand}</span>
                    <span className="text-[9.5px] uppercase font-bold px-2 py-0.5 rounded bg-teal-600 text-white shrink-0">
                      Use This
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Executable Path Input + Browse Button */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
              Path to NAZAQ.exe
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputPath}
                onChange={e => setInputPath(e.target.value)}
                placeholder="e.g. X:\Projects\Work\Ready to Use\NAZAQ-win32-x64\NAZAQ.exe"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleBrowse}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer shrink-0"
                title="Browse local drive for NAZAQ.exe"
              >
                <FolderOpen className="w-4 h-4 text-blue-500" />
                <span>Browse...</span>
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-[10.5px] text-slate-500 font-mono">
            <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
            <span>Link configuration is stored in your local application directory and persists across app updates.</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleSaveAndLaunch}
            disabled={isLoading || !inputPath.trim()}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
          >
            <span>{isLoading ? 'Verifying & Handshaking...' : 'Link Forever & Launch Studio'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
