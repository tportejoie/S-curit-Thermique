import { MOLAR_MASS_MIN, MOLAR_MASS_MAX, R_KJ_MOL_K, TD24_VANT_HOFF_OFFSET_K } from '../constants/stoessel.constants';

export function convertToKJPerKg(
  deltaHr: number,
  unit: 'kJ/mol' | 'kJ/kg',
  molarMass: number | null
): number {
  if (unit === 'kJ/kg') return deltaHr;
  if (molarMass === null) throw new Error('Molar mass required for kJ/mol conversion');
  if (molarMass < MOLAR_MASS_MIN || molarMass > MOLAR_MASS_MAX) {
    throw new Error(`Molar mass must be between ${MOLAR_MASS_MIN} and ${MOLAR_MASS_MAX} g/mol`);
  }
  return (deltaHr * 1000) / molarMass;
}

export function calculateDeltaTad(
  deltaHr_kJ_kg: number,
  accumulation_pct: number,
  Cp: number
): number {
  if (Cp <= 0) throw new Error('Cp must be positive');
  return (Math.abs(deltaHr_kJ_kg) * accumulation_pct / 100) / Cp;
}

export function calculateMTSR(TP: number, deltaTad: number): number {
  return TP + deltaTad;
}

// Module 5a — Zero-order TMRad estimation (Eq. 2.12, Stoessel p.42)
// Returns TMRad in hours
export function estimateTMRad(
  Cp: number,       // kJ/(kg·K)
  T_kelvin: number,
  Ea: number,       // kJ/mol
  q0: number        // W/kg
): number {
  // Convert q0 from W/kg to kJ/(kg·s): q0_kJ_s = q0 / 1000
  const q0_kJ_s = q0 / 1000;
  const TMRad_s = (Cp * R_KJ_MOL_K * T_kelvin * T_kelvin) / (Ea * q0_kJ_s);
  return TMRad_s / 3600; // seconds to hours
}

// Module 5b — Van't Hoff TD24 estimation (Stoessel p.67)
export function estimateTD24(T_onset: number): number {
  return T_onset - TD24_VANT_HOFF_OFFSET_K;
}

// Module 5c — Heat rate at temperature T (Stoessel p.42)
export function estimateHeatRateAtT(
  q0: number,        // W/kg
  Ea: number,        // kJ/mol
  T0_kelvin: number,
  T_kelvin: number
): number {
  const exponent = (Ea / R_KJ_MOL_K) * (1 / T0_kelvin - 1 / T_kelvin);
  return q0 * Math.exp(exponent);
}

// Module 5c — Temperature rise rate (Stoessel p.42)
// q_T in W/kg, Cp in kJ/(kg·K), result in K/s
export function calculateTemperatureRise(q_T: number, Cp: number): number {
  if (Cp <= 0) throw new Error('Cp must be positive');
  return q_T / (Cp * 1000); // W/kg divided by J/(kg·K)
}
