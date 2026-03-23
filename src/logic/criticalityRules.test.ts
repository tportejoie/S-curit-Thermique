import { describe, it, expect } from 'vitest';
import { determineCriticalityClass } from './criticalityRules';

describe('determineCriticalityClass', () => {
  it('returns class 1 when MTSR <= MTT and MTSR <= TD24', () => {
    const result = determineCriticalityClass(100, 150, 200, 250, 48);
    expect(result.criticalityClass).toBe(1);
  });

  it('returns class 2 when MTSR > TD24, MTSR <= MTT, TMRad >= 24h', () => {
    const result = determineCriticalityClass(100, 200, 150, 250, 48);
    expect(result.criticalityClass).toBe(2);
  });

  it('returns class 3 when TD24 < MTSR, MTSR <= MTT, TMRad < 24h', () => {
    const result = determineCriticalityClass(100, 200, 150, 250, 12);
    expect(result.criticalityClass).toBe(3);
  });

  it('returns class 4 when MTSR > MTT and TD24 >= MTT', () => {
    // RX19 example: MTSR=323, MTT=230, TD24=280
    const result = determineCriticalityClass(180, 323, 280, 230, null);
    expect(result.criticalityClass).toBe(4);
  });

  it('returns class 5 when MTSR > MTT and TD24 < MTT', () => {
    const result = determineCriticalityClass(100, 300, 150, 200, null);
    expect(result.criticalityClass).toBe(5);
  });

  // Null handling
  it('returns partial class 1 when TD24 and TMRad are null but MTSR <= MTT', () => {
    const result = determineCriticalityClass(100, 150, null, 200, null);
    expect(result.criticalityClass).toBe(1);
    expect(result.messageKey).toBe('classPartial1');
  });

  it('returns null class when TD24 is null and MTSR > MTT', () => {
    const result = determineCriticalityClass(100, 250, null, 200, null);
    expect(result.criticalityClass).toBeNull();
  });

  it('returns class 1/4/5 when TD24 set but TMRad null', () => {
    // MTSR <= MTT, MTSR <= TD24 => class 1 (no TMRad needed)
    const result = determineCriticalityClass(100, 150, 200, 250, null);
    expect(result.criticalityClass).toBe(1);
  });

  it('handles equality: MTSR == MTT goes to class 1', () => {
    const result = determineCriticalityClass(100, 200, 250, 200, 48);
    expect(result.criticalityClass).toBe(1);
  });

  it('handles equality: MTSR == TD24 goes to class 1', () => {
    const result = determineCriticalityClass(100, 200, 200, 250, 48);
    expect(result.criticalityClass).toBe(1);
  });
});
