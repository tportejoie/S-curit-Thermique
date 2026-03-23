import { STRINGS } from '../../constants/strings.fr';
import type { SeverityLevel } from '../../types/thermal.types';

interface SeverityDisplayProps {
  severity: SeverityLevel;
  deltaTad: number;
}

const SEVERITY_CONFIG: Record<SeverityLevel, { label: string; color: string; width: string }> = {
  negligible: { label: STRINGS.severityNegligible, color: '#16a34a', width: '25%' },
  medium: { label: STRINGS.severityMedium, color: '#f59e0b', width: '50%' },
  critical: { label: STRINGS.severityCritical, color: '#ea580c', width: '75%' },
  catastrophic: { label: STRINGS.severityCatastrophic, color: '#dc2626', width: '100%' },
};

export function SeverityDisplay({ severity, deltaTad }: SeverityDisplayProps) {
  const config = SEVERITY_CONFIG[severity];

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-[#1e293b]">Severite</span>
        <span
          className="px-2 py-0.5 rounded-full text-white text-xs font-semibold"
          style={{ backgroundColor: config.color }}
        >
          {config.label}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div className="h-2 rounded-full" style={{ width: config.width, backgroundColor: config.color }} />
      </div>
      <p className="text-xs text-[#64748b] mt-1">
        Delta Tad = {deltaTad.toFixed(1)} K
      </p>
    </div>
  );
}
