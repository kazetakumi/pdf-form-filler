# Manual save button + Ctrl+S

Status: closed
Type: AFK

## Parent

`.scratch/save-export-alignment/PRD.md`

## What to build

Add an explicit Save button to the ribbon and wire Ctrl+S / Cmd+S as a keyboard shortcut, both calling the same `handleSave` function introduced in issue `02-autosave-timestamp-indicator`.

Both paths are functionally identical to auto-save — they call `saveDocument` and update the `lastSavedAt` timestamp — but they give the user explicit control and visible confirmation that the document has been persisted.

The Save button is placed adjacent to the Download button in the ribbon and is disabled when no PDF is open. The Ctrl+S / Cmd+S listener is registered on `window` in `AppInner` alongside the existing undo/redo keyboard handler, and is suppressed when the user is typing in an input or textarea.

## Acceptance criteria

- [ ] A Save button appears in the ribbon when a PDF is open
- [ ] The Save button is disabled (and visually inactive) when no PDF is open
- [ ] Clicking Save triggers `saveDocument` and updates the "Saved HH:MM AM/PM" timestamp label
- [ ] Pressing Ctrl+S (Windows/Linux) or Cmd+S (Mac) while a PDF is open triggers the same save and updates the timestamp
- [ ] Ctrl+S / Cmd+S is suppressed when the user is typing in an input, textarea, or contentEditable element
- [ ] Clicking Save or pressing Ctrl+S on a >5 MB PDF silently no-ops (consistent with auto-save behaviour); no error is shown
- [ ] The Save button does not interfere with the existing Download button behaviour

## Blocked by

- `.scratch/save-export-alignment/issues/02-autosave-timestamp-indicator.md` — requires `handleSave` and `lastSavedAt` to be present in the component tree
