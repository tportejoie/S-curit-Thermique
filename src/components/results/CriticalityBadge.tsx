import { CRITICALITY_COLORS } from '../../constants/stoessel.constants';
import { STRINGS } from '../../constants/strings.fr';
import type { CriticalityClass } from '../../types/thermal.types';

interface CriticalityBadgeProps {
  criticalityClass: CriticalityClass | null;
  messageKey?: string | null;
  size?: 'small' | 'large';
}

const CLASS_LABELS: Record<number, string> = {
  1: STRINGS.class1Label,
  2: STRINGS.class2Label,
  3: STRINGS.class3Label,
  4: STRINGS.class4Label,
  5: STRINGS.class5Label,
};

export function CriticalityBadge({ criticalityClass, messageKey, size = 'small' }: CriticalityBadgeProps) {
  const resolvedMessage = messageKey
    ? (STRINGS as Record<string, string>)[messageKey] ?? messageKey
    : null;

  if (criticalityClass === null) {
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full bg-gray-200 text-gray-700
        ${size === 'large' ? 'text-lg font-bold px-6 py-2' : 'text-sm'}`}>
        {resolvedMessage || STRINGS.classUnknown}
      </span>
    );
  }

  const color = CRITICALITY_COLORS[criticalityClass];
  const label = CLASS_LABELS[criticalityClass];

  return (
    <span
      className={`inline-flex items-center rounded-full text-white font-semibold
        ${size === 'large' ? 'text-lg px-6 py-2' : 'text-sm px-3 py-1'}`}
      style={{ backgroundColor: color }}
    >
      {label}
    </span>
  );
}
