# 05 — Move button in Sidebar

Status: closed
Type: AFK

## Parent

`.scratch/annotation-ux-enhancements/PRD.md`

## What to build

Add a Move button to each annotation entry in the Sidebar panel. Clicking it performs three actions in sequence:

1. Selects the annotation (`SET_SELECTED_ANNOTATION`).
2. Scrolls the PDF canvas to bring the annotation's page into view (same `scrollIntoView` call already used by the select handler).
3. Activates the Move tool ribbon mode (`SET_TOOL_MODE` with `'move'`).

No new store actions are required — this combines three existing dispatch calls.

The button sits alongside the existing Edit and Delete buttons in the action group at the right of each Sidebar entry.

## Acceptance criteria

- [ ] Each Sidebar entry displays a Move button alongside Edit and Delete.
- [ ] Clicking Move selects the annotation, scrolls the canvas to its page, and activates the Move tool.
- [ ] After clicking Move, the user can immediately drag the annotation on the canvas without switching the ribbon manually.
- [ ] Clicking Move does not open the Edit modal or enter inline edit mode.
- [ ] The Move button click does not propagate to the row's select handler (no double-dispatch).
- [ ] No regression in the existing Edit and Delete button behaviour.

## Blocked by

None — can start immediately.
