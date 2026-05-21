Status: closed
Type: AFK

# 10 — Undo/redo for structural actions

## What to build

Ctrl+Z / Ctrl+Y (or Cmd+Z / Cmd+Y on Mac) undo and redo structural actions: placing, moving, resizing, and deleting annotations. Text input within an annotation is not tracked — the browser's native text editing undo handles that.

## Acceptance criteria

- [ ] Ctrl+Z (Cmd+Z on Mac) undoes the last structural action
- [ ] Ctrl+Y (Cmd+Y on Mac) / Ctrl+Shift+Z redoes the last undone structural action
- [ ] Structural actions tracked: place annotation, move annotation, resize annotation, delete annotation
- [ ] Text input within an annotation is NOT tracked in the undo stack
- [ ] Undo/redo buttons in the ribbon reflect the available undo/redo state (disabled when stack is empty)
- [ ] The undo stack is cleared when a new PDF is opened
- [ ] Undo/redo works correctly across multiple annotations and action types in sequence

## Blocked by

- `03-annotation-placement`
- `06-annotation-movement`
- `07-annotation-resizing`
