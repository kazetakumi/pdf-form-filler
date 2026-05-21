# 03 — Dead store cleanup: remove `pendingImage`

Status: needs-triage

## Parent

`.scratch/shell-ux-redesign/PRD.md`

## What to build

Remove the `pendingImage: PendingImage | null` field from `StoreState` and the `SET_PENDING_IMAGE` action from `StoreAction` and the reducer. This state was never wired to the Image tool's actual placement flow, which uses a local `pendingImageRegionRef` in `PdfViewer`. The store field and action are dead code. Removing them reduces the store's surface area before the larger component refactor.

## Acceptance criteria

- [ ] `pendingImage` field is absent from `StoreState`
- [ ] `PendingImage` interface and `SET_PENDING_IMAGE` action type are absent from `AnnotationStore`
- [ ] The reducer no longer handles `SET_PENDING_IMAGE`
- [ ] No code outside the store file dispatches or references `SET_PENDING_IMAGE`
- [ ] TypeScript compiles with zero errors and zero unused-import warnings
- [ ] Image annotation placement still works end-to-end (draw region → file picker → annotation placed)

## Blocked by

None — can start immediately.
