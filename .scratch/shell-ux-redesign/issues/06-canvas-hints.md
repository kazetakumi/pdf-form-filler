# 06 — Canvas hint system

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Render a small, non-interactive guidance label inside the PDF canvas area when a placement tool is active, telling the user exactly what gesture to perform. The hint disappears after the first successful annotation placement in the current tool session, or when the tool is deactivated.

- **Text Box tool active:** "Click to add text · Drag to set width"
- **Image tool active:** "Drag to place an image"

The hint is absolutely positioned near the top of the PDF canvas container, overlaid on the PDF, with `pointer-events: none`. Its visibility is controlled by UI-local state (a `boolean` per tool session) — it does not touch the annotation store.

## Acceptance criteria

- [ ] Activating the Text Box tool shows the hint "Click to add text · Drag to set width" in the canvas
- [ ] Activating the Image tool shows the hint "Drag to place an image" in the canvas
- [ ] The hint disappears after the first annotation is successfully placed with that tool
- [ ] The hint disappears when the tool is deactivated (tool switched away or Escape pressed) without placing an annotation
- [ ] The hint reappears if the tool is re-activated in the same session (i.e. state resets per tool activation)
- [ ] The hint element has `pointer-events: none` and does not intercept canvas mouse events
- [ ] No hint is shown when the Select tool or Move tool is active

## Blocked by

- `04-grid-shell-header-toolbar.md` — the canvas area structure must be in place
