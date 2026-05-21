import { useRef, useEffect } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import './AppHeader.css';

interface AppHeaderProps {
  lastSavedAt: Date | null;
  onDownload: () => Promise<void>;
  isExporting: boolean;
  pdfTooLarge: boolean;
}

export default function AppHeader({
  lastSavedAt,
  onDownload,
  isExporting,
  pdfTooLarge,
}: AppHeaderProps) {
  const { state, dispatch } = useAnnotationStore();
  const { previewMode, togglePreviewMode, zoomToFit } = useViewState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Undo/Redo keyboard shortcuts (moved from PrimaryRibbon)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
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

  const hasDoc = state.currentPdfFile !== null;
  const fileName = state.currentPdfFile?.name ?? null;

  return (
    <header className="app-header">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Left zone */}
      <div className="app-header__left">
        <button
          className="app-header-btn"
          onClick={handleOpenPdf}
          title="Open PDF"
        >
          📂
        </button>
        {fileName && (
          <span className="app-header__filename" title={fileName}>
            {fileName}
          </span>
        )}
        {/* PDF-too-large warning badge (inline, no layout shift) */}
        {pdfTooLarge && (
          <span
            className="app-header__warn-badge"
            title="PDF exceeds 5 MB — changes won't be saved across page refreshes."
          >
            ⚠ &gt;5 MB
          </span>
        )}
      </div>

      {/* Right zone */}
      <div className="app-header__right">
        <button
          className="app-header-btn"
          onClick={() => dispatch({ type: 'UNDO' })}
          disabled={state.undoStack.length === 0}
          title="Undo (Ctrl+Z)"
        >
          ↶
        </button>
        <button
          className="app-header-btn"
          onClick={() => dispatch({ type: 'REDO' })}
          disabled={state.redoStack.length === 0}
          title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
        >
          ↷
        </button>

        {lastSavedAt && hasDoc && (
          <span className="autosave-indicator">
            Saved {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}

        <div className="app-header__separator" />

        {previewMode && (
          <span className="app-header__preview-badge" title="Preview mode — press Escape or click Preview to exit">
            Preview
          </span>
        )}

        <button
          className={`app-header-btn${previewMode ? ' app-header-btn--active' : ''}`}
          onClick={togglePreviewMode}
          title="Preview — see how annotations will look in the exported PDF"
        >
          Preview
        </button>

        <button
          className="app-header-btn app-header-btn--primary"
          onClick={onDownload}
          disabled={!hasDoc || isExporting}
          title="Download filled PDF"
        >
          {isExporting ? 'Exporting…' : '⬇ Download'}
        </button>
      </div>
    </header>
  );
}
