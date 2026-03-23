import { STRINGS } from '../../constants/strings.fr';
import type { ProbabilityLevel } from '../../types/thermal.types';

interface ProbabilityDisplayProps {
  probability: ProbabilityLevel;
  TMRad: number;
}

const PROBABILITY_CONFIG: Record<ProbabilityLevel, { label: string; color: string; width: string }> = {
  frequent: { label: STRINGS.probabilityFrequent, color: '#dc2626', width: '100%' },
  probable: { label: STRINGS.probabilityProbable, color: '#ea580c', width: '83%' },
  occasional: { label: STRINGS.probabilityOccasional, color: '#f59e0b', width: '66%' },
  seldom: { label: STRINGS.probabilitySeldom, color: '#84cc16', width: '50%' },
  remote: { label: STRINGS.probabilityRemote, color: '#16a34a', width: '33%' },
  almost_impossible: { label: STRINGS.probabilityAlmostImpossible, color: '#0d9488', width: '16%' },
};

export function ProbabilityDisplay({ probability, TMRad }: ProbabilityDisplayProps) {
  const config = PROBABILITY_CONFIG[probability];

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-[#1e293b]">Probabilite</span>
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
        TMRad = {TMRad.toFixed(1)} h
      </p>
    </div>
  );
}
