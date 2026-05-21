import React, { useCallback } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import type { Annotation, PageMetadata } from '../store/types';
import AnnotationBox from './AnnotationBox';

interface Props {
  pageIndex: number;
  pageMeta: PageMetadata;
}

export default function Overlay({ pageIndex, pageMeta }: Props) {
  const { state, dispatch } = useAnnotationStore();
  const { previewMode } = useViewState();

  const pageAnnotations = state.annotations.filter(
    (ann): ann is Annotation => ann.pageIndex === pageIndex
  );

  // Annotations are interactive in 'select' and 'move' modes.
  // In 'textbox' or 'image' placement modes they remain click-through so PdfViewer can receive events.
  // In preview mode all pointer events are disabled.
  const interactable = state.toolMode !== 'textbox' && state.toolMode !== 'image';

  // Clicking the overlay background (not an annotation) deselects.
  // Guard with target === currentTarget so bubbled clicks from AnnotationBox
  // children don't accidentally clear the selection they just set.
  const handleOverlayClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (state.selectedAnnotationId !== null || state.editingAnnotationId !== null) {
      dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } });
      dispatch({ type: 'SET_EDITING_ANNOTATION', payload: { id: null } });
    }
  }, [state.selectedAnnotationId, state.editingAnnotationId, dispatch]);

  if (pageAnnotations.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        // Preview mode: disable all interactions.
        // Textbox mode: pass all events through to PdfViewer.
        // Otherwise: annotations absorb events individually.
        pointerEvents: previewMode || !interactable ? 'none' : 'auto',
      }}
      onClick={handleOverlayClick}
    >
      {pageAnnotations.map((ann) => (
        <AnnotationBox key={ann.id} annotation={ann} pageMeta={pageMeta} previewMode={previewMode} />
      ))}
    </div>
  );
}
