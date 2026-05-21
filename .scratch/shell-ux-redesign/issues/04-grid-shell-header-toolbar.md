# 04 — Grid shell + AppHeader + VerticalToolbar

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Replace the current flex-column app shell with a CSS grid layout and introduce two new components — `AppHeader` and `VerticalToolbar` — that occupy the header row and left toolbar column respectively. The right panel slot temporarily renders the existing `Sidebar` and the status bar slot temporarily renders the existing zoom controls inline, so the app remains fully functional throughout.

**AppHeader** (full-width top row, 48 px):
- Left zone: Open PDF icon button, filename of the current Document (ellipsed if long, absent when no Document is loaded)
- Right zone: Undo icon button (disabled when undo stack is empty), Redo icon button (disabled when redo stack is empty), autosave indicator, separator, Preview toggle button, Download button styled as a primary CTA (filled accent, disabled when no Document or currently exporting)
- Keyboard handlers for Undo/Redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y) move here from `PrimaryRibbon`

**VerticalToolbar** (left column, 48 px wide):
- Four icon buttons stacked vertically: Select (arrow), Text Box (T), Image, Move
- Active tool is highlighted with the accent colour
- Each button has a tooltip showing "Tool Name (Key)"
- Keyboard shortcuts: V or Escape → Select, T → Text Box, I → Image, M → Move
- All buttons are disabled when no Document is loaded

**Shell grid**:
- Row 1: AppHeader (full width)
- Row 2, Col 1: VerticalToolbar (48 px)
- Row 2, Col 2: PDF canvas (fills remaining space)
- Row 2, Col 3: right panel slot, temporarily `Sidebar` (260 px)
- Row 3: status bar slot, temporarily a div with the existing zoom controls (full width)

`PrimaryRibbon` and `PreviewBar` are removed. The `FormattingBar` still renders temporarily — it will be removed in issue 05.

## Acceptance criteria

- [ ] App shell renders as a CSS grid with the four zones described above
- [ ] `AppHeader` shows Open PDF, filename (when a Document is loaded), Undo, Redo, autosave indicator, Preview toggle, and Download CTA
- [ ] Download button is visually distinct from secondary actions (filled accent style)
- [ ] Undo/Redo keyboard shortcuts work correctly from `AppHeader`
- [ ] `VerticalToolbar` renders four icon buttons; active tool is highlighted
- [ ] Clicking each toolbar icon activates the corresponding tool mode
- [ ] Keyboard shortcuts V, T, I, M activate the correct tool; Escape returns to Select
- [ ] Toolbar icons are disabled (not hidden) when no Document is loaded
- [ ] Hovering a toolbar icon shows a tooltip with the tool name and keyboard shortcut
- [ ] `PrimaryRibbon` and `PreviewBar` components are deleted
- [ ] `FormattingBar` still renders (temporary); the app is fully functional
- [ ] No layout shift occurs when selecting or deselecting an annotation (FormattingBar still shifts — this will be fixed in issue 05)

## Blocked by

- `01-toolmode-select.md` — the Select tool concept must exist before the toolbar can reference it
