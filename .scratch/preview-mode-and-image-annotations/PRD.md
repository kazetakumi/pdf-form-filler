# PRD: Preview Mode and Image Annotations

Status: needs-triage

---

## Problem Statement

Users working with the PDF Form Filler face two gaps in the current toolset:

1. **No way to preview the final output without exporting.** The only way to see what the finished PDF will look like is to download it. Annotation handles, borders, and selection chrome are always visible during editing, making it hard to judge whether the content is well-positioned relative to the underlying form.

2. **Text-only annotations.** Many form-filling workflows require placing images — signatures, stamps, logos, or photographs — directly onto a PDF. Currently, only text annotations exist, so any image content must be handled outside the tool.

## Solution

Two coordinated additions to the app:

1. **Preview mode** — a ribbon toggle that switches the document view from edit mode (interactive annotations with handles) to a read-only rendering that shows annotations exactly as they will appear in the exported PDF. No handles, no selection borders, no chrome. Toggling back restores full edit mode instantly.

2. **Image annotation** — a new annotation type placed via an **Image tool** in the ribbon. The user activates the tool, picks a PNG or JPEG file, then drags a rectangle on the PDF canvas to place and size the image. The image scales to fill the drawn bounds with aspect ratio locked. Image annotations participate in the same move, resize, delete, undo/redo, sidebar, persistence, and export pipeline as text annotations.

## User Stories

1. As a form-filler, I want a Preview button in the ribbon, so that I can see the PDF as it will look when exported without leaving the app.
2. As a form-filler, I want the Preview button to toggle edit mode back on when I click it again, so that I can switch between reviewing and editing in a single click.
3. As a form-filler, I want all annotation handles, borders, and selection highlights hidden in preview mode, so that I can judge layout without visual noise.
4. As a form-filler, I want image annotations to appear in preview mode at their placed position and size, so that I can confirm image placement before exporting.
5. As a form-filler, I want text annotations to appear in preview mode exactly as they will in the export, so that what I see in preview matches the downloaded PDF.
6. As a form-filler, I want entering preview mode to deactivate any active tool (Text Box, Image, Move), so that I don't accidentally create or move annotations while previewing.
7. As a form-filler, I want activating any tool to automatically exit preview mode, so that switching back to editing is seamless.
8. As a form-filler, I want an Image tool button in the ribbon, so that I can enter image placement mode the same way I enter text box placement mode.
9. As a form-filler, I want clicking the Image tool to open a file picker, so that I can select the image I want to place before drawing its position.
10. As a form-filler, I want to be able to select PNG and JPEG files in the image picker, so that the most common raster image formats are supported.
11. As a form-filler, I want to drag a rectangle on the PDF canvas after selecting an image, so that I can precisely control where and how large the image appears.
12. As a form-filler, I want single-click placement to be unavailable for image annotations, so that I always have explicit control over the image's bounding rectangle.
13. As a form-filler, I want image annotations to scale their content to fill the drawn rectangle, so that the image always occupies exactly the space I defined.
14. As a form-filler, I want resize handles on image annotations, so that I can adjust the size after placement.
15. As a form-filler, I want the aspect ratio to be preserved when I resize an image annotation, so that the image is never distorted.
16. As a form-filler, I want image annotations to be moveable with the Move tool, so that I can reposition them using the same workflow as text annotations.
17. As a form-filler, I want image annotations to appear in the Sidebar panel, so that I can manage them alongside text annotations.
18. As a form-filler, I want the Sidebar entry for an image annotation to show `[IMG]` and the source filename, so that I can identify which image is which at a glance.
19. As a form-filler, I want image annotations to be included when I click Download, so that the exported PDF contains my placed images baked in.
20. As a form-filler, I want image annotations to be saved to localStorage automatically, so that my images survive a page refresh.
21. As a form-filler, I want image annotations to participate in undo and redo, so that placing or deleting an image is reversible.
22. As a form-filler, I want to delete image annotations from the Sidebar, so that I can remove a placed image without needing a separate tool.
23. As a form-filler, I want the Image tool to deactivate after I place an image, so that I don't accidentally place a second copy.
24. As a form-filler, I want the Image tool button in the ribbon to be mutually exclusive with the Text Box and Move tools, so that only one tool is ever active at a time.
25. As a form-filler, I want the Image tool to be disabled when no PDF is loaded, so that the ribbon state is consistent with the rest of the tools.

## Implementation Decisions

### Annotation type becomes a discriminated union

The `Annotation` interface is split into a discriminated union on a new `kind` field:

- `kind: 'text'` — carries all existing text-specific fields (`text`, `fontFamily`, `fontSize`, `bold`, `italic`, `underline`, `color`, `align`, `autoFit`, `widthLocked`)
- `kind: 'image'` — carries `imageDataUrl: string` (base64 data URL), `sourceFileName: string`, and `aspectRatio: number` (width ÷ height at placement time). Has no `autoFit`, no `widthLocked` toggle, no font fields. Always treated as width-locked.

Existing persisted annotations without a `kind` field must be migrated to `kind: 'text'` on load (same migration pattern already used for `widthLocked`).

### ToolMode gains `'image'`

`ToolMode` becomes `'none' | 'textbox' | 'move' | 'image'`. All three named modes remain mutually exclusive.

### Preview mode lives in ViewStateContext

Preview mode is a view-only state (no document mutation, not persisted, resets on PDF change) — it belongs in `ViewStateContext` alongside zoom level, not in the annotation store. `ViewStateContext` gains a `previewMode: boolean` and `togglePreviewMode()`. Entering preview mode via `togglePreviewMode()` also dispatches `SET_TOOL_MODE: 'none'` to clear any active tool.

### Ribbon additions

- A **Preview** button is added to the ribbon, toggling `previewMode`. It renders with the active style when preview is on.
- An **Image** button is added alongside Text Box and Move. It is accompanied by a hidden `<input type="file" accept="image/png,image/jpeg">`. Clicking Image triggers the file picker; after selection, the tool becomes active and the user draws a placement rectangle on the canvas.
- When `previewMode` is true, the Text Box, Image, and Move buttons are visually inactive (any active tool was already cleared on preview entry).
- Font/formatting controls in the ribbon are not shown for selected image annotations (image annotations have no text properties).

### Overlay behaviour in preview mode

In preview mode, the Overlay renders all annotations but with `pointerEvents: 'none'` on the entire overlay container, no selection highlights, and no resize handles. `AnnotationBox` receives a `previewMode` prop to suppress interactive chrome.

### Image rendering on canvas

Image annotations render as `<img>` elements inside `AnnotationBox`, positioned and sized to exactly fill the annotation's bounding box. `object-fit: fill` is used (aspect ratio is already baked into the annotation dimensions at placement time, so no CSS cropping is needed).

### Image rendering in export

`pdfExport.ts` detects `kind === 'image'` annotations and embeds them using `pdf-lib`'s `embedPng` or `embedJpg` (chosen by sniffing the `imageDataUrl` prefix for `image/png` vs `image/jpeg`). The image is drawn at the annotation's coordinates using `page.drawImage`, with the same top-to-bottom coordinate inversion already applied to text annotations.

### Aspect-ratio-locked resize handles

The existing resize handle logic in `AnnotationBox` is extended for image annotations: when a handle is dragged, the opposite dimension is recomputed from `aspectRatio` to maintain proportionality. The `aspectRatio` is stored at placement time (`width / height` of the drawn rectangle) and never mutated after that.

### Persistence

`imageDataUrl` is a base64 data URL string — it serialises to JSON without any additional encoding. The existing localStorage schema (PDF base64 + annotations array) requires no structural change. The 5 MB auto-save guard already limits total payload size.

### Sidebar

The `Sidebar` component checks `ann.kind` to render the preview label. For `'image'` annotations it renders `[IMG] {sourceFileName}`; for `'text'` annotations it renders the existing text preview. The Edit button is hidden for image annotations (there is no text to edit). Move and Delete remain available.

## Testing Decisions

Good tests for this feature verify observable behaviour through the component/module's public interface — not implementation details like state shape or internal dispatch sequences.

### What makes a good test here

- For export logic: pass a real (minimal) PDF bytes + a list of annotations, assert the output PDF contains the expected content at the expected coordinates. Do not assert on intermediate variables or font cache internals.
- For type narrowing: assert that functions which accept `Annotation` correctly handle both `'text'` and `'image'` variants without runtime errors.
- For preview mode: assert that the overlay's `pointerEvents` value changes when preview mode is toggled, not that a specific internal boolean was set.

### Modules worth testing

- **`pdfExport`** — the deepest, most logic-dense module. Image embedding adds a new code path (embedPng/embedJpg + drawImage) that is easy to regress. A test that exports a PDF with one image annotation and verifies the output bytes parse as a valid PDF with an embedded XObject is high-value.
- **`Annotation` migration in `persistence`** — the `kind: 'text'` default migration for old records is a correctness invariant. A unit test that passes a saved record without `kind` and asserts the loaded annotation has `kind: 'text'` is low-cost and high-confidence.
- **Aspect-ratio lock** — the resize computation (given a handle drag delta + stored `aspectRatio`, assert the resulting width/height pair maintains the ratio within floating-point tolerance) is pure logic and easy to test in isolation.

There are no existing tests in the codebase to use as prior art. New tests should be co-located with the module they test (`*.test.ts` alongside the source file) and use Vitest (already implied by the Vite setup).

## Out of Scope

- SVG, GIF, WebP, or any image format other than PNG and JPEG.
- Shift-drag to temporarily unlock aspect ratio during resize.
- Opacity or blending mode controls for image annotations.
- Cropping image annotations after placement.
- Edit modal for image annotations (there is no text to edit).
- Image annotations in the undo stack for text edits (consistent with existing behaviour: text input is not a structural action).
- Printing directly from the app (export to PDF and print externally).

## Further Notes

- `pdf-lib`'s `embedPng` / `embedJpg` require the raw image bytes, not a data URL. The export function must strip the `data:image/...;base64,` prefix and decode the base64 string to a `Uint8Array` before embedding.
- The 5 MB auto-save guard applies to the combined payload. Large images stored as base64 (≈33% overhead) can push the document over the limit even when the PDF itself is small. The existing warning banner already handles this case — no new UI is needed.
- `ViewStateContext` currently only exposes zoom state. Adding `previewMode` to it is consistent with its role as the view-only (non-persisted) state container.
