export interface ProcessData {
  studyReference: string;
  TP: number | null;
  reactorType: '' | 'batch' | 'semi-batch' | 'cstr' | 'tubular';
  operatingMode: '' | 'isothermal' | 'polytropic' | 'isoperibolic' | 'adiabatic';
  Cp: number | null;
  mass: number | null;
  MTT: number | null;
}

export interface MainReaction {
  deltaHr: number | null;
  deltaHrUnit: 'kJ/mol' | 'kJ/kg';
  molarMass: number | null;
  accumulation: number | null;
}

export interface SecondaryReaction {
  deltaHd: number | null;
  TD24: number | null;
}

export interface TMRadData {
  TMRad: number | null;
}

export interface ExpertData {
  Ea: number | null;
  q0: number | null;
  T_onset: number | null;
}

export type SeverityLevel = 'negligible' | 'medium' | 'critical' | 'catastrophic';
export type ProbabilityLevel = 'frequent' | 'probable' | 'occasional' | 'seldom' | 'remote' | 'almost_impossible';
export type CriticalityClass = 1 | 2 | 3 | 4 | 5;

export interface CalculatedResults {
  deltaHr_kJ_kg: number;
  deltaTad: number;
  MTSR: number;
  severity: SeverityLevel;
  probability: ProbabilityLevel | null;
  criticalityClass: CriticalityClass | null;
  criticalityMessageKey: string | null;
  TMRad_estimated: number | null;
  TD24_estimated: number | null;
  TMRad_effective: number | null;
  TD24_effective: number | null;
}
