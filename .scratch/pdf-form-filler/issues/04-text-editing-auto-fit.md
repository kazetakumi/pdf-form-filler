Status: closed
Type: AFK

# 04 — Text editing & auto-fit

## What to build

A user can type text inside a selected annotation. Each annotation has an auto-fit toggle: when ON, the font size shrinks automatically to keep all text within the annotation's fixed bounds; when OFF, the annotation grows vertically to accommodate the text. Default rendering uses Helvetica.

## Acceptance criteria

- [ ] Clicking an annotation selects it (visual selection indicator shown)
- [ ] Double-clicking a selected annotation (or clicking "Edit" in the sidebar) activates text editing mode — cursor appears inside the box
- [ ] User can type, delete, and edit text within the annotation
- [ ] Text renders in Helvetica by default
- [ ] Each annotation has an auto-fit toggle (accessible from the ribbon when the annotation is selected)
- [ ] Auto-fit ON: as text grows beyond the annotation bounds, font size decreases to fit; the annotation box dimensions do not change
- [ ] Auto-fit OFF: font size stays constant; the annotation box grows vertically as text overflows
- [ ] Pressing Escape or clicking outside the annotation exits editing mode
- [ ] Text content is stored in the annotation's data in the AnnotationStore

## Blocked by

- `03-annotation-placement`
