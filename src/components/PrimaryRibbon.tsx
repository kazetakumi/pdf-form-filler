import React, { useRef, useEffect } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';

interface PrimaryRibbonProps {
  lastSavedAt: Date | null;
  onDownload: () => Promise<void>;
  isExporting: boolean;
}

export default function PrimaryRibbon({ lastSavedAt, onDownload, isExporting }: PrimaryRibbonProps) {
  const { state, dispatch } = useAnnotationStore();
  const { zoomLevel, zoomIn, zoomOut, zoomToFit, previewMode, togglePreviewMode } = useViewState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Global keyboard handler for undo/redo and Escape (return to select mode)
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

      // Escape returns any active placement/move tool back to select mode
      if (e.key === 'Escape') {
        if (state.toolMode !== 'select') {
          e.preventDefault();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
        }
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
  }, [dispatch, state.editingAnnotationId, state.toolMode]);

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
    const next = state.toolMode === 'textbox' ? 'select' : 'textbox';
    dispatch({ type: 'SET_TOOL_MODE', payload: next });
  }

  function handleMoveTool() {
    // Exit preview mode first (if active), then toggle the tool.
    if (previewMode) togglePreviewMode();
    const next = state.toolMode === 'move' ? 'select' : 'move';
    dispatch({ type: 'SET_TOOL_MODE', payload: next });
  }

  function handleImageTool() {
    if (previewMode) togglePreviewMode();
    // Toggle: if already active, deactivate. Otherwise activate (picker opens after region is drawn).
    const next = state.toolMode === 'image' ? 'select' : 'image';
    dispatch({ type: 'SET_TOOL_MODE', payload: next });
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
      <button className="ribbon-btn" onClick={handleOpenPdf}>
        Open PDF
      </button>
      <div className="ribbon-separator" />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <div className="tool-segment-group">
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
            title="Image tool — drag to draw a region, then pick an image file"
            disabled={state.currentPdfFile === null}
          >
            Image
          </button>
        </div>
        {(() => {
          const labels: Partial<Record<typeof state.toolMode, string>> = {
            textbox: 'Text Box',
            move: 'Move',
            image: 'Image',
          };
          const label = labels[state.toolMode];
          return label ? (
            <span className="tool-segment-label">{label}</span>
          ) : null;
        })()}
      </div>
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
        onClick={onDownload}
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
      <div style={{ flex: 1 }} />
      {lastSavedAt && state.currentPdfFile && (
        <span className="autosave-indicator">
          Saved {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      )}
    </div>
  );
}
