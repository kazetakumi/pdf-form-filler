Status: closed
Type: AFK

# 12 — PDF export

## What to build

A "Download" button in the ribbon uses pdf-lib to load the original PDF bytes and draw all annotations onto the correct pages at their stored coordinates. The result is downloaded as a new PDF file. Text is baked in using the annotation's font settings (built-in PDF fonts only). Coordinate conversion from PDF points to pdf-lib's coordinate system is handled internally.

## Acceptance criteria

- [ ] Ribbon contains a "Download" button
- [ ] Clicking "Download" generates a new PDF with all annotations baked in
- [ ] Each annotation's text is drawn on the correct page at the correct position
- [ ] Font family, font size, bold, italic, underline, text colour, and alignment are all applied in the exported PDF
- [ ] The exported PDF is visually consistent with the on-screen preview
- [ ] A loading/progress indicator is shown during export (pdf-lib processing can take a moment)
- [ ] The downloaded file is named meaningfully (e.g. original filename with `-filled` suffix)
- [ ] If no annotations exist, downloading still produces a valid copy of the original PDF
- [ ] The original PDF stored in localStorage is not modified

## Blocked by

- `05-ribbon-text-formatting`
- `11-localstorage-persistence`
