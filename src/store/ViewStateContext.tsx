import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAnnotationStore } from './AnnotationStore';

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.0;
const ZOOM_STEP = 0.25;
const ZOOM_DEFAULT = 1.0;

interface ViewStateContextValue {
  zoomLevel: number;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomToFit: () => void;
  previewMode: boolean;
  togglePreviewMode: () => void;
}

const ViewStateContext = createContext<ViewStateContextValue | null>(null);

export function ViewStateProvider({ children }: { children: React.ReactNode }) {
  const [zoomLevel, setZoomLevel] = useState(ZOOM_DEFAULT);
  const [previewMode, setPreviewMode] = useState(false);
  const { state, dispatch } = useAnnotationStore();

  // Reset preview mode whenever a new PDF is loaded.
  useEffect(() => {
    setPreviewMode(false);
  }, [state.currentPdfFile]);

  // Escape exits preview mode.
  useEffect(() => {
    if (!previewMode) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setPreviewMode(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewMode]);

  function zoomIn() {
    setZoomLevel((z) => Math.min(ZOOM_MAX, Math.round((z + ZOOM_STEP) * 100) / 100));
  }

  function zoomOut() {
    setZoomLevel((z) => Math.max(ZOOM_MIN, Math.round((z - ZOOM_STEP) * 100) / 100));
  }

  function zoomToFit() {
    setZoomLevel(ZOOM_DEFAULT);
  }

  function togglePreviewMode() {
    const next = !previewMode;
    setPreviewMode(next);
    // Entering preview mode — deactivate any active tool.
    if (next) {
      dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
    }
  }

  return (
    <ViewStateContext.Provider value={{ zoomLevel, zoomIn, zoomOut, zoomToFit, previewMode, togglePreviewMode }}>
      {children}
    </ViewStateContext.Provider>
  );
}

export function useViewState(): ViewStateContextValue {
  const ctx = useContext(ViewStateContext);
  if (!ctx) throw new Error('useViewState must be used within ViewStateProvider');
  return ctx;
}
