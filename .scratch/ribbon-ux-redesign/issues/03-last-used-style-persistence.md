# Last-used annotation style persistence

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Persist the user's most recently used font family, font size, and text colour in `localStorage` so that every new annotation is pre-populated with those values instead of hard-coded defaults. When a user changes any of those three properties on an existing annotation, the updated value is immediately written as the new default. Bold, italic, underline, and alignment are intentionally excluded — they are form-specific, not personal style defaults.

Two new functions are added to `persistence.ts`: `saveLastUsedStyle` and `loadLastUsedStyle`. The `ADD_ANNOTATION` reducer action reads from `loadLastUsedStyle()` to seed new annotations. The `UPDATE_ANNOTATION` reducer action writes back to `saveLastUsedStyle` whenever `fontFamily`, `fontSize`, or `color` appear in the changed keys. The existing `saveDocument` / `loadDocument` interface is unchanged.

The localStorage key must be namespaced (e.g. `pdf-form-filler:last-used-style`) to avoid collisions with the existing document key.

## Acceptance criteria

- [ ] A newly placed annotation inherits the `fontFamily`, `fontSize`, and `color` from the last annotation the user edited those properties on.
- [ ] The last-used style survives a page refresh.
- [ ] Changing `fontFamily`, `fontSize`, or `color` on any annotation immediately updates the persisted default so the next annotation placed reflects the change.
- [ ] Changing `bold`, `italic`, `underline`, or `align` does not update the persisted default.
- [ ] When no last-used style is found in localStorage (first-ever session), annotations are created with the existing hard-coded defaults (Helvetica, 12pt, black).
- [ ] `saveLastUsedStyle` / `loadLastUsedStyle` round-trip correctly: save then load returns the saved value.

## Blocked by

None — can start immediately.
