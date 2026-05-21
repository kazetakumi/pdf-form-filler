import type { Annotation } from './types';

const STORAGE_KEY = 'pdf-form-filler-document';
export const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5MB

interface PersistedDocument {
  pdfBase64: string;      // btoa of PDF bytes
  pdfFileName: string;
  annotations: Annotation[];
}

/**
 * Converts an ArrayBuffer to a base64 string in chunks to avoid
 * call-stack overflow for large buffers (naive spread fails at ~5MB).
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000; // 32 KB chunks
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Reads the File as an ArrayBuffer, converts to base64, and stores the
 * document JSON in localStorage.
 *
 * If file.size > MAX_PDF_BYTES the PDF bytes are NOT saved (returns early
 * after logging a warning). If localStorage throws (quota exceeded, etc.)
 * the error is caught silently with a console.warn.
 */
export async function saveDocument(
  file: File,
  annotations: Annotation[]
): Promise<void> {
  if (file.size > MAX_PDF_BYTES) {
    console.warn(
      `[pdf-form-filler] PDF is ${file.size} bytes — exceeds ${MAX_PDF_BYTES} byte limit. Skipping persistence.`
    );
    return;
  }

  try {
    const buffer = await file.arrayBuffer();
    const pdfBase64 = arrayBufferToBase64(buffer);
    const doc: PersistedDocument = {
      pdfBase64,
      pdfFileName: file.name,
      annotations,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
  } catch (err) {
    console.warn('[pdf-form-filler] Failed to persist document:', err);
  }
}

/**
 * Returns the persisted document, or null if nothing is stored or
 * JSON parsing fails.
 */
export function loadDocument(): PersistedDocument | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedDocument;
  } catch {
    return null;
  }
}

/**
 * Removes the persisted document from localStorage.
 */
export function clearDocument(): void {
  localStorage.removeItem(STORAGE_KEY);
}

interface LastUsedStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
}

export function saveLastUsedStyle(style: LastUsedStyle): void {
  try {
    localStorage.setItem('pdf-form-filler:last-used-style', JSON.stringify(style));
  } catch { /* silent */ }
}

export function loadLastUsedStyle(): LastUsedStyle {
  try {
    const raw = localStorage.getItem('pdf-form-filler:last-used-style');
    if (!raw) return { fontFamily: 'Helvetica', fontSize: 12, color: '#000000' };
    return JSON.parse(raw) as LastUsedStyle;
  } catch {
    return { fontFamily: 'Helvetica', fontSize: 12, color: '#000000' };
  }
}
