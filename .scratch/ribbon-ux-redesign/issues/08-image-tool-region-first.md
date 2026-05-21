# Image tool: region-first, picker-second

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Invert the Image tool's activation flow so that the user draws the placement region *before* the OS file picker opens, rather than the other way around.

**Current flow:** Click Image button → file picker opens immediately → user picks file → user drags rectangle → image placed.

**New flow:** Click Image button → cursor becomes crosshair (no picker) → user drags rectangle on canvas → file picker opens → user picks file → image placed. Cancelling the file picker discards the drawn rectangle and resets the tool to no active mode.

The Image button in `PrimaryRibbon` (post-issue-07) no longer triggers `imageFileInputRef.current?.click()`. Instead it dispatches `SET_TOOL_MODE` with `'image'` and changes the cursor. The PDF area renders a live ghost rectangle while the user drags (same crosshair cursor class as the Text Box tool). On `pointerup`, if the drawn region meets the minimum size (`MIN_SIZE_PTS`), the coordinates are stored in a transient ref and the file picker opens. If the region is too small, it is discarded and the tool resets.

Cancel detection: after `input.click()`, a `window focus` listener is registered with a short timeout. If `onChange` fires first (user picked a file), the listener is removed and the normal dispatch path runs. If the window regains focus before `onChange` fires (user cancelled), the transient region ref is cleared and `SET_TOOL_MODE` resets to `'none'`. The implementation must document this heuristic with an inline comment noting its known fragility on some mobile browsers.

## Acceptance criteria

- [ ] Clicking the Image tool button changes the cursor to a crosshair without opening the file picker.
- [ ] Dragging a rectangle on the canvas while the Image tool is active renders a live ghost outline showing the region being drawn.
- [ ] Releasing the pointer after drawing a region of sufficient size opens the OS file picker.
- [ ] After the user picks a file, the image annotation is placed at the coordinates of the drawn rectangle.
- [ ] Cancelling the file picker (closing it without selecting a file) discards the drawn rectangle and returns to no active tool — no empty annotation is created, no ghost outline remains.
- [ ] Releasing the pointer with a region smaller than `MIN_SIZE_PTS` in either dimension discards the region without opening the picker.
- [ ] The image annotation's aspect ratio and placement match the drawn rectangle as before.
- [ ] The existing behaviour of the Text Box tool and Move tool is unaffected.

## Blocked by

`.scratch/ribbon-ux-redesign/issues/07-two-tier-ribbon-split.md` — the Image button now lives in `PrimaryRibbon`; this slice modifies that component's click handler and the Overlay's drag-rect interaction.
