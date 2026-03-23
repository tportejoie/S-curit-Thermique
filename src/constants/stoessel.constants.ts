// Stoessel, F. (2008). Thermal Safety of Chemical Processes. Wiley-VCH.

// Severity thresholds — Table 3.1, p.65
export const SEVERITY_THRESHOLDS = {
  NEGLIGIBLE_MAX: 50,   // K
  MEDIUM_MAX: 200,      // K
  CRITICAL_MAX: 400,    // K
} as const;

// Probability thresholds — Table 3.2, p.67
export const PROBABILITY_THRESHOLDS = {
  FREQUENT_MAX: 1,      // h
  PROBABLE_MAX: 8,      // h
  OCCASIONAL_MAX: 24,   // h
  SELDOM_MAX: 50,       // h
  REMOTE_MAX: 100,      // h
} as const;

// Gas constant — used in TMRad estimation (Module 5a)
export const R_KJ_MOL_K = 8.314e-3; // kJ/(mol·K)

// TD24 Van't Hoff approximation offset — p.67
export const TD24_VANT_HOFF_OFFSET_K = 100; // K

// Default Cp values — Chapter 2
export const CP_DEFAULTS = [
  { label: 'Eau', value: 4.2 },
  { label: 'Liquides organiques', value: 1.8 },
  { label: 'Acides inorganiques', value: 1.3 },
  { label: 'Valeur generalisee', value: 2.0 },
] as const;

// Criticality class colors
export const CRITICALITY_COLORS: Record<number, string> = {
  1: '#16a34a',  // vert
  2: '#84cc16',  // jaune-vert
  3: '#f59e0b',  // orange
  4: '#ea580c',  // rouge-orange
  5: '#dc2626',  // rouge
};

// Molar mass validation bounds (g/mol)
export const MOLAR_MASS_MIN = 1;
export const MOLAR_MASS_MAX = 5000;
