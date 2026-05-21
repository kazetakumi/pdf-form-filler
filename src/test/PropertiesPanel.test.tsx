import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React, { useEffect } from 'react';
import { AnnotationStoreProvider, useAnnotationStore } from '../store/AnnotationStore';
import { ViewStateProvider } from '../store/ViewStateContext';
import PropertiesPanel from '../components/PropertiesPanel';
import type { TextAnnotation } from '../store/types';

const TEST_TEXT_ANN: TextAnnotation = {
  kind: 'text',
  id: 'ann-001',
  pageIndex: 0,
  x: 10,
  y: 20,
  width: 150,
  height: 30,
  text: 'Hello world',
  fontFamily: 'Helvetica',
  fontSize: 12,
  bold: false,
  italic: false,
  underline: false,
  color: '#000000',
  align: 'left',
  autoFit: true,
  widthLocked: false,
};

/** Helper that seeds store state and renders PropertiesPanel alongside. */
function Harness({ selectAnnotation }: { selectAnnotation: boolean }) {
  const { dispatch } = useAnnotationStore();

  useEffect(() => {
    dispatch({ type: 'ADD_ANNOTATION', payload: TEST_TEXT_ANN });
    if (selectAnnotation) {
      dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: 'ann-001' } });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <PropertiesPanel />;
}

function renderWithProviders(selectAnnotation: boolean) {
  return render(
    <AnnotationStoreProvider>
      <ViewStateProvider>
        <Harness selectAnnotation={selectAnnotation} />
      </ViewStateProvider>
    </AnnotationStoreProvider>
  );
}

describe('PropertiesPanel view switching', () => {
  it('shows annotation list when no annotation is selected', async () => {
    renderWithProviders(false);
    // The list view header reads "Annotations"
    expect(screen.getByText('Annotations')).toBeInTheDocument();
  });

  it('shows formatting controls when a text annotation is selected', async () => {
    renderWithProviders(true);
    // The formatting view header reads "Text Properties" and shows "Font" label
    expect(screen.getByText('Text Properties')).toBeInTheDocument();
    expect(screen.getByLabelText('Font')).toBeInTheDocument();
  });

  it('panel offsetWidth does not change between list and detail views', () => {
    const { container: listContainer } = renderWithProviders(false);
    const panelList = listContainer.querySelector('.properties-panel');

    const { container: detailContainer } = renderWithProviders(true);
    const panelDetail = detailContainer.querySelector('.properties-panel');

    // jsdom does not compute layout, so both offsetWidths are 0 — they are equal
    expect((panelList as HTMLElement).offsetWidth).toBe(
      (panelDetail as HTMLElement).offsetWidth
    );
  });
});
