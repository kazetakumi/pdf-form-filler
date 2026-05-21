Status: closed
Type: AFK

# 03 — Annotation placement (Text Box tool)

## What to build

A user can place annotations (text boxes) on top of the rendered PDF. The Text Box tool must be explicitly selected in the ribbon before placement is possible. A single click creates a default-size annotation at that position; click-and-drag creates a custom-size annotation. Placed annotations appear as empty, bordered boxes in the overlay layer above the PDF canvas.

## Acceptance criteria

- [ ] Ribbon contains a "Text Box" tool button; clicking it activates placement mode
- [ ] While the Text Box tool is active, the cursor changes to indicate placement mode
- [ ] Single click on the PDF area creates a default-size annotation at the click position
- [ ] Click-and-drag on the PDF area creates an annotation sized to the drag rectangle
- [ ] Annotations render as visible empty boxes in the overlay, positioned correctly over the PDF
- [ ] Clicking elsewhere in the PDF area without the tool active does NOT create an annotation
- [ ] Annotations are anchored to their page — they scroll with the PDF page they belong to
- [ ] Each annotation is assigned a unique identifier on creation
- [ ] The annotation's position is stored in PDF point coordinates (not screen pixels)

## Blocked by

- `02-pdf-upload-rendering`
