import React from 'react';
import { createRoot } from 'react-dom/client';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { ResumeData } from '../types/resume';
import { ResumeTemplateDocument } from '../templates/ResumeTemplateDocument';
import { normalizeTemplateId } from '../templates/templateRegistry';
import { ensureFontLoaded } from './fonts';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A4_BASE_WIDTH_PX = 794;
const MULTI_PAGE_TOP_PADDING_PX = 48;
const MULTI_PAGE_BOTTOM_PADDING_PX = 42;
const MAX_CANVAS_PIXELS = 12_000_000;

interface PageSlice {
  startY: number;
  endY: number;
}

interface TextLineInterval {
  top: number;
  bottom: number;
}

async function waitForImagesAndFonts(container: HTMLElement, resumeData: ResumeData): Promise<void> {
  await ensureFontLoaded(resumeData.themeSettings?.fontFamily);

  const templateId = normalizeTemplateId(resumeData.templateId);
  if (templateId === 'executive') {
    await ensureFontLoaded('Playfair Display');
  }

  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const images = Array.from(container.querySelectorAll('img'));
  if (images.length > 0) {
    await Promise.allSettled(
      images.map((img) => {
        if (img.complete && img.naturalWidth > 0) {
          return typeof img.decode === 'function'
            ? img.decode().catch(() => undefined)
            : Promise.resolve();
        }
        return new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          window.setTimeout(done, 4000);
        });
      })
    );
  }

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function collectLineIntervals(docEl: HTMLElement, docTop: number): TextLineInterval[] {
  const intervals: TextLineInterval[] = [];
  const walker = document.createTreeWalker(docEl, NodeFilter.SHOW_TEXT);
  const range = document.createRange();

  let current = walker.nextNode();
  while (current) {
    if (current.textContent && current.textContent.trim().length > 0) {
      range.selectNodeContents(current);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) {
        const rect = rects[i];
        if (rect.height > 1 && rect.width > 1) {
          intervals.push({
            top: rect.top - docTop,
            bottom: rect.bottom - docTop,
          });
        }
      }
    }
    current = walker.nextNode();
  }

  return intervals;
}

function collectSafeBreakCandidates(docEl: HTMLElement, docTop: number, docHeight: number): number[] {
  const candidates = new Set<number>();
  const blocks = docEl.querySelectorAll('header, section, li, p, h1, h2, h3, div');

  blocks.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const bottom = Math.round(rect.bottom - docTop);
    const top = Math.round(rect.top - docTop);
    if (bottom > 40 && bottom < docHeight - 10) {
      candidates.add(bottom);
    }
    if (top > 40 && top < docHeight - 10) {
      candidates.add(top);
    }
  });

  return Array.from(candidates).sort((a, b) => a - b);
}

function isSafeCutPoint(y: number, lineIntervals: TextLineInterval[]): boolean {
  const tolerance = 1.5;
  for (let i = 0; i < lineIntervals.length; i++) {
    const line = lineIntervals[i];
    if (y > line.top + tolerance && y < line.bottom - tolerance) {
      return false;
    }
  }
  return true;
}

function measureContentBottom(
  docEl: HTMLElement,
  docTop: number,
  lineIntervals: TextLineInterval[],
  docHeight: number
): number {
  let maxBottom = 0;

  for (let i = 0; i < lineIntervals.length; i++) {
    if (lineIntervals[i].bottom > maxBottom) {
      maxBottom = lineIntervals[i].bottom;
    }
  }

  const contentNodes = docEl.querySelectorAll('header, section, img, svg');
  contentNodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const bottom = rect.bottom - docTop;
      if (bottom > maxBottom) {
        maxBottom = bottom;
      }
    }
  });

  return maxBottom > 0 ? Math.min(docHeight, Math.ceil(maxBottom)) : docHeight;
}

function hasVisibleContent(
  ctx: CanvasRenderingContext2D,
  width: number,
  y: number,
  height: number
): boolean {
  if (height <= 0 || width <= 0) return false;
  const clampedY = Math.max(0, y);
  const clampedH = Math.min(height, ctx.canvas.height - clampedY);
  if (clampedH <= 0) return false;

  const data = ctx.getImageData(0, clampedY, width, clampedH).data;
  for (let i = 0; i < data.length; i += 16) {
    if (data[i] < 252 || data[i + 1] < 252 || data[i + 2] < 252) {
      return true;
    }
  }
  return false;
}

function computePageSlices(docEl: HTMLElement, docWidth: number, docHeight: number): PageSlice[] {
  const a4HeightPx = docWidth * (A4_HEIGHT_MM / A4_WIDTH_MM);
  const docTop = docEl.getBoundingClientRect().top;
  const lineIntervals = collectLineIntervals(docEl, docTop);
  const contentBottom = measureContentBottom(docEl, docTop, lineIntervals, docHeight);

  if (docHeight <= a4HeightPx + 4 || contentBottom <= a4HeightPx + 1) {
    return [{ startY: 0, endY: Math.min(docHeight, a4HeightPx) }];
  }

  const candidates = collectSafeBreakCandidates(docEl, docTop, contentBottom);

  // Also collect section heading tops so we avoid leaving orphan headings at page bottom
  const headingTops = Array.from(docEl.querySelectorAll('section > h2, section > div > h2')).map(
    (h) => Math.round(h.getBoundingClientRect().top - docTop)
  );

  const slices: PageSlice[] = [];
  let startY = 0;
  let pageIndex = 0;

  while (startY < contentBottom - 4) {
    const topPadding = pageIndex === 0 ? 0 : MULTI_PAGE_TOP_PADDING_PX;
    const usableHeight = a4HeightPx - topPadding - MULTI_PAGE_BOTTOM_PADDING_PX;
    const remaining = contentBottom - startY;

    if (remaining <= a4HeightPx - topPadding + 2) {
      slices.push({ startY, endY: contentBottom });
      break;
    }

    const maxEndY = startY + usableHeight;
    let chosenCut = -1;

    // Pick the lowest safe candidate that fits inside usableHeight
    for (let i = candidates.length - 1; i >= 0; i--) {
      const y = candidates[i];
      if (y <= startY + 80) break;
      if (y <= maxEndY && isSafeCutPoint(y, lineIntervals)) {
        chosenCut = y;
        break;
      }
    }

    // Avoid orphan section heading right above chosenCut
    if (chosenCut > startY + 120) {
      const orphanHeadingTop = headingTops.find(
        (hTop) => hTop > chosenCut - 48 && hTop < chosenCut
      );
      if (orphanHeadingTop && orphanHeadingTop > startY + 120 && isSafeCutPoint(orphanHeadingTop - 4, lineIntervals)) {
        chosenCut = orphanHeadingTop - 4;
      }
    }

    // Fallback scan upward pixel-by-pixel for a safe line gap if no block boundary matched
    if (chosenCut <= startY + 80) {
      let scanY = Math.floor(maxEndY);
      while (scanY > startY + 100 && !isSafeCutPoint(scanY, lineIntervals)) {
        scanY -= 2;
      }
      chosenCut = scanY > startY + 100 ? scanY : Math.floor(maxEndY);
    }

    if (chosenCut >= contentBottom - 4) {
      slices.push({ startY, endY: contentBottom });
      break;
    }

    slices.push({ startY, endY: chosenCut });
    startY = chosenCut;
    pageIndex += 1;

    if (pageIndex > 20) break;
  }

  return slices;
}

function buildPdfFilename(resumeData: ResumeData): string {
  const rawName = (resumeData.personalInfo.fullName || 'Resume').trim();
  const safeName = rawName
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '');
  return `${safeName || 'Resume'}_Resume.pdf`;
}

function triggerPdfDownload(pdf: jsPDF, filename: string): void {
  const blob = pdf.output('blob');
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 15000);
}

export async function exportResumeToPDF(resumeData: ResumeData): Promise<void> {
  if (typeof document === 'undefined') return;

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = `${A4_BASE_WIDTH_PX}px`;
  host.style.backgroundColor = '#ffffff';
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';
  host.style.overflow = 'visible';
  document.body.appendChild(host);

  const root = createRoot(host);

  try {
    root.render(
      React.createElement(ResumeTemplateDocument, {
        data: resumeData,
        className: 'shadow-none',
      })
    );

    await waitForImagesAndFonts(host, resumeData);

    const docEl = host.firstElementChild as HTMLElement | null;
    if (!docEl) {
      throw new Error('Failed to mount resume document for PDF export.');
    }

    const docWidth = docEl.offsetWidth || A4_BASE_WIDTH_PX;
    const docHeight = Math.max(docEl.scrollHeight, docEl.offsetHeight, 1123);
    const a4HeightPx = docWidth * (A4_HEIGHT_MM / A4_WIDTH_MM);
    const docRect = docEl.getBoundingClientRect();
    const pxToMm = A4_WIDTH_MM / docWidth;

    const linkAnnotations = Array.from(docEl.querySelectorAll('a[href]'))
      .map((anchor) => {
        const href = anchor.getAttribute('href')?.trim();
        if (!href) return null;
        const rect = anchor.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
          href,
          leftPx: rect.left - docRect.left,
          topPx: rect.top - docRect.top,
          widthPx: rect.width,
          heightPx: rect.height,
        };
      })
      .filter((item): item is { href: string; leftPx: number; topPx: number; widthPx: number; heightPx: number } => Boolean(item));

    const slices = computePageSlices(docEl, docWidth, docHeight);

    const idealScale = 2;
    const maxSafeScale = Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, docWidth * docHeight));
    const canvasScale = Math.max(1, Math.min(idealScale, Number(maxSafeScale.toFixed(2))));

    const fullCanvas = await html2canvas(docEl, {
      scale: canvasScale,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      width: docWidth,
      height: docHeight,
      windowWidth: docWidth,
      windowHeight: docHeight,
      scrollX: 0,
      scrollY: 0,
      logging: false,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageCanvasWidth = fullCanvas.width;
    const pageCanvasHeight = Math.round(a4HeightPx * canvasScale);

    slices.forEach((slice, idx) => {
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = pageCanvasWidth;
      pageCanvas.height = pageCanvasHeight;

      const ctx = pageCanvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvasWidth, pageCanvasHeight);

      const srcY = Math.max(0, Math.round(slice.startY * canvasScale));
      const rawSrcH = Math.round((slice.endY - slice.startY) * canvasScale);
      const srcH = Math.max(1, Math.min(fullCanvas.height - srcY, rawSrcH));
      const destTopPx = idx === 0 ? 0 : MULTI_PAGE_TOP_PADDING_PX;
      const destY = Math.round(destTopPx * canvasScale);
      const destH = Math.min(srcH, pageCanvasHeight - destY);

      if (destH > 0) {
        ctx.drawImage(
          fullCanvas,
          0,
          srcY,
          pageCanvasWidth,
          destH,
          0,
          destY,
          pageCanvasWidth,
          destH
        );
      }

      if (idx > 0 && !hasVisibleContent(ctx, pageCanvasWidth, destY, destH)) {
        return;
      }

      if (idx > 0) {
        pdf.addPage('a4', 'portrait');
      }

      const pageDataUrl = pageCanvas.toDataURL('image/png');
      pdf.addImage(pageDataUrl, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST');

      // Add clickable PDF hyperlink annotations for all links falling on this page
      linkAnnotations.forEach((link) => {
        const linkCenterY = link.topPx + link.heightPx / 2;
        if (linkCenterY >= slice.startY && linkCenterY <= slice.endY) {
          const yPxOnPage = Math.max(0, link.topPx - slice.startY) + destTopPx;
          pdf.link(
            link.leftPx * pxToMm,
            yPxOnPage * pxToMm,
            link.widthPx * pxToMm,
            link.heightPx * pxToMm,
            { url: link.href }
          );
        }
      });
    });

    triggerPdfDownload(pdf, buildPdfFilename(resumeData));
  } finally {
    root.unmount();
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
