import { describe, it, expect } from 'vitest';
import {
  convertToKJPerKg, calculateDeltaTad, calculateMTSR,
  estimateTMRad, estimateTD24, estimateHeatRateAtT, calculateTemperatureRise,
} from './stoesselCalculations';
import { assessSeverity } from './severityProbability';
import { determineCriticalityClass } from './criticalityRules';

describe('convertToKJPerKg', () => {
  it('returns value as-is for kJ/kg unit', () => {
    expect(convertToKJPerKg(-500, 'kJ/kg', null)).toBe(-500);
  });

  it('converts kJ/mol to kJ/kg preserving sign', () => {
    // -175 kJ/mol with M=382 g/mol => -175*1000/382 = -458.115...
    const result = convertToKJPerKg(-175, 'kJ/mol', 382);
    expect(result).toBeCloseTo(-458.115, 1);
  });

  it('throws if kJ/mol but molarMass is null', () => {
    expect(() => convertToKJPerKg(-175, 'kJ/mol', null)).toThrow();
  });

  it('throws if molarMass out of range', () => {
    expect(() => convertToKJPerKg(-175, 'kJ/mol', 0.5)).toThrow();
    expect(() => convertToKJPerKg(-175, 'kJ/mol', 6000)).toThrow();
  });
});

describe('calculateDeltaTad', () => {
  it('calculates with positive deltaHr_kJ_kg', () => {
    expect(calculateDeltaTad(458.1, 100, 3.2)).toBeCloseTo(143.2, 1);
  });

  it('applies Math.abs for negative deltaHr_kJ_kg', () => {
    expect(calculateDeltaTad(-458.1, 100, 3.2)).toBeCloseTo(143.2, 1);
  });

  it('applies accumulation percentage', () => {
    expect(calculateDeltaTad(458.1, 50, 3.2)).toBeCloseTo(71.6, 1);
  });

  it('returns 0 for 0% accumulation', () => {
    expect(calculateDeltaTad(458.1, 0, 3.2)).toBe(0);
  });

  it('throws if Cp is zero', () => {
    expect(() => calculateDeltaTad(458.1, 100, 0)).toThrow('Cp must be positive');
  });

  it('throws if Cp is negative', () => {
    expect(() => calculateDeltaTad(458.1, 100, -1)).toThrow('Cp must be positive');
  });
});

describe('calculateMTSR', () => {
  it('adds TP and deltaTad', () => {
    expect(calculateMTSR(180, 143.2)).toBeCloseTo(323.2, 1);
  });
});

describe('estimateTMRad', () => {
  it('calculates TMRad in hours from zero-order approximation', () => {
    // Cp=2.0 kJ/kg/K, T=473.15K (200C), Ea=100 kJ/mol, q0=50 W/kg
    // q0_kJ_s = 50 / 1000 = 0.05 kJ/(kg·s)
    // TMRad_s = (2.0 * 8.314e-3 * 473.15^2) / (100 * 0.05)
    //         = (0.016628 * 223870.9225) / 5.0
    //         = 3722.59 / 5.0 = 744.52 s
    // TMRad_h = 744.52 / 3600 = 0.2068 h
    const result = estimateTMRad(2.0, 473.15, 100, 50);
    expect(result).toBeCloseTo(0.2068, 2);
  });
});

describe('estimateTD24', () => {
  it('subtracts offset from T_onset', () => {
    expect(estimateTD24(350)).toBe(250);
  });
});

describe('estimateHeatRateAtT', () => {
  it('returns q0 when T equals T0', () => {
    const result = estimateHeatRateAtT(10, 100, 473.15, 473.15);
    expect(result).toBeCloseTo(10, 5);
  });

  it('increases heat rate at higher temperature', () => {
    const result = estimateHeatRateAtT(10, 100, 473.15, 500);
    expect(result).toBeGreaterThan(10);
  });
});

describe('calculateTemperatureRise', () => {
  it('divides heat rate by Cp', () => {
    // 100 W/kg / 2.0 kJ/(kg·K) = 100/2000 K/s = 0.05 K/s
    expect(calculateTemperatureRise(100, 2.0)).toBeCloseTo(0.05, 4);
  });

  it('throws if Cp is zero', () => {
    expect(() => calculateTemperatureRise(100, 0)).toThrow('Cp must be positive');
  });

  it('throws if Cp is negative', () => {
    expect(() => calculateTemperatureRise(100, -1)).toThrow('Cp must be positive');
  });
});

describe('RX19 end-to-end example', () => {
  it('produces expected results for Amination RX19', () => {
    const deltaHr_kJ_kg = convertToKJPerKg(-175, 'kJ/mol', 382);
    expect(deltaHr_kJ_kg).toBeCloseTo(-458.1, 1);

    const deltaTad = calculateDeltaTad(deltaHr_kJ_kg, 100, 3.2);
    expect(deltaTad).toBeCloseTo(143.2, 0);

    const severity = assessSeverity(deltaTad);
    expect(severity).toBe('medium');

    const MTSR = calculateMTSR(180, deltaTad);
    expect(MTSR).toBeCloseTo(323.2, 0);

    const { criticalityClass } = determineCriticalityClass(MTSR, 280, 230, null);
    expect(criticalityClass).toBe(4); // MTSR > MTT, TD24 >= MTT
  });
});
