# 08 — Preview mode coherence

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Preview mode currently swaps the entire toolbar for a different bar (`PreviewBar`), which disorients the user and hides the Download button behind a mode transition. After this slice, Preview mode is a canvas state change only — the shell layout stays identical.

- The Preview toggle in `AppHeader` sets the `previewMode` boolean in `ViewStateContext` as before
- The canvas renders the static preview Overlay as before
- `AppHeader` remains fully rendered in both modes; the Download button is always accessible
- `VerticalToolbar` tool buttons are disabled (not hidden) in Preview mode
- `PropertiesPanel` shows the annotation list in read-only form in Preview mode (no Delete button, no formatting controls even if an annotation is selected)
- `PreviewBar` is deleted (it was already removed in issue 04, but any lingering references are cleaned up here)
- The `previewMode` banner label ("Preview") moves into `AppHeader` as a visible mode indicator badge when active

## Acceptance criteria

- [ ] Toggling Preview mode does not change the app shell layout
- [ ] `AppHeader` (including Download button) is visible and functional in Preview mode
- [ ] `VerticalToolbar` tool buttons are visually disabled in Preview mode
- [ ] Activating a tool while in Preview mode exits Preview mode and activates the tool (existing behaviour preserved)
- [ ] `PropertiesPanel` renders the annotation list in read-only form in Preview mode (no Delete button, no formatting controls)
- [ ] A "Preview" mode indicator is visible in `AppHeader` when Preview mode is active
- [ ] `PreviewBar` is fully removed from the codebase
- [ ] No TypeScript errors

## Blocked by

- `04-grid-shell-header-toolbar.md`
- `05-properties-panel.md` — the PropertiesPanel read-only Preview behaviour depends on the panel existing
