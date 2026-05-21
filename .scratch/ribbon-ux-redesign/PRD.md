# PRD: Ribbon UX Redesign & Workflow Improvements

Status: needs-triage

---

## Problem Statement

The ribbon is a single scrolling row that mixes four unrelated concerns — file operations, tool selection, undo/redo history, and annotation formatting — into one flat bar with no visual hierarchy. Context-sensitive formatting controls (font family, size, bold, italic, underline, colour, alignment, auto-fit) only appear when an annotation is selected, but they are appended to the far right of the same bar, invisible until the user scrolls. New users regularly miss them entirely.

Beyond the ribbon, three additional workflow gaps cause friction:

- The **Image tool** opens the OS file picker the moment it is activated, before the user knows they need to draw a rectangle on the canvas. Cancelling the picker leaves no tool active and no feedback.
- **Preview mode** hides the entire ribbon, leaving the user disoriented and unable to reach the Download action — which is the most natural next step after previewing.
- Every new annotation is created with hard-coded defaults (Helvetica, 12pt, black). Users who consistently use a different style must re-apply settings on every annotation, every session.

Two smaller friction points round out the picture: the font dropdown exposes raw PostScript identifiers (`Helvetica-BoldOblique`) rather than human-readable names, and the selected annotation cannot be deleted with the keyboard — only through the Sidebar panel.

## Solution

A set of coordinated UX improvements that reduce cognitive load, make the tool's behaviour more predictable, and let the app remember user preferences between sessions:

1. **Two-tier ribbon** — the stable row (file, tools, undo/redo, zoom, preview, download) is always visible; a context-sensitive formatting bar appears below it only when a Text annotation is selected.
2. **Tool segment control with mode indicator** — the three mutually exclusive tools are grouped into a visual pill with a small active-mode label beneath, so the cursor's current meaning is always visible.
3. **Image tool: region-first, picker-second** — activating the Image tool changes the cursor to a crosshair; the user draws a rectangle; only then does the file picker open. Cancelling the picker discards the drawn region cleanly.
4. **Preview bar** — instead of hiding the ribbon entirely, Preview mode replaces it with a slim bar containing an Edit button and a prominent Download CTA.
5. **Last-used annotation style** — when a user changes font family, size, or colour on any annotation, those values are persisted as the style default for the next annotation placed in the same or a future session.
6. **Human-readable font picker** — the font dropdown groups PostScript variants under plain family names with readable weight labels.
7. **Delete-key shortcut** — pressing Delete or Backspace while a non-editing annotation is selected deletes it, consistent with every design tool the user has encountered before.

## User Stories

1. As a form-filler, I want the ribbon's formatting controls to always be visible when I have an annotation selected, so that I don't miss font and colour options because they're scrolled out of view.
2. As a form-filler, I want the formatting controls to disappear when no annotation is selected, so that the toolbar isn't cluttered with greyed-out options unrelated to my current action.
3. As a form-filler, I want the file operations, tool selection, undo/redo, zoom, and export actions to remain visible at all times, so that I can always find core navigation without scrolling.
4. As a form-filler, I want the three annotation tools (Text Box, Move, Image) to be visually grouped together, so that I understand they are mutually exclusive modes rather than independent buttons.
5. As a form-filler, I want a small label beneath the tool group that names the currently active mode (e.g. "Mode: Text Box"), so that I always know what clicking the canvas will do.
6. As a form-filler, I want the label to read "Mode: None" or be absent when no tool is active, so that the cursor's neutral state is unambiguous.
7. As a form-filler, I want clicking the Image tool to change the cursor to a crosshair, so that I know I need to draw a region before anything else happens.
8. As a form-filler, I want to draw a rectangle on the canvas before the file picker opens for an image annotation, so that I can decide placement and size independently of choosing the file.
9. As a form-filler, I want cancelling the file picker after drawing a rectangle to discard the drawn region without creating an empty annotation, so that an accidental cancel leaves the document unchanged.
10. As a form-filler, I want the region I drew to disappear cleanly if I cancel the picker, so that there is no ghost outline left on the canvas.
11. As a form-filler, I want to enter Preview mode without losing visibility of where I am in the app, so that I don't feel disoriented when the entire toolbar disappears.
12. As a form-filler, I want a Download button prominently available in Preview mode, so that I can export the filled PDF immediately after verifying it looks correct, without having to exit Preview first.
13. As a form-filler, I want an "← Edit" button in Preview mode, so that I can return to editing in one click if I spot a mistake.
14. As a form-filler, I want the preview bar to be visually distinct from the edit ribbon, so that I always know which mode I am in.
15. As a form-filler, I want a new annotation to inherit the font family, font size, and colour I last used in any annotation, so that I don't have to re-apply my preferred style every time I place one.
16. As a form-filler, I want the last-used style to persist across page refreshes, so that my preferences survive a browser restart.
17. As a form-filler, I want the last-used style to update the moment I change a property on any annotation, so that the very next annotation I place reflects my latest preference.
18. As a form-filler, I want the font family dropdown to show plain names like "Helvetica — Regular", "Helvetica — Bold", grouped under a "Helvetica" heading, so that I can find the variant I want without decoding PostScript identifiers like `Helvetica-BoldOblique`.
19. As a form-filler, I want the fonts grouped by family in the dropdown (Helvetica, Times, Courier, Symbol), so that I can navigate to the right family quickly.
20. As a form-filler, I want to press Delete or Backspace while a non-editing annotation is selected to delete it, so that I can remove an annotation without leaving the keyboard.
21. As a form-filler, I want the Delete key shortcut to do nothing while I am typing inside an annotation's text area, so that backspacing in a word doesn't accidentally delete the annotation.
22. As a form-filler, I want the Delete key shortcut to be undoable via Ctrl+Z, so that an accidental deletion is recoverable.
23. As a form-filler, I want the auto-save indicator to remain visible at all times in the stable ribbon row, so that I always know whether my work is persisted without searching for a small timestamp.
24. As a form-filler, I want the manual Save button removed or replaced by the always-visible auto-save indicator, so that the ribbon is not cluttered by an action that is functionally identical to what happens automatically.
25. As a form-filler, I want the empty PDF area to show a visually obvious drop zone with a brief 3-step guide ("Open a PDF → Add annotations → Download"), so that the first time I open the app I know exactly what to do.
26. As a form-filler, I want to drag and drop a PDF file onto the empty area to open it, so that I don't have to click a button to start.

## Implementation Decisions

### Two-tier ribbon architecture

The existing `Ribbon` component renders a single flex row. It will be split into two components:

- **PrimaryRibbon** — always mounted; contains Open PDF, tool segment, undo/redo, zoom controls, Preview toggle, and the auto-save indicator. Identical layout whether or not an annotation is selected.
- **FormattingBar** — mounted below `PrimaryRibbon` only when a Text annotation is selected (`selectedAnnotation !== null && selectedAnnotation.kind === 'text'`). Contains all font, style, colour, alignment, and auto-fit controls.

The `App` layout remains: `PrimaryRibbon → (FormattingBar?) → warning banner? → main area`. The `main-area` grid is unchanged.

### Tool segment control

The three tool buttons (Text Box, Move, Image) are wrapped in a containing element styled as a pill/segment control. A small text label outside the pill displays the active mode name. The label is driven by `state.toolMode` using a display-name map:

```
'textbox' → 'Text Box'
'move'    → 'Move'
'image'   → 'Image'
'none'    → absent (or 'Select')
```

No store changes are required.

### Image tool flow change

Currently the Image tool immediately calls `imageFileInputRef.current?.click()`. The new flow:

1. Activating the Image tool dispatches `SET_TOOL_MODE` with `'image'` and sets a "pending image placement" flag — no file picker yet.
2. The cursor changes to crosshair (same as Text Box tool cursor, driven by a CSS class on the PDF area).
3. The user drags a rectangle in the Overlay, which captures `pointerdown → pointermove → pointerup` to define `{x, y, width, height}` in PDF points.
4. On `pointerup`, if the region is large enough (≥ `MIN_SIZE_PTS`), the file picker opens. The drawn region is stored in a transient ref — it is not dispatched to the store until the file is chosen.
5. If the user picks a file, `SET_PENDING_IMAGE` is dispatched followed by `ADD_ANNOTATION` with the stored region's coordinates.
6. If the user cancels the picker (detected by `onChange` not firing after `click`), the transient region ref is cleared and `SET_TOOL_MODE` resets to `'none'`.

This means `SET_PENDING_IMAGE` now fires *after* the region is drawn, not before. The `pendingImageDataUrl` and `pendingImageSourceFileName` fields in the store remain unchanged.

### Preview mode bar

`App.tsx` currently renders `{!previewMode && <Ribbon ... />}`. This condition will render either `<PrimaryRibbon>` (edit mode) or `<PreviewBar>` (preview mode) — never nothing.

`PreviewBar` is a new slim component (~40px) with:
- A left-anchored "← Edit" button that calls `togglePreviewMode`.
- A right-anchored "Download filled PDF" button that calls the same `handleDownload` function already in `App`.
- A centred "Preview" label.

No store changes are needed; `handleDownload` is lifted to `App` (it already is) and passed as a prop to both `PrimaryRibbon` and `PreviewBar`.

### Last-used annotation style

A new `lastUsedStyle` object is persisted in `localStorage` alongside the document. It stores:

```
{ fontFamily, fontSize, color }
```

Bold, italic, underline, and alignment are intentionally excluded — they are typically form-specific rather than personal defaults.

- **Reading**: `ADD_ANNOTATION` in the store reducer reads `lastUsedStyle` from `persistence.ts` to initialise new annotations (falling back to current hard-coded defaults if absent).
- **Writing**: `UPDATE_ANNOTATION` in the reducer checks whether the changed keys include `fontFamily`, `fontSize`, or `color`; if so, it writes the updated values back to `lastUsedStyle` via `persistence.ts`.
- **Persistence module**: A new `saveLastUsedStyle(style)` / `loadLastUsedStyle()` pair is added to `persistence.ts`. The existing `saveDocument` / `loadDocument` interface is unchanged.

### Human-readable font picker

The `PDF_FONTS` constant in `Ribbon` is replaced by a structured data shape:

```
type FontFamily = {
  family: string;          // optgroup label
  variants: { label: string; value: string }[];
};
```

The `<select>` is rewritten to use `<optgroup label={family}>`  containing `<option value={psName}>{label}</option>` entries. The PostScript name (the option `value`) is unchanged — only the display label changes. No downstream changes are needed.

### Delete key shortcut

`AnnotationBox` already listens for arrow keys when selected and not editing. A `Delete` / `Backspace` case is added to the same `handleKeyDown` handler: when matched, dispatch `DELETE_ANNOTATION` for the current annotation's id. The guard `if (isEditing) return;` already prevents triggering during text input.

### Auto-save indicator

The manual `Save` button and its `lastSavedAt` label in the ribbon are replaced by a single persistent pill component in `PrimaryRibbon`:

- Renders "Saved HH:MM" when `lastSavedAt` is set and PDF is within size limits.
- Renders nothing before the first save of the session.
- The pill is always in a fixed position in the ribbon (right of zoom controls), not conditionally rendered after the Save button.

`handleSave` and `lastSavedAt` state remain in `App.tsx` and are passed to `PrimaryRibbon` as props. No store changes.

### Drop zone on empty state

`PdfViewer` renders an empty state when `currentPdfFile` is null. This empty state is extended to:
- Accept `dragover` and `drop` events and dispatch `SET_PDF` when a `.pdf` file is dropped.
- Display a centred card with three numbered steps and the "Open PDF" button.

The existing `Open PDF` button in the ribbon remains unchanged as a secondary path.

## Testing Decisions

**What makes a good test here:** test observable outputs given defined inputs — does the correct component mount/unmount when `selectedAnnotation` changes? Does `ADD_ANNOTATION` populate the right style fields when `lastUsedStyle` is set? Does the `DELETE_ANNOTATION` action fire when Delete is pressed on a selected, non-editing annotation? Avoid testing internal component state or intermediate render steps.

**Modules worth unit-testing in isolation:**

- **Last-used style persistence** — `saveLastUsedStyle` / `loadLastUsedStyle` are pure `localStorage` read/write functions. Test that saving a style and loading it round-trips correctly, and that loading from an empty store returns the default.
- **ADD_ANNOTATION reducer with lastUsedStyle** — a pure reducer test: given a store state where `lastUsedStyle` carries custom values, dispatching `ADD_ANNOTATION` should produce an annotation with those values rather than hard-coded defaults.
- **Delete key dispatch** — render `AnnotationBox` in an integration test with a real store; select the annotation; press Delete; assert `DELETE_ANNOTATION` was dispatched. Guard: assert that pressing Delete while `isEditing` is true does *not* dispatch.
- **Font family data shape** — a unit test that the font family array covers all 14 PDF_FONTS PostScript names and that each variant has a non-empty `label` and a `value` matching a PostScript name in the original list.

**Prior art:** `calcAutoFitFontSize` and the auto-width probe in `AnnotationBox` are the closest existing DOM-measurement helpers; any new DOM probe utilities should follow the same create/measure/remove pattern.

## Out of Scope

- Changing which PostScript fonts are available — only the display names change, not the font set.
- Persisting bold, italic, underline, or alignment as last-used style — only font family, size, and colour are persisted.
- Adding new fonts beyond the existing 14 PostScript PDF fonts.
- Multi-select annotations (selecting and acting on more than one annotation at a time).
- Undo/redo for text changes made inside the edit modal (consistent with the existing domain model where text input is not a structural action).
- Drag-to-reorder annotations in the Sidebar panel.
- Any changes to annotation coordinate model, export logic, or PDF rendering.

## Further Notes

- The `lastUsedStyle` key in localStorage must be namespaced to avoid collisions with the existing document key (e.g. `pdf-form-filler:last-used-style`).
- The `PreviewBar` Download button should share the exact same `handleDownload` implementation path as the ribbon's existing Download button — no duplication of export logic.
- Cancellation detection for the file picker (step 6 of the new Image tool flow) is inherently async: the `<input type="file">` does not fire a cancellation event in all browsers. The most reliable cross-browser approach is to listen for the `window` gaining focus after `input.click()` and checking whether `onChange` fired within a short window. This is a known fragile area and the implementation should document the chosen heuristic clearly.
- The `FormattingBar` must only mount for Text annotations (`kind === 'text'`). Image annotations have no font or style controls; selecting one should render only the `PrimaryRibbon`.
