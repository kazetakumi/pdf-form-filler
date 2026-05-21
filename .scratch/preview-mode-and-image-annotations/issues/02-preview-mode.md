# 02 — Preview mode

Status: closed

---

## Parent

`.scratch/preview-mode-and-image-annotations/PRD.md`

## What to build

Add a Preview mode toggle to the app. `ViewStateContext` gains a `previewMode: boolean` (default `false`) and a `togglePreviewMode()` function. A **Preview** button is added to the ribbon; it renders with the active style (`ribbon-btn--active`) when preview is on. Entering preview mode dispatches `SET_TOOL_MODE: 'none'` to clear any active tool. In preview mode the Overlay renders all annotations with `pointerEvents: 'none'` on the container, and `AnnotationBox` suppresses all interactive chrome — no selection highlight, no resize handles, no drag behaviour. Activating any tool (Text Box, Move) exits preview mode automatically.

## Acceptance criteria

- [ ] Clicking the Preview ribbon button enters preview mode; clicking it again returns to edit mode
- [ ] In preview mode, annotation handles and selection borders are not visible
- [ ] In preview mode, clicking or dragging on the PDF canvas does not create, move, or select any annotation
- [ ] Entering preview mode deactivates whichever tool was active (Text Box, Move, or none)
- [ ] Clicking the Text Box or Move ribbon button while in preview mode exits preview and activates that tool
- [ ] Text annotations render in preview mode (text is visible without the editing border)
- [ ] Preview mode resets to off when a new PDF is opened
- [ ] No TypeScript errors (`tsc --noEmit` passes)

## Blocked by

None — can start immediately
