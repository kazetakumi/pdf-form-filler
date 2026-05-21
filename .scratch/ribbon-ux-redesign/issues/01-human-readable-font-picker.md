# Human-readable font picker

Status: closed

## Parent

`.scratch/ribbon-ux-redesign/PRD.md`

## What to build

Replace the flat `PDF_FONTS` string array in the ribbon with a grouped data structure that maps PostScript font identifiers to human-readable family names and weight labels. The font `<select>` renders `<optgroup>` elements (one per family) containing `<option>` elements whose visible label is plain English (e.g. "Bold Italic") but whose `value` remains the PostScript name (e.g. `Helvetica-BoldOblique`). Nothing downstream of the select changes — the store, export pipeline, and annotation schema are untouched.

## Acceptance criteria

- [ ] The font dropdown shows four family groups: Helvetica, Times, Courier, and Symbol/ZapfDingbats.
- [ ] Each variant within a family has a plain weight label (Regular, Bold, Italic, Bold Italic, Oblique, Bold Oblique) rather than a PostScript identifier.
- [ ] The `value` of every `<option>` is unchanged from the original PostScript name so that existing saved annotations continue to render correctly.
- [ ] All 14 original PostScript font names are still present in the dropdown.
- [ ] Selecting a variant updates the annotation's `fontFamily` in the store identically to before.

## Blocked by

None — can start immediately.
