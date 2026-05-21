import { describe, it, expect } from 'vitest';
import { reducer, initialState } from '../store/AnnotationStore';

describe('ToolMode state machine', () => {
  it('initial state has toolMode = select', () => {
    expect(initialState.toolMode).toBe('select');
  });

  it('SET_TOOL_MODE transitions to textbox', () => {
    const next = reducer(initialState, { type: 'SET_TOOL_MODE', payload: 'textbox' });
    expect(next.toolMode).toBe('textbox');
  });

  it('SET_TOOL_MODE transitions to image', () => {
    const next = reducer(initialState, { type: 'SET_TOOL_MODE', payload: 'image' });
    expect(next.toolMode).toBe('image');
  });

  it('SET_TOOL_MODE transitions to move', () => {
    const next = reducer(initialState, { type: 'SET_TOOL_MODE', payload: 'move' });
    expect(next.toolMode).toBe('move');
  });

  it('SET_PDF resets toolMode back to select', () => {
    // First move to a different tool
    const withTextbox = reducer(initialState, { type: 'SET_TOOL_MODE', payload: 'textbox' });
    expect(withTextbox.toolMode).toBe('textbox');

    // Then load a PDF — should reset toolMode to 'select'
    const fakeFile = new File(['%PDF-1.4'], 'test.pdf', { type: 'application/pdf' });
    const afterSet = reducer(withTextbox, { type: 'SET_PDF', payload: fakeFile });
    expect(afterSet.toolMode).toBe('select');
  });
});
