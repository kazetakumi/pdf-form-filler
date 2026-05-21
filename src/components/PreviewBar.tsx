import { useViewState } from '../store/ViewStateContext';

interface PreviewBarProps {
  onDownload: () => Promise<void>;
  isExporting: boolean;
  currentPdfFile: File | null;
}

export default function PreviewBar({ onDownload, isExporting, currentPdfFile }: PreviewBarProps) {
  const { togglePreviewMode } = useViewState();

  return (
    <div className="preview-bar">
      <button className="ribbon-btn preview-bar-edit-btn" onClick={togglePreviewMode}>
        ← Edit
      </button>
      <span className="preview-bar-label">Preview</span>
      <button
        className="ribbon-btn ribbon-btn--accent preview-bar-download-btn"
        onClick={onDownload}
        disabled={currentPdfFile === null || isExporting}
      >
        {isExporting ? 'Exporting…' : 'Download filled PDF'}
      </button>
    </div>
  );
}
