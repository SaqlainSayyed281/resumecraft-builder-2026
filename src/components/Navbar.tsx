import React, { useRef } from 'react';
import { FileText, Download, Upload, RefreshCw, Sparkles, Printer, LayoutTemplate, Edit3, Eye } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { normalizeFontFamily, ensureFontLoaded, printResumeWithFont } from '../utils/fonts';

interface NavbarProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  onLoadSample: () => void;
  onReset: () => void;
  mobileViewTab: 'editor' | 'preview' | 'templates';
  setMobileViewTab: (tab: 'editor' | 'preview' | 'templates') => void;
  onOpenTemplates: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  resumeData,
  setResumeData,
  onLoadSample,
  onReset,
  mobileViewTab,
  setMobileViewTab,
  onOpenTemplates
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const exportPayload: ResumeData = {
      ...resumeData,
      themeSettings: {
        accentColor: resumeData.themeSettings?.accentColor || '#2563eb',
        spacingDensity: resumeData.themeSettings?.spacingDensity || 'normal',
        showPhoto: Boolean(resumeData.themeSettings?.showPhoto),
        fontFamily: normalizeFontFamily(resumeData.themeSettings?.fontFamily),
      },
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${(resumeData.personalInfo.fullName || 'Resume').replace(/\s+/g, '_')}_Resume.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.readAsText(file, "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && parsed.personalInfo && parsed.sections) {
          const restoredFont = normalizeFontFamily(parsed.themeSettings?.fontFamily);
          ensureFontLoaded(restoredFont);
          setResumeData({
            ...parsed,
            themeSettings: {
              accentColor: parsed.themeSettings?.accentColor || '#2563eb',
              spacingDensity: parsed.themeSettings?.spacingDensity || 'normal',
              showPhoto: Boolean(parsed.themeSettings?.showPhoto),
              fontFamily: restoredFont,
            },
          });
        }
      } catch (err) {
        console.error("Error parsing JSON file.", err);
      } finally {
        e.target.value = '';
      }
    };
  };

  const handlePrintPDF = () => {
    void printResumeWithFont(resumeData.themeSettings?.fontFamily);
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-sm flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base md:text-lg tracking-tight flex items-center gap-2">
              ResumeCraft <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">Pro SaaS</span>
            </h1>
            <p className="text-[11px] text-slate-400 hidden sm:block">Professional ATS Resume Builder</p>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="flex lg:hidden bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setMobileViewTab('editor')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              mobileViewTab === 'editor' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Editor
          </button>
          <button
            onClick={() => setMobileViewTab('templates')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              mobileViewTab === 'templates' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" /> Templates
          </button>
          <button
            onClick={() => setMobileViewTab('preview')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              mobileViewTab === 'preview' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenTemplates}
            className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition"
            title="Browse Resume Templates"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-blue-400" />
            <span>Templates</span>
          </button>

          <button
            onClick={onLoadSample}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition"
            title="Load sample professional content"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">Sample</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition"
            title="Import resume JSON"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Import</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportJSON}
            accept=".json"
            className="hidden"
          />

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 transition"
            title="Export resume JSON"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Export</span>
          </button>

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-red-900/40 text-slate-200 hover:text-red-300 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 hover:border-red-700 transition"
            title="Reset to blank"
          >
            <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-xl text-xs font-semibold shadow-sm transition"
            title="Download PDF (A4)"
          >
            <Printer className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
