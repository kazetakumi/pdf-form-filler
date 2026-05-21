# Two-tier ribbon split and auto-save indicator cleanup

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Split the monolithic `Ribbon` component into two separate components:

- **`PrimaryRibbon`** — always mounted when not in Preview mode. Contains Open PDF, the tool segment control (from issue 06), undo/redo, zoom controls, Preview toggle, and a persistent auto-save indicator pill. Layout is identical whether or not an annotation is selected.
- **`FormattingBar`** — mounted directly below `PrimaryRibbon` only when a Text annotation is selected (`selectedAnnotation !== null && selectedAnnotation.kind === 'text'`). Contains all font family, font size, bold, italic, underline, colour, alignment, and auto-fit controls.

The manual Save button and its adjacent `lastSavedAt` label are removed from the ribbon. They are replaced by a persistent auto-save indicator pill anchored to the right side of `PrimaryRibbon`. The pill renders "Saved HH:MM" when `lastSavedAt` is set and the PDF is within the size limit; it renders nothing before the first save. `handleSave` and `lastSavedAt` remain in `App.tsx` and are passed as props to `PrimaryRibbon`.

`App.tsx` changes its render from a single `{!previewMode && <Ribbon>}` block to `{previewMode ? <PreviewBar> : <PrimaryRibbon>}` followed by a conditional `{!previewMode && selectedTextAnnotation && <FormattingBar>}`. The `main-area` grid layout is unchanged.

Selecting an Image annotation (rather than a Text annotation) renders only `PrimaryRibbon` — `FormattingBar` does not mount, because image annotations have no font or style controls.

## Acceptance criteria

- [ ] The formatting controls (font, size, B/I/U, colour, alignment, auto-fit) are never visible when no annotation is selected.
- [ ] The formatting controls appear immediately below the primary ribbon when a Text annotation is selected, without any horizontal scrolling.
- [ ] Selecting an Image annotation does not show the `FormattingBar`.
- [ ] Open PDF, tool segment, undo/redo, zoom, and Preview toggle remain visible at all times during edit mode.
- [ ] The manual Save button is removed from the ribbon.
- [ ] A persistent auto-save indicator shows "Saved HH:MM" in a fixed position in `PrimaryRibbon` after the first auto-save of the session.
- [ ] Before the first auto-save of the session, the indicator is absent.
- [ ] Ctrl+S still triggers a manual save and updates the indicator timestamp.
- [ ] All existing formatting controls in the `FormattingBar` behave identically to before the split.

## Blocked by

`.scratch/ribbon-ux-redesign/issues/06-tool-segment-control.md` — the tool segment control must exist as a self-contained element in the current `Ribbon` before it can be lifted into `PrimaryRibbon`.
