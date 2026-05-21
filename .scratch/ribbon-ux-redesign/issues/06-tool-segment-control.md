# Tool segment control with mode indicator

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Visually group the three mutually exclusive tool buttons (Text Box, Move, Image) inside a pill-shaped segment control in the ribbon, and add a small mode-name label beneath the group that reflects the currently active tool. The label is driven by a `toolMode → display name` map and communicates to the user what clicking the canvas will do. When no tool is active the label is absent (or reads a neutral string). No store changes are required — `state.toolMode` already carries the active mode.

This slice modifies the existing `Ribbon` component in place. The two-tier ribbon split (issue 07) will move the result into `PrimaryRibbon`, so the segment control must be self-contained within its own element so it can be lifted cleanly.

## Acceptance criteria

- [ ] The Text Box, Move, and Image buttons are enclosed in a visually distinct pill/segment container that communicates mutual exclusivity.
- [ ] A mode label below the tool group updates when any tool is activated (e.g. "Text Box", "Move", "Image").
- [ ] When no tool is active (`toolMode === 'none'`), the mode label is absent or shows a neutral state.
- [ ] The active tool button retains its existing `ribbon-btn--active` highlight.
- [ ] All existing tool toggle and disable behaviours are unchanged.

## Blocked by

None — can start immediately.
