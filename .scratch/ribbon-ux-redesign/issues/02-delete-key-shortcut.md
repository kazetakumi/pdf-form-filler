# Delete-key shortcut for selected annotation

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Add `Delete` and `Backspace` key handling to the existing keyboard listener in `AnnotationBox` so that the selected annotation can be removed without touching the Sidebar panel. The existing `if (isEditing) return` guard already prevents the shortcut from firing while the user is typing inside the annotation's textarea. Dispatches the existing `DELETE_ANNOTATION` action, which is already part of the undo stack, so the deletion is immediately reversible with Ctrl+Z.

## Acceptance criteria

- [ ] Pressing Delete or Backspace while an annotation is selected (and not in inline edit mode) deletes the annotation.
- [ ] Pressing Delete or Backspace while typing inside the annotation's textarea has no effect on the annotation itself.
- [ ] The deletion is undoable with Ctrl+Z / Cmd+Z.
- [ ] If no annotation is selected, pressing Delete or Backspace has no effect.
- [ ] The Sidebar panel's Delete button continues to work as before.

## Blocked by

None — can start immediately.
