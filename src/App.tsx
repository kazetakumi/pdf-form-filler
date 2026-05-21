import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { AnnotationStoreProvider, useAnnotationStore } from './store/AnnotationStore';
import { ViewStateProvider, useViewState } from './store/ViewStateContext';
import PrimaryRibbon from './components/PrimaryRibbon';
import FormattingBar from './components/FormattingBar';
import PreviewBar from './components/PreviewBar';
import PdfViewer from './components/PdfViewer';
import Sidebar from './components/Sidebar';
import { loadDocument, saveDocument, MAX_PDF_BYTES } from './store/persistence';
import { exportPdf } from './export/pdfExport';

// Inner component so it has access to the store context.
function AppInner() {
  const { state, dispatch } = useAnnotationStore();
  const { previewMode } = useViewState();
  const [pdfTooLarge, setPdfTooLarge] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleSave = useCallback(() => {
    const file = state.currentPdfFile;
    if (!file || file.size > MAX_PDF_BYTES) return;
    void saveDocument(file, state.annotations).then(() => {
      setLastSavedAt(new Date());
    });
  }, [state.currentPdfFile, state.annotations]);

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

  // On mount: restore any previously persisted document.
  useEffect(() => {
    const persisted = loadDocument();
    if (!persisted) return;

    // Decode base64 → Uint8Array → File
    const binaryString = atob(persisted.pdfBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const file = new File([bytes], persisted.pdfFileName, {
      type: 'application/pdf',
    });

    // Migrate persisted annotations — ensure widthLocked defaults to false and kind
    // defaults to 'text' for records saved before the discriminated union was introduced.
    const migratedAnnotations = persisted.annotations.map((ann: any) => ({
      widthLocked: false,
      kind: 'text' as const,
      ...ann,
    }));

    // SET_PDF resets all state, so dispatch it first, then restore annotations.
    dispatch({ type: 'SET_PDF', payload: file });
    dispatch({
      type: 'LOAD_ANNOTATIONS',
      payload: { annotations: migratedAnnotations },
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Whenever annotations or the current PDF change, persist the document.
  useEffect(() => {
    if (!state.currentPdfFile) return;

    // Update the "too large" warning banner.
    setPdfTooLarge(state.currentPdfFile.size > MAX_PDF_BYTES);

    handleSave();
  }, [state.annotations, state.currentPdfFile, handleSave]);

  // Ctrl+S / Cmd+S keyboard shortcut for manual save.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const isMod = e.ctrlKey || e.metaKey;
      if (!isMod || (e.key !== 's' && e.key !== 'S')) return;
      // Suppress when user is typing
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) return;
      if (state.editingAnnotationId !== null) return;
      e.preventDefault();
      handleSave();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave, state.editingAnnotationId]);

  const selectedTextAnnotation = (() => {
    if (!state.selectedAnnotationId) return null;
    const ann = state.annotations.find((a) => a.id === state.selectedAnnotationId);
    if (!ann || ann.kind !== 'text') return null;
    return ann;
  })();

  return (
    <div className="app">
      {previewMode ? (
        <PreviewBar onDownload={handleDownload} isExporting={isExporting} currentPdfFile={state.currentPdfFile} />
      ) : (
        <PrimaryRibbon lastSavedAt={lastSavedAt} onDownload={handleDownload} isExporting={isExporting} />
      )}
      {!previewMode && selectedTextAnnotation && (
        <FormattingBar annotation={selectedTextAnnotation} />
      )}
      {!previewMode && pdfTooLarge && (
        <div className="pdf-size-warning">
          PDF exceeds 5 MB — changes won't be saved across page refreshes.
        </div>
      )}
      <div className="main-area">
        <PdfViewer />
        {!previewMode && <Sidebar />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AnnotationStoreProvider>
      <ViewStateProvider>
        <AppInner />
      </ViewStateProvider>
    </AnnotationStoreProvider>
  );
}
