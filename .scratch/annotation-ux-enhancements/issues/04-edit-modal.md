# 04 — Edit modal

Status: closed
Type: AFK

## Parent

`.scratch/annotation-ux-enhancements/PRD.md`

## What to build

Replace the Sidebar's current Edit behaviour (which activates inline canvas typing) with an Edit modal — a centered overlay dialog for focused text editing.

**Trigger:** The Edit button in each Sidebar panel entry opens the modal for that annotation. The modal is managed by local state in the Sidebar component — no new store actions are required.

**Modal contents:** A large, full-width textarea pre-filled with the annotation's current text. A Save button that dispatches `UPDATE_ANNOTATION` with the edited text and closes the modal. A Cancel button that discards changes and closes the modal. Pressing Escape closes the modal (same as Cancel).

**Constraints:** Only one Edit modal can be open at a time. The modal renders as a centered overlay above all other content. Clicking the backdrop (outside the modal) cancels and closes it.

**Coexistence:** Double-clicking an annotation on the canvas continues to enter inline edit mode via the existing `SET_EDITING_ANNOTATION` path. Both entry points remain active.

## Acceptance criteria

- [ ] Clicking Edit in the Sidebar opens a centered modal overlay.
- [ ] The modal textarea is pre-filled with the annotation's current text and focused on open.
- [ ] Clicking Save dispatches an update with the edited text and closes the modal.
- [ ] Clicking Cancel closes the modal without modifying the annotation.
- [ ] Pressing Escape closes the modal without modifying the annotation.
- [ ] Clicking the backdrop outside the modal closes it without modifying the annotation.
- [ ] Only one modal can be open at a time; opening a second closes the first.
- [ ] Double-clicking an annotation on the canvas still enters inline edit mode (no regression).
- [ ] The modal is visually centered and usable at all viewport sizes supported by the app.

## Blocked by

None — can start immediately.
