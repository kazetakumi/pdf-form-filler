import { useAnnotationStore } from '../store/AnnotationStore';
import { useViewState } from '../store/ViewStateContext';
import type { TextAnnotation } from '../store/types';
import { composePdfFontName, decomposePdfFontName } from '../utils/fontUtils';
import './PropertiesPanel.css';

// ── Alignment SVG icons ───────────────────────────────────────────────────────

function AlignLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="2"  width="12" height="2" rx="1" fill="currentColor"/>
      <rect x="1" y="6"  width="8"  height="2" rx="1" fill="currentColor"/>
      <rect x="1" y="10" width="10" height="2" rx="1" fill="currentColor"/>
    </svg>
  );
}

function AlignCenterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="2"  width="12" height="2" rx="1" fill="currentColor"/>
      <rect x="3" y="6"  width="8"  height="2" rx="1" fill="currentColor"/>
      <rect x="2" y="10" width="10" height="2" rx="1" fill="currentColor"/>
    </svg>
  );
}

function AlignRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="2"  width="12" height="2" rx="1" fill="currentColor"/>
      <rect x="5" y="6"  width="8"  height="2" rx="1" fill="currentColor"/>
      <rect x="3" y="10" width="10" height="2" rx="1" fill="currentColor"/>
    </svg>
  );
}

// ── Annotation sort helper ────────────────────────────────────────────────────

function sortedIndices(
  annotations: import('../store/types').Annotation[],
): number[] {
  return annotations
    .map((_, i) => i)
    .sort(
      (a, b) =>
        annotations[a].pageIndex - annotations[b].pageIndex ||
        annotations[a].y - annotations[b].y,
    );
}

// ── PropertiesPanel ───────────────────────────────────────────────────────────

export default function PropertiesPanel() {
  const { state, dispatch } = useAnnotationStore();
  const { previewMode } = useViewState();
  const { annotations, selectedAnnotationId } = state;

  const selectedAnn = selectedAnnotationId
    ? annotations.find((a) => a.id === selectedAnnotationId) ?? null
    : null;

  // ── Annotation list helpers ─────────────────────────────────────────────

  function handleSelect(id: string) {
    dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id } });
    const ann = annotations.find((a) => a.id === id);
    if (ann) {
      const pageEl = document.querySelector(`[data-page-index="${ann.pageIndex}"]`);
      pageEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleDelete(id: string) {
    dispatch({ type: 'DELETE_ANNOTATION', payload: { id } });
    if (state.selectedAnnotationId === id) {
      dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } });
    }
    if (state.editingAnnotationId === id) {
      dispatch({ type: 'SET_EDITING_ANNOTATION', payload: { id: null } });
    }
  }

  // ── Text formatting helpers ─────────────────────────────────────────────

  function updateText(changes: Partial<TextAnnotation>) {
    if (!selectedAnn || selectedAnn.kind !== 'text') return;
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: { id: selectedAnn.id, changes },
    });
  }

  function handleFamilyChange(newFamily: string) {
    if (!selectedAnn || selectedAnn.kind !== 'text') return;
    const { bold, italic } = decomposePdfFontName(selectedAnn.fontFamily);
    const newFontFamily = composePdfFontName(newFamily, bold, italic);
    updateText({ fontFamily: newFontFamily });
  }

  function handleBoldToggle() {
    if (!selectedAnn || selectedAnn.kind !== 'text') return;
    const { family, bold, italic } = decomposePdfFontName(selectedAnn.fontFamily);
    const newBold = !bold;
    const newFontFamily = composePdfFontName(family, newBold, italic);
    updateText({ fontFamily: newFontFamily, bold: newBold });
  }

  function handleItalicToggle() {
    if (!selectedAnn || selectedAnn.kind !== 'text') return;
    const { family, bold, italic } = decomposePdfFontName(selectedAnn.fontFamily);
    const newItalic = !italic;
    const newFontFamily = composePdfFontName(family, bold, newItalic);
    updateText({ fontFamily: newFontFamily, italic: newItalic });
  }

  // ── Render ──────────────────────────────────────────────────────────────

  const sortedIdxs = sortedIndices(annotations);

  // ── Formatting view (text annotation selected) ──────────────────────────
  // In preview mode, always fall through to the read-only list view below.
  if (!previewMode && selectedAnn && selectedAnn.kind === 'text') {
    const textAnn = selectedAnn;
    const { family, bold, italic } = decomposePdfFontName(textAnn.fontFamily);

    return (
      <aside className="properties-panel">
        <div className="properties-panel__header">
          <span className="properties-panel__title">Text Properties</span>
          <button
            className="properties-panel__back-btn"
            onClick={() =>
              dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } })
            }
            title="Back to list"
          >
            ← List
          </button>
        </div>

        <div className="properties-panel__body">
          {/* Font family */}
          <div className="prop-row">
            <label className="prop-label" htmlFor="pp-font-family">Font</label>
            <select
              id="pp-font-family"
              className="prop-select"
              value={family}
              onChange={(e) => handleFamilyChange(e.target.value)}
            >
              <option value="Helvetica">Helvetica</option>
              <option value="Times">Times</option>
              <option value="Courier">Courier</option>
            </select>
          </div>

          {/* Font size */}
          <div className="prop-row">
            <label className="prop-label" htmlFor="pp-font-size">Size</label>
            <input
              id="pp-font-size"
              className="prop-number"
              type="number"
              min={4}
              max={144}
              value={textAnn.fontSize}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (val >= 4 && val <= 144) updateText({ fontSize: val });
              }}
            />
          </div>

          {/* Style toggles: Bold / Italic / Underline */}
          <div className="prop-row">
            <span className="prop-label">Style</span>
            <div className="prop-toggle-group">
              <button
                className={`prop-toggle-btn${bold ? ' prop-toggle-btn--active' : ''}`}
                onClick={handleBoldToggle}
                title="Bold"
                style={{ fontWeight: 'bold' }}
              >
                B
              </button>
              <button
                className={`prop-toggle-btn${italic ? ' prop-toggle-btn--active' : ''}`}
                onClick={handleItalicToggle}
                title="Italic"
                style={{ fontStyle: 'italic' }}
              >
                I
              </button>
              <button
                className={`prop-toggle-btn${textAnn.underline ? ' prop-toggle-btn--active' : ''}`}
                onClick={() => updateText({ underline: !textAnn.underline })}
                title="Underline"
                style={{ textDecoration: 'underline' }}
              >
                U
              </button>
            </div>
          </div>

          {/* Colour */}
          <div className="prop-row">
            <label className="prop-label" htmlFor="pp-color">Colour</label>
            <input
              id="pp-color"
              type="color"
              className="prop-color"
              value={textAnn.color}
              onChange={(e) => updateText({ color: e.target.value })}
              title="Text colour"
            />
          </div>

          {/* Alignment */}
          <div className="prop-row">
            <span className="prop-label">Align</span>
            <div className="prop-toggle-group">
              <button
                className={`prop-toggle-btn${textAnn.align === 'left' ? ' prop-toggle-btn--active' : ''}`}
                onClick={() => updateText({ align: 'left' })}
                title="Align left"
                aria-pressed={textAnn.align === 'left'}
              >
                <AlignLeftIcon />
              </button>
              <button
                className={`prop-toggle-btn${textAnn.align === 'center' ? ' prop-toggle-btn--active' : ''}`}
                onClick={() => updateText({ align: 'center' })}
                title="Align centre"
                aria-pressed={textAnn.align === 'center'}
              >
                <AlignCenterIcon />
              </button>
              <button
                className={`prop-toggle-btn${textAnn.align === 'right' ? ' prop-toggle-btn--active' : ''}`}
                onClick={() => updateText({ align: 'right' })}
                title="Align right"
                aria-pressed={textAnn.align === 'right'}
              >
                <AlignRightIcon />
              </button>
            </div>
          </div>

          {/* Auto-fit */}
          <div className="prop-row">
            <label
              className="prop-label prop-label--clickable"
              htmlFor="pp-autofit"
              title="Auto-fit: shrinks font to keep text within fixed bounds"
            >
              Auto-fit
            </label>
            <input
              id="pp-autofit"
              type="checkbox"
              className="prop-checkbox"
              checked={textAnn.autoFit}
              onChange={() => updateText({ autoFit: !textAnn.autoFit })}
            />
          </div>

          <div className="prop-separator" />

          {/* Delete */}
          <button
            className="prop-danger-btn"
            onClick={() => handleDelete(textAnn.id)}
            title="Delete annotation"
          >
            Delete annotation
          </button>
        </div>
      </aside>
    );
  }

  // ── Image view (image annotation selected) ──────────────────────────────
  // In preview mode, always fall through to the read-only list view below.
  if (!previewMode && selectedAnn && selectedAnn.kind === 'image') {
    return (
      <aside className="properties-panel">
        <div className="properties-panel__header">
          <span className="properties-panel__title">Image Properties</span>
          <button
            className="properties-panel__back-btn"
            onClick={() =>
              dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id: null } })
            }
            title="Back to list"
          >
            ← List
          </button>
        </div>

        <div className="properties-panel__body">
          <div className="prop-row">
            <span className="prop-label">Source</span>
            <span
              className="prop-value-text"
              title={selectedAnn.sourceFileName}
            >
              {selectedAnn.sourceFileName}
            </span>
          </div>

          <div className="prop-separator" />

          <button
            className="prop-danger-btn"
            onClick={() => handleDelete(selectedAnn.id)}
            title="Delete annotation"
          >
            Delete annotation
          </button>
        </div>
      </aside>
    );
  }

  // ── List view (no annotation selected, or preview mode) ─────────────────
  return (
    <aside className="properties-panel">
      <div className="properties-panel__header">
        <span className="properties-panel__title">Annotations</span>
      </div>

      {annotations.length === 0 ? (
        <div className="properties-panel__empty">
          No annotations yet.{'\n'}Use the Text Box tool to add one.
        </div>
      ) : (
        <ul className="properties-panel__list">
          {sortedIdxs.map((origIdx, sortedPos) => {
            const ann = annotations[origIdx];
            const listNumber = sortedPos + 1;
            const isSelected = ann.id === selectedAnnotationId;

            const rawPreview =
              ann.kind === 'image'
                ? `[IMG] ${ann.sourceFileName}`
                : ann.text;
            const preview = rawPreview.trim();
            const displayText =
              preview.length === 0
                ? null
                : preview.slice(0, 22) + (preview.length > 22 ? '…' : '');

            return (
              <li
                key={ann.id}
                className={`pp-item${isSelected ? ' pp-item--selected' : ''}`}
                onClick={() => handleSelect(ann.id)}
              >
                <div className="pp-item__row1">
                  <span className="pp-item__number">{listNumber}</span>
                  <span className="pp-item__page">p.{ann.pageIndex + 1}</span>
                  <span
                    className={`pp-item__text${displayText === null ? ' pp-item__text--empty' : ''}`}
                  >
                    {displayText ?? 'Empty'}
                  </span>
                </div>

                {!previewMode && (
                  <div
                    className="pp-item__actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="pp-item__delete-btn"
                      title="Delete annotation"
                      onClick={() => handleDelete(ann.id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
