# 01 — ToolMode `'select'`: replace null idle state

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Add `'select'` to the `ToolMode` union type and make it the application's default idle state, replacing `'none'`. Audit every call site that reads or guards on `toolMode` and update it so that the Select tool mode gives the correct interactive behaviour: clicking an annotation selects it; clicking the PDF canvas background deselects; no annotation is created or placed. Pressing Escape from any placement tool returns to `'select'`, not `'none'`. The `'none'` value is retained in the union for migration compatibility but must never be the stable resting state the user experiences.

## Acceptance criteria

- [ ] `ToolMode` union includes `'select'`; the `initialState.toolMode` in `AnnotationStore` is `'select'`
- [ ] `Overlay`'s `interactable` guard treats `'select'` mode as interactive (annotations respond to pointer events)
- [ ] `PdfViewer`'s deselect-on-background-click handler fires correctly in `'select'` mode
- [ ] All existing `toolMode === 'none'` checks are updated; TypeScript compiles with zero type errors
- [ ] Clicking the PDF background while in `'select'` mode deselects the current annotation
- [ ] Pressing Escape while the Text Box, Image, or Move tool is active returns to `'select'`
- [ ] Toggling an active tool button a second time returns to `'select'` (not `'none'`)
- [ ] No regression in Text Box, Image, or Move tool placement behaviour

## Blocked by

None — can start immediately.
