import { useState } from 'react';
import { STRINGS } from '../../constants/strings.fr';

interface ExportButtonProps {
  onExport: () => Promise<void>;
}

export function ExportButton({ onExport }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      await onExport();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de l\'export');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="px-6 py-2 bg-[#1e40af] text-white rounded-md font-medium text-sm
          hover:bg-[#1e3a8a] disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center gap-2"
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {STRINGS.btnExportPDF}
      </button>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
