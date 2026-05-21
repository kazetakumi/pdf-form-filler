export type ToolMode = 'select' | 'textbox' | 'move' | 'image';

/** Fields shared by every annotation kind. */
interface BaseAnnotation {
  id: string;
  pageIndex: number;          // 0-based page index
  x: number;                  // PDF point coords from left of page
  y: number;                  // PDF point coords from top of page
  width: number;              // PDF points
  height: number;             // PDF points
}

/** A text annotation — carries text content and font settings. */
export interface TextAnnotation extends BaseAnnotation {
  kind: 'text';
  text: string;
  fontFamily: string;         // default: 'Helvetica'
  fontSize: number;           // default: 12
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string;              // default: '#000000'
  align: 'left' | 'center' | 'right';
  autoFit: boolean;           // default: true
  widthLocked: boolean;       // default: false; true after drag-create or resize
}

/** An image annotation — always width-locked, no font/autoFit fields. */
export interface ImageAnnotation extends BaseAnnotation {
  kind: 'image';
  imageDataUrl: string;
  sourceFileName: string;
  aspectRatio: number;        // width / height of the drawn placement rectangle
}

export type Annotation = TextAnnotation | ImageAnnotation;

export interface PageMetadata {
  pageIndex: number;
  pdfWidth: number;     // PDF points (native PDF dimensions)
  pdfHeight: number;    // PDF points
  renderWidth: number;  // screen pixels (current render width)
  renderHeight: number; // screen pixels
  scale: number;        // renderWidth / pdfWidth
  offsetTop: number;    // pixels from top of scroll container to this page (computed on demand)
}
