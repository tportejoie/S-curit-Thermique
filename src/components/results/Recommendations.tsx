import { STRINGS } from '../../constants/strings.fr';
import { CRITICALITY_COLORS } from '../../constants/stoessel.constants';
import type { CriticalityClass } from '../../types/thermal.types';

interface RecommendationsProps {
  criticalityClass: CriticalityClass;
}

const RECOMMENDATIONS: Record<number, string> = {
  1: STRINGS.recommendation1,
  2: STRINGS.recommendation2,
  3: STRINGS.recommendation3,
  4: STRINGS.recommendation4,
  5: STRINGS.recommendation5,
};

export function Recommendations({ criticalityClass }: RecommendationsProps) {
  const text = RECOMMENDATIONS[criticalityClass];
  const isWarning = criticalityClass >= 3;
  const color = CRITICALITY_COLORS[criticalityClass];

  return (
    <div
      className="p-4 rounded-lg border-l-4"
      style={{ borderColor: color, backgroundColor: `${color}10` }}
    >
      <div className="flex items-start gap-2">
        {isWarning && <span className="text-lg">&#9888;</span>}
        <div>
          <h4 className="font-semibold text-[#1e293b] text-sm mb-1">Recommandations</h4>
          <p className="text-sm text-[#1e293b]">{text}</p>
        </div>
      </div>
    </div>
  );
}
