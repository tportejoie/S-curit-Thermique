import type { CriticalityClass } from '../types/thermal.types';

// Message keys — resolved to display strings by the UI layer via STRINGS[messageKey]
export type CriticalityMessageKey =
  | 'class1Label' | 'class2Label' | 'class3Label' | 'class4Label' | 'class5Label'
  | 'classPartial1' | 'classTD24Required' | 'classTMRadRequired' | 'classUnknown';

export interface CriticalityResult {
  criticalityClass: CriticalityClass | null;
  messageKey: CriticalityMessageKey;
}

// Classes 1-5, Chapter 3.3.6, Stoessel p.68-71
export function determineCriticalityClass(
  _TP: number,
  MTSR: number,
  TD24: number | null,
  MTT: number,
  TMRad: number | null
): CriticalityResult {
  // Case: TD24 unknown
  if (TD24 === null) {
    if (MTSR <= MTT) {
      return { criticalityClass: 1, messageKey: 'classPartial1' };
    }
    return { criticalityClass: null, messageKey: 'classTD24Required' };
  }

  // Case: MTSR > MTT
  if (MTSR > MTT) {
    if (TD24 >= MTT) {
      return { criticalityClass: 4, messageKey: 'class4Label' };
    }
    return { criticalityClass: 5, messageKey: 'class5Label' };
  }

  // Case: MTSR <= MTT
  if (MTSR <= TD24) {
    return { criticalityClass: 1, messageKey: 'class1Label' };
  }

  // MTSR > TD24 and MTSR <= MTT — need TMRad to distinguish class 2 vs 3
  if (TMRad === null) {
    return { criticalityClass: null, messageKey: 'classTMRadRequired' };
  }

  if (TMRad >= 24) {
    return { criticalityClass: 2, messageKey: 'class2Label' };
  }
  return { criticalityClass: 3, messageKey: 'class3Label' };
}
