import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import type { PageCallback } from 'react-pdf/dist/shared/types.js';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { nanoid } from 'nanoid';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import type { PageMetadata } from '../store/types';
import Overlay from './Overlay';

// Configure the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const DEFAULT_ANNOTATION_WIDTH = 150;  // PDF points
const DEFAULT_ANNOTATION_HEIGHT = 30;  // PDF points
const DRAG_THRESHOLD = 4;              // pixels before drag is recognised

interface DragState {
  pageIndex: number;
  startX: number; // PDF points
  startY: number; // PDF points
  currentX: number;
  currentY: number;
  active: boolean;
}

export default function PdfViewer() {
  const { state, dispatch } = useAnnotationStore();
  const { zoomLevel } = useViewState();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pageRefsMap = useRef<Map<number, HTMLDivElement>>(new Map());
  const mouseDownRef = useRef<{
    pageIndex: number;
    screenX: number;
    screenY: number;
    pdfX: number;
    pdfY: number;
  } | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  // Memoized Document options — prevents react-pdf re-parsing on every render
  const documentOptions = useMemo(
    () => ({ cMapUrl: 'cmaps/', cMapPacked: true }),
    []
  );

  // Set loading state whenever a new PDF file is selected
  useEffect(() => {
    if (state.currentPdfFile) {
      setIsLoading(true);
      setLoadError(null);
      setNumPages(0);
    }
  }, [state.currentPdfFile]);

  // Observe container width for fit-to-width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setContainerWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function handleDocumentLoadSuccess({ numPages: n }: { numPages: number }) {
    setNumPages(n);
    setIsLoading(false);
    setLoadError(null);
  }

  function handleDocumentLoadError(error: Error) {
    setLoadError(error.message || 'Failed to load PDF.');
    setIsLoading(false);
    setNumPages(0);
  }

  const handlePageRenderSuccess = useCallback(
    (pageIndex: number, page: PageCallback) => {
      const pdfWidth = page.originalWidth;
      const pdfHeight = page.originalHeight;
      const renderWidth = page.width;
      const renderHeight = page.height;
      const scale = renderWidth / pdfWidth;

      const meta: PageMetadata = {
        pageIndex,
        pdfWidth,
        pdfHeight,
        renderWidth,
        renderHeight,
        scale,
        offsetTop: 0, // computed on demand via getBoundingClientRect when needed
      };
      dispatch({ type: 'SET_PAGE_METADATA', payload: meta });
    },
    [dispatch]
  );

  // Screen px → PDF points conversion for a given page
  function screenToPdf(
    clientX: number,
    clientY: number,
    pageIndex: number
  ): { pdfX: number; pdfY: number } | null {
    const pageMeta = state.pageMetadata.get(pageIndex);
    const pageEl = pageRefsMap.current.get(pageIndex);
    if (!pageMeta || !pageEl) return null;

    const rect = pageEl.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    const pdfX = relX / pageMeta.scale;
    const pdfY = relY / pageMeta.scale;
    return { pdfX, pdfY };
  }

  function getPageIndexFromPoint(clientX: number, clientY: number): number | null {
    for (const [idx, el] of pageRefsMap.current) {
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return idx;
      }
    }
    return null;
  }

  function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    if (state.toolMode !== 'textbox' && state.toolMode !== 'image') return;
    e.preventDefault();

    const pageIndex = getPageIndexFromPoint(e.clientX, e.clientY);
    if (pageIndex === null) return;

    const coords = screenToPdf(e.clientX, e.clientY, pageIndex);
    if (!coords) return;

    mouseDownRef.current = {
      pageIndex,
      screenX: e.clientX,
      screenY: e.clientY,
      pdfX: coords.pdfX,
      pdfY: coords.pdfY,
    };
    setDrag(null);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if ((state.toolMode !== 'textbox' && state.toolMode !== 'image') || !mouseDownRef.current) return;

    const md = mouseDownRef.current;
    const dx = e.clientX - md.screenX;
    const dy = e.clientY - md.screenY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist >= DRAG_THRESHOLD) {
      const coords = screenToPdf(e.clientX, e.clientY, md.pageIndex);
      if (!coords) return;
      setDrag({
        pageIndex: md.pageIndex,
        startX: md.pdfX,
        startY: md.pdfY,
        currentX: coords.pdfX,
        currentY: coords.pdfY,
        active: true,
      });
    }
  }

  function handleMouseUp(e: React.MouseEvent<HTMLDivElement>) {
    if ((state.toolMode !== 'textbox' && state.toolMode !== 'image') || !mouseDownRef.current) return;

    const md = mouseDownRef.current;
    mouseDownRef.current = null;

    const dx = e.clientX - md.screenX;
    const dy = e.clientY - md.screenY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (state.toolMode === 'image') {
      // Image tool: only drag-to-place is supported; single-click does nothing.
      if (dist >= DRAG_THRESHOLD && drag?.active) {
        const x = Math.min(drag.startX, drag.currentX);
        const y = Math.min(drag.startY, drag.currentY);
        const width = Math.abs(drag.currentX - drag.startX);
        const height = Math.abs(drag.currentY - drag.startY);

        if (width > 1 && height > 1 && state.pendingImage) {
          const aspectRatio = width / height;
          dispatch({
            type: 'ADD_ANNOTATION',
            payload: {
              kind: 'image',
              id: nanoid(),
              pageIndex: drag.pageIndex,
              x,
              y,
              width,
              height,
              imageDataUrl: state.pendingImage.dataUrl,
              sourceFileName: state.pendingImage.sourceFileName,
              aspectRatio,
            },
          });
          // Deactivate the image tool after placement.
          dispatch({ type: 'SET_TOOL_MODE', payload: 'none' });
        }
      }
      setDrag(null);
      return;
    }

    // Textbox tool
    if (dist < DRAG_THRESHOLD) {
      // Single click — default size annotation; widthLocked: false so auto-width activates
      dispatch({
        type: 'ADD_ANNOTATION',
        payload: {
          kind: 'text',
          id: nanoid(),
          pageIndex: md.pageIndex,
          x: md.pdfX,
          y: md.pdfY,
          width: DEFAULT_ANNOTATION_WIDTH,
          height: DEFAULT_ANNOTATION_HEIGHT,
          text: '',
          fontFamily: 'Helvetica',
          fontSize: 12,
          bold: false,
          italic: false,
          underline: false,
          color: '#000000',
          align: 'left',
          autoFit: true,
          widthLocked: false,
        },
      });
    } else if (drag?.active) {
      // Drag — use the rect defined by start/current; widthLocked: true (user drew the bounds)
      const x = Math.min(drag.startX, drag.currentX);
      const y = Math.min(drag.startY, drag.currentY);
      const width = Math.abs(drag.currentX - drag.startX);
      const height = Math.abs(drag.currentY - drag.startY);

      if (width > 1 && height > 1) {
        dispatch({
          type: 'ADD_ANNOTATION',
          payload: {
            kind: 'text',
            id: nanoid(),
            pageIndex: drag.pageIndex,
            x,
            y,
            width,
            height,
            text: '',
            fontFamily: 'Helvetica',
            fontSize: 12,
            bold: false,
            italic: false,
            underline: false,
            color: '#000000',
            align: 'left',
            autoFit: true,
            widthLocked: true,
          },
        });
      }
    }

    setDrag(null);
  }

  function handleContainerClick(_e: React.MouseEvent<HTMLDivElement>) {
    // Deselect when clicking the PDF background (not an annotation)
    // Only run in non-placement modes; annotation pointerEvents are on in those modes
    // so clicks on annotations won't bubble here (they stop propagation in AnnotationBox).
    if (state.toolMode === 'textbox' || state.toolMode === 'image') return;
    if (state.selectedAnnotationId !== null) {
      dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } });
      dispatch({ type: 'SET_EDITING_ANNOTATION', payload: { id: null } });
    }
  }

  const isPlacementToolActive = state.toolMode === 'textbox' || state.toolMode === 'image';

  return (
    <div
      ref={containerRef}
      className={`pdf-area${!state.currentPdfFile ? ' pdf-area--empty' : ''}${isPlacementToolActive ? ' pdf-area--textbox-cursor' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleContainerClick}
    >
      {!state.currentPdfFile && (
        <div className="pdf-empty-state">
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="8" y="4" width="24" height="32" rx="2" stroke="#CBD5E1" strokeWidth="1.5"/>
            <path d="M24 4v8h8" stroke="#CBD5E1" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
            <line x1="13" y1="19" x2="28" y2="19" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="13" y1="24" x2="28" y2="24" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="13" y1="29" x2="22" y2="29" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <p className="pdf-empty-title">No PDF open</p>
          <p className="pdf-empty-hint">Click "Open PDF" in the toolbar to begin</p>
        </div>
      )}
      {isLoading && (
        <div className="pdf-status">Loading PDF…</div>
      )}
      {loadError && (
        <div className="pdf-status pdf-status--error">{loadError}</div>
      )}

      {state.currentPdfFile && <Document
        file={state.currentPdfFile}
        onLoadSuccess={handleDocumentLoadSuccess}
        onLoadError={handleDocumentLoadError}
        options={documentOptions}
      >
        {Array.from({ length: numPages }, (_, i) => {
          const pageIndex = i;
          const pageMeta = state.pageMetadata.get(pageIndex);

          return (
            <div
              key={pageIndex}
              className="pdf-page-wrapper"
              data-page-index={pageIndex}
              ref={(el) => {
                if (el) pageRefsMap.current.set(pageIndex, el);
                else pageRefsMap.current.delete(pageIndex);
              }}
            >
              <Page
                pageIndex={pageIndex}
                width={containerWidth ? containerWidth * zoomLevel : undefined}
                renderAnnotationLayer={false}
                renderTextLayer={false}
                onRenderSuccess={(page) =>
                  handlePageRenderSuccess(pageIndex, page)
                }
              />
              {pageMeta && (
                <Overlay pageIndex={pageIndex} pageMeta={pageMeta} />
              )}
              {/* Live drag preview */}
              {drag?.active && drag.pageIndex === pageIndex && pageMeta && (() => {
                const scale = pageMeta.scale;
                const x = Math.min(drag.startX, drag.currentX) * scale;
                const y = Math.min(drag.startY, drag.currentY) * scale;
                const w = Math.abs(drag.currentX - drag.startX) * scale;
                const h = Math.abs(drag.currentY - drag.startY) * scale;
                return (
                  <div
                    style={{
                      position: 'absolute',
                      left: x,
                      top: y,
                      width: w,
                      height: h,
                      border: '1.5px dashed #0D9488',
                      backgroundColor: 'rgba(13,148,136,0.07)',
                      pointerEvents: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                );
              })()}
            </div>
          );
        })}
      </Document>}
    </div>
  );
}
