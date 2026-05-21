# PDF Form Filler

A browser-based tool for overlaying positioned text boxes on top of any uploaded PDF, then exporting a new PDF with the text baked in. Entirely client-side — no server, no accounts.

## Language

**Document**:
A PDF file and its associated annotations, persisted as a unit in localStorage.
_Avoid_: File, project, session

**Auto-save**:
Silent, automatic persistence of the current **Document** to localStorage triggered on every annotation mutation. Requires no user action. Disabled when the PDF exceeds 5 MB.
_Avoid_: Background save, implicit save

**Save indicator**:
A timestamp label in the ribbon showing when the **Document** was last persisted ("Saved 12:34 PM"). Updated after every auto-save and every manual save. Absent until the first save of the session.
_Avoid_: Save status, last modified

**Manual save**:
An explicit user-triggered save via the ribbon Save button or Ctrl+S. Functionally identical to **auto-save** but provides user-visible confirmation via the **Save indicator**.
_Avoid_: Force save, explicit save

**Annotation**:
A single positioned overlay item placed on top of a PDF page. An annotation is either a **Text annotation** or an **Image annotation**. All annotations share position, dimensions, and page membership. Text annotations additionally carry text content and font settings. Image annotations additionally carry an embedded image file.
_Avoid_: Text box, field, element, overlay item

**Text annotation**:
An **Annotation** variant that displays user-entered text. Supports auto-width, auto-fit, font settings, and inline editing. Created with the **Text Box tool**.
_Avoid_: Text box, text field, text overlay

**Image annotation**:
An **Annotation** variant that displays an embedded raster image (PNG or JPEG) scaled to fill its bounding rectangle. Always **Width-locked** — placement requires a click-and-drag gesture; single-click placement is not supported. Resize handles preserve the aspect ratio by default. Created with the **Image tool**. The sidebar entry shows `[IMG]` plus the source filename as its preview label.
_Avoid_: Image overlay, picture, stamp

**Overlay**:
The transparent layer rendered on top of the PDF canvas that displays all annotations for the currently visible pages.
_Avoid_: Canvas layer, text layer, annotation layer

**Auto-fit**:
A per-annotation property. When **Auto-width** is active (not width-locked), `autoFit` is ignored — the box grows to fit the text so font shrinking is never needed. Once the annotation becomes **Width-locked**, `autoFit` resumes its normal role: ON shrinks the font to keep all text visible within the fixed bounds; OFF grows the annotation upward to accommodate text.
_Avoid_: Text fit, shrink-to-fit, auto-resize

**Bottom-left anchor**:
The reference corner of an annotation is its bottom-left. When text content causes the annotation to grow, the bottom edge and left edge stay fixed — the box expands rightward (width) first, stopping at the PDF page's right edge, then wraps and expands upward (height). Inside the box, text is always bottom-aligned: the most recently typed line sits at the bottom, earlier lines stack above it. If text is deleted, width and height shrink back to fit the remaining content.
_Avoid_: Top-left anchor, top anchor, normal flow

**Auto-width**:
The default growth mode for an annotation. The annotation's width expands rightward to fit the current single-line text content, capped at the PDF page's right edge. When the cap is reached, text wraps and the annotation grows upward instead. Width shrinks when text is deleted. Auto-width is permanently disabled for an annotation once the user manually resizes it via a handle — after that, the width is fixed and only text-driven height growth (upward) continues.
_Avoid_: Dynamic width, flexible width, auto-size

**Width-locked**:
An annotation whose **Auto-width** has been permanently disabled by a manual resize. Width remains at whatever value the user set; height continues to grow upward as text content increases.
_Avoid_: Fixed-width, pinned-width, manual-width

**Sidebar panel**:
The right-side list showing all annotations in the current document. Each entry displays the annotation's number, page, and text preview. Selecting an entry synchronises with the canvas — both highlight to indicate the active selection.
_Avoid_: Layers panel, annotation list, right panel

**Text Box tool**:
The ribbon mode that enables **Text annotation** placement. A single click creates a minimum-size annotation with **Auto-width** enabled. Click-and-drag creates a **Width-locked** annotation at the drawn size — the drag gesture is treated as an explicit resize, so auto-width never activates for that annotation. Must be explicitly selected in the ribbon before placement is possible.
_Avoid_: Insert mode, draw mode, add tool

**Image tool**:
The ribbon mode that enables **Image annotation** placement. Clicking it opens a file picker (PNG or JPEG only); after selecting a file, the user drags a rectangle on the PDF canvas to place and size the image. Single-click placement is not supported. The image scales to fill the drawn rectangle with aspect ratio locked. Must be explicitly selected in the ribbon before placement is possible.
_Avoid_: Insert image, add image, stamp tool

**Move tool**:
The ribbon mode that enables repositioning of a selected annotation via drag or arrow keys. Works on both **Text annotations** and **Image annotations**.
_Avoid_: Drag mode, reposition tool

**Preview mode**:
A read-only view of the **Document** where the **Overlay** is replaced by a static canvas rendering of all annotations (text and image) as they will appear in the exported PDF. No handles, borders, or editing chrome are shown. Activated by the Preview toggle button in the ribbon; deactivated by clicking it again. Entering **Preview mode** deactivates any active tool. Activating any tool exits **Preview mode**.
_Avoid_: View mode, read-only mode, export preview

**Edit mode**:
The default state of the app when **Preview mode** is not active. All annotation interactions (place, move, resize, edit, delete) are available.
_Avoid_: Normal mode, default mode

**Move action** (sidebar):
The Move button in the **Sidebar panel** entry is a shortcut that selects the annotation, scrolls the canvas to bring it into view, and activates the **Move tool** ribbon mode — so the user can immediately drag the annotation without manually switching tools.
_Avoid_: Reorder, position dialog

**Zoom level**:
A view-only multiplier applied to the PDF page render width. Expressed as a percentage (50%–200%), in 25% increments. "Zoom to Fit" resets the zoom level so the page fills the available horizontal width of the PDF area (fit-to-width). Zoom level is session-only — it is not persisted and resets when a new PDF is opened.
_Avoid_: Scale, magnification, fit-to-page

**Structural action**:
Any operation that mutates the annotation list — place, move, resize, or delete. Tracked in the undo/redo stack. Text input within an annotation is not a structural action.
_Avoid_: Edit action, undoable action

## Relationships

- A **Document** contains zero or more **Annotations**
- An **Annotation** belongs to exactly one page of its **Document**
- The **Overlay** renders all **Annotations** belonging to the currently visible pages
- Selecting an **Annotation** highlights both its position in the **Overlay** and its entry in the **Sidebar panel** simultaneously
- The **Text Box tool**, **Image tool**, and **Move tool** are mutually exclusive ribbon modes
- **Preview mode** and all tool modes are mutually exclusive — activating one deactivates the other
- An **Image annotation** is always **Width-locked** and aspect-ratio-preserving; it has no **Auto-width** or **Auto-fit** properties
- The **Sidebar panel** entry for an **Image annotation** shows `[IMG]` and the source filename; no text preview

## Example dialogue

> **Dev:** "When the user clicks on the PDF, do we always create an annotation?"
> **Domain expert:** "No — only when the **Text Box tool** is active. Clicking with no tool selected does nothing."

> **Dev:** "If auto-fit is on and the user makes the annotation smaller, what happens?"
> **Domain expert:** "The font size shrinks to fit. The **annotation** bounds don't change — only the font size."

> **Dev:** "When the user selects an annotation in the sidebar panel, does the page scroll to it?"
> **Domain expert:** "Yes — the PDF scrolls to bring the **annotation** into view, and both the canvas and the **sidebar panel** entry highlight."

**Edit modal**:
A centered overlay dialog triggered by the Edit button in the **Sidebar panel**. Contains a full-width textarea pre-filled with the annotation's current text. Saving commits the text; cancelling discards changes. Only one Edit modal can be open at a time. Double-clicking an annotation on the canvas still enters inline edit mode — both entry points coexist.
_Avoid_: Properties panel, text editor, popup

## Flagged ambiguities

- "text box" was used interchangeably throughout planning — resolved: the canonical term is **Annotation**. "Text box" appears only in the UI label for the **Text Box tool**.
- "edit" in the sidebar entry context was previously defined as inline canvas activation — resolved: it now opens the **Edit modal**.
- "previous mode" in feature planning — resolved: the canonical term is **Preview mode**. "Previous" was a user typo.
- "Annotation" previously meant only text — resolved: **Annotation** is now the parent concept covering both **Text annotation** and **Image annotation**.
