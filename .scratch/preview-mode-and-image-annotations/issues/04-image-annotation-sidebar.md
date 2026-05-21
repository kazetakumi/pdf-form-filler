# 04 — Image annotation: sidebar

Status: closed

---

## Parent

`.scratch/preview-mode-and-image-annotations/PRD.md`

## What to build

Extend the Sidebar panel to display image annotations correctly. Each image annotation entry shows `[IMG] {sourceFileName}` as its preview label instead of a text excerpt. The Edit button is hidden for image annotations (there is no text to edit). The Move and Delete buttons remain present and functional, using the existing code paths unchanged.

## Acceptance criteria

- [ ] A placed image annotation appears in the Sidebar panel
- [ ] The sidebar entry for an image annotation shows `[IMG]` followed by the source filename
- [ ] No Edit button is shown for image annotation entries
- [ ] Clicking Move on an image annotation entry selects it, scrolls the canvas to it, and activates the Move tool — identical to the text annotation Move action
- [ ] Clicking Delete on an image annotation entry removes it from the canvas and the sidebar — identical to the text annotation Delete action
- [ ] Text annotation entries are visually and functionally unchanged
- [ ] No TypeScript errors (`tsc --noEmit` passes)

## Blocked by

- `03-image-tool-placement-canvas-render.md`
