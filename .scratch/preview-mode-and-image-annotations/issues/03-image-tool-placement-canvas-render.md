# 03 — Image tool: placement and canvas render

Status: closed

---

## Parent

`.scratch/preview-mode-and-image-annotations/PRD.md`

## What to build

End-to-end image annotation placement and canvas display. An **Image** ribbon button (with a hidden `<input type="file" accept="image/png,image/jpeg">`) activates the Image tool. Clicking it opens the OS file picker; after the user selects a PNG or JPEG file, the tool becomes active (`toolMode === 'image'`) and the cursor changes to crosshair on the PDF canvas. The user then drags a rectangle to place the image — single-click without drag does nothing. On mouse-up, an image annotation is created in the store with `kind: 'image'`, the base64 data URL, source filename, aspect ratio (width ÷ height of the drawn rectangle), and the drawn bounds. The tool deactivates after placement, returning to `'none'`.

`AnnotationBox` renders a `<img src={imageDataUrl}>` element (with `object-fit: fill`) sized and positioned to the annotation bounds for `kind: 'image'` annotations. Resize handles on image annotations recompute the unconstrained dimension from the stored `aspectRatio` on each drag so the image is never distorted. Image annotations participate in the existing undo/redo stack (placement and deletion are structural actions). The Move tool repositions image annotations identically to text annotations. The Image tool button is disabled when no PDF is loaded and is mutually exclusive with Text Box and Move.

## Acceptance criteria

- [ ] Clicking the Image ribbon button opens a file picker filtered to PNG and JPEG
- [ ] After selecting a file, the canvas cursor changes to crosshair
- [ ] Dragging a rectangle on the PDF canvas creates an image annotation visible on the canvas at the drawn position
- [ ] Clicking without dragging does not create an annotation
- [ ] The image annotation renders the selected image scaled to fill its bounding rectangle
- [ ] The Image tool deactivates (returns to `'none'`) immediately after a successful placement
- [ ] Dragging a resize handle on an image annotation preserves the original aspect ratio
- [ ] The Move tool moves image annotations via drag and arrow keys, identical to text annotations
- [ ] Placing an image annotation is undoable (Ctrl+Z removes it); deleting is also undoable
- [ ] The Image tool button is disabled when no PDF is loaded
- [ ] Only one of Text Box / Image / Move is active at any time
- [ ] No TypeScript errors (`tsc --noEmit` passes)

## Blocked by

- `01-annotation-type-refactor.md`
