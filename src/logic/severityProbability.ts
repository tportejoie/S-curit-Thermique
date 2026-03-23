import { SEVERITY_THRESHOLDS, PROBABILITY_THRESHOLDS } from '../constants/stoessel.constants';
import type { SeverityLevel, ProbabilityLevel } from '../types/thermal.types';

// Table 3.1, Stoessel p.65
export function assessSeverity(deltaTad: number): SeverityLevel {
  if (deltaTad < SEVERITY_THRESHOLDS.NEGLIGIBLE_MAX) return 'negligible';
  if (deltaTad < SEVERITY_THRESHOLDS.MEDIUM_MAX) return 'medium';
  if (deltaTad < SEVERITY_THRESHOLDS.CRITICAL_MAX) return 'critical';
  return 'catastrophic';
}

// Table 3.2, Stoessel p.67
export function assessProbability(TMRad_h: number): ProbabilityLevel {
  if (TMRad_h < PROBABILITY_THRESHOLDS.FREQUENT_MAX) return 'frequent';
  if (TMRad_h < PROBABILITY_THRESHOLDS.PROBABLE_MAX) return 'probable';
  if (TMRad_h < PROBABILITY_THRESHOLDS.OCCASIONAL_MAX) return 'occasional';
  if (TMRad_h < PROBABILITY_THRESHOLDS.SELDOM_MAX) return 'seldom';
  if (TMRad_h < PROBABILITY_THRESHOLDS.REMOTE_MAX) return 'remote';
  return 'almost_impossible';
}
