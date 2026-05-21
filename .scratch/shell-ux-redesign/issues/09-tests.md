# 09 — Tests: ToolMode machine, font composer, PropertiesPanel, drop zone

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Add the first test infrastructure to the project and write four test suites covering the modules identified in the PRD. Tests validate externally observable state and DOM output — not internal CSS class names, action type strings, or component implementation details.

**Framework setup:** Install and configure a test runner (Vitest is the natural choice given the Vite build) and React Testing Library. No prior test infrastructure exists.

**Suite A — ToolMode state machine:**
Dispatch actions against the reducer directly and assert on the resulting `toolMode` value.
- Initial state is `'select'`
- Setting tool mode to `'textbox'`, `'image'`, `'move'` works correctly
- `SET_PDF` resets tool mode to `'select'`
- The Escape-to-select keyboard handler (unit-testable by calling the handler function) returns `'select'` from any mode

**Suite B — Font composer (`composePdfFontName`):**
Pure function — no React needed.
- All 12 combinations of `(Helvetica | Times | Courier) × bold × italic` produce the correct PostScript string
- Key irregular cases: `Times + !bold + !italic → 'Times-Roman'`, `Helvetica + !bold + italic → 'Helvetica-Oblique'`, `Courier + bold + italic → 'Courier-BoldOblique'`

**Suite C — PropertiesPanel view switching:**
Render `PropertiesPanel` inside the store provider.
- When no annotation is selected, the annotation list is visible and the formatting controls are not
- When a Text annotation is selected, the formatting controls are visible and the annotation list is not
- The panel's rendered width does not change between the two states (measure `offsetWidth`)

**Suite D — Clickable drop zone:**
Render `PdfViewer` (or the drop zone card in isolation if extracted) and assert that clicking the card element triggers the file input's click method.

## Acceptance criteria

- [ ] Vitest (or equivalent) and React Testing Library are installed and configured
- [ ] `npm test` (or equivalent) runs all suites and exits 0
- [ ] Suite A: all ToolMode state transitions pass
- [ ] Suite B: all 12 `composePdfFontName` mappings pass, including the three irregular cases
- [ ] Suite C: PropertiesPanel renders the correct view for each selection state; width does not change
- [ ] Suite D: clicking the drop zone card triggers the file input

## Blocked by

- `01-toolmode-select.md`
- `02-clickable-drop-zone.md`
- `05-properties-panel.md` — `composePdfFontName` and `PropertiesPanel` must exist
