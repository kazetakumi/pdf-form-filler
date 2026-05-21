# 02 — Clickable drop zone

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

The empty-state drop zone card currently has `pointer-events: none` and cannot be clicked. Make it a fully interactive call-to-action: clicking anywhere on the card opens the OS file picker (the same hidden `<input type="file">` that the "Open PDF" button already uses). Drag-and-drop onto the card continues to work as before.

## Acceptance criteria

- [ ] Clicking the drop zone card opens the OS file picker
- [ ] A PDF selected via the file picker loads correctly, identical to using the "Open PDF" button
- [ ] Drag-and-drop onto the drop zone card still loads the dropped PDF
- [ ] The card displays a hover state that communicates it is interactive
- [ ] The `pointer-events: none` rule is removed from `.drop-zone-card`

## Blocked by

None — can start immediately.
