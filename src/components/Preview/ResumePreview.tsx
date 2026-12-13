import React, { useRef, useEffect, useState } from 'react';
import { ResumeData } from '../../types/resume';
import {
  AlertTriangle,
  CheckCircle2,
  GripHorizontal,
  RotateCcw,
  Check,
} from 'lucide-react';
import { getFontOption, ensureFontLoaded } from '../../utils/fonts';
import { ResumeTemplateDocument } from '../../templates/ResumeTemplateDocument';

interface ResumePreviewProps {
  data: ResumeData;
  zoomLevel?: number;
  fitToWidth?: boolean;
  printable?: boolean;
  isCropMode?: boolean;
  cropHeight?: number | null;
  onCropHeightChange?: (height: number | null) => void;
  onResetCrop?: () => void;
  onSaveCrop?: () => void;
}

const MIN_CROP_HEIGHT = 180;
const A4_BASE_WIDTH_PX = 794;
const A4_BASE_HEIGHT_PX = 1123;

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  data,
  zoomLevel = 100,
  fitToWidth = false,
  printable = true,
  isCropMode = false,
  cropHeight = null,
  onCropHeightChange,
  onResetCrop,
  onSaveCrop,
}) => {
  const { themeSettings } = data;

  const stageRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState<number>(A4_BASE_WIDTH_PX);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [fullDocHeight, setFullDocHeight] = useState<number>(A4_BASE_HEIGHT_PX);
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);

  const selectedFont = getFontOption(themeSettings?.fontFamily);

  useEffect(() => {
    void ensureFontLoaded(selectedFont.name);
  }, [selectedFont.name]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateStageWidth = () => {
      const nextWidth = stageEl.clientWidth;
      if (nextWidth > 0) {
        setStageWidth(nextWidth);
      }
    };

    updateStageWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateStageWidth());
      observer.observe(stageEl);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateStageWidth);
    return () => window.removeEventListener('resize', updateStageWidth);
  }, []);

  useEffect(() => {
    const docEl = previewRef.current;
    if (!docEl) return;

    const measureDoc = () => {
      const nextHeight = Math.max(A4_BASE_HEIGHT_PX, docEl.scrollHeight || A4_BASE_HEIGHT_PX);
      setFullDocHeight(nextHeight);
      setIsOverflowing(docEl.scrollHeight > 1130);
    };

    measureDoc();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => measureDoc());
      observer.observe(docEl);
      return () => observer.disconnect();
    }
  }, [data]);

  const baseFitScale = fitToWidth
    ? Math.min(1, Math.max(0.25, stageWidth / A4_BASE_WIDTH_PX))
    : 1;
  const effectiveScale = Math.max(0.2, baseFitScale * (zoomLevel / 100));

  const effectiveCropHeight =
    cropHeight !== null && cropHeight !== undefined
      ? Math.max(MIN_CROP_HEIGHT, Math.min(cropHeight, fullDocHeight))
      : null;

  const visibleDocHeight = effectiveCropHeight ?? fullDocHeight;
  const scaledWidth = Math.floor(A4_BASE_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.ceil(visibleDocHeight * effectiveScale);

  const cropPercent =
    effectiveCropHeight !== null && fullDocHeight > 0
      ? Math.round((effectiveCropHeight / fullDocHeight) * 100)
      : 100;

  const handleCropDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isCropMode || !onCropHeightChange) return;
    e.preventDefault();

    const docHeight = previewRef.current?.scrollHeight || fullDocHeight || A4_BASE_HEIGHT_PX;
    const startHeight = cropHeight !== null ? Math.min(cropHeight, docHeight) : docHeight;
    const startY = e.clientY;
    const scale = Math.max(0.2, effectiveScale);

    setIsDraggingCrop(true);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const deltaY = (moveEvent.clientY - startY) / scale;
      const nextHeight = Math.round(
        Math.max(MIN_CROP_HEIGHT, Math.min(docHeight, startHeight + deltaY))
      );
      onCropHeightChange(nextHeight >= docHeight - 2 ? docHeight : nextHeight);
    };

    const handlePointerUp = () => {
      setIsDraggingCrop(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  return (
    <div className="flex flex-col items-center w-full min-w-0">
      {/* Page fit status banner (kept at natural 1x readable scale) */}
      <div className="w-full max-w-[794px] mb-3 flex items-center justify-between px-2.5 sm:px-3 py-2 rounded-lg text-xs font-medium shadow-xs border bg-white print:hidden">
        {isOverflowing ? (
          <div className="flex items-center gap-2 text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-md w-full">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Page Limit Warning:</strong> Content spans multiple A4 pages. Switch to &apos;Compact&apos; spacing for a 1-page fit.
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-md w-full">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Perfect Fit:</strong> Resume fits cleanly onto 1 A4 page.
            </span>
          </div>
        )}
      </div>

      {/* Responsive proportional A4 stage */}
      <div
        ref={stageRef}
        className="w-full min-w-0 overflow-x-auto overflow-y-visible flex flex-col items-center pb-4 print:overflow-visible print:p-0"
      >
        <div
          className={`relative shrink-0 print:w-auto! print:h-auto! print:overflow-visible! print:ring-0! ${
            isCropMode
              ? 'ring-2 ring-blue-500 shadow-2xl'
              : effectiveCropHeight !== null
              ? 'shadow-xl border-b-2 border-blue-500/70'
              : ''
          }`}
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            overflow: 'hidden',
          }}
        >
          <div
            className="print:transform-none! print:w-full!"
            style={{
              width: `${A4_BASE_WIDTH_PX}px`,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
              transition: 'transform 0.15s ease',
            }}
          >
            <ResumeTemplateDocument
              data={data}
              id={printable ? 'resume-printable-area' : undefined}
              documentRef={previewRef}
              className="shadow-xl print:shadow-none print:w-full print:transform-none"
            />
          </div>
        </div>

        {/* Manual Crop Drag Handle & Controls (touch-friendly, unscaled 1x size) */}
        {isCropMode && (
          <div
            className="print:hidden select-none"
            style={{ width: `${Math.max(240, scaledWidth)}px`, maxWidth: '100%' }}
          >
            <div
              onPointerDown={handleCropDragStart}
              role="separator"
              aria-orientation="horizontal"
              aria-label="Drag to adjust preview crop height"
              className={`w-full flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-b-xl border border-t-0 cursor-ns-resize touch-none transition ${
                isDraggingCrop
                  ? 'bg-blue-600 text-white border-blue-500 shadow-lg'
                  : 'bg-slate-900 text-slate-200 border-blue-500/80 hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold min-w-0">
                <GripHorizontal className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="truncate">
                  Drag to crop ({effectiveCropHeight ?? fullDocHeight}px • {cropPercent}%)
                </span>
              </div>

              <div
                className="flex items-center gap-1.5 shrink-0"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={onResetCrop}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={onSaveCrop}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow transition cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Save Crop
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
