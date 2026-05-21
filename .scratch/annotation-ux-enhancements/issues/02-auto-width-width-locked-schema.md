# 02 — Auto-width + widthLocked schema

Status: closed
Type: AFK

## Parent

`.scratch/annotation-ux-enhancements/PRD.md`

## What to build

Add `widthLocked: boolean` to the `Annotation` type and wire auto-width behaviour into the annotation lifecycle.

**Schema:** `widthLocked` defaults to `false` on newly placed single-click annotations. It must be included in localStorage serialisation so the flag survives page refresh. Existing persisted annotations without the field should deserialise as `widthLocked: false`.

**Auto-width while `widthLocked === false`:** On every text change, measure the natural single-line width of the annotation's text using an offscreen probe element (same pattern as the existing `calcAutoFitFontSize` helper). Expand the annotation's width rightward to match that measurement, capped at the PDF page's right edge. When the cap is reached, text wraps and the annotation grows upward instead — keeping the bottom edge fixed (the invariant: `y + height` is constant during content-driven growth; `y` decreases and `height` increases). When text is deleted, width and height shrink back to fit the reduced content.

**`autoFit` interaction:** While `widthLocked === false`, `autoFit` is ignored — the box grows so font shrinking is never needed. Once `widthLocked === true`, `autoFit` resumes its normal role.

## Acceptance criteria

- [ ] `Annotation` type includes `widthLocked: boolean`.
- [ ] Newly placed single-click annotations have `widthLocked: false`.
- [ ] Typing into an annotation with `widthLocked === false` expands the width rightward to fit the text on one line.
- [ ] Width expansion stops at the PDF page's right edge; text wraps beyond that point.
- [ ] When text wraps, the annotation grows upward and the bottom edge does not move.
- [ ] Deleting text shrinks the annotation's width (and height if it had wrapped) back to content fit.
- [ ] `autoFit` font-shrinking does not activate while `widthLocked === false`.
- [ ] `widthLocked` is persisted to and restored from localStorage; missing field deserialises as `false`.

## Blocked by

None — can start immediately (develops in parallel with issue 01, logically follows it).
