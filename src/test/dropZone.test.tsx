import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';

// Mock react-pdf before importing PdfViewer so the worker URL assignment is
// handled by a stub object and no real PDF.js code runs in jsdom.
vi.mock('react-pdf', () => ({
  Document: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Page: () => null,
  pdfjs: { GlobalWorkerOptions: {} },
}));

import { AnnotationStoreProvider } from '../store/AnnotationStore';
import { ViewStateProvider } from '../store/ViewStateContext';
import PdfViewer from '../components/PdfViewer';

function renderPdfViewer() {
  return render(
    <AnnotationStoreProvider>
      <ViewStateProvider>
        <PdfViewer />
      </ViewStateProvider>
    </AnnotationStoreProvider>
  );
}

describe('Drop zone click triggers file input', () => {
  let clickSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Spy on HTMLInputElement.prototype.click before rendering
    clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    clickSpy.mockRestore();
  });

  it('clicking the drop-zone-card calls the file input click()', () => {
    const { container } = renderPdfViewer();

    // With no PDF loaded, the drop-zone-card should be visible
    const card = container.querySelector('.drop-zone-card');
    expect(card).not.toBeNull();

    fireEvent.click(card!);

    // The hidden PDF file input's click() should have been called
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
