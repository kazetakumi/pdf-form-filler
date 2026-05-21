# PRD: Annotation UX Enhancements

Status: needs-triage

---

## Problem Statement

Annotations currently behave in ways that feel unintuitive for form-filling workflows:

- Text inside an annotation is top-aligned, so typed text appears at the top of the box and the user must guess how much vertical space they need before they start typing.
- The annotation box has a fixed size at creation time; the user must manually resize it before they know how much text will fit.
- The Sidebar panel only offers Edit and Delete — there is no quick way to enter Move mode for a specific annotation without manually switching the ribbon.
- Clicking Edit in the Sidebar activates inline typing directly on the canvas, which is easy to accidentally blur and hard to use when the annotation is small or at the edge of the PDF.

## Solution

Four coordinated changes to annotation behaviour and the Sidebar panel:

1. **Bottom-left anchor with bottom-aligned text** — the annotation's reference corner becomes its bottom-left. Text is always bottom-aligned inside the box (most recent line at the bottom, earlier lines stacking above). When content causes the box to grow, the bottom and left edges stay fixed.
2. **Auto-width** — by default a newly placed annotation expands rightward to fit the typed text (single-line), capping at the PDF page's right edge. When the cap is reached, text wraps and the box expands upward instead. Width shrinks when text is deleted.
3. **Edit modal** — clicking Edit in the Sidebar opens a centered modal overlay with a large textarea pre-filled with the annotation's text, plus Save and Cancel buttons. This replaces inline canvas activation as the Sidebar's edit path.
4. **Sidebar action set expanded** — each Sidebar entry gains a Move button alongside the existing Edit and Delete buttons.

## User Stories

1. As a form-filler, I want typed text to always sit at the bottom of the annotation, so that I can visually anchor my text to a form line without guessing how tall to make the box.
2. As a form-filler, I want a newly placed annotation to automatically widen as I type, so that I don't have to resize it before I know how much text will fit.
3. As a form-filler, I want the annotation to stop widening when it reaches the right edge of the page and wrap to a new line instead, so that text never overflows the document boundary.
4. As a form-filler, I want the annotation width to shrink when I delete text, so that the annotation always fits its content tightly.
5. As a form-filler, I want auto-width to be permanently disabled once I manually resize an annotation, so that my deliberate sizing choice is never overridden by subsequent keystrokes.
6. As a form-filler, I want a drag-to-create gesture to produce a width-locked annotation immediately, so that when I draw a box I get exactly that box.
7. As a form-filler, I want clicking Edit in the Sidebar to open a modal with a large textarea, so that I can type comfortably without worrying about accidentally blurring a small on-canvas editor.
8. As a form-filler, I want the Edit modal to be pre-filled with the annotation's current text, so that I can make targeted edits without retyping from scratch.
9. As a form-filler, I want a Save button in the Edit modal that commits my changes, so that I have an explicit confirmation step before the annotation is updated.
10. As a form-filler, I want a Cancel button in the Edit modal that discards my changes, so that accidental edits never get committed.
11. As a form-filler, I want double-clicking an annotation on the canvas to still enter inline edit mode, so that quick in-place edits remain available without opening the modal.
12. As a form-filler, I want a Move button in the Sidebar entry for each annotation, so that I can switch to Move mode for a specific annotation in one click without touching the ribbon.
13. As a form-filler, I want the Move button to scroll the PDF canvas to the annotation and activate the Move tool, so that the annotation is immediately ready to drag.
14. As a form-filler, I want the auto-fit font-shrinking behaviour to remain dormant while auto-width is active, so that the font is never unnecessarily shrunk when the box could simply grow.
15. As a form-filler, I want auto-fit to resume its normal font-shrinking role once the annotation is width-locked, so that I still have a way to fit long text into a manually sized box.
16. As a form-filler, I want only one Edit modal open at a time, so that the UI stays unambiguous about which annotation I am editing.

## Implementation Decisions

### Schema changes

- `Annotation` gains a `widthLocked: boolean` field (default `false`).
  - `false` = auto-width active; box grows rightward (then upward) with content.
  - `true` = width is fixed; only upward height growth continues (subject to `autoFit`).
- No other schema fields change. The coordinate system (`x`, `y` = top-left in PDF points from top of page) stays the same.

### Bottom-left anchor invariant

When auto-width or upward growth mutates an annotation's size, the **bottom edge must not move**:

```
bottomEdge = y + height  (constant during content-driven growth)
```

Any module that grows the annotation upward must compute: `newY = bottomEdge - newHeight`, keeping `bottomEdge` fixed. Modules that move the annotation (Move tool, arrow nudge) update `y` directly without this constraint.

### Modules to build or modify

| Module | Change |
|---|---|
| **Annotation type** | Add `widthLocked: boolean` |
| **AnnotationStore reducer** | `RESIZE_ANNOTATION` sets `widthLocked: true`; `ADD_ANNOTATION` defaults `widthLocked: false` |
| **AnnotationBox** | Bottom-align text display; auto-width measurement loop on text change; upward growth respecting the bottom-edge invariant; resize handlers set `widthLocked: true` |
| **Overlay / placement logic** | Single-click placement: `widthLocked: false`; drag-to-create: `widthLocked: true` |
| **Sidebar** | Add Move button per entry; Edit button opens Edit modal instead of dispatching `SET_EDITING_ANNOTATION` |
| **EditModal** (new component) | Centered overlay, textarea, Save, Cancel; dispatches `UPDATE_ANNOTATION` on Save |

### Auto-width measurement strategy

To measure the natural single-line width of the annotation's text, use an offscreen probe element (same approach as the existing `calcAutoFitFontSize` helper in `AnnotationBox`) — set `white-space: nowrap` and read `scrollWidth`. Cap the result at `(pdfWidth - annotation.x) * scale` to respect the page boundary. Convert back from pixels to PDF points by dividing by `scale`.

### Text alignment inside the annotation

Switch the annotation's text container from `position: absolute; inset: 0` to a flex column with `justify-content: flex-end`. This bottom-anchors all text content without changing the annotation's position or dimensions.

### autoFit interaction

While `widthLocked === false` (auto-width active), `autoFit` is ignored — the box grows to fit content so no font shrinking is needed. Once `widthLocked === true`, `autoFit` resumes its normal role: ON shrinks font to fit fixed bounds; OFF grows the annotation upward.

### Edit modal state

The modal is controlled by a local state flag (e.g. `modalAnnotationId: string | null`) in the Sidebar component — no store action needed. The modal dispatches `UPDATE_ANNOTATION` on Save and clears the flag on Save or Cancel.

### Move action in Sidebar

The Move button: selects the annotation (`SET_SELECTED_ANNOTATION`), scrolls the page element into view, and activates the Move tool (`SET_TOOL_MODE` with `'move'`). No new store action required.

## Testing Decisions

**What makes a good test here:** test observable output given inputs — does the annotation's `y`, `height`, and `widthLocked` end up at the correct values after a resize or text change? Do not test intermediate probe DOM elements or internal pixel math. Do not test React rendering internals.

**Modules worth unit-testing in isolation:**

- **Bottom-edge invariant logic** — a pure function `growUpward(annotation, newHeight)` that returns updated `{y, height}` while keeping `y + height` constant. Simple to test with numeric assertions.
- **Auto-width measurement** — the offscreen probe logic can be extracted to a pure function `measureTextWidth(text, fontOptions): number` and tested against known text/font combinations.
- **Sidebar Move action** — verify that clicking Move dispatches the correct store actions (select + set tool mode). Can use the existing pattern of dispatching against a real store in tests.

**Prior art in the codebase:** `calcAutoFitFontSize` in `AnnotationBox` is the closest existing example of offscreen DOM measurement — new measurement utilities should follow the same probe-create / measure / remove pattern.

## Out of Scope

- Vertical text alignment as a user-configurable property (e.g. top / middle / bottom toggle) — only bottom-aligned is in scope.
- Numeric position input from the Move button (exact X/Y coordinate entry).
- Editing font properties (family, size, bold, italic, colour) from within the Edit modal — the modal is text-content only.
- Undo/redo for text changes made via the Edit modal — text input is not a structural action per the existing domain model.
- Persisting modal state across page refresh.

## Further Notes

- The `widthLocked` field must be included in the `persistence.ts` serialisation so that width-locked annotations survive page refresh.
- The existing `RESIZE_ANNOTATION` store action already exists and can be enhanced to set `widthLocked: true` rather than adding a new action type.
- Double-click on canvas → inline edit mode remains unchanged. Both edit paths (modal from Sidebar, inline from canvas) coexist intentionally.
- The bottom-edge invariant does **not** apply during Move or arrow-nudge — those operations translate the whole annotation and `y + height` may freely change.
