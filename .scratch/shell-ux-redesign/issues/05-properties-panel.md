# 05 — PropertiesPanel: annotation list + formatting controls + font redesign + remove Edit modal

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Build `PropertiesPanel` — a single, always-present 260 px right panel that replaces both `Sidebar` and `FormattingBar`. It has three internal views driven by selection state, but its width never changes and it never causes any canvas reflow.

**List view** (when no annotation is selected):
- Annotation list identical in content to the current `Sidebar` — annotation number, page badge, text preview, Delete button
- Clicking an item selects it and scrolls the canvas to it
- The "Edit" and "Move" shortcut buttons from the current Sidebar are removed; the Move tool in the VerticalToolbar serves that function

**Formatting view** (when a Text annotation is selected):
- Font family selector showing three human-readable options: Helvetica, Times, Courier (plus Symbol / Dingbats as a fourth option with Bold/Italic toggles disabled)
- A pure utility function `composePdfFontName(family, bold, italic)` maps the selector value + toggle state to the correct PostScript font name before dispatching `UPDATE_ANNOTATION`; this function handles all irregular cases (`Times-Roman`, `Helvetica-Oblique`, `Courier-BoldOblique`, etc.)
- Font size number input
- Bold / Italic / Underline icon toggle buttons
- Colour picker
- Alignment icon group (left / center / right icons, not text labels)
- Auto-fit checkbox
- No second toolbar row; no layout shift

**Image view** (when an Image annotation is selected):
- Source filename display
- Delete button

**Edit modal removal**:
- The `editingModalId` state, the modal overlay `<div>`, and the textarea in `Sidebar` are deleted
- Inline canvas editing (double-click on annotation) remains as the sole editing path

`FormattingBar` and `Sidebar` components are deleted.

## Acceptance criteria

- [ ] `PropertiesPanel` renders in the right panel column at a fixed 260 px width
- [ ] Switching between list view and formatting view does not change the panel width or cause any canvas reflow
- [ ] Selecting a Text annotation shows the formatting controls in the panel
- [ ] Deselecting shows the annotation list
- [ ] Selecting an Image annotation shows the Image view (filename + Delete)
- [ ] Font family selector shows "Helvetica", "Times", "Courier" (not PostScript names)
- [ ] Changing family or toggling Bold/Italic dispatches the correct PostScript font name via `UPDATE_ANNOTATION`
- [ ] `composePdfFontName` correctly maps all combinations: `Times-Roman`, `Helvetica-Bold`, `Helvetica-Oblique`, `Helvetica-BoldOblique`, `Courier`, `Courier-Bold`, `Courier-Oblique`, `Courier-BoldOblique`, `Times-Bold`, `Times-Italic`, `Times-BoldItalic`
- [ ] Alignment controls use icons (not "Left" / "Center" / "Right" text labels)
- [ ] The Edit modal no longer exists anywhere in the codebase
- [ ] Clicking an annotation in the panel list scrolls the canvas to it
- [ ] Delete button in the panel removes the annotation
- [ ] `FormattingBar` and `Sidebar` components are deleted
- [ ] No TypeScript errors

## Blocked by

- `04-grid-shell-header-toolbar.md` — the right panel grid slot must exist
