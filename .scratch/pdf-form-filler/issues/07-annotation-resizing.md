Status: closed
Type: AFK

# 07 — Annotation resizing

## What to build

A selected annotation displays 8 resize handles (corners and edge midpoints). Dragging a handle resizes the annotation. If auto-fit is ON, the font size recalculates immediately after resize. Resizing is recorded as a structural action.

## Acceptance criteria

- [ ] A selected annotation displays 8 resize handles (4 corners + 4 edge midpoints)
- [ ] Dragging a corner handle resizes the annotation in both dimensions
- [ ] Dragging an edge handle resizes the annotation in one dimension only
- [ ] The annotation maintains a minimum size (e.g. 20×20 PDF points) and cannot be resized smaller
- [ ] If auto-fit is ON, font size recalculates to fit the new dimensions immediately after resize
- [ ] If auto-fit is OFF, annotation height grows/shrinks but font size is unchanged
- [ ] Resizing is recorded as a structural action (undoable via Ctrl+Z)
- [ ] The annotation cannot be resized beyond the bounds of its page
- [ ] Updated dimensions are stored in PDF point coordinates in the AnnotationStore

## Blocked by

- `03-annotation-placement`
