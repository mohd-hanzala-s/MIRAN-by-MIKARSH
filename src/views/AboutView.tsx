import React from 'react';
import { Scale } from 'lucide-react';
import { LegalAboutContent } from '../components/LegalAboutContent';
import { MIRAN_BRAND } from '../config/miranBrand';

export const AboutView: React.FC = () => {
  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 text-slate-800 dark:text-slate-100">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#111c3d] to-[#0D9488] text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 font-mono text-[10.5px] uppercase tracking-wider font-bold">
            <Scale className="w-3.5 h-3.5" />
            <span>About MIRAN by MIKARSH • Enterprise Governance &amp; Terms</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white font-sans">
            About the App &amp; Legal
          </h1>

          <p className="text-sm text-slate-200 leading-relaxed">
            Licensing, data privacy, and the modular platform architecture behind <strong>MIRAN by MIKARSH</strong> ({MIRAN_BRAND.acronym}) — your enterprise organizational intelligence and workforce architecture platform.
          </p>
          <div className="text-xs font-semibold text-teal-300 font-mono">
            {MIRAN_BRAND.tagline}
          </div>
        </div>
      </div>

      {/* Legal / About Content Card */}
      <div className="rounded-3xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col">
        <LegalAboutContent />
      </div>
    </div>
  );
};

export default AboutView;
