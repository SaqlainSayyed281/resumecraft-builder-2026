import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ResumeData, TemplateId } from '../../types/resume';
import { defaultResumeData } from '../../data/defaultResume';
import {
  RESUME_TEMPLATES,
  ResumeTemplateDefinition,
  normalizeTemplateId,
} from '../../templates/templateRegistry';
import { ResumeTemplateDocument } from '../../templates/ResumeTemplateDocument';
import { ensureFontLoaded } from '../../utils/fonts';
import { Check, CheckCircle2, Eye, LayoutTemplate, X } from 'lucide-react';

interface TemplateGalleryProps {
  data: ResumeData;
  onChange: (updated: ResumeData) => void;
}

const A4_WIDTH_PX = 794;

function hasPreviewableContent(data: ResumeData): boolean {
  const hasName = Boolean(data.personalInfo?.fullName?.trim());
  const hasVisibleSectionContent = data.sections.some(
    (s) =>
      s.visible &&
      s.fields.some((f) =>
        f.type === 'multiple_entries'
          ? Boolean(f.entries && f.entries.some((e) => e.trim() !== ''))
          : Boolean(f.value && f.value.trim() !== '')
      )
  );
  return hasName || hasVisibleSectionContent;
}

interface ScaledResumeFrameProps {
  data: ResumeData;
  template: ResumeTemplateDefinition;
  maxWidthPx?: number;
  fitFullHeight?: boolean;
}

const ScaledResumeFrame: React.FC<ScaledResumeFrameProps> = ({
  data,
  template,
  maxWidthPx,
  fitFullHeight = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const docMeasureRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(200);
  const [docHeight, setDocHeight] = useState<number>(1123);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) {
        setContainerWidth(nextWidth);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    if (!fitFullHeight) return;
    const docEl = docMeasureRef.current;
    if (!docEl) return;

    const updateHeight = () => {
      const measured = docEl.scrollHeight;
      if (measured > 0) {
        setDocHeight(Math.max(1123, measured));
      }
    };

    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateHeight());
      observer.observe(docEl);
      return () => observer.disconnect();
    }
  }, [fitFullHeight, data, template.id]);

  const effectiveWidth = maxWidthPx
    ? Math.min(containerWidth, maxWidthPx)
    : containerWidth;
  const scale = effectiveWidth / A4_WIDTH_PX;
  const targetHeight = fitFullHeight ? docHeight : 1123;
  const scaledHeight = Math.round(targetHeight * scale);

  return (
    <div
      ref={containerRef}
      className="w-full flex justify-center overflow-hidden"
      style={{ height: `${scaledHeight}px` }}
    >
      <div
        className="relative shrink-0 overflow-hidden bg-white select-none pointer-events-none"
        style={{
          width: `${effectiveWidth}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          style={{
            width: `${A4_WIDTH_PX}px`,
            minHeight: '1123px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <ResumeTemplateDocument
            data={data}
            templateIdOverride={template.id}
            fontFamilyOverride={template.defaultFont}
            documentRef={fitFullHeight ? docMeasureRef : undefined}
            className="w-[794px]! min-h-[1123px]! shadow-none"
          />
        </div>
      </div>
    </div>
  );
};

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({ data, onChange }) => {
  const [previewTemplate, setPreviewTemplate] = useState<ResumeTemplateDefinition | null>(null);
  const activeTemplateId = normalizeTemplateId(data.templateId);

  const previewData = useMemo<ResumeData>(() => {
    return hasPreviewableContent(data) ? data : defaultResumeData;
  }, [data]);

  useEffect(() => {
    RESUME_TEMPLATES.forEach((template) => {
      void ensureFontLoaded(template.defaultFont);
    });
    void ensureFontLoaded('Playfair Display');
  }, []);

  useEffect(() => {
    if (!previewTemplate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewTemplate(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewTemplate]);

  const handleSelectTemplate = (templateId: TemplateId) => {
    const selected = RESUME_TEMPLATES.find((t) => t.id === templateId);
    if (!selected) return;

    void ensureFontLoaded(selected.defaultFont);

    onChange({
      ...data,
      templateId: selected.id,
      themeSettings: {
        ...data.themeSettings,
        fontFamily: selected.defaultFont,
        accentColor: selected.accentHex,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Gallery Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 text-base">Resume Template Gallery</h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Select a template to instantly style your resume and PDF export. Your personal details, sections, and order stay intact.
            </p>
          </div>
        </div>
      </div>

      {/* Responsive Grid of Visual Template Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {RESUME_TEMPLATES.map((template) => {
          const isSelected = activeTemplateId === template.id;

          return (
            <div
              key={template.id}
              onClick={() => handleSelectTemplate(template.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectTemplate(template.id);
                }
              }}
              aria-pressed={isSelected}
              className={`group bg-white border rounded-2xl p-3 transition-all duration-150 cursor-pointer flex flex-col justify-between relative ${
                isSelected
                  ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md'
              }`}
            >
              {/* Miniature A4 Resume Thumbnail */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <ScaledResumeFrame data={previewData} template={template} />

                {/* Selected Template Indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-blue-600 text-white px-2 py-0.5 rounded-md text-[10px] font-semibold shadow-sm">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>Selected</span>
                  </div>
                )}
              </div>

              {/* Template Metadata */}
              <div className="pt-3 pb-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 text-[13.5px] leading-snug truncate">
                    {template.name}
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                  {template.description}
                </p>
              </div>

              {/* Card Action Buttons */}
              <div className="pt-2.5 mt-auto border-t border-slate-100 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewTemplate(template);
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Preview</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectTemplate(template.id);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg transition whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-900 hover:bg-blue-600 text-white'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Selected</span>
                    </>
                  ) : (
                    <span>Select Template</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Template Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 bg-slate-950/90 z-[80] flex flex-col p-3 sm:p-5 overflow-y-auto print:hidden"
          onClick={() => setPreviewTemplate(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${previewTemplate.name} template preview`}
        >
          <div
            className="max-w-4xl w-full mx-auto flex flex-col flex-1"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-slate-800 text-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-bold text-base text-white truncate">
                    {previewTemplate.name}
                  </h3>
                  {activeTemplateId === previewTemplate.id && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {previewTemplate.category} · {previewTemplate.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    handleSelectTemplate(previewTemplate.id);
                    setPreviewTemplate(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTemplateId === previewTemplate.id
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/20'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    {activeTemplateId === previewTemplate.id
                      ? 'Keep Selected'
                      : 'Select Template'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white transition cursor-pointer"
                  aria-label="Close template preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Complete Scaled A4 Design Inspection */}
            <div className="flex-1 flex justify-center pb-6">
              <div className="w-full max-w-[794px] rounded-xl overflow-hidden shadow-2xl border border-slate-700/60 bg-white">
                <ScaledResumeFrame
                  data={previewData}
                  template={previewTemplate}
                  maxWidthPx={794}
                  fitFullHeight
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
