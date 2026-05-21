Status: closed
Type: AFK

# 08 — Sidebar panel

## What to build

The right sidebar lists all annotations in the current document. Each entry shows the annotation number, page number, and a preview of the first ~20 characters of text content (or "Empty" if blank). The sidebar provides Edit and Delete actions per entry. Selecting an entry scrolls the PDF to that annotation and selects it.

## Acceptance criteria

- [ ] Sidebar panel renders a list of all annotations in the current document
- [ ] Each entry displays: annotation number, page number, and text preview (first ~20 chars, or "Empty" if blank)
- [ ] Clicking an entry selects the annotation and scrolls the PDF area to bring it into view
- [ ] Each entry has a "Delete" action that removes the annotation (recorded as a structural action)
- [ ] Each entry has an "Edit" action that selects the annotation and activates text editing mode
- [ ] The list updates immediately when annotations are added, removed, or their text changes
- [ ] Entries are ordered by page number, then by vertical position on the page
- [ ] The sidebar shows an empty state message when no annotations exist

## Blocked by

- `03-annotation-placement`
