# 01 — Annotation type refactor

Status: closed

---

## Parent

`.scratch/preview-mode-and-image-annotations/PRD.md`

## What to build

Convert `Annotation` from a single interface to a discriminated union on a `kind` field. `kind: 'text'` carries all existing text-specific fields unchanged. `kind: 'image'` carries `imageDataUrl: string`, `sourceFileName: string`, and `aspectRatio: number`; it has no font, autoFit, or widthLocked fields. Add `'image'` as a valid value to `ToolMode`. Update the persistence migration so that any saved annotation record without a `kind` field is loaded as `kind: 'text'` — the same defensive migration pattern already used for `widthLocked`. No visible UI changes in this slice.

## Acceptance criteria

- [ ] `Annotation` is a TypeScript discriminated union; the TypeScript compiler enforces that image-specific fields are only accessible after narrowing on `kind === 'image'` and text-specific fields only after `kind === 'text'`
- [ ] `ToolMode` includes `'image'` as a valid value
- [ ] Loading a persisted document whose annotation records lack a `kind` field produces annotations with `kind: 'text'` — no runtime error, no data loss
- [ ] All existing functionality (place text annotation, move, resize, delete, undo, redo, export, save/load) works identically after the refactor
- [ ] No TypeScript errors (`tsc --noEmit` passes)

## Blocked by

None — can start immediately
