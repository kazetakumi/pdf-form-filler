# Auto-save timestamp indicator

Status: closed
Type: AFK

## Parent

`.scratch/save-export-alignment/PRD.md`

## What to build

Surface the existing silent auto-save as a visible "Saved HH:MM AM/PM" timestamp label in the ribbon.

Currently, the document is already persisted to localStorage on every annotation mutation, but there is no indication of this to the user. This slice makes that implicit behaviour visible without changing when or how saves occur.

The implementation routes the existing auto-save `useEffect` through a shared `handleSave` function that (a) calls `saveDocument` and (b) updates a `lastSavedAt: Date | null` state value in `AppInner`. `lastSavedAt` is passed to the Ribbon as a prop. The Ribbon renders a timestamp label ("Saved 12:34 PM") derived from `lastSavedAt` using `toLocaleTimeString`. The label is absent until the first save of the session. The label updates automatically on every annotation change.

## Acceptance criteria

- [ ] After opening a PDF and placing an annotation, a "Saved HH:MM AM/PM" label appears in the ribbon
- [ ] The timestamp updates each time an annotation is added, edited, moved, resized, or deleted
- [ ] The label is absent on initial page load before any save has occurred
- [ ] The label is absent when no PDF is open
- [ ] The timestamp reflects the local clock time of the save, formatted as HH:MM AM/PM
- [ ] Reloading the page restores the document but resets the timestamp (session-only; no stale time is shown)
- [ ] PDFs larger than 5 MB do not show the save timestamp (save is skipped for oversized files; the existing warning banner already communicates this)

## Blocked by

None — can start immediately
