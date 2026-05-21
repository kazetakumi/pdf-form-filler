# Drop-zone empty state with onboarding guide

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Replace the minimal "No PDF open" placeholder in `PdfViewer` with a visually distinct drop-zone card that accepts drag-and-drop PDF files and shows a brief three-step onboarding guide. When no PDF is loaded, the card occupies the centre of the PDF area, communicates drag-and-drop affordance, and summarises the core workflow in three numbered steps: open a PDF, add annotations, download. The existing "Open PDF" button in the ribbon remains the primary alternative entry point and is unchanged.

The drop-zone listens for `dragover` and `drop` events on the PDF area container. On `drop`, it reads the first dropped file, validates it is `application/pdf`, and dispatches `SET_PDF`. Dropping a non-PDF file is silently ignored.

## Acceptance criteria

- [ ] When no PDF is loaded, the PDF area shows a centred card with a drag-and-drop affordance and three numbered onboarding steps.
- [ ] Dragging a PDF file over the empty area produces a visible "ready to drop" visual state.
- [ ] Dropping a valid PDF file opens it, replacing the empty state with the rendered document.
- [ ] Dropping a non-PDF file (e.g. `.jpg`, `.docx`) is ignored — no error, no state change.
- [ ] The empty state disappears once a PDF is loaded; it does not reappear until the PDF is cleared.
- [ ] The ribbon's "Open PDF" button continues to work as a secondary path.

## Blocked by

None — can start immediately.
