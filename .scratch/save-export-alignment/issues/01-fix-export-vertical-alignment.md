# Fix PDF export vertical alignment

Status: closed
Type: AFK

## Parent

`.scratch/save-export-alignment/PRD.md`

## What to build

Change the PDF export so that text inside each annotation is positioned at the **bottom** of the annotation box, matching the bottom-left anchor model shown on the canvas.

Currently the export places the first line's baseline near the top of the annotation box and renders subsequent lines downward. The canvas renders text bottom-aligned (last line at the bottom, earlier lines stacking upward). This mismatch causes exported text to appear shifted upward compared to what the user sees while editing.

The fix changes the line-rendering loop in the export function to work bottom-up: the last line's baseline sits `2pt` above the bottom edge of the annotation box (`pdfLibY + 2`), with each preceding line offset upward by `lineHeight`. Lines that would fall above the top of the box are clipped. Horizontal alignment (left / centre / right via `annotation.align`) is already correct and is not changed.

## Acceptance criteria

- [ ] A single-line annotation exports with its text baseline near the **bottom** of the annotation box, not near the top or centre
- [ ] A multi-line annotation exports with the last line at the bottom and earlier lines stacking upward, matching the canvas layout
- [ ] Left-aligned, centre-aligned, and right-aligned annotations all export with correct horizontal positions (unchanged behaviour)
- [ ] Auto-fit annotations export using the effective (shrunk) font size, positioned at the bottom of the box
- [ ] Lines that overflow the top of the annotation box are clipped (not rendered outside the box)
- [ ] The bottom padding of the exported text (`2pt`) visually matches the `2px` canvas padding already applied to annotation boxes

## Blocked by

None — can start immediately
