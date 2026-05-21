import React, { useRef, useEffect, useState } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import type { TextAnnotation } from '../store/types';
import { exportPdf } from '../export/pdfExport';

const PDF_FONTS = [
  'Helvetica',
  'Helvetica-Bold',
  'Helvetica-Oblique',
  'Helvetica-BoldOblique',
  'Times-Roman',
  'Times-Bold',
  'Times-Italic',
  'Times-BoldItalic',
  'Courier',
  'Courier-Bold',
  'Courier-Oblique',
  'Courier-BoldOblique',
  'Symbol',
  'ZapfDingbats',
] as const;

interface RibbonProps {
  lastSavedAt: Date | null;
  onSave: () => void;
}

export default function Ribbon({ lastSavedAt, onSave }: RibbonProps) {
  const { state, dispatch } = useAnnotationStore();
  const { zoomLevel, zoomIn, zoomOut, zoomToFit, previewMode, togglePreviewMode } = useViewState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Derive selected annotation for formatting controls — only text annotations
  // have font/style controls, so narrow to TextAnnotation here.
  const selectedAnnotation: TextAnnotation | null = (() => {
    if (!state.selectedAnnotationId) return null;
    const ann = state.annotations.find((a) => a.id === state.selectedAnnotationId);
    if (!ann || ann.kind !== 'text') return null;
    return ann;
  })();

  // Global keyboard handler for undo/redo
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Skip when user is typing in an input, textarea, or contentEditable
      if (state.editingAnnotationId !== null) return;
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const isMod = e.ctrlKey || e.metaKey;
      if (!isMod) return;

      if (e.key === 'z' || e.key === 'Z') {
        if (e.shiftKey) {
          e.preventDefault();
          dispatch({ type: 'REDO' });
        } else {
          e.preventDefault();
          dispatch({ type: 'UNDO' });
        }
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        dispatch({ type: 'REDO' });
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, state.editingAnnotationId]);

  function handleOpenPdf() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    dispatch({ type: 'SET_PDF', payload: file });
    zoomToFit();
    e.target.value = '';
  }

  function handleTextBoxTool() {
    // Exit preview mode first (if active), then toggle the tool.
    if (previewMode) togglePreviewMode();
    const next = state.toolMode === 'textbox' ? 'none' : 'textbox';
    dispatch({ type: 'SET_TOOL_MODE', payload: next });
  }

  function handleMoveTool() {
    // Exit preview mode first (if active), then toggle the tool.
    if (previewMode) togglePreviewMode();
    const next = state.toolMode === 'move' ? 'none' : 'move';
    dispatch({ type: 'SET_TOOL_MODE', payload: next });
  }

  function handleImageTool() {
    // Exit preview mode first (if active).
    if (previewMode) togglePreviewMode();
    // If already active, deactivate.
    if (state.toolMode === 'image') {
      dispatch({ type: 'SET_TOOL_MODE', payload: 'none' });
      return;
    }
    // Open the OS file picker — the tool activates once a file is selected.
    imageFileInputRef.current?.click();
  }

  function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      dispatch({ type: 'SET_PENDING_IMAGE', payload: { dataUrl, sourceFileName: file.name } });
      dispatch({ type: 'SET_TOOL_MODE', payload: 'image' });
    };
    reader.readAsDataURL(file);

    // Reset so the same file can be picked again later.
    e.target.value = '';
  }

  function handleAutoFitToggle() {
    if (!selectedAnnotation) return;
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: {
        id: selectedAnnotation.id,
        changes: { autoFit: !selectedAnnotation.autoFit },
      },
    });
  }

  function updateAnnotation(changes: Partial<TextAnnotation>) {
    if (!selectedAnnotation) return;
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: { id: selectedAnnotation.id, changes },
    });
  }

  async function handleDownload() {
    const file = state.currentPdfFile;
    if (!file) return;
    setIsExporting(true);
    try {
      const result = await exportPdf(file, state.annotations, state.pageMetadata);
      const blob = new Blob([result.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name.replace(/\.pdf$/i, '') + '-filled.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="ribbon">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        style={{ display: 'none' }}
        onChange={handleImageFileChange}
      />
      <button className="ribbon-btn" onClick={handleOpenPdf}>
        Open PDF
      </button>
      <div className="ribbon-separator" />
      <button
        className={`ribbon-btn${state.toolMode === 'textbox' ? ' ribbon-btn--active' : ''}`}
        onClick={handleTextBoxTool}
        title="Text Box tool — click or drag to place an annotation"
        disabled={state.currentPdfFile === null}
      >
        Text Box
      </button>
      <button
        className={`ribbon-btn${state.toolMode === 'move' ? ' ribbon-btn--active' : ''}`}
        onClick={handleMoveTool}
        title="Move tool — drag annotations to reposition them"
        disabled={state.currentPdfFile === null}
      >
        Move
      </button>
      <button
        className={`ribbon-btn${state.toolMode === 'image' ? ' ribbon-btn--active' : ''}`}
        onClick={handleImageTool}
        title="Image tool — click to pick an image, then drag to place it"
        disabled={state.currentPdfFile === null}
      >
        Image
      </button>
      <button
        className={`ribbon-btn${previewMode ? ' ribbon-btn--active' : ''}`}
        onClick={togglePreviewMode}
        title="Preview — see how annotations will look in the exported PDF"
      >
        Preview
      </button>
      <div className="ribbon-separator" />
      <button
        className="ribbon-btn"
        onClick={() => dispatch({ type: 'UNDO' })}
        disabled={state.undoStack.length === 0}
        title="Undo (Ctrl+Z)"
      >
        Undo
      </button>
      <button
        className="ribbon-btn"
        onClick={() => dispatch({ type: 'REDO' })}
        disabled={state.redoStack.length === 0}
        title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
      >
        Redo
      </button>
      <div className="ribbon-separator" />
      <button
        className="ribbon-btn"
        onClick={onSave}
        disabled={state.currentPdfFile === null}
        title="Save (Ctrl+S)"
      >
        Save
      </button>
      {lastSavedAt && state.currentPdfFile && (
        <span style={{ fontSize: 12, color: '#6B7280', paddingLeft: 4 }}>
          Saved {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
      <button
        className="ribbon-btn"
        onClick={handleDownload}
        disabled={state.currentPdfFile === null || isExporting}
        title="Download filled PDF"
      >
        {isExporting ? 'Exporting…' : 'Download'}
      </button>
      {state.currentPdfFile && (
        <>
          <div className="ribbon-separator" />
          <button
            className="ribbon-btn"
            onClick={zoomOut}
            disabled={zoomLevel <= 0.5}
            title="Zoom out (−25%)"
          >
            −
          </button>
          <span
            style={{ fontSize: 13, minWidth: 38, textAlign: 'center', color: '#374151' }}
            title="Current zoom level"
          >
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            className="ribbon-btn"
            onClick={zoomIn}
            disabled={zoomLevel >= 2.0}
            title="Zoom in (+25%)"
          >
            +
          </button>
          <button
            className="ribbon-btn"
            onClick={zoomToFit}
            disabled={zoomLevel === 1.0}
            title="Zoom to fit width"
          >
            Fit
          </button>
        </>
      )}
      {selectedAnnotation && (
        <>
          <div className="ribbon-separator" />
          {/* Font family */}
          <select
            value={selectedAnnotation.fontFamily}
            onChange={(e) => updateAnnotation({ fontFamily: e.target.value })}
            title="Font family"
            style={{ fontSize: 13 }}
          >
            {PDF_FONTS.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>
          {/* Font size */}
          <input
            type="number"
            min={4}
            max={144}
            value={selectedAnnotation.fontSize}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val >= 4 && val <= 144) updateAnnotation({ fontSize: val });
            }}
            title="Font size"
            style={{ width: 54, fontSize: 13 }}
          />
          <div className="ribbon-separator" />
          {/* Bold */}
          <button
            className={`ribbon-btn${selectedAnnotation.bold ? ' ribbon-btn--active' : ''}`}
            onClick={() => updateAnnotation({ bold: !selectedAnnotation.bold })}
            title="Bold"
            style={{ fontWeight: 'bold' }}
          >
            B
          </button>
          {/* Italic */}
          <button
            className={`ribbon-btn${selectedAnnotation.italic ? ' ribbon-btn--active' : ''}`}
            onClick={() => updateAnnotation({ italic: !selectedAnnotation.italic })}
            title="Italic"
            style={{ fontStyle: 'italic' }}
          >
            I
          </button>
          {/* Underline */}
          <button
            className={`ribbon-btn${selectedAnnotation.underline ? ' ribbon-btn--active' : ''}`}
            onClick={() => updateAnnotation({ underline: !selectedAnnotation.underline })}
            title="Underline"
            style={{ textDecoration: 'underline' }}
          >
            U
          </button>
          <div className="ribbon-separator" />
          {/* Color */}
          <input
            type="color"
            value={selectedAnnotation.color}
            onChange={(e) => updateAnnotation({ color: e.target.value })}
            title="Text color"
            style={{ width: 32, height: 28, padding: 2, cursor: 'pointer' }}
          />
          <div className="ribbon-separator" />
          {/* Alignment */}
          {(['left', 'center', 'right'] as const).map((align) => (
            <button
              key={align}
              className={`ribbon-btn${selectedAnnotation.align === align ? ' ribbon-btn--active' : ''}`}
              onClick={() => updateAnnotation({ align })}
              title={`Align ${align}`}
            >
              {align.charAt(0).toUpperCase() + align.slice(1)}
            </button>
          ))}
          <div className="ribbon-separator" />
          {/* Auto-fit */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 13,
              color: '#374151',
              cursor: 'pointer',
              userSelect: 'none',
            }}
            title="Auto-fit: shrinks font to keep text within fixed bounds"
          >
            <input
              type="checkbox"
              checked={selectedAnnotation.autoFit}
              onChange={handleAutoFitToggle}
              style={{ cursor: 'pointer' }}
            />
            Auto-fit
          </label>
        </>
      )}
    </div>
  );
}
