# 03 — Width-lock on resize and drag-to-create

Status: closed
Type: AFK

## Parent

`.scratch/annotation-ux-enhancements/PRD.md`

## What to build

Ensure that explicit user sizing gestures permanently disable auto-width for that annotation by setting `widthLocked: true`.

**Resize handles:** When the user drags any resize handle on an annotation (any of the 8 handles: nw, n, ne, w, e, sw, s, se), `widthLocked` is set to `true` on pointer-up. After this point, auto-width no longer activates for that annotation on text changes.

**Drag-to-create:** When the user draws an annotation by clicking and dragging with the Text Box tool, the created annotation has `widthLocked: true` at the moment of creation. Auto-width never activates for drag-created annotations.

Single-click placement continues to create annotations with `widthLocked: false` (auto-width active).

## Acceptance criteria

- [ ] Dragging any resize handle and releasing sets `widthLocked: true` on that annotation.
- [ ] After a resize, subsequent typing does not change the annotation's width (auto-width is disabled).
- [ ] Height continues to grow upward on text increase and shrink on text decrease after a resize (the annotation is width-locked, not size-locked).
- [ ] `autoFit` resumes its normal role after a resize (font shrinks when `autoFit === true` and text overflows fixed bounds).
- [ ] Drag-to-create produces an annotation with `widthLocked: true` at the drawn dimensions.
- [ ] Single-click placement still produces an annotation with `widthLocked: false`.

## Blocked by

- Issue 02 (`widthLocked` schema must exist)
