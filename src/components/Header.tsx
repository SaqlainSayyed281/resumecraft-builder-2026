import React, { useEffect, useState } from 'react';
import { FileText, Printer, Sun, Moon, Loader2 } from 'lucide-react';
import { ResumeData } from '../types/resume';
import { printResumeWithFont } from '../utils/fonts';
import { exportResumeToPDF } from '../utils/pdfExport';

interface HeaderProps {
  resumeData: ResumeData;
  setResumeData?: React.Dispatch<React.SetStateAction<ResumeData>>;
  onLoadSample?: () => void;
  onReset?: () => void;
}

const THEME_STORAGE_KEY = 'resumecraft_ui_theme_v1';

export const Header: React.FC<HeaderProps> = ({ resumeData }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light') return false;
    } catch {
      // ignore storage access issues
    }
    return true;
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    const theme = isDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage access issues
    }
  }, [isDarkMode]);

  const handleDownloadPDF = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      await exportResumeToPDF(resumeData);
    } catch (err) {
      console.error('Client PDF export failed, falling back to print:', err);
      await printResumeWithFont(resumeData.themeSettings?.fontFamily);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <header className="rc-header bg-[#0B0F19] text-white border-b border-slate-800/80 sticky top-0 z-50 shadow-lg">
      <div className="max-w-[1700px] mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="bg-blue-600 p-2 sm:p-2.5 rounded-xl text-white shadow-md flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="rc-header__title font-bold text-sm sm:text-base md:text-lg tracking-tight text-white truncate">
              ResumeCraft
            </h1>
            <p className="rc-header__subtitle text-[11px] text-slate-400 font-medium hidden sm:block">
              Professional Resume Builder
            </p>
          </div>
        </div>

        {/* Action Controls: Theme Toggle + Download PDF */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsDarkMode((prev) => !prev)}
            className="rc-header__theme-btn inline-flex items-center justify-center p-2 sm:p-2.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700/80 transition cursor-pointer shrink-0"
            title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-pressed={!isDarkMode}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-blue-500" />
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className="inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-75 text-white px-3 sm:px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition cursor-pointer whitespace-nowrap shrink-0"
            title="Download PDF (A4)"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Printer className="w-4 h-4 shrink-0" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
