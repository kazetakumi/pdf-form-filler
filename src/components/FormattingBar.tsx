import React from 'react';
import { useAnnotationStore } from '../store/AnnotationStore';
import type { TextAnnotation } from '../store/types';

const FONT_GROUPS = [
  {
    family: 'Helvetica',
    fonts: [
      { value: 'Helvetica', label: 'Regular' },
      { value: 'Helvetica-Bold', label: 'Bold' },
      { value: 'Helvetica-Oblique', label: 'Oblique' },
      { value: 'Helvetica-BoldOblique', label: 'Bold Oblique' },
    ],
  },
  {
    family: 'Times',
    fonts: [
      { value: 'Times-Roman', label: 'Regular' },
      { value: 'Times-Bold', label: 'Bold' },
      { value: 'Times-Italic', label: 'Italic' },
      { value: 'Times-BoldItalic', label: 'Bold Italic' },
    ],
  },
  {
    family: 'Courier',
    fonts: [
      { value: 'Courier', label: 'Regular' },
      { value: 'Courier-Bold', label: 'Bold' },
      { value: 'Courier-Oblique', label: 'Oblique' },
      { value: 'Courier-BoldOblique', label: 'Bold Oblique' },
    ],
  },
  {
    family: 'Symbol / ZapfDingbats',
    fonts: [
      { value: 'Symbol', label: 'Symbol' },
      { value: 'ZapfDingbats', label: 'ZapfDingbats' },
    ],
  },
] as const;

interface FormattingBarProps {
  annotation: TextAnnotation;
}

export default function FormattingBar({ annotation }: FormattingBarProps) {
  const { dispatch } = useAnnotationStore();

  function updateAnnotation(changes: Partial<TextAnnotation>) {
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: { id: annotation.id, changes },
    });
  }

  function handleAutoFitToggle() {
    dispatch({
      type: 'UPDATE_ANNOTATION',
      payload: {
        id: annotation.id,
        changes: { autoFit: !annotation.autoFit },
      },
    });
  }

  return (
    <div className="formatting-bar">
      {/* Font family */}
      <select
        value={annotation.fontFamily as string}
        onChange={(e) => updateAnnotation({ fontFamily: e.target.value })}
        title="Font family"
        style={{ fontSize: 13 }}
      >
        {FONT_GROUPS.map((group) => (
          <optgroup key={group.family} label={group.family}>
            {group.fonts.map((font) => (
              <option key={font.value} value={font.value as string}>
                {font.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {/* Font size */}
      <input
        type="number"
        min={4}
        max={144}
        value={annotation.fontSize}
        onChange={(e) => {
          const val = Number(e.target.value);
          if (val >= 4 && val <= 144) updateAnnotation({ fontSize: val });
        }}
        title="Font size"
        style={{ width: 54, fontSize: 13 }}
      />
      <div className="ribbon-separator" />
      {/* Bold */}
      <button
        className={`ribbon-btn${annotation.bold ? ' ribbon-btn--active' : ''}`}
        onClick={() => updateAnnotation({ bold: !annotation.bold })}
        title="Bold"
        style={{ fontWeight: 'bold' }}
      >
        B
      </button>
      {/* Italic */}
      <button
        className={`ribbon-btn${annotation.italic ? ' ribbon-btn--active' : ''}`}
        onClick={() => updateAnnotation({ italic: !annotation.italic })}
        title="Italic"
        style={{ fontStyle: 'italic' }}
      >
        I
      </button>
      {/* Underline */}
      <button
        className={`ribbon-btn${annotation.underline ? ' ribbon-btn--active' : ''}`}
        onClick={() => updateAnnotation({ underline: !annotation.underline })}
        title="Underline"
        style={{ textDecoration: 'underline' }}
      >
        U
      </button>
      <div className="ribbon-separator" />
      {/* Color */}
      <input
        type="color"
        value={annotation.color}
        onChange={(e) => updateAnnotation({ color: e.target.value })}
        title="Text color"
        style={{ width: 32, height: 28, padding: 2, cursor: 'pointer' }}
      />
      <div className="ribbon-separator" />
      {/* Alignment */}
      {(['left', 'center', 'right'] as const).map((align) => (
        <button
          key={align}
          className={`ribbon-btn${annotation.align === align ? ' ribbon-btn--active' : ''}`}
          onClick={() => updateAnnotation({ align })}
          title={`Align ${align}`}
        >
          {align.charAt(0).toUpperCase() + align.slice(1)}
        </button>
      ))}
      <div className="ribbon-separator" />
      {/* Auto-fit */}
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          fontSize: 13,
          color: '#374151',
          cursor: 'pointer',
          userSelect: 'none',
        }}
        title="Auto-fit: shrinks font to keep text within fixed bounds"
      >
        <input
          type="checkbox"
          checked={annotation.autoFit}
          onChange={handleAutoFitToggle}
          style={{ cursor: 'pointer' }}
        />
        Auto-fit
      </label>
    </div>
  );
}
