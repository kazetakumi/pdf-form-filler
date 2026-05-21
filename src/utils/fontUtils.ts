/**
 * Maps human-readable font family + bold/italic flags to a PDF PostScript font name.
 *
 * Families: 'Helvetica', 'Times', 'Courier'
 */
export function composePdfFontName(
  family: string,
  bold: boolean,
  italic: boolean,
): string {
  if (family === 'Times') {
    if (bold && italic)  return 'Times-BoldItalic';
    if (bold)            return 'Times-Bold';
    if (italic)          return 'Times-Italic';
    return 'Times-Roman';
  }
  if (family === 'Courier') {
    if (bold && italic)  return 'Courier-BoldOblique';
    if (bold)            return 'Courier-Bold';
    if (italic)          return 'Courier-Oblique';
    return 'Courier';
  }
  // Default: Helvetica
  if (bold && italic)  return 'Helvetica-BoldOblique';
  if (bold)            return 'Helvetica-Bold';
  if (italic)          return 'Helvetica-Oblique';
  return 'Helvetica';
}

export interface FontDecomposition {
  family: 'Helvetica' | 'Times' | 'Courier';
  bold: boolean;
  italic: boolean;
  /** The base family-name portion used for CSS font rendering. */
  cssFamily: string;
}

/**
 * Reverse-maps a PostScript font name back to {family, bold, italic}.
 * Falls back to {family: 'Helvetica', bold: false, italic: false} for
 * unrecognised names (e.g. Symbol, ZapfDingbats, legacy values).
 */
export function decomposePdfFontName(fontName: string): FontDecomposition {
  switch (fontName) {
    // Helvetica variants
    case 'Helvetica':             return { family: 'Helvetica', bold: false, italic: false, cssFamily: 'Helvetica' };
    case 'Helvetica-Bold':        return { family: 'Helvetica', bold: true,  italic: false, cssFamily: 'Helvetica' };
    case 'Helvetica-Oblique':     return { family: 'Helvetica', bold: false, italic: true,  cssFamily: 'Helvetica' };
    case 'Helvetica-BoldOblique': return { family: 'Helvetica', bold: true,  italic: true,  cssFamily: 'Helvetica' };

    // Times variants
    case 'Times-Roman':     return { family: 'Times', bold: false, italic: false, cssFamily: 'Times' };
    case 'Times-Bold':      return { family: 'Times', bold: true,  italic: false, cssFamily: 'Times' };
    case 'Times-Italic':    return { family: 'Times', bold: false, italic: true,  cssFamily: 'Times' };
    case 'Times-BoldItalic': return { family: 'Times', bold: true,  italic: true,  cssFamily: 'Times' };

    // Courier variants
    case 'Courier':              return { family: 'Courier', bold: false, italic: false, cssFamily: 'Courier' };
    case 'Courier-Bold':         return { family: 'Courier', bold: true,  italic: false, cssFamily: 'Courier' };
    case 'Courier-Oblique':      return { family: 'Courier', bold: false, italic: true,  cssFamily: 'Courier' };
    case 'Courier-BoldOblique':  return { family: 'Courier', bold: true,  italic: true,  cssFamily: 'Courier' };

    // Unknown / legacy — default to Helvetica regular
    default:
      return { family: 'Helvetica', bold: false, italic: false, cssFamily: 'Helvetica' };
  }
}
