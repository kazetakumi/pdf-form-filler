Status: closed
Type: AFK

# 09 — Synchronized selection

## What to build

Selection is bidirectional: clicking an annotation on the PDF canvas highlights both the annotation on the canvas and its corresponding sidebar entry. Clicking a sidebar entry highlights both the entry and the annotation on the canvas. Both use the same colour change to signal the active selection.

## Acceptance criteria

- [ ] Clicking an annotation on the PDF canvas selects it — the annotation on the canvas changes colour and the corresponding sidebar entry changes colour
- [ ] Clicking a sidebar entry selects the annotation — the sidebar entry changes colour and the annotation on the canvas changes colour
- [ ] Only one annotation can be selected at a time — selecting a new one deselects the previous
- [ ] Clicking anywhere on the PDF area outside an annotation deselects the current selection
- [ ] The selection colour is visually distinct from the unselected state and does not obscure the annotation text
- [ ] Selection state is synchronised instantly with no perceptible delay

## Blocked by

- `03-annotation-placement`
- `08-sidebar-panel`
