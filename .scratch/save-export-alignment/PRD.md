# PRD: Save Indicator, Manual Save & Export Alignment Fix

Status: needs-triage

---

## Problem Statement

Users have two pain points when working with the PDF Form Filler:

1. **No visibility into save state.** Auto-save to localStorage fires silently on every annotation mutation, but there is no indication to the user that their document has been persisted. Users have no way to know whether their work is safe, which erodes trust — especially when they are about to close the tab.

2. **Exported text is vertically misaligned.** When a filled PDF is downloaded, text inside each annotation appears shifted upward compared to its position in the canvas. The canvas renders text bottom-aligned (bottom-left anchor), but the export renders text from the top of the annotation box downward. For a typical single-line annotation the text lands at roughly the vertical centre of the annotation box rather than at the bottom, producing a visible mismatch between what the user sees on screen and what lands in the file.

---

## Solution

1. **Save indicator + manual save.** Add a "Saved HH:MM AM/PM" timestamp label to the ribbon that updates after every auto-save and every manual save. Add a Save button next to the Download button and wire Ctrl+S to the same action. Both paths trigger the existing persistence logic and refresh the timestamp.

2. **Bottom-aligned export.** Fix the PDF export to place text at the bottom of each annotation box (matching the bottom-left anchor model), so the exported file matches what the user sees on the canvas.

---

## User Stories

1. As a user, I want to see a "Saved HH:MM AM/PM" label in the ribbon so that I know my document has been persisted and it is safe to close the tab.
2. As a user, I want the save timestamp to update automatically when my annotations change so that I can see at a glance how recent the last save was.
3. As a user, I want a Save button in the ribbon so that I can explicitly trigger a save and get immediate confirmation.
4. As a user, I want to press Ctrl+S to save so that I can use the keyboard shortcut I already rely on in other tools.
5. As a user, I want the Save button to be disabled when no PDF is open so that I cannot trigger a meaningless action.
6. As a user, I want the save timestamp to be absent before the first save of the session so that I am not shown a stale or misleading time.
7. As a user, I want the save timestamp to update even when auto-save fires (not only on manual save) so that the indicator reflects the actual last-saved moment regardless of how the save was triggered.
8. As a user, I want the text in my downloaded PDF to appear at the bottom of each annotation box so that the exported file matches what I saw on the canvas.
9. As a user, I want single-line annotations to export with the text sitting at the bottom of the annotation box, matching the bottom-left anchor I see while editing.
10. As a user, I want multi-line annotations to export with the last (most recent) line at the bottom and earlier lines stacking upward, matching the canvas behaviour.
11. As a user, I want left-aligned, centre-aligned, and right-aligned annotations to all export with their text at the bottom of the annotation box so that horizontal and vertical alignment are both preserved.
12. As a user, I want auto-fit annotations to export with the effective (shrunk) font size correctly positioned at the bottom of the annotation box.
13. As a user, I want the exported text baseline to have consistent bottom padding so that text does not sit flush against the box edge.
14. As a user, I want the save state to survive a page refresh so that reopening the tab restores my work and immediately shows the saved timestamp.

---

## Implementation Decisions

### Modules to modify

**Ribbon** — Add a Save button (placed adjacent to the Download button) and a save timestamp label. The ribbon receives an `onSave` callback and a `lastSavedAt` timestamp prop from the parent. The ribbon is responsible only for rendering; it does not call the persistence layer directly.

**App (AppInner)** — Owns `lastSavedAt: Date | null` state. Wraps the existing `saveDocument` call in a shared `handleSave` function that also updates `lastSavedAt`. Auto-save continues to fire on every annotation/PDF change via the existing `useEffect`, now through `handleSave`. A `keydown` listener on `window` intercepts Ctrl+S / Cmd+S and calls `handleSave`. Passes `onSave` and `lastSavedAt` down to Ribbon.

**PDF export (exportPdf function)** — Change vertical line positioning from top-down to bottom-up. Currently: first line is placed near the top of the annotation box and subsequent lines descend. Corrected: compute the baseline of the last line as `pdfLibY + bottomPadding`, then offset each preceding line upward by `lineHeight`. Lines that would fall above the top of the annotation box are clipped. The horizontal alignment logic (`annotation.align`) is already correct and remains unchanged.

### Interfaces

- `Ribbon` gains two new props: `onSave: () => void` and `lastSavedAt: Date | null`.
- The formatted time string ("Saved 12:34 PM") is derived inside Ribbon from `lastSavedAt` using `Date.toLocaleTimeString`.
- No changes to the `Annotation` type, the `StoreState`, or the `saveDocument` / `loadDocument` signatures.

### Architectural notes

- The manual save and auto-save share exactly one persistence code path (`handleSave`). There is no separate "force save" branch.
- The Ctrl+S listener lives in `AppInner` alongside the auto-save effect — not in Ribbon — so that it has direct access to `state.currentPdfFile` and `state.annotations` without prop-drilling.
- The save timestamp is session-only UI state (`useState`). It is not persisted and resets to `null` on page reload (the persisted document is still restored, but the user must trigger a save to see a fresh timestamp).

---

## Testing Decisions

**What makes a good test here:** test observable outputs from a given input, not internal call sequences. For the export fix, that means: given a known annotation with specific coordinates and text, assert that the drawn baseline Y values in the resulting PDF match the expected bottom-aligned positions. For the save indicator, that means: given a save event, assert that the timestamp label renders with an updated time.

**Modules to test:**

- **PDF export vertical alignment** — This is the highest-value target. `exportPdf` is a pure async function (file bytes + annotations → PDF bytes) with no DOM or React dependencies, making it straightforwardly unit-testable with a minimal synthetic PDF and a known annotation. Assert that `page.drawText` is called with a `y` value that corresponds to bottom-aligned positioning, not top-aligned.

- **Save timestamp formatting** — Unit-test the time-formatting logic (the `Date → "Saved HH:MM AM/PM"` derivation) in isolation from React rendering.

**Prior art:** No existing tests in the project. These would be the first. A Vitest configuration (already supported by Vite 8) with a minimal `@pdf-lib` fixture would cover the export case without a browser.

---

## Out of Scope

- Persisting the `lastSavedAt` timestamp across page reloads (it is session-only UI state).
- A "saving…" in-progress indicator during the async `saveDocument` call (the call is fast enough on typical annotation counts that a spinner adds no value).
- Any changes to the Move tool, Move button, or sidebar Move action.
- Handling the >5 MB PDF case differently — the existing warning banner and skip-save behaviour are unchanged.
- Export alignment for horizontal text positioning — `annotation.align` (left / centre / right) is already correct in the export and is not changed.
- Support for fonts that require external embedding — the export continues to use standard PDF fonts only (see ADR-0002).

---

## Further Notes

- The bottom-padding constant in the export (`pdfLibY + 2`) mirrors the `padding: '2px 4px'` already applied to annotation boxes on the canvas, maintaining visual consistency between on-screen and exported positions.
- The `lastSavedAt` timestamp uses the local clock via `new Date()` — no UTC normalisation is needed since it is display-only and session-scoped.
- The existing 5 MB guard in `saveDocument` means the Save button and Ctrl+S will silently no-op for oversized PDFs, consistent with the current auto-save behaviour. The existing warning banner already communicates this to the user.
