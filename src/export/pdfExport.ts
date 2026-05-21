import { PDFDocument } from 'pdf-lib';
import type { Annotation, TextAnnotation, ImageAnnotation, PageMetadata } from '../store/types';

// 2× oversample for retina-quality rasterization
const RENDER_SCALE = 2;

// Padding constants match AnnotationBox's `padding: 2px 4px`
const H_PAD_PTS = 4; // horizontal padding in PDF points (left and right)
const V_PAD_PTS = 2; // vertical padding in PDF points (top and bottom)

// ---------------------------------------------------------------------------
// Canvas helpers
// ---------------------------------------------------------------------------

// Matches the unquoted font string format used in AnnotationBox.tsx preview mode
function buildFontString(annotation: TextAnnotation, fontSizePx: number): string {
  const style = annotation.italic ? 'italic ' : '';
  const weight = annotation.bold ? 'bold ' : '';
  return `${style}${weight}${fontSizePx}px ${annotation.fontFamily}, sans-serif`;
}

/**
 * Greedy word-wrap matching CSS `white-space: pre-wrap; word-break: break-word`.
 * Explicit `\n` always forces a break; words are added to the current line until
 * the measured width would exceed `maxWidth`.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const result: string[] = [];
  for (const paragraph of text.split('\n')) {
    if (!paragraph) {
      result.push('');
      continue;
    }
    const words = paragraph.split(' ');
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        result.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    result.push(current);
  }
  return result;
}

/**
 * Canvas-based auto-fit: find the largest font size ≤ annotation.fontSize at
 * which all wrapped text fits inside the full annotation box.
 *
 * Intentionally uses full box dimensions (no padding subtraction) to match the
 * DOM-probe approach in AnnotationBox's `calcAutoFitFontSize`, ensuring the
 * same font size is chosen in both edit/preview and export modes.
 */
function calcCanvasAutoFitFontSize(
  ctx: CanvasRenderingContext2D,
  annotation: TextAnnotation,
): number {
  const basePx = annotation.fontSize * RENDER_SCALE;
  if (!annotation.autoFit || !annotation.text) return basePx;

  const fullWidthPx = annotation.width * RENDER_SCALE;
  const fullHeightPx = annotation.height * RENDER_SCALE;
  const minPx = 6 * RENDER_SCALE;

  let sizePx = basePx;
  while (sizePx > minPx) {
    ctx.font = buildFontString(annotation, sizePx);
    const lines = wrapTextLines(ctx, annotation.text, fullWidthPx);
    const lineHeightPx = sizePx * 1.2;
    if (lineHeightPx * lines.length <= fullHeightPx) break;
    sizePx = Math.max(minPx, sizePx - 0.5);
  }

  return sizePx;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export async function exportPdf(
  file: File,
  annotations: Annotation[],
  // pdf-lib page dimensions are used instead; kept in signature for callers
  _pageMetadata: Map<number, PageMetadata>,
): Promise<Uint8Array> {
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes);

  // Group annotations by page index
  const byPage = new Map<number, Annotation[]>();
  for (const ann of annotations) {
    const list = byPage.get(ann.pageIndex) ?? [];
    list.push(ann);
    byPage.set(ann.pageIndex, list);
  }

  for (const [pageIndex, pageAnnotations] of byPage) {
    const page = pdfDoc.getPage(pageIndex);
    const pageW = page.getWidth();   // PDF points
    const pageH = page.getHeight();  // PDF points

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pageW * RENDER_SCALE);
    canvas.height = Math.round(pageH * RENDER_SCALE);
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height); // transparent background

    for (const annotation of pageAnnotations) {
      if (annotation.kind === 'text') {
        if (!annotation.text) continue;

        const hPadPx = H_PAD_PTS * RENDER_SCALE;
        const vPadPx = V_PAD_PTS * RENDER_SCALE;
        // Inner width for rendering word-wrap (respects visible padding)
        const innerWidthPx = annotation.width * RENDER_SCALE - 2 * hPadPx;

        const fontSizePx = calcCanvasAutoFitFontSize(ctx, annotation);
        const lineHeightPx = fontSizePx * 1.2;

        ctx.font = buildFontString(annotation, fontSizePx);
        ctx.fillStyle = annotation.color;
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = annotation.align;

        const lines = wrapTextLines(ctx, annotation.text, innerWidthPx);

        // Bottom-aligned: last line's baseline sits at boxBottom - vPad - 0.3 * fontSize.
        // The 0.3 factor accounts for descent (≈0.2) + half-leading (≈0.1) that CSS
        // line-box layout adds between the glyph and the flex container edge.
        const boxBottomPx = (annotation.y + annotation.height) * RENDER_SCALE;
        const lastBaselineY = boxBottomPx - vPadPx - fontSizePx * 0.3;

        // Clip to the annotation box so partial glyphs at the top edge are
        // trimmed pixel-by-pixel, matching CSS `overflow: hidden`.
        ctx.save();
        ctx.beginPath();
        ctx.rect(
          annotation.x * RENDER_SCALE,
          annotation.y * RENDER_SCALE,
          annotation.width * RENDER_SCALE,
          annotation.height * RENDER_SCALE,
        );
        ctx.clip();

        for (let i = 0; i < lines.length; i++) {
          const lineBaselineY =
            lastBaselineY - (lines.length - 1 - i) * lineHeightPx;

          let lineX: number;
          if (annotation.align === 'left') {
            lineX = annotation.x * RENDER_SCALE + hPadPx;
          } else if (annotation.align === 'center') {
            lineX = (annotation.x + annotation.width / 2) * RENDER_SCALE;
          } else {
            lineX = (annotation.x + annotation.width) * RENDER_SCALE - hPadPx;
          }

          ctx.fillText(lines[i], lineX, lineBaselineY);

          if (annotation.underline && lines[i]) {
            const lineW = ctx.measureText(lines[i]).width;
            const underlineY = lineBaselineY + fontSizePx * 0.12;
            let x1: number;
            let x2: number;
            if (annotation.align === 'left') {
              x1 = lineX; x2 = lineX + lineW;
            } else if (annotation.align === 'center') {
              x1 = lineX - lineW / 2; x2 = lineX + lineW / 2;
            } else {
              x1 = lineX - lineW; x2 = lineX;
            }
            ctx.save();
            ctx.strokeStyle = annotation.color;
            ctx.lineWidth = Math.max(1, fontSizePx * 0.06);
            ctx.beginPath();
            ctx.moveTo(x1, underlineY);
            ctx.lineTo(x2, underlineY);
            ctx.stroke();
            ctx.restore();
          }
        }

        ctx.restore(); // end annotation clip region
      } else if (annotation.kind === 'image') {
        const { imageDataUrl } = annotation as ImageAnnotation;
        if (!imageDataUrl) continue;

        const img = await loadImage(imageDataUrl);
        ctx.drawImage(
          img,
          annotation.x * RENDER_SCALE,
          annotation.y * RENDER_SCALE,
          annotation.width * RENDER_SCALE,
          annotation.height * RENDER_SCALE,
        );
      }
    }

    // Rasterize the annotation layer to PNG bytes
    const dataUrl = canvas.toDataURL('image/png');
    const base64 = dataUrl.slice('data:image/png;base64,'.length);
    const pngBytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

    const embeddedPng = await pdfDoc.embedPng(pngBytes);
    // Overlay spans the full page; pdf-lib origin is bottom-left
    page.drawImage(embeddedPng, { x: 0, y: 0, width: pageW, height: pageH });
  }

  return pdfDoc.save();
}
