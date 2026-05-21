Status: closed
Type: AFK

# 06 — Annotation movement (Move tool)

## What to build

A user can reposition a selected annotation using the Move tool. The Move tool is activated from the ribbon. Once active, the user can drag the annotation to a new position or use arrow keys to nudge it incrementally. Movement is tracked as a structural action in the undo/redo stack.

## Acceptance criteria

- [ ] Ribbon contains a "Move" tool button; clicking it activates movement mode
- [ ] With the Move tool active and an annotation selected, dragging the annotation repositions it
- [ ] With an annotation selected, arrow keys nudge it by a small fixed increment (e.g. 1 PDF point per keypress)
- [ ] The annotation's updated position is stored in PDF point coordinates
- [ ] Moving an annotation is recorded as a structural action (undoable via Ctrl+Z)
- [ ] The annotation cannot be dragged outside the bounds of its page
- [ ] The Move tool and Text Box tool are mutually exclusive — activating one deactivates the other

## Blocked by

- `03-annotation-placement`
