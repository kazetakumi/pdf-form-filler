# Preview bar with Download CTA

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Replace the current behaviour where entering Preview mode hides the entire ribbon with a slim `PreviewBar` component (~40px tall) that is shown in place of the ribbon while Preview mode is active. The bar contains a left-anchored "← Edit" button that exits Preview mode, a centred "Preview" label, and a right-anchored "Download filled PDF" button. This gives users a persistent orientation anchor and makes the most natural next action (download after verifying) immediately reachable without having to exit Preview first.

`handleDownload` currently lives inside `Ribbon.tsx`. It must be lifted to `App.tsx` and passed as a prop to both the existing `Ribbon` (unchanged behaviour) and the new `PreviewBar`. No export logic changes — the same function is simply accessible from both bars. The `App.tsx` render condition changes from `{!previewMode && <Ribbon>}` to `{previewMode ? <PreviewBar> : <Ribbon>}`.

## Acceptance criteria

- [ ] Entering Preview mode renders the `PreviewBar` instead of hiding the toolbar entirely.
- [ ] The `PreviewBar` is visually distinct from the edit ribbon (different background, centred "Preview" label).
- [ ] Clicking "← Edit" in the `PreviewBar` exits Preview mode and restores the full ribbon.
- [ ] Clicking "Download filled PDF" in the `PreviewBar` exports the filled PDF without requiring the user to exit Preview mode first.
- [ ] The Download button in the `PreviewBar` shares the same export path as the existing ribbon Download button — no duplicated logic.
- [ ] Pressing Escape while in Preview mode still exits Preview mode (existing behaviour preserved).
- [ ] The floating "✕ Exit Preview" chip that previously appeared in the top-right corner is removed.

## Blocked by

None — can start immediately.
