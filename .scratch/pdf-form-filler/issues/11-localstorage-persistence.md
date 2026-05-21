Status: closed
Type: AFK

# 11 — localStorage persistence

## What to build

The current document (PDF bytes + annotation JSON) is saved to localStorage automatically on every change, and loaded on app start. If the PDF file exceeds ~5MB, the user is warned and the file is not saved. When a new PDF is opened, the previous document is replaced.

## Acceptance criteria

- [ ] Annotation changes are saved to localStorage automatically (on every structural action and text edit)
- [ ] On app start, if a saved document exists in localStorage, it is loaded and displayed
- [ ] The PDF bytes are stored in localStorage alongside the annotation JSON
- [ ] If the PDF file size exceeds 5MB, a visible warning is shown and the file is not persisted (the user can still work in-session but will lose the document on page refresh)
- [ ] Opening a new PDF replaces the current document in localStorage
- [ ] If localStorage is unavailable or full, a graceful error message is shown
- [ ] The stored annotation data uses PDF point coordinates (not screen pixels)

## Blocked by

- `04-text-editing-auto-fit`
