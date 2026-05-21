# 05 — Image annotation: export

Status: closed

---

## Parent

`.scratch/preview-mode-and-image-annotations/PRD.md`

## What to build

Extend `pdfExport.ts` to embed image annotations into the downloaded PDF. For each annotation with `kind === 'image'`, strip the `data:image/...;base64,` prefix from `imageDataUrl`, decode the remaining base64 string to a `Uint8Array`, then embed it using `pdf-lib`'s `embedPng` or `embedJpg` (selected by sniffing whether the data URL prefix contains `image/png` or `image/jpeg`). Draw the embedded image onto the correct page using `page.drawImage` at the annotation's coordinates, applying the same top-to-bottom coordinate inversion already used for text annotations. Image annotations with no data URL are skipped (defensive guard, same pattern as skipping text annotations with empty `text`).

## Acceptance criteria

- [ ] Downloading a PDF that contains an image annotation produces a file with the image visually present at the correct position and size
- [ ] PNG images are embedded correctly
- [ ] JPEG images are embedded correctly
- [ ] An image annotation placed on page 2 (or any non-first page) exports to the correct page
- [ ] Text annotations on the same PDF export correctly alongside image annotations (no regression)
- [ ] An image annotation with a missing or empty `imageDataUrl` is silently skipped (no crash)
- [ ] No TypeScript errors (`tsc --noEmit` passes)

## Blocked by

- `03-image-tool-placement-canvas-render.md`
