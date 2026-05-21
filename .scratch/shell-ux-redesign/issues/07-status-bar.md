# 07 — StatusBar: zoom controls + page indicator

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Build a `StatusBar` component that occupies the full-width bottom row of the app grid. Move the zoom controls out of `AppHeader` and into `StatusBar`. Add a scroll-synced page indicator.

**Left zone:** "Page X / N" — updated by observing `scroll` events on the PDF canvas container and finding which page wrapper (identified by `data-page-index`) is closest to the viewport centre. Hidden when no Document is loaded.

**Right zone:** zoom-out button (−), zoom percentage display, zoom-in button (+), Fit button — identical in behaviour to the current ribbon zoom controls.

The PDF-too-large warning is moved from its current standalone banner row into `AppHeader`'s right zone as a small inline badge (e.g. a yellow warning icon with tooltip text), so it no longer causes any layout shift.

## Acceptance criteria

- [ ] `StatusBar` renders in the bottom grid row, full width, always visible
- [ ] Zoom controls (−, %, +, Fit) in the StatusBar function identically to the current ribbon controls
- [ ] Zoom controls are hidden when no Document is loaded
- [ ] "Page X / N" updates as the user scrolls through a multi-page Document
- [ ] "Page X / N" is hidden when no Document is loaded
- [ ] The PDF-too-large warning no longer renders as a standalone banner row
- [ ] The warning is surfaced in `AppHeader` as an inline badge (does not cause layout shift)
- [ ] Zoom controls are removed from `AppHeader`

## Blocked by

- `04-grid-shell-header-toolbar.md` — the status bar grid row must exist
