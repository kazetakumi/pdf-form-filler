import { useState, useEffect, useRef } from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import type { Annotation } from '../store/types';

function sortAnnotations(annotations: Annotation[]): Annotation[] {
  return [...annotations].sort(
    (a, b) => a.pageIndex - b.pageIndex || a.y - b.y
  );
}

const MODAL_FONT = "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";

export default function Sidebar() {
  const { state, dispatch } = useAnnotationStore();
  const { annotations, selectedAnnotationId } = state;

  const sorted = sortAnnotations(annotations);

  const [collapsed, setCollapsed] = useState(false);
  const [editingModalId, setEditingModalId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editingModalId !== null && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [editingModalId]);

  useEffect(() => {
    if (editingModalId === null) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setEditingModalId(null);
        setEditDraft('');
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingModalId]);

  function handleSelect(id: string) {
    dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id } });
    const ann = annotations.find((a) => a.id === id);
    if (ann !== undefined) {
      const pageEl = document.querySelector(`[data-page-index="${ann.pageIndex}"]`);
      pageEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleEdit(id: string) {
    const ann = annotations.find((a) => a.id === id);
    if (ann === undefined || ann.kind !== 'text') return;
    setEditingModalId(id);
    setEditDraft(ann.text);
  }

  function handleModalSave() {
    if (editingModalId === null) return;
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: { id: editingModalId, changes: { text: editDraft } },
    });
    setEditingModalId(null);
    setEditDraft('');
  }

  function handleModalCancel() {
    setEditingModalId(null);
    setEditDraft('');
  }

  function handleMove(id: string) {
    dispatch({ type: 'SET_SELECTED_ANNOTATION', payload: { id } });
    dispatch({ type: 'SET_TOOL_MODE', payload: 'move' });
    const ann = annotations.find((a) => a.id === id);
    if (ann !== undefined) {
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

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && <span className="sidebar-header__label">Annotations</span>}
        <button
          className="sidebar-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '‹' : '›'}
        </button>
      </div>

      {!collapsed && sorted.length === 0 && (
        <div className="sidebar-empty">
          No annotations yet. Use the Text Box tool to add one.
        </div>
      )}

      {!collapsed && sorted.length > 0 && (
        <ul className="sidebar-list">
          {sorted.map((ann, index) => {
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
                className={`sidebar-item${isSelected ? ' sidebar-item--selected' : ''}`}
                onClick={() => handleSelect(ann.id)}
              >
                <div className="sidebar-item__row1">
                  <span className="sidebar-item__number">{index + 1}</span>
                  <span className="sidebar-item__page">p.{ann.pageIndex + 1}</span>
                  <span
                    className={`sidebar-item__text${displayText === null ? ' sidebar-item__text--empty' : ''}`}
                  >
                    {displayText ?? 'Empty'}
                  </span>
                </div>

                <div
                  className="sidebar-item__actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  {ann.kind !== 'image' && (
                    <button
                      className="sidebar-action-btn sidebar-action-btn--neutral"
                      title="Edit annotation"
                      onClick={() => handleEdit(ann.id)}
                    >
                      Edit
                    </button>
                  )}
                  <button
                    className="sidebar-action-btn sidebar-action-btn--accent"
                    title="Move annotation"
                    onClick={() => handleMove(ann.id)}
                  >
                    Move
                  </button>
                  <button
                    className="sidebar-action-btn sidebar-action-btn--danger"
                    title="Delete annotation"
                    onClick={() => handleDelete(ann.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editingModalId !== null && (
        <div
          onClick={handleModalCancel}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              padding: '24px',
              width: '480px',
              maxWidth: '90vw',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.12), 0 1px 4px rgba(0, 0, 0, 0.08)',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: '15px',
                fontWeight: 600,
                color: '#0F172A',
                letterSpacing: '-0.01em',
                fontFamily: MODAL_FONT,
              }}
            >
              Edit Annotation
            </h2>
            <textarea
              ref={textareaRef}
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              rows={6}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '10px 12px',
                fontSize: '13px',
                fontFamily: MODAL_FONT,
                border: '1px solid #CBD5E1',
                borderRadius: '6px',
                resize: 'vertical',
                color: '#0F172A',
                lineHeight: '1.6',
                outline: 'none',
                background: '#F8FAFC',
                transition: 'border-color 0.12s ease, background 0.12s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#0D9488';
                e.target.style.background = '#ffffff';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#CBD5E1';
                e.target.style.background = '#F8FAFC';
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={handleModalCancel}
                style={{
                  padding: '7px 16px',
                  fontSize: '13px',
                  fontFamily: MODAL_FONT,
                  fontWeight: 500,
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  background: '#F8FAFC',
                  color: '#475569',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease',
                }}
                onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.background = '#F1F5F9'; }}
                onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = '#F8FAFC'; }}
              >
                Cancel
              </button>
              <button
                onClick={handleModalSave}
                style={{
                  padding: '7px 16px',
                  fontSize: '13px',
                  fontFamily: MODAL_FONT,
                  fontWeight: 600,
                  border: '1px solid #0D9488',
                  borderRadius: '6px',
                  background: '#0D9488',
                  color: '#ffffff',
                  cursor: 'pointer',
                  transition: 'background 0.1s ease',
                }}
                onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.background = '#0F766E'; }}
                onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = '#0D9488'; }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
