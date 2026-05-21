import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import type { Annotation, PageMetadata } from '../store/types';

// ── Constants ────────────────────────────────────────────────────────────────

const DRAG_THRESHOLD = 4; // pixels before drag is recognised
const MIN_SIZE_PTS = 20;  // minimum annotation size in PDF points
const MIN_FONT_SIZE = 6;  // minimum font size for auto-fit
const HANDLE_SIZE = 8;    // resize handle size in pixels

// ── Auto-fit helper ──────────────────────────────────────────────────────────

/**
 * Finds the largest font size (≤ maxFontSize) at which all text fits within
 * the given pixel bounds, using a hidden offscreen div for measurement.
 */
function calcAutoFitFontSize(
  text: string,
  widthPx: number,
  heightPx: number,
  fontFamily: string,
  maxFontSize: number,
  bold: boolean,
  italic: boolean,
): number {
  if (!text) return maxFontSize;

  const probe = document.createElement('div');
  probe.style.cssText = [
    'position:fixed',
    'visibility:hidden',
    'pointer-events:none',
    `width:${widthPx}px`,
    'white-space:pre-wrap',
    'word-break:break-word',
    'overflow-wrap:break-word',
    'line-height:1.2',
    `font-family:${fontFamily},sans-serif`,
    `font-weight:${bold ? 'bold' : 'normal'}`,
    `font-style:${italic ? 'italic' : 'normal'}`,
    'top:-9999px',
    'left:-9999px',
  ].join(';');
  probe.textContent = text;
  document.body.appendChild(probe);

  let size = maxFontSize;
  while (size > MIN_FONT_SIZE) {
    probe.style.fontSize = `${size}px`;
    if (probe.scrollHeight <= heightPx) break;
    size -= 0.5;
  }

  document.body.removeChild(probe);
  return Math.max(size, MIN_FONT_SIZE);
}

// ── Auto-width helpers ───────────────────────────────────────────────────────

/**
 * Measures the single-line rendered width of `text` using an offscreen probe.
 * Returns width in PDF points.
 */
function calcAutoWidth(
  text: string,
  fontFamily: string,
  fontSizePts: number,
  bold: boolean,
  italic: boolean,
  scale: number,
): number {
  if (!text) return 0;
  const probe = document.createElement('div');
  probe.style.cssText = [
    'position:fixed',
    'visibility:hidden',
    'pointer-events:none',
    'white-space:nowrap',
    'word-break:normal',
    `font-family:${fontFamily},sans-serif`,
    `font-size:${fontSizePts * scale}px`,
    `font-weight:${bold ? 'bold' : 'normal'}`,
    `font-style:${italic ? 'italic' : 'normal'}`,
    'top:-9999px',
    'left:-9999px',
    'padding:2px 4px',
    'box-sizing:border-box',
  ].join(';');
  probe.textContent = text;
  document.body.appendChild(probe);
  const w = probe.scrollWidth / scale;  // in PDF points
  document.body.removeChild(probe);
  return w;
}

/**
 * Measures the height needed for `text` to wrap within `widthPts` PDF points.
 * Returns height in PDF points.
 */
function calcWrappedHeight(
  text: string,
  fontFamily: string,
  fontSizePts: number,
  widthPts: number,
  bold: boolean,
  italic: boolean,
  scale: number,
): number {
  if (!text) return 0;
  const probe = document.createElement('div');
  probe.style.cssText = [
    'position:fixed',
    'visibility:hidden',
    'pointer-events:none',
    `width:${widthPts * scale}px`,
    'white-space:pre-wrap',
    'word-break:break-word',
    'overflow-wrap:break-word',
    `font-family:${fontFamily},sans-serif`,
    `font-size:${fontSizePts * scale}px`,
    `font-weight:${bold ? 'bold' : 'normal'}`,
    `font-style:${italic ? 'italic' : 'normal'}`,
    'line-height:1.2',
    'top:-9999px',
    'left:-9999px',
    'padding:2px 4px',
    'box-sizing:border-box',
  ].join(';');
  probe.textContent = text;
  document.body.appendChild(probe);
  const h = probe.scrollHeight / scale;  // in PDF points
  document.body.removeChild(probe);
  return h;
}

// ── Resize handle definitions ────────────────────────────────────────────────

type HandleId =
  | 'nw' | 'n' | 'ne'
  | 'w'            | 'e'
  | 'sw' | 's' | 'se';

interface HandleDef {
  id: HandleId;
  cursor: string;
  // fractional position [0..1] on the box
  posX: number;
  posY: number;
}

const HANDLES: HandleDef[] = [
  { id: 'nw', cursor: 'nw-resize', posX: 0,   posY: 0   },
  { id: 'n',  cursor: 'n-resize',  posX: 0.5, posY: 0   },
  { id: 'ne', cursor: 'ne-resize', posX: 1,   posY: 0   },
  { id: 'w',  cursor: 'w-resize',  posX: 0,   posY: 0.5 },
  { id: 'e',  cursor: 'e-resize',  posX: 1,   posY: 0.5 },
  { id: 'sw', cursor: 'sw-resize', posX: 0,   posY: 1   },
  { id: 's',  cursor: 's-resize',  posX: 0.5, posY: 1   },
  { id: 'se', cursor: 'se-resize', posX: 1,   posY: 1   },
];

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  annotation: Annotation;
  pageMeta: PageMetadata;
  previewMode?: boolean;
}

export default function AnnotationBox({ annotation, pageMeta, previewMode = false }: Props) {
  const { state, dispatch } = useAnnotationStore();
  const { scale, pdfWidth, pdfHeight } = pageMeta;

  const isSelected = state.selectedAnnotationId === annotation.id;
  const isEditing = state.editingAnnotationId === annotation.id;
  const toolMode = state.toolMode;

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── Local state for dragging / resizing ─────────────────────────────────
  const dragRef = useRef<{
    startScreenX: number;
    startScreenY: number;
    startPdfX: number;
    startPdfY: number;
    moved: boolean;
  } | null>(null);

  const resizeRef = useRef<{
    handleId: HandleId;
    startScreenX: number;
    startScreenY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Track whether we've been released without movement (click → select)
  const pointerDownWasCapture = useRef(false);

  // ── Auto-fit font size (text only) ───────────────────────────────────────
  const [effectiveFontSize, setEffectiveFontSize] = useState(
    annotation.kind === 'text' ? annotation.fontSize : 0
  );

  useEffect(() => {
    if (annotation.kind !== 'text') return;
    if (!annotation.autoFit || !annotation.text) {
      setEffectiveFontSize(annotation.fontSize);
      return;
    }
    const widthPx = annotation.width * scale;
    const heightPx = annotation.height * scale;
    const fs = calcAutoFitFontSize(
      annotation.text,
      widthPx,
      heightPx,
      annotation.fontFamily,
      annotation.fontSize * scale, // cap = base font size scaled to pixels
      annotation.bold,
      annotation.italic,
    );
    setEffectiveFontSize(fs / scale); // store back in PDF points for display reference
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annotation, scale]);

  // ── Focus textarea when editing starts (text only) ───────────────────────
  useEffect(() => {
    if (annotation.kind !== 'text') return;
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      // Place cursor at end
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing, annotation.kind]);

  // ── Arrow-key nudge ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!isSelected) return;

    function handleKeyDown(e: KeyboardEvent) {
      // Don't nudge while typing in textarea
      if (isEditing) return;
      if (
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement
      )
        return;

      const directions: Record<string, { dx: number; dy: number }> = {
        ArrowLeft:  { dx: -1, dy: 0 },
        ArrowRight: { dx: 1,  dy: 0 },
        ArrowUp:    { dx: 0,  dy: -1 },
        ArrowDown:  { dx: 0,  dy: 1 },
      };

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'DELETE_ANNOTATION', payload: { id: annotation.id } });
        dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } });
        return;
      }

      const delta = directions[e.key];
      if (!delta) return;

      e.preventDefault();

      const newX = Math.max(
        0,
        Math.min(annotation.x + delta.dx, pdfWidth - annotation.width)
      );
      const newY = Math.max(
        0,
        Math.min(annotation.y + delta.dy, pdfHeight - annotation.height)
      );

      dispatch({
        type: 'UPDATE_ANNOTATION',
        payload: { id: annotation.id, changes: { x: newX, y: newY } },
      });
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    isSelected,
    isEditing,
    annotation.id,
    annotation.x,
    annotation.y,
    annotation.width,
    annotation.height,
    pdfWidth,
    pdfHeight,
    dispatch,
  ]);

  // ── Pointer handlers for move drag ───────────────────────────────────────

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isEditing) return;
      if (toolMode !== 'move' && toolMode !== 'select') return;
      // Don't start a move drag if clicking a resize handle (handles stop propagation)

      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerDownWasCapture.current = true;

      dragRef.current = {
        startScreenX: e.clientX,
        startScreenY: e.clientY,
        startPdfX: annotation.x,
        startPdfY: annotation.y,
        moved: false,
      };
      setIsDragging(false);
    },
    [isEditing, toolMode, annotation.x, annotation.y]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current || isResizing) return;

      const dx = e.clientX - dragRef.current.startScreenX;
      const dy = e.clientY - dragRef.current.startScreenY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist >= DRAG_THRESHOLD) {
        dragRef.current.moved = true;
        setIsDragging(true);

        if (toolMode === 'move') {
          const deltaPdfX = dx / scale;
          const deltaPdfY = dy / scale;

          const newX = Math.max(
            0,
            Math.min(
              dragRef.current.startPdfX + deltaPdfX,
              pdfWidth - annotation.width
            )
          );
          const newY = Math.max(
            0,
            Math.min(
              dragRef.current.startPdfY + deltaPdfY,
              pdfHeight - annotation.height
            )
          );

          dispatch({
            type: 'UPDATE_ANNOTATION',
            payload: { id: annotation.id, changes: { x: newX, y: newY } },
          });
        }
      }
    },
    [
      isResizing,
      toolMode,
      scale,
      annotation.id,
      annotation.width,
      annotation.height,
      pdfWidth,
      pdfHeight,
      dispatch,
    ]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;

      const wasMoved = dragRef.current.moved;
      dragRef.current = null;
      setIsDragging(false);

      if (!wasMoved) {
        // It was a click — select this annotation
        e.stopPropagation();
        dispatch({
          type: 'SET_SELECTED_ANNOTATION',
          payload: { id: annotation.id },
        });
      }
    },
    [annotation.id, dispatch]
  );

  // ── Pointer handlers for resize ───────────────────────────────────────────

  const handleResizePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, handleId: HandleId) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);

      resizeRef.current = {
        handleId,
        startScreenX: e.clientX,
        startScreenY: e.clientY,
        origX: annotation.x,
        origY: annotation.y,
        origW: annotation.width,
        origH: annotation.height,
      };
      setIsResizing(true);
    },
    [annotation.x, annotation.y, annotation.width, annotation.height]
  );

  const handleResizePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!resizeRef.current) return;

      const r = resizeRef.current;
      const dxPx = e.clientX - r.startScreenX;
      const dyPx = e.clientY - r.startScreenY;
      const dxPts = dxPx / scale;
      const dyPts = dyPx / scale;

      let { origX: x, origY: y, origW: w, origH: h } = r;

      const id = r.handleId;

      if (annotation.kind === 'image') {
        // Aspect-ratio-locked resize for image annotations.
        // Determine primary axis from handle, then derive the other dimension.
        const ar = annotation.aspectRatio; // w / h

        if (id === 'nw' || id === 'w' || id === 'sw') {
          // Dragging left edge — width is the primary axis.
          const newX = Math.max(0, Math.min(x + dxPts, x + w - MIN_SIZE_PTS));
          const newW = Math.max(MIN_SIZE_PTS, w - (newX - x));
          const newH = Math.max(MIN_SIZE_PTS, newW / ar);
          // Anchor bottom-right corner
          x = newX;
          w = newW;
          y = (r.origY + r.origH) - newH;
          h = newH;
        } else if (id === 'ne' || id === 'e' || id === 'se') {
          // Dragging right edge — width is the primary axis.
          const newW = Math.max(MIN_SIZE_PTS, Math.min(w + dxPts, pdfWidth - x));
          const newH = Math.max(MIN_SIZE_PTS, newW / ar);
          w = newW;
          h = newH;
        } else if (id === 'n') {
          // Dragging top edge — height is the primary axis.
          const newY = Math.max(0, Math.min(y + dyPts, y + h - MIN_SIZE_PTS));
          const newH = Math.max(MIN_SIZE_PTS, h - (newY - y));
          const newW = Math.max(MIN_SIZE_PTS, newH * ar);
          y = newY;
          h = newH;
          w = newW;
        } else if (id === 's') {
          // Dragging bottom edge — height is the primary axis.
          const newH = Math.max(MIN_SIZE_PTS, Math.min(h + dyPts, pdfHeight - y));
          const newW = Math.max(MIN_SIZE_PTS, newH * ar);
          h = newH;
          w = newW;
        }
      } else {
        // Unconstrained resize for text annotations.

        // Adjust x/width based on horizontal handle
        if (id === 'nw' || id === 'w' || id === 'sw') {
          const newX = Math.max(0, Math.min(x + dxPts, x + w - MIN_SIZE_PTS));
          const newW = w - (newX - x);
          x = newX;
          w = Math.max(MIN_SIZE_PTS, newW);
        } else if (id === 'ne' || id === 'e' || id === 'se') {
          w = Math.max(MIN_SIZE_PTS, Math.min(w + dxPts, pdfWidth - x));
        }

        // Adjust y/height based on vertical handle
        if (id === 'nw' || id === 'n' || id === 'ne') {
          const newY = Math.max(0, Math.min(y + dyPts, y + h - MIN_SIZE_PTS));
          const newH = h - (newY - y);
          y = newY;
          h = Math.max(MIN_SIZE_PTS, newH);
        } else if (id === 'sw' || id === 's' || id === 'se') {
          h = Math.max(MIN_SIZE_PTS, Math.min(h + dyPts, pdfHeight - y));
        }
      }

      dispatch({
        type: 'UPDATE_ANNOTATION',
        payload: { id: annotation.id, changes: { x, y, width: w, height: h } },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scale, annotation.id, annotation.kind, annotation, pdfWidth, pdfHeight, dispatch]
  );

  const handleResizePointerUp = useCallback(
    (_e: React.PointerEvent<HTMLDivElement>) => {
      resizeRef.current = null;
      setIsResizing(false);
      // Lock width after any user resize gesture (text only; image has no widthLocked field)
      if (annotation.kind === 'text') {
        dispatch({
          type: 'UPDATE_ANNOTATION',
          payload: { id: annotation.id, changes: { widthLocked: true } },
        });
      }
    },
    [annotation.id, annotation.kind, dispatch]
  );

  // ── Double-click → enter edit mode (text only) ────────────────────────────
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (annotation.kind !== 'text') return;
      e.stopPropagation();
      dispatch({
        type: 'SET_SELECTED_ANNOTATION',
        payload: { id: annotation.id },
      });
      dispatch({
        type: 'SET_EDITING_ANNOTATION',
        payload: { id: annotation.id },
      });
    },
    [annotation.id, annotation.kind, dispatch]
  );

  // ── Textarea change (text only) ────────────────────────────────────────────
  const handleTextChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (annotation.kind !== 'text') return;
      const newText = e.target.value;
      if (!annotation.widthLocked) {
        // Auto-width: expand rightward to fit single-line text
        const minWidth = 20; // PDF points
        const maxWidth = pdfWidth - annotation.x;  // cap at page right edge
        const naturalWidth = Math.max(minWidth, calcAutoWidth(
          newText, annotation.fontFamily, annotation.fontSize,
          annotation.bold, annotation.italic, scale
        ));
        const newWidth = Math.min(naturalWidth, maxWidth);

        // If text hits the page edge, let it wrap and grow upward
        const bottomEdge = annotation.y + annotation.height; // invariant
        const actualNewHeight = Math.max(
          20, // minimum height
          calcWrappedHeight(
            newText, annotation.fontFamily, annotation.fontSize,
            newWidth, annotation.bold, annotation.italic, scale
          )
        );
        const newY = bottomEdge - actualNewHeight; // keep bottom edge fixed, grow upward

        dispatch({
          type: 'UPDATE_ANNOTATION',
          payload: {
            id: annotation.id,
            changes: {
              text: newText,
              width: newWidth,
              height: actualNewHeight,
              y: Math.max(0, newY), // don't go above page top
            },
          },
        });
      } else {
        dispatch({
          type: 'UPDATE_ANNOTATION',
          payload: { id: annotation.id, changes: { text: newText } },
        });
      }
    },
    [annotation, pdfWidth, scale, dispatch]
  );

  // ── Exit edit mode on Escape or blur (text only) ──────────────────────────
  const handleTextKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({
          type: 'SET_EDITING_ANNOTATION',
          payload: { id: null },
        });
      }
    },
    [dispatch]
  );

  const handleTextBlur = useCallback(() => {
    dispatch({
      type: 'SET_EDITING_ANNOTATION',
      payload: { id: null },
    });
  }, [dispatch]);

  // ── Pixel dimensions ──────────────────────────────────────────────────────
  const left = annotation.x * scale;
  const top = annotation.y * scale;
  const widthPx = annotation.width * scale;
  const heightPx = annotation.height * scale;

  // The font size to use for display (in pixels) — text only
  const displayFontSizePx = annotation.kind === 'text'
    ? (annotation.autoFit ? effectiveFontSize * scale : annotation.fontSize * scale)
    : 0;

  // ── Styles ────────────────────────────────────────────────────────────────
  const containerStyle: React.CSSProperties = previewMode
    ? {
        position: 'absolute',
        left,
        top,
        width: widthPx,
        height: heightPx,
        boxSizing: 'border-box',
        border: 'none',
        backgroundColor: 'transparent',
        cursor: 'default',
        userSelect: 'none',
      }
    : {
        position: 'absolute',
        left,
        top,
        width: widthPx,
        height: heightPx,
        boxSizing: 'border-box',
        border: isSelected ? '1.5px solid #0D9488' : '1.5px solid rgba(13,148,136,0.35)',
        backgroundColor: isSelected
          ? 'rgba(13, 148, 136, 0.06)'
          : 'rgba(13, 148, 136, 0.02)',
        cursor:
          toolMode === 'move'
            ? isDragging
              ? 'grabbing'
              : 'grab'
            : 'default',
        userSelect: 'none',
      };

  // In preview mode, render only the content — no handles, no interaction.
  if (previewMode) {
    return (
      <div
        style={containerStyle}
        data-annotation-id={annotation.id}
      >
        {annotation.kind === 'text' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              padding: '2px 4px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              fontFamily: `${annotation.fontFamily}, sans-serif`,
              fontSize: `${displayFontSizePx}px`,
              fontWeight: annotation.bold ? 'bold' : 'normal',
              fontStyle: annotation.italic ? 'italic' : 'normal',
              textDecoration: annotation.underline ? 'underline' : 'none',
              color: annotation.color,
              textAlign: annotation.align,
              lineHeight: 1.2,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              pointerEvents: 'none',
              boxSizing: 'border-box',
            }}
          >
            {annotation.text}
          </div>
        )}
        {annotation.kind === 'image' && (
          <img
            src={annotation.imageDataUrl}
            alt={annotation.sourceFileName}
            style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
            draggable={false}
          />
        )}
      </div>
    );
  }

  // Shared text styles (only used for text annotations)
  const textStyle: React.CSSProperties = annotation.kind === 'text'
    ? {
        position: 'absolute',
        inset: 0,
        padding: '2px 4px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        fontFamily: `${annotation.fontFamily}, sans-serif`,
        fontSize: `${displayFontSizePx}px`,
        fontWeight: annotation.bold ? 'bold' : 'normal',
        fontStyle: annotation.italic ? 'italic' : 'normal',
        textDecoration: annotation.underline ? 'underline' : 'none',
        color: annotation.color,
        textAlign: annotation.align,
        lineHeight: 1.2,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        overflowWrap: 'break-word',
        pointerEvents: 'none',
        boxSizing: 'border-box',
      }
    : {};

  const textareaStyle: React.CSSProperties = annotation.kind === 'text'
    ? {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'auto',
        maxHeight: '100%',
        padding: '2px 4px',
        margin: 0,
        border: 'none',
        outline: 'none',
        resize: 'none',
        background: 'transparent',
        fontFamily: `${annotation.fontFamily}, sans-serif`,
        fontSize: `${displayFontSizePx}px`,
        fontWeight: annotation.bold ? 'bold' : 'normal',
        fontStyle: annotation.italic ? 'italic' : 'normal',
        textDecoration: annotation.underline ? 'underline' : 'none',
        color: annotation.color,
        textAlign: annotation.align,
        lineHeight: 1.2,
        overflow: annotation.autoFit ? 'hidden' : 'auto',
        boxSizing: 'border-box',
      }
    : {};

  return (
    <div
      style={containerStyle}
      data-annotation-id={annotation.id}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onDoubleClick={handleDoubleClick}
    >
      {/* Image content */}
      {annotation.kind === 'image' && (
        <img
          src={annotation.imageDataUrl}
          alt={annotation.sourceFileName}
          style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block', pointerEvents: 'none' }}
          draggable={false}
        />
      )}

      {/* Text display (shown when not editing) */}
      {annotation.kind === 'text' && !isEditing && (
        <div style={textStyle}>
          {annotation.text}
        </div>
      )}

      {/* Textarea for editing (text only) */}
      {annotation.kind === 'text' && isEditing && (
        <textarea
          ref={textareaRef}
          style={textareaStyle}
          value={annotation.text}
          onChange={handleTextChange}
          onKeyDown={handleTextKeyDown}
          onBlur={handleTextBlur}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        />
      )}

      {/* Resize handles — only when selected */}
      {isSelected &&
        HANDLES.map((h) => {
          const handleStyle: React.CSSProperties = {
            position: 'absolute',
            width: HANDLE_SIZE,
            height: HANDLE_SIZE,
            background: '#0D9488',
            border: '1px solid #fff',
            borderRadius: 2,
            cursor: h.cursor,
            left: `calc(${h.posX * 100}% - ${HANDLE_SIZE / 2}px)`,
            top: `calc(${h.posY * 100}% - ${HANDLE_SIZE / 2}px)`,
            zIndex: 10,
            touchAction: 'none',
          };

          return (
            <div
              key={h.id}
              style={handleStyle}
              onPointerDown={(e) => handleResizePointerDown(e, h.id)}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
            />
          );
        })}
    </div>
  );
}
