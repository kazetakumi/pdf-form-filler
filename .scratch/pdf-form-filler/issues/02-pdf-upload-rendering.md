Status: closed
Type: AFK

# 02 — PDF upload & rendering

## What to build

A user can open a PDF file from their device. The PDF renders in the central area as a continuous vertical scroll of pages, each scaled to fit the container width. Multi-page documents scroll naturally. This is the foundation that all annotation work sits on top of.

## Acceptance criteria

- [ ] Ribbon contains an "Open PDF" button
- [ ] Clicking "Open PDF" opens a native file picker filtered to PDF files
- [ ] Selected PDF renders in the central area via react-pdf
- [ ] All pages render in continuous vertical scroll (no pagination)
- [ ] Each page scales to fit the container width (fit-to-width)
- [ ] Page dimensions per page are accessible for downstream coordinate mapping
- [ ] Opening a new PDF replaces the current document
- [ ] A loading state is shown while the PDF is rendering
- [ ] If the file is not a valid PDF, an error message is shown

## Blocked by

- `01-project-scaffold-layout`
