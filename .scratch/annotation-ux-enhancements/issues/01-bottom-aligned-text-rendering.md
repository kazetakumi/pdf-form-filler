# 01 — Bottom-aligned text rendering

Status: closed
Type: AFK

## Parent

`.scratch/annotation-ux-enhancements/PRD.md`

## What to build

Change the text display container inside every annotation so that text is bottom-anchored: the most recently typed line always sits at the bottom of the annotation box, with earlier lines stacking above it.

This is a pure layout change — no coordinate or data model changes are required. The annotation's position, dimensions, and all other properties remain unchanged.

## Acceptance criteria

- [ ] When an annotation contains a single line of text, that line appears at the bottom of the annotation box.
- [ ] When an annotation contains multiple lines, the last line sits at the bottom and earlier lines stack upward.
- [ ] The change applies to both the read-only text display and the inline editing textarea.
- [ ] Existing annotations loaded from localStorage render with bottom-aligned text without any migration step.
- [ ] No regression in resize handles, selection highlight, or border rendering.

## Blocked by

None — can start immediately.
