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
const MIN_SIZE_PTS = 10;               // minimum width/height in PDF points for an image region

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
  const { zoomLevel, zoomToFit } = useViewState();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [numPages, setNumPages] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const pageRefsMap = useRef<Map<number, HTMLDivElement>>(new Map());
  const mouseDownRef = useRef<{
    pageIndex: number;
    screenX: number;
    screenY: number;
    pdfX: number;
    pdfY: number;
  } | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const pdfFileInputRef = useRef<HTMLInputElement>(null);
  const pendingImageRegionRef = useRef<{
    pageIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
    aspectRatio: number;
  } | null>(null);

  // Show the canvas hint whenever a placement tool becomes active; hide it otherwise
  useEffect(() => {
    if (state.toolMode === 'textbox' || state.toolMode === 'image') {
      setShowHint(true);
    } else {
      setShowHint(false);
    }
  }, [state.toolMode]);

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
      if (dist >= DRAG_THRESHOLD && drag?.active) {
        const x = Math.min(drag.startX, drag.currentX);
        const y = Math.min(drag.startY, drag.currentY);
        const width = Math.abs(drag.currentX - drag.startX);
        const height = Math.abs(drag.currentY - drag.startY);

        if (width >= MIN_SIZE_PTS && height >= MIN_SIZE_PTS) {
          pendingImageRegionRef.current = {
            pageIndex: drag.pageIndex,
            x,
            y,
            width,
            height,
            aspectRatio: width / height,
          };
          setDrag(null);
          imageFileInputRef.current?.click();

          // Cancel detection: when the OS picker closes without a selection, the
          // window regains focus before onChange fires. We wait 200 ms after focus
          // to let onChange run first if a file was actually chosen.
          // NOTE: This heuristic is fragile on some mobile browsers where the
          // focus event fires unreliably after file picker dismissal.
          function onWindowFocus() {
            setTimeout(() => {
              if (pendingImageRegionRef.current) {
                pendingImageRegionRef.current = null;
                dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
              }
              window.removeEventListener('focus', onWindowFocus);
            }, 200);
          }
          window.addEventListener('focus', onWindowFocus);
          return;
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
      setShowHint(false);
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
        setShowHint(false);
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

  function handlePdfFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    dispatch({ type: 'SET_PDF', payload: file });
    zoomToFit();
    e.target.value = '';
  }

  function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const region = pendingImageRegionRef.current;
    pendingImageRegionRef.current = null; // consume region regardless of outcome

    if (!file || !region) {
      dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      dispatch({
        type: 'ADD_ANNOTATION',
        payload: {
          kind: 'image',
          id: nanoid(),
          pageIndex: region.pageIndex,
          x: region.x,
          y: region.y,
          width: region.width,
          height: region.height,
          imageDataUrl: dataUrl,
          sourceFileName: file.name,
          aspectRatio: region.aspectRatio,
        },
      });
      setShowHint(false);
      dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
    };
    reader.readAsDataURL(file);

    e.target.value = '';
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
      onDragOver={(e) => {
        e.preventDefault();
        if (!state.currentPdfFile) setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (!file || file.type !== 'application/pdf') return;
        dispatch({ type: 'SET_PDF', payload: file });
        zoomToFit();
      }}
    >
      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        style={{ display: 'none' }}
        onChange={handleImageFileChange}
      />
      <input
        ref={pdfFileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={handlePdfFileChange}
      />
      {showHint && state.currentPdfFile && (
        <div className="canvas-hint" aria-hidden="true">
          {state.toolMode === 'textbox'
            ? 'Click to add text · Drag to set width'
            : 'Drag to place an image'}
        </div>
      )}
      {!state.currentPdfFile && (
        <div
          className={`drop-zone-card${isDragOver ? ' drop-zone-card--active' : ''}`}
          onClick={() => pdfFileInputRef.current?.click()}
        >
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect x="8" y="4" width="24" height="32" rx="2" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M22 4v8h8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
            <path d="M20 20v8M16 24l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p className="drop-zone-title">
            {isDragOver ? 'Drop PDF here' : 'Drag & drop a PDF here'}
          </p>
          <p className="drop-zone-hint">or click here, or use "Open PDF" in the toolbar</p>
          <ol className="drop-zone-steps">
            <li><span className="drop-zone-step-num">1</span> Open a PDF</li>
            <li><span className="drop-zone-step-num">2</span> Add annotations</li>
            <li><span className="drop-zone-step-num">3</span> Download filled PDF</li>
          </ol>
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
