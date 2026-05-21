Status: closed
Type: AFK

# 05 — Ribbon text formatting

## What to build

When an annotation is selected, the ribbon shows its text formatting controls: font family (built-in PDF fonts only), font size, bold, italic, underline, text colour, and alignment. Changing any control updates the selected annotation immediately.

## Acceptance criteria

- [ ] Ribbon shows formatting controls when an annotation is selected; controls are disabled when nothing is selected
- [ ] Font family dropdown lists the 14 standard built-in PDF fonts (Helvetica, Times Roman, Courier and their variants)
- [ ] Font size input accepts a numeric value; changing it updates the annotation immediately
- [ ] Bold, italic, and underline buttons toggle their respective styles on the selected annotation
- [ ] Text colour picker opens a colour selector; chosen colour applies to the annotation text
- [ ] Alignment buttons (left, centre, right) update the annotation's text alignment
- [ ] All controls reflect the current values of the selected annotation when it is selected
- [ ] Formatting changes are stored in the annotation's data in the AnnotationStore

## Blocked by

- `04-text-editing-auto-fit`
