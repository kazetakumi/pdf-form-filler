# PRD: Shell UX Redesign — Stable Layout, Left Toolbar, Contextual Properties Panel

Status: needs-triage

---

## Problem Statement

Users placing and editing annotations in the PDF form filler face a series of compounding interface failures that make the core workflow — open PDF, add text, download — unnecessarily fragile:

**Layout instability.** Every time a Text annotation is selected or deselected, the FormattingBar appears or disappears as a second toolbar row, shifting the entire PDF canvas vertically by ~40 px. Users lose their reading position and the interface feels broken.

**No stable idle state.** The application's resting tool state is `none` — a true null. Clicking the PDF canvas does nothing. Clicking an active tool button a second time toggles it *off*, leaving the user in the null state with no cursor hint and no affordance for what to do next. There is no concept of a Select tool.

**Non-interactive drop zone.** The large centered card shown when no PDF is loaded has `pointer-events: none`. Users universally try clicking it — it is the only element on screen — and receive no response. The actual entry point ("Open PDF" in the toolbar) is undiscoverable on first visit.

**Undiscoverable Image tool gesture.** Activating the Image tool requires the user to drag a rectangle on the canvas *before* the file picker opens. Nothing communicates this requirement. Users click, see nothing, and conclude the tool is broken.

**Dual conflicting edit paths.** Double-clicking an annotation enters inline editing directly on the canvas. The Sidebar panel's Edit button opens a modal dialog for the same action. The two paths behave differently and cannot coexist cleanly in a user's mental model. The modal is strictly inferior for a visual placement tool.

**No visual hierarchy.** The Download button — the terminal action of the entire app — is styled identically to Undo, Redo, and Open PDF. There is no primary call-to-action.

**Preview mode feels like a different app.** Entering Preview mode replaces the entire toolbar with a different bar, breaking layout continuity and making it hard to find the Download action.

**Font selector exposes PDF internals.** The font dropdown shows PostScript font names (`Helvetica-Bold`, `Times-Roman`, `Courier-Oblique`). Users think in terms of "Helvetica, Bold" as separate concerns.

---

## Solution

Restructure the application shell into a stable three-zone layout that never shifts:

1. **Slim app header** — file name, Open PDF, undo/redo icon buttons, Preview toggle, and a visually prominent Download CTA, always visible.
2. **Left vertical toolbar** — icon-based, mutually exclusive tool selection (Select, Text Box, Image, Move) with keyboard shortcuts. The Select tool is the default idle state.
3. **Contextual right properties panel** — always 260 px wide, always present. Shows the annotation list when nothing is selected; shows formatting controls for the selected Text annotation without changing the panel width or causing any canvas reflow.

The canvas area never changes shape. The toolbar never swaps out. The formatting controls are always in the same location.

Additionally:
- The **drop zone card** becomes a clickable button that opens the file picker.
- **In-canvas guidance hints** appear when a placement tool is active, telling the user exactly what gesture to perform.
- **Zoom controls** move to a thin status bar below the canvas, with a scroll-synced page indicator.
- The **Edit modal** is removed; inline canvas editing (double-click) is the sole editing path.
- The **font selector** shows human-readable family names; Bold/Italic are handled by the existing formatting toggle buttons.

---

## User Stories

1. As a first-time user, I want clicking the large centered drop zone card to open a file picker, so that I can open a PDF without hunting for a toolbar button.
2. As a user, I want to drag a PDF file onto the canvas to load it, so that I can open files without any button at all.
3. As a user, I want a Select tool to be active by default when no PDF is loaded and when a PDF is first opened, so that the application is never in an unresponsive null state.
4. As a user, I want clicking an annotation while the Select tool is active to select it, so that I can inspect or edit its properties without switching tools.
5. As a user, I want clicking an empty area of the PDF canvas while the Select tool is active to deselect the current annotation, so that I can clear my selection without switching tools.
6. As a user, I want to activate the Text Box tool by clicking its icon in the left toolbar, so that I can start placing Text annotations.
7. As a user, I want to activate the Text Box tool by pressing `T` on the keyboard, so that I can switch tools without moving my hand to the toolbar.
8. As a user, I want to activate the Select tool by pressing `Escape` from any other tool, so that I have a universal, safe exit gesture.
9. As a user, I want to click anywhere on the PDF while the Text Box tool is active to immediately create a Text annotation and begin typing, so that placement and editing are a single gesture.
10. As a user, I want to drag a rectangle on the PDF while the Text Box tool is active to create a width-locked Text annotation at my chosen size, so that I can control the exact bounds of my annotation.
11. As a user, I want to see a small in-canvas hint "Click to add text · Drag to set width" when the Text Box tool is active, so that I know what gestures are available.
12. As a user, I want the hint to disappear after my first successful annotation placement, so that it does not clutter the canvas once I understand the interaction.
13. As a user, I want the formatting controls (font family, size, bold, italic, underline, colour, alignment, auto-fit) to appear in the right panel when a Text annotation is selected, so that selecting an annotation never shifts the PDF canvas.
14. As a user, I want the right panel to show the annotation list when nothing is selected, so that I can always navigate to any annotation without switching modes.
15. As a user, I want to click an annotation in the right panel list to scroll the canvas to it and select it, so that I can navigate multi-page Documents efficiently.
16. As a user, I want to delete an annotation from the right panel list with a single button press, so that cleanup is fast.
17. As a user, I want the Edit modal triggered from the Sidebar panel to be removed, so that the only editing path is double-clicking an annotation on the canvas.
18. As a user, I want the right panel to maintain the same width whether it is showing the annotation list or the formatting controls, so that the PDF canvas never changes width.
19. As a user, I want to activate the Image tool by clicking its icon in the left toolbar, so that I can place Image annotations.
20. As a user, I want to see a hint "Drag to place an image" in the canvas when the Image tool is active, so that I know a drag gesture is required before the file picker opens.
21. As a user, I want the hint for the Image tool to disappear after my first successful Image annotation placement.
22. As a user, I want to select the font family of a Text annotation by choosing from "Helvetica", "Times", or "Courier" in the right panel, so that I do not need to know PostScript font names.
23. As a user, I want Bold and Italic to be controlled by the existing toggle buttons in the formatting panel, not by font family variants in a dropdown, so that the controls are consistent and non-redundant.
24. As a user, I want the Move tool to be accessible from the left toolbar as a fourth icon, so that I can reposition annotations by activating the tool and dragging.
25. As a user, I want pressing `M` on the keyboard to activate the Move tool, so that I can switch to it quickly.
26. As a user, I want pressing `I` on the keyboard to activate the Image tool.
27. As a user, I want pressing `V` on the keyboard to activate the Select tool.
28. As a user, I want each tool in the left toolbar to show a tooltip with the tool name and keyboard shortcut on hover, so that I can discover shortcuts without reading documentation.
29. As a user, I want to see the current filename displayed in the app header, so that I know which Document is loaded.
30. As a user, I want Undo and Redo to be icon buttons in the header, so that I can reach them without reading text labels.
31. As a user, I want the Download button to be visually distinct as a primary CTA in the header, so that I can always find the terminal action at a glance.
32. As a user, I want the Download button to remain visible in its usual header location when I enter Preview mode, so that I do not have to exit Preview mode to find it.
33. As a user, I want entering Preview mode to keep the header and right panel in place, so that the transition feels like a canvas state change rather than switching to a different app.
34. As a user, I want the left toolbar to be disabled (all tools greyed out) when no PDF is loaded, so that I am not misled into activating tools that cannot do anything.
35. As a user, I want zoom controls (zoom out, percentage display, zoom in, fit width) to live in a status bar below the canvas, so that they are always accessible without occupying prime toolbar space.
36. As a user, I want the status bar to show "Page X / N" that updates as I scroll through a multi-page Document, so that I know my position without counting pages.
37. As a user, I want the autosave indicator to remain visible in the header, so that I always know whether the Document is persisted.
38. As a user, I want the PDF-too-large warning to appear inside the header or status bar rather than as a banner row, so that it does not shift the canvas either.

---

## Implementation Decisions

### Layout Architecture

Replace the current flex-column app shell (`ribbon → optional FormattingBar → optional warning banner → main-area`) with a CSS grid:

- **Row 1 (full width):** AppHeader — always 48 px tall, never changes
- **Row 2 (three columns):** VerticalToolbar (48 px wide) | PDF canvas (fills remaining space) | PropertiesPanel (260 px wide)
- **Row 3 (full width):** StatusBar — always visible, contains zoom controls and page indicator

No element in this grid changes size based on annotation selection state. No layout shift is possible by construction.

### Select tool (`toolMode: 'select'`)

Add `'select'` to the `ToolMode` union in `types.ts`. Replace `'none'` as the `initialState` default with `'select'`. Update all code that checks `toolMode === 'none'` to check for the new default.

In `'select'` mode the canvas behaves as today's `'none'` mode for placement (no annotation is created by clicking), but annotations are interactable — clicking selects, clicking background deselects. The `Overlay` component's `interactable` guard needs to be updated to treat `'select'` as interactive.

The value `'none'` can be retained in the type union for backward compatibility with persisted data migration code, but must never be the stable resting state the user sees.

### VerticalToolbar (new component)

Four icon buttons stacked vertically: Select (arrow), Text Box (T), Image, Move. Active tool is highlighted. All buttons are disabled when `currentPdfFile` is null. Keyboard handlers for V/Escape → Select, T → Text Box, I → Image, M → Move live here (moving them out of PrimaryRibbon). Tooltips show "Tool Name (Key)".

### AppHeader (replaces PrimaryRibbon)

Left zone: Open PDF icon button, filename display (ellipsed).
Center zone: empty.
Right zone: Undo icon button (disabled if stack empty), Redo icon button (disabled if stack empty), autosave indicator, separator, Preview toggle, Download button (accent/primary style, disabled if no PDF or exporting).

Zoom controls are removed. Undo/redo keyboard handler that currently lives in PrimaryRibbon moves to VerticalToolbar or a shared hook so it remains active regardless of which component mounts.

### PropertiesPanel (replaces FormattingBar + Sidebar)

Single component, two internal views:

- **List view** (when `selectedAnnotationId` is null): annotation list identical to the current Sidebar panel content — annotation number, page badge, text preview, Delete button. Clicking an item selects it and scrolls the canvas into view. The "Move" shortcut button from the sidebar is removed — the Move tool in the left toolbar serves this function.
- **Formatting view** (when a Text annotation is selected): font family selector (Helvetica / Times / Courier only), font size number input, Bold/Italic/Underline icon toggles, colour picker, alignment icon group (left/center/right icons, not text labels), auto-fit checkbox.
- **Image view** (when an Image annotation is selected): source filename display, Delete button.

The **Edit modal** (`editingModalId` state, the `<div>` fixed overlay, the textarea) is removed from the Sidebar entirely. Inline canvas editing (double-click) is the sole edit path.

The panel is always 260 px. Switching between views does not change its width or trigger any reflow in the canvas.

### Font family composer (pure utility)

A pure function `composePdfFontName(family: 'Helvetica' | 'Times' | 'Courier', bold: boolean, italic: boolean): string` maps the human-readable selector value plus the Bold/Italic toggle state to the correct PostScript font name string (`Times-Roman`, `Helvetica-BoldOblique`, `Courier-Oblique`, etc.). The PropertiesPanel calls this function before dispatching `UPDATE_ANNOTATION`. The TextAnnotation store type retains `fontFamily: string` as the PostScript name — no store schema change.

### Canvas hint system

A conditionally rendered, non-interactive absolutely-positioned label inside the PDF canvas area. Shown when `toolMode === 'textbox'` or `toolMode === 'image'` and the user has not yet placed a first annotation in the current tool session. Hidden on first successful placement or on tool deactivation. State is UI-local (does not go into the store).

### StatusBar (new component)

Full-width row below the three-column body. Left zone: "Page X / N" display, updated by observing `scroll` events on the PDF area container and finding which page wrapper is closest to the viewport center. Right zone: zoom-out button, zoom percentage span, zoom-in button, Fit button — moved from PrimaryRibbon.

### Preview mode

Preview mode no longer swaps out the toolbar. `togglePreviewMode` sets a boolean in `ViewStateContext` as today. The canvas renders the static preview Overlay as today. AppHeader renders the Download button the same way in both modes. The left toolbar's tools are disabled in Preview mode. The right panel shows the annotation list in read-only form (no Delete button) in Preview mode.

The `PreviewBar` component is removed.

### Warning banner

The PDF-too-large warning moves into AppHeader's right zone as a small inline badge rather than a banner row, so it never causes layout shift.

### Unused `pendingImage` store state

The `pendingImage` field in `StoreState` and the `SET_PENDING_IMAGE` action are unused by the current Image tool implementation (which uses a local `pendingImageRegionRef` in PdfViewer). These can be removed during this refactor as part of reducing dead store surface area.

---

## Testing Decisions

A good test for this codebase validates externally observable transitions — what the store contains and what DOM elements are visible — without asserting on internal CSS class names, action type strings, or component implementation details.

**Modules to test:**

- **ToolMode state machine** — verify that pressing T activates `'textbox'`, pressing Escape from any tool returns to `'select'`, that `'select'` (not `'none'`) is the initial state, and that entering Preview mode deactivates all placement tools.
- **Font family composer** — pure function with a known mapping table; every combination of `(family, bold, italic)` should produce the correct PostScript string, including the irregular cases (`Times-Roman`, `Helvetica-Oblique`, `Courier-BoldOblique`).
- **PropertiesPanel view switching** — render with no selection, verify the annotation list is shown; render with a Text annotation selected, verify the formatting controls are shown; verify the host element's width does not change between the two states.
- **Clickable drop zone** — clicking the card element triggers the file-input click handler.

No test infrastructure currently exists in the codebase; these tests would be the first. Integration-style tests using React Testing Library are the recommended approach.

---

## Out of Scope

- Mobile / touch layout (the app is desktop-only).
- Keyboard navigation through the annotation list in the PropertiesPanel.
- Undo/redo for font formatting changes (not currently tracked as structural actions; no change here).
- Page thumbnail strip or jump-to-page input beyond the scroll-synced "Page X / N" indicator.
- Dark mode.
- Annotation reordering within the panel list.
- Multi-selection of annotations.
- Drag-to-reorder pages.

---

## Further Notes

- Every place in the codebase that currently checks `toolMode === 'none'` (the `Overlay` `interactable` guard, the `PdfViewer` deselect handler, the `PrimaryRibbon` tool toggle logic) must be audited and updated. Most checks should become `toolMode !== 'textbox' && toolMode !== 'image'` or similar, not a check against a specific idle-mode value.
- The `ToolMode` type union change (`'none'` still present for migration compat, `'select'` added as the semantic default) is low-risk but touches a core shared type — migrate callsites carefully.
- The font composer must handle all 14 PDF standard fonts: Helvetica, Helvetica-Bold, Helvetica-Oblique, Helvetica-BoldOblique, Times-Roman, Times-Bold, Times-Italic, Times-BoldItalic, Courier, Courier-Bold, Courier-Oblique, Courier-BoldOblique, Symbol, ZapfDingbats. Symbol and ZapfDingbats have no bold/italic variants and should not appear in the family selector (or appear as a fourth option, "Symbol / Dingbats", with toggles disabled).
- The `PreviewBar` component is removed entirely in this redesign. Its Download and Edit/Preview toggle functionality is absorbed into AppHeader and ViewStateContext respectively.
