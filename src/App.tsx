import React, { useState, useEffect } from 'react';
import { ResumeData } from './types/resume';
import { defaultResumeData } from './data/defaultResume';
import { Header } from './components/Header';
import MainLayout from './layouts/MainLayout.jsx';
import { SectionDetailEditor } from './components/Editor/SectionDetailEditor';
import { TemplateGallery } from './components/Templates/TemplateGallery';
import { ResumePreview } from './components/Preview/ResumePreview';
import { FileText, Plus, Check, Maximize2, X, Printer, Crop, RotateCcw, Loader2 } from 'lucide-react';
import { MobileNav } from './components/MobileNav';
import { FONT_STORAGE_KEY, normalizeFontFamily, ensureFontLoaded, printResumeWithFont } from './utils/fonts';
import { exportResumeToPDF } from './utils/pdfExport';

const STORAGE_KEY = 'resumecraft_showcase_v6';
const CROP_STORAGE_KEY = 'resumecraft_preview_crop_v1';

export default function App() {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const savedFont = parsed?.themeSettings?.fontFamily ?? localStorage.getItem(FONT_STORAGE_KEY);
        return {
          ...parsed,
          themeSettings: {
            accentColor: '#2563eb',
            spacingDensity: 'normal',
            showPhoto: false,
            ...(parsed.themeSettings || {}),
            fontFamily: normalizeFontFamily(savedFont),
          },
        };
      }
      const savedFontOnly = localStorage.getItem(FONT_STORAGE_KEY);
      if (savedFontOnly) {
        return {
          ...defaultResumeData,
          themeSettings: {
            ...defaultResumeData.themeSettings,
            fontFamily: normalizeFontFamily(savedFontOnly),
          },
        };
      }
    } catch (e) {
      console.error("Failed to load resume data from localStorage", e);
    }
    return defaultResumeData;
  });

  const sections = [...resumeData.sections].sort((a, b) => a.order - b.order);

  const [activeTab, setActiveTab] = useState<string>(() => {
    if (sections.length > 0) return sections[0].id;
    return 'personal';
  });

  const [mobileViewTab, setMobileViewTab] = useState<'editor' | 'preview' | 'templates'>('editor');
  const [isAddingSectionModal, setIsAddingSectionModal] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 1280;
  });
  const [desktopZoomLevel, setDesktopZoomLevel] = useState(70);
  const [mobileZoomLevel, setMobileZoomLevel] = useState(100);
  const [fullscreenZoomLevel, setFullscreenZoomLevel] = useState(100);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isCropMode, setIsCropMode] = useState(false);
  const [cropHeight, setCropHeight] = useState<number | null>(() => {
    try {
      const savedCrop = localStorage.getItem(CROP_STORAGE_KEY);
      if (savedCrop) {
        const parsed = Number(savedCrop);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
      }
    } catch (e) {
      console.error("Failed to load crop preference from localStorage", e);
    }
    return null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1279px)');
    const updateViewport = () => setIsCompactViewport(mq.matches);
    updateViewport();
    mq.addEventListener('change', updateViewport);
    return () => mq.removeEventListener('change', updateViewport);
  }, []);

  // Automatically save changes and font preference in LocalStorage
  useEffect(() => {
    const normalizedFont = normalizeFontFamily(resumeData.themeSettings?.fontFamily);
    ensureFontLoaded(normalizedFont);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
      localStorage.setItem(FONT_STORAGE_KEY, normalizedFont);
    } catch (e) {
      console.error("Failed to save resume data to localStorage", e);
    }
  }, [resumeData]);

  const handleCropHeightChange = (nextHeight: number | null) => {
    setCropHeight(nextHeight);
    try {
      if (nextHeight !== null) {
        localStorage.setItem(CROP_STORAGE_KEY, String(nextHeight));
      } else {
        localStorage.removeItem(CROP_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save crop preference to localStorage", e);
    }
  };

  const handleResetCrop = () => {
    setCropHeight(null);
    setIsCropMode(false);
    try {
      localStorage.removeItem(CROP_STORAGE_KEY);
    } catch (e) {
      console.error("Failed to clear crop preference from localStorage", e);
    }
  };

  const handleSaveCrop = () => {
    setIsCropMode(false);
    try {
      if (cropHeight !== null) {
        localStorage.setItem(CROP_STORAGE_KEY, String(cropHeight));
      } else {
        localStorage.removeItem(CROP_STORAGE_KEY);
      }
    } catch (e) {
      console.error("Failed to save crop preference to localStorage", e);
    }
  };

  const handleLoadSample = () => {
    if (window.confirm("Load sample professional resume sections? This will overwrite your current edits.")) {
      setResumeData(defaultResumeData);
      const sampleSections = [...defaultResumeData.sections].sort((a, b) => a.order - b.order);
      if (sampleSections.length > 0) {
        setActiveTab(sampleSections[0].id);
      } else {
        setActiveTab('personal');
      }
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all resume data and sections?")) {
      const blankData: ResumeData = {
        personalInfo: {
          fullName: "",
          professionalTitle: "",
          email: "",
          phone: "",
          location: "",
          linkedin: "",
          portfolio: "",
          github: ""
        },
        templateId: "modern",
        sections: [],
        themeSettings: {
          fontFamily: "Inter",
          accentColor: "#2563eb",
          spacingDensity: "normal",
          showPhoto: false
        }
      };
      setResumeData(blankData);
      setActiveTab('personal');
    }
  };

  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;

    const newSec = {
      id: `sec-${Date.now()}`,
      title: newSectionTitle.trim(),
      order: sections.length + 1,
      visible: true,
      fields: [
        {
          id: `field-${Date.now()}`,
          label: 'Description / Details',
          type: 'long_text' as const,
          value: 'Enter details here...'
        }
      ]
    };

    const updatedSections = [...resumeData.sections, newSec];
    setResumeData({ ...resumeData, sections: updatedSections });
    setActiveTab(newSec.id);
    setNewSectionTitle('');
    setIsAddingSectionModal(false);
  };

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

  const activeZoomLevel = isCompactViewport ? mobileZoomLevel : desktopZoomLevel;
  const setActiveZoomLevel = isCompactViewport ? setMobileZoomLevel : setDesktopZoomLevel;
  const maxZoomLevel = isCompactViewport ? 150 : 120;

  const handleSelectTab = (tab: string) => {
    setActiveTab(tab);
    setMobileViewTab(tab === 'templates' ? 'templates' : 'editor');
  };

  return (
    <div className="font-sans text-slate-100">
      <div className={isFullscreenPreview ? 'print:hidden' : ''}>
        <MainLayout
        sections={sections}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenAddSectionModal={() => setIsAddingSectionModal(true)}
        header={
          <Header
            resumeData={resumeData}
            setResumeData={setResumeData}
            onLoadSample={handleLoadSample}
            onReset={handleReset}
          />
        }
        responsiveToolbar={
          <MobileNav
            sections={sections}
            activeTab={activeTab}
            mobileViewTab={mobileViewTab}
            onSelectTab={handleSelectTab}
            onSelectMobileView={setMobileViewTab}
            onOpenAddSectionModal={() => setIsAddingSectionModal(true)}
          />
        }
      >
        {/* Main Multi-Device Workspace Layout */}
        <main className="flex-1 max-w-[1700px] w-full min-w-0 mx-auto p-3 lg:p-5 flex flex-col xl:flex-row gap-4 items-stretch print:p-0 print:m-0 print:block">
          {/* Center Editor Panel */}
          <section className={`rc-panel flex-1 min-w-0 xl:max-w-[480px] bg-[#0B0F19] border border-slate-800/80 rounded-2xl p-4 lg:p-6 shadow-xl print:hidden ${
            mobileViewTab === 'editor' && activeTab !== 'templates' ? 'flex' : mobileViewTab === 'templates' ? 'hidden' : 'hidden xl:flex'
          } flex-col`}>
            <div className="flex-1 pr-1">
              {activeTab === 'templates' ? (
                <TemplateGallery data={resumeData} onChange={setResumeData} />
              ) : (
                <SectionDetailEditor
                  data={resumeData}
                  onChange={setResumeData}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                />
              )}
            </div>
          </section>

          {/* Mobile Templates View */}
          <section className={`rc-panel flex-1 min-w-0 bg-[#0B0F19] border border-slate-800/80 rounded-2xl p-4 shadow-xl print:hidden ${mobileViewTab === 'templates' ? 'block' : 'hidden'}`}>
            <div className="rc-panel__title text-xs font-bold text-slate-400 uppercase tracking-wider pb-3 border-b border-slate-800 mb-3">
              Template Gallery
            </div>
            <TemplateGallery data={resumeData} onChange={setResumeData} />
          </section>

          {/* Right Live Preview Panel */}
          <section className={`rc-panel flex-1 min-w-0 bg-[#0B0F19] border border-slate-800/80 rounded-2xl p-3 sm:p-4 lg:p-5 shadow-xl flex flex-col items-center overflow-x-hidden print:flex! print:p-0 print:border-0 print:bg-transparent print:shadow-none print:overflow-visible ${mobileViewTab === 'preview' ? 'flex' : 'hidden xl:flex'}`}>
          {/* Top Live Preview Bar matching showcase design */}
          <div className="rc-panel__bar w-full flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-slate-800/80 mb-4 print:hidden">
            <div className="flex items-center gap-2 min-w-0">
              <span className="rc-panel__heading font-bold text-sm text-white">Live Preview</span>
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Auto Updated
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <div className="rc-zoom-control flex items-center bg-slate-800/90 rounded-xl border border-slate-700/80 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveZoomLevel(Math.max(50, activeZoomLevel - 10))}
                  className="px-2.5 py-1.5 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Zoom Out"
                  aria-label="Zoom Out"
                >
                  -
                </button>
                <span className="px-2 font-semibold text-slate-200 min-w-[44px] text-center">{activeZoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setActiveZoomLevel(Math.min(maxZoomLevel, activeZoomLevel + 10))}
                  className="px-2.5 py-1.5 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Zoom In"
                  aria-label="Zoom In"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsCropMode((prev) => !prev)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  isCropMode
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20'
                    : cropHeight !== null
                    ? 'bg-blue-600/15 text-blue-300 border-blue-500/40 hover:bg-blue-600/25'
                    : 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700/80'
                }`}
                title="Crop Live Preview"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Crop</span>
              </button>

              {cropHeight !== null && !isCropMode && (
                <button
                  type="button"
                  onClick={handleResetCrop}
                  className="p-2 bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700/80 transition cursor-pointer"
                  title="Reset Crop to Full A4"
                  aria-label="Reset Crop to Full A4"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsFullscreenPreview(true)}
                className="p-2 bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700/80 transition cursor-pointer"
                title="Fullscreen Preview"
                aria-label="Fullscreen Preview"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="w-full min-w-0 flex justify-center py-1 sm:py-2 print:overflow-visible print:p-0">
            <ResumePreview
              data={resumeData}
              zoomLevel={activeZoomLevel}
              fitToWidth={isCompactViewport}
              printable={!isFullscreenPreview}
              isCropMode={isCropMode}
              cropHeight={cropHeight}
              onCropHeightChange={handleCropHeightChange}
              onResetCrop={handleResetCrop}
              onSaveCrop={handleSaveCrop}
            />
          </div>

          {/* Mobile Download PDF sticky button */}
          <div className="w-full pt-4 mt-auto xl:hidden print:hidden">
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPdf}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-75 text-white py-3 rounded-xl font-bold text-sm shadow-lg transition cursor-pointer"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating PDF...
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" /> Download PDF
                </>
              )}
            </button>
          </div>
        </section>
      </main>
    </MainLayout>
      </div>

      {/* Fullscreen Preview Modal */}
      {isFullscreenPreview && (
        <div className="fixed inset-0 bg-slate-950/95 z-[70] flex flex-col p-3 sm:p-4 overflow-y-auto overflow-x-hidden animate-in fade-in duration-200 print:static print:bg-white print:p-0 print:overflow-visible">
          <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-slate-800 text-white print:hidden">
            <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500 shrink-0" />
              <span>Resume Live Preview (A4)</span>
            </h3>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-800/90 rounded-xl border border-slate-700/80 text-xs">
                <button
                  type="button"
                  onClick={() => setFullscreenZoomLevel((z) => Math.max(50, z - 10))}
                  className="px-2.5 py-1.5 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Zoom Out"
                  aria-label="Fullscreen Zoom Out"
                >
                  -
                </button>
                <span className="px-2 font-semibold text-slate-200 min-w-[44px] text-center">{fullscreenZoomLevel}%</span>
                <button
                  type="button"
                  onClick={() => setFullscreenZoomLevel((z) => Math.min(150, z + 10))}
                  className="px-2.5 py-1.5 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Zoom In"
                  aria-label="Fullscreen Zoom In"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-75 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {isGeneratingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                <span>{isGeneratingPdf ? 'Generating...' : 'PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreenPreview(false)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white transition cursor-pointer"
                title="Close Preview"
                aria-label="Close Preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 w-full max-w-5xl mx-auto py-4 sm:py-6 flex justify-center print:p-0">
            <ResumePreview
              data={resumeData}
              zoomLevel={fullscreenZoomLevel}
              fitToWidth={true}
              printable={true}
            />
          </div>
        </div>
      )}

      {/* Add Section Modal */}
      {isAddingSectionModal && (
        <div className="fixed inset-0 bg-slate-950/70 z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-slate-200 text-slate-900 animate-in fade-in zoom-in duration-200">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" /> Create New Resume Section
            </h3>
            <p className="text-xs text-slate-500">
              Enter a name for your new section (e.g., Professional Summary, Work History, Education, Certifications).
            </p>

            <form onSubmit={handleCreateSection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Section Name</label>
                <input
                  type="text"
                  autoFocus
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  placeholder="e.g. Work History"
                  className="w-full px-3.5 py-2.5 text-[14px] font-normal bg-white text-[#111827] placeholder:text-[#6B7280] placeholder:opacity-100 placeholder:font-normal border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingSectionModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newSectionTitle.trim()}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Create Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
