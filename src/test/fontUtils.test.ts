import { describe, it, expect } from 'vitest';
import { composePdfFontName } from '../utils/fontUtils';

describe('composePdfFontName', () => {
  // Helvetica
  it('Helvetica plain', () => {
    expect(composePdfFontName('Helvetica', false, false)).toBe('Helvetica');
  });
  it('Helvetica bold', () => {
    expect(composePdfFontName('Helvetica', true, false)).toBe('Helvetica-Bold');
  });
  it('Helvetica italic', () => {
    expect(composePdfFontName('Helvetica', false, true)).toBe('Helvetica-Oblique');
  });
  it('Helvetica bold+italic', () => {
    expect(composePdfFontName('Helvetica', true, true)).toBe('Helvetica-BoldOblique');
  });

  // Times
  it('Times plain', () => {
    expect(composePdfFontName('Times', false, false)).toBe('Times-Roman');
  });
  it('Times bold', () => {
    expect(composePdfFontName('Times', true, false)).toBe('Times-Bold');
  });
  it('Times italic', () => {
    expect(composePdfFontName('Times', false, true)).toBe('Times-Italic');
  });
  it('Times bold+italic', () => {
    expect(composePdfFontName('Times', true, true)).toBe('Times-BoldItalic');
  });

  // Courier
  it('Courier plain', () => {
    expect(composePdfFontName('Courier', false, false)).toBe('Courier');
  });
  it('Courier bold', () => {
    expect(composePdfFontName('Courier', true, false)).toBe('Courier-Bold');
  });
  it('Courier italic', () => {
    expect(composePdfFontName('Courier', false, true)).toBe('Courier-Oblique');
  });
  it('Courier bold+italic', () => {
    expect(composePdfFontName('Courier', true, true)).toBe('Courier-BoldOblique');
  });
});
