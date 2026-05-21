import { useEffect, useRef, useState } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import './StatusBar.css';

export default function StatusBar() {
  const { state } = useAnnotationStore();
  const { zoomLevel, zoomIn, zoomOut, zoomToFit } = useViewState();
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const rafRef = useRef<number | null>(null);

  const hasDoc = state.currentPdfFile !== null;

  // Observe numPages by watching data-page-index elements
  useEffect(() => {
    if (!hasDoc) {
      setCurrentPage(1);
      setNumPages(0);
      return;
    }

    function updatePageCount() {
      const pages = document.querySelectorAll('[data-page-index]');
      setNumPages(pages.length);
    }

    // Poll for page count changes via MutationObserver on the document body
    const mo = new MutationObserver(updatePageCount);
    mo.observe(document.body, { childList: true, subtree: true });
    updatePageCount();

    return () => mo.disconnect();
  }, [hasDoc]);

  // Page indicator: find which page wrapper is closest to viewport centre
  useEffect(() => {
    if (!hasDoc) return;

    function findCurrentPage() {
      const pages = document.querySelectorAll<HTMLElement>('[data-page-index]');
      if (pages.length === 0) return;

      const viewportMid = window.innerHeight / 2;
      let closestIdx = 0;
      let closestDist = Infinity;

      pages.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const elMid = rect.top + rect.height / 2;
        const dist = Math.abs(elMid - viewportMid);
        if (dist < closestDist) {
          closestDist = dist;
          const idx = parseInt(el.getAttribute('data-page-index') ?? '0', 10);
          closestIdx = idx;
        }
      });

      setCurrentPage(closestIdx + 1);
    }

    function onScroll() {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        findCurrentPage();
      });
    }

    findCurrentPage();
    // Capture phase to catch scroll events from overflow containers
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', findCurrentPage, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', findCurrentPage);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hasDoc]);

  return (
    <div className="status-bar">
      {/* Left zone: page indicator */}
      <div className="status-bar__left">
        {hasDoc && numPages > 0 && (
          <span className="status-bar__page-indicator">
            Page {currentPage} / {numPages}
          </span>
        )}
      </div>

      {/* Right zone: zoom controls */}
      <div className="status-bar__right">
        {hasDoc && (
          <div className="status-bar__zoom">
            <button
              className="status-bar-btn"
              onClick={zoomOut}
              disabled={zoomLevel <= 0.5}
              title="Zoom out (−25%)"
              aria-label="Zoom out"
            >
              −
            </button>
            <span className="status-bar__zoom-level" title="Current zoom level">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              className="status-bar-btn"
              onClick={zoomIn}
              disabled={zoomLevel >= 2.0}
              title="Zoom in (+25%)"
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              className="status-bar-btn"
              onClick={zoomToFit}
              disabled={zoomLevel === 1.0}
              title="Zoom to fit width"
            >
              Fit
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
