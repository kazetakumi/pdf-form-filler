import { useEffect } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import type { ToolMode } from '../store/types';
import './VerticalToolbar.css';

interface ToolDef {
  mode: ToolMode;
  label: string;
  icon: string;
  shortcut: string;
}

const TOOLS: ToolDef[] = [
  { mode: 'select',  label: 'Select',   icon: '↖',  shortcut: 'V' },
  { mode: 'textbox', label: 'Text Box', icon: 'T',   shortcut: 'T' },
  { mode: 'image',   label: 'Image',    icon: '▣',   shortcut: 'I' },
  { mode: 'move',    label: 'Move',     icon: '✥',   shortcut: 'M' },
];

export default function VerticalToolbar() {
  const { state, dispatch } = useAnnotationStore();
  const { previewMode, togglePreviewMode } = useViewState();

  const hasDoc = state.currentPdfFile !== null;

  // Tool keyboard shortcuts: V/Escape → Select, T → Text Box, I → Image, M → Move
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

      // Escape returns any active placement/move tool back to select mode
      if (e.key === 'Escape') {
        if (state.toolMode !== 'select') {
          e.preventDefault();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
        }
        return;
      }

      // Don't handle shortcuts with modifier keys (let undo/redo handler pick those up)
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      switch (e.key) {
        case 'v':
        case 'V':
          e.preventDefault();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'select' });
          break;
        case 't':
        case 'T':
          e.preventDefault();
          if (previewMode) togglePreviewMode();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'textbox' });
          break;
        case 'i':
        case 'I':
          e.preventDefault();
          if (previewMode) togglePreviewMode();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'image' });
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          if (previewMode) togglePreviewMode();
          dispatch({ type: 'SET_TOOL_MODE', payload: 'move' });
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, state.editingAnnotationId, state.toolMode, previewMode, togglePreviewMode]);

  function handleToolClick(mode: ToolMode) {
    if (previewMode && mode !== 'select') togglePreviewMode();
    dispatch({ type: 'SET_TOOL_MODE', payload: mode });
  }

  return (
    <nav className="vertical-toolbar" aria-label="Tool palette">
      {TOOLS.map(({ mode, label, icon, shortcut }) => {
        const isActive = state.toolMode === mode && !previewMode;
        return (
          <button
            key={mode}
            className={`vtoolbar-btn${isActive ? ' vtoolbar-btn--active' : ''}${previewMode ? ' vtoolbar-btn--preview-dim' : ''}`}
            onClick={() => handleToolClick(mode)}
            disabled={!hasDoc}
            title={`${label} (${shortcut})`}
            aria-pressed={isActive}
            aria-label={`${label} — shortcut: ${shortcut}`}
          >
            <span className="vtoolbar-btn__icon">{icon}</span>
          </button>
        );
      })}
    </nav>
  );
}
